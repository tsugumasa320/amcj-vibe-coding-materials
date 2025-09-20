/*
 * knob_magma_core.js
 * Flashy knob #2 – Magma Core
 */

autowatch = 1;
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;
outlets = 1;

var DEG2RAD = Math.PI / 180;
var knobIndex = 1;
var label = "MAGMA CORE";
var value = 0.35;
var range = 1.0;
var degrees = 300;
var hover = 0;
var isDragging = false;

var palette = {
    background: [
        [0.05, 0.02, 0.02, 1],
        [0.08, 0.03, 0.01, 1],
        [0.1, 0.04, 0.02, 1]
    ],
    ringBase: [0.28, 0.12, 0.05, 1],
    ringGlow: [0.98, 0.38, 0.12, 1],
    tickBright: [1, 0.78, 0.42, 0.95],
    tickDim: [0.4, 0.18, 0.08, 0.45],
    cap: [0.08, 0.04, 0.03, 0.95],
    accent: [1, 0.5, 0.15, 0.95]
};

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var cy = height * 0.52;
    var radius = Math.min(width, height) * 0.33;

    drawBackground(width, height);
    drawMoltenVeins(cx, cy, radius * 1.6);
    drawKnob(cx, cy, radius);
}

function drawBackground(width, height) {
    mgraphics.set_source_rgba(0, 0, 0, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    for (var i = 0; i < palette.background.length; i++) {
        var layer = palette.background[i];
        var alpha = 0.25 / (i + 1);
        var inset = (i + 1) * 10;
        mgraphics.set_source_rgba(layer[0], layer[1], layer[2], alpha);
        mgraphics.rectangle(inset, inset, width - inset * 2, height - inset * 2);
        mgraphics.fill();
    }
}

function drawMoltenVeins(cx, cy, maxRadius) {
    var veinLayer = 9;
    for (var i = 0; i < veinLayer; i++) {
        var pct = i / veinLayer;
        var angle = (150 + pct * 200) * DEG2RAD;
        var inner = maxRadius * (0.25 + pct * 0.4);
        var outer = inner + maxRadius * 0.22;
        var thickness = outer - inner;
        var alpha = 0.22 * (1 - pct) + hover * 0.12;
        var hue = 0.6 + pct * 0.3;
        mgraphics.set_source_rgba(0.6 + hue * 0.2, 0.2 + pct * 0.5, 0.05, alpha);
        mgraphics.set_line_width(thickness);
        mgraphics.arc(cx, cy, (inner + outer) * 0.5, angle - 0.55, angle + 0.55);
        mgraphics.stroke();
    }

    // Fissure streaks
    mgraphics.set_line_width(8);
    for (var j = 0; j < 6; j++) {
        var streakAngle = (Math.random() * 360) * DEG2RAD;
        var r1 = maxRadius * (0.35 + j * 0.08);
        var r2 = r1 + maxRadius * 0.15;
        mgraphics.set_source_rgba(1, 0.45, 0.15, 0.08);
        mgraphics.move_to(cx + Math.cos(streakAngle) * r1, cy + Math.sin(streakAngle) * r1);
        mgraphics.line_to(cx + Math.cos(streakAngle) * r2, cy + Math.sin(streakAngle) * r2);
        mgraphics.stroke();
    }
}

function drawKnob(cx, cy, radius) {
    var start = (270 - degrees * 0.5) * DEG2RAD;
    var span = degrees * DEG2RAD;
    var end = start + span;
    var prop = clamp(value / range, 0, 1);
    var valAngle = start + span * prop;

    for (var i = 6; i >= 1; i--) {
        var glowR = radius * (1.1 + i * 0.06);
        var glowAlpha = 0.035 * i + hover * 0.05;
        mgraphics.set_line_width(3 + i);
        mgraphics.set_source_rgba(palette.ringGlow[0], palette.ringGlow[1], palette.ringGlow[2], glowAlpha);
        mgraphics.arc(cx, cy, glowR, 0, Math.PI * 2);
        mgraphics.stroke();
    }

    mgraphics.set_line_width(radius * 0.28);
    mgraphics.set_source_rgba(0, 0, 0, 0.67);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();

    mgraphics.set_line_width(radius * 0.23);
    mgraphics.set_source_rgba(palette.ringBase[0], palette.ringBase[1], palette.ringBase[2], 0.92);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    var tickCount = 36;
    mgraphics.set_line_width(2.5);
    for (var t = 0; t <= tickCount; t++) {
        var angle = start + span * (t / tickCount);
        var inner = radius * 0.8;
        var outer = radius * 1.04;
        var isMajor = t % 6 === 0;
        var col = isMajor ? palette.tickBright : palette.tickDim;
        mgraphics.set_source_rgba(col[0], col[1], col[2], col[3]);
        if (isMajor) {
            inner -= radius * 0.05;
        }
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }

    var segments = Math.max(8, Math.floor(prop * 32));
    for (var s = 0; s < segments; s++) {
        var s0 = start + span * (s / 32);
        var s1 = start + span * ((s + 1) / 32);
        if (s1 > valAngle) s1 = valAngle;
        var blend = s / 32;
        var r = palette.ringGlow[0] * (0.8 + blend * 0.2);
        var g = palette.ringGlow[1] * (0.6 + blend * 0.3);
        var b = palette.ringGlow[2] * (0.5 + blend * 0.2);
        mgraphics.set_line_width(radius * 0.19);
        mgraphics.set_source_rgba(r, g, b, 0.88 + hover * 0.08);
        mgraphics.arc(cx, cy, radius * 0.99, s0, s1);
        mgraphics.stroke();
    }

    var px = cx + Math.cos(valAngle) * radius * 0.66;
    var py = cy + Math.sin(valAngle) * radius * 0.66;
    mgraphics.set_source_rgba(palette.accent[0], palette.accent[1], palette.accent[2], 0.92);
    mgraphics.set_line_width(radius * 0.065);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(px, py);
    mgraphics.stroke();
    mgraphics.set_source_rgba(1, 0.6, 0.2, 0.85);
    mgraphics.arc(px, py, radius * 0.085, 0, Math.PI * 2);
    mgraphics.fill();

    mgraphics.set_source_rgba(palette.cap[0], palette.cap[1], palette.cap[2], palette.cap[3]);
    mgraphics.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.9, 0.45, 0.18, 0.5 + hover * 0.3);
    mgraphics.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    mgraphics.stroke();

    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_font_size(radius * 0.34);
    var text = Math.round(value * 100).toString();
    var metrics = mgraphics.text_measure(text);
    mgraphics.set_source_rgba(1, 0.8, 0.6, 0.94);
    mgraphics.move_to(cx - metrics[0] / 2, cy + radius * 0.14);
    mgraphics.show_text(text);

    mgraphics.set_font_size(radius * 0.2);
    mgraphics.set_source_rgba(1, 0.55, 0.25, 0.85);
    var labelMetrics = mgraphics.text_measure(label);
    mgraphics.move_to(cx - labelMetrics[0] / 2, cy - radius * 0.7);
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
    hover = 0.4;
    isDragging = true;
    outlet(0, [knobIndex, value]);
    mgraphics.redraw();
}

function ondrag(x, y) {
    if (!isDragging) return;
    value = clamp(pointerToValue(x, y), 0, range);
    hover = 0.35;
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
    var radius = Math.min(size[0], size[1]) * 0.33;
    var dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
    hover = dist <= radius * 1.15 ? 0.28 : hover * 0.82;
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
