/*
 * KNOB: Ink Vortex Bloom
 * Color & Material: Deep indigo and ultraviolet liquid ink with turquoise luminescence, layered translucent swirls and glossy highlights.
 * Interaction & Motion: Dragging stirs the vortex into brighter eddies; idle state swirls continuous ink ribbons, capillary ripples, and value-based turbulence.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 5;
var value = 0.72;
var smooth = value;
var swirl = 0;
var ripple = 0;
var dropletSeed = 0;
var droplets = createDroplets(44);
var last_x = 0;
var last_y = 0;
var isDragging = false;
var animTask = new Task(animate, this);
animTask.interval = 28;
animTask.repeat();

function createDroplets(count) {
    var list = [];
    for (var i = 0; i < count; i++) {
        list.push({
            angle: Math.random() * TAU,
            radius: 0.2 + Math.random() * 0.7,
            size: 0.015 + Math.random() * 0.03,
            speed: 0.01 + Math.random() * 0.02
        });
    }
    return list;
}

function animate() {
    swirl += 0.035 + smooth * 0.02;
    ripple += 0.05;
    dropletSeed += 0.018;
    var lerp = isDragging ? 1 : 0.14;
    smooth += (value - smooth) * lerp;
    for (var i = 0; i < droplets.length; i++) {
        droplets[i].angle += droplets[i].speed * (0.5 + smooth);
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
    var radius = minDim * 0.35;

    drawVelvetBackground(width, height);
    drawDropletMists(cx, cy, minDim);
    drawInkWaves(cx, cy, radius * 1.2);
    drawVortex(cx, cy, radius);
    drawValueCurl(cx, cy, radius * 1.06, smooth);
    drawPointer(cx, cy, radius * 0.76, smooth);
    drawCaption(width, height);
}

function drawVelvetBackground(width, height) {
    mgraphics.set_source_rgba(0.01, 0.0, 0.03, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var gradient = 28;
    var cx = width * 0.5;
    var cy = height * 0.5;
    var minDim = Math.min(width, height);
    for (var i = gradient; i >= 0; i--) {
        var t = i / gradient;
        var radius = minDim * (0.25 + t * 0.5 + 0.04 * Math.sin(swirl * 0.8 + t * 6));
        var alpha = 0.2 * (1 - t);
        mgraphics.set_source_rgba(0.05 + 0.1 * t, 0.03 + 0.12 * t, 0.2 + 0.4 * t, alpha);
        mgraphics.arc(cx, cy, radius, 0, TAU);
        mgraphics.fill();
    }
}

function drawDropletMists(cx, cy, minDim) {
    for (var i = 0; i < droplets.length; i++) {
        var d = droplets[i];
        var radius = minDim * (0.12 + d.radius * 0.38);
        var flicker = 0.3 + 0.4 * Math.sin(ripple * 2 + i * 3.1);
        var x = cx + Math.cos(d.angle + ripple * 0.1) * radius;
        var y = cy + Math.sin(d.angle - ripple * 0.15) * radius;
        mgraphics.set_source_rgba(0.18 + smooth * 0.2, 0.55 + smooth * 0.4, 0.8 + smooth * 0.15, 0.14 + 0.18 * flicker);
        mgraphics.arc(x, y, minDim * d.size * (0.7 + flicker * 0.6), 0, TAU);
        mgraphics.fill();
    }
}

function drawInkWaves(cx, cy, radius) {
    var waves = 14;
    for (var i = 0; i < waves; i++) {
        var t = i / waves;
        var angle = swirl * (0.6 + t) + t * 4;
        var offset = 0.22 * Math.sin(swirl * 2 + t * 8);
        var inner = radius * (0.4 + t * 0.3);
        var outer = radius * (0.6 + t * 0.35 + offset * 0.15);
        mgraphics.set_line_width(radius * (0.12 - t * 0.06));
        mgraphics.set_source_rgba(0.2 + 0.5 * t, 0.3 + 0.4 * t, 0.8, 0.1 + 0.04 * i);
        mgraphics.arc(cx, cy, outer, angle, angle + Math.PI * 0.9);
        mgraphics.stroke();
        mgraphics.set_source_rgba(0.02, 0.06, 0.15, 0.55);
        mgraphics.arc(cx, cy, inner, angle + 0.2, angle + Math.PI * 0.9);
        mgraphics.stroke();
    }
}

function drawVortex(cx, cy, radius) {
    var layers = 8;
    for (var i = 0; i < layers; i++) {
        var t = i / layers;
        var wobble = 0.15 * Math.sin(ripple + t * 5 + smooth * 2);
        var rad = radius * (0.8 - t * 0.5 + wobble * 0.1);
        mgraphics.set_source_rgba(0.04, 0.02 + t * 0.04, 0.15 + t * 0.4, 0.7 - t * 0.08);
        mgraphics.arc(cx, cy, rad, 0, TAU);
        mgraphics.fill();

        mgraphics.set_line_width(radius * (0.08 - t * 0.05));
        mgraphics.set_source_rgba(0.3, 0.7, 0.9, 0.22 + t * 0.1);
        mgraphics.arc(cx, cy, rad * (1.05 + 0.04 * Math.sin(swirl * 3 + t * 10)), 0, TAU);
        mgraphics.stroke();
    }
}

function drawValueCurl(cx, cy, radius, t) {
    var start = 90 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var segments = 38;
    for (var i = 0; i < segments; i++) {
        var pos = i / segments;
        var angle = start + span * pos;
        if (pos <= t) {
            var wobble = 0.12 * Math.sin(swirl * 3.6 + pos * 10);
            var inner = radius * (0.75 + wobble * 0.2);
            var outer = radius * (1.1 + wobble * 0.15);
            mgraphics.set_line_width(radius * (0.15 + 0.05 * Math.sin(ripple * 4 + pos * 12)));
            mgraphics.set_source_rgba(0.2 + 0.5 * pos, 0.9, 0.75 + 0.2 * pos, 0.22 + 0.5 * Math.pow(Math.sin((t - pos) * Math.PI), 2));
            mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
            mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
            mgraphics.stroke();
        }
    }
}

function drawPointer(cx, cy, radius, t) {
    var start = 90 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var angle = start + span * t;

    mgraphics.set_source_rgba(0.9, 0.95, 1, 0.85);
    mgraphics.set_line_width(radius * 0.14);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * radius * (1.05 + 0.05 * Math.sin(swirl * 4)), cy + Math.sin(angle) * radius * (1.05 + 0.05 * Math.sin(swirl * 4)));
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.2, 0.6 + t * 0.3, 0.8, 0.7);
    mgraphics.arc(cx, cy, radius * 0.48, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.05, 0.12, 0.2, 0.95);
    mgraphics.arc(cx, cy, radius * 0.3, 0, TAU);
    mgraphics.fill();
}

function drawCaption(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("Didot", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.062);
    mgraphics.set_source_rgba(0.5, 0.85, 1, 0.82);
    mgraphics.move_to(width * 0.16, height * 0.87);
    mgraphics.show_text("INK VORTEX");

    mgraphics.set_font_size(minDim * 0.045);
    mgraphics.set_source_rgba(0.3, 0.7, 0.9, 0.6);
    mgraphics.move_to(width * 0.24, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(1) + "% FLOW");
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        smooth = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    smooth = value;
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
    var sensitivity = shift ? 0.0015 : 0.015;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function ondblclick() {
    msg_float(0.75);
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
