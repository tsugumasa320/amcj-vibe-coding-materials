/*
 * knob_cosmic_bloom.js
 * Flashy knob #8 – Cosmic Bloom
 */

autowatch = 1;
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;
outlets = 1;

var DEG2RAD = Math.PI / 180;
var knobIndex = 7;
var label = "COSMIC BLOOM";
var value = 0.58;
var range = 1.0;
var degrees = 300;
var hover = 0;
var isDragging = false;

var petals = 16;

var palette = {
    bg: [0.12, 0.03, 0.08, 1],
    petalBase: [1, 0.4, 0.75, 0.32],
    petalInner: [1, 0.75, 0.3, 0.4],
    ringBase: [0.25, 0.08, 0.2, 1],
    ringGlow: [1, 0.55, 0.8, 1],
    tickBright: [1, 0.8, 0.6, 0.95],
    tickDim: [0.5, 0.35, 0.4, 0.45],
    accent: [1, 0.65, 0.85, 0.9],
    cap: [0.08, 0.03, 0.12, 0.95]
};

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var cy = height * 0.52;
    var radius = Math.min(width, height) * 0.31;

    drawBackground(width, height);
    drawPetals(cx, cy, radius * 1.4);
    drawKnob(cx, cy, radius);
}

function drawBackground(width, height) {
    mgraphics.set_source_rgba(palette.bg[0], palette.bg[1], palette.bg[2], palette.bg[3]);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
}

function drawPetals(cx, cy, maxRadius) {
    for (var i = 0; i < petals; i++) {
        var angle = (i / petals) * Math.PI * 2;
        var inner = maxRadius * 0.2;
        var outer = maxRadius * (0.4 + (i % 2) * 0.1);
        var alpha = palette.petalBase[3] + hover * 0.08;
        mgraphics.set_source_rgba(palette.petalBase[0], palette.petalBase[1], palette.petalBase[2], alpha);
        mgraphics.move_to(cx, cy);
        mgraphics.line_to(cx + Math.cos(angle - 0.12) * outer, cy + Math.sin(angle - 0.12) * outer);
        mgraphics.line_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle + 0.12) * outer, cy + Math.sin(angle + 0.12) * outer);
        mgraphics.close_path();
        mgraphics.fill();
    }

    // Inner glow circle
    mgraphics.set_source_rgba(palette.petalInner[0], palette.petalInner[1], palette.petalInner[2], palette.petalInner[3] + hover * 0.1);
    mgraphics.arc(cx, cy, maxRadius * 0.24, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawKnob(cx, cy, radius) {
    var start = (270 - degrees * 0.5) * DEG2RAD;
    var span = degrees * DEG2RAD;
    var end = start + span;
    var prop = clamp(value / range, 0, 1);
    var valAngle = start + span * prop;

    for (var i = 5; i >= 1; i--) {
        var glowR = radius * (1.12 + i * 0.05);
        var glowAlpha = 0.04 * i + hover * 0.05;
        mgraphics.set_line_width(2 + i);
        mgraphics.set_source_rgba(palette.ringGlow[0], palette.ringGlow[1], palette.ringGlow[2], glowAlpha);
        mgraphics.arc(cx, cy, glowR, 0, Math.PI * 2);
        mgraphics.stroke();
    }

    mgraphics.set_line_width(radius * 0.24);
    mgraphics.set_source_rgba(0, 0, 0, 0.6);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();

    mgraphics.set_line_width(radius * 0.2);
    mgraphics.set_source_rgba(palette.ringBase[0], palette.ringBase[1], palette.ringBase[2], 0.94);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    var tickCount = 38;
    mgraphics.set_line_width(1.8);
    for (var t = 0; t <= tickCount; t++) {
        var angle = start + span * (t / tickCount);
        var inner = radius * 0.8;
        var outer = radius * 1.04;
        var major = t % 6 === 0;
        var col = major ? palette.tickBright : palette.tickDim;
        mgraphics.set_source_rgba(col[0], col[1], col[2], col[3] + hover * 0.08);
        if (major) inner -= radius * 0.05;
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
        var r = palette.ringGlow[0] * (0.75 + blend * 0.25);
        var g = palette.ringGlow[1] * (0.85 + blend * 0.15);
        var b = palette.ringGlow[2] * (0.75 + blend * 0.25);
        mgraphics.set_line_width(radius * 0.17);
        mgraphics.set_source_rgba(r, g, b, 0.88 + hover * 0.09);
        mgraphics.arc(cx, cy, radius * 0.99, s0, s1);
        mgraphics.stroke();
    }

    var px = cx + Math.cos(valAngle) * radius * 0.64;
    var py = cy + Math.sin(valAngle) * radius * 0.64;
    mgraphics.set_source_rgba(palette.accent[0], palette.accent[1], palette.accent[2], 0.9);
    mgraphics.set_line_width(radius * 0.055);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(px, py);
    mgraphics.stroke();
    mgraphics.set_source_rgba(1, 0.8, 0.95, 0.82);
    mgraphics.arc(px, py, radius * 0.075, 0, Math.PI * 2);
    mgraphics.fill();

    mgraphics.set_source_rgba(palette.cap[0], palette.cap[1], palette.cap[2], palette.cap[3]);
    mgraphics.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(1, 0.75, 0.85, 0.55 + hover * 0.3);
    mgraphics.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
    mgraphics.stroke();

    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_font_size(radius * 0.32);
    var text = Math.round(value * 100).toString();
    var metrics = mgraphics.text_measure(text);
    mgraphics.set_source_rgba(1, 0.9, 0.95, 0.94);
    mgraphics.move_to(cx - metrics[0] / 2, cy + radius * 0.12);
    mgraphics.show_text(text);

    mgraphics.set_font_size(radius * 0.18);
    mgraphics.set_source_rgba(1, 0.7, 0.85, 0.82);
    var labelMetrics = mgraphics.text_measure(label);
    mgraphics.move_to(cx - labelMetrics[0] / 2, cy - radius * 0.72);
    mgraphics.show_text(label);
}

function pointerToValue(x, y) {
    var size = mgraphics.size;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.52;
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
    var cy = size[1] * 0.52;
    var radius = Math.min(size[0], size[1]) * 0.31;
    var dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
    hover = dist <= radius * 1.15 ? 0.24 : hover * 0.82;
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
