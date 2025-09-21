/*
 * SLIDER: Aurora Bridge Conduit
 * Concept: Twin pylons throw an auroral arc that morphs with the slider value.
 * Usage: Load in jsui, drag across the bridge, double-click to recenter.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.5;
var eased = val;
var shimmer = 0;
var pulse = 0;
var auroraBands = createAuroraBands(7);
var beamGlints = createBeamGlints(36);
var glow = 0;

var animTask = new Task(animate, this);
animTask.interval = 33;
animTask.repeat();

function createAuroraBands(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            phase: Math.random() * Math.PI * 2,
            speed: 0.01 + Math.random() * 0.02,
            height: 0.12 + Math.random() * 0.18,
            hue: 0.25 + i * 0.08,
            weight: 0.6 + Math.random() * 0.6
        });
    }
    return arr;
}

function createBeamGlints(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            pos: Math.random(),
            speed: 0.004 + Math.random() * 0.006,
            height: 0.3 + Math.random() * 0.4,
            opacity: 0.2 + Math.random() * 0.4,
            skew: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function animate() {
    shimmer += 0.016;
    pulse += 0.04;
    eased += (val - eased) * 0.14;
    glow += ((isHovering ? 1 : 0) - glow) * 0.1;
    for (var i = 0; i < auroraBands.length; i++) {
        auroraBands[i].phase += auroraBands[i].speed * (0.8 + eased * 0.6);
    }
    for (var j = 0; j < beamGlints.length; j++) {
        var b = beamGlints[j];
        b.pos += b.speed * (0.6 + eased * 0.8);
        if (b.pos > 1.1) {
            b.pos = -0.1;
            b.height = 0.25 + Math.random() * 0.55;
            b.opacity = 0.2 + Math.random() * 0.5;
            b.skew = Math.random() * Math.PI * 2;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.12;
    var right = width * 0.88;
    var sliderWidth = right - left;
    var centerY = height * 0.58;

    drawSky(width, height);
    drawTerrain(width, height, centerY);
    drawPylons(left, right, height, centerY);
    drawTrack(left, sliderWidth, centerY, height);
    drawAurora(left, sliderWidth, centerY, height);
    drawFill(left, sliderWidth, centerY, height);
    drawGlints(left, sliderWidth, centerY, height);
    drawHandle(left, sliderWidth, centerY, height);
    drawReadout(width, height);
}

function drawSky(width, height) {
    for (var i = 0; i < 18; i++) {
        var t = i / 18;
        mgraphics.set_source_rgba(0.02 + 0.04 * t, 0.04 + 0.1 * t, 0.1 + 0.25 * t, 0.9);
        mgraphics.rectangle(0, height * (1 - t) * 0.6, width, height * 0.6 / 18);
        mgraphics.fill();
    }
    for (var j = 0; j < 90; j++) {
        var twinkle = 0.4 + 0.4 * Math.sin(shimmer * 4 + j);
        mgraphics.set_source_rgba(0.6, 0.9, 1, twinkle * 0.6);
        var sx = (j * 137.5 % 1) * width;
        var sy = (j * 73.4 % 1) * height * 0.55;
        mgraphics.arc(sx, sy, 1.1 + twinkle * 0.6, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawTerrain(width, height, centerY) {
    mgraphics.set_source_rgba(0.03, 0.07, 0.08, 1);
    mgraphics.rectangle(0, centerY + height * 0.12, width, height);
    mgraphics.fill();
    for (var i = 0; i < 4; i++) {
        var alpha = 0.08 + i * 0.05;
        mgraphics.set_source_rgba(0.06 + i * 0.02, 0.12 + i * 0.04, 0.14 + i * 0.05, alpha);
        mgraphics.rectangle(0, centerY + height * 0.1 + i * 16, width, height * 0.4);
        mgraphics.fill();
    }
}

function drawPylons(left, right, height, centerY) {
    var baseH = height * 0.22;
    drawPylon(left, centerY, baseH, -1);
    drawPylon(right, centerY, baseH, 1);
}

function drawPylon(x, centerY, baseH, dir) {
    var bodyW = 12;
    mgraphics.set_source_rgba(0.1, 0.2, 0.25, 0.95);
    mgraphics.rectangle(x - bodyW * 0.5, centerY, bodyW, baseH);
    mgraphics.fill();
    for (var i = 0; i < 5; i++) {
        var segment = baseH * (0.18 + i * 0.14);
        var skew = dir * (2 + i);
        mgraphics.set_source_rgba(0.2, 0.45, 0.55, 0.4 + i * 0.1);
        mgraphics.move_to(x - bodyW * 0.6, centerY + segment);
        mgraphics.line_to(x + bodyW * 0.6, centerY + segment + skew);
        mgraphics.stroke();
    }
    mgraphics.set_source_rgba(0.4, 0.7, 1, 0.8 + 0.2 * glow);
    mgraphics.arc(x, centerY - 18, 9 + 4 * glow, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawTrack(left, sliderWidth, centerY, height) {
    mgraphics.set_source_rgba(0.05, 0.1, 0.15, 0.92);
    mgraphics.rectangle(left, centerY - 12, sliderWidth, 24);
    mgraphics.fill();
    mgraphics.set_line_width(2);
    mgraphics.set_source_rgba(0.2, 0.5, 0.7, 0.6);
    mgraphics.rectangle(left, centerY - 12, sliderWidth, 24);
    mgraphics.stroke();
    for (var i = 0; i < 8; i++) {
        var seg = sliderWidth / 8;
        var alpha = 0.08 + 0.08 * Math.sin(pulse + i);
        mgraphics.set_source_rgba(0.1, 0.4, 0.6, alpha);
        mgraphics.rectangle(left + seg * i, centerY - 10, seg * 0.6, 20);
        mgraphics.fill();
    }
}

function drawAurora(left, sliderWidth, centerY, height) {
    for (var i = 0; i < auroraBands.length; i++) {
        var band = auroraBands[i];
        var phase = band.phase;
        var segments = 42;
        mgraphics.set_line_width(3 + band.weight * 3);
        var hue = band.hue + eased * 0.2;
        var r = 0.2 + Math.sin(hue) * 0.4;
        var g = 0.5 + Math.cos(hue * 1.1) * 0.4;
        var b = 0.7 + Math.sin(hue * 0.7) * 0.3;
        mgraphics.set_source_rgba(r, g, b, 0.25 + 0.35 * Math.sin(pulse + i * 0.6));
        mgraphics.move_to(left, centerY - 28);
        for (var s = 1; s <= segments; s++) {
            var t = s / segments;
            var x = left + sliderWidth * t;
            var crest = Math.sin(phase + t * Math.PI * 2 + eased * 3);
            var y = centerY - 60 - crest * band.height * height;
            if (t <= eased + 0.02) {
                y -= Math.sin(t * Math.PI) * 18 * glow;
            }
            mgraphics.line_to(x, y);
        }
        mgraphics.stroke();
    }
}

function drawFill(left, sliderWidth, centerY, height) {
    var fillWidth = sliderWidth * eased;
    for (var i = 0; i < 4; i++) {
        var alpha = 0.28 - i * 0.06;
        mgraphics.set_source_rgba(0.1 + i * 0.08, 0.7, 0.9, alpha);
        mgraphics.rectangle(left, centerY - 9 + i * 2, Math.max(0, fillWidth), 18 - i * 4);
        mgraphics.fill();
    }
    if (fillWidth > 6) {
        for (var j = 0; j < 6; j++) {
            var wave = Math.sin(pulse * 2 + j) * 0.3;
            mgraphics.set_source_rgba(0.6, 1, 0.9, 0.08 + 0.05 * glow);
            mgraphics.rectangle(left + fillWidth * 0.2 + j * 12, centerY - 20 - wave * 12, 8, 8 + wave * 14);
            mgraphics.fill();
        }
    }
}

function drawGlints(left, sliderWidth, centerY, height) {
    for (var i = 0; i < beamGlints.length; i++) {
        var b = beamGlints[i];
        var x = left + sliderWidth * b.pos;
        var y = centerY - 6 - Math.sin(b.skew + pulse) * 12;
        var h = height * 0.12 * b.height;
        mgraphics.set_source_rgba(0.4, 0.9, 1, b.opacity * (0.4 + glow * 0.6));
        mgraphics.rectangle(x - 2, y - h * 0.5, 4 + glow * 3, h);
        mgraphics.fill();
    }
}

function drawHandle(left, sliderWidth, centerY, height) {
    var handleX = left + sliderWidth * eased;
    var baseY = centerY - 30;
    var oscillate = Math.sin(pulse * 2) * 4;
    for (var i = 5; i >= 1; i--) {
        var alpha = 0.04 * i;
        mgraphics.set_source_rgba(0.3, 0.9, 1, alpha + glow * 0.08);
        mgraphics.arc(handleX, baseY, 18 + i * 4, 0, Math.PI * 2);
        mgraphics.fill();
    }
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.1, 0.6, 0.9, 0.9);
    mgraphics.move_to(handleX - 16, baseY + oscillate);
    mgraphics.line_to(handleX, baseY - 26 + oscillate);
    mgraphics.line_to(handleX + 16, baseY + oscillate);
    mgraphics.close_path();
    mgraphics.stroke_preserve();
    mgraphics.set_source_rgba(0.4, 0.95, 1, 0.75 + glow * 0.2);
    mgraphics.fill();
    mgraphics.set_source_rgba(1, 1, 1, 0.8);
    mgraphics.arc(handleX, baseY - 10 + oscillate, 4 + glow * 2, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "BRIDGE LOAD " + (val * 100).toFixed(1) + "%";
    mgraphics.select_font_face("Futura", "italic", "bold");
    mgraphics.set_font_size(13);
    var tm = mgraphics.text_measure(txt);
    mgraphics.set_source_rgba(0, 0, 0, 0.6);
    mgraphics.rectangle((width - tm[0]) * 0.5 - 8, height * 0.14 - 12, tm[0] + 16, 24);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.6, 0.95, 1, 0.5 + glow * 0.3);
    mgraphics.move_to((width - tm[0]) * 0.5 - 1, height * 0.14 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.3, 0.9, 1, 1);
    mgraphics.move_to((width - tm[0]) * 0.5, height * 0.14 + 4);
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
    var left = width * 0.12;
    var right = width * 0.88;
    var sliderWidth = right - left;
    if (y > height * 0.4 && y < height * 0.7 && x >= left && x <= right) {
        isDragging = true;
        msg_float((x - left) / sliderWidth);
    }
    last_x = x;
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift) {
    if (!isDragging) {
        return;
    }
    var width = mgraphics.size[0];
    var left = width * 0.12;
    var right = width * 0.88;
    var sliderWidth = right - left;
    var newVal = (x - left) / sliderWidth;
    if (shift) {
        newVal = val + (x - last_x) / width * 0.2;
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
    var left = width * 0.12;
    var right = width * 0.88;
    if (y > height * 0.4 && y < height * 0.7 && x >= left && x <= right) {
        isHovering = true;
    } else {
        isHovering = false;
    }
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.5);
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
