/*
 * SLIDER: Mythic Totem Ascender
 * Concept: Ancient glyph totems awaken segment by segment as value rises.
 * Usage: Assign to jsui, drag vertically, Shift for slow climb, double-click for ritual reset.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.2;
var eased = val;
var sway = 0;
var glyphs = createGlyphs(9);
var embers = createEmbers(80);
var hover = 0;

var animTask = new Task(animate, this);
animTask.interval = 30;
animTask.repeat();

function createGlyphs(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            jitter: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.8,
            phase: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function createEmbers(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            x: Math.random(),
            y: Math.random(),
            speed: 0.003 + Math.random() * 0.006,
            scale: 0.4 + Math.random() * 0.8,
            glow: Math.random() * Math.PI * 2
        });
    }
    return arr;
}

function animate() {
    sway += 0.02 + eased * 0.1;
    eased += (val - eased) * 0.13;
    hover += ((isHovering ? 1 : 0) - hover) * 0.1;
    for (var i = 0; i < glyphs.length; i++) {
        glyphs[i].phase += 0.03 + eased * 0.07;
    }
    for (var j = 0; j < embers.length; j++) {
        var e = embers[j];
        e.y -= e.speed;
        e.glow += 0.2;
        if (e.y < -0.05) {
            e.y = 1.05;
            e.x = Math.random();
            e.scale = 0.4 + Math.random() * 0.8;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var trackTop = height * 0.12;
    var trackBottom = height * 0.88;
    var sliderHeight = trackBottom - trackTop;
    var cx = width * 0.5;

    drawSanctum(width, height);
    drawEmbers(width, height);
    drawTotem(trackTop, sliderHeight, cx, width);
    drawGlyphs(trackTop, sliderHeight, cx, width);
    drawFill(trackTop, sliderHeight, cx);
    drawHandle(trackTop, sliderHeight, cx);
    drawReadout(width, height);
}

function drawSanctum(width, height) {
    for (var i = 0; i < 24; i++) {
        var t = i / 24;
        mgraphics.set_source_rgba(0.04 - t * 0.02, 0.02 + t * 0.04, 0.06 + t * 0.08, 0.9);
        mgraphics.rectangle(0, height * t, width, height / 24 + 1);
        mgraphics.fill();
    }
    for (var j = 0; j < 5; j++) {
        mgraphics.set_source_rgba(0.05, 0.12, 0.15, 0.3 + j * 0.1);
        mgraphics.set_line_width(2 + j);
        mgraphics.arc(width * 0.5, height, height * (0.4 + j * 0.2), Math.PI, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawEmbers(width, height) {
    for (var i = 0; i < embers.length; i++) {
        var e = embers[i];
        var x = width * (0.3 + e.x * 0.4);
        var y = height * e.y;
        var flicker = 0.3 + 0.6 * Math.abs(Math.sin(e.glow));
        mgraphics.set_source_rgba(0.9, 0.6 + 0.3 * flicker, 0.2, 0.15 + 0.3 * flicker);
        mgraphics.arc(x + Math.sin(sway + e.x * 6) * 14, y, 3 * e.scale, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawTotem(trackTop, sliderHeight, cx, width) {
    mgraphics.set_source_rgba(0.08, 0.05, 0.02, 0.95);
    mgraphics.rectangle(cx - 18, trackTop - 20, 36, sliderHeight + 40);
    mgraphics.fill();
    for (var i = 0; i < glyphs.length; i++) {
        var sectionHeight = (sliderHeight + 40) / glyphs.length;
        var top = trackTop - 20 + sectionHeight * i;
        mgraphics.set_source_rgba(0.2, 0.1, 0.05, 0.5);
        mgraphics.rectangle(cx - 22, top, 44, 6);
        mgraphics.fill();
        mgraphics.rectangle(cx - 22, top + sectionHeight - 6, 44, 6);
        mgraphics.fill();
        mgraphics.set_source_rgba(0.3, 0.18, 0.08, 0.4);
        mgraphics.rectangle(cx - 18, top + 8, 36, sectionHeight - 16);
        mgraphics.stroke();
    }
}

function drawGlyphs(trackTop, sliderHeight, cx, width) {
    var sections = glyphs.length;
    for (var i = 0; i < sections; i++) {
        var g = glyphs[i];
        var sectionHeight = sliderHeight / (sections - 1);
        var level = i / (sections - 1);
        var lit = eased >= level;
        var baseY = trackTop + sliderHeight - sectionHeight * i;
        var wobble = Math.sin(sway + i) * (lit ? 4 : 1);
        var glow = lit ? 0.6 + 0.4 * Math.sin(g.phase) : 0.2;
        var radius = 14 + wobble;
        mgraphics.set_line_width(3);
        mgraphics.set_source_rgba(0.6 + glow * 0.4, 0.8 + glow * 0.2, 0.4 + glow * 0.3, 0.5 + 0.4 * glow);
        mgraphics.arc(cx, baseY, radius, 0, Math.PI * 2);
        mgraphics.stroke();
        var spokes = 6;
        for (var s = 0; s < spokes; s++) {
            var ang = (Math.PI * 2 / spokes) * s + g.phase * (lit ? 2 : 0.6);
            var inner = radius * 0.4;
            var outer = radius * 0.95;
            mgraphics.set_source_rgba(0.8, 0.9, 0.5, lit ? 0.4 : 0.12);
            mgraphics.move_to(cx + Math.cos(ang) * inner, baseY + Math.sin(ang) * inner);
            mgraphics.line_to(cx + Math.cos(ang) * outer, baseY + Math.sin(ang) * outer);
            mgraphics.stroke();
        }
        mgraphics.set_source_rgba(0.9, 0.9, 0.6, lit ? 0.8 : 0.25);
        mgraphics.arc(cx, baseY, 4 + (lit ? 3 : 1), 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawFill(trackTop, sliderHeight, cx) {
    var fillHeight = sliderHeight * eased;
    mgraphics.set_source_rgba(0.18, 0.09, 0.02, 0.8);
    mgraphics.rectangle(cx - 12, trackTop + sliderHeight - fillHeight, 24, fillHeight);
    mgraphics.fill();
    for (var i = 0; i < 6; i++) {
        mgraphics.set_source_rgba(0.6, 0.5 + 0.08 * i, 0.2, 0.2 + 0.15 * eased);
        mgraphics.rectangle(cx - 14 + i, trackTop + sliderHeight - fillHeight - i * 6, 28 - i * 2, fillHeight + i * 12);
        mgraphics.stroke();
    }
}

function drawHandle(trackTop, sliderHeight, cx) {
    var y = trackTop + sliderHeight * (1 - eased);
    for (var i = 5; i >= 1; i--) {
        var alpha = 0.04 * i;
        mgraphics.set_source_rgba(0.8, 0.6, 0.2, alpha + hover * 0.1);
        mgraphics.arc(cx, y, 22 + i * 3, 0, Math.PI * 2);
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(0.12, 0.06, 0.02, 0.95);
    mgraphics.rectangle(cx - 18, y - 24, 36, 48);
    mgraphics.fill();
    for (var j = 0; j < 4; j++) {
        var ang = Math.PI / 2 * j + sway * (0.4 + eased * 0.6);
        var inner = 6;
        var outer = 16;
        mgraphics.set_source_rgba(0.9, 0.8, 0.4, 0.6 + 0.3 * hover);
        mgraphics.move_to(cx + Math.cos(ang) * inner, y + Math.sin(ang) * inner);
        mgraphics.line_to(cx + Math.cos(ang) * outer, y + Math.sin(ang) * outer);
        mgraphics.stroke();
    }
    mgraphics.set_source_rgba(1, 0.9, 0.6, 0.85);
    mgraphics.arc(cx, y, 5 + hover * 2, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "TOTEM LUX " + (val * 9).toFixed(2);
    mgraphics.select_font_face("Trajan", "normal", "bold");
    mgraphics.set_font_size(13);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.55);
    mgraphics.rectangle(x - 14, height * 0.1 - 13, tm[0] + 28, 28);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.8, 0.7, 0.4, 0.5 + 0.4 * hover);
    mgraphics.move_to(x - 1, height * 0.1 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.9, 0.85, 0.5, 1);
    mgraphics.move_to(x, height * 0.1 + 4);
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
    var trackTop = height * 0.12;
    var trackBottom = height * 0.88;
    if (x > width * 0.34 && x < width * 0.66 && y >= trackTop && y <= trackBottom) {
        isDragging = true;
        var sliderHeight = trackBottom - trackTop;
        msg_float(1 - (y - trackTop) / sliderHeight);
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
    var trackTop = height * 0.12;
    var trackBottom = height * 0.88;
    var sliderHeight = trackBottom - trackTop;
    var newVal;
    if (shift) {
        newVal = val - (y - last_y) / sliderHeight * 0.2;
    } else {
        newVal = 1 - (y - trackTop) / sliderHeight;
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
    var trackTop = height * 0.12;
    var trackBottom = height * 0.88;
    isHovering = x > width * 0.34 && x < width * 0.66 && y >= trackTop && y <= trackBottom;
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.2);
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
