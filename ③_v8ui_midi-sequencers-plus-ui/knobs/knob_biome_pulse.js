/*
 * KNOB: Biome Pulse Bloom
 * Color & Material: Luminous bioluminescent greens and cyans layered over velvet black, semi-transparent membranes with jelly-like sheen.
 * Interaction & Motion: Dragging modulates pulsating vascular veins; idle state breathes with radial ripples, floating spores, and value-dependent chroma.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 2;
var value = 0.65;
var easedValue = value;
var pulse = 0;
var ripple = 0;
var spores = createSpores(56);
var last_x = 0;
var last_y = 0;
var isDragging = false;
var animTask = new Task(animate, this);
animTask.interval = 28;
animTask.repeat();

function createSpores(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            angle: Math.random() * TAU,
            radius: 0.2 + Math.random() * 0.6,
            drift: Math.random() * TAU,
            size: 0.008 + Math.random() * 0.025,
            speed: 0.0008 + Math.random() * 0.0015
        });
    }
    return arr;
}

function animate() {
    pulse += 0.05;
    ripple += 0.017 + easedValue * 0.01;
    var lerp = isDragging ? 1 : 0.16;
    easedValue += (value - easedValue) * lerp;
    for (var i = 0; i < spores.length; i++) {
        spores[i].drift += spores[i].speed;
        spores[i].radius += Math.sin(pulse * 0.3 + i) * 0.0004;
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var minDim = Math.min(width, height);
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = minDim * 0.36;

    drawBioBackdrop(width, height);
    drawSporeField(cx, cy, minDim);
    drawMembrane(cx, cy, radius);
    drawVeins(cx, cy, radius * 1.1);
    drawValuePulse(cx, cy, radius, easedValue);
    drawNeedle(cx, cy, radius * 0.78, easedValue);
    drawHud(width, height);
}

function drawBioBackdrop(width, height) {
    mgraphics.set_source_rgba(0.01, 0.03, 0.02, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var layers = 18;
    var cx = width * 0.5;
    var cy = height * 0.5;
    var minDim = Math.min(width, height);
    for (var i = layers; i >= 0; i--) {
        var t = i / layers;
        var radius = minDim * (0.32 + t * 0.25 + 0.02 * Math.sin(pulse * 0.7 + t * 6));
        var alpha = 0.2 * (1 - t);
        mgraphics.set_source_rgba(0.05 + 0.15 * t, 0.3 + 0.6 * t, 0.25 + 0.4 * t, alpha);
        mgraphics.arc(cx, cy, radius, 0, TAU);
        mgraphics.fill();
    }
}

function drawSporeField(cx, cy, minDim) {
    for (var i = 0; i < spores.length; i++) {
        var sp = spores[i];
        var radius = minDim * (0.15 + sp.radius * 0.45);
        var x = cx + Math.cos(sp.angle + sp.drift) * radius;
        var y = cy + Math.sin(sp.angle + sp.drift) * radius;
        var flicker = 0.15 + 0.35 * Math.sin(pulse * 1.6 + i * 0.7);
        mgraphics.set_source_rgba(0.4 + easedValue * 0.4, 0.9, 0.6 + easedValue * 0.2, flicker * 0.8);
        mgraphics.arc(x, y, minDim * sp.size * (1 + 0.4 * Math.sin(pulse * 2 + i)), 0, TAU);
        mgraphics.fill();
    }
}

function drawMembrane(cx, cy, radius) {
    var undulate = 0.08 * Math.sin(pulse * 0.8) + easedValue * 0.06;
    mgraphics.set_source_rgba(0.02, 0.08, 0.05, 0.9);
    mgraphics.arc(cx, cy, radius * (0.95 + undulate), 0, TAU);
    mgraphics.fill();

    var ringLayers = 6;
    for (var i = 0; i < ringLayers; i++) {
        var t = i / ringLayers;
        var rad = radius * (0.8 - t * 0.25);
        var alpha = 0.3 * (1 - t) * (0.3 + 0.7 * easedValue);
        mgraphics.set_line_width(radius * (0.11 - t * 0.06));
        mgraphics.set_source_rgba(0.15 + t * 0.25, 0.85, 0.45 + t * 0.35, alpha);
        mgraphics.arc(cx, cy, rad, 0, TAU);
        mgraphics.stroke();
    }
}

function drawVeins(cx, cy, radius) {
    var branches = 12;
    for (var i = 0; i < branches; i++) {
        var angle = (i / branches) * TAU;
        var wobble = 0.35 * Math.sin(pulse + i * 0.6 + easedValue * 2);
        mgraphics.set_line_width(radius * 0.04 * (1 + 0.4 * Math.sin(pulse * 2 + i)));
        mgraphics.set_source_rgba(0.1, 0.6 + easedValue * 0.3, 0.2 + easedValue * 0.6, 0.35);
        mgraphics.move_to(cx, cy);
        mgraphics.curve_to(
            cx + Math.cos(angle + 0.4) * radius * 0.4,
            cy + Math.sin(angle + 0.4) * radius * 0.4,
            cx + Math.cos(angle + wobble) * radius * 0.75,
            cy + Math.sin(angle + wobble) * radius * 0.75,
            cx + Math.cos(angle) * radius * 1.05,
            cy + Math.sin(angle) * radius * 1.05
        );
        mgraphics.stroke();
    }
}

function drawValuePulse(cx, cy, radius, t) {
    var start = 110 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var end = start + span * t;

    mgraphics.set_line_width(radius * 0.25);
    mgraphics.set_source_rgba(0.03, 0.25, 0.12, 0.8);
    mgraphics.arc(cx, cy, radius * 1.05, start, start + span);
    mgraphics.stroke();

    var slices = 32;
    for (var i = 0; i < slices; i++) {
        var segStart = start + (span / slices) * i;
        var segEnd = segStart + span / slices;
        var mid = (segStart + segEnd) * 0.5;
        var pos = (mid - start) / span;
        if (pos <= t) {
            var glow = 0.4 + 0.4 * Math.sin(pulse * 3 + pos * 10);
            mgraphics.set_source_rgba(0.3 + pos * 0.4, 1, 0.55 + 0.35 * pos, 0.55 + glow * 0.3);
            mgraphics.set_line_width(radius * (0.2 + 0.05 * Math.sin(ripple * 4 + pos * 8)));
            mgraphics.arc(cx, cy, radius * (1 + 0.06 * Math.sin(pulse * 2 + pos * 7)), segStart, Math.min(segEnd, end));
            mgraphics.stroke();
        }
    }
}

function drawNeedle(cx, cy, radius, t) {
    var start = 110 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var angle = start + span * t;

    var swollen = radius * (1.05 + 0.04 * Math.sin(pulse * 2.6 + t * 8));
    mgraphics.set_line_width(radius * 0.16);
    mgraphics.set_source_rgba(0.4 + t * 0.4, 1, 0.7, 0.86);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * swollen, cy + Math.sin(angle) * swollen);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.18, 0.55 + t * 0.3, 0.16, 0.85);
    mgraphics.arc(cx, cy, radius * (0.5 + 0.1 * Math.sin(pulse * 2)), 0, TAU);
    mgraphics.fill();
}

function drawHud(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.set_source_rgba(0.35, 1, 0.7, 0.8);
    mgraphics.select_font_face("DIN Alternate", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.064);
    mgraphics.move_to(width * 0.12, height * 0.88);
    mgraphics.show_text("BIOME PULSE");

    mgraphics.set_source_rgba(0.25, 0.8, 0.55, 0.6);
    mgraphics.set_font_size(minDim * 0.045);
    mgraphics.move_to(width * 0.2, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(1) + "% BIOENERGY");
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        easedValue = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    easedValue = value;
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
    var sensitivity = shift ? 0.0018 : 0.018;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function ondblclick() {
    msg_float(0.6);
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
