/*
 * KNOB: Plasma Arc Dynamo
 * Color & Material: Ionized cobalt plasma with white-hot lightning, polished obsidian chassis, and radiant electric bloom.
 * Interaction & Motion: Dragging charges the coil and intensifies lightning strikes; idle state emits rotating arcs, sparking filaments, and value-synced surges.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 6;
var value = 0.3;
var response = value;
var arcPhase = 0;
var sparkPhase = 0;
var surge = 0;
var bolts = createBolts(18);
var last_x = 0;
var last_y = 0;
var isDragging = false;
var animTask = new Task(animate, this);
animTask.interval = 25;
animTask.repeat();

function createBolts(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({ angle: Math.random() * TAU, radius: 0.4 + Math.random() * 0.5, offset: Math.random() * TAU });
    }
    return arr;
}

function animate() {
    arcPhase += 0.05;
    sparkPhase += 0.08 + value * 0.05;
    surge += 0.04 + response * 0.04;
    var lerp = isDragging ? 1 : 0.2;
    response += (value - response) * lerp;
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var minDim = Math.min(width, height);
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = minDim * 0.34;

    drawChamber(width, height);
    drawBolts(cx, cy, minDim);
    drawCoils(cx, cy, radius);
    drawArcField(cx, cy, radius * 1.12);
    drawValueLightning(cx, cy, radius, response);
    drawNeedle(cx, cy, radius * 0.78, response);
    drawLegend(width, height);
}

function drawChamber(width, height) {
    mgraphics.set_source_rgba(0.01, 0.01, 0.03, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var ring = 24;
    var cx = width * 0.5;
    var cy = height * 0.5;
    var minDim = Math.min(width, height);
    for (var i = ring; i >= 0; i--) {
        var t = i / ring;
        var radius = minDim * (0.3 + t * 0.33 + 0.02 * Math.sin(arcPhase * 1.2 + t * 10));
        var alpha = 0.18 * (1 - t);
        mgraphics.set_source_rgba(0.02 + t * 0.1, 0.06 + t * 0.22, 0.2 + t * 0.6, alpha);
        mgraphics.arc(cx, cy, radius, 0, TAU);
        mgraphics.fill();
    }
}

function drawBolts(cx, cy, minDim) {
    for (var i = 0; i < bolts.length; i++) {
        var b = bolts[i];
        var rad = minDim * (0.18 + b.radius * 0.32);
        var flicker = 0.4 + 0.5 * Math.sin(sparkPhase * 2 + b.offset);
        var x = cx + Math.cos(b.angle + sparkPhase * 0.4) * rad;
        var y = cy + Math.sin(b.angle - sparkPhase * 0.3) * rad;
        mgraphics.set_source_rgba(0.6, 0.9, 1, 0.2 + flicker * 0.35);
        mgraphics.arc(x, y, minDim * 0.015 * (0.7 + flicker), 0, TAU);
        mgraphics.fill();
    }
}

function drawCoils(cx, cy, radius) {
    var wraps = 5;
    for (var i = 0; i < wraps; i++) {
        var r = radius * (0.65 + i * 0.08 + 0.02 * Math.sin(arcPhase * 3 + i));
        mgraphics.set_line_width(radius * (0.12 - i * 0.02));
        mgraphics.set_source_rgba(0.05, 0.07, 0.1, 0.85);
        mgraphics.arc(cx, cy, r, 0, TAU);
        mgraphics.stroke();

        var segments = 36;
        for (var j = 0; j < segments; j++) {
            var angle = (j / segments) * TAU + arcPhase * (0.4 + i * 0.1);
            var inner = r * 0.8;
            var outer = r * 1.1;
            mgraphics.set_source_rgba(0.2, 0.8, 1, 0.14);
            mgraphics.set_line_width(radius * 0.02);
            mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
            mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
            mgraphics.stroke();
        }
    }

    mgraphics.set_source_rgba(0.01, 0.02, 0.05, 1);
    mgraphics.arc(cx, cy, radius * 0.55, 0, TAU);
    mgraphics.fill();
}

function drawArcField(cx, cy, radius) {
    var start = 105 * DEG2RAD;
    var span = 330 * DEG2RAD;

    mgraphics.set_line_width(radius * 0.26);
    mgraphics.set_source_rgba(0.04, 0.1, 0.2, 0.88);
    mgraphics.arc(cx, cy, radius, start, start + span);
    mgraphics.stroke();

    var arcs = 22;
    for (var i = 0; i < arcs; i++) {
        var pos = i / arcs;
        var angle = start + span * pos + 0.3 * Math.sin(arcPhase * 2 + pos * 14);
        var wobble = 0.18 * Math.sin(arcPhase * 3 + pos * 12);
        var inner = radius * (0.7 + wobble * 0.2);
        var outer = radius * (1.12 + wobble * 0.18);
        mgraphics.set_source_rgba(0.35, 0.9, 1, 0.18);
        mgraphics.set_line_width(radius * (0.08 + 0.03 * Math.sin(arcPhase * 5 + pos * 20)));
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }
}

function drawValueLightning(cx, cy, radius, t) {
    var start = 105 * DEG2RAD;
    var span = 330 * DEG2RAD;
    var segments = 40;
    for (var i = 0; i < segments; i++) {
        var frac = i / segments;
        var segStart = start + span * frac;
        if (frac > t) break;
        var segEnd = segStart + span / segments * 0.9;
        var intensity = 0.4 + 0.6 * Math.sin(surge * 3 + frac * 12);
        var jitter = 0.05 * Math.sin(surge * 4 + frac * 18);
        mgraphics.set_line_width(radius * (0.16 + 0.05 * Math.sin(sparkPhase * 4 + frac * 20)));
        mgraphics.set_source_rgba(0.5 + intensity * 0.5, 0.9, 1, 0.35 + intensity * 0.4);
        mgraphics.arc(cx, cy, radius * (1.08 + jitter), segStart, Math.min(segEnd, start + span * t));
        mgraphics.stroke();

        var forkCount = 3;
        for (var j = 0; j < forkCount; j++) {
            var forkAngle = segStart + (Math.random() * 0.15 - 0.075);
            var forkLength = radius * (0.3 + Math.random() * 0.4);
            mgraphics.set_line_width(radius * 0.02);
            mgraphics.set_source_rgba(0.9, 1, 1, 0.3);
            mgraphics.move_to(cx + Math.cos(segStart) * radius * 0.8, cy + Math.sin(segStart) * radius * 0.8);
            mgraphics.line_to(cx + Math.cos(forkAngle) * (radius * 0.8 + forkLength), cy + Math.sin(forkAngle) * (radius * 0.8 + forkLength));
            mgraphics.stroke();
        }
    }
}

function drawNeedle(cx, cy, radius, t) {
    var start = 105 * DEG2RAD;
    var span = 330 * DEG2RAD;
    var angle = start + span * t;

    var overshoot = radius * (1.1 + 0.05 * Math.sin(surge * 5));
    mgraphics.set_source_rgba(0.95, 1, 1, 0.92);
    mgraphics.set_line_width(radius * 0.16);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * overshoot, cy + Math.sin(angle) * overshoot);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.15, 0.3, 0.5, 0.9);
    mgraphics.arc(cx, cy, radius * 0.5, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.04, 0.08, 0.16, 0.95);
    mgraphics.arc(cx, cy, radius * 0.3, 0, TAU);
    mgraphics.fill();
}

function drawLegend(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("Bank Gothic", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.06);
    mgraphics.set_source_rgba(0.5, 0.85, 1, 0.86);
    mgraphics.move_to(width * 0.12, height * 0.88);
    mgraphics.show_text("PLASMA ARC");

    mgraphics.set_font_size(minDim * 0.044);
    mgraphics.set_source_rgba(0.2, 0.72, 1, 0.62);
    mgraphics.move_to(width * 0.2, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(0) + "% CHARGE");
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        response = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    response = value;
    notifyclients();
    mgraphics.redraw();
}

function setvalueof(v) {
    msg_float(v);
}

function getvalueof() {
    return value;
}

function onclick(x, y) {
    last_x = x;
    last_y = y;
    isDragging = true;
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift) {
    var dy = y - last_y;
    var sensitivity = shift ? 0.0016 : 0.016;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function ondblclick() {
    msg_float(0.35);
}
ondblclick.local = 1;

function onidleout() {
    isDragging = false;
}
onidleout.local = 1;

function forcesize(w, h) {
    if (w !== h) {
        h = w;
        box.message("size", w, h);
    }
}
forcesize.local = 1;

function onresize(w, h) {
    forcesize(w, h);
    mgraphics.redraw();
}
onresize.local = 1;

function notifydeleted() {
    animTask.cancel();
}
notifydeleted.local = 1;
