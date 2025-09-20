/*
 * knob_aurora_veil.js
 * Max jsui flashy knob #1 – Aurora Veil (non-animated, vivid layers)
 */

autowatch = 1;
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;
outlets = 1;

var DEG2RAD = Math.PI / 180;
var knobIndex = 0;
var label = "AURORA VEIL";
var value = 0.5;
var range = 1.0;
var degrees = 300;
var hover = 0;
var isDragging = false;

var palette = {
    background: [
        [0.02, 0.08, 0.1, 1],
        [0.04, 0.12, 0.16, 1],
        [0.06, 0.16, 0.18, 1]
    ],
    ringBase: [0.05, 0.28, 0.35, 1],
    ringGlow: [0.18, 0.85, 0.75, 1],
    tickBright: [0.37, 0.95, 0.9, 0.9],
    tickDim: [0.12, 0.4, 0.45, 0.4],
    cap: [0.02, 0.18, 0.19, 0.95],
    accent: [0.3, 0.95, 0.8, 0.95]
};

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var cy = height * 0.52;
    var radius = Math.min(width, height) * 0.32;

    drawBackground(width, height);
    drawAuroraBands(cx, cy, radius * 1.6);
    drawKnob(cx, cy, radius);
}

function drawBackground(width, height) {
    mgraphics.set_source_rgba(0, 0, 0, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    for (var i = palette.background.length - 1; i >= 0; i--) {
        var layer = palette.background[i];
        var alpha = 0.8 / (i + 2);
        mgraphics.set_source_rgba(layer[0], layer[1], layer[2], alpha);
        var offset = (i + 1) * 12;
        mgraphics.rectangle(offset, offset, width - offset * 2, height - offset * 2);
        mgraphics.fill();
    }
}

function drawAuroraBands(cx, cy, maxRadius) {
    var bandCount = 8;
    for (var i = 0; i < bandCount; i++) {
        var t = i / (bandCount - 1);
        var angle = (200 + t * 140) * DEG2RAD;
        var inner = maxRadius * (0.2 + t * 0.45);
        var outer = inner + maxRadius * 0.18;
        var alpha = 0.18 * (1 - t) + hover * 0.15;
        var hueShift = 0.1 * t;
        mgraphics.set_source_rgba(0.15 + hueShift, 0.6 + t * 0.3, 0.7 + t * 0.2, alpha);
        mgraphics.set_line_width(outer - inner);
        mgraphics.arc(cx, cy, (inner + outer) * 0.5, angle - 0.6, angle + 0.6);
        mgraphics.stroke();
    }
}

function drawKnob(cx, cy, radius) {
    var start = (270 - degrees * 0.5) * DEG2RAD;
    var span = degrees * DEG2RAD;
    var end = start + span;
    var prop = clamp(value / range, 0, 1);
    var valAngle = start + span * prop;

    // Outer glow ring
    for (var i = 5; i >= 1; i--) {
        var glowR = radius * (1.1 + i * 0.04);
        var glowAlpha = 0.03 * i + hover * 0.04;
        mgraphics.set_line_width(2 + i);
        mgraphics.set_source_rgba(palette.ringGlow[0], palette.ringGlow[1], palette.ringGlow[2], glowAlpha);
        mgraphics.arc(cx, cy, glowR, 0, Math.PI * 2);
        mgraphics.stroke();
    }

    // Track shadow
    mgraphics.set_line_width(radius * 0.26);
    mgraphics.set_source_rgba(0, 0, 0, 0.6);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();

    // Track base
    mgraphics.set_line_width(radius * 0.22);
    mgraphics.set_source_rgba(palette.ringBase[0], palette.ringBase[1], palette.ringBase[2], 0.9);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    // Tick marks
    var tickCount = 40;
    mgraphics.set_line_width(2);
    for (var t = 0; t <= tickCount; t++) {
        var tickAngle = start + span * (t / tickCount);
        var inner = radius * 0.82;
        var outer = radius * 1.06;
        var isMajor = t % 8 === 0;
        var color = isMajor ? palette.tickBright : palette.tickDim;
        mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
        var x1 = cx + Math.cos(tickAngle) * (isMajor ? inner : inner + radius * 0.02);
        var y1 = cy + Math.sin(tickAngle) * (isMajor ? inner : inner + radius * 0.02);
        var x2 = cx + Math.cos(tickAngle) * outer;
        var y2 = cy + Math.sin(tickAngle) * outer;
        mgraphics.move_to(x1, y1);
        mgraphics.line_to(x2, y2);
        mgraphics.stroke();
    }

    // Value arc (gradient-like segments)
    var segments = Math.max(8, Math.floor(prop * 24));
    for (var s = 0; s < segments; s++) {
        var s0 = start + span * (s / 24);
        var s1 = start + span * ((s + 1) / 24);
        if (s1 > valAngle) s1 = valAngle;
        var blend = s / 24;
        var rColor = palette.ringGlow[0] * (0.7 + blend * 0.3);
        var gColor = palette.ringGlow[1] * (0.7 + blend * 0.3);
        var bColor = palette.ringGlow[2] * (0.8 + blend * 0.2);
        mgraphics.set_line_width(radius * 0.18);
        mgraphics.set_source_rgba(rColor, gColor, bColor, 0.85 + hover * 0.1);
        mgraphics.arc(cx, cy, radius * 0.99, s0, s1);
        mgraphics.stroke();
    }

    // Needle indicator
    var pointerR = radius * 0.64;
    var px = cx + Math.cos(valAngle) * pointerR;
    var py = cy + Math.sin(valAngle) * pointerR;
    mgraphics.set_source_rgba(palette.accent[0], palette.accent[1], palette.accent[2], 0.95);
    mgraphics.set_line_width(radius * 0.06);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(px, py);
    mgraphics.stroke();
    mgraphics.set_source_rgba(palette.accent[0], palette.accent[1], palette.accent[2], 0.8);
    mgraphics.arc(px, py, radius * 0.08, 0, Math.PI * 2);
    mgraphics.fill();

    // Center cap
    mgraphics.set_source_rgba(palette.cap[0], palette.cap[1], palette.cap[2], palette.cap[3]);
    mgraphics.arc(cx, cy, radius * 0.52, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.4, 0.9, 0.85, 0.4 + hover * 0.3);
    mgraphics.arc(cx, cy, radius * 0.52, 0, Math.PI * 2);
    mgraphics.stroke();

    // Value display
    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_font_size(radius * 0.34);
    var valueText = Math.round(value * 100).toString();
    var metrics = mgraphics.text_measure(valueText);
    mgraphics.set_source_rgba(0.95, 1, 1, 0.92);
    mgraphics.move_to(cx - metrics[0] / 2, cy + radius * 0.12);
    mgraphics.show_text(valueText);

    mgraphics.set_font_size(radius * 0.18);
    mgraphics.set_source_rgba(0.75, 0.95, 0.9, 0.8);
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
    var radius = Math.min(size[0], size[1]) * 0.32;
    var dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
    hover = dist <= radius * 1.15 ? 0.25 : hover * 0.8;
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
