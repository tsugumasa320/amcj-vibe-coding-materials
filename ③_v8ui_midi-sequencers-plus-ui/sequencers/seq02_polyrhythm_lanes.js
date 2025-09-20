/*
 * seq02_polyrhythm.js
 * 各レーンの長さと回転を独立制御するポリリズム・シーケンサー。UI/Baseなどのヘルパーを内包する自立型スクリプト。
 * 使い方:
 *   1. Maxのjsuiオブジェクトにロードするとレーンごとのグリッドとコントロールが表示されます。
 *   2. 外部から送った bang の回数に応じてステップが前進します。`msg_int 1` でグローバルステップ位置をリセット。
 *   3. グリッドをクリック/ドラッグでステップON/OFF。右側のボタンで長さ/回転を調整できます。
 */
autowatch = 1;

post("[seq02_polyrhythm] Polyrhythm lanes. External bang advances global column; length/rotation knobs adjust per lane.\n");
post("Controls: Click toggle, Shift-drag paint, Cmd+Opt+Click solo, note ± (Cmd=±12), CLEAR/RANDOM buttons.\n");
post("[seq02_polyrhythm] レーンごとに長さ/回転が異なるポリリズム。bangで列が進み、各レーンは長さ/回転/音高を調整可能。\n");
post("操作: クリックでON/OFF、Shiftドラッグで塗り、Cmd+Opt+クリックでソロ。ノート±（Cmdで±12）、CLEAR/RANDOMボタンあり。\n");

// --- Embedded helpers (no external includes) ---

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

// --- Polyrhythm data model ---

var lanes = [
    { name: 'LANE A', note: 36, length: 8, rotation: 0 },
    { name: 'LANE B', note: 38, length: 12, rotation: 0 },
    { name: 'LANE C', note: 42, length: 5, rotation: 0 },
    { name: 'LANE D', note: 46, length: 7, rotation: 0 }
];

var maxSteps = 16;
var sequence = [];
for (var i = 0; i < lanes.length; i++) {
    sequence[i] = [];
    for (var s = 0; s < maxSteps; s++) {
        sequence[i][s] = 0;
    }
}

var currentStep = 0;
var lastGlobalStep = maxSteps - 1;
var lanePlayheads = [];
var laneFlashTimers = [];
for (var j = 0; j < lanes.length; j++) {
    lanePlayheads[j] = 0;
    laneFlashTimers[j] = 0;
}

var gridTop = 70;
var laneHeight = 90;
var dialRadius = 28;
var gridLeftMargin = 150;
var gridRightMargin = 220;
var laneControls = [];
var selectedLane = -1;
var selectedStep = -1;
var hoveredLane = -1;
var hoveredStep = -1;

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
    for (var i = 0; i < laneFlashTimers.length; i++) {
        if (laneFlashTimers[i] > 0) {
            laneFlashTimers[i] -= 0.05;
            if (laneFlashTimers[i] < 0) laneFlashTimers[i] = 0;
        }
    }
    mgraphics.redraw();
}

function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        lastGlobalStep = maxSteps - 1;
        for (var i = 0; i < lanePlayheads.length; i++) {
            lanePlayheads[i] = 0;
            laneFlashTimers[i] = 0;
        }
        mgraphics.redraw();
    }
}

function bang() {
    var globalStep = currentStep;
    lastGlobalStep = globalStep;
    for (var laneIndex = 0; laneIndex < lanes.length; laneIndex++) {
        var lane = lanes[laneIndex];
        var len = Math.max(1, lane.length);
        var patternIndex = (globalStep + lane.rotation) % len;
        lanePlayheads[laneIndex] = patternIndex;
        var active = sequence[laneIndex][patternIndex];
        if (active) {
            laneFlashTimers[laneIndex] = 1;
            outlet(0, [lane.note, 100, globalStep, laneIndex]);
        }
    }
    currentStep = (currentStep + 1) % maxSteps;
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];

    mgraphics.set_source_rgba(0.04, 0.04, 0.06, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    drawLabel('POLYRHYTHM LANES', 30, 40, 20, [0.8, 0.8, 0.8, 1]);

    var gridWidth = width - gridLeftMargin - gridRightMargin;
    var stepWidth = gridWidth / maxSteps;
    laneControls = [];

    var step = lastGlobalStep;
    var playheadX = gridLeftMargin + step * stepWidth;
    mgraphics.set_source_rgba(1, 0.2, 0.2, 0.25);
    mgraphics.rectangle(playheadX, gridTop - 20, stepWidth, (laneHeight * lanes.length) + 40);
    mgraphics.fill();
    mgraphics.set_line_width(2);
    mgraphics.set_source_rgba(1, 0.3, 0.3, 0.6);
    mgraphics.move_to(playheadX + stepWidth / 2, gridTop - 30);
    mgraphics.line_to(playheadX + stepWidth / 2, gridTop + laneHeight * lanes.length + 20);
    mgraphics.stroke();

    for (var laneIndex = 0; laneIndex < lanes.length; laneIndex++) {
        var lane = lanes[laneIndex];
        var rowTop = gridTop + laneIndex * laneHeight;
        var rowCenterY = rowTop + laneHeight / 2;

        drawLaneDial(laneIndex, 70, rowCenterY, lane);
        drawLaneGrid(laneIndex, lane, rowTop, gridLeftMargin, gridWidth, stepWidth);
        drawLaneControls(laneIndex, lane, rowTop, width - gridRightMargin + 20);
    }

    drawButton(gridLeftMargin, height - 40, 60, 25, 'CLEAR', [0.8, 0.2, 0.2, 1]);
    drawButton(gridLeftMargin + 70, height - 40, 60, 25, 'RANDOM', [0.2, 0.6, 0.8, 1]);

    mgraphics.set_font_size(10);
    mgraphics.set_source_rgba(0.7, 0.7, 0.7, 0.6);
    mgraphics.move_to(gridLeftMargin + 150, height - 42);
    mgraphics.show_text('Click: Toggle | Shift+Drag: Paint | Cmd+Opt+Click: Solo | Note ± (Cmd=±12)');
}

function drawLaneDial(laneIndex, cx, cy, lane) {
    var len = Math.max(1, lane.length);
    var baseRadius = dialRadius;

    mgraphics.set_line_width(6);
    mgraphics.set_source_rgba(0.15, 0.15, 0.2, 1);
    mgraphics.arc(cx, cy, baseRadius + 4, 0, Math.PI * 2);
    mgraphics.stroke();

    var startAngle = -Math.PI / 2;
    var fullStepAngle = (Math.PI * 2) / maxSteps;

    for (var step = 0; step < maxSteps; step++) {
        var angleStart = startAngle + step * fullStepAngle;
        var angleEnd = angleStart + fullStepAngle * 0.9;
        var patternIndex = (step + lane.rotation) % len;
        var isCurrent = (step < len && lanePlayheads[laneIndex] === patternIndex);
        if (step >= len) {
            mgraphics.set_source_rgba(0.15, 0.15, 0.2, 0.3);
        } else if (isCurrent) {
            var flash = laneFlashTimers[laneIndex];
            mgraphics.set_source_rgba(0.3 + flash * 0.5, 0.8, 1, 0.95);
        } else if (sequence[laneIndex][patternIndex]) {
            mgraphics.set_source_rgba(0.2, 0.7, 1, 0.9);
        } else {
            mgraphics.set_source_rgba(0.2, 0.2, 0.3, 0.6);
        }
        mgraphics.set_line_width(5);
        mgraphics.arc(cx, cy, baseRadius, angleStart, angleEnd);
        mgraphics.stroke();
    }

    var rotationAngle = startAngle + (lane.rotation / len) * Math.PI * 2;
    mgraphics.set_source_rgba(1, 0.6, 0.2, 0.8);
    mgraphics.set_line_width(3);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(rotationAngle) * (baseRadius + 6), cy + Math.sin(rotationAngle) * (baseRadius + 6));
    mgraphics.stroke();

    mgraphics.set_font_size(11);
    mgraphics.set_source_rgba(0.8, 0.8, 0.8, 1);
    var label = lane.name;
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(cx - textWidth / 2, cy + baseRadius + 18);
    mgraphics.show_text(label);
}

function drawLaneGrid(laneIndex, lane, rowTop, gridLeft, gridWidth, stepWidth) {
    var len = Math.max(1, lane.length);
    var rowHeight = laneHeight - 20;
    var cellTop = rowTop + 10;

    for (var step = 0; step < maxSteps; step++) {
        var x = gridLeft + step * stepWidth;
        var patternIndex = (step + lane.rotation) % len;
        var isWithinLength = step < len;
        var isActive = isWithinLength && sequence[laneIndex][patternIndex];
        var isHovered = (hoveredLane === laneIndex && hoveredStep === step);
        var isCurrentColumn = (step === lastGlobalStep);
        var flash = laneFlashTimers[laneIndex];

        if (!isWithinLength) {
            mgraphics.set_source_rgba(0.12, 0.12, 0.16, 0.35);
        } else if (isHovered) {
            mgraphics.set_source_rgba(0.45, 0.45, 0.55, 1);
        } else if (isCurrentColumn && isActive) {
            mgraphics.set_source_rgba(0.3 + flash * 0.5, 0.85, 1, 0.95);
        } else if (isActive) {
            mgraphics.set_source_rgba(0.2, 0.6, 1, 0.9);
        } else if (isCurrentColumn) {
            mgraphics.set_source_rgba(0.25, 0.25, 0.3, 0.6);
        } else {
            mgraphics.set_source_rgba(0.18, 0.18, 0.22, 1);
        }

        mgraphics.rectangle(x + 2, cellTop, stepWidth - 4, rowHeight);
        mgraphics.fill();

        if (isActive) {
            mgraphics.set_source_rgba(1, 1, 1, 0.15 + flash * 0.2);
            mgraphics.rectangle(x + stepWidth / 2 - 2, cellTop + rowHeight * 0.35, 4, rowHeight * 0.65);
            mgraphics.fill();
        }
    }
}

function drawLaneControls(laneIndex, lane, rowTop, baseX) {
    var ctrl = { lengthMinus: null, lengthPlus: null, rotationMinus: null, rotationPlus: null, noteMinus: null, notePlus: null };
    var btnW = 18;
    var btnH = 18;
    var spacing = 4;

    var lengthY = rowTop + 16;
    mgraphics.set_font_size(10);
    mgraphics.set_source_rgba(0.7, 0.7, 0.7, 1);
    mgraphics.move_to(baseX, lengthY - 4);
    mgraphics.show_text('LEN ' + lane.length);

    ctrl.lengthMinus = { x: baseX + 60, y: lengthY - btnH + 2, w: btnW, h: btnH };
    ctrl.lengthPlus = { x: baseX + 60 + btnW + spacing, y: lengthY - btnH + 2, w: btnW, h: btnH };
    drawMiniButton('-', ctrl.lengthMinus);
    drawMiniButton('+', ctrl.lengthPlus);

    var rotationY = rowTop + 48;
    mgraphics.move_to(baseX, rotationY - 4);
    mgraphics.show_text('ROT ' + lane.rotation);

    ctrl.rotationMinus = { x: baseX + 60, y: rotationY - btnH + 2, w: btnW, h: btnH };
    ctrl.rotationPlus = { x: baseX + 60 + btnW + spacing, y: rotationY - btnH + 2, w: btnW, h: btnH };
    drawMiniButton('-', ctrl.rotationMinus);
    drawMiniButton('+', ctrl.rotationPlus);

    var noteY = rowTop + 80;
    mgraphics.move_to(baseX, noteY - 4);
    mgraphics.show_text('NOTE ' + lane.note);

    ctrl.noteMinus = { x: baseX + 60, y: noteY - btnH + 2, w: btnW, h: btnH };
    ctrl.notePlus = { x: baseX + 60 + btnW + spacing, y: noteY - btnH + 2, w: btnW, h: btnH };
    drawMiniButton('-', ctrl.noteMinus);
    drawMiniButton('+', ctrl.notePlus);

    laneControls[laneIndex] = ctrl;
}

function drawMiniButton(label, rect) {
    mgraphics.set_source_rgba(0.15, 0.2, 0.25, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.w, rect.h);
    mgraphics.fill();
    mgraphics.set_line_width(1);
    mgraphics.set_source_rgba(0.3, 0.5, 0.6, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.w, rect.h);
    mgraphics.stroke();
    mgraphics.set_source_rgba(0.8, 0.9, 1, 1);
    mgraphics.set_font_size(10);
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(rect.x + rect.w / 2 - textWidth / 2, rect.y + rect.h / 2 + 4);
    mgraphics.show_text(label);
}

function drawLabel(text, x, y, size, color) {
    mgraphics.set_font_size(size || 12);
    color = color || [0.8, 0.8, 0.8, 1];
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.move_to(x, y);
    mgraphics.show_text(text);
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
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(x + w / 2 - textWidth / 2, y + h / 2 + 3);
    mgraphics.show_text(label);
}

function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var size = mgraphics.size;
    var height = size[1];
    var buttonY = height - 40;

    if (y >= buttonY && y <= buttonY + 25) {
        if (x >= gridLeftMargin && x <= gridLeftMargin + 60) {
            clearPattern();
            return;
        }
        if (x >= gridLeftMargin + 70 && x <= gridLeftMargin + 130) {
            randomizePattern();
            return;
        }
    }

    for (var laneIndex = 0; laneIndex < laneControls.length; laneIndex++) {
        var ctrl = laneControls[laneIndex];
        if (!ctrl) continue;
        if (pointInRect(x, y, ctrl.lengthMinus)) {
            adjustLength(laneIndex, -1);
            return;
        }
        if (pointInRect(x, y, ctrl.lengthPlus)) {
            adjustLength(laneIndex, 1);
            return;
        }
        if (pointInRect(x, y, ctrl.rotationMinus)) {
            adjustRotation(laneIndex, -1);
            return;
        }
        if (pointInRect(x, y, ctrl.rotationPlus)) {
            adjustRotation(laneIndex, 1);
            return;
        }
        if (pointInRect(x, y, ctrl.noteMinus)) {
            adjustNote(laneIndex, -1, cmd);
            return;
        }
        if (pointInRect(x, y, ctrl.notePlus)) {
            adjustNote(laneIndex, 1, cmd);
            return;
        }
    }

    var laneIndexHit = Math.floor((y - gridTop) / laneHeight);
    if (laneIndexHit < 0 || laneIndexHit >= lanes.length) return;

    var laneTop = gridTop + laneIndexHit * laneHeight;
    var cellTop = laneTop + 10;
    var sizeView = mgraphics.size;
    var gridWidth = sizeView[0] - gridLeftMargin - gridRightMargin;
    var stepWidth = gridWidth / maxSteps;
    var gridHeight = laneHeight - 20;

    if (x >= gridLeftMargin && x <= gridLeftMargin + gridWidth && y >= cellTop && y <= cellTop + gridHeight) {
        var step = Math.floor((x - gridLeftMargin) / stepWidth);
        if (step >= 0 && step < maxSteps) {
            if (cmd && option) {
                soloCell(laneIndexHit, step);
            } else {
                toggleStep(laneIndexHit, step, shift);
            }
            selectedLane = laneIndexHit;
            selectedStep = step;
            mgraphics.redraw();
        }
    }
}

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    var laneIndexHit = Math.floor((y - gridTop) / laneHeight);
    if (laneIndexHit < 0 || laneIndexHit >= lanes.length) return;
    var sizeView = mgraphics.size;
    var gridWidth = sizeView[0] - gridLeftMargin - gridRightMargin;
    var stepWidth = gridWidth / maxSteps;
    var laneTop = gridTop + laneIndexHit * laneHeight;
    var cellTop = laneTop + 10;
    var gridHeight = laneHeight - 20;

    if (x >= gridLeftMargin && x <= gridLeftMargin + gridWidth && y >= cellTop && y <= cellTop + gridHeight) {
        var step = Math.floor((x - gridLeftMargin) / stepWidth);
        if (step >= 0 && step < maxSteps) {
            if (step !== selectedStep || laneIndexHit !== selectedLane) {
                toggleStep(laneIndexHit, step, shift);
                selectedLane = laneIndexHit;
                selectedStep = step;
                mgraphics.redraw();
            }
        }
    }
}

function handleIdle(x, y) {
    var laneIndexHit = Math.floor((y - gridTop) / laneHeight);
    if (laneIndexHit >= 0 && laneIndexHit < lanes.length) {
        var sizeView = mgraphics.size;
        var gridWidth = sizeView[0] - gridLeftMargin - gridRightMargin;
        var stepWidth = gridWidth / maxSteps;
        var laneTop = gridTop + laneIndexHit * laneHeight;
        var cellTop = laneTop + 10;
        var gridHeight = laneHeight - 20;
        if (x >= gridLeftMargin && x <= gridLeftMargin + gridWidth && y >= cellTop && y <= cellTop + gridHeight) {
            var step = Math.floor((x - gridLeftMargin) / stepWidth);
            if (hoveredLane !== laneIndexHit || hoveredStep !== step) {
                hoveredLane = laneIndexHit;
                hoveredStep = step;
                mgraphics.redraw();
            }
            return;
        }
    }
    if (hoveredLane !== -1 || hoveredStep !== -1) {
        hoveredLane = -1;
        hoveredStep = -1;
        mgraphics.redraw();
    }
}

function handleIdleOut() {
    hoveredLane = -1;
    hoveredStep = -1;
    mgraphics.redraw();
}

function handleDoubleClick(x, y) {
    var laneIndexHit = Math.floor((y - gridTop) / laneHeight);
    if (laneIndexHit < 0 || laneIndexHit >= lanes.length) return;
    var len = Math.max(1, lanes[laneIndexHit].length);
    for (var step = 0; step < len; step++) {
        sequence[laneIndexHit][step] = 0;
    }
    mgraphics.redraw();
}

handleClick.local = 1;
handleDrag.local = 1;
handleIdle.local = 1;
handleIdleOut.local = 1;
handleDoubleClick.local = 1;

function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function toggleStep(laneIndex, globalStep, forceOn) {
    var lane = lanes[laneIndex];
    var len = Math.max(1, lane.length);
    var patternIndex = ((globalStep + lane.rotation) % len + len) % len;
    if (forceOn) {
        sequence[laneIndex][patternIndex] = 1;
    } else {
        sequence[laneIndex][patternIndex] = sequence[laneIndex][patternIndex] ? 0 : 1;
    }
}

function adjustLength(laneIndex, delta) {
    var lane = lanes[laneIndex];
    var newLen = Math.max(1, Math.min(maxSteps, lane.length + delta));
    if (newLen === lane.length) return;
    lane.length = newLen;
    lane.rotation = lane.rotation % newLen;
    mgraphics.redraw();
}

function adjustRotation(laneIndex, delta) {
    var lane = lanes[laneIndex];
    var len = Math.max(1, lane.length);
    if (len <= 1) {
        lane.rotation = 0;
        return;
    }
    lane.rotation = (lane.rotation + delta % len + len) % len;
    mgraphics.redraw();
}

function adjustNote(laneIndex, delta, octaveStep) {
    var lane = lanes[laneIndex];
    var stepSize = octaveStep ? 12 : 1;
    var newNote = Math.max(0, Math.min(127, lane.note + delta * stepSize));
    if (newNote === lane.note) return;
    lane.note = newNote;
    mgraphics.redraw();
}

function soloCell(laneIndex, globalStep) {
    var lane = lanes[laneIndex];
    var len = Math.max(1, lane.length);
    var targetIndex = ((globalStep + lane.rotation) % len + len) % len;
    for (var li = 0; li < lanes.length; li++) {
        var lenLi = Math.max(1, lanes[li].length);
        for (var s = 0; s < lenLi; s++) {
            sequence[li][s] = (li === laneIndex && s === targetIndex) ? 1 : 0;
        }
    }
    mgraphics.redraw();
}

function clearPattern() {
    for (var laneIndex = 0; laneIndex < lanes.length; laneIndex++) {
        var len = Math.max(1, lanes[laneIndex].length);
        for (var step = 0; step < len; step++) {
            sequence[laneIndex][step] = 0;
        }
    }
    mgraphics.redraw();
}

function randomizePattern() {
    for (var laneIndex = 0; laneIndex < lanes.length; laneIndex++) {
        var len = Math.max(1, lanes[laneIndex].length);
        for (var step = 0; step < len; step++) {
            sequence[laneIndex][step] = Math.random() > 0.6 ? 1 : 0;
        }
    }
    mgraphics.redraw();
}

function getvalueof() {
    return {
        lanes: lanes,
        sequence: sequence,
        currentStep: currentStep
    };
}

function setvalueof(v) {
    if (!v) return;
    if (v.lanes) {
        for (var i = 0; i < lanes.length && i < v.lanes.length; i++) {
            lanes[i].length = Math.max(1, Math.min(maxSteps, v.lanes[i].length || lanes[i].length));
            lanes[i].rotation = Math.max(0, Math.min(lanes[i].length - 1, v.lanes[i].rotation || 0));
            if (typeof v.lanes[i].note === 'number') {
                lanes[i].note = Math.max(0, Math.min(127, Math.floor(v.lanes[i].note)));
            }
        }
    }
    if (v.sequence) {
        for (var li = 0; li < lanes.length; li++) {
            for (var s = 0; s < maxSteps; s++) {
                sequence[li][s] = v.sequence[li] && v.sequence[li][s] ? 1 : 0;
            }
        }
    }
    if (typeof v.currentStep === 'number') {
        currentStep = v.currentStep % maxSteps;
    }
    mgraphics.redraw();
}

function notifydeleted() {
    if (ui) ui.dispose();
}

notifydeleted.local = 1;
