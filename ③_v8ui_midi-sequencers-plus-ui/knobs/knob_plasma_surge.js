/*
 * knob_plasma_surge.js
 * Flashy knob #6 – Plasma Surge
 */

autowatch = 1;
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;
outlets = 1;

var DEG2RAD = Math.PI / 180;
var knobIndex = 5;
var label = "PLASMA SURGE";
var value = 0.73;
var range = 1.0;
var degrees = 300;
var hover = 0;
var isDragging = false;

var palette = {
    bg: [0.01, 0.07, 0.06, 1],
    waves: [0.12, 0.8, 0.6, 0.32],
    ringBase: [0.04, 0.25, 0.22, 1],
    ringGlow: [0.2, 1, 0.75, 1],
    tickBright: [0.6, 1, 0.9, 0.9],
    tickDim: [0.25, 0.55, 0.45, 0.45],
    accent: [0.35, 1, 0.8, 0.92],
    cap: [0.02, 0.14, 0.12, 0.95]
};

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = Math.min(width, height) * 0.31;

    drawBackground(width, height);
    drawWavefields(width, height);
    drawKnob(cx, cy, radius);
}

function drawBackground(width, height) {
    mgraphics.set_source_rgba(palette.bg[0], palette.bg[1], palette.bg[2], palette.bg[3]);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
}

function drawWavefields(width, height) {
    var cx = width * 0.5;
    var cy = height * 0.5;
    var rings = 5;
    for (var i = 0; i < rings; i++) {
        var radius = Math.min(width, height) * (0.22 + i * 0.12);
        var alpha = palette.waves[3] * (1 - i / rings) + hover * 0.05;
        mgraphics.set_source_rgba(palette.waves[0], palette.waves[1], palette.waves[2], alpha);
        mgraphics.set_line_width(6 - i);
        mgraphics.arc(cx, cy, radius, 0, Math.PI * 2);
        mgraphics.stroke();
    }

    // Vertical energy streaks
    var lines = 10;
    mgraphics.set_line_width(3);
    for (var l = 0; l < lines; l++) {
        var x = width * (0.1 + l * 0.08);
        var alpha2 = 0.12 + Math.abs(Math.sin(l * 0.6)) * 0.12 + hover * 0.08;
        mgraphics.set_source_rgba(0.2, 0.9, 0.7, alpha2);
        mgraphics.move_to(x, 0);
        mgraphics.line_to(x, height);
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
        var glowAlpha = 0.04 * i + hover * 0.04;
        mgraphics.set_line_width(3 + i);
        mgraphics.set_source_rgba(palette.ringGlow[0], palette.ringGlow[1], palette.ringGlow[2], glowAlpha);
        mgraphics.arc(cx, cy, glowR, 0, Math.PI * 2);
        mgraphics.stroke();
    }

    mgraphics.set_line_width(radius * 0.25);
    mgraphics.set_source_rgba(0, 0, 0, 0.62);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();

    mgraphics.set_line_width(radius * 0.21);
    mgraphics.set_source_rgba(palette.ringBase[0], palette.ringBase[1], palette.ringBase[2], 0.94);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    var tickCount = 36;
    mgraphics.set_line_width(1.8);
    for (var t = 0; t <= tickCount; t++) {
        var angle = start + span * (t / tickCount);
        var inner = radius * 0.82;
        var outer = radius * 1.05;
        var major = t % 6 === 0;
        var col = major ? palette.tickBright : palette.tickDim;
        mgraphics.set_source_rgba(col[0], col[1], col[2], col[3] + hover * 0.08);
        if (major) inner -= radius * 0.05;
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }

    var segments = Math.max(6, Math.floor(prop * 28));
    for (var s = 0; s < segments; s++) {
        var s0 = start + span * (s / 28);
        var s1 = start + span * ((s + 1) / 28);
        if (s1 > valAngle) s1 = valAngle;
        var blend = s / 28;
        var r = palette.ringGlow[0] * (0.7 + blend * 0.3);
        var g = palette.ringGlow[1] * (0.8 + blend * 0.2);
        var b = palette.ringGlow[2] * (0.8 + blend * 0.2);
        mgraphics.set_line_width(radius * 0.18);
        mgraphics.set_source_rgba(r, g, b, 0.86 + hover * 0.08);
        mgraphics.arc(cx, cy, radius * 0.99, s0, s1);
        mgraphics.stroke();
    }

    var px = cx + Math.cos(valAngle) * radius * 0.64;
    var py = cy + Math.sin(valAngle) * radius * 0.64;
    mgraphics.set_source_rgba(palette.accent[0], palette.accent[1], palette.accent[2], 0.92);
    mgraphics.set_line_width(radius * 0.06);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(px, py);
    mgraphics.stroke();
    mgraphics.set_source_rgba(0.3, 1, 0.8, 0.82);
    mgraphics.arc(px, py, radius * 0.075, 0, Math.PI * 2);
    mgraphics.fill();

    mgraphics.set_source_rgba(palette.cap[0], palette.cap[1], palette.cap[2], palette.cap[3]);
    mgraphics.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.3, 1, 0.8, 0.55 + hover * 0.25);
    mgraphics.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
    mgraphics.stroke();

    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_font_size(radius * 0.32);
    var text = Math.round(value * 100).toString();
    var metrics = mgraphics.text_measure(text);
    mgraphics.set_source_rgba(0.7, 1, 0.9, 0.94);
    mgraphics.move_to(cx - metrics[0] / 2, cy + radius * 0.12);
    mgraphics.show_text(text);

    mgraphics.set_font_size(radius * 0.18);
    mgraphics.set_source_rgba(0.5, 1, 0.85, 0.82);
    var labelMetrics = mgraphics.text_measure(label);
    mgraphics.move_to(cx - labelMetrics[0] / 2, cy - radius * 0.7);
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
    hover = 0.34;
    isDragging = true;
    outlet(0, [knobIndex, value]);
    mgraphics.redraw();
}

function ondrag(x, y) {
    if (!isDragging) return;
    value = clamp(pointerToValue(x, y), 0, range);
    hover = 0.3;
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
    hover = dist <= radius * 1.12 ? 0.24 : hover * 0.82;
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
