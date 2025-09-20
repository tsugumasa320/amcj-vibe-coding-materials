/* 16-Step MIDI Sequencer for Max v8ui */
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

// Sequencer data
var steps = 16;
var rows = 8; // Number of note rows
var sequence = [];
var velocities = [];
var currentStep = 0;
var isPlaying = false;
var selectedRow = -1;
var selectedStep = -1;
var hoveredStep = -1;
var hoveredRow = -1;

// Visual settings
var stepWidth;
var stepHeight;
var gridLeft = 60;
var gridTop = 80;
var gridRight = 20;
var gridBottom = 60;

// Note mapping (C3 to C4)
var noteMappings = [
    {note: 60, name: "C3"},
    {note: 62, name: "D3"},
    {note: 64, name: "E3"},
    {note: 65, name: "F3"},
    {note: 67, name: "G3"},
    {note: 69, name: "A3"},
    {note: 71, name: "B3"},
    {note: 72, name: "C4"}
];

// Colors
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

// Initialize sequence
function initSequence() {
    sequence = [];
    velocities = [];
    for (var i = 0; i < steps; i++) {
        sequence[i] = [];
        velocities[i] = [];
        for (var j = 0; j < rows; j++) {
            sequence[i][j] = 0;
            velocities[i][j] = 100;
        }
    }
}

initSequence();

// Animation variables
var animPhase = 0;
var flashTimers = [];
for (var i = 0; i < steps; i++) {
    flashTimers[i] = 0;
}

// Animation task
var animTask = new Task(animate, this);
animTask.interval = 50;
animTask.repeat();

function animate() {
    animPhase += 0.1;
    
    // Update flash timers
    for (var i = 0; i < steps; i++) {
        if (flashTimers[i] > 0) {
            flashTimers[i] -= 0.1;
        }
    }
    
    mgraphics.redraw();
}

function paint() {
    var viewsize = mgraphics.size;
    var width = viewsize[0];
    var height = viewsize[1];
    
    // Calculate grid dimensions
    var gridWidth = width - gridLeft - gridRight;
    var gridHeight = height - gridTop - gridBottom;
    stepWidth = gridWidth / steps;
    stepHeight = gridHeight / rows;
    
    // Background
    mgraphics.set_source_rgba(colorScheme.bg[0], colorScheme.bg[1], colorScheme.bg[2], colorScheme.bg[3]);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
    
    // Title
    mgraphics.set_font_size(18);
    mgraphics.select_font_face("Arial", "normal", "bold");
    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], colorScheme.text[3]);
    mgraphics.move_to(gridLeft, 30);
    mgraphics.show_text("16-STEP MIDI SEQUENCER");
    
    // Transport info
    mgraphics.set_font_size(12);
    mgraphics.select_font_face("Arial", "normal", "normal");
    var statusText = isPlaying ? "PLAYING" : "STOPPED";
    mgraphics.set_source_rgba(isPlaying ? 0.3 : 0.5, isPlaying ? 1 : 0.5, 0.3, 1);
    mgraphics.move_to(width - 100, 30);
    mgraphics.show_text(statusText);
    
    // Current step indicator
    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.6);
    mgraphics.move_to(width - 100, 50);
    mgraphics.show_text("STEP: " + (currentStep + 1));
    
    // Draw grid background
    mgraphics.set_source_rgba(colorScheme.grid[0], colorScheme.grid[1], colorScheme.grid[2], colorScheme.grid[3]);
    mgraphics.rectangle(gridLeft, gridTop, gridWidth, gridHeight);
    mgraphics.fill();
    
    // Draw playhead
    if (isPlaying) {
        var playheadX = gridLeft + currentStep * stepWidth;
        
        // Playhead glow
        for (var i = 3; i > 0; i--) {
            var alpha = 0.1 * (4 - i) / 4;
            mgraphics.set_source_rgba(colorScheme.playhead[0], colorScheme.playhead[1], colorScheme.playhead[2], alpha);
            mgraphics.rectangle(playheadX - i, gridTop, stepWidth + i * 2, gridHeight);
            mgraphics.fill();
        }
        
        // Playhead line
        mgraphics.set_line_width(2);
        mgraphics.set_source_rgba(colorScheme.playhead[0], colorScheme.playhead[1], colorScheme.playhead[2], colorScheme.playhead[3]);
        mgraphics.move_to(playheadX + stepWidth / 2, gridTop - 10);
        mgraphics.line_to(playheadX + stepWidth / 2, gridTop + gridHeight + 10);
        mgraphics.stroke();
    }
    
    // Draw steps
    for (var step = 0; step < steps; step++) {
        var x = gridLeft + step * stepWidth;
        
        // Step number
        mgraphics.set_font_size(10);
        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.6);
        var stepNum = (step + 1).toString();
        var textWidth = mgraphics.text_measure(stepNum)[0];
        mgraphics.move_to(x + stepWidth / 2 - textWidth / 2, gridTop - 5);
        mgraphics.show_text(stepNum);
        
        // Beat marker (every 4 steps)
        if (step % 4 === 0) {
            mgraphics.set_line_width(2);
            mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], 0.8);
        } else {
            mgraphics.set_line_width(1);
            mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], colorScheme.gridLine[3]);
        }
        mgraphics.move_to(x, gridTop);
        mgraphics.line_to(x, gridTop + gridHeight);
        mgraphics.stroke();
        
        for (var row = 0; row < rows; row++) {
            var y = gridTop + row * stepHeight;
            var isActive = sequence[step][row] > 0;
            var isHovered = (hoveredStep === step && hoveredRow === row);
            var isCurrentStep = (currentStep === step && isPlaying);
            
            // Step background
            if (isHovered) {
                mgraphics.set_source_rgba(colorScheme.hover[0], colorScheme.hover[1], colorScheme.hover[2], colorScheme.hover[3]);
            } else if (isActive) {
                if (isCurrentStep && flashTimers[step] > 0) {
                    // Flash effect when playing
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
            
            // Velocity indicator for active steps
            if (isActive) {
                var velHeight = (stepHeight - padding * 4) * (velocities[step][row] / 127);
                mgraphics.set_source_rgba(colorScheme.velocity[0], colorScheme.velocity[1], colorScheme.velocity[2], 0.6);
                mgraphics.rectangle(x + padding + 2, y + stepHeight - padding - velHeight, 4, velHeight);
                mgraphics.fill();
                
                // Velocity text
                if (isHovered) {
                    mgraphics.set_font_size(8);
                    mgraphics.set_source_rgba(1, 1, 1, 0.8);
                    mgraphics.move_to(x + stepWidth / 2 - 10, y + stepHeight / 2 + 3);
                    mgraphics.show_text("v" + velocities[step][row]);
                }
            }
        }
    }
    
    // Draw horizontal grid lines
    mgraphics.set_line_width(1);
    for (var row = 0; row <= rows; row++) {
        var y = gridTop + row * stepHeight;
        mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], colorScheme.gridLine[3]);
        mgraphics.move_to(gridLeft, y);
        mgraphics.line_to(gridLeft + gridWidth, y);
        mgraphics.stroke();
    }
    
    // Draw note labels
    mgraphics.set_font_size(11);
    mgraphics.select_font_face("Arial", "normal", "normal");
    for (var row = 0; row < rows; row++) {
        var y = gridTop + row * stepHeight + stepHeight / 2 + 4;
        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], colorScheme.text[3]);
        mgraphics.move_to(10, y);
        mgraphics.show_text(noteMappings[row].name);
        
        // MIDI note number
        mgraphics.set_font_size(9);
        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.5);
        mgraphics.move_to(35, y);
        mgraphics.show_text("(" + noteMappings[row].note + ")");
    }
    
    // Control buttons area
    var buttonY = height - 40;
    
    // Clear button
    drawButton(gridLeft, buttonY, 60, 25, "CLEAR", [0.8, 0.2, 0.2, 1]);
    
    // Random button
    drawButton(gridLeft + 70, buttonY, 60, 25, "RANDOM", [0.2, 0.6, 0.8, 1]);
    
    // Instructions
    mgraphics.set_font_size(10);
    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.5);
    mgraphics.move_to(gridLeft + 150, buttonY + 15);
    mgraphics.show_text("Click: Toggle | Shift+Click: Set Velocity | Cmd+Click: Solo Step");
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
    mgraphics.move_to(x + w/2 - textWidth/2, y + h/2 + 3);
    mgraphics.show_text(label);
}

// Inlet handlers
function msg_int(v) {
    // Use for transport control: 1 = play, 0 = stop
    if (inlet === 0) {
        isPlaying = v > 0;
        if (!isPlaying) {
            currentStep = 0;
        }
        mgraphics.redraw();
    }
}

function bang() {
    // Advance to next step
    if (isPlaying) {
        // Output current step's notes
        for (var row = 0; row < rows; row++) {
            if (sequence[currentStep][row] > 0) {
                // Output format: [note, velocity, step, row]
                outlet(0, [noteMappings[row].note, velocities[currentStep][row], currentStep, row]);
                flashTimers[currentStep] = 1;
            }
        }
        
        currentStep = (currentStep + 1) % steps;
        mgraphics.redraw();
    }
}

function clear() {
    initSequence();
    mgraphics.redraw();
}

function random() {
    for (var step = 0; step < steps; step++) {
        for (var row = 0; row < rows; row++) {
            sequence[step][row] = Math.random() > 0.7 ? 1 : 0;
            velocities[step][row] = 60 + Math.floor(Math.random() * 67);
        }
    }
    mgraphics.redraw();
}

function reset() {
    currentStep = 0;
    mgraphics.redraw();
}

// Mouse interaction
function onclick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var viewsize = mgraphics.size;
    var width = viewsize[0];
    var height = viewsize[1];
    var buttonY = height - 40;
    
    // Check button clicks
    if (y >= buttonY && y <= buttonY + 25) {
        if (x >= gridLeft && x <= gridLeft + 60) {
            clear();
            return;
        } else if (x >= gridLeft + 70 && x <= gridLeft + 130) {
            random();
            return;
        }
    }
    
    // Check grid clicks
    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&
        y >= gridTop && y <= gridTop + (rows * stepHeight)) {
        
        var step = Math.floor((x - gridLeft) / stepWidth);
        var row = Math.floor((y - gridTop) / stepHeight);
        
        if (step >= 0 && step < steps && row >= 0 && row < rows) {
            if (cmd) {
                // Cmd+Click: Solo this step
                for (var i = 0; i < steps; i++) {
                    for (var j = 0; j < rows; j++) {
                        sequence[i][j] = (i === step && j === row) ? 1 : 0;
                    }
                }
            } else if (shift) {
                // Shift+Click: Adjust velocity
                if (sequence[step][row] === 0) {
                    sequence[step][row] = 1;
                }
                velocities[step][row] = Math.floor(Math.random() * 64) + 64;
            } else {
                // Regular click: Toggle
                sequence[step][row] = sequence[step][row] > 0 ? 0 : 1;
            }
            
            selectedStep = step;
            selectedRow = row;
            mgraphics.redraw();
        }
    }
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    // Allow dragging to paint multiple steps
    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&
        y >= gridTop && y <= gridTop + (rows * stepHeight)) {
        
        var step = Math.floor((x - gridLeft) / stepWidth);
        var row = Math.floor((y - gridTop) / stepHeight);
        
        if (step >= 0 && step < steps && row >= 0 && row < rows) {
            if (step !== selectedStep || row !== selectedRow) {
                sequence[step][row] = 1;
                selectedStep = step;
                selectedRow = row;
                mgraphics.redraw();
            }
        }
    }
}
ondrag.local = 1;

function onidle(x, y, but, cmd, shift, capslock, option, ctrl) {
    // Track mouse hover
    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&
        y >= gridTop && y <= gridTop + (rows * stepHeight)) {
        
        var step = Math.floor((x - gridLeft) / stepWidth);
        var row = Math.floor((y - gridTop) / stepHeight);
        
        if (step !== hoveredStep || row !== hoveredRow) {
            hoveredStep = step;
            hoveredRow = row;
            mgraphics.redraw();
        }
    } else {
        if (hoveredStep !== -1 || hoveredRow !== -1) {
            hoveredStep = -1;
            hoveredRow = -1;
            mgraphics.redraw();
        }
    }
}
onidle.local = 1;

function onidleout() {
    hoveredStep = -1;
    hoveredRow = -1;
    mgraphics.redraw();
}
onidleout.local = 1;

function ondblclick(x, y) {
    // Double-click to clear a column
    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&
        y >= gridTop && y <= gridTop + (rows * stepHeight)) {
        
        var step = Math.floor((x - gridLeft) / stepWidth);
        
        if (step >= 0 && step < steps) {
            for (var row = 0; row < rows; row++) {
                sequence[step][row] = 0;
            }
            mgraphics.redraw();
        }
    }
}
ondblclick.local = 1;

function onresize(w, h) {
    mgraphics.redraw();
}
onresize.local = 1;

// Save/Load state
function getvalueof() {
    var state = {
        sequence: sequence,
        velocities: velocities
    };
    return state;
}

function setvalueof(v) {
    if (v.sequence) sequence = v.sequence;
    if (v.velocities) velocities = v.velocities;
    mgraphics.redraw();
}

// Cleanup
function notifydeleted() {
    animTask.cancel();
}
notifydeleted.local = 1;