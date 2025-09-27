/*
 * seq09_orbit_garden.js  // Orbit Garden (Phase Trio)
 * 惑星リング上に 3 レーンのシーケンサーを配置し、それぞれの位相（発音タイミング）をドットでずらして再生する円形フェーズシーケンサー。
 * - 各レーンは 16 ステップのパターンと velocity を持ち、リング上の帯（Lane A/B/C）で編集。
 * - 彩色されたドットをドラッグして位相オフセット（0〜16 ステップ換算）を変更。Shift+クリックでレーンの有効/無効を切替。
 * - bang ごとにグローバルステップが進み、各レーンは offset 分だけ先行/遅延した位置でノートを発音する。
 */
autowatch = 1;

post("[seq09_orbit] Orbit Garden Phase Trio ready. Three lanes with draggable phase offsets.\n");
post("Controls: Click lane rings to toggle, Shift-drag adjusts velocity, Option clears cell. Drag coloured dots to set phase, Shift+Click dot toggles lane. Pitch +/- buttons per lane (Shift=±12). CLEAR resets, RANDOM scatters phases/patterns.\n");
post("[seq09_orbit] 3 レーンのフェーズリング。クリックでON/OFF、Shiftドラッグでベロシティ、Optionで消去。彩色ドットで位相をドラッグ、Shift+クリックでレーンON/OFF。ピッチは各レーンの±ボタンで調整（Shift=±12）。CLEARで初期化、RANDOMで位相とパターンをランダム化。\n");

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
// Config / Defaults
var NUM_STEPS = 16;
var PLANET_ROOT = 60; // C4
var STEP_SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
var LANE_RING_SPACING = 24;
var LANE_RING_THICKNESS = 14;
var LANE_HANDLE_SPACING = 18;

var LANE_DEFAULTS = [
    { name: 'LANE A', color: [0.42, 0.72, 1, 1], offset: 0.0, enabled: 1, noteOffset: 0 },
    { name: 'LANE B', color: [0.95, 0.62, 0.4, 1], offset: 0.33, enabled: 1, noteOffset: 5 },
    { name: 'LANE C', color: [0.6, 0.9, 0.6, 1], offset: 0.66, enabled: 1, noteOffset: 12 }
];

// ---------------------------------------------------------------------
// Data
var lanes = [];
var currentStep = 0;
var hoveredCell = null;
var hoveredHandle = -1;
var pointerState = null;

function defaultStepActive(laneIndex, stepIndex) {
    if (laneIndex === 0) return stepIndex % 4 === 0;
    if (laneIndex === 1) return (stepIndex + 2) % 8 === 0;
    return Math.random() > 0.7; // lane C sparse by default
}

function initLanes() {
    lanes = [];
    for (var i = 0; i < LANE_DEFAULTS.length; i++) {
        var spec = LANE_DEFAULTS[i];
        var lane = {
            id: i,
            name: spec.name,
            color: [spec.color[0], spec.color[1], spec.color[2], spec.color[3]],
            offset: wrap01(spec.offset || 0),
            enabled: spec.enabled ? 1 : 0,
            noteOffset: typeof spec.noteOffset === 'number' ? spec.noteOffset : 0,
            steps: []
        };
        for (var step = 0; step < NUM_STEPS; step++) {
            lane.steps.push({
                active: defaultStepActive(i, step) ? 1 : 0,
                velocity: 100
            });
        }
        lanes.push(lane);
    }
}
initLanes();

// ---------------------------------------------------------------------
// Layout cache
var layout = {
    planet: null,
    buttons: []
};

var BUTTON_DEFS = [
    { id: 'clear', label: 'CLEAR' },
    { id: 'random', label: 'RANDOM' }
];

var laneControls = [];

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
    var baseRadius = Math.min(width, height) * 0.32;
    layout.planet = {
        x: width * 0.42,
        y: height * 0.5,
        radius: Math.max(150, baseRadius)
    };

    layout.buttons = [];
    var buttonY = layout.planet.y + layout.planet.radius + 70;
    for (var i = 0; i < BUTTON_DEFS.length; i++) {
        layout.buttons.push({
            id: BUTTON_DEFS[i].id,
            label: BUTTON_DEFS[i].label,
            rect: { x: layout.planet.x - 160 + i * 90, y: buttonY, width: 80, height: 30 }
        });
    }
}

function laneRadius(index) {
    if (!layout.planet) return 0;
    return layout.planet.radius - index * LANE_RING_SPACING;
}

function handleRadius(index) {
    if (!layout.planet) return 0;
    return layout.planet.radius + 40 + index * LANE_HANDLE_SPACING;
}

function paint() {
    computeLayout();
    var size = mgraphics.size;
    mgraphics.set_source_rgba(0.04, 0.05, 0.08, 1);
    mgraphics.rectangle(0, 0, size[0], size[1]);
    mgraphics.fill();

    drawLabel("ORBIT GARDEN – PHASE TRIO", 40, 70, 22, [0.85, 0.92, 1, 1]);
    drawLabel("Three concentric lanes; drag dots to shift phase.", 40, 98, 12, [0.65, 0.74, 0.9, 0.85]);

    drawLaneRings();
    drawPhaseHandles();
    drawLegend();
    drawButtons();
}

function drawLaneRings() {
    var planet = layout.planet;
    if (!planet) return;
    var stepAngle = (Math.PI * 2) / NUM_STEPS;
    var labelBaseX = planet.x + planet.radius + 60;
    var labelSpacing = 42;
    var labelStartY = planet.y - ((lanes.length - 1) * labelSpacing) / 2;

    laneControls = [];
    for (var laneIndex = 0; laneIndex < lanes.length; laneIndex++) {
        var lane = lanes[laneIndex];
        var radius = laneRadius(laneIndex);
        if (radius <= 0) continue;

        // Base ring
        mgraphics.set_line_width(LANE_RING_THICKNESS);
        mgraphics.set_source_rgba(0.18, 0.2, 0.26, 0.6);
        mgraphics.arc(planet.x, planet.y, radius, 0, Math.PI * 2);
        mgraphics.stroke();

        // Active steps
        for (var step = 0; step < NUM_STEPS; step++) {
            var cell = lane.steps[step];
            if (!cell.active) continue;
            var displayNorm = wrap01((step / NUM_STEPS) - lane.offset);
            var angle = displayNorm * Math.PI * 2 - Math.PI / 2;
            var start = angle - stepAngle * 0.42;
            var end = angle + stepAngle * 0.42;
            var alpha = lane.enabled ? (0.55 + (cell.velocity / 127) * 0.4) : 0.15;
            mgraphics.set_line_width(LANE_RING_THICKNESS);
            mgraphics.set_source_rgba(lane.color[0], lane.color[1], lane.color[2], alpha);
            mgraphics.arc(planet.x, planet.y, radius, start, end);
            mgraphics.stroke();
        }

        // Hover highlight
        if (hoveredCell && hoveredCell.lane === laneIndex) {
            var hoverNorm = wrap01((hoveredCell.step / NUM_STEPS) - lane.offset);
            var hAngle = hoverNorm * Math.PI * 2 - Math.PI / 2;
            var hStart = hAngle - stepAngle * 0.48;
            var hEnd = hAngle + stepAngle * 0.48;
            mgraphics.set_line_width(LANE_RING_THICKNESS + 4);
            mgraphics.set_source_rgba(1, 1, 1, 0.18);
            mgraphics.arc(planet.x, planet.y, radius, hStart, hEnd);
            mgraphics.stroke();
        }

        // Lane labels
        var labelX = labelBaseX;
        var labelY = labelStartY + laneIndex * labelSpacing;
        drawLabel(lane.name, labelX, labelY, 11, [lane.color[0], lane.color[1], lane.color[2], lane.enabled ? 0.8 : 0.35]);

        var minusRect = { x: labelX + 86, y: labelY - 12, width: 18, height: 18 };
        var plusRect = { x: labelX + 112, y: labelY - 12, width: 18, height: 18 };
        laneControls[laneIndex] = { minus: minusRect, plus: plusRect };

        drawMiniButton('-', minusRect, lane.color, lane.enabled);
        drawMiniButton('+', plusRect, lane.color, lane.enabled);

        var pitchLabel = (lane.noteOffset >= 0 ? '+' : '') + lane.noteOffset;
        drawLabel('Pitch ' + pitchLabel, labelX, labelY + 16, 10, [0.75, 0.82, 0.95, 0.75]);
    }

    // Playhead indicator
    var playAngle = angleFromOffset(currentStep / NUM_STEPS);
    mgraphics.set_line_width(3);
    mgraphics.set_source_rgba(0.95, 0.45, 0.35, 0.6);
    mgraphics.arc(planet.x, planet.y, planet.radius + 18, playAngle - 0.05, playAngle + 0.05);
    mgraphics.stroke();
}

function drawPhaseHandles() {
    var planet = layout.planet;
    if (!planet) return;

    for (var i = 0; i < lanes.length; i++) {
        var lane = lanes[i];
        var radius = handleRadius(i);
        var angle = angleFromOffset(lane.offset);
        var sx = planet.x + Math.cos(angle) * radius;
        var sy = planet.y + Math.sin(angle) * radius;
        var baseAlpha = lane.enabled ? 0.24 : 0.08;

        mgraphics.set_line_width(2.2);
        mgraphics.set_source_rgba(lane.color[0], lane.color[1], lane.color[2], baseAlpha);
        mgraphics.arc(planet.x, planet.y, radius, angle - 0.25, angle + 0.25);
        mgraphics.stroke();

        mgraphics.set_source_rgba(lane.color[0], lane.color[1], lane.color[2], lane.enabled ? 1 : 0.35);
        mgraphics.arc(sx, sy, lane.enabled ? 11 : 8, 0, Math.PI * 2);
        mgraphics.fill();

        if (hoveredHandle === i) {
            mgraphics.set_source_rgba(1, 1, 1, 0.4);
            mgraphics.set_line_width(2);
            mgraphics.arc(sx, sy, 14, 0, Math.PI * 2);
            mgraphics.stroke();
        }

        drawLabel((lane.offset * NUM_STEPS).toFixed(1) + " st", sx - 20, sy + 26, 10, [0.75, 0.82, 0.95, 0.75]);
    }
}

function drawLegend() {
    var planet = layout.planet;
    if (!planet) return;
    drawLabel("Root: " + midiToName(PLANET_ROOT) + "  |  Phase offsets per lane", planet.x + planet.radius + 70, planet.y - planet.radius - 40, 11, [0.75, 0.82, 0.95, 0.75]);
    drawLabel("Click rings: toggle | Shift+Drag: velocity | Option: clear | Pitch ± buttons shift semitone (Shift=±12)", planet.x + planet.radius + 70, planet.y - planet.radius - 20, 10, [0.6, 0.7, 0.85, 0.7]);
}

function drawButtons() {
    for (var i = 0; i < layout.buttons.length; i++) {
        var btn = layout.buttons[i];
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

function drawMiniButton(label, rect, color, enabled) {
    var tint = color || [0.6, 0.7, 0.9, 1];
    var alpha = enabled ? (tint[3] !== undefined ? tint[3] : 0.85) : 0.3;
    mgraphics.set_source_rgba(0.18, 0.2, 0.26, 0.95);
    mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
    mgraphics.fill();
    mgraphics.set_source_rgba(tint[0], tint[1], tint[2], alpha);
    mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
    mgraphics.stroke();
    drawLabel(label, rect.x + 5, rect.y + rect.height - 5, 10, [0.92, 0.96, 1, enabled ? 0.95 : 0.5]);
}

// ---------------------------------------------------------------------
// Hit testing helpers
function hitButton(x, y) {
    for (var i = 0; i < layout.buttons.length; i++) {
        var rect = layout.buttons[i].rect;
        if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
            return layout.buttons[i];
        }
    }
    return null;
}

function hitPhaseHandle(x, y) {
    var planet = layout.planet;
    if (!planet) return -1;
    for (var i = 0; i < lanes.length; i++) {
        var radius = handleRadius(i);
        var angle = angleFromOffset(lanes[i].offset);
        var sx = planet.x + Math.cos(angle) * radius;
        var sy = planet.y + Math.sin(angle) * radius;
        var dist = Math.sqrt(Math.pow(x - sx, 2) + Math.pow(y - sy, 2));
        if (dist <= 14) return i;
    }
    return -1;
}

function hitLaneCell(x, y) {
    var planet = layout.planet;
    if (!planet) return null;
    var dx = x - planet.x;
    var dy = y - planet.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var angle = Math.atan2(dy, dx) + Math.PI / 2;
    angle = (angle + Math.PI * 2) % (Math.PI * 2);
    var norm = angle / (Math.PI * 2);

    for (var i = 0; i < lanes.length; i++) {
        var radius = laneRadius(i);
        var half = LANE_RING_THICKNESS * 0.6;
        if (dist >= radius - half && dist <= radius + half) {
            var sNorm = wrap01(norm + lanes[i].offset);
            var step = clamp(Math.floor(sNorm * NUM_STEPS), 0, NUM_STEPS - 1);
            return { lane: i, step: step };
        }
    }
    return null;
}

function setLaneVelocityFromPointer(laneIndex, stepIndex, pointerY) {
    var planet = layout.planet;
    if (!planet) return;
    var radius = laneRadius(laneIndex);
    var displayNorm = wrap01((stepIndex / NUM_STEPS) - lanes[laneIndex].offset);
    var angle = displayNorm * Math.PI * 2 - Math.PI / 2;
    var sx = planet.x + Math.cos(angle) * radius;
    var sy = planet.y + Math.sin(angle) * radius;
    var dy = sy - pointerY;
    var norm = clamp((dy / 70) + 0.5, 0, 1);
    lanes[laneIndex].steps[stepIndex].velocity = clamp(Math.round(40 + norm * 87), 1, 127);
    lanes[laneIndex].steps[stepIndex].active = 1;
}

function setLaneOffsetFromPointer(laneIndex, x, y) {
    var planet = layout.planet;
    if (!planet) return;
    var angle = Math.atan2(y - planet.y, x - planet.x);
    lanes[laneIndex].offset = offsetFromAngle(angle);
}

// ---------------------------------------------------------------------
// Interaction
function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var btn = hitButton(x, y);
    if (btn) {
        if (btn.id === 'clear') {
            clearLanes();
        } else if (btn.id === 'random') {
            randomizeLanes();
        }
        mgraphics.redraw();
        return;
    }

    var pitchCtrl = hitPitchControl(x, y);
    if (pitchCtrl) {
        var delta = shift ? 12 : 1;
        adjustLanePitch(pitchCtrl.lane, pitchCtrl.delta * delta);
        mgraphics.redraw();
        return;
    }

    var handleIndex = hitPhaseHandle(x, y);
    if (handleIndex >= 0) {
        if (shift) {
            lanes[handleIndex].enabled = lanes[handleIndex].enabled ? 0 : 1;
        } else {
            setLaneOffsetFromPointer(handleIndex, x, y);
            pointerState = { type: 'handle', lane: handleIndex };
        }
        mgraphics.redraw();
        return;
    }

    var cell = hitLaneCell(x, y);
    if (cell) {
        var lane = lanes[cell.lane];
        var step = lane.steps[cell.step];
        if (option) {
            step.active = 0;
            step.velocity = 100;
            pointerState = null;
        } else if (shift) {
            setLaneVelocityFromPointer(cell.lane, cell.step, y);
            pointerState = { type: 'lane', lane: cell.lane, mode: 'velocity' };
        } else {
            step.active = step.active ? 0 : 1;
            pointerState = step.active ? { type: 'lane', lane: cell.lane, mode: 'paint' } : null;
        }
        mgraphics.redraw();
        return;
    }

    pointerState = null;
}

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (!pointerState) return;
    if (pointerState.type === 'handle') {
        setLaneOffsetFromPointer(pointerState.lane, x, y);
    } else if (pointerState.type === 'lane') {
        var cell = hitLaneCell(x, y);
        if (!cell || cell.lane !== pointerState.lane) return;
        if (pointerState.mode === 'velocity') {
            setLaneVelocityFromPointer(cell.lane, cell.step, y);
        } else if (pointerState.mode === 'paint') {
            lanes[cell.lane].steps[cell.step].active = 1;
        }
    }
    mgraphics.redraw();
}

function handleIdle(x, y, but, cmd, shift, capslock, option, ctrl) {
    hoveredHandle = hitPhaseHandle(x, y);
    hoveredCell = hoveredHandle >= 0 ? null : hitLaneCell(x, y);
    mgraphics.redraw();
}

function handleIdleOut() {
    hoveredHandle = -1;
    hoveredCell = null;
    pointerState = null;
    mgraphics.redraw();
}

function handleDoubleClick(x, y) {
    var cell = hitLaneCell(x, y);
    if (!cell) return;
    lanes[cell.lane].steps[cell.step].active = 0;
    lanes[cell.lane].steps[cell.step].velocity = 100;
    mgraphics.redraw();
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
    for (var i = 0; i < lanes.length; i++) {
        triggerLane(i);
    }
    currentStep = (currentStep + 1) % NUM_STEPS;
    mgraphics.redraw();
}

function triggerLane(index) {
    var lane = lanes[index];
    if (!lane.enabled) return;
    var phaseSteps = lane.offset * NUM_STEPS;
    var position = (currentStep + phaseSteps) % NUM_STEPS;
    var stepIndex = Math.floor(position);
    var fractional = position - stepIndex;
    var cell = lane.steps[stepIndex];
    if (!cell || !cell.active) return;
    var baseDegree = STEP_SCALE[stepIndex % STEP_SCALE.length];
    var note = clamp(PLANET_ROOT + lane.noteOffset + baseDegree, 0, 127);
    var velocity = clamp(cell.velocity, 1, 127);
    var timing = stepIndex + fractional;
    outlet(0, [note, velocity, timing, index]);
}

// ---------------------------------------------------------------------
// Utilities
function randomizeLanes() {
    for (var i = 0; i < lanes.length; i++) {
        var lane = lanes[i];
        lane.offset = Math.random();
        lane.enabled = 1;
        for (var step = 0; step < NUM_STEPS; step++) {
            lane.steps[step].active = Math.random() > 0.6 ? 1 : 0;
            lane.steps[step].velocity = lane.steps[step].active ? (70 + Math.floor(Math.random() * 50)) : 100;
        }
    }
}

function adjustLanePitch(laneIndex, delta) {
    var lane = lanes[laneIndex];
    if (!lane) return;
    lane.noteOffset = clamp(lane.noteOffset + delta, -24, 24);
}

function clearLanes() {
    for (var i = 0; i < lanes.length; i++) {
        var lane = lanes[i];
        lane.enabled = lane.enabled ? 1 : 0;
        for (var step = 0; step < NUM_STEPS; step++) {
            lane.steps[step].active = 0;
            lane.steps[step].velocity = 100;
        }
    }
}

// ---------------------------------------------------------------------
// Preset IO
function getvalueof() {
    return {
        version: 3,
        lanes: lanes,
        currentStep: currentStep
    };
}

function setvalueof(v) {
    if (!v) return;
    if (v.lanes && v.lanes.length) {
        lanes = [];
        for (var i = 0; i < v.lanes.length; i++) {
            var src = v.lanes[i];
            var lane = {
                id: i,
                name: src.name || (LANE_DEFAULTS[i] ? LANE_DEFAULTS[i].name : 'LANE ' + (i + 1)),
                color: src.color && src.color.length >= 3 ? [src.color[0], src.color[1], src.color[2], src.color[3] || 1] : [0.5, 0.7, 0.9, 1],
                offset: wrap01(typeof src.offset === 'number' ? src.offset : (LANE_DEFAULTS[i] ? LANE_DEFAULTS[i].offset : 0)),
                enabled: src.enabled ? 1 : 0,
                noteOffset: typeof src.noteOffset === 'number' ? src.noteOffset : (LANE_DEFAULTS[i] ? LANE_DEFAULTS[i].noteOffset : 0),
                steps: []
            };
            if (src.steps && src.steps.length === NUM_STEPS) {
                for (var step = 0; step < NUM_STEPS; step++) {
                    var cell = src.steps[step];
                    lane.steps.push({
                        active: cell && cell.active ? 1 : 0,
                        velocity: clamp(cell && typeof cell.velocity === 'number' ? cell.velocity : 100, 1, 127)
                    });
                }
            } else {
                for (var step2 = 0; step2 < NUM_STEPS; step2++) {
                    lane.steps.push({ active: 0, velocity: 100 });
                }
            }
            lanes.push(lane);
        }
    } else {
        initLanes();
    }
    currentStep = typeof v.currentStep === 'number' ? clamp(Math.round(v.currentStep), 0, NUM_STEPS - 1) : currentStep;
    mgraphics.redraw();
}

function notifydeleted() {
    if (ui) ui.dispose();
}
notifydeleted.local = 1;

function hitPitchControl(x, y) {
    for (var i = 0; i < laneControls.length; i++) {
        var ctrl = laneControls[i];
        if (!ctrl) continue;
        if (pointInRect(x, y, ctrl.minus)) return { lane: i, delta: -1 };
        if (pointInRect(x, y, ctrl.plus)) return { lane: i, delta: 1 };
    }
    return null;
}

function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}
