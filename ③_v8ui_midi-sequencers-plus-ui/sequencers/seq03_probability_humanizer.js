/*
 * seq03_probability.js
 * 発音確率・タイミング揺らぎ・ベロシティ揺らぎを備えた16×8ステップシーケンサー。UI/Baseなどのヘルパーを内包する自立型スクリプト。
 * 使い方:
 *   1. Maxのjsuiオブジェクトにロードするとグリッドとグローバルコントロールが表示されます。
 *   2. 外部 bang の回数に応じてステップが前進します。`msg_int 1` でステップ位置をリセット。
 *   3. クリックでON/OFF、Shift+ドラッグで確率調整、Cmd+Opt+クリックでソロ。下部スライダーで確率深度/タイミング揺らぎ/ベロシティ揺らぎを調整できます。
 */
autowatch = 1;

// --- Embedded helpers (no external includes) ---

post("[seq03_probability] Probability humanizer. External bang advances; msg_int 1 resets.\n");
post("Controls: Click toggle, Shift-drag adjusts probability, Cmd+Opt+Click solo, sliders control prob depth/jitter/velocity, CLEAR/RANDOM buttons.\n");
post("[seq03_probability] 発音確率とタイミング揺れを扱うシーケンサー。bangで列が進み、msg_int 1でリセット。\n");
post("操作: クリックでON/OFF、Shiftドラッグで確率調整、Cmd+Opt+クリックでソロ。下部スライダーで確率深度/タイミング/ベロシティ揺らぎを調整、CLEAR/RANDOMボタンあり。\n");

var UIBase = (function () {
    function UIBase(context) {
        this.context = context || this;
        this.animations = [];
    }

    UIBase.prototype.init = function (opts) {
        opts = opts || {};
        mgraphics.init();
        mgraphics.autofill = opts.autofill || 0;
        mgraphics.relative_coords = opts.relativeCoords || 0;
    };

    UIBase.prototype.createAnimator = function (fn, interval) {
        if (typeof fn !== 'function') return null;
        var task = new Task(fn, this.context);
        task.interval = interval || 40;
        task.repeat();
        this.animations.push(task);
        return task;
    };

    UIBase.prototype.cancelAnimations = function () {
        for (var i = 0; i < this.animations.length; i++) {
            this.animations[i].cancel();
        }
        this.animations = [];
    };

    UIBase.prototype.registerPointerHandlers = function (handlers) {
        handlers = handlers || {};
        if (handlers.onclick) onclick = handlers.onclick;
        if (handlers.ondrag) ondrag = handlers.ondrag;
        if (handlers.onidle) onidle = handlers.onidle;
        if (handlers.onidleout) onidleout = handlers.onidleout;
        if (handlers.ondblclick) ondblclick = handlers.ondblclick;
        if (handlers.onresize) onresize = handlers.onresize;
    };

    UIBase.prototype.dispose = function () {
        this.cancelAnimations();
    };

    return UIBase;
})();

var UIComponents = {
    drawBackground: function (width, height, color) {
        color = color || [0.05, 0.05, 0.08, 1];
        mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
        mgraphics.rectangle(0, 0, width, height);
        mgraphics.fill();
    },
    drawLabel: function (text, x, y, size, color) {
        mgraphics.set_font_size(size || 12);
        color = color || [0.8, 0.8, 0.8, 1];
        mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
        mgraphics.move_to(x, y);
        mgraphics.show_text(text);
    }
};

// --- Sequencer data ---

var steps = 16;
var lanes = 8;
var noteMappings = [
    { note: 60, name: 'C3' },
    { note: 62, name: 'D3' },
    { note: 64, name: 'E3' },
    { note: 65, name: 'F3' },
    { note: 67, name: 'G3' },
    { note: 69, name: 'A3' },
    { note: 71, name: 'B3' },
    { note: 72, name: 'C4' }
];

var sequence = [];
var probabilities = [];
var baseVelocities = [];

function initData() {
    sequence = [];
    probabilities = [];
    baseVelocities = [];
    for (var lane = 0; lane < lanes; lane++) {
        sequence[lane] = [];
        probabilities[lane] = [];
        baseVelocities[lane] = [];
        for (var step = 0; step < steps; step++) {
            sequence[lane][step] = 0;
            probabilities[lane][step] = 1;
            baseVelocities[lane][step] = 100;
        }
    }
}

initData();

var currentStep = 0;
var lastStep = steps - 1;
var flashTimers = [];
for (var i = 0; i < lanes; i++) flashTimers[i] = 0;

var gridLeft = 80;
var gridTop = 80;
var gridRight = 100;
var gridBottom = 110;
var stepWidth = 0;
var stepHeight = 0;

var hoveredLane = -1;
var hoveredStep = -1;
var selectedLane = -1;
var selectedStep = -1;

var globalProbDepth = 1.0;
var globalJitter = 0.0; // 0..0.5 の範囲でステップ位置に加算
var globalVelocityRand = 0.0; // 0..1

var sliderDefs = [
    { id: 'probDepth', label: 'Probability Depth', value: function () { return globalProbDepth; }, setter: function (v) { globalProbDepth = clamp(v, 0, 1); } },
    { id: 'timingJitter', label: 'Timing Jitter', value: function () { return globalJitter; }, setter: function (v) { globalJitter = clamp(v, 0, 0.5); } },
    { id: 'velocityRand', label: 'Velocity Random', value: function () { return globalVelocityRand; }, setter: function (v) { globalVelocityRand = clamp(v, 0, 1); } }
];
var sliderRects = {};
var activeSliderId = null;

var ui = new UIBase(this);
ui.init({ autofill: 0, relativeCoords: 0 });
ui.registerPointerHandlers({
    onclick: handleClick,
    ondrag: handleDrag,
    onidle: handleIdle,
    onidleout: handleIdleOut,
    ondblclick: handleDoubleClick,
    onresize: function () { mgraphics.redraw(); }
});

var animTask = ui.createAnimator(animate, 40);

function animate() {
    for (var i = 0; i < flashTimers.length; i++) {
        if (flashTimers[i] > 0) {
            flashTimers[i] -= 0.05;
            if (flashTimers[i] < 0) flashTimers[i] = 0;
        }
    }
    mgraphics.redraw();
}

function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        lastStep = steps - 1;
        for (var i = 0; i < flashTimers.length; i++) {
            flashTimers[i] = 0;
        }
        mgraphics.redraw();
    }
}

function bang() {
    var globalStep = currentStep;
    lastStep = globalStep;
    for (var lane = 0; lane < lanes; lane++) {
        var active = sequence[lane][globalStep];
        if (!active) continue;

        var baseProb = clamp(probabilities[lane][globalStep], 0, 1);
        var effectiveProb = clamp(baseProb * globalProbDepth, 0, 1);
        if (Math.random() <= effectiveProb) {
            flashTimers[lane] = 1;
            var note = noteMappings[lane].note;
            var velocity = baseVelocities[lane][globalStep];
            velocity += (Math.random() * 2 - 1) * 50 * globalVelocityRand;
            velocity = Math.max(1, Math.min(127, Math.round(velocity)));
            var jitter = (Math.random() * 2 - 1) * globalJitter;
            outlet(0, [note, velocity, globalStep + jitter, lane]);
        } else {
            flashTimers[lane] = 0;
        }
    }
    currentStep = (currentStep + 1) % steps;
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];

    UIComponents.drawBackground(width, height, [0.04, 0.04, 0.06, 1]);
    UIComponents.drawLabel('PROBABILITY HUMANIZER', 30, 40, 20, [0.8, 0.8, 0.8, 1]);

    var gridWidth = width - gridLeft - gridRight;
    var gridHeight = height - gridTop - gridBottom;
    stepWidth = gridWidth / steps;
    stepHeight = gridHeight / lanes;

    // playhead column highlight
    var playheadX = gridLeft + lastStep * stepWidth;
    mgraphics.set_source_rgba(1, 0.2, 0.2, 0.2);
    mgraphics.rectangle(playheadX, gridTop - 10, stepWidth, gridHeight + 20);
    mgraphics.fill();

    // grid background
    mgraphics.set_source_rgba(0.12, 0.12, 0.16, 1);
    mgraphics.rectangle(gridLeft, gridTop, gridWidth, gridHeight);
    mgraphics.fill();

    drawGrid();
    drawNoteLabels();
    drawButtons(width, height);
    drawSliders(width, height);
    drawHoverInfo();
}

function drawGrid() {
    for (var step = 0; step < steps; step++) {
        var x = gridLeft + step * stepWidth;
        mgraphics.set_line_width(step % 4 === 0 ? 2 : 1);
        mgraphics.set_source_rgba(0.2, 0.2, 0.26, step % 4 === 0 ? 0.7 : 0.4);
        mgraphics.move_to(x, gridTop);
        mgraphics.line_to(x, gridTop + stepHeight * lanes);
        mgraphics.stroke();
    }

    for (var lane = 0; lane < lanes; lane++) {
        var y = gridTop + lane * stepHeight;
        mgraphics.set_source_rgba(0.2, 0.2, 0.26, 0.4);
        mgraphics.move_to(gridLeft, y);
        mgraphics.line_to(gridLeft + stepWidth * steps, y);
        mgraphics.stroke();
    }

    for (var lane = 0; lane < lanes; lane++) {
        for (var step = 0; step < steps; step++) {
            var x = gridLeft + step * stepWidth;
            var y = gridTop + lane * stepHeight;
            var isActive = sequence[lane][step] === 1;
            var prob = clamp(probabilities[lane][step], 0, 1);
            var isHovered = (hoveredLane === lane && hoveredStep === step);
            var flash = flashTimers[lane];

            var baseColor = isActive ? [0.1 + prob * 0.4, 0.55 + prob * 0.35, 1, 0.95] : [0.18, 0.18, 0.22, 0.65];
            if (isHovered) {
                baseColor = isActive
                    ? [0.35, 0.75, 1, 0.95]
                    : [0.45, 0.45, 0.55, 1];
            } else if (flash > 0 && isActive) {
                baseColor = [0.3 + flash * 0.5, 0.85, 1, 0.95];
            }

            mgraphics.set_source_rgba(baseColor[0], baseColor[1], baseColor[2], baseColor[3]);
            mgraphics.rectangle(x + 2, y + 2, stepWidth - 4, stepHeight - 4);
            mgraphics.fill();

            if (isActive) {
                mgraphics.set_line_width(1.5);
                mgraphics.set_source_rgba(0.9, 0.95, 1, 0.8);
                mgraphics.rectangle(x + 2, y + 2, stepWidth - 4, stepHeight - 4);
                mgraphics.stroke();
            }

            // probability overlay (bar height)
            if (isActive) {
                var barHeight = (stepHeight - 8) * prob;
                mgraphics.set_source_rgba(1, 1, 1, 0.25 + prob * 0.4);
                mgraphics.rectangle(x + stepWidth - 6, y + stepHeight - 4 - barHeight, 3, barHeight);
                mgraphics.fill();
            }
        }
    }
}

function drawNoteLabels() {
    mgraphics.set_font_size(11);
    for (var lane = 0; lane < lanes; lane++) {
        var y = gridTop + lane * stepHeight + stepHeight / 2 + 4;
        mgraphics.set_source_rgba(0.75, 0.75, 0.75, 1);
        mgraphics.move_to(20, y);
        mgraphics.show_text(noteMappings[lane].name);
        mgraphics.set_font_size(9);
        mgraphics.set_source_rgba(0.6, 0.6, 0.6, 0.7);
        mgraphics.move_to(45, y);
        mgraphics.show_text('(' + noteMappings[lane].note + ')');
    }
}

function drawButtons(width, height) {
    var buttonY = height - 80;
    drawButton(gridLeft, buttonY, 60, 25, 'CLEAR', [0.8, 0.2, 0.2, 1]);
    drawButton(gridLeft + 70, buttonY, 60, 25, 'RANDOM', [0.2, 0.6, 0.8, 1]);
}

function drawSliders(width, height) {
    var baseX = gridLeft + 160;
    var sliderWidth = width - baseX - 40;
    var sliderHeight = 18;
    var startY = height - 78;
    sliderRects = {};

    for (var i = 0; i < sliderDefs.length; i++) {
        var def = sliderDefs[i];
        var y = startY + i * 24;
        mgraphics.set_font_size(11);
        mgraphics.set_source_rgba(0.75, 0.75, 0.75, 1);
        mgraphics.move_to(baseX, y - 4);
        mgraphics.show_text(def.label);

        var value = clamp(def.value(), 0, def.id === 'timingJitter' ? 0.5 : 1);
        var normalized = def.id === 'timingJitter' ? value / 0.5 : value;
        var sliderRect = { x: baseX + 110, y: y - sliderHeight + 4, w: sliderWidth - 130, h: sliderHeight };
        sliderRects[def.id] = sliderRect;

        mgraphics.set_source_rgba(0.16, 0.2, 0.26, 0.9);
        mgraphics.rectangle(sliderRect.x, sliderRect.y, sliderRect.w, sliderRect.h);
        mgraphics.fill();

        mgraphics.set_source_rgba(0.25, 0.6, 0.9, 0.9);
        mgraphics.rectangle(sliderRect.x, sliderRect.y, sliderRect.w * normalized, sliderRect.h);
        mgraphics.fill();

        mgraphics.set_source_rgba(0.1, 0.1, 0.14, 0.8);
        mgraphics.set_line_width(1);
        mgraphics.rectangle(sliderRect.x, sliderRect.y, sliderRect.w, sliderRect.h);
        mgraphics.stroke();

        var displayValue = def.id === 'timingJitter' ? (value * 1000).toFixed(0) + ' ms' : value.toFixed(2);
        mgraphics.set_font_size(10);
        mgraphics.set_source_rgba(0.7, 0.7, 0.7, 0.8);
        mgraphics.move_to(sliderRect.x + sliderRect.w + 6, sliderRect.y + sliderRect.h - 4);
        mgraphics.show_text(displayValue);
    }
}

function drawHoverInfo() {
    if (hoveredLane === -1 || hoveredStep === -1) return;
    var prob = probabilities[hoveredLane][hoveredStep];
    mgraphics.set_font_size(11);
    mgraphics.set_source_rgba(0.75, 0.75, 0.75, 0.9);
    mgraphics.move_to(gridLeft, gridTop - 20);
    mgraphics.show_text('Lane ' + (hoveredLane + 1) + ' Step ' + (hoveredStep + 1) + ' Prob ' + prob.toFixed(2));
}

function drawButton(x, y, w, h, label, color) {
    mgraphics.set_source_rgba(color[0] * 0.3, color[1] * 0.3, color[2] * 0.3, 1);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.fill();
    mgraphics.set_line_width(1);
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.stroke();
    mgraphics.set_font_size(10);
    mgraphics.set_source_rgba(color[0], color[1], color[2], 1);
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(x + w / 2 - textWidth / 2, y + h / 2 + 3);
    mgraphics.show_text(label);
}

// --- Interaction ---

function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (checkButtonHit(x, y)) return;
    if (checkSliderHit(x, y)) return;
    handleGridInteraction(x, y, shift, cmd, option);
}
handleClick.local = 1;

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (activeSliderId) {
        updateSliderFromPointer(activeSliderId, x);
        return;
    }
    handleGridInteraction(x, y, shift, cmd, option, true);
}
handleDrag.local = 1;

function handleIdle(x, y) {
    handleHover(x, y);
}
handleIdle.local = 1;

function handleIdleOut() {
    hoveredLane = -1;
    hoveredStep = -1;
    mgraphics.redraw();
}
handleIdleOut.local = 1;

function handleDoubleClick(x, y) {
    var coords = gridCoordinates(x, y);
    if (!coords) return;
    for (var lane = 0; lane < lanes; lane++) {
        sequence[lane][coords.step] = 0;
        probabilities[lane][coords.step] = 1;
    }
    mgraphics.redraw();
}
handleDoubleClick.local = 1;

function checkButtonHit(x, y) {
    var size = mgraphics.size;
    var height = size[1];
    var buttonY = height - 80;
    if (y >= buttonY && y <= buttonY + 25) {
        if (x >= gridLeft && x <= gridLeft + 60) {
            clearPattern();
            return true;
        }
        if (x >= gridLeft + 70 && x <= gridLeft + 130) {
            randomizePattern();
            return true;
        }
    }
    return false;
}

function checkSliderHit(x, y) {
    activeSliderId = null;
    for (var id in sliderRects) {
        var rect = sliderRects[id];
        if (pointInRect(x, y, rect)) {
            activeSliderId = id;
            updateSliderFromPointer(id, x);
            return true;
        }
    }
    return false;
}

function updateSliderFromPointer(id, pointerX) {
    var rect = sliderRects[id];
    if (!rect) return;
    var normalized = (pointerX - rect.x) / rect.w;
    normalized = clamp(normalized, 0, 1);
    for (var i = 0; i < sliderDefs.length; i++) {
        var def = sliderDefs[i];
        if (def.id === id) {
            if (id === 'timingJitter') {
                def.setter(normalized * 0.5);
            } else {
                def.setter(normalized);
            }
            break;
        }
    }
    mgraphics.redraw();
}

function handleGridInteraction(x, y, shift, cmd, option, isDrag) {
    var coords = gridCoordinates(x, y);
    if (!coords) {
        if (!isDrag) {
            selectedLane = -1;
            selectedStep = -1;
        }
        return;
    }

    var sameCell = (coords.lane === selectedLane && coords.step === selectedStep);
    if (cmd && option) {
        soloCell(coords.lane, coords.step);
    } else if (shift) {
        var cellTop = gridTop + coords.lane * stepHeight;
        var localY = clamp(y - cellTop, 0, stepHeight);
        var value = 1 - localY / stepHeight;
        probabilities[coords.lane][coords.step] = clamp(value, 0, 1);
    } else {
        if (!sameCell || !isDrag) {
            toggleStep(coords.lane, coords.step, false);
        }
    }

    selectedLane = coords.lane;
    selectedStep = coords.step;
    mgraphics.redraw();
}

function handleHover(x, y) {
    var coords = gridCoordinates(x, y);
    if (coords) {
        if (coords.lane !== hoveredLane || coords.step !== hoveredStep) {
            hoveredLane = coords.lane;
            hoveredStep = coords.step;
            mgraphics.redraw();
        }
    } else if (hoveredLane !== -1 || hoveredStep !== -1) {
        hoveredLane = -1;
        hoveredStep = -1;
        mgraphics.redraw();
    }
}

function gridCoordinates(x, y) {
    if (x < gridLeft || x > gridLeft + stepWidth * steps) return null;
    if (y < gridTop || y > gridTop + stepHeight * lanes) return null;
    var step = Math.min(steps - 1, Math.floor((x - gridLeft) / stepWidth));
    var lane = Math.min(lanes - 1, Math.floor((y - gridTop) / stepHeight));
    if (step < 0 || step >= steps || lane < 0 || lane >= lanes) return null;
    return { lane: lane, step: step };
}

function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function toggleStep(lane, step, forceOn) {
    if (forceOn) {
        sequence[lane][step] = 1;
    } else {
        sequence[lane][step] = sequence[lane][step] ? 0 : 1;
    }
    if (sequence[lane][step] && probabilities[lane][step] <= 0) {
        probabilities[lane][step] = 1;
    }
}

function soloCell(laneIndex, step) {
    for (var lane = 0; lane < lanes; lane++) {
        for (var s = 0; s < steps; s++) {
            sequence[lane][s] = (lane === laneIndex && s === step) ? 1 : 0;
            probabilities[lane][s] = sequence[lane][s] ? 1 : probabilities[lane][s];
        }
    }
    mgraphics.redraw();
}

function clearPattern() {
    initData();
    mgraphics.redraw();
}

function randomizePattern() {
    for (var lane = 0; lane < lanes; lane++) {
        for (var step = 0; step < steps; step++) {
            var active = Math.random() > 0.6 ? 1 : 0;
            sequence[lane][step] = active;
            probabilities[lane][step] = active ? (0.5 + Math.random() * 0.5) : probabilities[lane][step];
        }
    }
    mgraphics.redraw();
}

function getvalueof() {
    return {
        sequence: sequence,
        probabilities: probabilities,
        baseVelocities: baseVelocities,
        globals: {
            step: currentStep,
            probDepth: globalProbDepth,
            jitter: globalJitter,
            velocityRand: globalVelocityRand
        }
    };
}

function setvalueof(v) {
    if (!v) return;
    if (v.sequence) {
        for (var lane = 0; lane < lanes; lane++) {
            for (var step = 0; step < steps; step++) {
                sequence[lane][step] = v.sequence[lane] && v.sequence[lane][step] ? 1 : 0;
            }
        }
    }
    if (v.probabilities) {
        for (var lane = 0; lane < lanes; lane++) {
            for (var step = 0; step < steps; step++) {
                var val = v.probabilities[lane] && v.probabilities[lane][step];
                probabilities[lane][step] = typeof val === 'number' ? clamp(val, 0, 1) : probabilities[lane][step];
            }
        }
    }
    if (v.baseVelocities) {
        for (var lane = 0; lane < lanes; lane++) {
            for (var step = 0; step < steps; step++) {
                var vel = v.baseVelocities[lane] && v.baseVelocities[lane][step];
                if (typeof vel === 'number') {
                    baseVelocities[lane][step] = Math.max(1, Math.min(127, Math.round(vel)));
                }
            }
        }
    }
    if (v.globals) {
        if (typeof v.globals.step === 'number') {
            currentStep = v.globals.step % steps;
            lastStep = clamp(currentStep - 1, 0, steps - 1);
        }
        if (typeof v.globals.probDepth === 'number') globalProbDepth = clamp(v.globals.probDepth, 0, 1);
        if (typeof v.globals.jitter === 'number') globalJitter = clamp(v.globals.jitter, 0, 0.5);
        if (typeof v.globals.velocityRand === 'number') globalVelocityRand = clamp(v.globals.velocityRand, 0, 1);
    }
    mgraphics.redraw();
}

function notifydeleted() {
    if (ui) ui.dispose();
}
notifydeleted.local = 1;

// --- Utility ---

function clamp(v, min, max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
}


function onclick(x, y, but, cmd, shift, capslock, option, ctrl) { handleClick(x, y, but, cmd, shift, capslock, option, ctrl); }
function ondrag(x, y, but, cmd, shift, capslock, option, ctrl) { handleDrag(x, y, but, cmd, shift, capslock, option, ctrl); }
function onidle(x, y, but, cmd, shift, capslock, option, ctrl) { handleIdle(x, y); }
function onidleout(x, y, but, cmd, shift, capslock, option, ctrl) { handleIdleOut(x, y); }
function ondblclick(x, y, but, cmd, shift, capslock, option, ctrl) { handleDoubleClick(x, y); }
