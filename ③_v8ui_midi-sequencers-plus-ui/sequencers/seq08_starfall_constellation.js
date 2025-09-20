/*
 * seq08_starfall_constellation.js  // Starfall Constellation Sequencer
 * 円形キャンバス上に星を配置し、軌道が星を横切るたびにMIDIノートを放つシーケンサー。
 * - 外部 bang で軌道が回転し、星と接触した時点で [note, velocity, step, orbitId, starId] を outlet(0) に送出。
 * - msg_int 1 で軌道とディレイキューをリセット。
 * - クリックで星作成／選択、ドラッグで位置移動。Shift+ドラッグでベロシティ、Option+ドラッグでタイムディレイを調整。
 */
autowatch = 1;

post("[seq08_starfall] Starfall Constellation Sequencer. Bang rotates orbits, msg_int 1 resets.\n");
post("Controls: Click add/move star, Shift-drag adjusts velocity, Option-drag sets delay, double-click removes. Orbits panel tweaks speed/direction/probability.\n");
post("[seq08_starfall] 星座状シーケンサー。軌道が星を横切るとMIDI発音。\n");
post("操作: キャンバスクリックで星配置・移動、Shiftドラッグでベロシティ、Optionドラッグでディレイ、ダブルクリックで削除。左パネルで軌道速度/向きを調整。\n");

// --- Embedded helpers ---
var UIBase = (function () {
    function UIBase(context) {
        this.context = context || this;
        this.animations = [];
    }

    UIBase.prototype.init = function (opts) {
        opts = opts || {};
        mgraphics.init();
        mgraphics.autofill = opts.autofill || 0;
        mgraphics.relative_coords = opts.relativeCoords || 0;
    };

    UIBase.prototype.createAnimator = function (fn, interval) {
        if (typeof fn !== "function") return null;
        var task = new Task(fn, this.context);
        task.interval = interval || 45;
        task.repeat();
        this.animations.push(task);
        return task;
    };

    UIBase.prototype.cancelAnimations = function () {
        for (var i = 0; i < this.animations.length; i++) this.animations[i].cancel();
        this.animations = [];
    };

    UIBase.prototype.registerPointerHandlers = function (handlers) {
        handlers = handlers || {};
        if (handlers.onclick) onclick = handlers.onclick;
        if (handlers.ondrag) ondrag = handlers.ondrag;
        if (handlers.onidle) onidle = handlers.onidle;
        if (handlers.onidleout) onidleout = handlers.onidleout;
        if (handlers.ondblclick) ondblclick = handlers.ondblclick;
        if (handlers.onresize) onresize = handlers.onresize;
    };

    UIBase.prototype.dispose = function () {
        this.cancelAnimations();
    };

    return UIBase;
})();

function clamp(v, min, max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
}

function wrap01(v) {
    v = v % 1;
    if (v < 0) v += 1;
    return v;
}

function angleDiff(a, b) {
    var diff = wrap01(a - b);
    if (diff > 0.5) diff -= 1;
    if (diff < -0.5) diff += 1;
    return diff;
}

function lerp(a, b, t) { return a + (b - a) * t; }

var SCALE_MODES = [
    { name: "Ionian", offsets: [0, 2, 4, 5, 7, 9, 11] },
    { name: "Dorian", offsets: [0, 2, 3, 5, 7, 9, 10] },
    { name: "Mixolydian", offsets: [0, 2, 4, 5, 7, 9, 10] },
    { name: "Harm Min", offsets: [0, 2, 3, 5, 7, 8, 11] }
];

var rootNote = 60; // C4
var scaleIndex = 0;

var orbits = [
    { id: 0, name: "Orbit A", speed: 1, direction: 1, division: 1, probability: 0.95, swing: 0, angle: 0, prevAngle: 0 },
    { id: 1, name: "Orbit B", speed: 0.66, direction: -1, division: 1, probability: 0.8, swing: 0.12, angle: 0.33, prevAngle: 0.33 },
    { id: 2, name: "Orbit C", speed: 1.33, direction: 1, division: 2, probability: 0.65, swing: -0.08, angle: 0.66, prevAngle: 0.66 }
];

var stars = [];
var nextStarId = 1;
var selectedStarId = -1;

function createDefaultStars() {
    stars = [];
    nextStarId = 1;
    var defaults = [
        { angle: 0.0, radius: 0.7, velocity: 110, delay: 0, orbitId: 0, degree: 0, probability: 1 },
        { angle: 0.125, radius: 0.55, velocity: 100, delay: 0, orbitId: 1, degree: 2, probability: 0.9 },
        { angle: 0.25, radius: 0.82, velocity: 115, delay: 1, orbitId: 0, degree: 4, probability: 0.75 },
        { angle: 0.375, radius: 0.43, velocity: 90, delay: 0, orbitId: 2, degree: 5, probability: 0.85 },
        { angle: 0.5, radius: 0.6, velocity: 105, delay: 0, orbitId: 1, degree: 1, probability: 0.8 },
        { angle: 0.625, radius: 0.78, velocity: 112, delay: 2, orbitId: 2, degree: 3, probability: 0.7 },
        { angle: 0.75, radius: 0.35, velocity: 88, delay: 0, orbitId: 0, degree: 6, probability: 0.6 },
        { angle: 0.875, radius: 0.9, velocity: 120, delay: 0, orbitId: 1, degree: 4, probability: 0.95 }
    ];
    for (var i = 0; i < defaults.length; i++) {
        var cfg = defaults[i];
        stars.push({
            id: nextStarId++,
            angle: wrap01(cfg.angle),
            radius: clamp(cfg.radius, 0.15, 1),
            velocity: clamp(cfg.velocity, 1, 127),
            delay: clamp(Math.round(cfg.delay || 0), 0, 8),
            orbitId: cfg.orbitId % orbits.length,
            degree: cfg.degree || 0,
            probability: clamp(cfg.probability || 1, 0, 1),
            swingOffset: 0
        });
    }
}
createDefaultStars();

var delayQueue = [];
var layoutState = {
    canvas: null,
    orbitRects: [],
    scaleRect: null,
    rootMinus: null,
    rootPlus: null,
    randomRect: null,
    clearRect: null
};

var hoveredStarId = -1;
var pointerMode = null; // 'move', 'velocity', 'delay'
var pointerDragStart = null;

var ui = new UIBase(this);
ui.init({ autofill: 0, relativeCoords: 0 });
ui.registerPointerHandlers({
    onclick: handleClick,
    ondrag: handleDrag,
    onidle: handleIdle,
    onidleout: handleIdleOut,
    ondblclick: handleDoubleClick,
    onresize: function () { mgraphics.redraw(); }
});
var animTask = ui.createAnimator(function () {
    for (var i = 0; i < delayQueue.length; i++) {
        if (delayQueue[i].remaining > 0) delayQueue[i].remaining -= 0.02;
    }
    mgraphics.redraw();
}, 45);

function drawLabel(text, x, y, size, color) {
    mgraphics.select_font_face("Arial", "normal", "normal");
    mgraphics.set_font_size(size || 12);
    color = color || [0.85, 0.9, 0.98, 1];
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.move_to(x, y);
    mgraphics.show_text(text);
}

// --- Layout ---
function computeLayout() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var topOffset = 160;
    var bottomOffset = 160;
    var leftPanelWidth = 160;
    var canvasPadding = 140;
    var canvasSize = Math.min(width - (leftPanelWidth + canvasPadding), height - (topOffset + bottomOffset));
    canvasSize = Math.max(340, canvasSize);
    layoutState.canvas = {
        x: leftPanelWidth + 100 + canvasSize / 2,
        y: topOffset + canvasSize / 2,
        radius: canvasSize / 2
    };

    layoutState.orbitRects = [];
    var orbitPanelX = 40;
    var orbitPanelWidth = leftPanelWidth - 30;
    var orbitPanelHeight = 160;
    var orbitSpacing = 28;
    for (var o = 0; o < orbits.length; o++) {
        layoutState.orbitRects.push({
            index: o,
            x: orbitPanelX,
            y: topOffset - 60 + o * (orbitPanelHeight + orbitSpacing),
            width: orbitPanelWidth,
            height: orbitPanelHeight
        });
    }

    var footerY = topOffset + canvasSize + 70;
    layoutState.clearRect = { x: layoutState.canvas.x - 170, y: footerY, width: 90, height: 30, label: "CLEAR" };
    layoutState.randomRect = { x: layoutState.canvas.x - 60, y: footerY, width: 100, height: 30, label: "RANDOM" };
    layoutState.rootMinus = { x: layoutState.canvas.x + 90, y: footerY, width: 30, height: 30, label: "-" };
    layoutState.rootPlus = { x: layoutState.canvas.x + 128, y: footerY, width: 30, height: 30, label: "+" };
    layoutState.scaleRect = { x: layoutState.canvas.x + 172, y: footerY, width: 190, height: 30 };
}

// --- Rendering ---
function paint() {
    computeLayout();
    var size = mgraphics.size;
    mgraphics.set_source_rgba(0.05, 0.07, 0.1, 1);
    mgraphics.rectangle(0, 0, size[0], size[1]);
    mgraphics.fill();

    drawLabel("STARFALL CONSTELLATION", 40, 60, 20, [0.85, 0.9, 0.98, 1]);
    drawLabel("Click canvas to add/move stars. Shift: velocity (radius) | Option: delay | Orbit panel adjusts rotation.", 40, 90, 11, [0.6, 0.7, 0.85, 0.8]);

    drawOrbitPanel();
    drawCanvas();
    drawFooter();
}

function drawOrbitPanel() {
    for (var i = 0; i < layoutState.orbitRects.length; i++) {
        var rect = layoutState.orbitRects[i];
        var orbit = orbits[rect.index];
        mgraphics.set_source_rgba(0.16, 0.2, 0.26, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.fill();

        mgraphics.set_source_rgba(0.3, 0.36, 0.44, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.stroke();

        drawLabel(orbit.name, rect.x + 10, rect.y + 18, 12, [0.9, 0.95, 1, 0.95]);

        var sliderWidth = rect.width - 20;
        var sliderAreaTop = rect.y + 36;
        var sliderAreaHeight = rect.height - 52;
        var sliderCount = 4;
        var sliderSpacing = sliderAreaHeight / sliderCount;
        var sliderHeight = Math.max(14, sliderSpacing - 12);

        var sliderDefs = [
            { value: clamp((orbit.speed - 0.2) / 2.0, 0, 1), label: "Speed" + formatFloat(orbit.speed) },
            { value: orbit.direction > 0 ? 1 : 0, label: orbit.direction > 0 ? "Dir→" : "Dir←" },
            { value: clamp((orbit.division - 1) / 3, 0, 1), label: "Div" + orbit.division },
            { value: orbit.probability, label: "Prob" + Math.round(orbit.probability * 100) }
        ];

        for (var s = 0; s < sliderDefs.length; s++) {
            var sliderY = sliderAreaTop + s * sliderSpacing;
            drawSlider(rect.x + 10, sliderY, sliderWidth, sliderHeight, sliderDefs[s].value, sliderDefs[s].label);
        }
    }
}

function drawSlider(x, y, width, height, normalized, label) {
    normalized = clamp(normalized, 0, 1);
    mgraphics.set_source_rgba(0.2, 0.24, 0.32, 1);
    mgraphics.rectangle(x, y, width, height);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.45, 0.7, 1, 0.9);
    mgraphics.rectangle(x, y, width * normalized, height);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.3, 0.36, 0.44, 1);
    mgraphics.rectangle(x, y, width, height);
    mgraphics.stroke();
    drawLabel(label, x, y + height + 10, 9, [0.75, 0.82, 0.9, 0.9]);
}

function drawCanvas() {
    var canvas = layoutState.canvas;
    if (!canvas) return;

    mgraphics.set_source_rgba(0.12, 0.15, 0.22, 1);
    mgraphics.arc(canvas.x, canvas.y, canvas.radius, 0, Math.PI * 2);
    mgraphics.fill();

    // radial grid
    mgraphics.set_source_rgba(0.3, 0.35, 0.45, 0.3);
    for (var r = 0.25; r <= 1; r += 0.25) {
        mgraphics.arc(canvas.x, canvas.y, canvas.radius * r, 0, Math.PI * 2);
        mgraphics.stroke();
    }
    for (var i = 0; i < 16; i++) {
        var angle = i / 16 * Math.PI * 2;
        mgraphics.move_to(canvas.x, canvas.y);
        mgraphics.line_to(canvas.x + Math.cos(angle) * canvas.radius, canvas.y + Math.sin(angle) * canvas.radius);
        mgraphics.stroke();
    }

    // Orbits visual indicator
    for (var o = 0; o < orbits.length; o++) {
        var orbit = orbits[o];
        var angle = orbit.angle * Math.PI * 2;
        var orbitRadius = canvas.radius * lerp(0.25, 1, (o + 1) / (orbits.length + 1));
        mgraphics.set_source_rgba(0.6, 0.75, 1, 0.25);
        mgraphics.arc(canvas.x, canvas.y, orbitRadius, 0, Math.PI * 2);
        mgraphics.stroke();

        mgraphics.set_source_rgba(0.9, 0.95, 1, 0.9);
        mgraphics.set_line_width(2);
        mgraphics.move_to(canvas.x, canvas.y);
        mgraphics.line_to(canvas.x + Math.cos(angle) * orbitRadius, canvas.y + Math.sin(angle) * orbitRadius);
        mgraphics.stroke();
        mgraphics.set_line_width(1);
    }

    // Stars
    for (var s = 0; s < stars.length; s++) {
        var star = stars[s];
        var pos = polarToXY(star.angle, star.radius, canvas);
        var isHovered = star.id === hoveredStarId;
        var isSelected = star.id === selectedStarId;
        var color = starColor(star.orbitId);

        mgraphics.set_source_rgba(color[0], color[1], color[2], isSelected ? 0.95 : 0.75);
        var size = 8 + (isHovered || isSelected ? 3 : 0);
        mgraphics.arc(pos.x, pos.y, size * 0.5, 0, Math.PI * 2);
        mgraphics.fill();

        // velocity ring
        mgraphics.set_source_rgba(0.95, 0.95, 0.98, 0.7);
        mgraphics.arc(pos.x, pos.y, size * 0.75, 0, Math.PI * 2);
        mgraphics.stroke();

        // delay indicator
        if (star.delay > 0) {
            var text = "+" + star.delay;
            drawLabel(text, pos.x + 10, pos.y + 4, 9, [0.9, 0.95, 1, 0.85]);
        }

        // degree indicator
        var deg = star.degree % SCALE_MODES[scaleIndex].offsets.length;
        drawLabel("d" + (deg + 1), pos.x - 12, pos.y + 4, 8, [0.75, 0.85, 0.98, 0.9]);
    }
}

function drawFooter() {
    drawButton(layoutState.clearRect);
    drawButton(layoutState.randomRect);
    drawButton(layoutState.rootMinus);
    drawButton(layoutState.rootPlus);

    var scaleLabel = "Scale " + SCALE_MODES[scaleIndex].name;
    drawInfoBox(layoutState.scaleRect, scaleLabel);

    var rootLabel = "Root " + midiToNoteName(rootNote);
    drawLabel(rootLabel, layoutState.rootMinus.x, layoutState.rootMinus.y - 10, 11, [0.85, 0.9, 0.98, 0.9]);
}

function drawButton(rect) {
    if (!rect) return;
    mgraphics.set_source_rgba(0.2, 0.24, 0.3, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.35, 0.4, 0.48, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
    mgraphics.stroke();
    if (rect.label) {
        var w = mgraphics.text_measure(rect.label)[0];
        mgraphics.set_source_rgba(0.9, 0.95, 1, 0.92);
        mgraphics.move_to(rect.x + rect.width / 2 - w / 2, rect.y + rect.height / 2 + 3);
        mgraphics.show_text(rect.label);
    }
}

function drawInfoBox(rect, text) {
    if (!rect) return;
    mgraphics.set_source_rgba(0.18, 0.22, 0.3, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.35, 0.4, 0.48, 1);
    mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
    mgraphics.stroke();
    var w = mgraphics.text_measure(text)[0];
    mgraphics.set_source_rgba(0.9, 0.95, 1, 0.92);
    mgraphics.move_to(rect.x + rect.width / 2 - w / 2, rect.y + rect.height / 2 + 3);
    mgraphics.show_text(text);
}

// --- Pointer Handling ---
function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    handlePointer(x, y, { shift: shift, option: option });
}
handleClick.local = 1;

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    handlePointer(x, y, { shift: shift, option: option, dragging: true });
}
handleDrag.local = 1;

function handlePointer(x, y, modifiers) {
    var canvas = layoutState.canvas;
    var star = hitStar(x, y);
    var onCanvas = pointInCircle(x, y, canvas);

    if (hitButtonRect(layoutState.clearRect, x, y)) { clearStars(); return; }
    if (hitButtonRect(layoutState.randomRect, x, y)) { randomizeStars(); return; }
    if (hitButtonRect(layoutState.rootMinus, x, y) && !modifiers.dragging) { adjustRoot(modifiers.shift ? -12 : -1); return; }
    if (hitButtonRect(layoutState.rootPlus, x, y) && !modifiers.dragging) { adjustRoot(modifiers.shift ? 12 : 1); return; }
    if (pointInRect(x, y, layoutState.scaleRect) && !modifiers.dragging) { cycleScale(); return; }

    var orbitHit = hitOrbitSlider(x, y);
    if (orbitHit) {
        adjustOrbitParameter(orbitHit, y);
        return;
    }

    if (star) {
        selectedStarId = star.id;
        pointerDragStart = { x: x, y: y, star: cloneStar(star) };
        pointerMode = modifiers.shift ? 'velocity' : modifiers.option ? 'delay' : 'move';
        updateStarFromPointer(star, x, y, modifiers);
        return;
    }

    if (onCanvas && !modifiers.dragging) {
        var newStar = addStarAtPointer(x, y);
        selectedStarId = newStar.id;
        pointerMode = modifiers.shift ? 'velocity' : modifiers.option ? 'delay' : 'move';
        pointerDragStart = { x: x, y: y, star: cloneStar(newStar) };
        return;
    }

    selectedStarId = -1;
    pointerMode = null;
    pointerDragStart = null;
    mgraphics.redraw();
}

function handleIdle(x, y, but, cmd, shift, capslock, option, ctrl) {
    var star = hitStar(x, y);
    hoveredStarId = star ? star.id : -1;
    mgraphics.redraw();
}
handleIdle.local = 1;

function handleIdleOut() {
    hoveredStarId = -1;
    pointerMode = null;
    pointerDragStart = null;
    mgraphics.redraw();
}
handleIdleOut.local = 1;

function handleDoubleClick(x, y) {
    var star = hitStar(x, y);
    if (!star) return;
    removeStar(star.id);
}
handleDoubleClick.local = 1;

// --- Pointer helpers ---
function hitButtonRect(rect, x, y) {
    return rect && pointInRect(x, y, rect);
}

function hitStar(x, y) {
    var canvas = layoutState.canvas;
    for (var i = 0; i < stars.length; i++) {
        var star = stars[i];
        var pos = polarToXY(star.angle, star.radius, canvas);
        var dist = Math.sqrt(Math.pow(pos.x - x, 2) + Math.pow(pos.y - y, 2));
        if (dist <= 12) return star;
    }
    return null;
}

function addStarAtPointer(x, y) {
    var canvas = layoutState.canvas;
    var polar = xyToPolar(x, y, canvas);
    var star = {
        id: nextStarId++,
        angle: wrap01(polar.angle),
        radius: clamp(polar.radius, 0.15, 1),
        velocity: 110,
        delay: 0,
        orbitId: 0,
        degree: 0,
        probability: 0.9,
        swingOffset: 0
    };
    stars.push(star);
    mgraphics.redraw();
    return star;
}

function updateStarFromPointer(star, x, y, modifiers) {
    var canvas = layoutState.canvas;
    var polar = xyToPolar(x, y, canvas);
    if (pointerMode === 'move') {
        star.angle = wrap01(polar.angle);
        star.radius = clamp(polar.radius, 0.12, 1);
        if (modifiers.shift) pointerMode = 'velocity';
        if (modifiers.option) pointerMode = 'delay';
    }
    if (pointerMode === 'velocity') {
        star.velocity = clamp(Math.round(40 + polar.radius * 90), 1, 127);
    }
    if (pointerMode === 'delay') {
        star.delay = clamp(Math.round((1 - polar.radius) * 8), 0, 8);
    }

    if (pointerDragStart && modifiers.shift && modifiers.dragging) {
        var deltaY = pointerDragStart.y - y;
        star.degree = clamp(pointerDragStart.star.degree + Math.round(deltaY / 40), 0, SCALE_MODES[scaleIndex].offsets.length - 1);
    }

    if (pointerDragStart && modifiers.option && modifiers.dragging) {
        var deltaX = x - pointerDragStart.x;
        star.orbitId = clamp(pointerDragStart.star.orbitId + Math.round(deltaX / 80), 0, orbits.length - 1);
    }
    mgraphics.redraw();
}

function hitOrbitSlider(x, y) {
    for (var i = 0; i < layoutState.orbitRects.length; i++) {
        var rect = layoutState.orbitRects[i];
        if (!pointInRect(x, y, rect)) continue;
        if (y <= rect.y + 40) return { orbit: rect.index, param: 'speed', rect: rect };
        if (y <= rect.y + 60) return { orbit: rect.index, param: 'direction', rect: rect };
        if (y <= rect.y + 80) return { orbit: rect.index, param: 'division', rect: rect };
        return { orbit: rect.index, param: 'probability', rect: rect };
    }
    return null;
}

function adjustOrbitParameter(hit, y) {
    var rect = hit.rect;
    var orbit = orbits[hit.orbit];
    var normalized = clamp((y - rect.y) / rect.height, 0, 1);
    if (hit.param === 'speed') {
        orbit.speed = lerp(0.2, 2.2, 1 - normalized);
    } else if (hit.param === 'direction') {
        orbit.direction = normalized > 0.5 ? -1 : 1;
    } else if (hit.param === 'division') {
        orbit.division = Math.max(1, Math.round(lerp(1, 4, 1 - normalized)));
    } else if (hit.param === 'probability') {
        orbit.probability = 1 - normalized;
    }
    mgraphics.redraw();
}

// --- Transport ---
function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        for (var o = 0; o < orbits.length; o++) {
            orbits[o].angle = wrap01(orbits[o].angle);
            orbits[o].prevAngle = orbits[o].angle;
        }
        delayQueue = [];
        mgraphics.redraw();
    }
}

function bang() {
    processDelayQueue();
    advanceOrbits();
    triggerStars();
    mgraphics.redraw();
}

function advanceOrbits() {
    for (var i = 0; i < orbits.length; i++) {
        var orbit = orbits[i];
        orbit.prevAngle = orbit.angle;
        var baseIncrement = orbit.speed / (16 * orbit.division);
        orbit.angle = wrap01(orbit.angle + baseIncrement * orbit.direction);
    }
}

function triggerStars() {
    for (var o = 0; o < orbits.length; o++) {
        var orbit = orbits[o];
        var increment = orbit.speed / (16 * orbit.division);
        var tolerance = Math.abs(increment) * 1.5 + 0.01;
        for (var s = 0; s < stars.length; s++) {
            var star = stars[s];
            if (star.orbitId !== orbit.id) continue;
            if (Math.random() > orbit.probability * star.probability) continue;
            var diff = Math.abs(angleDiff(orbit.angle, star.angle));
            if (diff <= tolerance) {
                scheduleStarHit(star, orbit);
            }
        }
    }
}

function scheduleStarHit(star, orbit) {
    var degreeIndex = star.degree % SCALE_MODES[scaleIndex].offsets.length;
    var scaleOffset = SCALE_MODES[scaleIndex].offsets[degreeIndex];
    var octave = Math.round(lerp(-12, 12, star.radius));
    var note = clamp(rootNote + scaleOffset + octave, 0, 127);
    var velocity = clamp(Math.round(star.velocity), 1, 127);
    var step = Math.round(orbitsTickToStep(orbit.angle));
    var payload = [note, velocity, step, orbit.id, star.id];

    if (star.delay > 0) {
        delayQueue.push({ remaining: star.delay, payload: payload });
    } else {
        outlet(0, payload);
    }
}

function processDelayQueue() {
    var remaining = [];
    for (var i = 0; i < delayQueue.length; i++) {
        var entry = delayQueue[i];
        entry.remaining -= 1;
        if (entry.remaining <= 0) {
            outlet(0, entry.payload);
        } else {
            remaining.push(entry);
        }
    }
    delayQueue = remaining;
}

function orbitsTickToStep(angle) {
    return Math.round(angle * 16) % 16;
}

// --- Pattern Utilities ---
function clearStars() {
    createDefaultStars();
    mgraphics.redraw();
}

function randomizeStars() {
    stars = [];
    nextStarId = 1;
    var count = 8 + Math.floor(Math.random() * 8);
    for (var i = 0; i < count; i++) {
        stars.push({
            id: nextStarId++,
            angle: Math.random(),
            radius: clamp(0.2 + Math.random() * 0.75, 0.12, 1),
            velocity: 70 + Math.floor(Math.random() * 50),
            delay: Math.random() > 0.7 ? Math.floor(Math.random() * 4) : 0,
            orbitId: Math.floor(Math.random() * orbits.length),
            degree: Math.floor(Math.random() * SCALE_MODES[scaleIndex].offsets.length),
            probability: 0.6 + Math.random() * 0.4,
            swingOffset: (Math.random() - 0.5) * 0.1
        });
    }
    for (var o = 0; o < orbits.length; o++) {
        orbits[o].speed = 0.4 + Math.random() * 1.8;
        orbits[o].direction = Math.random() > 0.5 ? 1 : -1;
        orbits[o].division = 1 + Math.floor(Math.random() * 3);
        orbits[o].probability = 0.5 + Math.random() * 0.45;
    }
    mgraphics.redraw();
}

function removeStar(id) {
    var filtered = [];
    for (var i = 0; i < stars.length; i++) {
        if (stars[i].id !== id) filtered.push(stars[i]);
    }
    stars = filtered;
    if (selectedStarId === id) selectedStarId = -1;
    mgraphics.redraw();
}

function clearStarsOnly() {
    stars = [];
    mgraphics.redraw();
}

function adjustRoot(delta) {
    rootNote = clamp(rootNote + delta, 24, 108);
    mgraphics.redraw();
}

function cycleScale() {
    scaleIndex = (scaleIndex + 1) % SCALE_MODES.length;
    mgraphics.redraw();
}

// --- Geometry helpers ---
function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

function pointInCircle(x, y, circle) {
    if (!circle) return false;
    var dx = x - circle.x;
    var dy = y - circle.y;
    return Math.sqrt(dx * dx + dy * dy) <= circle.radius;
}

function polarToXY(angle01, radius01, canvas) {
    var angle = angle01 * Math.PI * 2;
    var radius = radius01 * canvas.radius;
    return {
        x: canvas.x + Math.cos(angle) * radius,
        y: canvas.y + Math.sin(angle) * radius
    };
}

function xyToPolar(x, y, canvas) {
    var dx = x - canvas.x;
    var dy = y - canvas.y;
    var angle = Math.atan2(dy, dx);
    var radius = Math.sqrt(dx * dx + dy * dy) / canvas.radius;
    return { angle: wrap01(angle / (Math.PI * 2)), radius: radius };
}

function starColor(orbitId) {
    var palette = [
        [0.45, 0.75, 1],
        [0.95, 0.65, 0.35],
        [0.55, 0.9, 0.6],
        [0.9, 0.5, 0.8]
    ];
    return palette[orbitId % palette.length];
}

function midiToNoteName(note) {
    var names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var name = names[(note % 12 + 12) % 12];
    var octave = Math.floor(note / 12) - 1;
    return name + octave;
}

function cloneStar(star) {
    return {
        id: star.id,
        angle: star.angle,
        radius: star.radius,
        velocity: star.velocity,
        delay: star.delay,
        orbitId: star.orbitId,
        degree: star.degree,
        probability: star.probability,
        swingOffset: star.swingOffset
    };
}

function formatFloat(v) {
    return (Math.round(v * 100) / 100).toFixed(2);
}

// --- Preset IO ---
function getvalueof() {
    return {
        version: 1,
        stars: stars,
        orbits: orbits,
        rootNote: rootNote,
        scaleIndex: scaleIndex
    };
}

function setvalueof(v) {
    if (!v) return;
    if (v.stars && v.stars.length) {
        stars = [];
        for (var i = 0; i < v.stars.length; i++) {
            var s = v.stars[i];
            stars.push({
                id: s.id || nextStarId++,
                angle: wrap01(typeof s.angle === 'number' ? s.angle : Math.random()),
                radius: clamp(typeof s.radius === 'number' ? s.radius : 0.5, 0.12, 1),
                velocity: clamp(typeof s.velocity === 'number' ? s.velocity : 100, 1, 127),
                delay: clamp(typeof s.delay === 'number' ? Math.round(s.delay) : 0, 0, 16),
                orbitId: clamp(typeof s.orbitId === 'number' ? Math.round(s.orbitId) : 0, 0, orbits.length - 1),
                degree: clamp(typeof s.degree === 'number' ? Math.round(s.degree) : 0, 0, SCALE_MODES[scaleIndex].offsets.length - 1),
                probability: clamp(typeof s.probability === 'number' ? s.probability : 1, 0, 1),
                swingOffset: typeof s.swingOffset === 'number' ? s.swingOffset : 0
            });
            if (stars[stars.length - 1].id >= nextStarId) nextStarId = stars[stars.length - 1].id + 1;
        }
    }
    if (v.orbits) {
        for (var o = 0; o < orbits.length; o++) {
            var src = v.orbits[o];
            if (!src) continue;
            orbits[o].speed = clamp(typeof src.speed === 'number' ? src.speed : orbits[o].speed, 0.1, 3);
            orbits[o].direction = src.direction >= 0 ? 1 : -1;
            orbits[o].division = clamp(typeof src.division === 'number' ? Math.round(src.division) : orbits[o].division, 1, 4);
            orbits[o].probability = clamp(typeof src.probability === 'number' ? src.probability : orbits[o].probability, 0, 1);
        }
    }
    if (typeof v.rootNote === 'number') rootNote = clamp(Math.round(v.rootNote), 24, 108);
    if (typeof v.scaleIndex === 'number') scaleIndex = clamp(Math.round(v.scaleIndex), 0, SCALE_MODES.length - 1);
    mgraphics.redraw();
}

function notifydeleted() {
    if (ui) ui.dispose();
}
notifydeleted.local = 1;
