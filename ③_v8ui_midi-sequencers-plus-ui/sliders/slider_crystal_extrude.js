/*
 * SLIDER: Crystal Extrude Spire
 * Concept: A mineral column grows luminous shards that hinge with the value.
 * Usage: Load in jsui, drag vertically; Shift-drag for fine moves, double-click to reset.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.6;
var eased = val;
var facets = createFacets(28);
var halo = 0;
var twinkle = 0;

var animTask = new Task(animate, this);
animTask.interval = 30;
animTask.repeat();

function createFacets(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            offset: Math.random(),
            span: 0.1 + Math.random() * 0.2,
            skew: (Math.random() - 0.5) * 0.6,
            width: 0.08 + Math.random() * 0.25,
            speed: 0.002 + Math.random() * 0.008,
            tint: 0.45 + Math.random() * 0.3
        });
    }
    return arr;
}

function animate() {
    twinkle += 0.03;
    eased += (val - eased) * 0.12;
    halo += ((isHovering ? 1 : 0) - halo) * 0.12;
    for (var i = 0; i < facets.length; i++) {
        facets[i].offset += facets[i].speed;
        if (facets[i].offset > 1.4) {
            facets[i].offset = -0.2;
            facets[i].skew = (Math.random() - 0.5) * 0.8;
            facets[i].tint = 0.4 + Math.random() * 0.35;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var trackTop = height * 0.14;
    var trackBottom = height * 0.86;
    var sliderHeight = trackBottom - trackTop;
    var cx = width * 0.5;

    drawChamber(width, height);
    drawCore(trackTop, sliderHeight, cx, width);
    drawFacets(trackTop, sliderHeight, cx, width);
    drawFill(trackTop, sliderHeight, cx, width);
    drawHandle(trackTop, sliderHeight, cx, width);
    drawReadout(width, height);
}

function drawChamber(width, height) {
    for (var i = 0; i < 24; i++) {
        var t = i / 24;
        mgraphics.set_source_rgba(0.03 + t * 0.1, 0.05 + t * 0.08, 0.09 + t * 0.18, 0.9);
        mgraphics.rectangle(0, height * t, width, height / 24 + 1);
        mgraphics.fill();
    }
    for (var j = 0; j < 5; j++) {
        mgraphics.set_line_width(1 + j);
        mgraphics.set_source_rgba(0.1, 0.2, 0.3, 0.08 + j * 0.04);
        mgraphics.arc(width * 0.5, height, height * (0.3 + j * 0.22), Math.PI, Math.PI * 2);
        mgraphics.stroke();
    }
}

function drawCore(trackTop, sliderHeight, cx, width) {
    mgraphics.set_source_rgba(0.08, 0.14, 0.2, 0.92);
    mgraphics.rectangle(cx - 16, trackTop - 18, 32, sliderHeight + 36);
    mgraphics.fill();
    for (var i = 0; i < 6; i++) {
        var alpha = 0.12 + i * 0.08;
        mgraphics.set_source_rgba(0.18 + i * 0.08, 0.4 + i * 0.1, 0.6 + i * 0.1, alpha);
        mgraphics.rectangle(cx - 12 + i * 2, trackTop - 12 - i * 4, 24 - i * 4, sliderHeight + 24 + i * 8);
        mgraphics.stroke();
    }
}

function drawFacets(trackTop, sliderHeight, cx, width) {
    for (var i = 0; i < facets.length; i++) {
        var f = facets[i];
        var base = trackTop + sliderHeight * f.offset;
        var reach = eased * sliderHeight * (0.4 + f.span);
        var dir = i % 2 === 0 ? -1 : 1;
        var tipX = cx + dir * (26 + reach * 0.4) + Math.sin(twinkle * 2 + i) * 6;
        var tipY = base + Math.sin(twinkle * 3 + i) * 8;
        var baseY1 = base - 12 - f.width * 24;
        var baseY2 = base + 12 + f.width * 30;
        mgraphics.set_source_rgba(0.3 + 0.4 * eased, 0.7 + f.tint * 0.3, 1, 0.18 + 0.2 * halo);
        mgraphics.move_to(cx + dir * 20, baseY1);
        mgraphics.line_to(tipX, tipY);
        mgraphics.line_to(cx + dir * 20, baseY2);
        mgraphics.close_path();
        mgraphics.fill();
        mgraphics.set_line_width(1.5);
        mgraphics.set_source_rgba(0.6 + f.tint * 0.4, 0.9, 1, 0.35 + 0.25 * halo);
        mgraphics.move_to(cx + dir * 20, baseY1);
        mgraphics.line_to(tipX, tipY);
        mgraphics.line_to(cx + dir * 20, baseY2);
        mgraphics.stroke();
    }
}

function drawFill(trackTop, sliderHeight, cx, width) {
    var fillHeight = sliderHeight * eased;
    for (var i = 0; i < 5; i++) {
        var alpha = 0.25 - i * 0.05;
        mgraphics.set_source_rgba(0.2 + i * 0.12, 0.9, 1, alpha + halo * 0.08);
        mgraphics.rectangle(cx - 10 + i, trackTop + sliderHeight - fillHeight - 6 - i * 2, 20 - i * 2, fillHeight + 12 + i * 4);
        mgraphics.fill();
    }
    for (var j = 0; j < 50; j++) {
        var sparkle = Math.random();
        var y = trackTop + sliderHeight - sparkle * fillHeight;
        var x = cx - 8 + Math.random() * 16;
        mgraphics.set_source_rgba(0.7, 1, 0.9, 0.08 + sparkle * 0.12 + halo * 0.05);
        mgraphics.arc(x, y, 0.8 + sparkle * 2.8, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawHandle(trackTop, sliderHeight, cx, width) {
    var y = trackTop + sliderHeight * (1 - eased);
    var drift = Math.sin(twinkle * 4) * 3;
    for (var i = 4; i >= 0; i--) {
        var alpha = 0.05 * (i + 1);
        mgraphics.set_source_rgba(0.3, 0.8, 1, alpha + halo * 0.08);
        mgraphics.arc(cx, y, 22 + i * 4, 0, Math.PI * 2);
        mgraphics.fill();
    }
    mgraphics.set_source_rgba(0.16, 0.32, 0.45, 0.95);
    mgraphics.rectangle(cx - 18, y - 30, 36, 60);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.5 + 0.3 * halo, 0.9, 1, 0.9);
    mgraphics.move_to(cx, y - 26);
    mgraphics.line_to(cx + 16 + drift, y);
    mgraphics.line_to(cx, y + 26);
    mgraphics.line_to(cx - 16 - drift, y);
    mgraphics.close_path();
    mgraphics.stroke_preserve();
    mgraphics.set_source_rgba(0.4 + 0.4 * halo, 0.9, 1, 0.75 + 0.15 * halo);
    mgraphics.fill();
    mgraphics.set_source_rgba(1, 1, 1, 0.8);
    mgraphics.arc(cx, y, 5 + halo * 3, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "EXTRUDE " + (val * 100).toFixed(1) + " LVL";
    mgraphics.select_font_face("Gotham", "normal", "bold");
    mgraphics.set_font_size(12);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.55);
    mgraphics.rectangle(x - 10, height * 0.06 - 12, tm[0] + 20, 26);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.5, 0.95, 1, 0.5 + 0.4 * halo);
    mgraphics.move_to(x - 1, height * 0.06 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.2, 0.8, 1, 1);
    mgraphics.move_to(x, height * 0.06 + 4);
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
    var trackTop = height * 0.14;
    var trackBottom = height * 0.86;
    if (x > width * 0.32 && x < width * 0.68 && y >= trackTop && y <= trackBottom) {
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
    var trackTop = height * 0.14;
    var trackBottom = height * 0.86;
    var sliderHeight = trackBottom - trackTop;
    var newVal;
    if (shift) {
        newVal = val - (y - last_y) / sliderHeight * 0.3;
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
    var trackTop = height * 0.14;
    var trackBottom = height * 0.86;
    isHovering = x > width * 0.32 && x < width * 0.68 && y >= trackTop && y <= trackBottom;
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.6);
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
