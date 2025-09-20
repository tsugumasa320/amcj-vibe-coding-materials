/* AI Neural Network Slider - Generative AI Aesthetic */
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.5;
var _range = 1.;
var _orientation = "horizontal"; // horizontal or vertical
var neurons = [];
var dataPoints = [];
var connections = [];
var morphPhase = 0;
var glitchTimer = 0;
var matrixRain = [];
var pulseWave = 0;
var tokenFlow = [];

// Initialize neural network nodes
function initNeurons() {
    neurons = [];
    for (var i = 0; i < 12; i++) {
        neurons.push({
            x: Math.random(),
            y: Math.random(),
            size: 3 + Math.random() * 4,
            activation: Math.random(),
            targetActivation: Math.random(),
            phase: Math.random() * Math.PI * 2,
            connections: []
        });
    }
    
    // Create connections between neurons
    for (var i = 0; i < neurons.length; i++) {
        for (var j = i + 1; j < neurons.length; j++) {
            if (Math.random() > 0.7) {
                neurons[i].connections.push(j);
            }
        }
    }
}

// Initialize data flow particles
function initDataFlow() {
    dataPoints = [];
    for (var i = 0; i < 30; i++) {
        dataPoints.push({
            x: Math.random(),
            y: Math.random(),
            vx: (Math.random() - 0.5) * 0.02,
            vy: (Math.random() - 0.5) * 0.02,
            size: 1 + Math.random() * 2,
            life: Math.random(),
            binary: Math.random() > 0.5 ? "1" : "0"
        });
    }
}

// Initialize matrix rain effect
function initMatrixRain() {
    matrixRain = [];
    for (var i = 0; i < 20; i++) {
        matrixRain.push({
            x: Math.random(),
            y: Math.random(),
            speed: 0.01 + Math.random() * 0.02,
            chars: generateAIChars(),
            opacity: Math.random()
        });
    }
}

// Generate AI-themed characters
function generateAIChars() {
    var aiChars = ["0", "1", "Þ", "Ý", "ƒ°", "ƒÆ", "ƒÉ", "ƒ¿", "ƒÀ", "ƒÁ", "ƒÂ", "ƒÊ", "ƒÐ"];
    var result = "";
    for (var i = 0; i < 5; i++) {
        result += aiChars[Math.floor(Math.random() * aiChars.length)];
    }
    return result;
}

// Initialize token flow
function initTokenFlow() {
    tokenFlow = [];
    for (var i = 0; i < 8; i++) {
        tokenFlow.push({
            position: Math.random(),
            speed: 0.01 + Math.random() * 0.02,
            size: 8 + Math.random() * 4,
            token: "[" + Math.floor(Math.random() * 9999) + "]"
        });
    }
}

// Initialize all systems
initNeurons();
initDataFlow();
initMatrixRain();
initTokenFlow();

// Animation task
var animTask = new Task(animate, this);
animTask.interval = 40;
animTask.repeat();

function animate() {
    morphPhase += 0.05;
    pulseWave += 0.1;
    glitchTimer = (glitchTimer + 1) % 100;
    
    // Update neurons
    for (var i = 0; i < neurons.length; i++) {
        var n = neurons[i];
        n.phase += 0.05;
        n.activation = n.activation * 0.9 + n.targetActivation * 0.1;
        if (Math.random() > 0.95) {
            n.targetActivation = Math.random();
        }
        
        // Influence by slider value
        if (Math.abs(n.x - val) < 0.2) {
            n.activation = n.activation * 0.7 + 1.0 * 0.3;
        }
    }
    
    // Update data points
    for (var i = 0; i < dataPoints.length; i++) {
        var d = dataPoints[i];
        d.x += d.vx;
        d.y += d.vy;
        d.life -= 0.01;
        
        // Wrap around
        if (d.x < 0) d.x = 1;
        if (d.x > 1) d.x = 0;
        if (d.y < 0) d.y = 1;
        if (d.y > 1) d.y = 0;
        
        // Respawn dead particles
        if (d.life <= 0) {
            d.life = 1;
            d.x = val + (Math.random() - 0.5) * 0.1;
            d.y = Math.random();
            d.binary = Math.random() > 0.5 ? "1" : "0";
        }
        
        // Attract to slider value
        d.vx += (val - d.x) * 0.001;
    }
    
    // Update matrix rain
    for (var i = 0; i < matrixRain.length; i++) {
        var m = matrixRain[i];
        m.y += m.speed;
        if (m.y > 1) {
            m.y = 0;
            m.x = Math.random();
            m.chars = generateAIChars();
        }
        m.opacity = 0.3 + Math.sin(morphPhase + i) * 0.3;
    }
    
    // Update token flow
    for (var i = 0; i < tokenFlow.length; i++) {
        var t = tokenFlow[i];
        t.position += t.speed;
        if (t.position > 1) {
            t.position = 0;
            t.token = "[" + Math.floor(Math.random() * 9999) + "]";
        }
    }
    
    mgraphics.redraw();
}

function paint() {
    var viewsize = mgraphics.size;
    var width = viewsize[0];
    var height = viewsize[1];
    
    // Dark AI background
    mgraphics.set_source_rgba(0.02, 0.02, 0.03, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
    
    // Grid pattern (neural network substrate)
    mgraphics.set_line_width(0.5);
    mgraphics.set_source_rgba(0, 0.3, 0.4, 0.1);
    var gridSize = 20;
    for (var i = 0; i <= width; i += gridSize) {
        mgraphics.move_to(i, 0);
        mgraphics.line_to(i, height);
        mgraphics.stroke();
    }
    for (var j = 0; j <= height; j += gridSize) {
        mgraphics.move_to(0, j);
        mgraphics.line_to(width, j);
        mgraphics.stroke();
    }
    
    // Matrix rain background
    mgraphics.set_font_size(8);
    mgraphics.select_font_face("Courier", "normal", "normal");
    for (var i = 0; i < matrixRain.length; i++) {
        var m = matrixRain[i];
        mgraphics.set_source_rgba(0, 0.7, 0.3, m.opacity * 0.3);
        mgraphics.move_to(m.x * width, m.y * height);
        mgraphics.show_text(m.chars);
    }
    
    // Neural network connections
    mgraphics.set_line_width(0.5);
    for (var i = 0; i < neurons.length; i++) {
        var n1 = neurons[i];
        for (var j = 0; j < n1.connections.length; j++) {
            var n2 = neurons[n1.connections[j]];
            var strength = (n1.activation + n2.activation) * 0.5;
            mgraphics.set_source_rgba(0, 0.6, 0.8, strength * 0.3);
            mgraphics.move_to(n1.x * width, n1.y * height);
            mgraphics.line_to(n2.x * width, n2.y * height);
            mgraphics.stroke();
        }
    }
    
    // Draw neurons
    for (var i = 0; i < neurons.length; i++) {
        var n = neurons[i];
        var nx = n.x * width;
        var ny = n.y * height;
        
        // Neuron glow
        var glowSize = n.size * (1 + Math.sin(n.phase) * 0.3);
        mgraphics.set_source_rgba(0, 0.5, 1, n.activation * 0.2);
        mgraphics.arc(nx, ny, glowSize * 2, 0, Math.PI * 2);
        mgraphics.fill();
        
        // Neuron core
        mgraphics.set_source_rgba(0.2, 0.6, 1, n.activation * 0.8);
        mgraphics.arc(nx, ny, n.size, 0, Math.PI * 2);
        mgraphics.fill();
        
        // Neuron center
        mgraphics.set_source_rgba(1, 1, 1, n.activation * 0.9);
        mgraphics.arc(nx, ny, n.size * 0.3, 0, Math.PI * 2);
        mgraphics.fill();
    }
    
    // Main slider track
    var sliderY = height * 0.5;
    var sliderLeft = width * 0.1;
    var sliderRight = width * 0.9;
    var sliderWidth = sliderRight - sliderLeft;
    
    // Track background with gradient simulation
    for (var i = 0; i < 10; i++) {
        var alpha = 0.05 * (10 - i) / 10;
        var trackHeight = 20 + i * 2;
        mgraphics.set_source_rgba(0, 0.2, 0.3, alpha);
        mgraphics.rectangle(sliderLeft, sliderY - trackHeight/2, sliderWidth, trackHeight);
        mgraphics.fill();
    }
    
    // Main track
    mgraphics.set_source_rgba(0.05, 0.1, 0.15, 0.9);
    mgraphics.rectangle(sliderLeft, sliderY - 10, sliderWidth, 20);
    mgraphics.fill();
    
    // Track border
    mgraphics.set_line_width(1);
    mgraphics.set_source_rgba(0, 0.5, 0.7, 0.5);
    mgraphics.rectangle(sliderLeft, sliderY - 10, sliderWidth, 20);
    mgraphics.stroke();
    
    // Token flow on track
    mgraphics.set_font_size(10);
    mgraphics.select_font_face("Courier", "normal", "bold");
    for (var i = 0; i < tokenFlow.length; i++) {
        var t = tokenFlow[i];
        var tokenX = sliderLeft + t.position * sliderWidth;
        var tokenAlpha = 0.3 + Math.sin(pulseWave + i * 2) * 0.2;
        mgraphics.set_source_rgba(0, 0.8, 0.5, tokenAlpha);
        mgraphics.move_to(tokenX - 20, sliderY + 3);
        mgraphics.show_text(t.token);
    }
    
    // Value fill (latent space representation)
    var fillWidth = sliderWidth * val;
    
    // Multi-layer fill for depth
    for (var layer = 0; layer < 3; layer++) {
        var layerAlpha = 0.3 - layer * 0.1;
        var segments = 30;
        for (var i = 0; i < segments; i++) {
            var segX = sliderLeft + (fillWidth / segments) * i;
            var segWidth = fillWidth / segments;
            var hue = i / segments;
            
            // Color morphing through latent space
            var r = 0.1 + hue * 0.3;
            var g = 0.5 + Math.sin(morphPhase + i * 0.2) * 0.3;
            var b = 0.8 - hue * 0.3;
            
            mgraphics.set_source_rgba(r, g, b, layerAlpha);
            mgraphics.rectangle(segX, sliderY - 8 + layer * 2, segWidth + 1, 16 - layer * 4);
            mgraphics.fill();
        }
    }
    
    // Data particles flowing through slider
    for (var i = 0; i < dataPoints.length; i++) {
        var d = dataPoints[i];
        var px = d.x * width;
        var py = d.y * height;
        
        // Draw only particles near the slider
        if (Math.abs(py - sliderY) < 30) {
            mgraphics.set_source_rgba(0, 1, 0.5, d.life * 0.6);
            mgraphics.set_font_size(8);
            mgraphics.move_to(px, py);
            mgraphics.show_text(d.binary);
        }
    }
    
    // Slider handle (transformer attention head)
    var handleX = sliderLeft + sliderWidth * val;
    
    // Handle glow effect
    for (var i = 5; i > 0; i--) {
        var glowAlpha = 0.1 * (6 - i) / 6;
        var glowSize = 15 + i * 3;
        mgraphics.set_source_rgba(0, 0.8, 1, glowAlpha);
        mgraphics.arc(handleX, sliderY, glowSize, 0, Math.PI * 2);
        mgraphics.fill();
    }
    
    // Handle structure (multi-layer)
    // Outer ring
    mgraphics.set_source_rgba(0, 0.3, 0.5, 0.8);
    mgraphics.arc(handleX, sliderY, 12, 0, Math.PI * 2);
    mgraphics.fill();
    
    // Middle ring
    mgraphics.set_source_rgba(0.1, 0.5, 0.8, 0.9);
    mgraphics.arc(handleX, sliderY, 10, 0, Math.PI * 2);
    mgraphics.fill();
    
    // Inner core (pulsing)
    var coreSize = 6 + Math.sin(pulseWave) * 2;
    mgraphics.set_source_rgba(0.5, 0.9, 1, 1);
    mgraphics.arc(handleX, sliderY, coreSize, 0, Math.PI * 2);
    mgraphics.fill();
    
    // Center dot
    mgraphics.set_source_rgba(1, 1, 1, 0.9);
    mgraphics.arc(handleX, sliderY, 2, 0, Math.PI * 2);
    mgraphics.fill();
    
    // Attention lines from handle
    var lineCount = 8;
    for (var i = 0; i < lineCount; i++) {
        var angle = (Math.PI * 2 / lineCount) * i + morphPhase * 0.5;
        var lineLength = 20 + Math.sin(pulseWave + i) * 5;
        var x1 = handleX + Math.cos(angle) * 15;
        var y1 = sliderY + Math.sin(angle) * 15;
        var x2 = handleX + Math.cos(angle) * lineLength;
        var y2 = sliderY + Math.sin(angle) * lineLength;
        
        mgraphics.set_line_width(0.5);
        mgraphics.set_source_rgba(0, 0.8, 1, 0.3);
        mgraphics.move_to(x1, y1);
        mgraphics.line_to(x2, y2);
        mgraphics.stroke();
    }
    
    // Value display (neural activation level)
    mgraphics.set_font_size(14);
    mgraphics.select_font_face("Courier", "normal", "bold");
    
    var displayValue = (val * 100).toFixed(1);
    var labelText = "ACTIVATION: " + displayValue + "%";
    
    // Text background
    var textWidth = mgraphics.text_measure(labelText)[0];
    mgraphics.set_source_rgba(0, 0, 0, 0.6);
    mgraphics.rectangle(handleX - textWidth/2 - 5, sliderY - 35, textWidth + 10, 20);
    mgraphics.fill();
    
    // Text with glow
    mgraphics.set_source_rgba(0, 1, 0.8, 0.5);
    mgraphics.move_to(handleX - textWidth/2 - 1, sliderY - 20);
    mgraphics.show_text(labelText);
    mgraphics.set_source_rgba(0.5, 1, 1, 1);
    mgraphics.move_to(handleX - textWidth/2, sliderY - 21);
    mgraphics.show_text(labelText);
    
    // Glitch effect overlay
    if (glitchTimer > 95) {
        mgraphics.set_source_rgba(0, 1, 1, 0.1);
        mgraphics.rectangle(0, Math.random() * height, width, 2);
        mgraphics.fill();
        mgraphics.set_source_rgba(1, 0, 1, 0.1);
        mgraphics.rectangle(Math.random() * width, 0, 2, height);
        mgraphics.fill();
    }
    
    // AI model info overlay
    mgraphics.set_font_size(10);
    mgraphics.select_font_face("Courier", "normal", "normal");
    mgraphics.set_source_rgba(0, 0.6, 0.4, 0.4);
    mgraphics.move_to(10, 20);
    mgraphics.show_text("NEURAL.SLIDER.v2");
    mgraphics.move_to(10, 35);
    mgraphics.show_text("LATENT DIM: " + Math.floor(val * 512));
    mgraphics.move_to(10, height - 10);
    mgraphics.show_text("TOKENS: " + Math.floor(morphPhase * 100 % 1000));
    
    // Convergence indicator
    var convergence = Math.abs(Math.sin(morphPhase * 0.5));
    mgraphics.move_to(width - 120, 20);
    mgraphics.show_text("LOSS: " + convergence.toFixed(4));
}

function bang() {
    mgraphics.redraw();
    outlet(0, val);
}

function msg_float(v) {
    val = Math.min(Math.max(0, v), 1);
    notifyclients();
    bang();
}

function set(v) {
    val = Math.min(Math.max(0, v), 1);
    notifyclients();
    mgraphics.redraw();
}

function setvalueof(v) {
    msg_float(v);
}

function getvalueof() {
    return val;
}

// Mouse interaction
var isDragging = false;
var last_x = 0;
var last_y = 0;

function onclick(x, y, but, cmd, shift, capslock, option, ctrl) {
    var viewsize = mgraphics.size;
    var width = viewsize[0];
    var height = viewsize[1];
    var sliderLeft = width * 0.1;
    var sliderRight = width * 0.9;
    var sliderWidth = sliderRight - sliderLeft;
    
    // Check if click is on slider track
    if (x >= sliderLeft && x <= sliderRight && Math.abs(y - height * 0.5) < 30) {
        isDragging = true;
        var newVal = (x - sliderLeft) / sliderWidth;
        msg_float(newVal);
        
        // Trigger neural activation burst
        for (var i = 0; i < neurons.length; i++) {
            neurons[i].targetActivation = 1.0;
        }
    }
    
    last_x = x;
    last_y = y;
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    if (isDragging) {
        var viewsize = mgraphics.size;
        var width = viewsize[0];
        var sliderLeft = width * 0.1;
        var sliderRight = width * 0.9;
        var sliderWidth = sliderRight - sliderLeft;
        
        var newVal = (x - sliderLeft) / sliderWidth;
        
        if (shift) {
            // Fine control
            var delta = (x - last_x) / width * 0.1;
            newVal = val + delta;
        }
        
        msg_float(newVal);
    }
    
    last_x = x;
    last_y = y;
}
ondrag.local = 1;

function onidleout(x, y, but, cmd, shift, capslock, option, ctrl) {
    isDragging = false;
    
    // Reset neural activations
    for (var i = 0; i < neurons.length; i++) {
        neurons[i].targetActivation = Math.random();
    }
}
onidleout.local = 1;

function ondblclick(x, y, but, cmd, shift, capslock, option, ctrl) {
    msg_float(0.5); // Reset to center
    
    // Reinitialize particles for visual effect
    initDataFlow();
    initTokenFlow();
}
ondblclick.local = 1;

function onresize(w, h) {
    mgraphics.redraw();
}
onresize.local = 1;

// Cleanup
function notifydeleted() {
    animTask.cancel();
}
notifydeleted.local = 1;