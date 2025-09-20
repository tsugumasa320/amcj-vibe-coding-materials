/*
 * seq10_tetrogroove.js
 * TetroGroove Sequencer – drop neon tetrominoes, build grooves, and drive MIDI synths.
 * bang advances the timeline and emits `[note, velocity, step, layerId]` for the filled cells.
 */
autowatch = 1;

post("[seq10_tetro] TetroGroove Sequencer ready. Bang advances timeline, tetromino layers emit MIDI.\n");
post("Controls: Use buttons or click board to move pieces. Shift adjusts velocity while dragging. Option clears pieces.\n");
post("[seq10_tetro] テトリス風にブロックを積んでMIDIパターンを作ります。\n");
post("操作: ボタンで左右/回転/ドロップ、リングの列がノート化。ライン消しでエフェクト発動。\n");

// -----------------------------------------------------------------------------
// Helper base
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

function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

function drawLabel(text, x, y, size, color) {
    mgraphics.select_font_face("Arial", "normal", "normal");
    mgraphics.set_font_size(size || 12);
    color = color || [0.85, 0.95, 1, 1];
    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);
    mgraphics.move_to(x, y);
    mgraphics.show_text(text);
}

// -----------------------------------------------------------------------------
// Config
var COLS = 16;
var ROWS = 12;
var NUM_STEPS = COLS;
var SCALE = [0, 2, 4, 5, 7, 9, 11, 12];

var colorDefs = [
    { id: 'neon', label: 'NEON', color: [0.35, 0.85, 1], base: 72, channel: 1 }
];

var shapes = [
    { name: 'I', rotations: [
        [[-1, 0], [0, 0], [1, 0], [2, 0]],
        [[0, -1], [0, 0], [0, 1], [0, 2]],
        [[-1, 1], [0, 1], [1, 1], [2, 1]],
        [[1, -1], [1, 0], [1, 1], [1, 2]]
    ]},
    { name: 'O', rotations: [
        [[0, 0], [1, 0], [0, 1], [1, 1]],
        [[0, 0], [1, 0], [0, 1], [1, 1]],
        [[0, 0], [1, 0], [0, 1], [1, 1]],
        [[0, 0], [1, 0], [0, 1], [1, 1]]
    ]},
    { name: 'T', rotations: [
        [[-1, 0], [0, 0], [1, 0], [0, 1]],
        [[0, -1], [0, 0], [0, 1], [1, 0]],
        [[-1, 0], [0, 0], [1, 0], [0, -1]],
        [[0, -1], [0, 0], [0, 1], [-1, 0]]
    ]},
    { name: 'L', rotations: [
        [[-1, 0], [0, 0], [1, 0], [1, 1]],
        [[0, -1], [0, 0], [0, 1], [1, -1]],
        [[-1, -1], [-1, 0], [0, 0], [1, 0]],
        [[-1, 1], [0, -1], [0, 0], [0, 1]]
    ]},
    { name: 'Z', rotations: [
        [[-1, 0], [0, 0], [0, 1], [1, 1]],
        [[0, -1], [0, 0], [1, 0], [1, 1]],
        [[-1, -1], [0, -1], [0, 0], [1, 0]],
        [[-1, 0], [-1, 1], [0, 0], [0, -1]]
    ]}
];

// -----------------------------------------------------------------------------
// Game state
var board = [];
var lineFlashTimers = [];
var currentPiece = null;
var nextShapeIndex = 0;
var currentStep = 0;
var stepDirection = 1;
var highlightPhase = 0;

function initBoard() {
    board = [];
    lineFlashTimers = [];
    for (var r = 0; r < ROWS; r++) {
        board.push(new Array(COLS).fill(null));
        lineFlashTimers.push(0);
    }
}
initBoard();

function randomShapeIndex() {
    return Math.floor(Math.random() * shapes.length);
}

function spawnPiece() {
    if (currentPiece) return;
    var shapeIndex = nextShapeIndex || randomShapeIndex();
    nextShapeIndex = randomShapeIndex();
    currentPiece = {
        shapeIndex: shapeIndex,
        rotation: 0,
        x: Math.floor(COLS / 2) - 2,
        y: -3,
        layer: 0,
        color: colorDefs[0].color
    };
    if (!canMove(currentPiece, 0, 0, 0)) {
        initBoard();
        currentPiece = null;
    }
}

function getShapeCoords(piece, rotOffset) {
    var shape = shapes[piece.shapeIndex];
    var rot = (piece.rotation + rotOffset + shape.rotations.length) % shape.rotations.length;
    return shape.rotations[rot];
}

function canMove(piece, dx, dy, rotOffset) {
    var cells = getShapeCoords(piece, rotOffset);
    for (var i = 0; i < cells.length; i++) {
        var cx = piece.x + cells[i][0] + dx;
        var cy = piece.y + cells[i][1] + dy;
        if (cx < 0 || cx >= COLS) return false;
        if (cy >= ROWS) return false;
        if (cy >= 0 && board[cy][cx]) return false;
    }
    return true;
}

function movePiece(dx, dy) {
    if (!currentPiece) return false;
    if (canMove(currentPiece, dx, dy, 0)) {
        currentPiece.x += dx;
        currentPiece.y += dy;
        return true;
    }
    return false;
}

function rotatePieceCW() {
    if (!currentPiece) return;
    var offsets = [0, -1, 1, -2, 2];
    for (var i = 0; i < offsets.length; i++) {
        if (canMove(currentPiece, offsets[i], 0, 1)) {
            currentPiece.x += offsets[i];
            currentPiece.rotation = (currentPiece.rotation + 1) % shapes[currentPiece.shapeIndex].rotations.length;
            return;
        }
    }
}

function rotatePieceCCW() {
    if (!currentPiece) return;
    var offsets = [0, 1, -1, 2, -2];
    for (var i = 0; i < offsets.length; i++) {
        if (canMove(currentPiece, offsets[i], 0, -1)) {
            currentPiece.x += offsets[i];
            var len = shapes[currentPiece.shapeIndex].rotations.length;
            currentPiece.rotation = (currentPiece.rotation - 1 + len) % len;
            return;
        }
    }
}

function hardDrop() {
    if (!currentPiece) return;
    while (movePiece(0, 1)) {}
    lockPiece();
}

function softDrop() {
    if (!movePiece(0, 1)) lockPiece();
}

function lockPiece() {
    if (!currentPiece) return;
    var cells = getShapeCoords(currentPiece, 0);
    var color = colorDefs[currentPiece.layer].color;
    for (var i = 0; i < cells.length; i++) {
        var cx = currentPiece.x + cells[i][0];
        var cy = currentPiece.y + cells[i][1];
        if (cy < 0) continue;
        board[cy][cx] = {
            layer: currentPiece.layer,
            velocity: 80 + Math.floor(Math.random() * 40),
            color: color.slice()
        };
    }
    clearLines();
    currentPiece = null;
}

function clearLines() {
    var cleared = 0;
    for (var row = ROWS - 1; row >= 0; row--) {
        var full = true;
        for (var col = 0; col < COLS; col++) {
            if (!board[row][col]) { full = false; break; }
        }
        if (full) {
            board.splice(row, 1);
            board.unshift(new Array(COLS).fill(null));
            lineFlashTimers.splice(row, 1);
            lineFlashTimers.unshift(1.0);
            cleared++;
            row++;
        }
    }
    if (cleared > 0) {
        flashBoard();
    }
}

function flashBoard() {
    for (var row = 0; row < ROWS; row++) {
        for (var col = 0; col < COLS; col++) {
            if (board[row][col]) {
                board[row][col].velocity = clamp(board[row][col].velocity + 20, 1, 127);
            }
        }
        lineFlashTimers[row] = Math.max(lineFlashTimers[row], 0.6);
    }
}

function updateLineFlashes() {
    for (var row = 0; row < ROWS; row++) {
        if (lineFlashTimers[row] > 0) lineFlashTimers[row] = Math.max(0, lineFlashTimers[row] - 0.07);
    }
}

function emitNotesForColumn(colIndex) {
    for (var row = 0; row < ROWS; row++) {
        var cell = board[row][colIndex];
        if (!cell) continue;
        var def = colorDefs[cell.layer];
        var base = def.base;
        var inverted = ROWS - row - 1;
        var scaleIdx = inverted % SCALE.length;
        var octave = Math.floor(inverted / SCALE.length);
        var note = clamp(base + SCALE[scaleIdx] + octave * 12, 0, 127);
        var velocity = clamp(cell.velocity, 1, 127);
        outlet(0, [note, velocity, colIndex, cell.layer]);
    }
}

// -----------------------------------------------------------------------------
// Rendering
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
ui.createAnimator(function () { mgraphics.redraw(); }, 50);

var layout = {
    board: null,
    pieceButtons: [],
    eventButtons: []
};

var pieceButtons = [
    { id: 'left', label: 'LEFT' },
    { id: 'right', label: 'RIGHT' },
    { id: 'rotateL', label: 'ROT ◀' },
    { id: 'rotateR', label: 'ROT ▶' },
    { id: 'soft', label: 'SOFT' },
    { id: 'hard', label: 'DROP' }
];

var eventButtons = [
    { id: 'flash', label: 'FLASH' },
    { id: 'spin', label: 'SPIN' },
    { id: 'clear', label: 'CLEAR' }
];

function computeLayout() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];

    var boardWidth = Math.max(360, width * 0.48);
    var boardHeight = boardWidth * (ROWS / COLS);
    boardHeight = Math.min(boardHeight, height * 0.68);

    layout.board = {
        x: Math.max(width * 0.5 - boardWidth / 2, 180),
        y: Math.max(150, height * 0.22),
        width: boardWidth,
        height: boardHeight
    };

    layout.pieceButtons = [];
    var px = Math.max(40, layout.board.x - 150);
    var py = layout.board.y + 40;
    for (var i = 0; i < pieceButtons.length; i++) {
        layout.pieceButtons.push({
            id: pieceButtons[i].id,
            rect: { x: px, y: py + i * 60, width: 120, height: 50 },
            label: pieceButtons[i].label
        });
    }

    layout.eventButtons = [];
    var ex = layout.board.x + layout.board.width + 30;
    var ey = layout.board.y + 40;
    for (var e = 0; e < eventButtons.length; e++) {
        layout.eventButtons.push({
            id: eventButtons[e].id,
            rect: { x: ex, y: ey + e * 70, width: 120, height: 50 },
            label: eventButtons[e].label
        });
    }
}

function paint() {
    computeLayout();
    updateLineFlashes();
    var size = mgraphics.size;
    mgraphics.set_source_rgba(0.02, 0.03, 0.06, 1);
    mgraphics.rectangle(0, 0, size[0], size[1]);
    mgraphics.fill();

    drawLabel("TETROGROOVE", 40, 60, 24, [0.85, 0.95, 1, 1]);
    drawLabel("Drop neon blocks – each column becomes a step", 40, 88, 12, [0.6, 0.78, 0.95, 0.9]);

    highlightPhase = (highlightPhase + 0.25) % (Math.PI * 2);
    highlightAlpha = 0.25 + 0.25 * Math.sin(highlightPhase);

    drawBoard();
    drawPieceButtons();
    drawEventButtons();
}

function drawBoard() {
    var boardRect = layout.board;
    var cellW = boardRect.width / COLS;
    var cellH = boardRect.height / ROWS;
    mgraphics.set_source_rgba(0.08, 0.12, 0.2, 1);
    mgraphics.rectangle(boardRect.x, boardRect.y, boardRect.width, boardRect.height);
    mgraphics.fill();

    for (var row = 0; row <= ROWS; row++) {
        var y = boardRect.y + row * cellH;
        mgraphics.set_source_rgba(0.2, 0.28, 0.45, row % 4 === 0 ? 0.45 : 0.25);
        mgraphics.move_to(boardRect.x, y);
        mgraphics.line_to(boardRect.x + boardRect.width, y);
        mgraphics.stroke();
    }
    for (var col = 0; col <= COLS; col++) {
        var x = boardRect.x + col * cellW;
        mgraphics.set_source_rgba(0.2, 0.28, 0.45, col === currentStep ? 0.55 : 0.25);
        mgraphics.move_to(x, boardRect.y);
        mgraphics.line_to(x, boardRect.y + boardRect.height);
        mgraphics.stroke();
    }

    var highlightX = boardRect.x + currentStep * cellW;
    mgraphics.set_source_rgba(0.6, 0.4, 1, highlightAlpha);
    mgraphics.rectangle(highlightX, boardRect.y, cellW, boardRect.height);
    mgraphics.fill();
    mgraphics.set_source_rgba(1, 0.75, 0.35, highlightAlpha * 0.8);
    mgraphics.rectangle(highlightX + 3, boardRect.y, cellW - 6, 14);
    mgraphics.rectangle(highlightX + 3, boardRect.y + boardRect.height - 14, cellW - 6, 14);
    mgraphics.fill();

    for (row = 0; row < ROWS; row++) {
        var rowFlash = lineFlashTimers[row];
        for (var col = 0; col < COLS; col++) {
            var cell = board[row][col];
            if (!cell) continue;
            var color = colorDefs[cell.layer].color;
            var alpha = 0.6 + (cell.velocity / 127) * 0.4;
            mgraphics.set_source_rgba(color[0], color[1], color[2], alpha);
            var bx = boardRect.x + col * cellW;
            var by = boardRect.y + row * cellH;
            mgraphics.rectangle(bx + 2, by + 2, cellW - 4, cellH - 4);
            mgraphics.fill();
            if (rowFlash > 0) {
                mgraphics.set_source_rgba(0.95, 0.8, 0.4, rowFlash);
                mgraphics.rectangle(bx + 1, by + 1, cellW - 2, cellH - 2);
                mgraphics.stroke();
            }
        }
    }

    if (currentPiece) {
        var cells = getShapeCoords(currentPiece, 0);
        for (var i = 0; i < cells.length; i++) {
            var px = currentPiece.x + cells[i][0];
            var py = currentPiece.y + cells[i][1];
            if (py < 0) continue;
            var color = colorDefs[currentPiece.layer].color;
            var bx = boardRect.x + px * cellW;
            var by = boardRect.y + py * cellH;
            mgraphics.set_source_rgba(color[0], color[1], color[2], 0.85);
            mgraphics.rectangle(bx + 2, by + 2, cellW - 4, cellH - 4);
            mgraphics.fill();
            mgraphics.set_source_rgba(0.95, 0.95, 1, 0.6);
            mgraphics.rectangle(bx + 3, by + 3, cellW - 6, cellH - 6);
            mgraphics.stroke();
        }
    }
}

function drawPieceButtons() {
    for (var i = 0; i < layout.pieceButtons.length; i++) {
        var btn = layout.pieceButtons[i];
        var rect = btn.rect;
        mgraphics.set_source_rgba(0.2, 0.24, 0.34, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.fill();
        mgraphics.set_source_rgba(0.32, 0.38, 0.5, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.stroke();
        drawLabel(btn.label, rect.x + 20, rect.y + 32, 12, [0.95, 0.98, 1, 1]);
    }
}

function drawEventButtons() {
    for (var i = 0; i < layout.eventButtons.length; i++) {
        var btn = layout.eventButtons[i];
        var rect = btn.rect;
        mgraphics.set_source_rgba(0.2, 0.24, 0.34, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.fill();
        mgraphics.set_source_rgba(0.35, 0.4, 0.52, 1);
        mgraphics.rectangle(rect.x, rect.y, rect.width, rect.height);
        mgraphics.stroke();
        drawLabel(btn.label, rect.x + 20, rect.y + 28, 11, [0.95, 0.98, 1, 1]);
    }
}

// -----------------------------------------------------------------------------
// Interaction
function handleClick(x, y, but, cmd, shift, capslock, option, ctrl) {
    handlePointer(x, y, { shift: shift, option: option }, false);
}

function handleDrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    handlePointer(x, y, { shift: shift, option: option }, true);
}

function handlePointer(x, y, modifiers, isDrag) {
    var pieceBtn = hitPieceButton(x, y);
    if (pieceBtn && !isDrag) {
        triggerPieceButton(pieceBtn.id);
        return;
    }

    var eventBtn = hitEventButton(x, y);
    if (eventBtn && !isDrag) {
        triggerEvent(eventBtn.id);
        return;
    }

    if (pointInRect(x, y, layout.board)) {
        var boardRect = layout.board;
        var col = Math.floor((x - boardRect.x) / (boardRect.width / COLS));
        col = clamp(col, 0, COLS - 1);
        if (!currentPiece) spawnPiece();
        if (currentPiece) {
            currentPiece.layer = 0;
            currentPiece.color = colorDefs[0].color;
            currentPiece.x = clamp(col - 2, 0, COLS - 4);
            if (modifiers.shift) hardDrop();
        }
        mgraphics.redraw();
    }
}

function handleIdle(x, y, but, cmd, shift, capslock, option, ctrl) {
    mgraphics.redraw();
}

function handleIdleOut() {
    mgraphics.redraw();
}

function handleDoubleClick(x, y) {
    if (pointInRect(x, y, layout.board)) hardDrop();
}

function hitPieceButton(x, y) {
    for (var i = 0; i < layout.pieceButtons.length; i++) {
        if (pointInRect(x, y, layout.pieceButtons[i].rect)) return layout.pieceButtons[i];
    }
    return null;
}

function hitEventButton(x, y) {
    for (var i = 0; i < layout.eventButtons.length; i++) {
        if (pointInRect(x, y, layout.eventButtons[i].rect)) return layout.eventButtons[i];
    }
    return null;
}

function triggerPieceButton(id) {
    switch (id) {
        case 'left': movePiece(-1, 0); break;
        case 'right': movePiece(1, 0); break;
        case 'rotateL': rotatePieceCCW(); break;
        case 'rotateR': rotatePieceCW(); break;
        case 'soft': softDrop(); break;
        case 'hard': hardDrop(); break;
    }
    mgraphics.redraw();
}

function triggerEvent(id) {
    if (id === 'flash') flashBoard();
    else if (id === 'spin') stepDirection *= -1;
    else if (id === 'clear') {
        initBoard();
        currentPiece = null;
    }
    mgraphics.redraw();
}

// -----------------------------------------------------------------------------
// Transport
function msg_int(v) {
    if (inlet !== 0) return;
    if (v > 0) {
        currentStep = 0;
        currentPiece = null;
        mgraphics.redraw();
    }
}

function bang() {
    if (!currentPiece) spawnPiece();
    if (currentPiece) {
        if (!movePiece(0, 1)) lockPiece();
    }
    emitNotesForColumn(currentStep);
    currentStep = (currentStep + stepDirection + COLS) % COLS;
    mgraphics.redraw();
}

// -----------------------------------------------------------------------------
// Presets
function getvalueof() {
    var boardData = [];
    for (var row = 0; row < ROWS; row++) {
        boardData[row] = [];
        for (var col = 0; col < COLS; col++) {
            var cell = board[row][col];
            boardData[row][col] = cell ? { layer: cell.layer, velocity: cell.velocity } : null;
        }
    }
    return {
        version: 1,
        board: boardData,
        currentStep: currentStep,
        stepDirection: stepDirection
    };
}

function setvalueof(v) {
    if (!v) return;
    if (v.board) {
        initBoard();
        for (var row = 0; row < Math.min(ROWS, v.board.length); row++) {
            for (var col = 0; col < Math.min(COLS, v.board[row].length); col++) {
                var cell = v.board[row][col];
                if (cell) {
                    board[row][col] = {
                        layer: clamp(cell.layer, 0, colorDefs.length - 1),
                        velocity: clamp(cell.velocity, 1, 127),
                        color: colorDefs[clamp(cell.layer,0,colorDefs.length-1)].color.slice()
                    };
                }
            }
        }
    }
    currentStep = typeof v.currentStep === 'number' ? clamp(Math.round(v.currentStep), 0, COLS - 1) : currentStep;
    stepDirection = typeof v.stepDirection === 'number' && v.stepDirection !== 0 ? (v.stepDirection > 0 ? 1 : -1) : stepDirection;
    currentPiece = null;
    mgraphics.redraw();
}

function notifydeleted() {
    if (ui) ui.dispose();
}
notifydeleted.local = 1;
