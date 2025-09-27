/*
 * KNOB: Moiré Halo Interlace
 * Color & Material: Monochrome interference rings with iridescent accents—black, white, lavender—forming layered moiré halos.
 * Interaction & Motion: Dragging shifts phase alignment; idle state glides rotating lattices, shimmering interference bands, and value-modulated diffraction glints.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 8;
var value = 0.45;
var phaseValue = value;
var moirePhase = 0;
var latticePhase = 0;
var shimmer = 0;
var last_x = 0;
var last_y = 0;
var isDragging = false;
var animTask = new Task(update, this);
animTask.interval = 27;
animTask.repeat();

function update() {
    moirePhase += 0.03 + phaseValue * 0.03;
    latticePhase += 0.05;
    shimmer += 0.08;
    var lerp = isDragging ? 1 : 0.2;
    phaseValue += (value - phaseValue) * lerp;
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

    drawBackdrop(width, height);
    drawMosaic(cx, cy, minDim);
    drawHalo(cx, cy, radius * 1.14);
    drawValueInterference(cx, cy, radius * 0.95, phaseValue);
    drawIndicator(cx, cy, radius * 0.72, phaseValue);
    drawCaption(width, height);
}

function drawBackdrop(width, height) {
    mgraphics.set_source_rgba(0, 0, 0, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var lines = 40;
    for (var i = 0; i < lines; i++) {
        var t = i / lines;
        var alpha = 0.05 + 0.05 * Math.sin(shimmer * 0.7 + i * 2);
        mgraphics.set_source_rgba(0.2, 0.2, 0.25, alpha);
        mgraphics.rectangle(0, height * t, width, height * 0.01);
        mgraphics.fill();
    }
}

function drawMosaic(cx, cy, minDim) {
    var rings = 28;
    for (var i = rings; i >= 0; i--) {
        var t = i / rings;
        var radius = minDim * (0.25 + t * 0.5);
        var alpha = 0.18 * (1 - t);
        var hue = 0.55 + 0.45 * Math.sin(moirePhase * 2 + t * 20);
        mgraphics.set_source_rgba(0.4 + hue * 0.3, 0.2 + hue * 0.4, 0.6 + hue * 0.2, alpha);
        mgraphics.arc(cx, cy, radius, 0, TAU);
        mgraphics.stroke();
    }

    var grids = 13;
    for (var g = 0; g < grids; g++) {
        var rot = latticePhase * (0.4 + g * 0.03);
        var scale = minDim * (0.2 + g * 0.03);
        mgraphics.set_line_width(minDim * 0.002);
        mgraphics.set_source_rgba(0.8, 0.8, 0.85, 0.05 + g * 0.01);
        for (var i = -5; i <= 5; i++) {
            var x0 = cx + Math.cos(rot) * (i * scale * 0.2) - Math.sin(rot) * minDim;
            var y0 = cy + Math.sin(rot) * (i * scale * 0.2) + Math.cos(rot) * minDim;
            var x1 = cx + Math.cos(rot) * (i * scale * 0.2) + Math.sin(rot) * minDim;
            var y1 = cy + Math.sin(rot) * (i * scale * 0.2) - Math.cos(rot) * minDim;
            mgraphics.move_to(x0, y0);
            mgraphics.line_to(x1, y1);
            mgraphics.stroke();
        }
    }
}

function drawHalo(cx, cy, radius) {
    var ringCount = 12;
    for (var i = 0; i < ringCount; i++) {
        var t = i / ringCount;
        var thickness = radius * (0.16 - t * 0.08);
        var offset = 0.04 * Math.sin(moirePhase * 5 + t * 20);
        mgraphics.set_line_width(thickness);
        mgraphics.set_source_rgba(0.85, 0.85, 0.95, 0.08 + 0.05 * Math.sin(moirePhase * 4 + t * 12));
        mgraphics.arc(cx, cy, radius * (0.7 + t * 0.25 + offset), 0, TAU);
        mgraphics.stroke();
    }
}

function drawValueInterference(cx, cy, radius, t) {
    var start = 100 * DEG2RAD;
    var span = 320 * DEG2RAD;
    mgraphics.set_line_width(radius * 0.22);
    mgraphics.set_source_rgba(0.05, 0.05, 0.08, 0.9);
    mgraphics.arc(cx, cy, radius, start, start + span);
    mgraphics.stroke();

    var segments = 60;
    for (var i = 0; i < segments; i++) {
        var pos = i / segments;
        if (pos > t) break;
        var angle = start + span * pos;
        var oscillation = 0.12 * Math.sin(moirePhase * 6 + pos * 30);
        var inner = radius * (0.7 + oscillation);
        var outer = radius * (1.15 + 0.05 * Math.sin(moirePhase * 8 + pos * 24));
        mgraphics.set_line_width(radius * (0.08 + 0.03 * Math.sin(moirePhase * 9 + pos * 28)));
        var col = 0.5 + 0.5 * Math.sin((t - pos) * Math.PI * 2 + shimmer * 0.4);
        mgraphics.set_source_rgba(0.5 + col * 0.4, 0.2 + col * 0.3, 0.9, 0.24 + 0.5 * Math.pow(Math.sin((t - pos) * Math.PI * 0.5), 2));
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }
}

function drawIndicator(cx, cy, radius, t) {
    var start = 100 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var angle = start + span * t;

    mgraphics.set_source_rgba(1, 1, 1, 0.9);
    mgraphics.set_line_width(radius * 0.12);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * radius * 1.08, cy + Math.sin(angle) * radius * 1.08);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.1, 0.1, 0.15, 0.95);
    mgraphics.arc(cx, cy, radius * 0.5, 0, TAU);
    mgraphics.fill();

    var lines = 18;
    for (var i = 0; i < lines; i++) {
        var theta = (i / lines) * TAU + shimmer * 0.3;
        mgraphics.set_line_width(radius * 0.03);
        mgraphics.set_source_rgba(0.7, 0.7, 0.9, 0.18);
        mgraphics.move_to(cx + Math.cos(theta) * radius * 0.3, cy + Math.sin(theta) * radius * 0.3);
        mgraphics.line_to(cx + Math.cos(theta) * radius * 0.53, cy + Math.sin(theta) * radius * 0.53);
        mgraphics.stroke();
    }
}

function drawCaption(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("Helvetica Neue", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.058);
    mgraphics.set_source_rgba(0.85, 0.85, 0.95, 0.8);
    mgraphics.move_to(width * 0.16, height * 0.88);
    mgraphics.show_text("MOIRÉ HALO");

    mgraphics.set_font_size(minDim * 0.042);
    mgraphics.set_source_rgba(0.6, 0.6, 0.9, 0.6);
    mgraphics.move_to(width * 0.24, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(1) + "% PHASE");
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        phaseValue = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    phaseValue = value;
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
    var sensitivity = shift ? 0.0014 : 0.014;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function ondblclick() {
    msg_float(0.5);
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
