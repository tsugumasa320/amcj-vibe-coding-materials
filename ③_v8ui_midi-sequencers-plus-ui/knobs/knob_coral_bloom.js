/*
 * KNOB: Coral Bloom Tide
 * Color & Material: Sunlit coral reef hues—saffron, aqua, rose—with translucent water caustics and pearlescent shell geometry.
 * Interaction & Motion: Dragging adjusts tidal bloom intensity; idle state ripples water caustics, grows coral petals, and sways sea grass synced to the value.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 7;
var value = 0.58;
var eased = value;
var tide = 0;
var sway = 0;
var causticSeed = 0;
var petals = createPetals(14);
var last_x = 0;
var last_y = 0;
var isDragging = false;
var animTask = new Task(animate, this);
animTask.interval = 32;
animTask.repeat();

function createPetals(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({ angle: (i / count) * TAU, offset: Math.random() * TAU });
    }
    return arr;
}

function animate() {
    tide += 0.04 + eased * 0.03;
    sway += 0.018 + value * 0.02;
    causticSeed += 0.02;
    var lerp = isDragging ? 1 : 0.17;
    eased += (value - eased) * lerp;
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

    drawWaterBackdrop(width, height);
    drawCaustics(cx, cy, minDim);
    drawSeaGrass(cx, cy, radius * 1.22);
    drawCoralPetals(cx, cy, radius * 1.1);
    drawValueBloom(cx, cy, radius, eased);
    drawPointer(cx, cy, radius * 0.72, eased);
    drawTitles(width, height);
}

function drawWaterBackdrop(width, height) {
    mgraphics.set_source_rgba(0.02, 0.08, 0.1, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var gradient = 22;
    var cx = width * 0.5;
    var cy = height * 0.5;
    var minDim = Math.min(width, height);
    for (var i = gradient; i >= 0; i--) {
        var t = i / gradient;
        var radius = minDim * (0.28 + t * 0.45 + 0.04 * Math.sin(causticSeed * 1.8 + t * 10));
        var alpha = 0.16 * (1 - t);
        mgraphics.set_source_rgba(0.05 + 0.15 * t, 0.2 + 0.3 * t, 0.35 + 0.4 * t, alpha);
        mgraphics.arc(cx, cy, radius, 0, TAU);
        mgraphics.fill();
    }
}

function drawCaustics(cx, cy, minDim) {
    var waveCount = 26;
    for (var i = 0; i < waveCount; i++) {
        var angle = (i / waveCount) * TAU + causticSeed * 0.8;
        var radius = minDim * (0.12 + 0.38 * Math.sin(causticSeed + i * 0.6));
        var x = cx + Math.cos(angle) * radius;
        var y = cy + Math.sin(angle) * radius;
        var brightness = 0.18 + 0.22 * Math.sin(tide * 2 + i * 1.9);
        mgraphics.set_source_rgba(0.6 + brightness, 0.9, 0.8 + brightness, 0.25);
        mgraphics.arc(x, y, minDim * 0.05, 0, TAU);
        mgraphics.fill();
    }
}

function drawSeaGrass(cx, cy, radius) {
    var blades = 18;
    for (var i = 0; i < blades; i++) {
        var angle = (i / blades) * TAU + sway * 0.4;
        var arc = radius * (0.8 + 0.1 * Math.sin(sway + i));
        mgraphics.set_line_width(radius * 0.03);
        mgraphics.set_source_rgba(0.08, 0.5 + 0.3 * eased, 0.26, 0.3);
        mgraphics.move_to(cx + Math.cos(angle) * radius * 0.6, cy + Math.sin(angle) * radius * 0.6);
        mgraphics.curve_to(
            cx + Math.cos(angle + 0.6) * arc,
            cy + Math.sin(angle + 0.6) * arc,
            cx + Math.cos(angle + 1.2) * arc * 0.9,
            cy + Math.sin(angle + 1.2) * arc * 0.9,
            cx + Math.cos(angle + 1.8) * arc * 0.7,
            cy + Math.sin(angle + 1.8) * arc * 0.7
        );
        mgraphics.stroke();
    }
}

function drawCoralPetals(cx, cy, radius) {
    for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        var oscillation = 0.3 * Math.sin(tide * 1.5 + p.offset + eased * 2);
        var inner = radius * (0.4 + oscillation * 0.2);
        var outer = radius * (0.8 + oscillation * 0.3);
        mgraphics.move_to(cx + Math.cos(p.angle) * inner, cy + Math.sin(p.angle) * inner);
        mgraphics.curve_to(
            cx + Math.cos(p.angle + 0.4) * outer,
            cy + Math.sin(p.angle + 0.4) * outer,
            cx + Math.cos(p.angle + 0.8) * outer * 0.95,
            cy + Math.sin(p.angle + 0.8) * outer * 0.95,
            cx + Math.cos(p.angle + 1.2) * inner,
            cy + Math.sin(p.angle + 1.2) * inner
        );
        mgraphics.close_path();
        mgraphics.set_source_rgba(0.95, 0.6 + 0.2 * eased, 0.4 + 0.3 * eased, 0.18 + 0.18 * eased);
        mgraphics.fill();
    }

    mgraphics.set_source_rgba(0.8, 0.45, 0.35, 0.3);
    mgraphics.arc(cx, cy, radius * 0.5, 0, TAU);
    mgraphics.fill();
}

function drawValueBloom(cx, cy, radius, t) {
    var start = 110 * DEG2RAD;
    var span = 320 * DEG2RAD;
    mgraphics.set_line_width(radius * 0.24);
    mgraphics.set_source_rgba(0.08, 0.25, 0.35, 0.85);
    mgraphics.arc(cx, cy, radius * 1.04, start, start + span);
    mgraphics.stroke();

    var segments = 36;
    for (var i = 0; i < segments; i++) {
        var pos = i / segments;
        var angle = start + span * pos;
        if (pos <= t) {
            var bloom = 0.2 + 0.5 * Math.sin(tide * 2 + pos * 10);
            var inner = radius * (0.7 + 0.1 * Math.sin(sway * 3 + pos * 8));
            var outer = radius * (1.08 + 0.04 * Math.sin(tide * 4 + pos * 14));
            mgraphics.set_line_width(radius * (0.1 + 0.04 * bloom));
            mgraphics.set_source_rgba(1, 0.6 + pos * 0.3, 0.3 + pos * 0.5, 0.4 + bloom * 0.4);
            mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
            mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
            mgraphics.stroke();
        }
    }
}

function drawPointer(cx, cy, radius, t) {
    var start = 110 * DEG2RAD;
    var span = 320 * DEG2RAD;
    var angle = start + span * t;

    mgraphics.set_source_rgba(1, 0.95, 0.85, 0.82);
    mgraphics.set_line_width(radius * 0.15);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * radius * 1.05, cy + Math.sin(angle) * radius * 1.05);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.9, 0.7, 0.5, 0.7);
    mgraphics.arc(cx, cy, radius * 0.55, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.06, 0.2, 0.25, 0.92);
    mgraphics.arc(cx, cy, radius * 0.32, 0, TAU);
    mgraphics.fill();
}

function drawTitles(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("Cabin", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.06);
    mgraphics.set_source_rgba(1, 0.8, 0.55, 0.84);
    mgraphics.move_to(width * 0.14, height * 0.87);
    mgraphics.show_text("CORAL BLOOM");

    mgraphics.set_font_size(minDim * 0.045);
    mgraphics.set_source_rgba(0.6, 0.85, 0.85, 0.62);
    mgraphics.move_to(width * 0.2, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(1) + "% BLOSSOM");
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        eased = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    eased = value;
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
    var sensitivity = shift ? 0.0016 : 0.016;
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
