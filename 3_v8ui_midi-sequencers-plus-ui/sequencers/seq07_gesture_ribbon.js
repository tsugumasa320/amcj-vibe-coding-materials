/*
 * seq07_gesture_ribbon.js
 * ドローしたリボンジェスチャーを16ステップ化し、ノート/ベロシティを生成するシーケンサー。
 * 使い方:
 *   1. Maxのjsuiオブジェクトにロードするとリボンエディタが表示されます。
 *   2. リボン領域をドラッグして軌跡を描くと、各ステップの高さが音程として記録されます。Option+ドラッグで消去。
 *   3. 外部 bang が来るたびにステップが進み、描かれた高さからノートとベロシティを計算して `[note, velocity, step, lane]` を出力します。`msg_int 1` で再生位置をリセット。
 */
autowatch = 1;

post("[seq07_gesture_ribbon] Gesture ribbon sequencer. Draw paths, option-drag erases, external bang advances.\n");
post("Controls: Draw ribbon, Option-drag erase, CLEAR/RANDOM buttons, ROOT ± (Shift=±12).\n");
post("[seq07_gesture_ribbon] ジェスチャー描画で音程を決めるリボンシーケンサー。bangで進行、optionドラッグで消去。\n");
post("操作: リボンをドラッグで描画、Option+ドラッグで消去。CLEAR/RANDOM、ROOT±(Shiftで±12)ボタンあり。\n");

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
        if (typeof fn !== "function") return null;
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
        mgraphics.select_font_face("Arial", "normal", "normal");
        mgraphics.set_font_size(size || 12);
        color = color || [0.8, 0.8, 0.8, 1];
        mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
        mgraphics.move_to(x, y);
        mgraphics.show_text(text);
    }
};

var drawBackground = UIComponents.drawBackground;
var drawLabel = UIComponents.drawLabel;

// --- Sequencer configuration ---
var steps = 16;
var rootNote = 60; // C3 基準
var scaleOffsets = [0, 2, 4, 5, 7, 9, 11, 12];
var scaleName = "C Major";

var stepData = [];
var flashTimers = [];
var currentStep = 0;
var hoveredStep = -1;
var hoveredValue = 0.5;

var isDrawing = false;
var isErasing = false;
var lastPointerStep = -1;
var lastPointerValue = null;

function defaultStep() {
    return { active: 0, value: 0.5 };
}

function resetStepData() {
    stepData = [];
    flashTimers = [];
    for (var i = 0; i < steps; i++) {
        stepData[i] = defaultStep();
        flashTimers[i] = 0;
    }
    currentStep = currentStep % steps;
}

resetStepData();

var ui = new UIBase(this);
ui.init({ autofill: 0, relativeCoords: 0 });
ui.registerPointerHandlers({
    onclick: handleClick,
    ondrag: handleDrag,
    onidle: handleIdle,
    onidleout: handleIdleOut,
    ondblclick: handleDoubleClick,
    onresize: handleResize
});

var animTask = ui.createAnimator(animate, 40);

var buttonDefs = [
    { id: "clear", label: "CLEAR", onPress: function () { clearRibbon(); } },
    { id: "random", label: "RANDOM", onPress: function () { randomizeRibbon(); } },
    { id: "rootDown", label: "ROOT -", onPress: function (ctx) { adjustRoot(ctx && ctx.shift ? -12 : -1); } },
    { id: "rootUp", label: "ROOT +", onPress: function (ctx) { adjustRoot(ctx && ctx.shift ? 12 : 1); } }
];

// --- Layout helpers ---
function getLayout() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];

    var margins = {
        left: 80,
        right: 80,
        top: 70,
        bottomPanel: 120
    };

    var ribbonTop = margins.top + 35;
    var ribbonHeight = Math.max(120, height - ribbonTop - margins.bottomPanel);
    var ribbonWidth = Math.max(320, width - margins.left - margins.right);

    var ribbonRect = {
        x: margins.left,
        y: ribbonTop,
        width: ribbonWidth,
        height: ribbonHeight
    };

    var buttonY = ribbonRect.y + ribbonRect.height + 40;
    var buttonWidth = 78;
    var buttonHeight = 26;
    var buttonSpacing = 12;
    var buttonDefsLayout = [];
    var buttonX = ribbonRect.x;

    for (var i = 0; i < buttonDefs.length; i++) {
        buttonDefsLayout.push({
            id: buttonDefs[i].id,
            label: buttonDefs[i].label,
            onPress: buttonDefs[i].onPress,
            rect: {
                x: buttonX,
                y: buttonY,
                width: buttonWidth,
                height: buttonHeight
            }
        });
        buttonX += buttonWidth + buttonSpacing;
    }

    return {
        width: width,
        height: height,
        ribbon: ribbonRect,
        buttonLayout: buttonDefsLayout,
        stepWidth: ribbonWidth / steps,
        margins: margins
    };
}

// --- Button actions ---
function adjustRoot(delta) {
    rootNote = clamp(rootNote + delta, 36, 84);
}

function clearRibbon() {
    for (var i = 0; i < steps; i++) {
        stepData[i].active = 0;
        stepData[i].value = 0.5;
        flashTimers[i] = 0;
    }
}

function randomizeRibbon() {
    for (var i = 0; i < steps; i++) {
        var active = Math.random() > 0.55 ? 1 : 0;
        stepData[i].active = active;
        stepData[i].value = active ? Math.random() : 0.5;
        flashTimers[i] = 0;
    }
}



// --- Pointer handling ---
function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var layout = getLayout();
    var button = findButton(layout.buttonLayout, x, y);
    if (button) {
        button.onPress({ cmd: cmd, shift: shift, option: option, ctrl: ctrl });
        mgraphics.redraw();
        return;
    }

    if (!insideRibbon(layout.ribbon, x, y)) {
        return;
    }

    isDrawing = true;
    isErasing = option ? true : false;
    var pointer = pointerToStep(layout.ribbon, x, y);
    applyLine(-1, null, pointer.step, pointer.value, isErasing);
    lastPointerStep = pointer.step;
    lastPointerValue = pointer.value;
    mgraphics.redraw();
}
handleClick.local = 1;

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (!isDrawing) return;
    if (but === 0) {
        stopDrawing();
        return;
    }

    var layout = getLayout();
    if (!insideRibbon(layout.ribbon, x, y)) {
        hoveredStep = -1;
        mgraphics.redraw();
        return;
    }

    var pointer = pointerToStep(layout.ribbon, x, y);
    applyLine(lastPointerStep, lastPointerValue, pointer.step, pointer.value, isErasing);
    lastPointerStep = pointer.step;
    lastPointerValue = pointer.value;
    hoveredStep = pointer.step;
    hoveredValue = pointer.value;
    mgraphics.redraw();
}
handleDrag.local = 1;

function handleIdle(x, y, but, cmd, shift, capslock, option, ctrl) {
    var layout = getLayout();
    if (insideRibbon(layout.ribbon, x, y)) {
        var pointer = pointerToStep(layout.ribbon, x, y);
        hoveredStep = pointer.step;
        hoveredValue = pointer.value;
    } else {
        hoveredStep = -1;
    }
    mgraphics.redraw();
}
handleIdle.local = 1;

function handleIdleOut() {
    stopDrawing();
    hoveredStep = -1;
    mgraphics.redraw();
}
handleIdleOut.local = 1;

function handleDoubleClick(x, y) {
    var layout = getLayout();
    if (!insideRibbon(layout.ribbon, x, y)) return;
    var pointer = pointerToStep(layout.ribbon, x, y);
    var step = pointer.step;
    var target = stepData[step];
    target.active = target.active ? 0 : 1;
    if (target.active) {
        target.value = pointer.value;
    }
    mgraphics.redraw();
}
handleDoubleClick.local = 1;

function handleResize() {
    mgraphics.redraw();
}
handleResize.local = 1;

function stopDrawing() {
    isDrawing = false;
    isErasing = false;
    lastPointerStep = -1;
    lastPointerValue = null;
}

// --- Geometry helpers ---
function insideRibbon(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

function pointerToStep(rect, x, y) {
    var nx = clamp((x - rect.x) / rect.width, 0, 1);
    var ny = clamp((y - rect.y) / rect.height, 0, 1);
    var step = Math.max(0, Math.min(steps - 1, Math.floor(nx * steps)));
    return { step: step, value: ny };
}

function findButton(buttons, x, y) {
    for (var i = 0; i < buttons.length; i++) {
        var r = buttons[i].rect;
        if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
            return buttons[i];
        }
    }
    return null;
}

function applyLine(startStep, startValue, endStep, endValue, erase) {
    endValue = clamp(endValue, 0, 1);
    if (startStep === -1 || startValue === null) {
        setStepValue(endStep, endValue, erase);
        return;
    }

    startValue = clamp(startValue, 0, 1);
    if (startStep === endStep) {
        setStepValue(endStep, endValue, erase);
        return;
    }

    var diff = endStep - startStep;
    var stepsCount = Math.abs(diff);
    var direction = diff > 0 ? 1 : -1;
    for (var i = 0; i <= stepsCount; i++) {
        var step = startStep + i * direction;
        var t = stepsCount === 0 ? 1 : i / stepsCount;
        var value = startValue + (endValue - startValue) * t;
        setStepValue(step, value, erase);
    }
}

function setStepValue(step, value, erase) {
    if (step < 0 || step >= steps) return;
    var data = stepData[step];
    if (erase) {
        data.active = 0;
        data.value = 0.5;
    } else {
        data.active = 1;
        data.value = clamp(value, 0, 1);
    }
}

// --- Playback ---
function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        for (var i = 0; i < steps; i++) {
            flashTimers[i] = 0;
        }
        mgraphics.redraw();
    }
}

function bang() {
    var data = stepData[currentStep];
    if (data.active) {
        var noteIndex = computeNoteIndex(data.value);
        var note = rootNote + scaleOffsets[noteIndex];
        var velocity = computeVelocity(data.value);
        outlet(0, [note, velocity, currentStep, noteIndex]);
        flashTimers[currentStep] = 1;
    }
    currentStep = (currentStep + 1) % steps;
    mgraphics.redraw();
}

// --- Animation ---
function animate() {
    for (var i = 0; i < flashTimers.length; i++) {
        if (flashTimers[i] > 0) {
            flashTimers[i] -= 0.05;
            if (flashTimers[i] < 0) flashTimers[i] = 0;
        }
    }
    mgraphics.redraw();
}

// --- Drawing ---
function paint() {
    var layout = getLayout();
    var width = layout.width;
    var height = layout.height;
    var ribbon = layout.ribbon;

    drawBackground(width, height, [0.04, 0.05, 0.08, 1]);

    drawLabel("GESTURE RIBBON", ribbon.x, layout.margins.top, 20, [0.85, 0.85, 0.9, 1]);
    drawLabel("Root " + midiToNoteName(rootNote) + "  |  Scale " + scaleName, ribbon.x, layout.margins.top + 18, 12, [0.6, 0.7, 0.8, 0.8]);

    drawRibbonBackground(ribbon);
    drawRibbonGrid(ribbon, layout.stepWidth);
    drawRibbonData(ribbon, layout.stepWidth);
    drawButtons(layout.buttonLayout);
}

function drawRibbonBackground(rect) {
    mgraphics.set_source_rgba(0.1, 0.12, 0.16, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
    mgraphics.fill();
}

function drawRibbonGrid(rect, stepWidth) {
    var horizontalLines = scaleOffsets.length;
    mgraphics.set_line_width(1);

    // Horizontal guides
    for (var i = 0; i <= horizontalLines; i++) {
        var y = rect.y + (i / horizontalLines) * rect.height;
        var alpha = i === 0 || i === horizontalLines ? 0.45 : 0.2;
        mgraphics.set_source_rgba(0.4, 0.45, 0.5, alpha);
        mgraphics.move_to(rect.x, y);
        mgraphics.line_to(rect.x + rect.width, y);
        mgraphics.stroke();
    }

    // Vertical guides and step labels
    for (var step = 0; step < steps; step++) {
        var x = rect.x + step * stepWidth;
        var alpha = step % 4 === 0 ? 0.4 : 0.15;
        mgraphics.set_source_rgba(0.4, 0.45, 0.5, alpha);
        mgraphics.move_to(x, rect.y);
        mgraphics.line_to(x, rect.y + rect.height);
        mgraphics.stroke();
    }

    for (step = 0; step < steps; step++) {
        var labelX = rect.x + step * stepWidth + stepWidth / 2;
        var stepNum = (step + 1).toString();
        drawStepNumber(stepNum, labelX, rect.y - 6);
    }
}

function drawStepNumber(text, centerX, baselineY) {
    mgraphics.select_font_face("Arial", "normal", "normal");
    mgraphics.set_font_size(10);
    var width = mgraphics.text_measure(text)[0];
    mgraphics.set_source_rgba(0.6, 0.65, 0.7, 0.7);
    mgraphics.move_to(centerX - width / 2, baselineY);
    mgraphics.show_text(text);
}

function drawRibbonData(rect, stepWidth) {
    var prevActive = false;
    var prevX = 0;
    var prevY = 0;

    var playheadX = rect.x + currentStep * stepWidth;
    mgraphics.set_source_rgba(0.9, 0.35, 0.35, 0.25);
    mgraphics.rectangle(playheadX, rect.y, stepWidth, rect.height);
    mgraphics.fill();

    for (var i = 0; i < flashTimers.length; i++) {
        if (flashTimers[i] > 0) {
            var alpha = 0.35 * flashTimers[i];
            mgraphics.set_source_rgba(0.95, 0.8, 0.35, alpha);
            mgraphics.rectangle(rect.x + i * stepWidth, rect.y, stepWidth, rect.height);
            mgraphics.fill();
        }
    }

    if (hoveredStep >= 0) {
        mgraphics.set_source_rgba(0.4, 0.6, 0.95, 0.15);
        mgraphics.rectangle(rect.x + hoveredStep * stepWidth, rect.y, stepWidth, rect.height);
        mgraphics.fill();
    }

    // Draw connectors
    mgraphics.set_line_width(3);
    for (var step = 0; step < steps; step++) {
        var data = stepData[step];
        var xCenter = rect.x + step * stepWidth + stepWidth / 2;
        var yValue = rect.y + data.value * rect.height;

        if (data.active) {
            if (prevActive) {
                mgraphics.set_source_rgba(0.3, 0.75, 0.95, 0.85);
                mgraphics.move_to(prevX, prevY);
                mgraphics.line_to(xCenter, yValue);
                mgraphics.stroke();
            }
            prevActive = true;
            prevX = xCenter;
            prevY = yValue;
        } else {
            prevActive = false;
        }
    }

    // Draw pillars and note labels
    for (step = 0; step < steps; step++) {
        var cell = stepData[step];
        var centerX = rect.x + step * stepWidth + stepWidth / 2;
        var cellY = rect.y + cell.value * rect.height;
        var barWidth = stepWidth * 0.55;
        var barX = centerX - barWidth / 2;
        var bottom = rect.y + rect.height - 2;

        if (cell.active) {
            var noteIndex = computeNoteIndex(cell.value);
            var note = rootNote + scaleOffsets[noteIndex];
            var velocity = computeVelocity(cell.value);

            mgraphics.set_source_rgba(0.3, 0.75, 0.95, 0.5);
            var barHeight = Math.max(4, bottom - cellY);
            mgraphics.rectangle(barX, cellY, barWidth, barHeight);
            mgraphics.fill();

            mgraphics.set_source_rgba(0.95, 0.95, 0.98, 0.9);
            mgraphics.arc(centerX, cellY, 4, 0, Math.PI * 2);
            mgraphics.fill();

            var noteName = midiToNoteName(note);
            mgraphics.select_font_face("Arial", "normal", "normal");
            mgraphics.set_font_size(10);
            var text = noteName + " v" + velocity;
            var textWidth = mgraphics.text_measure(text)[0];
            mgraphics.set_source_rgba(0.75, 0.8, 0.9, 0.9);
            mgraphics.move_to(centerX - textWidth / 2, rect.y + rect.height + 18);
            mgraphics.show_text(text);
        } else {
            mgraphics.set_source_rgba(0.15, 0.2, 0.25, 0.9);
            mgraphics.rectangle(barX, bottom - 3, barWidth, 3);
            mgraphics.fill();
        }
    }

    if (hoveredStep >= 0) {
        var hoverX = rect.x + hoveredStep * stepWidth + stepWidth / 2;
        var hoverY = rect.y + hoveredValue * rect.height;
        var idx = computeNoteIndex(hoveredValue);
        var hoverNote = rootNote + scaleOffsets[idx];
        var hoverText = midiToNoteName(hoverNote) + " (preview)";
        mgraphics.set_source_rgba(0.9, 0.95, 1, 0.9);
        mgraphics.arc(hoverX, hoverY, 5, 0, Math.PI * 2);
        mgraphics.fill();
        mgraphics.select_font_face("Arial", "normal", "normal");
        mgraphics.set_font_size(11);
        var hw = mgraphics.text_measure(hoverText)[0];
        mgraphics.move_to(hoverX - hw / 2, hoverY - 10);
        mgraphics.show_text(hoverText);
    }
}

function drawButtons(buttons) {
    mgraphics.select_font_face("Arial", "normal", "normal");
    mgraphics.set_font_size(10);
    for (var i = 0; i < buttons.length; i++) {
        var rect = buttons[i].rect;
        mgraphics.set_source_rgba(0.18, 0.22, 0.28, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.fill();

        mgraphics.set_source_rgba(0.35, 0.4, 0.48, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.stroke();

        var label = buttons[i].label;
        var width = mgraphics.text_measure(label)[0];
        mgraphics.set_source_rgba(0.85, 0.9, 0.95, 0.9);
        mgraphics.move_to(rect.x + rect.width / 2 - width / 2, rect.y + rect.height / 2 + 3);
        mgraphics.show_text(label);
    }
}

// --- Utility helpers ---
function computeNoteIndex(value) {
    var idx = Math.round((scaleOffsets.length - 1) * (1 - value));
    return Math.max(0, Math.min(scaleOffsets.length - 1, idx));
}

function computeVelocity(value) {
    return Math.max(30, Math.min(127, Math.round(40 + (1 - value) * 70)));
}

function midiToNoteName(note) {
    var names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    var name = names[note % 12];
    var octave = Math.floor(note / 12) - 2; // 60 -> C3
    return name + octave;
}

function clamp(v, min, max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
}

// --- Preset handling ---
function getvalueof() {
    var payload = {
        version: 1,
        steps: steps,
        rootNote: rootNote,
        scaleOffsets: scaleOffsets,
        scaleName: scaleName,
        data: []
    };
    for (var i = 0; i < steps; i++) {
        payload.data[i] = {
            active: stepData[i].active,
            value: stepData[i].value
        };
    }
    return payload;
}

function setvalueof(v) {
    var payload = null;
    if (typeof v === "string") {
        try {
            payload = JSON.parse(v);
        } catch (e) {
            payload = null;
        }
    } else if (v && typeof v === "object") {
        payload = v;
    }

    if (!payload || !payload.data) return;

    rootNote = typeof payload.rootNote === "number" ? payload.rootNote : rootNote;
    if (payload.scaleOffsets && payload.scaleOffsets.length) {
        scaleOffsets = payload.scaleOffsets;
    }
    scaleName = payload.scaleName || scaleName;

    for (var i = 0; i < steps; i++) {
        var source = payload.data[i] || {};
        stepData[i].active = source.active ? 1 : 0;
        stepData[i].value = typeof source.value === "number" ? clamp(source.value, 0, 1) : 0.5;
        flashTimers[i] = 0;
    }
    mgraphics.redraw();
}

// --- Cleanup ---
function notifydeleted() {
    if (ui) ui.dispose();
}
notifydeleted.local = 1;

