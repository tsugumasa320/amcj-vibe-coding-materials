/*
 * SLIDER: Circuit Rift Cascade
 * Concept: A fractured PCB spine tears open a data rift that widens with value.
 * Usage: Load in jsui, drag along the conduit, Shift for micro-steps, double-click to reseed glitch.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.4;
var eased = val;
var glitch = createGlitchBands(18);
var pulses = createPulses(60);
var sparks = createSparks(90);
var rift = 0;
var shake = 0;

var animTask = new Task(animate, this);
animTask.interval = 26;
animTask.repeat();

function createGlitchBands(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            y: Math.random(),
            height: 0.04 + Math.random() * 0.08,
            phase: Math.random() * Math.PI * 2,
            speed: 0.02 + Math.random() * 0.05,
            jitter: (Math.random() - 0.5) * 0.5
        });
    }
    return arr;
}

function createPulses(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            t: Math.random(),
            speed: 0.006 + Math.random() * 0.01,
            amp: 0.3 + Math.random() * 0.7,
            width: 0.02 + Math.random() * 0.05
        });
    }
    return arr;
}

function createSparks(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            x: Math.random(),
            y: Math.random(),
            speed: 0.004 + Math.random() * 0.008,
            spread: 0.05 + Math.random() * 0.15,
            flux: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function animate() {
    eased += (val - eased) * 0.18;
    rift += ((isHovering ? 1 : 0) - rift) * 0.15;
    shake += (Math.random() - 0.5) * 0.04 * (0.4 + rift * 0.6);
    for (var i = 0; i < glitch.length; i++) {
        glitch[i].phase += glitch[i].speed * (0.8 + eased * 0.6);
    }
    for (var j = 0; j < pulses.length; j++) {
        pulses[j].t += pulses[j].speed * (0.4 + eased * 0.9);
        if (pulses[j].t > 1.2) {
            pulses[j].t = -0.2;
            pulses[j].amp = 0.3 + Math.random() * 0.7;
            pulses[j].width = 0.02 + Math.random() * 0.05;
        }
    }
    for (var s = 0; s < sparks.length; s++) {
        var sp = sparks[s];
        sp.y += sp.speed;
        sp.flux += 0.2 + eased * 0.4;
        if (sp.y > 1.1) {
            sp.y = -0.1;
            sp.x = Math.random();
            sp.spread = 0.05 + Math.random() * 0.2;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.09;
    var right = width * 0.91;
    var sliderWidth = right - left;
    var centerY = height * 0.5;

    drawPanel(width, height);
    drawGrid(width, height);
    drawGlitchBands(width, height);
    drawTrack(left, sliderWidth, centerY, height);
    drawRift(left, sliderWidth, centerY, height);
    drawPulses(left, sliderWidth, centerY, height);
    drawHandle(left, sliderWidth, centerY, height);
    drawReadout(width, height);
}

function drawPanel(width, height) {
    mgraphics.set_source_rgba(0.01, 0.03, 0.05, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
    for (var i = 0; i < 12; i++) {
        var alpha = 0.06 + i * 0.03;
        mgraphics.set_source_rgba(0.05, 0.12 + i * 0.03, 0.18 + i * 0.02, alpha);
        mgraphics.rectangle(0, height * (i / 12), width, 3);
        mgraphics.fill();
    }
}

function drawGrid(width, height) {
    var spacing = 18;
    mgraphics.set_line_width(1);
    for (var x = 0; x <= width; x += spacing) {
        mgraphics.set_source_rgba(0.05, 0.18, 0.28, 0.2);
        mgraphics.move_to(x + shake, 0);
        mgraphics.line_to(x - shake, height);
        mgraphics.stroke();
    }
    for (var y = 0; y <= height; y += spacing) {
        mgraphics.set_source_rgba(0.05, 0.18, 0.28, 0.15);
        mgraphics.move_to(0, y + shake * 2);
        mgraphics.line_to(width, y - shake * 2);
        mgraphics.stroke();
    }
}

function drawGlitchBands(width, height) {
    for (var i = 0; i < glitch.length; i++) {
        var g = glitch[i];
        var y = height * g.y;
        var h = height * g.height;
        var distort = Math.sin(g.phase) * 12;
        mgraphics.set_source_rgba(0.12 + 0.28 * eased, 0.6, 1, 0.05 + 0.12 * Math.abs(distort) / 12);
        mgraphics.rectangle(0, y + distort * 0.2, width, h);
        mgraphics.fill();
        mgraphics.set_line_width(2);
        mgraphics.set_source_rgba(0.3, 0.7, 1, 0.2);
        mgraphics.move_to(0, y + h * 0.1 + distort);
        mgraphics.line_to(width, y + h * 0.9 - distort);
        mgraphics.stroke();
    }
}

function drawTrack(left, sliderWidth, centerY, height) {
    mgraphics.set_source_rgba(0.05, 0.1, 0.14, 0.9);
    mgraphics.rectangle(left, centerY - 18, sliderWidth, 36);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.1, 0.25, 0.4, 0.8);
    mgraphics.set_line_width(3);
    mgraphics.rectangle(left, centerY - 18, sliderWidth, 36);
    mgraphics.stroke();
    for (var i = 0; i < sparks.length; i++) {
        var sp = sparks[i];
        var px = left + sliderWidth * sp.x;
        var py = centerY - 18 + 36 * sp.y;
        var glimmer = 0.2 + 0.4 * Math.sin(sp.flux);
        mgraphics.set_source_rgba(0.3, 0.9, 1, glimmer);
        mgraphics.rectangle(px - 1, py - 6, 2 + sp.spread * (0.5 + rift), 12);
        mgraphics.fill();
    }
}

function drawRift(left, sliderWidth, centerY, height) {
    var span = sliderWidth * eased;
    for (var i = 0; i < 5; i++) {
        var alpha = 0.2 - i * 0.03;
        mgraphics.set_source_rgba(0.5 + i * 0.1, 1, 0.9, alpha + rift * 0.1);
        mgraphics.rectangle(left + shake * i, centerY - 12 + i * 2, span, 24 - i * 4);
        mgraphics.fill();
    }
    for (var j = 0; j < pulses.length; j++) {
        var p = pulses[j];
        if (p.t > eased) {
            continue;
        }
        var px = left + sliderWidth * p.t;
        var wave = Math.sin(p.t * 20 + p.amp * 6 + rift * 4);
        mgraphics.set_source_rgba(0.2, 1, 0.9, 0.15 + 0.15 * p.amp);
        mgraphics.rectangle(px - sliderWidth * p.width * 0.5, centerY - 20 - wave * 12, sliderWidth * p.width, 40 + wave * 16);
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(0.8, 1, 1, 0.1 + 0.2 * rift);
    mgraphics.rectangle(left + span - 4, centerY - 22, 8, 44);
    mgraphics.fill();
}

function drawPulses(left, sliderWidth, centerY, height) {
    var crest = Math.max(0.02, eased - 0.02);
    for (var i = 0; i < 14; i++) {
        var t = Math.random() * crest;
        var px = left + sliderWidth * t;
        mgraphics.set_source_rgba(0.3, 0.8, 1, 0.1 + 0.2 * Math.sin(pulses[i % pulses.length].amp + t * 20));
        mgraphics.arc(px, centerY + Math.sin(t * 40 + glitch[i % glitch.length].phase) * 14, 6 + Math.random() * 8, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawHandle(left, sliderWidth, centerY, height) {
    var x = left + sliderWidth * eased;
    for (var i = 6; i >= 1; i--) {
        var alpha = 0.04 * i;
        mgraphics.set_source_rgba(0.4, 1, 1, alpha + rift * 0.08);
        mgraphics.rectangle(x - 20 - i, centerY - 28 - i, 40 + i * 2, 56 + i * 2);
        mgraphics.stroke();
    }
    mgraphics.set_source_rgba(0.06, 0.16, 0.24, 0.95);
    mgraphics.rectangle(x - 18, centerY - 24, 36, 48);
    mgraphics.fill();
    var teeth = 5;
    for (var t = 0; t < teeth; t++) {
        var ty = centerY - 18 + t * 12;
        mgraphics.set_source_rgba(0.2, 0.6, 0.9, 0.6 + 0.2 * rift);
        mgraphics.move_to(x - 18, ty);
        mgraphics.line_to(x, ty + 6);
        mgraphics.line_to(x + 18, ty);
        mgraphics.stroke();
    }
    mgraphics.set_source_rgba(0.8, 1, 1, 0.85);
    mgraphics.rectangle(x - 6, centerY - 6, 12, 12);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "RIFT OPEN " + (val * 1024).toFixed(0);
    mgraphics.select_font_face("OCR A", "normal", "bold");
    mgraphics.set_font_size(12);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.5);
    mgraphics.rectangle(x - 14, height * 0.18 - 12, tm[0] + 28, 26);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.5, 1, 0.9, 0.5 + 0.4 * rift);
    mgraphics.move_to(x - 1, height * 0.18 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.2, 0.9, 1, 1);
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
    var width = mgraphics.size[0];
    var height = mgraphics.size[1];
    var left = width * 0.09;
    var right = width * 0.91;
    if (y > height * 0.36 && y < height * 0.64 && x >= left && x <= right) {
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
    var left = width * 0.09;
    var right = width * 0.91;
    var newVal = (x - left) / (right - left);
    if (shift) {
        newVal = val + (x - last_x) / width * 0.3;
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
    var left = width * 0.09;
    var right = width * 0.91;
    isHovering = y > height * 0.36 && y < height * 0.64 && x >= left && x <= right;
}
onmousemove.local = 1;

function ondblclick() {
    for (var i = 0; i < glitch.length; i++) {
        glitch[i].phase = Math.random() * Math.PI * 2;
        glitch[i].speed = 0.02 + Math.random() * 0.05;
    }
    msg_float(0.4);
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
