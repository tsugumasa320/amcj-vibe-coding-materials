/*
 * KNOB: Solstice Flare Helix
 * Color & Material: Molten gold plasma with radiant corona, layered orange-to-white bloom and subtle embers on a deep violet void.
 * Interaction & Motion: Dragging ignites swirling solar flares that chase the value arc; idle state breathes with pulsing halo waves and rotating flare spires.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 0;
var value = 0.5;
var displayValue = value;
var phase = 0;
var coronaPhase = 0;
var heatRipple = 0;
var last_x = 0;
var last_y = 0;
var isDragging = false;
var pulseTask = new Task(animate, this);
pulseTask.interval = 30;
pulseTask.repeat();

function animate() {
    phase += 0.018;
    coronaPhase += 0.012;
    heatRipple += 0.06;
    var lerp = isDragging ? 1 : 0.18;
    displayValue += (value - displayValue) * lerp;
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var minDim = Math.min(width, height);
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = minDim * 0.33;

    drawBackground(width, height, cx, cy, minDim);
    drawSolarFlares(cx, cy, radius * 1.4);
    drawCoronaRings(cx, cy, radius);
    drawKnobBody(cx, cy, radius);
    drawValueArc(cx, cy, radius * 1.04, displayValue);
    drawIndicator(cx, cy, radius * 0.78, displayValue);
    drawLabel(width, height);
}

function drawBackground(width, height, cx, cy, minDim) {
    mgraphics.set_source_rgba(0.04, 0.0, 0.1, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var ringCount = 24;
    for (var i = 0; i < ringCount; i++) {
        var t = i / (ringCount - 1);
        var r = minDim * (0.2 + t * 0.35 + 0.02 * Math.sin(phase * 2 + t * 6));
        var glow = 0.18 * (1 - t) * (0.6 + 0.4 * Math.sin(phase + t * 4));
        mgraphics.set_line_width(minDim * 0.0025 * (1 - t));
        mgraphics.set_source_rgba(0.8 + 0.2 * t, 0.35 + 0.3 * t, 0.05 + 0.15 * t, glow);
        mgraphics.arc(cx, cy, r, 0, TAU);
        mgraphics.stroke();
    }

    var emberCount = 48;
    for (var j = 0; j < emberCount; j++) {
        var a = (j / emberCount) * TAU + phase * 1.8;
        var dist = minDim * (0.35 + 0.1 * Math.sin(phase * 1.3 + j));
        var x = cx + Math.cos(a) * dist;
        var y = cy + Math.sin(a) * dist;
        var flicker = 0.35 + 0.25 * Math.sin(phase * 2.1 + j * 1.9);
        mgraphics.set_source_rgba(1, 0.6, 0.1, flicker * 0.18);
        mgraphics.arc(x, y, minDim * 0.008 * (1 + 0.6 * Math.sin(phase * 1.5 + j)), 0, TAU);
        mgraphics.fill();
    }
}

function drawSolarFlares(cx, cy, radius) {
    var flareCount = 6;
    for (var i = 0; i < flareCount; i++) {
        var angle = coronaPhase * 1.6 + (i / flareCount) * TAU;
        var flareRadius = radius * (0.7 + 0.15 * Math.sin(phase * 1.7 + i));
        var baseAngle = angle + Math.sin(phase * 1.3 + i) * 0.4;
        var tail = baseAngle + 0.5 * Math.sin(phase * 0.8 + i * 1.5);

        mgraphics.set_source_rgba(1, 0.55 + 0.2 * Math.sin(phase + i), 0.16, 0.18);
        mgraphics.set_line_width(radius * 0.06);
        mgraphics.move_to(cx + Math.cos(baseAngle) * flareRadius * 0.4, cy + Math.sin(baseAngle) * flareRadius * 0.4);
        mgraphics.curve_to(
            cx + Math.cos(baseAngle) * flareRadius * 0.7,
            cy + Math.sin(baseAngle) * flareRadius * 0.7,
            cx + Math.cos(tail) * flareRadius,
            cy + Math.sin(tail) * flareRadius,
            cx + Math.cos(tail) * flareRadius * 1.1,
            cy + Math.sin(tail) * flareRadius * 1.1
        );
        mgraphics.stroke();
    }
}

function drawCoronaRings(cx, cy, radius) {
    for (var i = 0; i < 6; i++) {
        var progress = i / 6;
        var wobble = 0.06 * Math.sin(phase * 2 + i * 1.7);
        mgraphics.set_line_width(radius * (0.18 - progress * 0.12));
        mgraphics.set_source_rgba(1, 0.45 + progress * 0.4, 0.1 + 0.2 * progress, 0.12 + progress * 0.26);
        mgraphics.arc(cx, cy, radius * (0.85 + wobble + progress * 0.18), 0, TAU);
        mgraphics.stroke();
    }

    var pulse = 0.15 + 0.05 * Math.sin(heatRipple);
    mgraphics.set_line_width(radius * 0.08);
    mgraphics.set_source_rgba(1, 0.8, 0.4, 0.18 + pulse);
    mgraphics.arc(cx, cy, radius * (1.18 + pulse * 0.6), 0, TAU);
    mgraphics.stroke();
}

function drawKnobBody(cx, cy, radius) {
    mgraphics.set_source_rgba(0.1, 0.04, 0.02, 0.95);
    mgraphics.arc(cx, cy, radius * 0.96, 0, TAU);
    mgraphics.fill();

    var ridgeCount = 48;
    mgraphics.set_line_width(radius * 0.05);
    for (var i = 0; i < ridgeCount; i++) {
        var t = i / ridgeCount;
        var angle = t * TAU + phase * 0.4;
        var inner = radius * (0.55 + 0.03 * Math.sin(phase * 2 + i));
        var outer = radius * (0.95 + 0.01 * Math.cos(phase * 3 + i));
        mgraphics.set_source_rgba(0.4 + 0.3 * t, 0.12, 0.02, 0.22 + 0.18 * Math.sin(phase * 2 + i));
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }

    mgraphics.set_source_rgba(0.9, 0.55, 0.12, 0.6);
    mgraphics.arc(cx, cy, radius * 0.62, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(1, 0.75, 0.2, 0.45);
    mgraphics.arc(cx, cy, radius * (0.55 + 0.03 * Math.sin(phase * 3.2)), 0, TAU);
    mgraphics.fill();
}

function drawValueArc(cx, cy, radius, t) {
    var span = 280 * DEG2RAD;
    var start = (130) * DEG2RAD;
    var end = start + span;

    mgraphics.set_line_width(radius * 0.28);
    mgraphics.set_source_rgba(0.16, 0.03, 0.01, 0.65);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    var steps = 48;
    for (var i = 0; i < steps; i++) {
        var segStart = start + (span / steps) * i;
        var segEnd = segStart + span / steps;
        var segMid = (segStart + segEnd) * 0.5;
        var pos = (segMid - start) / span;
        if (pos <= t) {
            var glow = 0.55 + 0.35 * Math.sin(phase * 1.8 + pos * 8);
            var r = 0.9 + 0.1 * Math.sin(segMid * 4 + phase * 2);
            var g = 0.45 + 0.3 * pos;
            var b = 0.08 + 0.05 * pos;
            mgraphics.set_line_width(radius * (0.23 + 0.05 * Math.sin(phase * 2.5 + pos * 6)));
            mgraphics.set_source_rgba(r, g, b, 0.5 + glow * 0.4);
            mgraphics.arc(cx, cy, radius, segStart, Math.min(segEnd, start + span * t));
            mgraphics.stroke();
        }
    }
}

function drawIndicator(cx, cy, radius, t) {
    var span = 280 * DEG2RAD;
    var start = 130 * DEG2RAD;
    var angle = start + span * t;

    var pointerLength = radius * (0.9 + 0.04 * Math.sin(phase * 3 + t * 12));
    var px = cx + Math.cos(angle) * pointerLength;
    var py = cy + Math.sin(angle) * pointerLength;

    mgraphics.set_line_width(radius * 0.11);
    mgraphics.set_source_rgba(1, 0.95, 0.55, 0.8);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(px, py);
    mgraphics.stroke();

    mgraphics.set_source_rgba(1, 0.6, 0.15, 0.6);
    mgraphics.arc(px, py, radius * 0.12, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(1, 1, 1, 0.36);
    mgraphics.arc(px, py, radius * 0.07, 0, TAU);
    mgraphics.fill();
}

function drawLabel(width, height) {
    mgraphics.select_font_face("Futura", "normal", "bold");
    mgraphics.set_font_size(Math.min(width, height) * 0.07);
    mgraphics.set_source_rgba(1, 0.75, 0.38, 0.8);
    mgraphics.move_to(width * 0.16, height * 0.87);
    mgraphics.show_text("SOLSTICE FLARE");

    mgraphics.set_font_size(Math.min(width, height) * 0.045);
    mgraphics.set_source_rgba(1, 0.55, 0.2, 0.5);
    mgraphics.move_to(width * 0.2, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(1) + "% SUN OUTPUT");
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        displayValue = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    displayValue = value;
    notifyclients();
    mgraphics.redraw();
}

function setvalueof(v) {
    msg_float(v);
}

function getvalueof() {
    return value;
}

function onclick(x, y, but, cmd, shift, capslock, option, ctrl) {
    last_x = x;
    last_y = y;
    isDragging = true;
    mgraphics.redraw();
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    var dy = y - last_y;
    var sensitivity = shift ? 0.002 : 0.02;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
}
ondrag.local = 1;

function onidleout() {
    isDragging = false;
}
onidleout.local = 1;

function ondblclick() {
    msg_float(0.5);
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
    pulseTask.cancel();
}
notifydeleted.local = 1;
