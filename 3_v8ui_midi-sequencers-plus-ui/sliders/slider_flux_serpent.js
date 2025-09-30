/*
 * SLIDER: Flux Serpent Rail
 * Concept: A bioluminescent serpent coils around the value, breathing as it moves.
 * Usage: Drop into jsui, drag along the wave, Shift for micro glide, double-click to center.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.35;
var eased = val;
var wavePhase = 0;
var serpent = createSerpent(64);
var sparks = createSparks(40);
var hover = 0;

var animTask = new Task(animate, this);
animTask.interval = 28;
animTask.repeat();

function createSerpent(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            sinOffset: Math.random() * Math.PI * 2,
            thickness: 0.6 + Math.random() * 0.4,
            blink: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function createSparks(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            t: Math.random(),
            speed: 0.01 + Math.random() * 0.02,
            radius: 2 + Math.random() * 4,
            life: Math.random(),
            hue: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function animate() {
    wavePhase += 0.04 + eased * 0.2;
    eased += (val - eased) * 0.12;
    hover += ((isHovering ? 1 : 0) - hover) * 0.1;
    for (var i = 0; i < serpent.length; i++) {
        serpent[i].blink += 0.08 + eased * 0.12;
    }
    for (var j = 0; j < sparks.length; j++) {
        var sp = sparks[j];
        sp.t += sp.speed;
        sp.life += 0.04;
        if (sp.t > 1.1) {
            sp.t = -0.1;
            sp.radius = 2 + Math.random() * 6;
            sp.life = Math.random();
            sp.hue = Math.random() * Math.PI * 2;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.08;
    var right = width * 0.92;
    var sliderWidth = right - left;
    var centerY = height * 0.54;

    drawBackdrop(width, height);
    drawWave(left, sliderWidth, centerY, height);
    drawSparks(left, sliderWidth, centerY, height);
    drawFill(left, sliderWidth, centerY);
    drawSerpent(left, sliderWidth, centerY);
    drawHandle(left, sliderWidth, centerY);
    drawReadout(width, height);
}

function drawBackdrop(width, height) {
    mgraphics.set_source_rgba(0.02, 0.04, 0.05, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
    for (var i = 0; i < 12; i++) {
        var alpha = 0.08 + i * 0.04;
        mgraphics.set_source_rgba(0.05, 0.15 + i * 0.04, 0.2 + i * 0.05, alpha);
        mgraphics.move_to(0, height * (i / 12));
        mgraphics.line_to(width, height * ((i + 1) / 12));
        mgraphics.stroke();
    }
    for (var j = 0; j < 80; j++) {
        var tx = (j * 53.17 % 1) * width;
        var ty = (j * 17.93 % 1) * height;
        mgraphics.set_source_rgba(0.05, 0.1, 0.12, 0.4);
        mgraphics.arc(tx, ty, 26 + j % 5, 0, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawWave(left, sliderWidth, centerY, height) {
    var segments = 48;
    mgraphics.set_line_width(8);
    mgraphics.set_source_rgba(0.05, 0.15, 0.2, 0.7);
    mgraphics.move_to(left, centerY);
    for (var i = 1; i <= segments; i++) {
        var t = i / segments;
        var x = left + sliderWidth * t;
        var y = centerY + Math.sin(wavePhase * 0.4 + t * Math.PI * 3) * height * 0.09;
        mgraphics.line_to(x, y);
    }
    mgraphics.stroke();
    mgraphics.set_line_width(2);
    mgraphics.set_source_rgba(0.2, 0.4, 0.5, 0.6);
    mgraphics.move_to(left, centerY);
    for (var j = 1; j <= segments; j++) {
        var t2 = j / segments;
        var x2 = left + sliderWidth * t2;
        var y2 = centerY + Math.sin(wavePhase * 0.4 + t2 * Math.PI * 3) * height * 0.11;
        y2 += Math.sin(t2 * Math.PI * 6 + wavePhase) * 6 * hover;
        mgraphics.line_to(x2, y2);
    }
    mgraphics.stroke();
}

function drawSparks(left, sliderWidth, centerY, height) {
    for (var i = 0; i < sparks.length; i++) {
        var sp = sparks[i];
        var x = left + sliderWidth * sp.t;
        var y = centerY + Math.sin(wavePhase * 0.4 + sp.t * Math.PI * 3) * height * 0.12;
        var glow = 0.4 + Math.sin(sp.life + wavePhase) * 0.4;
        var hue = sp.hue;
        var r = 0.3 + Math.sin(hue) * 0.4;
        var g = 0.6 + Math.cos(hue * 1.3) * 0.3;
        var b = 0.9 + Math.sin(hue * 0.7) * 0.2;
        mgraphics.set_source_rgba(r, g, b, 0.18 + glow * 0.2 + hover * 0.2);
        mgraphics.arc(x, y, sp.radius * (1 + hover * 0.6), 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawFill(left, sliderWidth, centerY) {
    var segments = Math.max(6, Math.floor(serpent.length * eased));
    for (var i = 0; i < segments; i++) {
        var t = i / (serpent.length - 1);
        if (t > eased) {
            break;
        }
        var x = left + sliderWidth * t;
        var y = centerY + Math.sin(wavePhase * 0.4 + t * Math.PI * 3) * 18;
        var weight = 10 + Math.sin(t * Math.PI * 4 + wavePhase) * 4;
        mgraphics.set_source_rgba(0.1 + 0.4 * eased, 0.8, 0.9, 0.22 + 0.3 * eased);
        mgraphics.set_line_width(weight);
        mgraphics.move_to(x, y);
        mgraphics.line_to(x + sliderWidth / 64, y + Math.sin(wavePhase + i) * 6);
        mgraphics.stroke();
    }
}

function drawSerpent(left, sliderWidth, centerY) {
    var segments = serpent.length - 1;
    for (var i = 0; i < segments; i++) {
        var t = i / segments;
        var body = serpent[i];
        var next = serpent[i + 1];
        var x1 = left + sliderWidth * t;
        var x2 = left + sliderWidth * (t + 1 / segments);
        var y1 = centerY + Math.sin(wavePhase * 0.4 + t * Math.PI * 3) * 24;
        var y2 = centerY + Math.sin(wavePhase * 0.4 + (t + 1 / segments) * Math.PI * 3) * 24;
        var thickness = 12 + Math.sin(body.sinOffset + wavePhase + eased * 4) * 6 * body.thickness;
        thickness *= 0.3 + 0.7 * (1 - Math.abs(t - eased));
        var glow = 0.2 + 0.5 * Math.max(0, 1 - Math.abs(eased - t) * 6);
        mgraphics.set_line_width(Math.max(2, thickness));
        mgraphics.set_source_rgba(0.1 + glow * 0.5, 0.6 + glow * 0.4, 0.9, 0.4 + glow * 0.4);
        mgraphics.move_to(x1, y1);
        mgraphics.line_to(x2, y2);
        mgraphics.stroke();
        mgraphics.set_source_rgba(0.8, 1, 1, 0.1 + glow * 0.2);
        mgraphics.arc(x2, y2, 4 + glow * 6, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawHandle(left, sliderWidth, centerY) {
    var t = eased;
    var x = left + sliderWidth * t;
    var y = centerY + Math.sin(wavePhase * 0.4 + t * Math.PI * 3) * 24;
    for (var i = 5; i >= 1; i--) {
        var alpha = 0.05 * i;
        mgraphics.set_source_rgba(0.3, 0.9, 1, alpha + hover * 0.08);
        mgraphics.arc(x, y, 20 + i * 3, 0, Math.PI * 2);
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(0.05, 0.2, 0.3, 0.9);
    mgraphics.arc(x, y, 16, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.2, 0.7, 0.9, 1);
    mgraphics.move_to(x - 14, y);
    mgraphics.line_to(x, y - 12 - 6 * hover);
    mgraphics.line_to(x + 14, y);
    mgraphics.line_to(x, y + 16);
    mgraphics.close_path();
    mgraphics.stroke_preserve();
    mgraphics.set_source_rgba(0.5 + 0.4 * hover, 1, 1, 0.75 + 0.2 * hover);
    mgraphics.fill();
    var eyeOffset = 6;
    var blink = Math.max(0.1, Math.abs(Math.sin(wavePhase * 1.2)));
    mgraphics.set_source_rgba(1, 1, 1, 0.8);
    mgraphics.arc(x - eyeOffset, y - 4, 3 * blink, 0, Math.PI * 2);
    mgraphics.arc(x + eyeOffset, y - 4, 3 * blink, 0, Math.PI * 2);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.1, 0.3, 0.4, 1);
    mgraphics.arc(x - eyeOffset, y - 4, 1.5, 0, Math.PI * 2);
    mgraphics.arc(x + eyeOffset, y - 4, 1.5, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "SERPENT FLUX " + (val * 512).toFixed(0);
    mgraphics.set_font_size(12);
    mgraphics.select_font_face("Monaco", "normal", "bold");
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.5);
    mgraphics.rectangle(x - 12, height * 0.18 - 12, tm[0] + 24, 24);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.6, 1, 0.9, 0.5 + 0.4 * hover);
    mgraphics.move_to(x - 1, height * 0.18 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.3, 0.9, 1, 1);
    mgraphics.move_to(x, height * 0.18 + 4);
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
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.08;
    var right = width * 0.92;
    if (x >= left && x <= right && y > height * 0.3 && y < height * 0.75) {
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
    var left = width * 0.08;
    var right = width * 0.92;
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
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.08;
    var right = width * 0.92;
    isHovering = x >= left && x <= right && y > height * 0.3 && y < height * 0.75;
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.35);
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
