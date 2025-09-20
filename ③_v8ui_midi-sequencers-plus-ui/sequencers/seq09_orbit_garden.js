/*
 * seq09_orbit_garden.js  // Orbit Garden Lite
 * 惑星リングにノートを植え、彩色された衛星ドットをドラッグして位相シフトを付けるシンプルな円形シーケンサー。
 * - Planet Core: 16 ステップのリング。クリックで ON/OFF、Shift+ドラッグで velocity を調整。
 * - Phase Satellites: 3 つのドットをリング周囲でドラッグして位相をずらす。Shift+クリックで衛星の有効/無効を切替。
 * - bang で Planet が進行し、衛星は設定した位相分だけ先行/遅延したタイミングで同じノートを鳴らす。
 */
autowatch = 1;

post("[seq09_orbit] Orbit Garden Lite. Bang advances base ring; phase dots shift timing.\n");
post("Controls: Click ring toggle, Shift-drag sets velocity. Drag coloured dots to change phase, Shift+Click dot toggles enable. CLEAR resets, RANDOM scrambles phases.\n");
post("[seq09_orbit] リング上でノートON/OFF、Shiftドラッグでベロシティ。彩色ドットをドラッグで位相調整、Shift+クリックで衛星ON/OFF。CLEARは初期化、RANDOMは位相を散らす。\n");

// ---------------------------------------------------------------------
// Helpers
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
        task.interval = interval || 50;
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

function drawLabel(text, x, y, size, color) {
    mgraphics.select_font_face("Arial", "normal", "normal");
    mgraphics.set_font_size(size || 12);
    color = color || [0.85, 0.92, 1, 1];
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.move_to(x, y);
    mgraphics.show_text(text);
}

function angleFromOffset(offset) {
    return offset * Math.PI * 2 - Math.PI / 2;
}

function offsetFromAngle(angle) {
    return wrap01((angle + Math.PI / 2) / (Math.PI * 2));
}

function midiToName(note) {
    var names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var name = names[(note % 12 + 12) % 12];
    var octave = Math.floor(note / 12) - 1;
    return name + octave;
}

// ---------------------------------------------------------------------
// Config
var NUM_STEPS = 16;
var PLANET_ROOT = 60; // C4
var STEP_SCALE = [0, 2, 4, 5, 7, 9, 11, 12]; // 8 要素のスケールを 2 周使用
var SATELLITE_COLORS = [
    [0.42, 0.72, 1, 1],
    [0.95, 0.62, 0.4, 1],
    [0.6, 0.9, 0.6, 1]
];

var BUTTON_DEFS = [
    { id: 'clear', label: 'CLEAR' },
    { id: 'random', label: 'RANDOM' }
];

// ---------------------------------------------------------------------
// Data
var planetSteps = [];
function initPlanet() {
    planetSteps = [];
    for (var i = 0; i < NUM_STEPS; i++) {
        planetSteps.push({ active: i % 4 === 0, velocity: 100 });
    }
}
initPlanet();

var satellites = [];
function defaultSatellites() {
    return [
        { id: 0, name: 'PHASE A', offset: 0.25, enabled: 1, velocityScale: 1.0 },
        { id: 1, name: 'PHASE B', offset: 0.5, enabled: 1, velocityScale: 0.85 },
        { id: 2, name: 'PHASE C', offset: 0.75, enabled: 0, velocityScale: 0.7 }
    ];
}

function initSatellites() {
    satellites = defaultSatellites();
}
initSatellites();

var currentStep = 0;
var hoveredStep = -1;
var hoveredSatellite = -1;
var pointerState = null;

// Layout cache
var layout = {
    planet: null,
    buttonRects: []
};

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
ui.createAnimator(function () { mgraphics.redraw(); }, 60);

// ---------------------------------------------------------------------
// Layout & Drawing
function computeLayout() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var planetRadius = Math.min(width, height) * 0.28;
    layout.planet = {
        x: width * 0.4,
        y: height * 0.5,
        radius: Math.max(140, planetRadius)
    };

    layout.buttonRects = [];
    var buttonY = layout.planet.y + layout.planet.radius + 60;
    for (var i = 0; i < BUTTON_DEFS.length; i++) {
        layout.buttonRects.push({
            id: BUTTON_DEFS[i].id,
            label: BUTTON_DEFS[i].label,
            rect: { x: layout.planet.x - 150 + i * 90, y: buttonY, width: 80, height: 30 }
        });
    }
}

function paint() {
    computeLayout();
    var size = mgraphics.size;
    mgraphics.set_source_rgba(0.04, 0.05, 0.08, 1);
    mgraphics.rectangle(0, 0, size[0], size[1]);
    mgraphics.fill();

    drawLabel("ORBIT GARDEN LITE", 40, 70, 24, [0.85, 0.92, 1, 1]);
    drawLabel("Drag coloured dots to shift phase. Shift+Click toggles dot.", 40, 100, 12, [0.65, 0.74, 0.9, 0.85]);

    drawPlanet();
    drawSatelliteHandles();
    drawLegend();
    drawButtons();
}

function drawPlanet() {
    var planet = layout.planet;
    if (!planet) return;

    mgraphics.set_source_rgba(0.1, 0.13, 0.2, 1);
    mgraphics.arc(planet.x, planet.y, planet.radius + 8, 0, Math.PI * 2);
    mgraphics.fill();

    mgraphics.set_line_width(2);
    mgraphics.set_source_rgba(0.35, 0.45, 0.65, 1);
    mgraphics.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
    mgraphics.stroke();

    for (var i = 0; i < NUM_STEPS; i++) {
        var angle = (i / NUM_STEPS) * Math.PI * 2 - Math.PI / 2;
        var x = planet.x + Math.cos(angle) * planet.radius;
        var y = planet.y + Math.sin(angle) * planet.radius;
        var step = planetSteps[i];
        var active = step.active;
        var velNorm = clamp(step.velocity / 127, 0, 1);
        var baseColor = active ? [0.45 + velNorm * 0.4, 0.75, 1, 1] : [0.25, 0.3, 0.4, 0.7];
        if (!active) velNorm = 0.5;

        mgraphics.set_source_rgba(baseColor[0], baseColor[1], baseColor[2], baseColor[3]);
        mgraphics.arc(x, y, active ? 10 : 6, 0, Math.PI * 2);
        mgraphics.fill();

        if (hoveredStep === i) {
            mgraphics.set_source_rgba(0.95, 0.6, 0.3, 0.6);
            mgraphics.arc(x, y, 14, 0, Math.PI * 2);
            mgraphics.stroke();
        }
    }

    var currentAngle = angleFromOffset(currentStep / NUM_STEPS);
    mgraphics.set_source_rgba(0.95, 0.45, 0.35, 0.6);
    mgraphics.set_line_width(3);
    mgraphics.arc(planet.x, planet.y, planet.radius + 16, currentAngle - 0.05, currentAngle + 0.05);
    mgraphics.stroke();
    mgraphics.set_line_width(1);
}

function drawSatelliteHandles() {
    var planet = layout.planet;
    if (!planet) return;
    var radius = planet.radius + 38;

    for (var i = 0; i < satellites.length; i++) {
        var sat = satellites[i];
        var color = SATELLITE_COLORS[i % SATELLITE_COLORS.length];
        var angle = angleFromOffset(sat.offset);
        var sx = planet.x + Math.cos(angle) * radius;
        var sy = planet.y + Math.sin(angle) * radius;

        mgraphics.set_source_rgba(color[0], color[1], color[2], sat.enabled ? 0.25 : 0.08);
        mgraphics.set_line_width(2);
        mgraphics.arc(planet.x, planet.y, radius, angle - 0.1, angle + 0.1);
        mgraphics.stroke();

        mgraphics.set_source_rgba(color[0], color[1], color[2], sat.enabled ? 1 : 0.3);
        mgraphics.arc(sx, sy, sat.enabled ? 11 : 8, 0, Math.PI * 2);
        mgraphics.fill();

        if (hoveredSatellite === i) {
            mgraphics.set_source_rgba(1, 1, 1, 0.4);
            mgraphics.arc(sx, sy, 14, 0, Math.PI * 2);
            mgraphics.stroke();
        }

        drawLabel(sat.name, sx - 24, sy + 24, 10, [color[0], color[1], color[2], sat.enabled ? 0.9 : 0.4]);
        drawLabel((sat.offset * NUM_STEPS).toFixed(1) + " st", sx - 20, sy + 36, 9, [0.75, 0.82, 0.95, 0.7]);
    }
}

function drawLegend() {
    var planet = layout.planet;
    if (!planet) return;
    var note = PLANET_ROOT;
    var stepName = midiToName(note);
    drawLabel("Root: " + stepName, planet.x + planet.radius + 60, planet.y - planet.radius - 40, 11, [0.75, 0.82, 0.95, 0.75]);
    drawLabel("Shift dots for phase offsets", planet.x + planet.radius + 60, planet.y - planet.radius - 20, 10, [0.6, 0.7, 0.85, 0.75]);
}

function drawButtons() {
    for (var i = 0; i < layout.buttonRects.length; i++) {
        var btn = layout.buttonRects[i];
        var rect = btn.rect;
        mgraphics.set_source_rgba(0.2, 0.24, 0.3, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.fill();
        mgraphics.set_source_rgba(0.35, 0.4, 0.48, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.stroke();
        drawLabel(btn.label, rect.x + 14, rect.y + 21, 11, [0.92, 0.96, 1, 0.95]);
    }
}

// ---------------------------------------------------------------------
// Pointer helpers
function hitSatelliteHandle(x, y) {
    var planet = layout.planet;
    if (!planet) return -1;
    var radius = planet.radius + 38;
    for (var i = 0; i < satellites.length; i++) {
        var angle = angleFromOffset(satellites[i].offset);
        var sx = planet.x + Math.cos(angle) * radius;
        var sy = planet.y + Math.sin(angle) * radius;
        var dist = Math.sqrt(Math.pow(x - sx, 2) + Math.pow(y - sy, 2));
        if (dist <= 16) return i;
    }
    return -1;
}

function hitPlanetStep(x, y) {
    var planet = layout.planet;
    if (!planet) return -1;
    var dx = x - planet.x;
    var dy = y - planet.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < planet.radius - 14 || dist > planet.radius + 14) return -1;
    var angle = Math.atan2(dy, dx) + Math.PI / 2;
    angle = (angle + Math.PI * 2) % (Math.PI * 2);
    var index = Math.floor(angle / (Math.PI * 2 / NUM_STEPS));
    return clamp(index, 0, NUM_STEPS - 1);
}

function hitButton(x, y) {
    for (var i = 0; i < layout.buttonRects.length; i++) {
        var rect = layout.buttonRects[i].rect;
        if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
            return layout.buttonRects[i];
        }
    }
    return null;
}

function setPlanetVelocityFromPointer(stepIdx, pointerY) {
    var planet = layout.planet;
    if (!planet) return;
    var angle = (stepIdx / NUM_STEPS) * Math.PI * 2 - Math.PI / 2;
    var sx = planet.x + Math.cos(angle) * planet.radius;
    var sy = planet.y + Math.sin(angle) * planet.radius;
    var dy = sy - pointerY;
    var norm = clamp((dy / 70) + 0.5, 0, 1);
    planetSteps[stepIdx].velocity = clamp(Math.round(40 + norm * 87), 1, 127);
    planetSteps[stepIdx].active = 1;
}

function setSatelliteOffsetFromPointer(index, x, y) {
    var planet = layout.planet;
    if (!planet) return;
    var angle = Math.atan2(y - planet.y, x - planet.x);
    var offset = offsetFromAngle(angle);
    satellites[index].offset = offset;
}

// ---------------------------------------------------------------------
// Interaction
function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var btn = hitButton(x, y);
    if (btn) {
        if (btn.id === 'clear') {
            initPlanet();
            initSatellites();
        } else if (btn.id === 'random') {
            randomizePhases();
        }
        mgraphics.redraw();
        return;
    }

    var satIndex = hitSatelliteHandle(x, y);
    if (satIndex >= 0) {
        if (shift) {
            satellites[satIndex].enabled = satellites[satIndex].enabled ? 0 : 1;
        } else {
            setSatelliteOffsetFromPointer(satIndex, x, y);
            pointerState = { type: 'satellite', index: satIndex };
        }
        mgraphics.redraw();
        return;
    }

    var stepIndex = hitPlanetStep(x, y);
    if (stepIndex >= 0) {
        if (option) {
            planetSteps[stepIndex].active = 0;
            planetSteps[stepIndex].velocity = 100;
            pointerState = null;
        } else if (shift) {
            setPlanetVelocityFromPointer(stepIndex, y);
            pointerState = { type: 'planet', mode: 'velocity' };
        } else {
            var wasActive = planetSteps[stepIndex].active ? 1 : 0;
            planetSteps[stepIndex].active = wasActive ? 0 : 1;
            pointerState = planetSteps[stepIndex].active ? { type: 'planet', mode: 'paint' } : null;
        }
        mgraphics.redraw();
        return;
    }

    pointerState = null;
}

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (!pointerState) return;
    if (pointerState.type === 'satellite') {
        setSatelliteOffsetFromPointer(pointerState.index, x, y);
    } else if (pointerState.type === 'planet') {
        var stepIndex = hitPlanetStep(x, y);
        if (stepIndex >= 0) {
            if (pointerState.mode === 'velocity') {
                setPlanetVelocityFromPointer(stepIndex, y);
            } else {
                planetSteps[stepIndex].active = 1;
            }
        }
    }
    mgraphics.redraw();
}

function handleIdle(x, y, but, cmd, shift, capslock, option, ctrl) {
    hoveredSatellite = hitSatelliteHandle(x, y);
    hoveredStep = hoveredSatellite >= 0 ? -1 : hitPlanetStep(x, y);
    mgraphics.redraw();
}

function handleIdleOut() {
    hoveredSatellite = -1;
    hoveredStep = -1;
    pointerState = null;
    mgraphics.redraw();
}

function handleDoubleClick(x, y) {
    var stepIndex = hitPlanetStep(x, y);
    if (stepIndex >= 0) {
        planetSteps[stepIndex].active = 0;
        planetSteps[stepIndex].velocity = 100;
        mgraphics.redraw();
    }
}

// ---------------------------------------------------------------------
// Transport
function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        mgraphics.redraw();
    }
}

function bang() {
    triggerLayer(-1, currentStep, 1.0, 0);

    for (var i = 0; i < satellites.length; i++) {
        var sat = satellites[i];
        if (!sat.enabled) continue;
        var phaseSteps = sat.offset * NUM_STEPS;
        var stepPos = (currentStep + phaseSteps) % NUM_STEPS;
        var stepIdx = Math.floor(stepPos);
        var fractional = stepPos - stepIdx;
        triggerLayer(sat.id, stepIdx, sat.velocityScale, fractional);
    }

    currentStep = (currentStep + 1) % NUM_STEPS;
    mgraphics.redraw();
}

function triggerLayer(layerId, stepIdx, velocityScale, fractional) {
    var step = planetSteps[stepIdx];
    if (!step || !step.active) return;
    var baseDegree = STEP_SCALE[stepIdx % STEP_SCALE.length];
    var note = clamp(PLANET_ROOT + baseDegree, 0, 127);
    var velocity = clamp(Math.round(step.velocity * velocityScale), 1, 127);
    var timing = typeof fractional === 'number' ? stepIdx + fractional : stepIdx;
    outlet(0, [note, velocity, timing, layerId]);
}

// ---------------------------------------------------------------------
// Utilities
function randomizePhases() {
    for (var i = 0; i < satellites.length; i++) {
        satellites[i].offset = Math.random();
        satellites[i].enabled = 1;
    }
}

// ---------------------------------------------------------------------
// Preset IO
function getvalueof() {
    return {
        version: 2,
        planetSteps: planetSteps,
        satellites: satellites,
        currentStep: currentStep
    };
}

function setvalueof(v) {
    if (!v) return;
    if (v.planetSteps && v.planetSteps.length === NUM_STEPS) {
        for (var i = 0; i < NUM_STEPS; i++) {
            var src = v.planetSteps[i];
            planetSteps[i].active = src && src.active ? 1 : 0;
            planetSteps[i].velocity = clamp(src && typeof src.velocity === 'number' ? src.velocity : 100, 1, 127);
        }
    }
    if (v.satellites && v.satellites.length) {
        satellites = [];
        for (var j = 0; j < v.satellites.length; j++) {
            var ssrc = v.satellites[j];
            satellites.push({
                id: j,
                name: ssrc.name || ('PHASE ' + String.fromCharCode(65 + j)),
                offset: wrap01(typeof ssrc.offset === 'number' ? ssrc.offset : 0),
                enabled: ssrc.enabled ? 1 : 0,
                velocityScale: typeof ssrc.velocityScale === 'number' ? clamp(ssrc.velocityScale, 0.1, 2) : 1.0
            });
        }
    } else {
        initSatellites();
    }
    currentStep = typeof v.currentStep === 'number' ? clamp(Math.round(v.currentStep), 0, NUM_STEPS - 1) : currentStep;
    mgraphics.redraw();
}

function notifydeleted() {
    if (ui) ui.dispose();
}
notifydeleted.local = 1;
