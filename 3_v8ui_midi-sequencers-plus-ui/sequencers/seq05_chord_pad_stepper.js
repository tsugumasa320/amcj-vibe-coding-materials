
/*
 * seq05_chord_pad_stepper.js
 * 4つのコードパッドをステップごとに配置してボイシングをトリガーする和声シーケンサー。
 */
autowatch = 1;

post("[seq05_chord_pad] Chord pad stepper. External bang advances, msg_int 1 resets.\n");
post("Controls: Select a pad then apply to steps, CLEAR/RANDOM buttons.\n");
post("[seq05_chord_pad] 4つのコードパッドをステップごとに配置するシーケンサー。bangで進行、msg_int 1でリセット。\n");
post("操作: パッドを選んでステップをクリックで割り当て。CLEAR/RANDOMボタンあり。\n");

var steps = 16;
var chordPads = [
    { name: 'I', notes: [60, 64, 67], color: [0.4, 0.7, 1, 1] },
    { name: 'IV', notes: [65, 69, 72], color: [1, 0.6, 0.3, 1] },
    { name: 'V', notes: [67, 71, 74], color: [0.6, 1, 0.5, 1] },
    { name: 'vi', notes: [69, 72, 76], color: [0.9, 0.5, 0.8, 1] }
];
var sequence = new Array(steps).fill(-1);
var currentPad = 0;
var currentStep = 0;
var lastStep = steps - 1;
var lastAppliedStep = -1;

var gridTop = 160;
var gridLeft = 80;
var gridRight = 120;
var gridBottom = 120;
var stepWidth = 0;
var stepHeight = 60;

function initUI() {
    mgraphics.init();
    mgraphics.autofill = 0;
    mgraphics.relative_coords = 0;
    onclick = function (x, y, but, cmd, shift, capslock, option, ctrl) { handlePointer(x, y, shift, false); };
    ondrag = function (x, y, but, cmd, shift, capslock, option, ctrl) { handlePointer(x, y, shift, true); };
    onidle = function () {};
    onidleout = function () { lastAppliedStep = -1; };
}
initUI();

function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        lastStep = steps - 1;
        mgraphics.redraw();
    }
}

function bang() {
    lastStep = currentStep;
    var padIndex = sequence[currentStep];
    var chord = (padIndex >= 0 && padIndex < chordPads.length) ? chordPads[padIndex] : null;
    if (chord) {
        chord.notes.forEach(function (note) {
            outlet(0, [note, 100, currentStep, padIndex]);
        });
    }
    currentStep = (currentStep + 1) % steps;
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];

    mgraphics.set_source_rgba(0.05, 0.05, 0.08, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    drawHeader();
    drawPads(width);
    drawGrid(width, height);
    drawFooter(width, height);
}

function drawHeader() {
    mgraphics.set_font_size(18);
    mgraphics.set_source_rgba(0.85, 0.85, 0.9, 1);
    mgraphics.move_to(40, 40);
    mgraphics.show_text('CHORD PAD STEPPER');
}

function drawPads(width) {
    var padWidth = (width - 160) / chordPads.length;
    var padTop = 80;
    for (var i = 0; i < chordPads.length; i++) {
        var pad = chordPads[i];
        var x = 80 + i * padWidth;
        var rect = { x: x, y: padTop, w: padWidth - 10, h: 40 };
        var alpha = (i === currentPad) ? 0.95 : 0.6;
        mgraphics.set_source_rgba(pad.color[0], pad.color[1], pad.color[2], alpha);
        mgraphics.rectangle(rect.x, rect.y, rect.w, rect.h);
        mgraphics.fill();
        mgraphics.set_line_width(2);
        mgraphics.set_source_rgba(1, 1, 1, i === currentPad ? 0.8 : 0.4);
        mgraphics.rectangle(rect.x, rect.y, rect.w, rect.h);
        mgraphics.stroke();
        mgraphics.set_font_size(14);
        mgraphics.set_source_rgba(1, 1, 1, 0.9);
        mgraphics.move_to(rect.x + 10, rect.y + 26);
        mgraphics.show_text(pad.name);
    }
}

function drawGrid(width, height) {
    var gridWidth = width - gridLeft - gridRight;
    stepWidth = gridWidth / steps;
    var playheadX = gridLeft + lastStep * stepWidth;
    mgraphics.set_source_rgba(1, 0.2, 0.2, 0.25);
    mgraphics.rectangle(playheadX, gridTop - 10, stepWidth, stepHeight + 20);
    mgraphics.fill();

    for (var step = 0; step < steps; step++) {
        var x = gridLeft + step * stepWidth;
        mgraphics.set_source_rgba(0.2, 0.2, 0.26, step % 4 === 0 ? 0.7 : 0.4);
        mgraphics.set_line_width(step % 4 === 0 ? 2 : 1);
        mgraphics.move_to(x, gridTop);
        mgraphics.line_to(x, gridTop + stepHeight);
        mgraphics.stroke();

        var padIndex = sequence[step];
        var hasPad = padIndex >= 0 && padIndex < chordPads.length;
        var pad = hasPad ? chordPads[padIndex] : null;
        var color = hasPad ? pad.color : [0.12, 0.12, 0.16, 1];
        var alpha = hasPad ? 0.95 : 0.15;
        mgraphics.set_source_rgba(color[0], color[1], color[2], alpha);
        mgraphics.rectangle(x + 2, gridTop + 2, stepWidth - 4, stepHeight - 4);
        mgraphics.fill();

        if (step === lastStep) {
            mgraphics.set_source_rgba(1, 1, 1, 0.2);
            mgraphics.rectangle(x + 2, gridTop + 2, stepWidth - 4, stepHeight - 4);
            mgraphics.stroke();
        }
    }
}

function drawFooter(width, height) {
    var y = height - 80;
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

function handlePointer(x, y, shift, isDrag) {
    if (checkFooter(x, y)) return;
    var coords = gridCoords(x, y);
    if (!coords) return;
    if (coords.selectPad) {
        currentPad = coords.padIndex;
        lastAppliedStep = -1;
        mgraphics.redraw();
        return;
    }
    if (coords.step !== undefined) {
        if (!isDrag || coords.step != lastAppliedStep) {
            sequence[coords.step] = currentPad;
            lastAppliedStep = coords.step;
            mgraphics.redraw();
        }
    }
}

function checkFooter(x, y) {
    var size = mgraphics.size;
    var yBtn = size[1] - 80;
    if (pointInRect(x, y, { x: gridLeft, y: yBtn, w: 60, h: 25 })) {
        clearSequence();
        lastAppliedStep = -1;
        return true;
    }
    if (pointInRect(x, y, { x: gridLeft + 70, y: yBtn, w: 80, h: 25 })) {
        randomizeSequence();
        lastAppliedStep = -1;
        return true;
    }
    return false;
}

function clearSequence() {
    for (var i = 0; i < steps; i++) sequence[i] = -1;
    lastAppliedStep = -1;
    mgraphics.redraw();
}

function randomizeSequence() {
    for (var i = 0; i < steps; i++) sequence[i] = Math.floor(Math.random() * chordPads.length);
    currentPad = Math.floor(Math.random() * chordPads.length);
    mgraphics.redraw();
}

function gridCoords(x, y) {
    var size = mgraphics.size;
    var padWidth = (size[0] - 160) / chordPads.length;
    if (y >= 80 && y <= 120) {
        var padIndex = Math.max(0, Math.min(chordPads.length - 1, Math.floor((x - 80) / padWidth)));
        if (padIndex < 0 || padIndex >= chordPads.length) return null;
        return { selectPad: true, padIndex: padIndex };
    }
    if (x < gridLeft || x > gridLeft + stepWidth * steps) return null;
    if (y < gridTop || y > gridTop + stepHeight) return null;
    var step = Math.min(steps - 1, Math.floor((x - gridLeft) / stepWidth));
    return { step: step };
}

function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function getvalueof() {
    return { sequence: sequence.slice(), currentPad: currentPad };
}

function setvalueof(v) {
    if (!v) return;
    if (v.sequence) {
        for (var i = 0; i < steps; i++) {
            var src = v.sequence[i];
            if (typeof src === 'number' && src >= 0 && src < chordPads.length) {
                sequence[i] = Math.floor(src);
            } else {
                sequence[i] = -1;
            }
        }
    }
    if (typeof v.currentPad === 'number') {
        currentPad = Math.max(0, Math.min(chordPads.length - 1, Math.floor(v.currentPad)));
    }
    mgraphics.redraw();
}

notifydeleted = function () {};
notifydeleted.local = 1;
