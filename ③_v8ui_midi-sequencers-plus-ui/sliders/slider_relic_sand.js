/*
 * SLIDER: Relic Sand Chronometer
 * Concept: An hourglass relic reroutes shimmering grains to mark the slider value.
 * Usage: Load into jsui, drag vertically, Shift for granular trim, double-click for mid balance.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.5;
var eased = val;
var sway = 0;
var grains = createGrains(160);
var glyphPulse = 0;
var hover = 0;

var animTask = new Task(animate, this);
animTask.interval = 28;
animTask.repeat();

function createGrains(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            phase: Math.random(),
            radius: 0.3 + Math.random() * 0.7,
            offset: Math.random() * Math.PI * 2,
            ring: Math.random() < 0.4 ? "upper" : "lower"
        });
    }
    return arr;
}

function animate() {
    sway += 0.05;
    eased += (val - eased) * 0.13;
    glyphPulse += 0.04 + eased * 0.07;
    hover += ((isHovering ? 1 : 0) - hover) * 0.1;
    for (var i = 0; i < grains.length; i++) {
        var g = grains[i];
        g.phase += 0.04 + eased * 0.07;
        if (g.phase > 1) {
            g.phase -= 1;
            g.radius = 0.3 + Math.random() * 0.7;
            g.ring = Math.random() < eased ? "lower" : "upper";
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var cx = width * 0.5;
    var top = height * 0.1;
    var bottom = height * 0.9;

    drawChamber(width, height);
    drawHourglass(cx, top, bottom);
    drawSand(cx, top, bottom);
    drawHandle(cx, top, bottom);
    drawReadout(width, height);
}

function drawChamber(width, height) {
    for (var i = 0; i < 20; i++) {
        var t = i / 20;
        mgraphics.set_source_rgba(0.02 + t * 0.03, 0.03 + t * 0.04, 0.05 + t * 0.06, 0.95);
        mgraphics.rectangle(0, height * t, width, height / 20 + 1);
        mgraphics.fill();
    }
    for (var j = 0; j < 80; j++) {
        var tx = (j * 47.8 % 1) * width;
        var ty = (j * 31.4 % 1) * height;
        mgraphics.set_source_rgba(0.06, 0.09, 0.1, 0.25);
        mgraphics.arc(tx, ty, 18 + (j % 7), 0, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawHourglass(cx, top, bottom) {
    var mid = (top + bottom) * 0.5;
    var width = mgraphics.size[0];
    mgraphics.set_source_rgba(0.15, 0.08, 0.02, 0.95);
    mgraphics.set_line_width(6);
    mgraphics.move_to(cx - 40, top);
    mgraphics.line_to(cx + 40, top);
    mgraphics.line_to(cx + 24, mid);
    mgraphics.line_to(cx + 40, bottom);
    mgraphics.line_to(cx - 40, bottom);
    mgraphics.line_to(cx - 24, mid);
    mgraphics.close_path();
    mgraphics.stroke();
    mgraphics.set_source_rgba(0.1, 0.05, 0.02, 0.8);
    mgraphics.move_to(cx - 24, top);
    mgraphics.line_to(cx + 24, top);
    mgraphics.line_to(cx + 8, mid);
    mgraphics.line_to(cx + 24, bottom);
    mgraphics.line_to(cx - 24, bottom);
    mgraphics.line_to(cx - 8, mid);
    mgraphics.close_path();
    mgraphics.fill();

    mgraphics.set_source_rgba(0.3, 0.2, 0.08, 0.4);
    mgraphics.set_line_width(1.8);
    for (var i = 0; i < 6; i++) {
        var t = i / 5;
        var y = top + (bottom - top) * t;
        var span = 26 - Math.abs(t - 0.5) * 28;
        mgraphics.move_to(cx - span, y);
        mgraphics.line_to(cx + span, y);
        mgraphics.stroke();
    }
}

function drawSand(cx, top, bottom) {
    var mid = (top + bottom) * 0.5;
    var upperLevel = top + (mid - top) * (1 - eased);
    var lowerLevel = mid + (bottom - mid) * eased;

    mgraphics.set_source_rgba(0.9, 0.8, 0.5, 0.4 + hover * 0.1);
    mgraphics.move_to(cx - 18, upperLevel);
    mgraphics.line_to(cx + 18, upperLevel);
    mgraphics.line_to(cx + 6, mid);
    mgraphics.line_to(cx - 6, mid);
    mgraphics.close_path();
    mgraphics.fill();

    mgraphics.set_source_rgba(0.9, 0.8, 0.5, 0.5 + hover * 0.15);
    mgraphics.move_to(cx - 6, mid);
    mgraphics.line_to(cx + 6, mid);
    mgraphics.line_to(cx + 22, lowerLevel);
    mgraphics.line_to(cx - 22, lowerLevel);
    mgraphics.close_path();
    mgraphics.fill();

    mgraphics.set_source_rgba(0.9, 0.7, 0.4, 0.25);
    for (var i = 0; i < 16; i++) {
        var t = i / 15;
        var y = lowerLevel + (bottom - lowerLevel) * Math.pow(t, 1.6);
        var span = 18 + t * 32;
        mgraphics.move_to(cx - span, y);
        mgraphics.line_to(cx + span, y);
        mgraphics.stroke();
    }

    for (var j = 0; j < grains.length; j++) {
        var g = grains[j];
        var phase = g.phase;
        var jitter = Math.sin(g.offset + glyphPulse) * 4;
        var radius = g.radius;
        var x;
        var y;
        if (g.ring === "upper") {
            var path = Math.pow(phase, 0.6);
            x = cx + Math.sin(g.offset + sway) * (14 + radius * 6);
            y = upperLevel + (mid - upperLevel) * path;
        } else {
            var fall = Math.pow(phase, 1.2);
            x = cx + Math.sin(g.offset + sway) * (12 + radius * 12 * fall);
            y = mid + (lowerLevel - mid) * fall;
        }
        var brightness = 0.5 + 0.5 * Math.sin(g.offset + glyphPulse * 2);
        mgraphics.set_source_rgba(0.9, 0.83, 0.55, 0.08 + brightness * 0.18 + hover * 0.05);
        mgraphics.arc(x + jitter * 0.2, y, 1.2 + radius, 0, Math.PI * 2);
        mgraphics.fill();
    }

    mgraphics.set_source_rgba(0.95, 0.85, 0.6, 0.7);
    mgraphics.rectangle(cx - 2, mid - 6, 4, 12);
    mgraphics.fill();
}

function drawHandle(cx, top, bottom) {
    var mid = (top + bottom) * 0.5;
    var y = top + (bottom - top) * (1 - eased);
    for (var i = 5; i >= 1; i--) {
        var alpha = 0.05 * i;
        mgraphics.set_source_rgba(0.95, 0.82, 0.5, alpha + hover * 0.1);
        mgraphics.arc(cx, y, 22 + i * 3, 0, Math.PI * 2);
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(0.12, 0.07, 0.02, 0.95);
    mgraphics.rectangle(cx - 20, mid - 28, 40, 56);
    mgraphics.fill();
    var glyphCount = 4;
    for (var g = 0; g < glyphCount; g++) {
        var ang = glyphPulse * 0.6 + g * Math.PI / 2;
        var len = 18 + Math.sin(glyphPulse + g) * 6;
        mgraphics.set_source_rgba(0.9, 0.8, 0.5, 0.4 + 0.3 * hover);
        mgraphics.move_to(cx, y);
        mgraphics.line_to(cx + Math.cos(ang) * len, y + Math.sin(ang) * len);
        mgraphics.stroke();
    }
    mgraphics.set_source_rgba(1, 0.9, 0.6, 0.9);
    mgraphics.arc(cx, y, 5 + hover * 2, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "SAND FRACTION " + (val * 100).toFixed(1) + "%";
    mgraphics.select_font_face("Copperplate", "normal", "bold");
    mgraphics.set_font_size(12);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.5);
    mgraphics.rectangle(x - 12, height * 0.12 - 12, tm[0] + 24, 25);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.95, 0.85, 0.6, 0.5 + 0.4 * hover);
    mgraphics.move_to(x - 1, height * 0.12 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.8, 0.7, 0.4, 1);
    mgraphics.move_to(x, height * 0.12 + 4);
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
var last_y = 0;

function onclick(x, y) {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var top = height * 0.1;
    var bottom = height * 0.9;
    if (x > width * 0.36 && x < width * 0.64 && y >= top && y <= bottom) {
        isDragging = true;
        var sliderHeight = bottom - top;
        msg_float(1 - (y - top) / sliderHeight);
    }
    last_y = y;
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift) {
    if (!isDragging) {
        return;
    }
    var size = mgraphics.size;
    var height = size[1];
    var top = height * 0.1;
    var bottom = height * 0.9;
    var sliderHeight = bottom - top;
    var newVal;
    if (shift) {
        newVal = val - (y - last_y) / sliderHeight * 0.25;
    } else {
        newVal = 1 - (y - top) / sliderHeight;
    }
    msg_float(newVal);
    last_y = y;
}
ondrag.local = 1;

function onidleout() {
    isDragging = false;
    isHovering = false;
}
onidleout.local = 1;

function onmousemove(x, y) {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var top = height * 0.1;
    var bottom = height * 0.9;
    isHovering = x > width * 0.36 && x < width * 0.64 && y >= top && y <= bottom;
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
