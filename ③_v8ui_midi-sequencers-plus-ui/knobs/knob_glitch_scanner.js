/*
 * KNOB: Glitch Scanner Array
 * Color & Material: Electric magenta, cyan, and ultraviolet overlays with CRT scanlines, translucent glass, and pixel noise halos.
 * Interaction & Motion: Dragging warps digital sectors while idle produces jittering glitch offsets, sweeping radar bars, and stuttering particle bursts keyed to the value.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 3;
var value = 0.4;
var displayed = value;
var glitchPhase = 0;
var scanPhase = 0;
var jitterSeed = 0;
var voxels = createVoxels(64);
var last_x = 0;
var last_y = 0;
var isHover = false;
var isDragging = false;
var animTask = new Task(step, this);
animTask.interval = 26;
animTask.repeat();

function createVoxels(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({ angle: Math.random() * TAU, radius: 0.3 + Math.random() * 0.6, size: 0.01 + Math.random() * 0.03 });
    }
    return arr;
}

function step() {
    glitchPhase += 0.09 + value * 0.05;
    scanPhase += 0.04;
    jitterSeed += 0.03;
    var lerp = isDragging ? 1 : 0.2;
    displayed += (value - displayed) * lerp;
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var minDim = Math.min(width, height);
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = minDim * 0.35;

    drawCRTBackdrop(width, height);
    drawVoxelBloom(cx, cy, minDim);
    drawScanBars(width, height);
    drawCircuitDisc(cx, cy, radius);
    drawSegments(cx, cy, radius * 1.18);
    drawValueSweep(cx, cy, radius * 0.95, displayed);
    drawCursor(cx, cy, radius * 0.7, displayed);
    drawHud(width, height);
}

function drawCRTBackdrop(width, height) {
    mgraphics.set_source_rgba(0, 0, 0.05, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    mgraphics.set_line_width(1);
    for (var y = 0; y < height; y += 3) {
        var flicker = 0.04 + 0.04 * Math.sin(glitchPhase * 2 + y * 0.08);
        mgraphics.set_source_rgba(0.5, 0.2, 0.6, flicker);
        mgraphics.move_to(0, y + 0.5);
        mgraphics.line_to(width, y + 0.5);
        mgraphics.stroke();
    }
}

function drawVoxelBloom(cx, cy, minDim) {
    for (var i = 0; i < voxels.length; i++) {
        var v = voxels[i];
        var warp = 0.12 * Math.sin(glitchPhase * 1.6 + i * 2.7);
        var radius = minDim * (0.16 + v.radius * 0.4 + warp * value);
        var x = cx + Math.cos(v.angle + warp) * radius;
        var y = cy + Math.sin(v.angle - warp) * radius;
        var chroma = 0.3 + 0.7 * Math.sin(glitchPhase + i);
        var alpha = 0.08 + 0.18 * Math.sin(glitchPhase * 2.4 + i * 1.3);
        mgraphics.set_source_rgba(0.5 + chroma * 0.5, 0.2 + (1 - chroma) * 0.6, 0.8, alpha);
        mgraphics.rectangle(x - minDim * v.size, y - minDim * v.size * 0.6, minDim * v.size * 2, minDim * v.size * 1.2);
        mgraphics.fill();
    }
}

function drawScanBars(width, height) {
    var bars = 5;
    for (var i = 0; i < bars; i++) {
        var offset = scanPhase * (1.2 + i * 0.2) + i * 1.4;
        var alpha = 0.3 - i * 0.06;
        mgraphics.set_source_rgba(0.2 + i * 0.15, 0.9 - i * 0.2, 1, alpha);
        mgraphics.rectangle(0, (Math.sin(offset) * 0.4 + 0.5) * height - height * 0.18, width, height * 0.12);
        mgraphics.fill();
    }
}

function drawCircuitDisc(cx, cy, radius) {
    mgraphics.set_source_rgba(0.04, 0.05, 0.15, 0.92);
    mgraphics.arc(cx, cy, radius * 1.05, 0, TAU);
    mgraphics.fill();

    var rings = 10;
    for (var i = 0; i < rings; i++) {
        var t = i / rings;
        var r = radius * (0.4 + t * 0.6);
        var alpha = 0.24 * (1 - t);
        mgraphics.set_line_width(radius * (0.12 - t * 0.08));
        mgraphics.set_source_rgba(0.3 + t * 0.4, 0.15 + t * 0.35, 0.65 + t * 0.25, alpha);
        mgraphics.arc(cx, cy, r, 0, TAU);
        mgraphics.stroke();
    }

    var traces = 36;
    mgraphics.set_line_cap("square");
    for (var j = 0; j < traces; j++) {
        var angle = (j / traces) * TAU;
        var jitter = 0.2 * Math.sin(glitchPhase * 1.3 + j * 3.7);
        var inner = radius * (0.42 + 0.1 * Math.sin(j * 1.7 + jitterSeed));
        var mid = radius * (0.82 + jitter * 0.2);
        var outer = radius * 1.2;
        mgraphics.set_line_width(radius * 0.03 * (0.6 + 0.4 * Math.sin(glitchPhase * 4 + j)));
        mgraphics.set_source_rgba(0.8, 0.2 + 0.6 * Math.sin(glitchPhase + j), 0.9, 0.22);
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * mid, cy + Math.sin(angle) * mid);
        mgraphics.stroke();
        mgraphics.set_source_rgba(0.25, 0.7, 0.9, 0.18);
        mgraphics.move_to(cx + Math.cos(angle) * mid, cy + Math.sin(angle) * mid);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }
}

function drawSegments(cx, cy, radius) {
    var start = 100 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var segments = 16;
    for (var i = 0; i < segments; i++) {
        var t = i / segments;
        var segStart = start + span * t;
        var segEnd = segStart + span / segments * (0.6 + 0.4 * Math.sin(glitchPhase * 2 + t * 12));
        var thickness = radius * (0.18 + 0.05 * Math.sin(glitchPhase * 5.1 + t * 14));
        mgraphics.set_line_width(thickness);
        mgraphics.set_source_rgba(0.3 + 0.7 * t, 0.2 + 0.5 * (1 - t), 0.95, 0.16);
        mgraphics.arc(cx, cy, radius, segStart, segEnd);
        mgraphics.stroke();
    }
}

function drawValueSweep(cx, cy, radius, t) {
    var start = 100 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var end = start + span * t;
    var pulses = 40;
    for (var i = 0; i < pulses; i++) {
        var pos = i / pulses;
        var segStart = start + span * pos;
        if (segStart > end) break;
        var segEnd = Math.min(end, segStart + span / pulses * 1.5);
        var intensity = 0.4 + 0.6 * Math.pow(Math.sin((t - pos) * Math.PI), 3);
        var chroma = 0.4 + (pos * 0.6);
        mgraphics.set_line_width(radius * (0.2 + 0.04 * Math.sin(glitchPhase * 6 + pos * 20)));
        mgraphics.set_source_rgba(0.4 + chroma * 0.5, 0.2 + (1 - chroma) * 0.4, 1, 0.4 + intensity * 0.5);
        mgraphics.arc(cx, cy, radius * (1 + 0.04 * Math.sin(glitchPhase * 3 + pos * 14)), segStart, segEnd);
        mgraphics.stroke();
    }

    var glitch = 0.04 * Math.sin(glitchPhase * 8 + value * 20);
    mgraphics.set_line_width(radius * 0.24);
    mgraphics.set_source_rgba(0.8, 0.3, 1, 0.16);
    mgraphics.arc(cx, cy, radius * (1.12 + glitch), start, start + span);
    mgraphics.stroke();
}

function drawCursor(cx, cy, radius, t) {
    var start = 100 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var angle = start + span * t;
    var length = radius * (1.05 + 0.1 * Math.sin(glitchPhase * 4 + t * 16));

    mgraphics.set_source_rgba(1, 1, 1, 0.85);
    mgraphics.set_line_width(radius * 0.12);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.9, 0.2, 1, 0.6);
    mgraphics.rectangle(cx - radius * 0.22, cy - radius * 0.22, radius * 0.44, radius * 0.44);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.1, 0.05, 0.2, 0.9);
    mgraphics.arc(cx, cy, radius * 0.28, 0, TAU);
    mgraphics.fill();
}

function drawHud(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("OCR A", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.06);
    mgraphics.set_source_rgba(0.9, 0.2, 1, 0.82);
    mgraphics.move_to(width * 0.1, height * 0.86);
    mgraphics.show_text("GLITCH SCANNER");

    mgraphics.set_font_size(minDim * 0.042);
    mgraphics.set_source_rgba(0.3, 0.9, 1, 0.6);
    mgraphics.move_to(width * 0.16, height * 0.94);
    mgraphics.show_text("SIGNAL " + (value * 255).toFixed(0));
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        displayed = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    displayed = value;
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
    isHover = true;
    isDragging = true;
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift) {
    var dy = y - last_y;
    var sensitivity = shift ? 0.002 : 0.02;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function onidleout() {
    isHover = false;
    isDragging = false;
}
onidleout.local = 1;

function ondblclick() {
    msg_float(0.45);
}
ondblclick.local = 1;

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
