/*
 * flashy-deca-knobs.js
 * Ten over-the-top animated knobs inspired by flashy-custom-knob.js.
 * Layout: 5 columns × 2 rows, each knob with unique palette / motion.
 */

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;
outlets = 1;

var TAU = Math.PI * 2;
var DEG2RAD = Math.PI / 180;
var columns = 5;
var rows = 2;

var knobConfigs = [
    { label: "IONIC",     base: [0.16, 0.55, 0.95, 1], accent: [0.85, 0.2, 1, 1], edge: [0.05, 0.22, 0.42, 1], rotationSpeed: 0.018, pulseSpeed: 0.06, particleCount: 18 },
    { label: "SOLAR",     base: [0.98, 0.62, 0.18, 1], accent: [1, 0.32, 0.22, 1], edge: [0.25, 0.08, 0.02, 1], rotationSpeed: 0.022, pulseSpeed: 0.08, particleCount: 14 },
    { label: "NEBULA",    base: [0.55, 0.2, 0.8, 1],  accent: [0.3, 0.9, 1, 1],  edge: [0.12, 0.05, 0.18, 1], rotationSpeed: 0.014, pulseSpeed: 0.05, particleCount: 16 },
    { label: "PLASMA",    base: [0.15, 0.95, 0.65, 1], accent: [0.1, 0.6, 1, 1],   edge: [0.05, 0.2, 0.12, 1], rotationSpeed: 0.02,  pulseSpeed: 0.07, particleCount: 20 },
    { label: "CYBER",     base: [0.35, 0.85, 1, 1],   accent: [1, 1, 1, 1],      edge: [0.1, 0.2, 0.25, 1], rotationSpeed: 0.026, pulseSpeed: 0.09, particleCount: 24 },
    { label: "VOLT",      base: [1, 0.9, 0.2, 1],     accent: [1, 0.4, 0.1, 1],  edge: [0.2, 0.12, 0.02, 1], rotationSpeed: 0.019, pulseSpeed: 0.07, particleCount: 16 },
    { label: "GHOST",     base: [0.8, 0.95, 1, 1],    accent: [0.3, 0.8, 1, 1],  edge: [0.12, 0.2, 0.28, 1], rotationSpeed: 0.012, pulseSpeed: 0.05, particleCount: 18 },
    { label: "FUCHSIA",   base: [1, 0.3, 0.8, 1],     accent: [1, 0.7, 0.3, 1],  edge: [0.24, 0.06, 0.18, 1], rotationSpeed: 0.021, pulseSpeed: 0.08, particleCount: 20 },
    { label: "TURBO",     base: [0.2, 1, 0.5, 1],     accent: [1, 0.9, 0.2, 1],  edge: [0.05, 0.25, 0.08, 1], rotationSpeed: 0.028, pulseSpeed: 0.1,  particleCount: 26 },
    { label: "AURORA",    base: [0.4, 0.8, 1, 1],     accent: [0.1, 1, 0.8, 1],  edge: [0.08, 0.22, 0.3, 1],  rotationSpeed: 0.017, pulseSpeed: 0.06, particleCount: 22 }
];

var knobs = [];
var hoverIndex = -1;
var activeIndex = -1;

function createKnob(config, index) {
    var knob = {
        index: index,
        label: config.label || ("KNOB " + (index + 1)),
        base: config.base || [0.2, 0.6, 1, 1],
        accent: config.accent || [1, 0.5, 0.2, 1],
        edge: config.edge || [0.1, 0.2, 0.3, 1],
        rotationSpeed: config.rotationSpeed || 0.02,
        pulseSpeed: config.pulseSpeed || 0.07,
        particleCount: config.particleCount || 18,
        value: config.value !== undefined ? config.value : Math.random(),
        range: config.range || 1,
        degrees: config.degrees || 300,
        thickness: config.thickness || 0.8,
        rotation: Math.random() * TAU,
        pulse: Math.random() * TAU,
        particles: [],
        cx: 0,
        cy: 0,
        radius: 0,
        startAngle: 0,
        spanAngle: 0,
        hover: 0,
        animPhase: Math.random() * TAU
    };
    initParticles(knob);
    knobs.push(knob);
}

function initParticles(knob) {
    knob.particles = [];
    for (var i = 0; i < knob.particleCount; i++) {
        knob.particles.push({
            angle: Math.random() * TAU,
            radius: Math.random(),
            speed: (0.008 + Math.random() * 0.02) * (1 + knob.rotationSpeed * 25),
            size: 1.5 + Math.random() * 2.5,
            alpha: Math.random()
        });
    }
}

for (var i = 0; i < knobConfigs.length; i++) {
    createKnob(knobConfigs[i], i);
}

var animTask = new Task(animate, this);
animTask.interval = 33;
animTask.repeat();

function animate() {
    for (var i = 0; i < knobs.length; i++) {
        var knob = knobs[i];
        knob.pulse += knob.pulseSpeed;
        knob.rotation += knob.rotationSpeed;
        knob.hover *= 0.9;

        for (var j = 0; j < knob.particles.length; j++) {
            var p = knob.particles[j];
            p.radius += p.speed;
            p.angle += 0.015 + knob.rotationSpeed * 0.8;
            p.alpha = Math.max(0, 1 - p.radius * 0.9);
            if (p.radius > 1.6) {
                p.radius = Math.random() * 0.3;
                p.angle = Math.random() * TAU;
                p.alpha = 1;
            }
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];

    mgraphics.set_source_rgba(0.02, 0.03, 0.05, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    var marginX = width * 0.06;
    var marginY = height * 0.08;
    var cellW = (width - marginX * 2) / columns;
    var cellH = (height - marginY * 2) / rows;

    for (var i = 0; i < knobs.length; i++) {
        var knob = knobs[i];
        var col = i % columns;
        var row = Math.floor(i / columns);
        var cx = marginX + cellW * col + cellW * 0.5;
        var cy = marginY + cellH * row + cellH * 0.5;
        var radius = Math.min(cellW, cellH) * 0.32;
        drawKnob(knob, cx, cy, radius, cellW, cellH);
    }
}

function drawKnob(knob, cx, cy, radius, cellW, cellH) {
    knob.cx = cx;
    knob.cy = cy;
    knob.radius = radius;

    var ndegrees = knob.degrees;
    var start = (270 - ndegrees * 0.5) * DEG2RAD;
    var span = ndegrees * DEG2RAD;
    var end = start + span;
    knob.startAngle = start;
    knob.spanAngle = span;

    var hoverBoost = (hoverIndex === knob.index ? 0.25 : 0); 
    knob.hover = Math.max(knob.hover, hoverBoost);

    // Soft cell background
    var bgAlpha = 0.12 + knob.hover * 0.3;
    mgraphics.set_source_rgba(knob.base[0] * 0.4, knob.base[1] * 0.4, knob.base[2] * 0.4, bgAlpha);
    mgraphics.rectangle(cx - cellW * 0.45, cy - cellH * 0.45, cellW * 0.9, cellH * 0.9);
    mgraphics.fill();

    // Particle aura
    for (var p = 0; p < knob.particles.length; p++) {
        var part = knob.particles[p];
        var pr = radius * (1 + part.radius * 0.9);
        var px = cx + Math.cos(part.angle + knob.rotation * 0.2) * pr;
        var py = cy + Math.sin(part.angle + knob.rotation * 0.2) * pr;
        var colorShift = (p % 3) * 0.15;
        mgraphics.set_source_rgba(
            Math.min(1, knob.accent[0] + colorShift),
            Math.min(1, knob.accent[1] + colorShift * 0.6),
            Math.min(1, knob.accent[2] + colorShift * 0.4),
            part.alpha * 0.35
        );
        mgraphics.arc(px, py, part.size + knob.hover * 3, 0, TAU);
        mgraphics.fill();
    }

    // Outer halo
    for (var g = 6; g > 0; g--) {
        var haloR = radius * (1.15 + g * 0.05);
        var haloAlpha = 0.025 * g + knob.hover * 0.02;
        mgraphics.set_line_width(2 + g);
        mgraphics.set_source_rgba(knob.accent[0], knob.accent[1], knob.accent[2], haloAlpha);
        mgraphics.arc(cx, cy, haloR, 0, TAU);
        mgraphics.stroke();
    }

    // Ring background
    var trackWidth = radius * knob.thickness;
    mgraphics.set_line_width(trackWidth * 1.05);
    mgraphics.set_source_rgba(0, 0, 0, 0.55);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();

    mgraphics.set_line_width(trackWidth * 0.92);
    mgraphics.set_source_rgba(knob.edge[0], knob.edge[1], knob.edge[2], 0.9);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    mgraphics.set_line_width(trackWidth * 0.82);
    mgraphics.set_source_rgba(knob.edge[0] * 0.8, knob.edge[1] * 0.8, knob.edge[2] * 0.8, 0.8);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();

    // Tick marks
    var markCount = 18;
    mgraphics.set_line_width(1);
    for (var m = 0; m <= markCount; m++) {
        var markAngle = start + (end - start) * (m / markCount);
        var innerR = radius * 0.86;
        var outerR = radius * 1.08;
        var x1 = cx + Math.cos(markAngle) * innerR;
        var y1 = cy + Math.sin(markAngle) * innerR;
        var x2 = cx + Math.cos(markAngle) * outerR;
        var y2 = cy + Math.sin(markAngle) * outerR;
        mgraphics.set_source_rgba(knob.base[0], knob.base[1], knob.base[2], 0.25);
        mgraphics.move_to(x1, y1);
        mgraphics.line_to(x2, y2);
        mgraphics.stroke();
    }

    // Value arc
    var prop = clamp(knob.value / knob.range, 0, 1);
    var valEnd = start + span * prop;

    for (var layer = 3; layer > 0; layer--) {
        var layerAlpha = 0.35 * (4 - layer) / 4 + knob.hover * 0.1;
        mgraphics.set_line_width(trackWidth * (0.45 + layer * 0.08));
        var rColor = knob.base[0] + layer * 0.08;
        var gColor = knob.base[1] + layer * 0.05;
        var bColor = knob.base[2];
        mgraphics.set_source_rgba(Math.min(1, rColor), Math.min(1, gColor), Math.min(1, bColor + layer * 0.04), layerAlpha);
        mgraphics.arc(cx, cy, radius, start, valEnd);
        mgraphics.stroke();
    }

    // Value head highlight
    mgraphics.set_line_width(trackWidth * 0.18);
    var sparkle = 0.6 + Math.sin(knob.pulse + knob.animPhase) * 0.25;
    mgraphics.set_source_rgba(knob.accent[0], knob.accent[1], knob.accent[2], sparkle);
    mgraphics.arc(cx, cy, radius * 1.02, valEnd - 0.02, valEnd + 0.02);
    mgraphics.stroke();

    // Center cap
    mgraphics.set_source_rgba(0.04, 0.05, 0.07, 0.95);
    mgraphics.arc(cx, cy, radius * 0.58, 0, TAU);
    mgraphics.fill();

    mgraphics.set_source_rgba(knob.base[0], knob.base[1], knob.base[2], 0.35 + knob.hover * 0.3);
    mgraphics.arc(cx, cy, radius * 0.58, 0, TAU);
    mgraphics.stroke();

    // Inner glow gradient simulation
    for (var inner = 4; inner > 0; inner--) {
        var innerR = radius * (0.44 + inner * 0.04);
        var innerAlpha = 0.08 * inner + knob.hover * 0.04;
        mgraphics.set_source_rgba(knob.accent[0], knob.accent[1], knob.accent[2], innerAlpha);
        mgraphics.arc(cx, cy, innerR, 0, TAU);
        mgraphics.stroke();
    }

    // Value text
    var valueText = (knob.value * 100).toFixed(0);
    mgraphics.select_font_face("Avenir", "normal", knob.hover > 0.05 ? "bold" : "normal");
    mgraphics.set_font_size(radius * 0.32);
    mgraphics.set_source_rgba(0.92, 0.96, 1, 0.9);
    var metrics = mgraphics.text_measure(valueText);
    mgraphics.move_to(cx - metrics[0] / 2, cy + radius * 0.09);
    mgraphics.show_text(valueText);

    // Label text
    mgraphics.set_font_size(radius * 0.18);
    mgraphics.set_source_rgba(0.82, 0.9, 1, 0.7 + knob.hover * 0.25);
    var labelMetrics = mgraphics.text_measure(knob.label);
    mgraphics.move_to(cx - labelMetrics[0] / 2, cy - radius * 0.65);
    mgraphics.show_text(knob.label);
}

function hitKnob(x, y) {
    for (var i = 0; i < knobs.length; i++) {
        var knob = knobs[i];
        if (!knob.radius) continue;
        var dx = x - knob.cx;
        var dy = y - knob.cy;
        if (Math.sqrt(dx * dx + dy * dy) <= knob.radius * 1.15) {
            return i;
        }
    }
    return -1;
}

function pointerToValue(knob, x, y) {
    var dx = x - knob.cx;
    var dy = y - knob.cy;
    var angle = Math.atan2(dy, dx);
    while (angle < knob.startAngle) angle += TAU;
    var span = knob.spanAngle;
    var diff = angle - knob.startAngle;
    if (diff < 0) diff = 0;
    if (diff > span) diff = span;
    return (diff / span) * knob.range;
}

function sendValue(knob) {
    outlet(0, [knob.index, parseFloat(knob.value.toFixed(5))]);
}

function onclick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var idx = hitKnob(x, y);
    if (idx === -1) return;
    activeIndex = idx;
    var knob = knobs[idx];
    knob.value = pointerToValue(knob, x, y);
    sendValue(knob);
    knob.hover = 0.4;
    mgraphics.redraw();
}

function ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (activeIndex === -1) return;
    var knob = knobs[activeIndex];
    knob.value = pointerToValue(knob, x, y);
    sendValue(knob);
    knob.hover = 0.4;
    mgraphics.redraw();
}

function onmouseup(x, y, but, cmd, shift, capslock, option, ctrl) {
    activeIndex = -1;
}

function onidle(x, y, but, cmd, shift, capslock, option, ctrl) {
    hoverIndex = hitKnob(x, y);
    mgraphics.redraw();
}

function onidleout() {
    hoverIndex = -1;
    mgraphics.redraw();
}

function msg_float(v) {
    setvalueof(v);
}

function setvalueof(v) {
    if (!v) return;
    if (typeof v === "number") {
        for (var i = 0; i < knobs.length; i++) {
            knobs[i].value = clamp(v, 0, knobs[i].range);
        }
    } else if (v && v.length) {
        for (var j = 0; j < knobs.length && j < v.length; j++) {
            knobs[j].value = clamp(v[j], 0, knobs[j].range);
        }
    } else if (v.values && v.values.length) {
        for (var k = 0; k < knobs.length && k < v.values.length; k++) {
            knobs[k].value = clamp(v.values[k], 0, knobs[k].range);
        }
    }
    mgraphics.redraw();
}

function getvalueof() {
    var arr = [];
    for (var i = 0; i < knobs.length; i++) arr.push(knobs[i].value);
    return arr;
}

function notifydeleted() {
    if (animTask) animTask.cancel();
}
notifydeleted.local = 1;
