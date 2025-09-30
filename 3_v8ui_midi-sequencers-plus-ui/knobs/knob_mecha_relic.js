/*
 * KNOB: Mecha Relic Torque
 * Color & Material: Aged brass, burnished copper, and carbon steel with engraved numerals, inner gears, and oil patina highlights.
 * Interaction & Motion: Dragging winds interlocking gearwork; idle state rotates offset gears, ticking alignment marks, and value-weighted torque glow.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 9;
var value = 0.2;
var eased = value;
var gearSpin = 0;
var tickPhase = 0;
var patina = 0;
var gearTeeth = createGearTeeth(32);
var last_x = 0;
var last_y = 0;
var isDragging = false;
var animTask = new Task(animate, this);
animTask.interval = 35;
animTask.repeat();

function createGearTeeth(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push((i / count) * TAU);
    }
    return arr;
}

function animate() {
    gearSpin += 0.02 + eased * 0.04;
    tickPhase += 0.05;
    patina += 0.01;
    var lerp = isDragging ? 1 : 0.18;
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
    var radius = minDim * 0.35;

    drawWorkshopBackground(width, height);
    drawOuterRing(cx, cy, radius * 1.15);
    drawGearwork(cx, cy, radius * 0.85);
    drawValueTorque(cx, cy, radius, eased);
    drawNeedle(cx, cy, radius * 0.75, eased);
    drawLabels(width, height);
}

function drawWorkshopBackground(width, height) {
    mgraphics.set_source_rgba(0.08, 0.05, 0.02, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var scratches = 50;
    for (var i = 0; i < scratches; i++) {
        var x = Math.random() * width;
        var y = Math.random() * height;
        var length = Math.random() * width * 0.2;
        var angle = Math.random() * TAU;
        mgraphics.set_line_width(1);
        mgraphics.set_source_rgba(0.2, 0.16, 0.1, 0.22);
        mgraphics.move_to(x, y);
        mgraphics.line_to(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
        mgraphics.stroke();
    }
}

function drawOuterRing(cx, cy, radius) {
    mgraphics.set_source_rgba(0.3, 0.2, 0.08, 0.9);
    mgraphics.set_line_width(radius * 0.28);
    mgraphics.arc(cx, cy, radius, 0, TAU);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.55, 0.38, 0.18, 0.6);
    mgraphics.arc(cx, cy, radius * 1.05, 0, TAU);
    mgraphics.stroke();

    var ticks = 40;
    for (var i = 0; i < ticks; i++) {
        var angle = (i / ticks) * TAU + tickPhase * 0.2;
        var inner = radius * 0.75;
        var outer = radius * 1.1;
        mgraphics.set_line_width(radius * (i % 5 === 0 ? 0.06 : 0.03));
        mgraphics.set_source_rgba(0.85, 0.7, 0.42, i % 5 === 0 ? 0.5 : 0.3);
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }
}

function drawGearwork(cx, cy, radius) {
    var gearLayers = 3;
    for (var layer = 0; layer < gearLayers; layer++) {
        var scale = radius * (0.55 - layer * 0.12);
        var spin = gearSpin * (layer % 2 === 0 ? 1 : -1.5);
        mgraphics.set_source_rgba(0.28 + layer * 0.08, 0.18, 0.08, 0.92 - layer * 0.12);
        mgraphics.arc(cx, cy, scale * 1.05, 0, TAU);
        mgraphics.fill();

        var teeth = 18 + layer * 6;
        mgraphics.set_line_width(scale * 0.18);
        mgraphics.set_source_rgba(0.45 + layer * 0.1, 0.28, 0.12, 0.6);
        mgraphics.arc(cx, cy, scale * 1.2, 0, TAU);
        mgraphics.stroke();

        for (var i = 0; i < teeth; i++) {
            var angle = (i / teeth) * TAU + spin;
            var inner = scale * 0.7;
            var outer = scale * 1.2;
            mgraphics.set_line_width(scale * 0.06);
            mgraphics.set_source_rgba(0.7, 0.5, 0.26, 0.4);
            mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
            mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
            mgraphics.stroke();
        }
    }

    var rivets = 12;
    for (var r = 0; r < rivets; r++) {
        var angle = (r / rivets) * TAU;
        mgraphics.set_source_rgba(0.7, 0.55, 0.3, 0.8);
        mgraphics.arc(cx + Math.cos(angle) * radius * 0.9, cy + Math.sin(angle) * radius * 0.9, radius * 0.07, 0, TAU);
        mgraphics.fill();
    }

    mgraphics.set_source_rgba(0.1, 0.08, 0.05, 1);
    mgraphics.arc(cx, cy, radius * 0.42, 0, TAU);
    mgraphics.fill();
}

function drawValueTorque(cx, cy, radius, t) {
    var start = 120 * DEG2RAD;
    var span = 300 * DEG2RAD;
    mgraphics.set_line_width(radius * 0.25);
    mgraphics.set_source_rgba(0.08, 0.05, 0.02, 0.92);
    mgraphics.arc(cx, cy, radius, start, start + span);
    mgraphics.stroke();

    var segments = 34;
    for (var i = 0; i < segments; i++) {
        var frac = i / segments;
        if (frac > t) break;
        var angle = start + span * frac;
        var patinaGlow = 0.2 + 0.4 * Math.sin(patina * 2 + frac * 18);
        var inner = radius * (0.7 + 0.06 * Math.sin(gearSpin * 4 + frac * 10));
        var outer = radius * (1.08 + 0.04 * Math.sin(gearSpin * 5 + frac * 14));
        mgraphics.set_line_width(radius * (0.09 + 0.02 * Math.sin(tickPhase * 4 + frac * 12)));
        mgraphics.set_source_rgba(0.9, 0.65 + patinaGlow * 0.3, 0.35, 0.3 + patinaGlow * 0.5);
        mgraphics.move_to(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        mgraphics.line_to(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        mgraphics.stroke();
    }
}

function drawNeedle(cx, cy, radius, t) {
    var start = 120 * DEG2RAD;
    var span = 300 * DEG2RAD;
    var angle = start + span * t;

    var length = radius * (1.05 + 0.04 * Math.sin(gearSpin * 3));
    mgraphics.set_source_rgba(0.95, 0.8, 0.45, 0.86);
    mgraphics.set_line_width(radius * 0.14);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.3, 0.18, 0.08, 0.95);
    mgraphics.arc(cx, cy, radius * 0.5, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.18, 0.12, 0.06, 1);
    mgraphics.arc(cx, cy, radius * 0.32, 0, TAU);
    mgraphics.fill();
}

function drawLabels(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("Copperplate", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.058);
    mgraphics.set_source_rgba(0.9, 0.72, 0.4, 0.86);
    mgraphics.move_to(width * 0.14, height * 0.88);
    mgraphics.show_text("MECHA RELIC");

    mgraphics.set_font_size(minDim * 0.044);
    mgraphics.set_source_rgba(0.7, 0.5, 0.3, 0.65);
    mgraphics.move_to(width * 0.2, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(1) + "% TORQUE");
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
    var sensitivity = shift ? 0.0012 : 0.012;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function ondblclick() {
    msg_float(0.25);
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
