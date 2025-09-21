/*
 * SLIDER: Vapor Racer Dragstrip
 * Concept: Cyber highway lanes accelerate light bikes whose slipstream reveals the slider value.
 * Usage: Load in jsui, drag along the strip, Shift for clutch control, double-click to stage at 0.65.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.65;
var eased = val;
var horizon = 0;
var hover = 0;
var vehicles = createVehicles(9);
var sparks = createSparks(80);
var towers = createTowers(24);

var animTask = new Task(animate, this);
animTask.interval = 24;
animTask.repeat();

function createVehicles(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            lane: i % 3,
            pos: Math.random(),
            speed: 0.005 + Math.random() * 0.012,
            tint: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function createSparks(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            lane: i % 3,
            t: Math.random(),
            drift: Math.random() * Math.PI * 2,
            speed: 0.01 + Math.random() * 0.02
        });
    }
    return arr;
}

function createTowers(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            x: Math.random(),
            width: 0.02 + Math.random() * 0.06,
            height: 0.2 + Math.random() * 0.5,
            flicker: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function animate() {
    horizon += 0.04 + eased * 0.2;
    eased += (val - eased) * 0.15;
    hover += ((isHovering ? 1 : 0) - hover) * 0.1;
    for (var i = 0; i < vehicles.length; i++) {
        var v = vehicles[i];
        v.pos += v.speed * (0.8 + eased * 1.6);
        if (v.pos > 1.2) {
            v.pos = -0.2;
            v.speed = 0.005 + Math.random() * 0.012;
            v.tint = Math.random() * Math.PI * 2;
        }
    }
    for (var j = 0; j < sparks.length; j++) {
        var s = sparks[j];
        s.t += s.speed * (0.6 + eased * 1.4);
        if (s.t > 1.2) {
            s.t = -0.2;
            s.drift = Math.random() * Math.PI * 2;
        }
    }
    for (var t = 0; t < towers.length; t++) {
        towers[t].flicker += 0.08 + eased * 0.1;
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.05;
    var right = width * 0.95;
    var sliderWidth = right - left;
    var centerY = height * 0.62;

    drawSky(width, height);
    drawCity(width, height);
    drawTrack(left, sliderWidth, centerY, height);
    drawFill(left, sliderWidth, centerY);
    drawVehicles(left, sliderWidth, centerY, height);
    drawHandle(left, sliderWidth, centerY);
    drawHUD(width, height);
}

function drawSky(width, height) {
    for (var i = 0; i < 30; i++) {
        var t = i / 30;
        mgraphics.set_source_rgba(0.05 + t * 0.3, 0.02, 0.1 + t * 0.25, 1);
        mgraphics.rectangle(0, height * t * 0.6, width, height / 30 + 2);
        mgraphics.fill();
    }
    for (var j = 0; j < 120; j++) {
        var x = (j * 127.3 % 1) * width;
        var y = (j * 91.7 % 1) * height * 0.4;
        mgraphics.set_source_rgba(0.3, 0.1, 0.4, 0.2);
        mgraphics.arc(x, y, 16 + (j % 5) * 2, 0, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawCity(width, height) {
    var baseY = height * 0.45;
    for (var i = 0; i < towers.length; i++) {
        var tower = towers[i];
        var x = width * tower.x;
        var w = width * tower.width;
        var h = height * tower.height;
        var flicker = 0.3 + 0.6 * Math.abs(Math.sin(tower.flicker));
        mgraphics.set_source_rgba(0.08, 0.02, 0.08, 0.8);
        mgraphics.rectangle(x, baseY - h, w, h);
        mgraphics.fill();
        mgraphics.set_source_rgba(0.6 + flicker * 0.4, 0.1, 0.5 + flicker * 0.4, 0.2 + hover * 0.1);
        for (var y = 0; y < h; y += 12) {
            mgraphics.rectangle(x, baseY - y - 6, w, 2);
            mgraphics.fill();
        }
    }
}

function drawTrack(left, sliderWidth, centerY, height) {
    var lanes = 3;
    var laneHeight = 22;
    mgraphics.set_source_rgba(0.02, 0.01, 0.05, 0.95);
    mgraphics.rectangle(left, centerY - laneHeight * lanes - 16, sliderWidth, laneHeight * lanes + 32);
    mgraphics.fill();
    for (var i = 0; i < lanes; i++) {
        var y = centerY - laneHeight * (lanes - i - 0.5);
        mgraphics.set_line_width(6);
        mgraphics.set_source_rgba(0.7, 0.1 + i * 0.2, 0.9 - i * 0.2, 0.25 + 0.1 * hover);
        mgraphics.move_to(left, y);
        mgraphics.line_to(left + sliderWidth, y);
        mgraphics.stroke();
        mgraphics.set_source_rgba(0.4, 0.05, 0.5, 0.2);
        for (var dash = 0; dash < sliderWidth; dash += 40) {
            mgraphics.rectangle(left + dash, y - 2, 20, 4);
            mgraphics.fill();
        }
    }
}

function drawFill(left, sliderWidth, centerY) {
    var fillWidth = sliderWidth * eased;
    for (var i = 0; i < 3; i++) {
        mgraphics.set_source_rgba(0.8, 0.2 + 0.2 * i, 1, 0.18 + 0.06 * i + hover * 0.04);
        mgraphics.rectangle(left, centerY - 44 + i * 12, fillWidth, 12);
        mgraphics.fill();
    }
    for (var j = 0; j < sparks.length; j++) {
        var s = sparks[j];
        if (s.t > eased) continue;
        var laneOffset = (s.lane - 1) * 18;
        var x = left + sliderWidth * s.t;
        var y = centerY - laneOffset;
        mgraphics.set_source_rgba(1, 0.2 + s.lane * 0.3, 0.8, 0.12 + hover * 0.08);
        mgraphics.rectangle(x - 2, y - 12, 4, 24);
        mgraphics.fill();
        mgraphics.set_source_rgba(1, 0.5, 0.6, 0.08);
        mgraphics.arc(x, y, 10 + Math.sin(s.drift + horizon) * 6, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawVehicles(left, sliderWidth, centerY, height) {
    for (var i = 0; i < vehicles.length; i++) {
        var v = vehicles[i];
        var x = left + sliderWidth * v.pos;
        var laneOffset = (v.lane - 1) * 18;
        var y = centerY - laneOffset;
        var colorShift = Math.sin(v.tint + horizon);
        var r = 0.6 + 0.4 * Math.max(0, colorShift);
        var b = 0.7 + 0.3 * Math.max(0, -colorShift);
        var g = 0.2 + 0.5 * Math.sin(v.tint * 0.7);
        mgraphics.set_source_rgba(r, g, b, 0.6 + 0.3 * hover);
        mgraphics.move_to(x - 14, y);
        mgraphics.line_to(x, y - 10);
        mgraphics.line_to(x + 16, y);
        mgraphics.line_to(x, y + 10);
        mgraphics.close_path();
        mgraphics.fill();
        mgraphics.set_source_rgba(r, g, b, 0.3);
        mgraphics.rectangle(x - 22, y - 4, 16, 8);
        mgraphics.fill();
        mgraphics.set_source_rgba(1, 0.6, 0.8, 0.25);
        mgraphics.rectangle(x + 6, y - 3, 42, 6);
        mgraphics.fill();
    }
}

function drawHandle(left, sliderWidth, centerY) {
    var x = left + sliderWidth * eased;
    var y = centerY - 54;
    for (var i = 6; i >= 1; i--) {
        var alpha = 0.05 * i;
        mgraphics.set_source_rgba(0.9, 0.3, 1, alpha + hover * 0.1);
        mgraphics.arc(x, y, 20 + i * 4, 0, Math.PI * 2);
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(0.05, 0.02, 0.08, 0.95);
    mgraphics.rectangle(x - 18, centerY - 28, 36, 56);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.9, 0.3, 1, 0.8);
    mgraphics.rectangle(x - 12, y - 6, 24, 12);
    mgraphics.fill();
    mgraphics.set_source_rgba(1, 0.6, 0.9, 0.6 + 0.2 * hover);
    mgraphics.rectangle(x - 24, y - 3, 12, 6);
    mgraphics.rectangle(x + 12, y - 3, 12, 6);
    mgraphics.fill();
    mgraphics.set_source_rgba(1, 1, 1, 0.85);
    mgraphics.arc(x, y, 5 + hover * 2, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawHUD(width, height) {
    var txt = "VAPOR SPEED " + (val * 480).toFixed(0) + " km/h";
    mgraphics.select_font_face("Bank Gothic", "normal", "bold");
    mgraphics.set_font_size(13);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.55);
    mgraphics.rectangle(x - 12, height * 0.16 - 12, tm[0] + 24, 26);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.9, 0.3, 1, 0.5 + hover * 0.4);
    mgraphics.move_to(x - 1, height * 0.16 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.6, 0.2, 1, 1);
    mgraphics.move_to(x, height * 0.16 + 4);
    mgraphics.show_text(txt);
}

function bang() {
    mgraphics.redraw();
    outlet(0, val);
}

function clamp(v) {
    return Math.max(0, Math.min(1, v));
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
var last_x = 0;

function onclick(x, y) {
    var width = mgraphics.size[0];
    var height = mgraphics.size[1];
    var left = width * 0.05;
    var right = width * 0.95;
    if (y > height * 0.42 && y < height * 0.78 && x >= left && x <= right) {
        isDragging = true;
        msg_float((x - left) / (right - left));
    }
    last_x = x;
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift) {
    if (!isDragging) {
        return;
    }
    var width = mgraphics.size[0];
    var left = width * 0.05;
    var right = width * 0.95;
    var newVal = (x - left) / (right - left);
    if (shift) {
        newVal = val + (x - last_x) / width * 0.18;
    }
    msg_float(newVal);
    last_x = x;
}
ondrag.local = 1;

function onidleout() {
    isDragging = false;
    isHovering = false;
}
onidleout.local = 1;

function onmousemove(x, y) {
    var width = mgraphics.size[0];
    var height = mgraphics.size[1];
    var left = width * 0.05;
    var right = width * 0.95;
    isHovering = y > height * 0.42 && y < height * 0.78 && x >= left && x <= right;
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.65);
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
