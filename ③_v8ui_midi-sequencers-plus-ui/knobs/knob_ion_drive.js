/*
 * knob_ion_drive.js
 * Flashy knob #9 – Ion Drive
 */

autowatch = 1;
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;
outlets = 1;

var DEG2RAD = Math.PI / 180;
var knobIndex = 8;
var label = "ION DRIVE";
var value = 0.19;
var range = 1.0;
var degrees = 300;
var hover = 0;
var isDragging = false;

var palette = {
    bg: [0.02, 0.05, 0.08, 1],
    trail: [0.2, 0.9, 0.8, 0.3],
    trailSecondary: [1, 0.85, 0.2, 0.25],
    ringBase: [0.05, 0.18, 0.22, 1],
    ringGlow: [0.2, 0.9, 0.8, 1],
    tickBright: [0.45, 1, 0.85, 0.9],
    tickDim: [0.2, 0.45, 0.42, 0.45],
    accent: [0.35, 1, 0.8, 0.92],
    cap: [0.04, 0.12, 0.15, 0.96]
};

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var cy = height * 0.48;
    var radius = Math.min(width, height) * 0.31;

    drawBackground(width, height);
    drawTrails(width, height, cx, cy);
    drawKnob(cx, cy, radius);
}

function drawBackground(width, height) {
    mgraphics.set_source_rgba(palette.bg[0], palette.bg[1], palette.bg[2], palette.bg[3]);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
}

function drawTrails(width, height, cx, cy) {
    var segments = 14;
    for (var i = 0; i < segments; i++) {
        var t = i / segments;
        var radius = Math.min(width, height) * (0.25 + t * 0.3);
        var alpha = palette.trail[3] * (1 - t) + hover * 0.05;
        mgraphics.set_source_rgba(palette.trail[0], palette.trail[1], palette.trail[2], alpha);
        mgraphics.set_line_width(3 + t * 6);
        mgraphics.arc(cx, cy, radius, -0.4 + t * 0.4, 0.4 + t * 0.2);
        mgraphics.stroke();
    }

    for (var j = 0; j < 6; j++) {
        var length = Math.min(width, height) * 0.45;
        var angle = (Math.PI * 2 / 6) * j + 0.4;
        var alpha2 = palette.trailSecondary[3] + hover * 0.05;
        mgraphics.set_source_rgba(palette.trailSecondary[0], palette.trailSecondary[1], palette.trailSecondary[2], alpha2);
        mgraphics.set_line_width(5);
        mgraphics.move_to(cx, cy);
        mgraphics.line_to(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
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
        var glowAlpha = 0.035 * i + hover * 0.04;
        mgraphics.set_line_width(2 + i);
        mgraphics.set_source_rgba(palette.ringGlow[0], palette.ringGlow[1], palette.ringGlow[2], glowAlpha);
        mgraphics.arc(cx, cy, glowR, 0, Math.PI * 2);
        mgraphics.stroke();
    }

    mgraphics.set_line_width(radius * 0.24);
    mgraphics.set_source_rgba(0, 0, 0, 0.62);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();

    mgraphics.set_line_width(radius * 0.2);
    mgraphics.set_source_rgba(palette.ringBase[0], palette.ringBase[1], palette.ringBase[2], 0.94);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    var tickCount = 34;
    mgraphics.set_line_width(1.8);
    for (var t = 0; t <= tickCount; t++) {
        var angle = start + span * (t / tickCount);
        var inner = radius * 0.8;
        var outer = radius * 1.04;
        var major = t % 5 === 0;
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
        var r = palette.ringGlow[0] * (0.75 + blend * 0.25);
        var g = palette.ringGlow[1] * (0.8 + blend * 0.2);
        var b = palette.ringGlow[2] * (0.8 + blend * 0.2);
        mgraphics.set_line_width(radius * 0.17);
        mgraphics.set_source_rgba(r, g, b, 0.88 + hover * 0.08);
        mgraphics.arc(cx, cy, radius * 0.99, s0, s1);
        mgraphics.stroke();
    }

    var px = cx + Math.cos(valAngle) * radius * 0.62;
    var py = cy + Math.sin(valAngle) * radius * 0.62;
    mgraphics.set_source_rgba(palette.accent[0], palette.accent[1], palette.accent[2], 0.92);
    mgraphics.set_line_width(radius * 0.06);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(px, py);
    mgraphics.stroke();
    mgraphics.set_source_rgba(0.9, 1, 0.6, 0.82);
    mgraphics.arc(px, py, radius * 0.075, 0, Math.PI * 2);
    mgraphics.fill();

    mgraphics.set_source_rgba(palette.cap[0], palette.cap[1], palette.cap[2], palette.cap[3]);
    mgraphics.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.2, 0.9, 0.7, 0.55 + hover * 0.25);
    mgraphics.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
    mgraphics.stroke();

    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_font_size(radius * 0.32);
    var text = Math.round(value * 100).toString();
    var metrics = mgraphics.text_measure(text);
    mgraphics.set_source_rgba(0.8, 1, 0.9, 0.94);
    mgraphics.move_to(cx - metrics[0] / 2, cy + radius * 0.12);
    mgraphics.show_text(text);

    mgraphics.set_font_size(radius * 0.18);
    mgraphics.set_source_rgba(0.6, 1, 0.85, 0.82);
    var labelMetrics = mgraphics.text_measure(label);
    mgraphics.move_to(cx - labelMetrics[0] / 2, cy - radius * 0.7);
    mgraphics.show_text(label);
}

function pointerToValue(x, y) {
    var size = mgraphics.size;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.48;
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
    hover = 0.32;
    isDragging = true;
    outlet(0, [knobIndex, value]);
    mgraphics.redraw();
}

function ondrag(x, y) {
    if (!isDragging) return;
    value = clamp(pointerToValue(x, y), 0, range);
    hover = 0.28;
    outlet(0, [knobIndex, value]);
    mgraphics.redraw();
}

function onmouseup() {
    isDragging = false;
}

function onidle(x, y) {
    var size = mgraphics.size;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.48;
    var radius = Math.min(size[0], size[1]) * 0.31;
    var dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
    hover = dist <= radius * 1.1 ? 0.22 : hover * 0.82;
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
