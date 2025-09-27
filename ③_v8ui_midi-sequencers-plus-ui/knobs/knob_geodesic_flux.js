/*
 * KNOB: Geodesic Flux Core
 * Color & Material: Brushed titanium base with luminous cyan wireframe lattice, geometric prisms, and crisp white specular highlights.
 * Interaction & Motion: Dragging shifts structural tessellation and tension beams; idle state rotates geodesic shells with parallax, oscillating girders, and value-weighted glow.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 4;
var value = 0.5;
var eased = value;
var spin = 0;
var wobble = 0;
var beamPhase = 0;
var last_x = 0;
var last_y = 0;
var isDragging = false;
var animTask = new Task(animate, this);
animTask.interval = 30;
animTask.repeat();

function animate() {
    spin += 0.02;
    wobble += 0.015;
    beamPhase += 0.04 + eased * 0.03;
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
    var radius = minDim * 0.34;

    drawMetalBackground(width, height);
    drawGeodesicShell(cx, cy, radius * 1.25);
    drawStruts(cx, cy, radius * 1.1);
    drawCore(cx, cy, radius);
    drawValueFramework(cx, cy, radius * 0.94, eased);
    drawIndicator(cx, cy, radius * 0.7, eased);
    drawReadout(width, height);
}

function drawMetalBackground(width, height) {
    mgraphics.set_source_rgba(0.04, 0.05, 0.08, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var bands = 20;
    for (var i = 0; i < bands; i++) {
        var t = i / bands;
        var alpha = 0.08 * (1 - t);
        mgraphics.set_source_rgba(0.1 + 0.1 * t, 0.12 + 0.12 * t, 0.16 + 0.18 * t, alpha);
        mgraphics.rectangle(0, height * (0.1 + t * 0.8), width, height * 0.03);
        mgraphics.fill();
    }
}

function drawGeodesicShell(cx, cy, radius) {
    var layers = 4;
    for (var i = 0; i < layers; i++) {
        var r = radius * (0.7 + i * 0.08 + 0.03 * Math.sin(spin * 2 + i));
        var alpha = 0.14 + i * 0.06;
        var segments = 24 + i * 12;
        mgraphics.set_line_width(radius * 0.015 * (1 - i * 0.1));
        for (var j = 0; j < segments; j++) {
            var angle = (j / segments) * TAU + spin * (0.3 + 0.1 * i);
            var next = ((j + 1) / segments) * TAU + spin * (0.3 + 0.1 * i);
            mgraphics.set_source_rgba(0.2, 0.8, 1, alpha);
            mgraphics.move_to(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
            mgraphics.line_to(cx + Math.cos(next) * r, cy + Math.sin(next) * r);
            mgraphics.stroke();
        }
    }
}

function drawStruts(cx, cy, radius) {
    var poly = 6;
    for (var layer = 0; layer < 3; layer++) {
        var rot = spin * (0.6 + layer * 0.1) + layer * 0.4;
        var scale = radius * (0.6 + layer * 0.15 + 0.05 * Math.sin(wobble + layer));
        mgraphics.set_source_rgba(0.5, 0.7, 0.9, 0.22 - layer * 0.04);
        mgraphics.set_line_width(radius * (0.06 - layer * 0.015));
        mgraphics.new_path();
        for (var i = 0; i <= poly; i++) {
            var angle = rot + i / poly * TAU;
            var x = cx + Math.cos(angle) * scale;
            var y = cy + Math.sin(angle) * scale;
            if (i === 0) {
                mgraphics.move_to(x, y);
            } else {
                mgraphics.line_to(x, y);
            }
        }
        mgraphics.close_path();
        mgraphics.stroke();

        for (var j = 0; j < poly; j++) {
            var a1 = rot + j / poly * TAU;
            var a2 = rot + ((j + 2) % poly) / poly * TAU;
            mgraphics.set_line_width(radius * 0.02 * (1 - layer * 0.2));
            mgraphics.set_source_rgba(0.2, 0.7, 0.95, 0.18);
            mgraphics.move_to(cx + Math.cos(a1) * scale, cy + Math.sin(a1) * scale);
            mgraphics.line_to(cx + Math.cos(a2) * scale, cy + Math.sin(a2) * scale);
            mgraphics.stroke();
        }
    }
}

function drawCore(cx, cy, radius) {
    mgraphics.set_source_rgba(0.12, 0.14, 0.18, 0.98);
    mgraphics.arc(cx, cy, radius * 0.9, 0, TAU);
    mgraphics.fill();

    var grid = 10;
    for (var i = -grid; i <= grid; i++) {
        var t = i / grid;
        mgraphics.set_source_rgba(0.25, 0.3, 0.36, 0.2);
        mgraphics.set_line_width(radius * 0.01);
        mgraphics.move_to(cx - radius * 0.8, cy + t * radius * 0.8);
        mgraphics.line_to(cx + radius * 0.8, cy + t * radius * 0.8);
        mgraphics.stroke();
        mgraphics.move_to(cx + t * radius * 0.8, cy - radius * 0.8);
        mgraphics.line_to(cx + t * radius * 0.8, cy + radius * 0.8);
        mgraphics.stroke();
    }

    var glow = 0.3 + 0.2 * Math.sin(beamPhase);
    mgraphics.set_source_rgba(0.3, 0.85, 1, 0.24 + glow);
    mgraphics.arc(cx, cy, radius * (0.55 + 0.05 * Math.sin(beamPhase * 2)), 0, TAU);
    mgraphics.fill();
}

function drawValueFramework(cx, cy, radius, t) {
    var start = 120 * DEG2RAD;
    var span = 300 * DEG2RAD;
    mgraphics.set_line_width(radius * 0.22);
    mgraphics.set_source_rgba(0.1, 0.18, 0.24, 0.86);
    mgraphics.arc(cx, cy, radius, start, start + span);
    mgraphics.stroke();

    var segments = 36;
    for (var i = 0; i < segments; i++) {
        var frac = i / segments;
        var angle = start + span * frac;
        if (frac <= t) {
            var length = radius * (0.72 + 0.12 * Math.sin(beamPhase * 3 + frac * 12));
            mgraphics.set_line_width(radius * (0.08 + 0.02 * Math.sin(beamPhase * 5 + frac * 18)));
            mgraphics.set_source_rgba(0.2 + 0.6 * frac, 0.8, 1, 0.25 + 0.5 * Math.pow(Math.cos((t - frac) * Math.PI * 0.5), 2));
            mgraphics.move_to(cx + Math.cos(angle) * (radius * 0.6), cy + Math.sin(angle) * (radius * 0.6));
            mgraphics.line_to(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
            mgraphics.stroke();
        }
    }

    var ringSteps = 24;
    for (var j = 0; j < ringSteps; j++) {
        var pos = j / ringSteps;
        if (pos <= t) {
            var startAngle = start + span * pos;
            var endAngle = startAngle + span / ringSteps * 0.9;
            mgraphics.set_source_rgba(0.15 + 0.6 * pos, 0.9, 0.95, 0.2 + 0.3 * Math.sin(beamPhase + pos * 10));
            mgraphics.set_line_width(radius * 0.12);
            mgraphics.arc(cx, cy, radius * (1.05 + 0.04 * Math.sin(beamPhase * 4 + pos * 9)), startAngle, Math.min(endAngle, start + span * t));
            mgraphics.stroke();
        }
    }
}

function drawIndicator(cx, cy, radius, t) {
    var start = 120 * DEG2RAD;
    var span = 300 * DEG2RAD;
    var angle = start + span * t;

    mgraphics.set_source_rgba(0.9, 0.95, 1, 0.9);
    mgraphics.set_line_width(radius * 0.14);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * radius * 1.05, cy + Math.sin(angle) * radius * 1.05);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.2, 0.7, 1, 0.7);
    mgraphics.arc(cx, cy, radius * 0.5, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.05, 0.12, 0.2, 1);
    mgraphics.arc(cx, cy, radius * 0.32, 0, TAU);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("Eurostile", "normal", "bold");
    mgraphics.set_font_size(minDim * 0.062);
    mgraphics.set_source_rgba(0.3, 0.85, 1, 0.86);
    mgraphics.move_to(width * 0.12, height * 0.88);
    mgraphics.show_text("GEODESIC FLUX");

    mgraphics.set_font_size(minDim * 0.044);
    mgraphics.set_source_rgba(0.16, 0.6, 0.9, 0.6);
    mgraphics.move_to(width * 0.2, height * 0.94);
    mgraphics.show_text((value * 360).toFixed(0) + "° TENSION");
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
    var sensitivity = shift ? 0.0018 : 0.018;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function ondblclick() {
    msg_float(0.5);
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
