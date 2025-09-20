/* AMCJ Presentation - Flashy Custom Knob */
mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0;
var _range = 1.;
var _thickness = 60.;
var _degrees = 300.;
var pulse = 0;
var rotation = 0;
var hover = 0;
var particles = [];

// Animation parameters
var animSpeed = 0.05;
var pulseSpeed = 0.1;
var particleCount = 12;

// Initialize particles
function initParticles() {
    particles = [];
    for (var i = 0; i < particleCount; i++) {
        particles.push({
            angle: Math.random() * Math.PI * 2,
            radius: 0,
            speed: 0.02 + Math.random() * 0.03,
            size: 2 + Math.random() * 3,
            alpha: 0,
            color: Math.random()
        });
    }
}
initParticles();

// Task for animation
var tsk = new Task(animate, this);
tsk.interval = 30;
tsk.repeat();

function animate() {
    pulse += pulseSpeed;
    rotation += animSpeed;
    
    // Update particles
    for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.radius += p.speed;
        p.angle += 0.02;
        p.alpha = Math.max(0, 1 - p.radius);
        
        if (p.radius > 1) {
            p.radius = 0;
            p.angle = Math.random() * Math.PI * 2;
            p.alpha = 1;
        }
    }
    
    mgraphics.redraw();
}

function paint() {
    var viewsize = mgraphics.size;
    var width = viewsize[0];
    var height = viewsize[1];
    var cx = width * 0.5;
    var cy = height * 0.5;
    var radius = width * 0.35;
    
    // Dark background with gradient effect
    mgraphics.set_source_rgba(0.02, 0.02, 0.05, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
    
    // Radial gradient background (simulated)
    for (var i = 10; i > 0; i--) {
        var alpha = 0.02 * (11 - i) / 11;
        var r = width * 0.7 * (i / 10);
        mgraphics.set_source_rgba(0, 0.3, 0.6, alpha);
        mgraphics.arc(cx, cy, r, 0, Math.PI * 2);
        mgraphics.fill();
    }
    
    // Animated background rings
    mgraphics.set_line_width(1);
    for (var i = 0; i < 5; i++) {
        var ringRadius = radius * (1.5 + Math.sin(rotation + i * 0.5) * 0.1);
        var ringAlpha = 0.1 + Math.sin(pulse + i) * 0.05;
        mgraphics.set_source_rgba(0, 0.6, 1, ringAlpha);
        mgraphics.arc(cx, cy, ringRadius, 0, Math.PI * 2);
        mgraphics.stroke();
    }
    
    // Outer glow rings (multiple layers)
    for (var i = 5; i > 0; i--) {
        var glowRadius = radius * (1.1 + i * 0.03);
        var glowAlpha = 0.15 * (6 - i) / 6;
        mgraphics.set_source_rgba(0, 0.5, 1, glowAlpha);
        mgraphics.set_line_width(2);
        mgraphics.arc(cx, cy, glowRadius, 0, Math.PI * 2);
        mgraphics.stroke();
    }
    
    // Main track
    var ndegrees = _degrees;
    var start = (270 - ndegrees * 0.5) * (Math.PI / 180);
    var end = (270 + ndegrees * 0.5) * (Math.PI / 180);
    
    // Track shadow
    mgraphics.set_line_width(width * 0.085);
    mgraphics.set_source_rgba(0, 0, 0, 0.6);
    mgraphics.arc(cx, cy, radius * 0.98, start, end);
    mgraphics.stroke();
    
    // Track background
    mgraphics.set_line_width(width * 0.08);
    mgraphics.set_source_rgba(0.05, 0.1, 0.15, 0.9);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();
    
    // Track inner highlight
    mgraphics.set_line_width(width * 0.07);
    mgraphics.set_source_rgba(0.1, 0.15, 0.2, 0.8);
    mgraphics.arc(cx, cy, radius, start, end);
    mgraphics.stroke();
    
    // Grid marks
    var markCount = 20;
    mgraphics.set_line_width(1);
    for (var i = 0; i <= markCount; i++) {
        var markAngle = start + (end - start) * (i / markCount);
        var innerR = radius * 0.92;
        var outerR = radius * 1.08;
        var x1 = cx + Math.cos(markAngle) * innerR;
        var y1 = cy + Math.sin(markAngle) * innerR;
        var x2 = cx + Math.cos(markAngle) * outerR;
        var y2 = cy + Math.sin(markAngle) * outerR;
        
        mgraphics.set_source_rgba(0.2, 0.4, 0.6, 0.3);
        mgraphics.move_to(x1, y1);
        mgraphics.line_to(x2, y2);
        mgraphics.stroke();
    }
    
    // Value arc
    var prop = val / _range;
    var valEnd = start + (end - start) * prop;
    
    // Value glow (multiple layers)
    for (var i = 3; i > 0; i--) {
        var glowWidth = width * (0.05 + i * 0.015);
        var glowAlpha = 0.3 * (4 - i) / 4;
        mgraphics.set_line_width(glowWidth);
        mgraphics.set_source_rgba(0, 0.6, 1, glowAlpha);
        mgraphics.arc(cx, cy, radius, start, valEnd);
        mgraphics.stroke();
    }
    
    // Main value arc with color gradient simulation
    var segments = Math.floor(prop * 30);
    for (var i = 0; i <= segments; i++) {
        var segProp = i / 30;
        if (segProp <= prop) {
            var segStart = start + (end - start) * segProp;
            var segEnd = Math.min(segStart + (end - start) / 30, valEnd);
            
            // Color transition from blue to cyan to white
            var r = 0.2 * segProp;
            var g = 0.4 + 0.6 * segProp;
            var b = 1;
            
            mgraphics.set_line_width(width * 0.045);
            mgraphics.set_source_rgba(r, g, b, 0.9);
            mgraphics.arc(cx, cy, radius, segStart, segEnd);
            mgraphics.stroke();
        }
    }
    
    // Value edge highlight
    mgraphics.set_line_width(width * 0.015);
    var highlightAlpha = 0.6 + Math.sin(pulse) * 0.3;
    mgraphics.set_source_rgba(0.5, 1, 1, highlightAlpha);
    mgraphics.arc(cx, cy, radius * 1.02, start, valEnd);
    mgraphics.stroke();
    
    // LED dots with glow
    var dotCount = 24;
    for (var i = 0; i <= dotCount; i++) {
        var dotProp = i / dotCount;
        if (dotProp <= prop) {
            var angle = start + (end - start) * dotProp;
            var dotX = cx + Math.cos(angle) * radius;
            var dotY = cy + Math.sin(angle) * radius;
            
            // Dot glow
            var glowSize = width * 0.025;
            var brightness = 0.5 + Math.sin(pulse + i * 0.3) * 0.5;
            mgraphics.set_source_rgba(0, 0.8, 1, brightness * 0.3);
            mgraphics.arc(dotX, dotY, glowSize, 0, Math.PI * 2);
            mgraphics.fill();
            
            // Dot core
            mgraphics.set_source_rgba(0.5, 1, 1, brightness);
            mgraphics.arc(dotX, dotY, width * 0.012, 0, Math.PI * 2);
            mgraphics.fill();
        }
    }
    
    // Center knob
    // Outer ring
    mgraphics.set_source_rgba(0, 0.4, 0.8, 0.3);
    mgraphics.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    mgraphics.set_line_width(2);
    mgraphics.stroke();
    
    // Shadow
    mgraphics.set_source_rgba(0, 0, 0, 0.4);
    mgraphics.arc(cx + 2, cy + 2, radius * 0.45, 0, Math.PI * 2);
    mgraphics.fill();
    
    // Base circles (gradient simulation)
    for (var i = 10; i > 0; i--) {
        var r = radius * 0.45 * (i / 10);
        var brightness = 0.05 + 0.15 * (11 - i) / 11;
        mgraphics.set_source_rgba(brightness, brightness * 1.2, brightness * 1.5, 1);
        mgraphics.arc(cx, cy, r, 0, Math.PI * 2);
        mgraphics.fill();
    }
    
    // Inner details
    mgraphics.set_line_width(2);
    mgraphics.set_source_rgba(0, 0.6, 1, 0.4);
    mgraphics.arc(cx, cy, radius * 0.42, 0, Math.PI * 2);
    mgraphics.stroke();
    
    mgraphics.set_line_width(1);
    mgraphics.set_source_rgba(0.2, 0.8, 1, 0.6);
    mgraphics.arc(cx, cy, radius * 0.38, 0, Math.PI * 2);
    mgraphics.stroke();
    
    // Position indicator
    var indicatorAngle = start + (end - start) * prop;
    var indRadius = radius * 0.3;
    var indX = cx + Math.cos(indicatorAngle) * indRadius;
    var indY = cy + Math.sin(indicatorAngle) * indRadius;
    
    // Indicator trail
    for (var i = 5; i > 0; i--) {
        var trailAngle = indicatorAngle - i * 0.05;
        var trailX = cx + Math.cos(trailAngle) * indRadius;
        var trailY = cy + Math.sin(trailAngle) * indRadius;
        var trailAlpha = 0.5 * (6 - i) / 6;
        mgraphics.set_source_rgba(0, 1, 1, trailAlpha);
        mgraphics.arc(trailX, trailY, width * 0.015, 0, Math.PI * 2);
        mgraphics.fill();
    }
    
    // Indicator glow
    mgraphics.set_source_rgba(0, 1, 1, 0.3);
    mgraphics.arc(indX, indY, width * 0.035, 0, Math.PI * 2);
    mgraphics.fill();
    
    // Indicator core
    mgraphics.set_source_rgba(1, 1, 1, 1);
    mgraphics.arc(indX, indY, width * 0.018, 0, Math.PI * 2);
    mgraphics.fill();
    
    // Value display
    mgraphics.set_font_size(width * 0.09);
    mgraphics.select_font_face("Arial", "normal", "bold");
    var displayVal = Math.round(val * 100);
    var text = displayVal.toString();
    var textExtents = mgraphics.text_measure(text);
    
    // Text shadow
    mgraphics.set_source_rgba(0, 0, 0, 0.5);
    mgraphics.move_to(cx - textExtents[0] * 0.5 + 2, cy + textExtents[1] * 0.3 + 2);
    mgraphics.show_text(text);
    
    // Text glow
    for (var i = -1; i <= 1; i++) {
        for (var j = -1; j <= 1; j++) {
            if (i != 0 || j != 0) {
                mgraphics.set_source_rgba(0, 0.8, 1, 0.2);
                mgraphics.move_to(cx - textExtents[0] * 0.5 + i, cy + textExtents[1] * 0.3 + j);
                mgraphics.show_text(text);
            }
        }
    }
    
    // Text main
    mgraphics.set_source_rgba(1, 1, 1, 1);
    mgraphics.move_to(cx - textExtents[0] * 0.5, cy + textExtents[1] * 0.3);
    mgraphics.show_text(text);
    
    // Percentage sign
    mgraphics.set_font_size(width * 0.05);
    mgraphics.set_source_rgba(0.5, 0.8, 1, 0.8);
    mgraphics.move_to(cx + textExtents[0] * 0.5 + 5, cy + textExtents[1] * 0.2);
    mgraphics.show_text("%");
    
    // Particle effects
    if (val > 0.6) {
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            var px = cx + Math.cos(p.angle) * radius * (1 + p.radius * 0.5);
            var py = cy + Math.sin(p.angle) * radius * (1 + p.radius * 0.5);
            
            // Particle glow
            mgraphics.set_source_rgba(p.color, 0.8, 1, p.alpha * 0.2);
            mgraphics.arc(px, py, p.size * 2, 0, Math.PI * 2);
            mgraphics.fill();
            
            // Particle core
            mgraphics.set_source_rgba(p.color * 0.5 + 0.5, 1, 1, p.alpha * 0.8);
            mgraphics.arc(px, py, p.size, 0, Math.PI * 2);
            mgraphics.fill();
        }
    }
    
    // Energy bars (side decorations)
    var barHeight = height * 0.3;
    var barY = cy - barHeight * 0.5;
    
    // Left energy bar
    var leftBarX = width * 0.05;
    mgraphics.set_source_rgba(0, 0.3, 0.5, 0.2);
    mgraphics.rectangle(leftBarX, barY, width * 0.02, barHeight);
    mgraphics.fill();
    
    var leftFillHeight = barHeight * prop;
    mgraphics.set_source_rgba(0, 0.6, 1, 0.6);
    mgraphics.rectangle(leftBarX, barY + barHeight - leftFillHeight, width * 0.02, leftFillHeight);
    mgraphics.fill();
    
    // Right energy bar
    var rightBarX = width * 0.93;
    mgraphics.set_source_rgba(0, 0.3, 0.5, 0.2);
    mgraphics.rectangle(rightBarX, barY, width * 0.02, barHeight);
    mgraphics.fill();
    
    var rightFillHeight = barHeight * prop;
    mgraphics.set_source_rgba(0, 0.6, 1, 0.6);
    mgraphics.rectangle(rightBarX, barY + barHeight - rightFillHeight, width * 0.02, rightFillHeight);
    mgraphics.fill();
    
    // Corner labels
    mgraphics.set_font_size(width * 0.035);
    mgraphics.select_font_face("Arial", "normal", "normal");
    
    mgraphics.set_source_rgba(0.3, 0.6, 0.8, 0.5);
    mgraphics.move_to(width * 0.08, height * 0.92);
    mgraphics.show_text("MIN");
    
    mgraphics.move_to(width * 0.82, height * 0.92);
    mgraphics.show_text("MAX");
    
    // AMCJ Logo with glow
    mgraphics.set_font_size(width * 0.04);
    mgraphics.select_font_face("Arial", "normal", "bold");
    
    // Logo glow
    mgraphics.set_source_rgba(0, 1, 1, 0.3);
    for (var i = -1; i <= 1; i++) {
        for (var j = -1; j <= 1; j++) {
            mgraphics.move_to(width * 0.44 + i, height * 0.06 + j);
            mgraphics.show_text("AMCJ");
        }
    }
    
    // Logo main
    mgraphics.set_source_rgba(0.5, 1, 1, 0.8);
    mgraphics.move_to(width * 0.44, height * 0.06);
    mgraphics.show_text("AMCJ");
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
var last_x = 0;
var last_y = 0;
var isDragging = false;

function onclick(x, y, but, cmd, shift, capslock, option, ctrl) {
    last_x = x;
    last_y = y;
    isDragging = true;
    hover = 1;
    mgraphics.redraw();
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {
    var f, dy;
    dy = y - last_y;
    
    if (shift) {
        f = val - dy * 0.001;
    } else {
        f = val - dy * 0.01;
    }
    
    msg_float(f);
    last_x = x;
    last_y = y;
}
ondrag.local = 1;

function onidleout(x, y, but, cmd, shift, capslock, option, ctrl) {
    isDragging = false;
    hover = 0;
    mgraphics.redraw();
}
onidleout.local = 1;

function ondblclick(x, y, but, cmd, shift, capslock, option, ctrl) {
    last_x = x;
    last_y = y;
    msg_float(0.5); // Reset to center
}
ondblclick.local = 1;

function forcesize(w, h) {
    if (w != h) {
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

// Cleanup
function notifydeleted() {
    tsk.cancel();
}
notifydeleted.local = 1;