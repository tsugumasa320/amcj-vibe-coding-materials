/*
 * seq01_classic16.js
 * 16-step × 8-lane の基本MIDIシーケンサー。UI/Baseなどのヘルパーを内包する自立型スクリプト。
 * 使い方:
 *   1. MaxのjsuiオブジェクトにロードするとグリッドUIが表示される。
 *   2. inlet 0 に 1/0 を送ると内部状態の再生/停止フラグを切り替える。シーケンサーの前進は外部からの bang にのみ従う。
 *   3. グリッド上クリック/ドラッグでパターン編集。`getvalueof`/`setvalueof` でプリセット保存・復元が可能。
 */
autowatch = 1;

post("[seq01_classic16] Classic 16-step grid. External bang advances, msg_int 1 resets.\n");
post("Controls: Click toggle, Shift-drag paint, Cmd+Opt+Click solo, CLEAR/RANDOM buttons.\n");
post("[seq01_classic16] 16ステップ×8レーンの基本シーケンサー。bangで前進、msg_int 1でリセット。\n");
post("操作: クリックでON/OFF、Shiftドラッグで塗り、Cmd+Opt+クリックでソロ、CLEAR/RANDOMボタンあり。\n");

// --- Embedded helpers (no external includes) ---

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
        task.interval = interval || 40;
        task.repeat();
        this.animations.push(task);
        return task;
    };

    UIBase.prototype.cancelAnimations = function () {
        for (var i = 0; i < this.animations.length; i++) {
            this.animations[i].cancel();
        }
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

var sequencerCore = (function () {
    function createSequencer(options) {
        options = options || {};
        var steps = options.steps || 16;
        var lanes = options.lanes || 1;
        var attributes = options.attributes || ["active", "velocity"];
        var data = [];
        for (var step = 0; step < steps; step++) {
            data[step] = [];
            for (var lane = 0; lane < lanes; lane++) {
                data[step][lane] = defaultAttributes(attributes);
            }
        }
        return {
            steps: steps,
            lanes: lanes,
            attributes: attributes,
            data: data,
            listeners: {
                stepPlay: [],
                patternChange: []
            }
        };
    }

    function defaultAttributes(attrs) {
        var obj = {};
        for (var i = 0; i < attrs.length; i++) {
            var key = attrs[i];
            obj[key] = key === "active" ? 0 : 0;
            if (key === "velocity") obj[key] = 100;
        }
        return obj;
    }

    function toggle(sequencer, step, lane) {
        var cell = getCell(sequencer, step, lane);
        if (!cell) return;
        cell.active = cell.active ? 0 : 1;
        emit(sequencer, "patternChange", { type: "toggle", step: step, lane: lane, cell: cell });
    }

    function setAttribute(sequencer, step, lane, key, value) {
        var cell = getCell(sequencer, step, lane);
        if (!cell) return;
        cell[key] = value;
        emit(sequencer, "patternChange", { type: "attribute", step: step, lane: lane, key: key, value: value });
    }

    function getCell(sequencer, step, lane) {
        if (!sequencer || step < 0 || lane < 0) return null;
        if (step >= sequencer.steps || lane >= sequencer.lanes) return null;
        return sequencer.data[step][lane];
    }

    function on(sequencer, eventName, fn) {
        if (!sequencer.listeners[eventName]) {
            sequencer.listeners[eventName] = [];
        }
        sequencer.listeners[eventName].push(fn);
    }

    function emit(sequencer, eventName, payload) {
        var listeners = sequencer.listeners[eventName] || [];
        for (var i = 0; i < listeners.length; i++) {
            listeners[i](payload);
        }
    }

    function serialize(sequencer) {
        return JSON.stringify({
            steps: sequencer.steps,
            lanes: sequencer.lanes,
            attributes: sequencer.attributes,
            data: sequencer.data
        });
    }

    function deserialize(json) {
        var payload;
        try {
            payload = JSON.parse(json);
        } catch (e) {
            return null;
        }
        if (!payload) return null;
        var seq = createSequencer(payload);
        seq.data = payload.data || seq.data;
        return seq;
    }

    return {
        createSequencer: createSequencer,
        toggle: toggle,
        setAttribute: setAttribute,
        getCell: getCell,
        on: on,
        emit: emit,
        serialize: serialize,
        deserialize: deserialize
    };
})();

var UIComponents = {
    drawBackground: function (width, height, color) {
        color = color || [0.05, 0.05, 0.08, 1];
        mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
        mgraphics.rectangle(0, 0, width, height);
        mgraphics.fill();
    },
    drawLabel: function (text, x, y, size, color) {
        mgraphics.set_font_size(size || 12);
        mgraphics.select_font_face("Arial", "normal", "normal");
        color = color || [0.8, 0.8, 0.8, 1];
        mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
        mgraphics.move_to(x, y);
        mgraphics.show_text(text);
    }
};

var drawBackground = (UIComponents && UIComponents.drawBackground) ? UIComponents.drawBackground : function (width, height, color) {
    color = color || [0, 0, 0, 1];
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
};

var drawLabel = (UIComponents && UIComponents.drawLabel) ? UIComponents.drawLabel : function (text, x, y, size, color) {
    mgraphics.set_font_size(size || 12);
    color = color || [1, 1, 1, 1];
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.move_to(x, y);
    mgraphics.show_text(text);
};

var ui = new UIBase(this);
ui.init({ autofill: 0, relativeCoords: 0 });

var sequencer = sequencerCore.createSequencer({
    steps: 16,
    lanes: 8,
    attributes: ["active", "velocity"]
});

var noteMappings = [
    { note: 60, name: "C3" },
    { note: 62, name: "D3" },
    { note: 64, name: "E3" },
    { note: 65, name: "F3" },
    { note: 67, name: "G3" },
    { note: 69, name: "A3" },
    { note: 71, name: "B3" },
    { note: 72, name: "C4" }
];

var colorScheme = {
    bg: [0.05, 0.05, 0.08, 1],
    grid: [0.2, 0.2, 0.25, 1],
    gridLine: [0.3, 0.3, 0.35, 0.5],
    stepOff: [0.15, 0.15, 0.2, 1],
    stepOn: [0.3, 0.7, 1, 1],
    stepActive: [1, 0.9, 0.3, 1],
    playhead: [1, 0.3, 0.3, 0.8],
    text: [0.8, 0.8, 0.8, 1],
    hover: [0.4, 0.4, 0.5, 1],
    velocity: [0.8, 0.3, 0.3, 1]
};

var currentStep = 0; // next step to trigger
var displayStep = 0; // step currently highlighted / most recently triggered
var hoveredStep = -1;
var hoveredRow = -1;
var selectedStep = -1;
var selectedRow = -1;
var stepWidth = 0;
var stepHeight = 0;
var gridLeft = 60;
var gridTop = 80;
var gridRight = 20;
var gridBottom = 60;
var flashTimers = [];

for (var i = 0; i < sequencer.steps; i++) {
    flashTimers[i] = 0;
}

function resizeFlashTimers() {
    flashTimers = [];
    for (var i = 0; i < sequencer.steps; i++) {
        flashTimers[i] = 0;
    }
    currentStep = currentStep % sequencer.steps;
    displayStep = displayStep % sequencer.steps;
}

ui.registerPointerHandlers({
    onclick: handleClick,
    ondrag: handleDrag,
    onidle: handleIdle,
    onidleout: handleIdleOut,
    ondblclick: handleDoubleClick,
    onresize: handleResize
});

var animTask = ui.createAnimator(animate, 50);

function animate() {
    for (var i = 0; i < flashTimers.length; i++) {
        if (flashTimers[i] > 0) {
            flashTimers[i] -= 0.05;
        }
    }
    mgraphics.redraw();
}

function triggerStep(step) {
    var data = sequencer.data[step];

    for (var lane = 0; lane < sequencer.lanes; lane++) {
        var cell = data[lane];
        if (cell.active) {
            var note = noteMappings[lane % noteMappings.length].note;
            var velocity = Math.max(1, Math.min(127, cell.velocity || 100));
            outlet(0, [note, velocity, step, lane]);
        }
    }
}

function paint() {
    var viewsize = mgraphics.size;
    var width = viewsize[0];
    var height = viewsize[1];

    drawBackground(width, height, colorScheme.bg);

    var gridWidth = width - gridLeft - gridRight;
    var gridHeight = height - gridTop - gridBottom;
    stepWidth = gridWidth / sequencer.steps;
    stepHeight = gridHeight / sequencer.lanes;

    // Title
    drawLabel("CLASSIC 16 SEQUENCER", gridLeft, 30, 18, colorScheme.text);

    mgraphics.set_font_size(12);
    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.6);
    mgraphics.move_to(width - 120, 40);
    mgraphics.show_text("STEP: " + (displayStep + 1));

    // Grid background
    mgraphics.set_source_rgba(colorScheme.grid[0], colorScheme.grid[1], colorScheme.grid[2], colorScheme.grid[3]);
    mgraphics.rectangle(gridLeft, gridTop, gridWidth, gridHeight);
    mgraphics.fill();

    var playheadX = gridLeft + displayStep * stepWidth;
    for (var i = 3; i > 0; i--) {
        var alpha = 0.1 * (4 - i) / 4;
        mgraphics.set_source_rgba(colorScheme.playhead[0], colorScheme.playhead[1], colorScheme.playhead[2], alpha);
        mgraphics.rectangle(playheadX - i, gridTop, stepWidth + i * 2, gridHeight);
        mgraphics.fill();
    }
    mgraphics.set_line_width(2);
    mgraphics.set_source_rgba(colorScheme.playhead[0], colorScheme.playhead[1], colorScheme.playhead[2], colorScheme.playhead[3]);
    mgraphics.move_to(playheadX + stepWidth / 2, gridTop - 10);
    mgraphics.line_to(playheadX + stepWidth / 2, gridTop + gridHeight + 10);
    mgraphics.stroke();

    // Vertical lines & steps
    for (var step = 0; step < sequencer.steps; step++) {
        var x = gridLeft + step * stepWidth;
        mgraphics.set_font_size(10);
        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.6);
        var stepNum = (step + 1).toString();
        var textWidth = mgraphics.text_measure(stepNum)[0];
        mgraphics.move_to(x + stepWidth / 2 - textWidth / 2, gridTop - 5);
        mgraphics.show_text(stepNum);

        mgraphics.set_line_width(step % 4 === 0 ? 2 : 1);
        var lineAlpha = step % 4 === 0 ? 0.8 : colorScheme.gridLine[3];
        mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], lineAlpha);
        mgraphics.move_to(x, gridTop);
        mgraphics.line_to(x, gridTop + gridHeight);
        mgraphics.stroke();

        for (var lane = 0; lane < sequencer.lanes; lane++) {
            var y = gridTop + lane * stepHeight;
            var cell = sequencer.data[step][lane];
            var isActive = cell.active;
            var isHovered = (hoveredStep === step && hoveredRow === lane);
            var isCurrent = (displayStep === step);

            if (isHovered) {
                mgraphics.set_source_rgba(colorScheme.hover[0], colorScheme.hover[1], colorScheme.hover[2], colorScheme.hover[3]);
            } else if (isActive) {
                if (isCurrent && flashTimers[step] > 0) {
                    var flash = Math.sin(flashTimers[step] * Math.PI) * 0.5;
                    mgraphics.set_source_rgba(
                        colorScheme.stepActive[0],
                        colorScheme.stepActive[1],
                        colorScheme.stepActive[2],
                        colorScheme.stepActive[3] * (0.5 + flash)
                    );
                } else {
                    mgraphics.set_source_rgba(colorScheme.stepOn[0], colorScheme.stepOn[1], colorScheme.stepOn[2], colorScheme.stepOn[3]);
                }
            } else {
                mgraphics.set_source_rgba(colorScheme.stepOff[0], colorScheme.stepOff[1], colorScheme.stepOff[2], colorScheme.stepOff[3]);
            }

            var padding = 2;
            mgraphics.rectangle(x + padding, y + padding, stepWidth - padding * 2, stepHeight - padding * 2);
            mgraphics.fill();

            if (isActive) {
                var velHeight = (stepHeight - padding * 4) * (cell.velocity / 127);
                mgraphics.set_source_rgba(colorScheme.velocity[0], colorScheme.velocity[1], colorScheme.velocity[2], 0.6);
                mgraphics.rectangle(x + padding + 2, y + stepHeight - padding - velHeight, 4, velHeight);
                mgraphics.fill();

                if (isHovered) {
                    mgraphics.set_font_size(8);
                    mgraphics.set_source_rgba(1, 1, 1, 0.8);
                    mgraphics.move_to(x + stepWidth / 2 - 10, y + stepHeight / 2 + 3);
                    mgraphics.show_text("v" + cell.velocity);
                }
            }
        }
    }

    // Horizontal grid lines
    mgraphics.set_line_width(1);
    for (var lane = 0; lane <= sequencer.lanes; lane++) {
        var lineY = gridTop + lane * stepHeight;
        mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], colorScheme.gridLine[3]);
        mgraphics.move_to(gridLeft, lineY);
        mgraphics.line_to(gridLeft + gridWidth, lineY);
        mgraphics.stroke();
    }

    // Note labels
    mgraphics.set_font_size(11);
    for (var lane = 0; lane < sequencer.lanes; lane++) {
        var labelY = gridTop + lane * stepHeight + stepHeight / 2 + 4;
        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], colorScheme.text[3]);
        mgraphics.move_to(10, labelY);
        mgraphics.show_text(noteMappings[lane].name);
        mgraphics.set_font_size(9);
        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.5);
        mgraphics.move_to(35, labelY);
        mgraphics.show_text("(" + noteMappings[lane].note + ")");
    }

    // Buttons
    var buttonY = height - 40;
    drawButton(gridLeft, buttonY, 60, 25, "CLEAR", [0.8, 0.2, 0.2, 1]);
    drawButton(gridLeft + 70, buttonY, 60, 25, "RANDOM", [0.2, 0.6, 0.8, 1]);

    mgraphics.set_font_size(10);
    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.5);
    mgraphics.move_to(gridLeft + 150, buttonY + 15);
    mgraphics.show_text("Click: Toggle | Shift+Drag: Velocity | Cmd+Opt+Click: Solo Column");
}

function drawButton(x, y, w, h, label, color) {
    mgraphics.set_source_rgba(color[0] * 0.3, color[1] * 0.3, color[2] * 0.3, 1);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.fill();

    mgraphics.set_line_width(1);
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.rectangle(x, y, w, h);
    mgraphics.stroke();

    mgraphics.set_font_size(10);
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    var textWidth = mgraphics.text_measure(label)[0];
    mgraphics.move_to(x + w / 2 - textWidth / 2, y + h / 2 + 3);
    mgraphics.show_text(label);
}

function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var buttonY = height - 40;

    if (y >= buttonY && y <= buttonY + 25) {
        if (x >= gridLeft && x <= gridLeft + 60) {
            clearPattern();
            return;
        }
        if (x >= gridLeft + 70 && x <= gridLeft + 130) {
            randomizePattern();
            return;
        }
    }

    if (insideGrid(x, y)) {
        var pos = gridPosition(x, y);
        if (cmd && option) {
            soloCell(pos.step, pos.lane);
        } else if (shift) {
            adjustVelocity(pos.step, pos.lane, y);
        } else {
            sequencerCore.toggle(sequencer, pos.step, pos.lane);
        }
        selectedStep = pos.step;
        selectedRow = pos.lane;
        mgraphics.redraw();
    }
}
handleClick.local = 1;

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (!insideGrid(x, y)) return;
    var pos = gridPosition(x, y);
    if (pos.step !== selectedStep || pos.lane !== selectedRow) {
        if (shift) {
            adjustVelocity(pos.step, pos.lane, y);
        } else {
            sequencerCore.setAttribute(sequencer, pos.step, pos.lane, "active", 1);
        }
        selectedStep = pos.step;
        selectedRow = pos.lane;
        mgraphics.redraw();
    }
}
handleDrag.local = 1;

function handleIdle(x, y) {
    if (insideGrid(x, y)) {
        var pos = gridPosition(x, y);
        if (pos.step !== hoveredStep || pos.lane !== hoveredRow) {
            hoveredStep = pos.step;
            hoveredRow = pos.lane;
            mgraphics.redraw();
        }
    } else if (hoveredStep !== -1 || hoveredRow !== -1) {
        hoveredStep = -1;
        hoveredRow = -1;
        mgraphics.redraw();
    }
}
handleIdle.local = 1;

function handleIdleOut() {
    hoveredStep = -1;
    hoveredRow = -1;
    mgraphics.redraw();
}
handleIdleOut.local = 1;

function handleDoubleClick(x, y) {
    if (!insideGrid(x, y)) return;
    var pos = gridPosition(x, y);
    for (var lane = 0; lane < sequencer.lanes; lane++) {
        sequencerCore.setAttribute(sequencer, pos.step, lane, "active", 0);
    }
    mgraphics.redraw();
}
handleDoubleClick.local = 1;

function handleResize() {
    mgraphics.redraw();
}
handleResize.local = 1;

function insideGrid(x, y) {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var gridWidth = width - gridLeft - gridRight;
    var gridHeight = height - gridTop - gridBottom;

    return x >= gridLeft && x <= gridLeft + gridWidth && y >= gridTop && y <= gridTop + gridHeight;
}

function gridPosition(x, y) {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var gridWidth = width - gridLeft - gridRight;
    var gridHeight = height - gridTop - gridBottom;

    var step = Math.max(0, Math.min(sequencer.steps - 1, Math.floor((x - gridLeft) / (gridWidth / sequencer.steps))));
    var lane = Math.max(0, Math.min(sequencer.lanes - 1, Math.floor((y - gridTop) / (gridHeight / sequencer.lanes))));
    return { step: step, lane: lane };
}

function adjustVelocity(step, lane, y) {
    var size = mgraphics.size;
    var height = size[1];
    var gridHeight = height - gridTop - gridBottom;
    var localY = Math.max(0, Math.min(gridHeight, y - gridTop));
    var normalized = 1 - (localY / gridHeight);
    var velocity = Math.max(1, Math.min(127, Math.round(normalized * 127)));
    sequencerCore.setAttribute(sequencer, step, lane, "active", 1);
    sequencerCore.setAttribute(sequencer, step, lane, "velocity", velocity);
}

function soloCell(step, lane) {
    for (var s = 0; s < sequencer.steps; s++) {
        for (var l = 0; l < sequencer.lanes; l++) {
            sequencerCore.setAttribute(sequencer, s, l, "active", (s === step && l === lane) ? 1 : 0);
        }
    }
}

function clearPattern() {
    for (var step = 0; step < sequencer.steps; step++) {
        for (var lane = 0; lane < sequencer.lanes; lane++) {
            sequencerCore.setAttribute(sequencer, step, lane, "active", 0);
            sequencerCore.setAttribute(sequencer, step, lane, "velocity", 100);
        }
    }
    mgraphics.redraw();
}

function randomizePattern() {
    for (var step = 0; step < sequencer.steps; step++) {
        for (var lane = 0; lane < sequencer.lanes; lane++) {
            var active = Math.random() > 0.7 ? 1 : 0;
            sequencerCore.setAttribute(sequencer, step, lane, "active", active);
            if (active) {
                sequencerCore.setAttribute(sequencer, step, lane, "velocity", 60 + Math.floor(Math.random() * 67));
            }
        }
    }
    mgraphics.redraw();
}

function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        displayStep = 0;
    }
}

function bang() {
    var stepToPlay = currentStep;
    triggerStep(stepToPlay);
    flashTimers[stepToPlay] = 1;
    displayStep = stepToPlay;
    currentStep = (currentStep + 1) % sequencer.steps;
    mgraphics.redraw();
}

function getvalueof() {
    return {
        steps: sequencer.steps,
        lanes: sequencer.lanes,
        attributes: sequencer.attributes,
        data: sequencer.data
    };
}

function setvalueof(v) {
    var loaded = null;
    if (typeof v === "string") {
        loaded = sequencerCore.deserialize(v);
    } else if (v && v.data) {
        try {
            loaded = sequencerCore.deserialize(JSON.stringify(v));
        } catch (e) {
            loaded = null;
        }
    } else if (v && v.sequence && v.velocities) {
        var steps = v.sequence.length;
        var lanes = v.sequence[0] ? v.sequence[0].length : sequencer.lanes;
        loaded = sequencerCore.createSequencer({
            steps: steps,
            lanes: lanes,
            attributes: ["active", "velocity"]
        });
        for (var step = 0; step < steps; step++) {
            for (var lane = 0; lane < lanes; lane++) {
                var active = v.sequence[step][lane] > 0 ? 1 : 0;
                var velocity = v.velocities[step][lane] || 100;
                sequencerCore.setAttribute(loaded, step, lane, "active", active);
                sequencerCore.setAttribute(loaded, step, lane, "velocity", velocity);
            }
        }
    }
    if (loaded) {
        sequencer = loaded;
        resizeFlashTimers();
    }
    mgraphics.redraw();
}

function notifydeleted() {
    if (ui) ui.dispose();
}

notifydeleted.local = 1;
