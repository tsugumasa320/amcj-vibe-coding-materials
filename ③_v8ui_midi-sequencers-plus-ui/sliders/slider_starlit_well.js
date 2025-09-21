/*
 * SLIDER: Starlit Gravity Well
 * Concept: A rotating horizon of constellations where angle equals the slider value.
 * Usage: Load in jsui, drag around the well, Shift for precision, double-click to recenter at dawn.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.25;
var eased = val;
var spin = 0;
var halo = 0;
var starfield = createStarfield(120);
var comets = createComets(6);

var animTask = new Task(animate, this);
animTask.interval = 30;
animTask.repeat();

function createStarfield(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            radius: 0.18 + Math.random() * 0.82,
            angle: Math.random() * Math.PI * 2,
            size: 0.6 + Math.random() * 2.4,
            flicker: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function createComets(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            offset: Math.random(),
            speed: 0.002 + Math.random() * 0.006,
            tail: 0.05 + Math.random() * 0.12,
            hue: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function animate() {
    spin += 0.01 + eased * 0.08;
    eased += (val - eased) * 0.12;
    halo += ((isHovering ? 1 : 0) - halo) * 0.08;
    for (var i = 0; i < starfield.length; i++) {
        starfield[i].flicker += 0.05 + eased * 0.08;
    }
    for (var j = 0; j < comets.length; j++) {
        comets[j].offset += comets[j].speed;
        if (comets[j].offset > 1) {
            comets[j].offset -= 1;
            comets[j].tail = 0.04 + Math.random() * 0.15;
            comets[j].hue = Math.random() * Math.PI * 2;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = Math.min(width, height) * 0.42;

    drawCosmos(width, height);
    drawWell(cx, cy, radius);
    drawStarfield(cx, cy, radius);
    drawComets(cx, cy, radius);
    drawValueArc(cx, cy, radius);
    drawHandle(cx, cy, radius);
    drawReadout(width, height);
}

function drawCosmos(width, height) {
    for (var i = 0; i < 32; i++) {
        var t = i / 32;
        mgraphics.set_source_rgba(0.01 + t * 0.02, 0.03 + t * 0.05, 0.06 + t * 0.12, 0.95);
        mgraphics.rectangle(0, height * t, width, height / 32 + 2);
        mgraphics.fill();
    }
    for (var j = 0; j < 60; j++) {
        var tx = (j * 47.29 % 1) * width;
        var ty = (j * 35.81 % 1) * height;
        mgraphics.set_source_rgba(0.05, 0.12, 0.18, 0.1);
        mgraphics.arc(tx, ty, 18 + (j % 7), 0, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawWell(cx, cy, radius) {
    for (var i = 10; i >= 1; i--) {
        var r = radius * (0.6 + i * 0.04);
        mgraphics.set_source_rgba(0.05, 0.12 + i * 0.05, 0.18 + i * 0.03, 0.12 + i * 0.08);
        mgraphics.arc(cx, cy, r, 0, Math.PI * 2);
        mgraphics.fill();
    }
    for (var j = 0; j < 6; j++) {
        mgraphics.set_line_width(2 + j);
        mgraphics.set_source_rgba(0.15, 0.4, 0.6, 0.2 + j * 0.1);
        mgraphics.arc(cx, cy, radius * (0.6 + j * 0.08), 0, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawStarfield(cx, cy, radius) {
    for (var i = 0; i < starfield.length; i++) {
        var s = starfield[i];
        var angle = s.angle + spin * 0.6;
        var r = radius * s.radius;
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        var flicker = 0.3 + 0.4 * Math.sin(s.flicker + spin * 3);
        mgraphics.set_source_rgba(0.5 + flicker * 0.5, 0.7 + flicker * 0.3, 1, 0.2 + flicker * 0.6);
        mgraphics.arc(x, y, s.size * (1 + halo * 0.3), 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawComets(cx, cy, radius) {
    for (var i = 0; i < comets.length; i++) {
        var c = comets[i];
        var angle = (c.offset + eased) * Math.PI * 2 + spin;
        var outer = radius * 0.95;
        var inner = radius * (0.95 - c.tail);
        var x1 = cx + Math.cos(angle) * outer;
        var y1 = cy + Math.sin(angle) * outer;
        var x2 = cx + Math.cos(angle - 0.2) * inner;
        var y2 = cy + Math.sin(angle - 0.2) * inner;
        var x3 = cx + Math.cos(angle + 0.2) * inner;
        var y3 = cy + Math.sin(angle + 0.2) * inner;
        var hue = c.hue;
        var r = 0.3 + Math.sin(hue) * 0.5;
        var g = 0.6 + Math.cos(hue * 1.1) * 0.4;
        var b = 1;
        mgraphics.set_source_rgba(r, g, b, 0.18 + halo * 0.1);
        mgraphics.move_to(x1, y1);
        mgraphics.line_to(x2, y2);
        mgraphics.line_to(x3, y3);
        mgraphics.close_path();
        mgraphics.fill();
    }
}

function drawValueArc(cx, cy, radius) {
    var start = -Math.PI / 2;
    var end = start + Math.PI * 2 * eased;
    for (var i = 0; i < 3; i++) {
        mgraphics.set_line_width(8 - i * 2);
        mgraphics.set_source_rgba(0.2 + i * 0.1, 0.8, 1, 0.18 + 0.12 * i + halo * 0.1);
        mgraphics.arc(cx, cy, radius * (0.78 + i * 0.04), start, end);
        mgraphics.stroke();
    }
    for (var j = 0; j < 32; j++) {
        var t = j / 32;
        if (t > eased) {
            break;
        }
        var ang = start + Math.PI * 2 * t;
        var dist = radius * (0.82 + 0.06 * Math.sin(spin * 2 + j));
        var x = cx + Math.cos(ang) * dist;
        var y = cy + Math.sin(ang) * dist;
        mgraphics.set_source_rgba(0.5, 1, 1, 0.08 + 0.15 * halo);
        mgraphics.arc(x, y, 5 + Math.sin(ang * 4 + spin) * 3, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawHandle(cx, cy, radius) {
    var ang = -Math.PI / 2 + eased * Math.PI * 2;
    var x = cx + Math.cos(ang) * radius * 0.82;
    var y = cy + Math.sin(ang) * radius * 0.82;
    for (var i = 4; i >= 1; i--) {
        var alpha = 0.06 * i;
        mgraphics.set_source_rgba(0.2, 0.9, 1, alpha + halo * 0.12);
        mgraphics.arc(x, y, 18 + i * 3, 0, Math.PI * 2);
        mgraphics.fill();
    }
    var heading = ang + Math.PI / 2;
    mgraphics.set_source_rgba(0.05, 0.16, 0.24, 0.95);
    mgraphics.move_to(x + Math.cos(heading) * 24, y + Math.sin(heading) * 24);
    mgraphics.line_to(x + Math.cos(heading + Math.PI * 0.75) * 16, y + Math.sin(heading + Math.PI * 0.75) * 16);
    mgraphics.line_to(x + Math.cos(heading - Math.PI * 0.75) * 16, y + Math.sin(heading - Math.PI * 0.75) * 16);
    mgraphics.close_path();
    mgraphics.stroke_preserve();
    mgraphics.set_source_rgba(0.5 + 0.3 * halo, 1, 1, 0.8);
    mgraphics.fill();
    mgraphics.set_source_rgba(1, 1, 1, 0.9);
    mgraphics.arc(x, y, 5 + halo * 2, 0, Math.PI * 2);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.2 + 0.5 * halo, 0.8, 1, 0.35 + 0.25 * halo);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(x, y);
    mgraphics.stroke();
}

function drawReadout(width, height) {
    var txt = "WELL HORIZON " + (val * 360).toFixed(1) + "°";
    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_font_size(12);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.55);
    mgraphics.rectangle(x - 10, height * 0.12 - 12, tm[0] + 20, 26);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.4, 1, 0.9, 0.5 + 0.4 * halo);
    mgraphics.move_to(x - 1, height * 0.12 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.1, 0.8, 1, 1);
    mgraphics.move_to(x, height * 0.12 + 4);
    mgraphics.show_text(txt);
}

function bang() {
    mgraphics.redraw();
    outlet(0, val);
}

function clamp(v) {
    while (v < 0) v += 1;
    while (v > 1) v -= 1;
    return v;
}

function msg_float(v) {
    val = clamp(v);
    notifyclients();
    bang();
}

function set(v) {
    val = clamp(v);
    notifyclients();
    mgraphics.redraw();
}

function setvalueof(v) {
    msg_float(v);
}

function getvalueof() {
    return val;
}

var isDragging = false;
var isHovering = false;
var last_ang = 0;

function pointToValue(x, y) {
    var size = mgraphics.size;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.5;
    var angle = Math.atan2(y - cy, x - cx);
    if (angle < -Math.PI / 2) {
        angle += Math.PI * 2;
    }
    var value = (angle + Math.PI / 2) / (Math.PI * 2);
    return clamp(value);
}

function onclick(x, y) {
    var size = mgraphics.size;
    var radius = Math.min(size[0], size[1]) * 0.42;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.5;
    var dist = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
    if (dist <= radius * 1.1) {
        isDragging = true;
        msg_float(pointToValue(x, y));
        last_ang = Math.atan2(y - cy, x - cx);
    }
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift) {
    if (!isDragging) {
        return;
    }
    var size = mgraphics.size;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.5;
    var ang = Math.atan2(y - cy, x - cx);
    if (shift) {
        var delta = ang - last_ang;
        msg_float(val + delta / (Math.PI * 2));
    } else {
        msg_float(pointToValue(x, y));
    }
    last_ang = ang;
}
ondrag.local = 1;

function onidleout() {
    isDragging = false;
    isHovering = false;
}
onidleout.local = 1;

function onmousemove(x, y) {
    var size = mgraphics.size;
    var radius = Math.min(size[0], size[1]) * 0.45;
    var cx = size[0] * 0.5;
    var cy = size[1] * 0.5;
    var dist = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
    isHovering = dist <= radius;
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.25);
}
ondblclick.local = 1;

function onresize() {
    mgraphics.redraw();
}
onresize.local = 1;

function notifydeleted() {
    animTask.cancel();
}
notifydeleted.local = 1;
