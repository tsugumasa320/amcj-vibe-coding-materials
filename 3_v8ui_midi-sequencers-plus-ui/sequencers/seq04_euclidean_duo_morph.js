/*
 * seq04_euclidean.js
 * 2つのユークリッドパターンをクロスフェードしてモーフィングする16ステップシーケンサー。
 * 使い方:
 *   1. Maxのjsuiに読み込むとパターンA/Bとモーフ結果が表示されます。
 *   2. 外部bangでステップが進行、msg_int 1でステップ位置をリセット。
 *   3. パターンA/BはSteps・Pulses・Rotateを±ボタンで調整、中央のMorphスライダーでA↔Bの比率を変更。
 */
autowatch = 1;

post("[seq04_euclidean] Euclidean duo morph. External bang advances, msg_int 1 resets.\n");
post("Controls: Pattern A/B steps & pulses (±), rotate, Morph slider, CLEAR/RANDOM buttons.\n");
post("[seq04_euclidean] ユークリッドパターンを2本用意し、モーフで行き来するシーケンサー。bangで進行、msg_int 1でリセット。\n");
post("操作: Steps/Pulses/Rotateを±で調整し、MorphスライダーでA↔Bをブレンド。CLEAR/RANDOMボタン付き。\n");

// --- Helpers (embedded) ---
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

// --- Pattern data ---
var steps = 16;
var patterns = [
    { name: 'A', color: [0.25, 0.6, 1, 1], note: 60, steps: 16, pulses: 5, rotate: 0, pattern: [] },
    { name: 'B', color: [1, 0.5, 0.2, 1], note: 62, steps: 12, pulses: 4, rotate: 0, pattern: [] }
];
var morphValue = 0.5;
var morphSliderRect = null;
var patternControlRects = [null, null];
var currentStep = 0;
var lastStep = steps - 1;
var flashTimers = [0, 0, 0]; // A, B, morph

var gridTop = 110;
var gridLeft = 260;
var gridRight = 80;
var gridBottom = 120;
var rowHeight = 70;
var stepWidth = 0;

var ui = new UIBase(this);
ui.init({ autofill: 0, relativeCoords: 0 });
ui.registerPointerHandlers({
    onclick: handleClick,
    ondrag: handleDrag,
    onidle: handleIdle,
    onidleout: handleIdleOut,
    ondblclick: function () {},
    onresize: function () { mgraphics.redraw(); }
});

var animTask = ui.createAnimator(function () {
    for (var i = 0; i < flashTimers.length; i++) {
        if (flashTimers[i] > 0) {
            flashTimers[i] -= 0.05;
            if (flashTimers[i] < 0) flashTimers[i] = 0;
        }
    }
    mgraphics.redraw();
}, 40);

function initPatterns() {
    for (var i = 0; i < patterns.length; i++) {
        updatePattern(i);
    }
}

function updatePattern(index) {
    var info = patterns[index];
    info.steps = clamp(Math.round(info.steps), 1, 16);
    info.pulses = clamp(Math.round(info.pulses), 0, info.steps);
    info.rotate = clampModulo(Math.round(info.rotate), info.steps);
    info.pattern = computeEuclidean(info.steps, info.pulses, info.rotate);
}

function computeEuclidean(totalSteps, pulses, rotate) {
    totalSteps = clamp(totalSteps, 1, 16);
    pulses = clamp(pulses, 0, totalSteps);
    rotate = clampModulo(rotate, totalSteps);
    var result = new Array(steps);
    for (var i = 0; i < steps; i++) result[i] = 0;
    if (pulses === 0) return result;

    var bucket = 0;
    for (var i = 0; i < totalSteps; i++) {
        bucket += pulses;
        if (bucket >= totalSteps) {
            bucket -= totalSteps;
            result[i] = 1;
        } else {
            result[i] = 0;
        }
    }

    if (rotate > 0 && totalSteps > 0) {
        var rotated = [];
        for (var j = 0; j < totalSteps; j++) {
            rotated[(j + rotate) % totalSteps] = result[j];
        }
        for (var k = 0; k < totalSteps; k++) {
            result[k] = rotated[k];
        }
    }

    for (var t = totalSteps; t < steps; t++) result[t] = 0;
    return result;
}

initPatterns();

function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        lastStep = steps - 1;
        for (var i = 0; i < flashTimers.length; i++) flashTimers[i] = 0;
        mgraphics.redraw();
    }
}

function bang() {
    var morphPattern = getMorphPattern();
    var globalStep = currentStep;
    lastStep = globalStep;

    for (var lane = 0; lane < 2; lane++) {
        flashTimers[lane] = patterns[lane].pattern[globalStep] ? 1 : 0;
    }

    if (morphPattern[globalStep]) {
        flashTimers[2] = 1;
        var origin = morphOriginSource(globalStep);
        var note = origin === 1 ? patterns[1].note : patterns[0].note;
        outlet(0, [note, 100, globalStep, origin]);
    } else {
        flashTimers[2] = 0;
    }

    currentStep = (currentStep + 1) % steps;
    mgraphics.redraw();
}

function morphOriginSource(stepIndex) {
    var info = getMorphInfo();
    return info.source[stepIndex];
}

function getMorphPattern() {
    return getMorphInfo().pattern;
}

function getMorphInfo() {
    var patternA = patterns[0].pattern;
    var patternB = patterns[1].pattern;
    var morph = clamp(morphValue, 0, 1);
    var diffIndices = [];
    for (var i = 0; i < steps; i++) {
        if (patternA[i] !== patternB[i]) diffIndices.push(i);
    }
    var switchCount = Math.round(morph * diffIndices.length);
    var pattern = [];
    var source = [];
    for (var j = 0; j < steps; j++) {
        pattern[j] = patternA[j];
        source[j] = 0;
    }
    for (var k = 0; k < diffIndices.length; k++) {
        if (k < switchCount) {
            var idx = diffIndices[k];
            pattern[idx] = patternB[idx];
            source[idx] = 1;
        }
    }
    return { pattern: pattern, source: source };
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];

    mgraphics.set_source_rgba(0.04, 0.04, 0.06, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    drawHeader(width);
    drawMorphSlider(width);
    drawPatternSection(width, height);
    drawFooterButtons(width, height);
}

function drawHeader(width) {
    mgraphics.set_font_size(18);
    mgraphics.set_source_rgba(0.8, 0.8, 0.85, 1);
    mgraphics.move_to(40, 40);
    mgraphics.show_text('EUCLIDEAN DUO MORPH');
}

function drawMorphSlider(width) {
    var sliderWidth = width - 160;
    var sliderX = 80;
    var sliderY = 80;
    var sliderH = 14;
    morphSliderRect = { x: sliderX, y: sliderY - sliderH / 2, w: sliderWidth, h: sliderH };

    mgraphics.set_source_rgba(0.15, 0.19, 0.25, 1);
    mgraphics.rectangle(morphSliderRect.x, morphSliderRect.y, morphSliderRect.w, morphSliderRect.h);
    mgraphics.fill();

    var handleX = morphSliderRect.x + morphSliderRect.w * morphValue - 6;
    mgraphics.set_source_rgba(0.9, 0.6, 0.2, 1);
    mgraphics.rectangle(handleX, morphSliderRect.y - 4, 12, morphSliderRect.h + 8);
    mgraphics.fill();

    mgraphics.set_font_size(12);
    mgraphics.set_source_rgba(0.7, 0.7, 0.75, 0.9);
    mgraphics.move_to(sliderX, sliderY - 8);
    mgraphics.show_text('MORPH');
}

function drawPatternSection(width, height) {
    var gridWidth = width - gridLeft - gridRight;
    stepWidth = gridWidth / steps;
    patternControlRects = [];

    var labels = ['PATTERN A', 'PATTERN B', 'MORPHED'];
    var colors = [patterns[0].color, patterns[1].color, [0.5, 0.9, 0.6, 1]];

    for (var i = 0; i < 3; i++) {
        var rowTop = gridTop + i * rowHeight;
        drawPatternRow(i, rowTop, labels[i], colors[i]);
    }
}

function drawPatternRow(rowIndex, rowTop, label, color) {
    if (rowIndex < 2) {
        var ctrl = drawPatternControls(rowIndex, rowTop);
        patternControlRects[rowIndex] = ctrl;
    }

    mgraphics.set_font_size(12);
    mgraphics.set_source_rgba(0.75, 0.75, 0.8, 1);
    mgraphics.move_to(gridLeft + 10, rowTop + 12);
    mgraphics.show_text(label);

    var pattern = rowIndex === 0 ? patterns[0].pattern : rowIndex === 1 ? patterns[1].pattern : getMorphPattern();
    var diffInfo = rowIndex === 2 ? getMorphInfo() : null;

    var gridY = rowTop + 24;
    for (var step = 0; step < steps; step++) {
        var x = gridLeft + step * stepWidth;
        var isActive = pattern[step] === 1;
        var baseColor = isActive ? color : [0.18, 0.18, 0.22, 1];
        if (rowIndex === 2 && diffInfo && diffInfo.source[step] === 1) {
            baseColor = [color[0], color[1], color[2], 1];
        }
        if (step === lastStep) {
            mgraphics.set_source_rgba(1, 0.25, 0.25, 0.35);
            mgraphics.rectangle(x, gridY - 4, stepWidth, rowHeight - 34);
            mgraphics.fill();
        }

        mgraphics.set_source_rgba(baseColor[0], baseColor[1], baseColor[2], isActive ? 0.95 : 0.4);
        mgraphics.rectangle(x + 2, gridY, stepWidth - 4, rowHeight - 38);
        mgraphics.fill();

        if (isActive) {
            var flash = flashTimers[rowIndex];
            if (flash > 0) {
                mgraphics.set_source_rgba(1, 1, 1, flash * 0.35);
                mgraphics.rectangle(x + 2, gridY, stepWidth - 4, rowHeight - 38);
                mgraphics.fill();
            }
            mgraphics.set_source_rgba(1, 1, 1, 0.15);
            mgraphics.rectangle(x + 4, gridY + 4, stepWidth - 8, rowHeight - 46);
            mgraphics.fill();
        }
    }
}

function drawPatternControls(index, rowTop) {
    var info = patterns[index];
    var xBase = 30;
    var y = gridTop + index * rowHeight + 30;
    var rects = {};

    mgraphics.set_font_size(11);
    mgraphics.set_source_rgba(0.7, 0.7, 0.75, 1);
    mgraphics.move_to(xBase, y);
    mgraphics.show_text('Steps ' + info.steps);
    rects.stepsMinus = drawMiniButton(xBase + 120, y - 14, '-');
    rects.stepsPlus = drawMiniButton(xBase + 142, y - 14, '+');

    mgraphics.move_to(xBase, y + 28);
    mgraphics.show_text('Pulses ' + info.pulses);
    rects.pulsesMinus = drawMiniButton(xBase + 120, y + 14, '-');
    rects.pulsesPlus = drawMiniButton(xBase + 142, y + 14, '+');

    mgraphics.move_to(xBase, y + 56);
    mgraphics.show_text('Rotate ' + info.rotate);
    rects.rotateMinus = drawMiniButton(xBase + 120, y + 42, '-');
    rects.rotatePlus = drawMiniButton(xBase + 142, y + 42, '+');

    return rects;
}

function drawMiniButton(x, y, label) {
    var w = 18;
    var h = 18;
    mgraphics.set_source_rgba(0.15, 0.2, 0.28, 1);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.3, 0.6, 0.9, 1);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.stroke();

    mgraphics.set_font_size(12);
    mgraphics.set_source_rgba(0.85, 0.9, 1, 1);
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(x + w / 2 - textWidth / 2, y + h / 2 + 4);
    mgraphics.show_text(label);

    return { x: x, y: y, w: w, h: h };
}

function drawFooterButtons(width, height) {
    var y = height - 60;
    drawButton(gridLeft, y, 60, 25, 'CLEAR', [0.8, 0.2, 0.2, 1]);
    drawButton(gridLeft + 70, y, 80, 25, 'RANDOM', [0.2, 0.6, 0.8, 1]);
}

function drawButton(x, y, w, h, label, color) {
    mgraphics.set_source_rgba(color[0] * 0.3, color[1] * 0.3, color[2] * 0.3, 1);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.fill();
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.set_line_width(1);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.stroke();
    mgraphics.set_font_size(10);
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(x + w / 2 - textWidth / 2, y + h / 2 + 3);
    mgraphics.show_text(label);
}

// --- Interaction ---
function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (checkFooterButtons(x, y)) return;
    if (checkMorphSlider(x, y)) return;
    if (checkPatternControls(x, y)) return;
}

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (activeSliderId === 'morph') {
        updateMorphFromPointer(x);
        return;
    }
}

function handleIdle(x, y) {
    handleHoverMorph(x, y);
}

function handleIdleOut(x, y) {
    activeSliderId = null;
}

var activeSliderId = null;

function checkMorphSlider(x, y) {
    if (!morphSliderRect) return false;
    if (pointInRect(x, y, morphSliderRect)) {
        activeSliderId = 'morph';
        updateMorphFromPointer(x);
        return true;
    }
    return false;
}

function updateMorphFromPointer(pointerX) {
    var rect = morphSliderRect;
    if (!rect) return;
    var normalized = clamp((pointerX - rect.x) / rect.w, 0, 1);
    morphValue = normalized;
    mgraphics.redraw();
}

function checkPatternControls(x, y) {
    for (var i = 0; i < patternControlRects.length; i++) {
        var ctrl = patternControlRects[i];
        if (!ctrl) continue;
        if (pointInRect(x, y, ctrl.stepsMinus)) {
            patterns[i].steps -= 1;
            updatePattern(i);
            mgraphics.redraw();
            return true;
        }
        if (pointInRect(x, y, ctrl.stepsPlus)) {
            patterns[i].steps += 1;
            updatePattern(i);
            mgraphics.redraw();
            return true;
        }
        if (pointInRect(x, y, ctrl.pulsesMinus)) {
            patterns[i].pulses -= 1;
            updatePattern(i);
            mgraphics.redraw();
            return true;
        }
        if (pointInRect(x, y, ctrl.pulsesPlus)) {
            patterns[i].pulses += 1;
            updatePattern(i);
            mgraphics.redraw();
            return true;
        }
        if (pointInRect(x, y, ctrl.rotateMinus)) {
            patterns[i].rotate -= 1;
            updatePattern(i);
            mgraphics.redraw();
            return true;
        }
        if (pointInRect(x, y, ctrl.rotatePlus)) {
            patterns[i].rotate += 1;
            updatePattern(i);
            mgraphics.redraw();
            return true;
        }
    }
    return false;
}

function checkFooterButtons(x, y) {
    var size = mgraphics.size;
    var height = size[1];
    var yBtn = height - 60;
    if (pointInRect(x, y, { x: gridLeft, y: yBtn, w: 60, h: 25 })) {
        clearPatterns();
        return true;
    }
    if (pointInRect(x, y, { x: gridLeft + 70, y: yBtn, w: 80, h: 25 })) {
        randomizePatterns();
        return true;
    }
    return false;
}

function clearPatterns() {
    for (var i = 0; i < patterns.length; i++) {
        patterns[i].pulses = 0;
        updatePattern(i);
    }
    mgraphics.redraw();
}

function randomizePatterns() {
    for (var i = 0; i < patterns.length; i++) {
        patterns[i].steps = 12 + Math.floor(Math.random() * 5);
        patterns[i].pulses = Math.floor(Math.random() * (patterns[i].steps + 1));
        patterns[i].rotate = Math.floor(Math.random() * patterns[i].steps);
        updatePattern(i);
    }
    morphValue = Math.random();
    mgraphics.redraw();
}

function handleHoverMorph(x, y) {
    // optional future use
}

// --- Utilities ---
function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function clamp(v, min, max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
}

function clampModulo(v, modulo) {
    if (modulo <= 0) return 0;
    var r = v % modulo;
    if (r < 0) r += modulo;
    return r;
}

function notifydeleted() {
    if (ui) ui.dispose();
}
notifydeleted.local = 1;


function onclick(x, y, but, cmd, shift, capslock, option, ctrl) { handleClick(x, y, but, cmd, shift, capslock, option, ctrl); }
function ondrag(x, y, but, cmd, shift, capslock, option, ctrl) { handleDrag(x, y, but, cmd, shift, capslock, option, ctrl); }
function onidle(x, y, but, cmd, shift, capslock, option, ctrl) { handleIdle(x, y); }
function onidleout(x, y, but, cmd, shift, capslock, option, ctrl) { handleIdleOut(x, y); }
