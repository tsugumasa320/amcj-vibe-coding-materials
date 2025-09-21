/*
 * SLIDER: Bloom Pulse Garden
 * Concept: Biomorphic petals unfurl and circulate pollen ribbons as value climbs.
 * Usage: Load with jsui, drag along the bloom tray, Shift for subtle moves, double-click to rest.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.3;
var eased = val;
var sway = 0;
var petals = createPetals(12);
var pollen = createPollen(70);
var vines = createVines(40);
var hover = 0;

var animTask = new Task(animate, this);
animTask.interval = 28;
animTask.repeat();

function createPetals(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            angle: (Math.PI * 2 / count) * i,
            phase: Math.random() * Math.PI * 2,
            size: 0.7 + Math.random() * 0.4
        });
    }
    return arr;
}

function createPollen(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            t: Math.random(),
            speed: 0.005 + Math.random() * 0.01,
            radius: 0.2 + Math.random() * 0.5,
            drift: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function createVines(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            offset: Math.random(),
            amplitude: 0.2 + Math.random() * 0.6,
            width: 0.02 + Math.random() * 0.05,
            hue: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function animate() {
    sway += 0.03 + eased * 0.1;
    eased += (val - eased) * 0.14;
    hover += ((isHovering ? 1 : 0) - hover) * 0.1;
    for (var i = 0; i < petals.length; i++) {
        petals[i].phase += 0.04 + eased * 0.05;
    }
    for (var j = 0; j < pollen.length; j++) {
        var p = pollen[j];
        p.t += p.speed * (0.6 + eased * 0.7);
        if (p.t > 1.1) {
            p.t = -0.1;
            p.radius = 0.2 + Math.random() * 0.6;
        }
        p.drift += 0.05 + eased * 0.08;
    }
    for (var k = 0; k < vines.length; k++) {
        vines[k].offset += 0.01 + eased * 0.05;
        if (vines[k].offset > 1) {
            vines[k].offset -= 1;
            vines[k].amplitude = 0.2 + Math.random() * 0.6;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.1;
    var right = width * 0.9;
    var sliderWidth = right - left;
    var centerY = height * 0.58;

    drawGarden(width, height);
    drawVines(left, sliderWidth, centerY, height);
    drawTrack(left, sliderWidth, centerY);
    drawFill(left, sliderWidth, centerY);
    drawPollen(left, sliderWidth, centerY, height);
    drawHandle(left, sliderWidth, centerY);
    drawReadout(width, height);
}

function drawGarden(width, height) {
    for (var i = 0; i < 24; i++) {
        var t = i / 24;
        mgraphics.set_source_rgba(0.01 + t * 0.04, 0.05 + t * 0.18, 0.07 + t * 0.23, 1);
        mgraphics.rectangle(0, height * t, width, height / 24 + 2);
        mgraphics.fill();
    }
    for (var j = 0; j < 90; j++) {
        var x = (j * 53.7 % 1) * width;
        var y = (j * 91.1 % 1) * height;
        mgraphics.set_source_rgba(0.07, 0.12, 0.09, 0.4);
        mgraphics.arc(x, y, 20 + j % 8, 0, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawVines(left, sliderWidth, centerY, height) {
    for (var i = 0; i < vines.length; i++) {
        var v = vines[i];
        var x = left + sliderWidth * v.offset;
        var wave = Math.sin(sway * 0.7 + v.offset * Math.PI * 4) * height * 0.12 * v.amplitude;
        mgraphics.set_source_rgba(0.1 + Math.sin(v.hue) * 0.3, 0.6 + Math.cos(v.hue) * 0.2, 0.4 + Math.sin(v.hue * 0.7) * 0.2, 0.12 + eased * 0.1);
        mgraphics.set_line_width(2 + v.width * 20);
        mgraphics.move_to(x, centerY + wave);
        mgraphics.curve_to(x + 40, centerY - wave * 0.6, x - 30, centerY + wave * 0.3, x + 10, centerY - wave * 0.8);
        mgraphics.stroke();
    }
}

function drawTrack(left, sliderWidth, centerY) {
    mgraphics.set_source_rgba(0.05, 0.12, 0.08, 0.9);
    mgraphics.rectangle(left, centerY - 16, sliderWidth, 32);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.14, 0.35, 0.2, 0.8);
    mgraphics.set_line_width(2);
    mgraphics.rectangle(left, centerY - 16, sliderWidth, 32);
    mgraphics.stroke();
    for (var i = 0; i < 12; i++) {
        mgraphics.set_source_rgba(0.2, 0.4, 0.25, 0.12);
        mgraphics.rectangle(left + sliderWidth * (i / 12), centerY - 16, sliderWidth / 18, 32);
        mgraphics.fill();
    }
}

function drawFill(left, sliderWidth, centerY) {
    var fillWidth = sliderWidth * eased;
    for (var i = 0; i < 3; i++) {
        mgraphics.set_source_rgba(0.3 + i * 0.2, 0.95, 0.7 + i * 0.1, 0.25 - i * 0.07 + hover * 0.08);
        mgraphics.rectangle(left, centerY - 12 + i * 3, fillWidth, 24 - i * 6);
        mgraphics.fill();
    }
    for (var j = 0; j < 40; j++) {
        if (j / 40 > eased) break;
        var t = j / 40;
        var x = left + sliderWidth * t;
        var y = centerY + Math.sin(t * Math.PI * 6 + sway) * 18;
        mgraphics.set_source_rgba(0.6, 1, 0.8, 0.12 + hover * 0.08);
        mgraphics.arc(x, y, 4 + Math.sin(t * 20 + sway) * 2, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawPollen(left, sliderWidth, centerY, height) {
    var radius = Math.min(sliderWidth, height) * 0.45;
    for (var i = 0; i < pollen.length; i++) {
        var p = pollen[i];
        var ang = p.t * Math.PI * 2 + sway * 0.6;
        var dist = radius * p.radius * (0.6 + eased * 0.5);
        var x = left + sliderWidth * 0.5 + Math.cos(ang) * dist;
        var y = centerY - 40 + Math.sin(ang) * dist * 0.8;
        mgraphics.set_source_rgba(0.9, 0.85 + eased * 0.1, 0.4 + eased * 0.3, 0.08 + 0.12 * Math.sin(p.drift));
        mgraphics.arc(x, y, 2 + Math.sin(p.drift) * 2, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawHandle(left, sliderWidth, centerY) {
    var x = left + sliderWidth * eased;
    var y = centerY - 34;
    for (var i = 6; i >= 1; i--) {
        var alpha = 0.04 * i;
        mgraphics.set_source_rgba(0.6, 1, 0.8, alpha + hover * 0.1);
        mgraphics.arc(x, y, 22 + i * 3, 0, Math.PI * 2);
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(0.1, 0.25, 0.18, 0.95);
    mgraphics.rectangle(x - 18, centerY - 22, 36, 44);
    mgraphics.fill();
    for (var p = 0; p < petals.length; p++) {
        var petal = petals[p];
        var ang = petal.angle + sway * 0.5;
        var spread = eased * Math.PI * 0.6 + Math.sin(petal.phase) * 0.1;
        var tipX = x + Math.cos(ang) * (26 + spread * 40 * petal.size);
        var tipY = y + Math.sin(ang) * (24 + spread * 32 * petal.size);
        mgraphics.set_source_rgba(0.8 + 0.1 * Math.cos(petal.phase), 0.4 + eased * 0.4, 0.7 + 0.2 * Math.sin(petal.phase), 0.26 + hover * 0.1);
        mgraphics.move_to(x, y);
        mgraphics.curve_to(x + Math.cos(ang - 0.4) * 30, y + Math.sin(ang - 0.4) * 30, tipX, tipY, x + Math.cos(ang + 0.4) * 30, y + Math.sin(ang + 0.4) * 30);
        mgraphics.close_path();
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(1, 0.95, 0.6, 0.85);
    mgraphics.arc(x, y, 6 + hover * 2, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "BLOOM INDEX " + (val * 100).toFixed(1);
    mgraphics.select_font_face("Didot", "normal", "bold");
    mgraphics.set_font_size(12);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.5);
    mgraphics.rectangle(x - 12, height * 0.16 - 12, tm[0] + 24, 25);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.7, 1, 0.8, 0.5 + hover * 0.3);
    mgraphics.move_to(x - 1, height * 0.16 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.4, 0.9, 0.7, 1);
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
    var left = width * 0.1;
    var right = width * 0.9;
    if (y > height * 0.36 && y < height * 0.72 && x >= left && x <= right) {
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
    var left = width * 0.1;
    var right = width * 0.9;
    var newVal = (x - left) / (right - left);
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
    var left = width * 0.1;
    var right = width * 0.9;
    isHovering = y > height * 0.36 && y < height * 0.72 && x >= left && x <= right;
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.3);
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
