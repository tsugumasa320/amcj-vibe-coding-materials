/*
 * seq06_ratchet_roller.js
 * ステップごとにラチェット回数とアクセントを設定できるパーカッシブ系シーケンサー。
 */
autowatch = 1;

post("[seq06_ratchet] Ratchet roller. External bang advances, msg_int 1 resets.\n");
post("Controls: Click toggle, drag vertically to set ratchet (1-4), accent button, CLEAR/RANDOM.\n");
post("[seq06_ratchet] ステップごとにラチェット回数とアクセントを設定するシーケンサー。bangで進行、msg_int 1でリセット。\n");
post("操作: クリックでON/OFF、上下ドラッグでラチェット数(1〜4)、アクセントボタン、CLEAR/RANDOM。\n");

var steps = 16;
var lanes = 8;
var sequence = [];
var ratchet = [];
var accent = [];
var laneNotes = [36, 38, 40, 41, 43, 45, 47, 48];
for (var lane = 0; lane < lanes; lane++) {
    sequence[lane] = [];
    ratchet[lane] = [];
    accent[lane] = [];
    for (var step = 0; step < steps; step++) {
        sequence[lane][step] = 0;
        ratchet[lane][step] = 1;
        accent[lane][step] = 0;
    }
}

var gridTop = 120;
var gridLeft = 120;
var gridRight = 120;
var gridBottom = 120;
var stepWidth = 0;
var stepHeight = 0;

var currentStep = 0;
var lastStep = steps - 1;
var flashTimers = [];
for (var i = 0; i < lanes; i++) flashTimers[i] = 0;

var activeCell = null;

function initUI() {
    mgraphics.init();
    mgraphics.autofill = 0;
    mgraphics.relative_coords = 0;
    onclick = handleClick;
    ondrag = handleDrag;
    onidle = handleIdle;
    onidleout = function () { activeCell = null; };
}
initUI();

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
    lastStep = currentStep;
    for (var lane = 0; lane < lanes; lane++) {
        if (!sequence[lane][currentStep]) continue;
        var reps = ratchet[lane][currentStep];
        for (var r = 0; r < reps; r++) {
            outlet(0, [laneNotes[lane], accent[lane][currentStep] ? 120 : 90, currentStep + r / reps, lane]);
        }
        flashTimers[lane] = 1;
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
    drawGrid(width, height);
    drawFooter(width, height);
}

function drawHeader() {
    mgraphics.set_font_size(18);
    mgraphics.set_source_rgba(0.85, 0.85, 0.9, 1);
    mgraphics.move_to(40, 40);
    mgraphics.show_text('RATCHET ROLLER');

    mgraphics.set_font_size(11);
    mgraphics.set_source_rgba(0.6, 0.7, 0.8, 0.9);
    mgraphics.move_to(40, 60);
    mgraphics.show_text('Lane note +/- (Shift = ±12) | Drag cells to change ratchet count');
}

function drawGrid(width, height) {
    var gridWidth = width - gridLeft - gridRight;
    var gridHeight = height - gridTop - gridBottom;
    stepWidth = gridWidth / steps;
    stepHeight = gridHeight / lanes;

    var playheadX = gridLeft + lastStep * stepWidth;
    mgraphics.set_source_rgba(1, 0.2, 0.2, 0.25);
    mgraphics.rectangle(playheadX, gridTop - 10, stepWidth, gridHeight + 20);
    mgraphics.fill();

    for (var step = 0; step < steps; step++) {
        var x = gridLeft + step * stepWidth;
        mgraphics.set_source_rgba(0.2, 0.2, 0.26, step % 4 === 0 ? 0.7 : 0.4);
        mgraphics.set_line_width(step % 4 === 0 ? 2 : 1);
        mgraphics.move_to(x, gridTop);
        mgraphics.line_to(x, gridTop + gridHeight);
        mgraphics.stroke();
    }

    for (var lane = 0; lane < lanes; lane++) {
        var y = gridTop + lane * stepHeight;
        mgraphics.set_source_rgba(0.2, 0.2, 0.26, 0.4);
        mgraphics.move_to(gridLeft, y);
        mgraphics.line_to(gridLeft + gridWidth, y);
        mgraphics.stroke();

        drawLaneNoteControl(lane);

        for (var step = 0; step < steps; step++) {
            var x = gridLeft + step * stepWidth;
            var isActive = sequence[lane][step] === 1;
            var rat = ratchet[lane][step];
            var isAccent = accent[lane][step] === 1;

            var baseColor = isActive ? [0.3, 0.7, 1, 0.9] : [0.18, 0.18, 0.22, 0.7];
            if (isAccent && isActive) baseColor = [1, 0.6, 0.3, 0.95];
            if (step === lastStep && isActive) baseColor = [0.9, 1, 0.4, 0.95];

            mgraphics.set_source_rgba(baseColor[0], baseColor[1], baseColor[2], baseColor[3]);
            mgraphics.rectangle(x + 2, y + 2, stepWidth - 4, stepHeight - 4);
            mgraphics.fill();

            if (isActive) {
                var barHeight = (stepHeight - 8) * (rat / 4);
                mgraphics.set_source_rgba(1, 1, 1, 0.25 + rat * 0.15);
                mgraphics.rectangle(x + stepWidth / 2 - 3, y + stepHeight - 4 - barHeight, 6, barHeight);
                mgraphics.fill();
            }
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

function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) { handlePointer(x, y, { cmd: cmd, shift: shift, option: option, ctrl: ctrl }, false); }
function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) { handlePointer(x, y, { cmd: cmd, shift: shift, option: option, ctrl: ctrl }, true); }
function handleIdle(x, y, but, cmd, shift, capslock, option, ctrl) {}

function handlePointer(x, y, modifiers, isDrag) {
    if (checkFooter(x, y)) return;
    var coords = gridCoord(x, y, modifiers);
    if (!coords) return;

    if (coords.type === 'note') {
        var delta = coords.direction;
        if (coords.modifiers && coords.modifiers.shift) delta *= 12;
        laneNotes[coords.lane] = clamp(laneNotes[coords.lane] + delta, 0, 127);
        mgraphics.redraw();
        return;
    }

    if (coords.type === 'accent') {
        accent[coords.lane][coords.step] = accent[coords.lane][coords.step] ? 0 : 1;
        mgraphics.redraw();
        return;
    }

    if (coords.type === 'cell') {
        if (isDrag && activeCell && activeCell.step === coords.step && activeCell.lane === coords.lane) {
            var deltaY = coords.y - activeCell.startY;
            var rat = clamp(activeCell.startRat - Math.round(deltaY / 20), 1, 4);
            ratchet[coords.lane][coords.step] = rat;
        } else {
            if (!isDrag) {
                sequence[coords.lane][coords.step] = sequence[coords.lane][coords.step] ? 0 : 1;
                if (sequence[coords.lane][coords.step] === 0) accent[coords.lane][coords.step] = 0;
            }
            activeCell = {
                lane: coords.lane,
                step: coords.step,
                startRat: ratchet[coords.lane][coords.step],
                startY: coords.y
            };
        }
        mgraphics.redraw();
    }
}

function checkFooter(x, y) {
    var size = mgraphics.size;
    var yBtn = size[1] - 80;
    if (pointInRect(x, y, { x: gridLeft, y: yBtn, w: 60, h: 25 })) {
        clearSequence();
        return true;
    }
    if (pointInRect(x, y, { x: gridLeft + 70, y: yBtn, w: 80, h: 25 })) {
        randomizeSequence();
        return true;
    }
    return false;
}

function clearSequence() {
    for (var lane = 0; lane < lanes; lane++) {
        for (var step = 0; step < steps; step++) {
            sequence[lane][step] = 0;
            ratchet[lane][step] = 1;
            accent[lane][step] = 0;
        }
    }
    mgraphics.redraw();
}

function randomizeSequence() {
    for (var lane = 0; lane < lanes; lane++) {
        for (var step = 0; step < steps; step++) {
            var active = Math.random() > 0.7 ? 1 : 0;
            sequence[lane][step] = active;
            ratchet[lane][step] = active ? (1 + Math.floor(Math.random() * 4)) : 1;
            accent[lane][step] = active && Math.random() > 0.6 ? 1 : 0;
        }
    }
    mgraphics.redraw();
}

function gridCoord(x, y, modifiers) {
    for (var lane = 0; lane < lanes; lane++) {
        var noteRect = laneNoteRect(lane);
        if (pointInRect(x, y, noteRect)) {
            var dir = x < noteRect.x + noteRect.w / 2 ? -1 : 1;
            return { type: 'note', lane: lane, direction: dir, modifiers: modifiers };
        }
    }

    if (x < gridLeft || x > gridLeft + stepWidth * steps) return null;
    if (y < gridTop || y > gridTop + stepHeight * lanes) return null;
    var step = Math.min(steps - 1, Math.floor((x - gridLeft) / stepWidth));
    var lane = Math.min(lanes - 1, Math.floor((y - gridTop) / stepHeight));

    var accentRect = { x: gridLeft + step * stepWidth + stepWidth - 16, y: gridTop + lane * stepHeight + 4, w: 12, h: 12 };
    if (pointInRect(x, y, accentRect)) {
        return { type: 'accent', lane: lane, step: step };
    }

    return { type: 'cell', lane: lane, step: step, y: y };
}

function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function clamp(v, min, max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
}

function getvalueof() {
    return { sequence: sequence, ratchet: ratchet, accent: accent, notes: laneNotes };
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
    if (v.ratchet) {
        for (var lane = 0; lane < lanes; lane++) {
            for (var step = 0; step < steps; step++) {
                var val = v.ratchet[lane] && v.ratchet[lane][step];
                ratchet[lane][step] = clamp(typeof val === 'number' ? Math.round(val) : 1, 1, 4);
            }
        }
    }
    if (v.accent) {
        for (var lane = 0; lane < lanes; lane++) {
            for (var step = 0; step < steps; step++) {
                accent[lane][step] = v.accent[lane] && v.accent[lane][step] ? 1 : 0;
            }
        }
    }
    if (v.notes) {
        for (var n = 0; n < lanes; n++) {
            var noteVal = v.notes[n];
            if (typeof noteVal === 'number') {
                laneNotes[n] = clamp(Math.round(noteVal), 0, 127);
            }
        }
    }
    mgraphics.redraw();
}

function drawLaneNoteControl(lane) {
    var rect = laneNoteRect(lane);
    mgraphics.set_source_rgba(0.16, 0.19, 0.24, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.w, rect.h);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.28, 0.33, 0.4, 1);
    mgraphics.set_line_width(1);
    mgraphics.rectangle(rect.x, rect.y, rect.w, rect.h);
    mgraphics.stroke();

    var midX = rect.x + rect.w / 2;
    mgraphics.move_to(midX, rect.y);
    mgraphics.line_to(midX, rect.y + rect.h);
    mgraphics.stroke();

    mgraphics.set_font_size(10);
    mgraphics.set_source_rgba(0.7, 0.75, 0.85, 0.9);
    mgraphics.move_to(rect.x + 6, rect.y + rect.h / 2 + 3);
    mgraphics.show_text('-');
    mgraphics.move_to(rect.x + rect.w - 12, rect.y + rect.h / 2 + 3);
    mgraphics.show_text('+');

    var note = laneNotes[lane];
    var label = midiToNoteName(note) + ' (' + note + ')';
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(midX - textWidth / 2, rect.y - 6);
    mgraphics.show_text(label);
}

function laneNoteRect(lane) {
    var rectHeight = 24;
    return {
        x: gridLeft - 90,
        y: gridTop + lane * stepHeight + stepHeight / 2 - rectHeight / 2,
        w: 70,
        h: rectHeight
    };
}

function midiToNoteName(note) {
    var names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var name = names[note % 12];
    var octave = Math.floor(note / 12) - 2;
    return name + octave;
}

notifydeleted = function () {};
notifydeleted.local = 1;
