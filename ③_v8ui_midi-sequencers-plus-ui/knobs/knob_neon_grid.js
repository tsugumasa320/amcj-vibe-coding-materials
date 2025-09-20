/*
 * knob_neon_grid.js
 * Flashy knob #3 – Neon Grid
 */

autowatch = 1;
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;
outlets = 1;

var DEG2RAD = Math.PI / 180;
var knobIndex = 2;
var label = "NEON GRID";
var value = 0.62;
var range = 1.0;
var degrees = 300;
var hover = 0;
var isDragging = false;

var palette = {
    bg: [0.08, 0.02, 0.12, 1],
    gridLine: [0.5, 0.1, 0.9, 0.32],
    gridHighlight: [0.95, 0.25, 1, 0.45],
    ringBase: [0.25, 0.07, 0.35, 1],
    ringGlow: [0.9, 0.3, 1, 1],
    tickBright: [1, 0.55, 1, 0.9],
    tickDim: [0.5, 0.2, 0.6, 0.45],
    cap: [0.15, 0.04, 0.22, 0.95],
    accent: [1, 0.4, 0.9, 0.92]
};

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = Math.min(width, height) * 0.31;

    drawBackground(width, height);
    drawGrid(width, height);
    drawKnob(cx, cy, radius);
}

function drawBackground(width, height) {
    mgraphics.set_source_rgba(palette.bg[0], palette.bg[1], palette.bg[2], palette.bg[3]);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
}

function drawGrid(width, height) {
    var cols = 14;
    var rows = 10;
    var cellW = width / cols;
    var cellH = height / rows;

    mgraphics.set_line_width(1.4);
    for (var c = 0; c <= cols; c++) {
        var x = c * cellW;
        var alpha = c % 3 === 0 ? palette.gridHighlight[3] : palette.gridLine[3];
        mgraphics.set_source_rgba(palette.gridLine[0], palette.gridLine[1], palette.gridLine[2], alpha + hover * 0.1);
        mgraphics.move_to(x, 0);
        mgraphics.line_to(x, height);
        mgraphics.stroke();
    }
    for (var r = 0; r <= rows; r++) {
        var y = r * cellH;
        var alpha2 = r % 2 === 0 ? palette.gridHighlight[3] : palette.gridLine[3];
        mgraphics.set_source_rgba(palette.gridLine[0], palette.gridLine[1], palette.gridLine[2], alpha2 + hover * 0.1);
        mgraphics.move_to(0, y);
        mgraphics.line_to(width, y);
        mgraphics.stroke();
    }
}

function drawKnob(cx, cy, radius) {
    var start = (270 - degrees * 0.5) * DEG2RAD;
    var span = degrees * DEG2RAD;
    var end = start + span;
    var prop = clamp(value / range, 0, 1);
    var valAngle = start + span * prop;

    for (var i = 4; i >= 1; i--) {
        var glowR = radius * (1.12 + i * 0.05);
        var glowAlpha = 0.04 * i + hover * 0.05;
        mgraphics.set_line_width(2 + i);
        mgraphics.set_source_rgba(palette.ringGlow[0], palette.ringGlow[1], palette.ringGlow[2], glowAlpha);
        mgraphics.arc(cx, cy, glowR, 0, Math.PI * 2);
        mgraphics.stroke();
    }

    mgraphics.set_line_width(radius * 0.24);
    mgraphics.set_source_rgba(0, 0, 0, 0.65);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();

    mgraphics.set_line_width(radius * 0.2);
    mgraphics.set_source_rgba(palette.ringBase[0], palette.ringBase[1], palette.ringBase[2], 0.95);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    var tickCount = 48;
    mgraphics.set_line_width(1.8);
    for (var t = 0; t <= tickCount; t++) {
        var angle = start + span * (t / tickCount);
        var inner = radius * 0.82;
        var outer = radius * 1.05;
        var long = t % 6 === 0;
        var col = long ? palette.tickBright : palette.tickDim;
        mgraphics.set_source_rgba(col[0], col[1], col[2], col[3] + hover * 0.08);
        if (long) inner -= radius * 0.05;
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }

    var segments = Math.max(6, Math.floor(prop * 30));
    for (var s = 0; s < segments; s++) {
        var s0 = start + span * (s / 30);
        var s1 = start + span * ((s + 1) / 30);
        if (s1 > valAngle) s1 = valAngle;
        var blend = s / 30;
        var r = palette.ringGlow[0] * (0.8 + blend * 0.2);
        var g = palette.ringGlow[1] * (0.8 + blend * 0.1);
        var b = palette.ringGlow[2] * (0.9);
        mgraphics.set_line_width(radius * 0.18);
        mgraphics.set_source_rgba(r, g, b, 0.88 + hover * 0.1);
        mgraphics.arc(cx, cy, radius * 0.995, s0, s1);
        mgraphics.stroke();
    }

    var px = cx + Math.cos(valAngle) * radius * 0.64;
    var py = cy + Math.sin(valAngle) * radius * 0.64;
    mgraphics.set_source_rgba(palette.accent[0], palette.accent[1], palette.accent[2], 0.92);
    mgraphics.set_line_width(radius * 0.06);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(px, py);
    mgraphics.stroke();
    mgraphics.set_source_rgba(1, 0.5, 1, 0.82);
    mgraphics.arc(px, py, radius * 0.08, 0, Math.PI * 2);
    mgraphics.fill();

    mgraphics.set_source_rgba(palette.cap[0], palette.cap[1], palette.cap[2], palette.cap[3]);
    mgraphics.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.9, 0.4, 1, 0.55 + hover * 0.25);
    mgraphics.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    mgraphics.stroke();

    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_font_size(radius * 0.34);
    var text = Math.round(value * 100).toString();
    var metrics = mgraphics.text_measure(text);
    mgraphics.set_source_rgba(0.98, 0.82, 1, 0.94);
    mgraphics.move_to(cx - metrics[0] / 2, cy + radius * 0.12);
    mgraphics.show_text(text);

    mgraphics.set_font_size(radius * 0.18);
    mgraphics.set_source_rgba(0.95, 0.55, 1, 0.85);
    var labelMetrics = mgraphics.text_measure(label);
    mgraphics.move_to(cx - labelMetrics[0] / 2, cy - radius * 0.72);
    mgraphics.show_text(label);
}

function pointerToValue(x, y) {
    var size = mgraphics.size;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.5;
    var angle = Math.atan2(y - cy, x - cx);
    var start = (270 - degrees * 0.5) * DEG2RAD;
    while (angle < start) angle += Math.PI * 2;
    var span = degrees * DEG2RAD;
    var diff = angle - start;
    if (diff < 0) diff = 0;
    if (diff > span) diff = span;
    return (diff / span) * range;
}

function onclick(x, y) {
    value = clamp(pointerToValue(x, y), 0, range);
    hover = 0.4;
    isDragging = true;
    outlet(0, [knobIndex, value]);
    mgraphics.redraw();
}

function ondrag(x, y) {
    if (!isDragging) return;
    value = clamp(pointerToValue(x, y), 0, range);
    hover = 0.32;
    outlet(0, [knobIndex, value]);
    mgraphics.redraw();
}

function onmouseup() {
    isDragging = false;
}

function onidle(x, y) {
    var size = mgraphics.size;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.5;
    var radius = Math.min(size[0], size[1]) * 0.31;
    var dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
    hover = dist <= radius * 1.1 ? 0.24 : hover * 0.82;
    mgraphics.redraw();
}

function onidleout() {
    hover = 0;
    isDragging = false;
    mgraphics.redraw();
}

function msg_float(v) {
    value = clamp(v, 0, range);
    mgraphics.redraw();
}

function setvalueof(v) {
    if (typeof v === "number") {
        value = clamp(v, 0, range);
    } else if (v && v.length) {
        value = clamp(v[0], 0, range);
    }
    mgraphics.redraw();
}

function getvalueof() {
    return value;
}

function notifydeleted() {}
notifydeleted.local = 1;

function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
}
