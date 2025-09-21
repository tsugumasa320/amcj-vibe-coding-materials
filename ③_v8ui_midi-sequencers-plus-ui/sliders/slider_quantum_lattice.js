/*
 * SLIDER: Quantum Lattice Dialator
 * Concept: Hexagonal energy lattice shears and refracts as value modulates the field.
 * Usage: Load via jsui, drag horizontally, Shift for fine shear, double-click for neutral alignment.
 */
autowatch = 1;

mgraphics.init();
mgraphics.autofill = 0;
mgraphics.relative_coords = 0;

var val = 0.5;
var eased = val;
var lattice = createLattice(14, 7);
var flux = 0;
var hover = 0;
var shards = createShards(50);

var animTask = new Task(animate, this);
animTask.interval = 27;
animTask.repeat();

function createLattice(cols, rows) {
    var arr = [];
    for (var y = 0; y < rows; y++) {
        var row = [];
        for (var x = 0; x < cols; x++) {
            row.push({
                jitter: Math.random() * Math.PI * 2,
                bias: (Math.random() - 0.5) * 0.6,
                pulse: Math.random() * Math.PI * 2
            });
        }
        arr.push(row);
    }
    return arr;
}

function createShards(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
        arr.push({
            t: Math.random(),
            angle: Math.random() * Math.PI * 2,
            speed: 0.003 + Math.random() * 0.007,
            radius: 0.4 + Math.random() * 0.4
        });
    }
    return arr;
}

function animate() {
    flux += 0.03 + eased * 0.1;
    eased += (val - eased) * 0.15;
    hover += ((isHovering ? 1 : 0) - hover) * 0.1;
    for (var y = 0; y < lattice.length; y++) {
        for (var x = 0; x < lattice[y].length; x++) {
            lattice[y][x].pulse += 0.04 + eased * 0.08;
        }
    }
    for (var i = 0; i < shards.length; i++) {
        shards[i].t += shards[i].speed * (0.5 + eased * 0.8);
        if (shards[i].t > 1.2) {
            shards[i].t = -0.2;
            shards[i].angle = Math.random() * Math.PI * 2;
            shards[i].radius = 0.35 + Math.random() * 0.5;
        }
    }
    mgraphics.redraw();
}

function paint() {
    var size = mgraphics.size;
    var width = size[0];
    var height = size[1];
    var left = width * 0.08;
    var right = width * 0.92;
    var sliderWidth = right - left;
    var centerY = height * 0.55;

    drawNebula(width, height);
    drawLattice(width, height, left, sliderWidth, centerY);
    drawShards(width, height, left, sliderWidth, centerY);
    drawFill(left, sliderWidth, centerY, height);
    drawHandle(left, sliderWidth, centerY);
    drawReadout(width, height);
}

function drawNebula(width, height) {
    mgraphics.set_source_rgba(0.01, 0.02, 0.04, 1);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();
    for (var i = 0; i < 10; i++) {
        var alpha = 0.08 + 0.06 * i;
        var radius = Math.max(width, height) * (0.2 + i * 0.12);
        mgraphics.set_source_rgba(0.08 + i * 0.03, 0.2 + i * 0.05, 0.35 + i * 0.06, alpha);
        mgraphics.arc(width * 0.5, height * 0.5, radius, 0, Math.PI * 2);
        mgraphics.fill();
    }
    for (var j = 0; j < 120; j++) {
        var px = (j * 37.23 % 1) * width;
        var py = (j * 83.17 % 1) * height;
        var flicker = 0.2 + 0.6 * Math.sin(flux * 2 + j);
        mgraphics.set_source_rgba(0.2, 0.6, 0.9, flicker * 0.4);
        mgraphics.arc(px, py, 1.2 + flicker * 2, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawLattice(width, height, left, sliderWidth, centerY) {
    var rows = lattice.length;
    var cols = lattice[0].length;
    var spacingX = sliderWidth / (cols - 1);
    var spacingY = height * 0.08;
    for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
            var cell = lattice[y][x];
            var baseX = left + spacingX * x + (y % 2 === 0 ? 0 : spacingX * 0.5);
            var baseY = centerY + (y - rows / 2) * spacingY;
            var warp = Math.sin(cell.pulse + eased * 6 + x * 0.3) * 18 * eased;
            baseX += warp;
            baseY += Math.cos(cell.pulse * 0.8 + y * 0.4) * 10 * eased;
            drawHex(baseX, baseY, 20 + 6 * Math.sin(cell.pulse + flux), 0.15 + 0.3 * eased);
        }
    }
}

function drawHex(cx, cy, radius, intensity) {
    var angleStep = Math.PI / 3;
    var glow = 0.2 + intensity * 0.8;
    mgraphics.set_source_rgba(0.25 + intensity * 0.5, 0.8, 1, 0.1 + intensity * 0.2 + hover * 0.1);
    mgraphics.set_line_width(3 + intensity * 3);
    mgraphics.move_to(cx + Math.cos(flux) * radius, cy + Math.sin(flux) * radius);
    for (var i = 1; i <= 6; i++) {
        var ang = angleStep * i + flux * 0.4;
        var x = cx + Math.cos(ang) * radius;
        var y = cy + Math.sin(ang) * radius;
        mgraphics.line_to(x, y);
    }
    mgraphics.stroke();
    mgraphics.set_source_rgba(0.4 + intensity * 0.4, 0.9, 1, 0.1 + hover * 0.1);
    mgraphics.arc(cx, cy, radius * 0.4, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawShards(width, height, left, sliderWidth, centerY) {
    var maxR = Math.min(width, height) * 0.45;
    for (var i = 0; i < shards.length; i++) {
        var s = shards[i];
        var radius = maxR * s.radius;
        var ang = s.angle + flux * 0.6 + eased * 4;
        var x = width * 0.5 + Math.cos(ang) * radius * (0.3 + eased);
        var y = centerY + Math.sin(ang) * radius * (0.4 + eased * 0.6);
        var brightness = 0.25 + 0.5 * Math.sin(flux + i);
        mgraphics.set_source_rgba(0.3 + brightness * 0.5, 0.9, 1, 0.08 + brightness * 0.2 + hover * 0.05);
        mgraphics.move_to(x, y);
        mgraphics.line_to(x + Math.cos(ang + 0.4) * 20, y + Math.sin(ang + 0.4) * 14);
        mgraphics.line_to(x + Math.cos(ang - 0.4) * 18, y + Math.sin(ang - 0.4) * 12);
        mgraphics.close_path();
        mgraphics.fill();
    }
}

function drawFill(left, sliderWidth, centerY, height) {
    var fillWidth = sliderWidth * eased;
    for (var i = 0; i < 4; i++) {
        var alpha = 0.22 - i * 0.04;
        mgraphics.set_source_rgba(0.2 + i * 0.2, 0.85, 1, alpha + hover * 0.08);
        mgraphics.rectangle(left, centerY - 20 + i * 4, fillWidth, 40 - i * 8);
        mgraphics.fill();
    }
    for (var j = 0; j < 32; j++) {
        if (j / 32 > eased) break;
        var t = j / 32;
        var x = left + sliderWidth * t;
        var y = centerY + Math.sin(t * Math.PI * 6 + flux) * 14;
        mgraphics.set_source_rgba(0.7, 1, 1, 0.12 + hover * 0.1);
        mgraphics.arc(x, y, 6 + Math.sin(t * 20 + flux * 2) * 3, 0, Math.PI * 2);
        mgraphics.fill();
    }
}

function drawHandle(left, sliderWidth, centerY) {
    var x = left + sliderWidth * eased;
    for (var i = 6; i >= 1; i--) {
        var alpha = 0.05 * i;
        mgraphics.set_source_rgba(0.3, 0.95, 1, alpha + hover * 0.1);
        mgraphics.arc(x, centerY, 20 + i * 3, 0, Math.PI * 2);
        mgraphics.stroke();
    }
    mgraphics.set_source_rgba(0.05, 0.15, 0.22, 0.95);
    mgraphics.rectangle(x - 16, centerY - 26, 32, 52);
    mgraphics.fill();
    var rays = 8;
    for (var r = 0; r < rays; r++) {
        var ang = Math.PI * 2 * r / rays + flux * 0.5;
        var len = 18 + 6 * Math.sin(flux * 2 + r);
        mgraphics.set_source_rgba(0.4 + hover * 0.5, 1, 1, 0.5 + 0.2 * hover);
        mgraphics.move_to(x, centerY);
        mgraphics.line_to(x + Math.cos(ang) * len, centerY + Math.sin(ang) * len);
        mgraphics.stroke();
    }
    mgraphics.set_source_rgba(1, 1, 1, 0.85);
    mgraphics.arc(x, centerY, 5 + hover * 2, 0, Math.PI * 2);
    mgraphics.fill();
}

function drawReadout(width, height) {
    var txt = "LATTICE SHEAR " + (val * 1.0).toFixed(3);
    mgraphics.select_font_face("Eurostile", "normal", "bold");
    mgraphics.set_font_size(12);
    var tm = mgraphics.text_measure(txt);
    var x = width * 0.5 - tm[0] * 0.5;
    mgraphics.set_source_rgba(0, 0, 0, 0.55);
    mgraphics.rectangle(x - 12, height * 0.16 - 12, tm[0] + 24, 25);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.4, 1, 0.95, 0.5 + hover * 0.4);
    mgraphics.move_to(x - 1, height * 0.16 + 5);
    mgraphics.show_text(txt);
    mgraphics.set_source_rgba(0.2, 0.85, 1, 1);
    mgraphics.move_to(x, height * 0.16 + 4);
    mgraphics.show_text(txt);
}

function bang() {
    mgraphics.redraw();
    outlet(0, val);
}

function clamp(v) {
    return Math.max(0, Math.min(1, v));
}

function msg_float(v) {
    val = clamp(v);
    notifyclients();
    bang();
}

function set(v) {
    val = clamp(v);
    notifyclients();
    mgraphics.redraw();
}

function setvalueof(v) {
    msg_float(v);
}

function getvalueof() {
    return val;
}

var isDragging = false;
var isHovering = false;
var last_x = 0;

function onclick(x, y) {
    var width = mgraphics.size[0];
    var height = mgraphics.size[1];
    var left = width * 0.08;
    var right = width * 0.92;
    if (y > height * 0.34 && y < height * 0.74 && x >= left && x <= right) {
        isDragging = true;
        msg_float((x - left) / (right - left));
    }
    last_x = x;
}
onclick.local = 1;

function ondrag(x, y, but, cmd, shift) {
    if (!isDragging) {
        return;
    }
    var width = mgraphics.size[0];
    var left = width * 0.08;
    var right = width * 0.92;
    var newVal = (x - left) / (right - left);
    if (shift) {
        newVal = val + (x - last_x) / width * 0.2;
    }
    msg_float(newVal);
    last_x = x;
}
ondrag.local = 1;

function onidleout() {
    isDragging = false;
    isHovering = false;
}
onidleout.local = 1;

function onmousemove(x, y) {
    var width = mgraphics.size[0];
    var height = mgraphics.size[1];
    var left = width * 0.08;
    var right = width * 0.92;
    isHovering = y > height * 0.34 && y < height * 0.74 && x >= left && x <= right;
}
onmousemove.local = 1;

function ondblclick() {
    msg_float(0.5);
}
ondblclick.local = 1;

function onresize() {
    mgraphics.redraw();
}
onresize.local = 1;

function notifydeleted() {
    animTask.cancel();
}
notifydeleted.local = 1;
