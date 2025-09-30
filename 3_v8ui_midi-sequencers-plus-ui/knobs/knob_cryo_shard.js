/*
 * KNOB: Cryo Shard Prism
 * Color & Material: Arctic glass with teal aurora reflections, translucent ice shards set over deep midnight gradients and frosted bloom.
 * Interaction & Motion: Value drags sculpt refracted facets while idle oscillations shimmer crystalline caustics and drifting snow motes.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var KNOB_INDEX = 1;
var value = 0.25;
var easedValue = value;
var shimmerPhase = 0;
var driftPhase = 0;
var fractureSeed = 0;
var last_x = 0;
var last_y = 0;
var isDragging = false;
var shimmerTask = new Task(tick, this);
shimmerTask.interval = 33;
shimmerTask.repeat();

function tick() {
    shimmerPhase += 0.025;
    driftPhase += 0.014;
    fractureSeed += 0.007;
    var lerp = isDragging ? 1 : 0.22;
    easedValue += (value - easedValue) * lerp;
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

    drawIcyBackdrop(width, height, cx, cy, minDim);
    drawAuroraVeil(width, height, cx, cy, minDim);
    drawCrystalShell(cx, cy, radius);
    drawFacetRing(cx, cy, radius * 1.14);
    drawValueFacet(cx, cy, radius * 0.9, easedValue);
    drawNeedle(cx, cy, radius * 0.65, easedValue);
    drawReadout(width, height);
}

function drawIcyBackdrop(width, height, cx, cy, minDim) {
    var gradientSteps = 28;
    for (var i = gradientSteps; i >= 0; i--) {
        var t = i / gradientSteps;
        var r = minDim * (0.6 + t * 0.4);
        var blue = 0.4 + 0.5 * t;
        var alpha = 0.15 + 0.35 * (1 - t);
        mgraphics.set_source_rgba(0.05, blue, 0.55 + 0.35 * t, alpha * 0.6);
        mgraphics.arc(cx, cy, r, 0, TAU);
        mgraphics.fill();
    }

    mgraphics.set_source_rgba(0.02, 0.05, 0.1, 0.9);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill_preserve();
    mgraphics.set_line_width(minDim * 0.005);
    mgraphics.set_source_rgba(0.1, 0.2, 0.3, 0.7);
    mgraphics.stroke();

    var snow = 64;
    for (var s = 0; s < snow; s++) {
        var ang = (s / snow) * TAU + driftPhase * 0.7;
        var radial = minDim * (0.12 + Math.random() * 0.4);
        var x = cx + Math.cos(ang + Math.sin(fractureSeed + s) * 0.2) * radial;
        var y = cy + Math.sin(ang + Math.cos(fractureSeed + s) * 0.2) * radial;
        var flick = 0.3 + 0.2 * Math.sin(shimmerPhase * 3 + s * 4.1);
        mgraphics.set_source_rgba(0.7, 0.9, 1, flick * 0.18);
        mgraphics.arc(x, y, minDim * 0.007 * (1 + Math.sin(shimmerPhase + s) * 0.5), 0, TAU);
        mgraphics.fill();
    }
}

function drawAuroraVeil(width, height, cx, cy, minDim) {
    var ribbons = 5;
    for (var i = 0; i < ribbons; i++) {
        var offset = driftPhase * 0.6 + i * 1.1;
        mgraphics.set_line_width(minDim * (0.06 - i * 0.008));
        mgraphics.set_source_rgba(0.2, 0.8, 0.85 + 0.1 * Math.sin(offset), 0.12 + 0.04 * i);
        mgraphics.arc(cx, cy, minDim * (0.38 + i * 0.04 + 0.03 * Math.sin(offset * 2)), offset, offset + Math.PI * 1.4);
        mgraphics.stroke();
    }
}

function drawCrystalShell(cx, cy, radius) {
    mgraphics.set_source_rgba(0.08, 0.16, 0.2, 0.92);
    mgraphics.arc(cx, cy, radius * 1.02, 0, TAU);
    mgraphics.fill();

    var facets = 14;
    var outer = radius * 1.12;
    for (var i = 0; i < facets; i++) {
        var start = (i / facets) * TAU + fractureSeed;
        var end = start + TAU / facets * (0.6 + 0.2 * Math.sin(shimmerPhase * 2 + i));
        var mid = (start + end) * 0.5;
        var depth = radius * (0.3 + 0.12 * Math.sin(shimmerPhase * 3 + i));
        mgraphics.move_to(cx + Math.cos(start) * outer, cy + Math.sin(start) * outer);
        mgraphics.line_to(cx + Math.cos(mid) * depth, cy + Math.sin(mid) * depth);
        mgraphics.line_to(cx + Math.cos(end) * outer, cy + Math.sin(end) * outer);
        var icy = 0.45 + 0.4 * Math.sin(shimmerPhase * 2.3 + i * 1.8);
        mgraphics.set_source_rgba(0.3, 0.8, 1, 0.16 + 0.08 * icy);
        mgraphics.fill();
        mgraphics.set_source_rgba(0.5, 0.9, 1, 0.12);
        mgraphics.set_line_cap("round");
        mgraphics.set_line_width(radius * 0.04);
        mgraphics.move_to(cx + Math.cos(mid) * (depth * 1.05), cy + Math.sin(mid) * (depth * 1.05));
        mgraphics.line_to(cx + Math.cos(mid) * outer, cy + Math.sin(mid) * outer);
        mgraphics.stroke();
    }

    mgraphics.set_source_rgba(0.5, 0.9, 1, 0.18);
    mgraphics.arc(cx, cy, radius * 0.75, 0, TAU);
    mgraphics.fill();
}

function drawFacetRing(cx, cy, radius) {
    var span = 300 * DEG2RAD;
    var start = 120 * DEG2RAD;
    mgraphics.set_line_width(radius * 0.22);
    mgraphics.set_source_rgba(0.05, 0.2, 0.3, 0.85);
    mgraphics.arc(cx, cy, radius, start, start + span);
    mgraphics.stroke();

    var segments = 60;
    for (var i = 0; i < segments; i++) {
        var t = i / segments;
        var theta = start + span * t;
        var jitter = Math.sin(theta * 3 + shimmerPhase * 4) * 0.03;
        var inner = radius * (0.66 + 0.06 * Math.sin(theta * 6 + driftPhase * 3));
        var outer = radius * (0.98 + jitter);
        mgraphics.set_line_width(radius * 0.08 * (0.4 + 0.6 * Math.sin(shimmerPhase * 5 + t * 12)));
        mgraphics.set_source_rgba(0.4, 0.84, 1, 0.18 + 0.4 * Math.pow(Math.max(0, Math.cos((t - easedValue) * Math.PI * 1.7)), 2));
        mgraphics.move_to(cx + Math.cos(theta) * inner, cy + Math.sin(theta) * inner);
        mgraphics.line_to(cx + Math.cos(theta) * outer, cy + Math.sin(theta) * outer);
        mgraphics.stroke();
    }
}

function drawValueFacet(cx, cy, radius, t) {
    var start = 120 * DEG2RAD;
    var span = 300 * DEG2RAD;
    var angle = start + span * t;

    var baseGlow = 0.24 + 0.26 * Math.sin(shimmerPhase * 2 + t * 9);
    mgraphics.set_line_width(radius * 0.3);
    mgraphics.set_source_rgba(0.4, 0.93, 1, 0.3 + baseGlow);
    mgraphics.arc(cx, cy, radius, start, angle);
    mgraphics.stroke();

    var shardLayers = 5;
    for (var i = 0; i < shardLayers; i++) {
        var layerT = i / shardLayers;
        var offset = Math.sin(shimmerPhase * 3 + t * 10 + i) * 0.3;
        var inner = radius * (0.45 + layerT * 0.3);
        var outer = radius * (0.9 + layerT * 0.08);
        var rotation = angle + offset;
        var second = rotation + 0.2 * Math.sin(fractureSeed * 1.5 + i);
        var third = rotation - 0.2 * Math.sin(fractureSeed * 1.4 + i * 0.5);
        mgraphics.move_to(cx + Math.cos(rotation) * outer, cy + Math.sin(rotation) * outer);
        mgraphics.line_to(cx + Math.cos(second) * inner, cy + Math.sin(second) * inner);
        mgraphics.line_to(cx + Math.cos(third) * inner, cy + Math.sin(third) * inner);
        mgraphics.close_path();
        mgraphics.set_source_rgba(0.55 + layerT * 0.4, 0.95, 1, 0.12 + 0.1 * layerT);
        mgraphics.fill();
    }
}

function drawNeedle(cx, cy, radius, t) {
    var start = 120 * DEG2RAD;
    var span = 300 * DEG2RAD;
    var angle = start + span * t;

    mgraphics.set_line_width(radius * 0.16);
    mgraphics.set_source_rgba(0.78, 0.93, 1, 0.9);
    mgraphics.move_to(cx, cy);
    mgraphics.line_to(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    mgraphics.stroke();

    mgraphics.set_source_rgba(0.9, 0.98, 1, 0.7);
    mgraphics.arc(cx, cy, radius * 0.52, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(0.65, 0.9, 1, 0.3);
    mgraphics.arc(cx, cy, radius * 0.35, 0, TAU);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var minDim = Math.min(width, height);
    mgraphics.select_font_face("Avenir", "normal", "bold");
    mgraphics.set_source_rgba(0.7, 0.9, 1, 0.85);
    mgraphics.set_font_size(minDim * 0.065);
    mgraphics.move_to(width * 0.18, height * 0.88);
    mgraphics.show_text("CRYO SHARD");

    mgraphics.set_font_size(minDim * 0.045);
    mgraphics.set_source_rgba(0.6, 0.85, 1, 0.6);
    mgraphics.move_to(width * 0.24, height * 0.94);
    mgraphics.show_text((value * 100).toFixed(1) + "% REFRACTION");
}

function bang() {
    mgraphics.redraw();
    outlet(0, KNOB_INDEX, value);
}

function msg_float(v) {
    value = Math.min(Math.max(0, v), 1);
    if (isDragging) {
        easedValue = value;
    }
    notifyclients();
    bang();
}

function set(v) {
    value = Math.min(Math.max(0, v), 1);
    easedValue = value;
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
    var sensitivity = shift ? 0.0015 : 0.015;
    msg_float(value - dy * sensitivity);
    last_x = x;
    last_y = y;
    isDragging = true;
}
ondrag.local = 1;

function ondblclick() {
    msg_float(0.33);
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
    shimmerTask.cancel();
}
notifydeleted.local = 1;
