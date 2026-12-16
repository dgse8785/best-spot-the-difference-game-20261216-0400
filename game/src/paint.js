// paint.js — every brush stroke of Lantern Twins.
// Small reusable picture pieces (houses, boats, lanterns, trees...) drawn with
// plain Canvas 2D paths. A scene is a list of these pieces; the two panels
// paint the same list, and a difference is one piece repainted with a twist.

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// --- backdrop pieces (identical on both panels) ---------------------------

export function paintSky(ctx, w, h, top, bottom) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export function paintStarField(ctx, w, h, seed, count) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h * 0.62;
    const r = 0.8 + rand() * 1.7;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, x, y, r, '#fff6e0');
  }
  ctx.globalAlpha = 1;
}

export function paintHills(ctx, w, baseY, color, seed, lift) {
  const rand = seededRandom(seed);
  ctx.beginPath();
  ctx.moveTo(0, baseY + 90);
  let y = baseY;
  for (let x = 0; x <= w; x += 56) {
    y = baseY - rand() * lift;
    ctx.quadraticCurveTo(x + 28, y - 18, x + 56, y + 8);
  }
  ctx.lineTo(w, baseY + 90);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function paintGround(ctx, w, h, topY, color, fleck, seed) {
  rect(ctx, 0, topY, w, h - topY, color);
  const rand = seededRandom(seed);
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, rand() * w, topY + 6 + rand() * (h - topY - 12),
      4 + rand() * 12, 1.6 + rand() * 2.4, fleck);
  }
  ctx.globalAlpha = 1;
}

export function paintWater(ctx, w, h, topY, color, sparkle, seed) {
  rect(ctx, 0, topY, w, h - topY, color);
  const rand = seededRandom(seed);
  for (let i = 0; i < 46; i++) {
    const x = rand() * w;
    const y = topY + 8 + rand() * (h - topY - 16);
    const len = 10 + rand() * 30;
    ctx.globalAlpha = 0.25 + rand() * 0.5;
    line(ctx, x, y, x + len, y, sparkle, 2.2);
  }
  ctx.globalAlpha = 1;
}

// --- scene pieces: each takes (ctx, el) with el = {x, y, s, c, c2, flip} --

function paintSun(ctx, el) {
  const glow = ctx.createRadialGradient(el.x, el.y, 4, el.x, el.y, 52 * el.s);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(el.x - 56 * el.s, el.y - 56 * el.s, 112 * el.s, 112 * el.s);
  circle(ctx, el.x, el.y, 24 * el.s, el.c);
  circle(ctx, el.x, el.y, 18 * el.s, el.c2 || '#ffe9b0');
}

function paintMoon(ctx, el) {
  circle(ctx, el.x, el.y, 21 * el.s, el.c);
  circle(ctx, el.x + 9 * el.s, el.y - 5 * el.s, 17 * el.s, el.c2 || '#241a4d');
  circle(ctx, el.x - 8 * el.s, el.y + 6 * el.s, 3.4 * el.s, 'rgba(190,175,220,0.7)');
  circle(ctx, el.x - 13 * el.s, el.y - 4 * el.s, 2.4 * el.s, 'rgba(190,175,220,0.7)');
}

function paintCloud(ctx, el) {
  ctx.globalAlpha = 0.92;
  ellipse(ctx, el.x, el.y, 34 * el.s, 13 * el.s, el.c);
  ellipse(ctx, el.x - 20 * el.s, el.y + 4 * el.s, 22 * el.s, 10 * el.s, el.c);
  ellipse(ctx, el.x + 22 * el.s, el.y + 4 * el.s, 24 * el.s, 11 * el.s, el.c);
  ellipse(ctx, el.x + 2 * el.s, el.y - 9 * el.s, 20 * el.s, 12 * el.s, el.c);
  ctx.globalAlpha = 1;
}

function paintBird(ctx, el) {
  const s = el.s;
  ctx.beginPath();
  ctx.arc(el.x - 9 * s, el.y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.strokeStyle = el.c;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(el.x + 9 * s, el.y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function paintHouse(ctx, el) {
  const s = el.s;
  const w = 74 * s;
  const h = 56 * s;
  rect(ctx, el.x - w / 2, el.y - h, w, h, el.c);
  triangle(ctx, el.x - w / 2 - 8 * s, el.y - h, el.x + w / 2 + 8 * s, el.y - h,
    el.x, el.y - h - 34 * s, el.c2 || '#8a4b3a');
  rect(ctx, el.x + w / 4, el.y - h - 30 * s, 10 * s, 20 * s, '#6e5a52');
  rect(ctx, el.x - 9 * s, el.y - 30 * s, 18 * s, 30 * s, '#5a3d2b');
  circle(ctx, el.x + 5 * s, el.y - 15 * s, 2 * s, '#ffd98a');
  rect(ctx, el.x - w / 2 + 8 * s, el.y - h + 12 * s, 15 * s, 15 * s, '#ffe9a8');
  rect(ctx, el.x + w / 2 - 23 * s, el.y - h + 12 * s, 15 * s, 15 * s, '#ffe9a8');
  line(ctx, el.x - w / 2 + 15.5 * s, el.y - h + 12 * s, el.x - w / 2 + 15.5 * s,
    el.y - h + 27 * s, '#8a6a4a', 1.6 * s);
  line(ctx, el.x + w / 2 - 15.5 * s, el.y - h + 12 * s, el.x + w / 2 - 15.5 * s,
    el.y - h + 27 * s, '#8a6a4a', 1.6 * s);
}

function paintLighthouse(ctx, el) {
  const s = el.s;
  const w = 34 * s;
  const h = 118 * s;
  ctx.beginPath();
  ctx.moveTo(el.x - w / 2, el.y);
  ctx.lineTo(el.x - w / 3, el.y - h);
  ctx.lineTo(el.x + w / 3, el.y - h);
  ctx.lineTo(el.x + w / 2, el.y);
  ctx.closePath();
  ctx.fillStyle = '#f2ead8';
  ctx.fill();
  ctx.save();
  ctx.clip();
  rect(ctx, el.x - w / 2, el.y - h * 0.78, w, h * 0.18, el.c);
  rect(ctx, el.x - w / 2, el.y - h * 0.44, w, h * 0.18, el.c);
  rect(ctx, el.x - w / 2, el.y - h * 0.12, w, h * 0.12, el.c);
  ctx.restore();
  rect(ctx, el.x - w / 2.4, el.y - h - 8 * s, w * 0.84, 8 * s, '#3a3550');
  rect(ctx, el.x - 10 * s, el.y - h - 26 * s, 20 * s, 18 * s, '#ffe9a8');
  triangle(ctx, el.x - 15 * s, el.y - h - 26 * s, el.x + 15 * s, el.y - h - 26 * s,
    el.x, el.y - h - 42 * s, el.c2 || '#3a3550');
  rect(ctx, el.x - 6 * s, el.y - 24 * s, 12 * s, 24 * s, '#4a3a2b');
}

function paintBoat(ctx, el) {
  const s = el.s;
  const dir = el.flip ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(el.x - 42 * s, el.y);
  ctx.lineTo(el.x + 42 * s, el.y);
  ctx.lineTo(el.x + 30 * s, el.y + 18 * s);
  ctx.lineTo(el.x - 28 * s, el.y + 18 * s);
  ctx.closePath();
  ctx.fillStyle = el.c;
  ctx.fill();
  rect(ctx, el.x - 42 * s, el.y - 5 * s, 84 * s, 6 * s, el.c2 || '#6e4a2f');
  line(ctx, el.x, el.y - 4 * s, el.x, el.y - 66 * s, '#5a4030', 3.4 * s);
  triangle(ctx, el.x + 3 * s, el.y - 64 * s, el.x + 3 * s, el.y - 8 * s,
    el.x + dir * 34 * s, el.y - 8 * s, '#fdf6e3');
  triangle(ctx, el.x - 3 * s, el.y - 56 * s, el.x - 3 * s, el.y - 8 * s,
    el.x - dir * 24 * s, el.y - 8 * s, el.c2 || '#e8dcc0');
  triangle(ctx, el.x, el.y - 66 * s, el.x, el.y - 56 * s,
    el.x + dir * 15 * s, el.y - 61 * s, '#e2483d');
  circle(ctx, el.x - 20 * s, el.y + 8 * s, 3.6 * s, '#ffe9a8');
  circle(ctx, el.x + 2 * s, el.y + 8 * s, 3.6 * s, '#ffe9a8');
  circle(ctx, el.x + 22 * s, el.y + 8 * s, 3.6 * s, '#ffe9a8');
}

function paintPine(ctx, el) {
  const s = el.s;
  rect(ctx, el.x - 4 * s, el.y - 16 * s, 8 * s, 16 * s, '#5a4030');
  triangle(ctx, el.x - 26 * s, el.y - 12 * s, el.x + 26 * s, el.y - 12 * s, el.x, el.y - 52 * s, el.c);
  triangle(ctx, el.x - 21 * s, el.y - 36 * s, el.x + 21 * s, el.y - 36 * s, el.x, el.y - 72 * s, el.c);
  triangle(ctx, el.x - 15 * s, el.y - 58 * s, el.x + 15 * s, el.y - 58 * s, el.x, el.y - 90 * s, el.c);
}

function paintRoundTree(ctx, el) {
  const s = el.s;
  rect(ctx, el.x - 5 * s, el.y - 34 * s, 10 * s, 34 * s, '#6e4a2f');
  circle(ctx, el.x, el.y - 58 * s, 30 * s, el.c);
  circle(ctx, el.x - 24 * s, el.y - 42 * s, 20 * s, el.c);
  circle(ctx, el.x + 24 * s, el.y - 42 * s, 20 * s, el.c);
  const fruit = el.c2 || '#e2483d';
  circle(ctx, el.x - 16 * s, el.y - 62 * s, 4 * s, fruit);
  circle(ctx, el.x + 12 * s, el.y - 74 * s, 4 * s, fruit);
  circle(ctx, el.x + 22 * s, el.y - 44 * s, 4 * s, fruit);
  circle(ctx, el.x - 4 * s, el.y - 40 * s, 4 * s, fruit);
  circle(ctx, el.x - 28 * s, el.y - 40 * s, 3.6 * s, fruit);
}

function paintLantern(ctx, el) {
  const s = el.s;
  const glow = ctx.createRadialGradient(el.x, el.y, 2, el.x, el.y, 30 * s);
  glow.addColorStop(0, 'rgba(255,190,90,0.75)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(el.x - 32 * s, el.y - 32 * s, 64 * s, 64 * s);
  ellipse(ctx, el.x, el.y, 13 * s, 16 * s, el.c);
  ctx.strokeStyle = 'rgba(90,40,20,0.55)';
  ctx.lineWidth = 1.4 * s;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(el.x, el.y, Math.abs(13 * k) * s + 1, 16 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, el.x - 6 * s, el.y - 19 * s, 12 * s, 4 * s, '#7a4a20');
  rect(ctx, el.x - 6 * s, el.y + 15 * s, 12 * s, 4 * s, '#7a4a20');
  line(ctx, el.x, el.y + 19 * s, el.x, el.y + 28 * s, el.c2 || '#e2483d', 2.4 * s);
}

function paintTent(ctx, el) {
  const s = el.s;
  triangle(ctx, el.x - 52 * s, el.y, el.x + 52 * s, el.y, el.x, el.y - 62 * s, el.c);
  triangle(ctx, el.x - 52 * s, el.y, el.x, el.y, el.x, el.y - 62 * s, 'rgba(0,0,0,0.14)');
  triangle(ctx, el.x - 17 * s, el.y, el.x + 17 * s, el.y, el.x, el.y - 38 * s, '#2e2440');
  triangle(ctx, el.x - 17 * s, el.y, el.x, el.y, el.x, el.y - 38 * s, el.c2 || '#f2c14e');
  line(ctx, el.x, el.y - 62 * s, el.x, el.y - 76 * s, '#5a4030', 2.6 * s);
  triangle(ctx, el.x, el.y - 76 * s, el.x, el.y - 66 * s, el.x + 16 * s, el.y - 71 * s, '#e2483d');
}

function paintCampfire(ctx, el) {
  const s = el.s;
  ellipse(ctx, el.x, el.y + 4 * s, 30 * s, 8 * s, 'rgba(0,0,0,0.25)');
  line(ctx, el.x - 24 * s, el.y + 4 * s, el.x + 20 * s, el.y - 6 * s, '#6e4a2f', 7 * s);
  line(ctx, el.x + 24 * s, el.y + 4 * s, el.x - 20 * s, el.y - 6 * s, '#7d5638', 7 * s);
  const flame = (w, h, fill, dy) => {
    ctx.beginPath();
    ctx.moveTo(el.x - w, el.y - 4 * s + dy);
    ctx.quadraticCurveTo(el.x - w, el.y - h * 0.6, el.x, el.y - h);
    ctx.quadraticCurveTo(el.x + w, el.y - h * 0.6, el.x + w, el.y - 4 * s + dy);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  flame(17 * s, 46 * s, el.c, 0);
  flame(11 * s, 34 * s, '#ff9d45', 2 * s);
  flame(6 * s, 22 * s, '#ffe9a8', 4 * s);
  circle(ctx, el.x - 30 * s, el.y + 2 * s, 6 * s, '#8d8578');
  circle(ctx, el.x + 30 * s, el.y + 2 * s, 6 * s, '#8d8578');
  circle(ctx, el.x - 14 * s, el.y + 8 * s, 5 * s, '#7a7264');
  circle(ctx, el.x + 15 * s, el.y + 8 * s, 5 * s, '#7a7264');
}

function paintMushroom(ctx, el) {
  const s = el.s;
  roundRectPath(ctx, el.x - 6 * s, el.y - 18 * s, 12 * s, 18 * s, 4 * s);
  ctx.fillStyle = '#f2ead8';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(el.x, el.y - 16 * s, 18 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = el.c;
  ctx.fill();
  circle(ctx, el.x - 8 * s, el.y - 24 * s, 3.4 * s, '#fdf6e3');
  circle(ctx, el.x + 6 * s, el.y - 28 * s, 2.8 * s, '#fdf6e3');
  circle(ctx, el.x + 1 * s, el.y - 20 * s, 2.2 * s, '#fdf6e3');
}

function paintFlowerPatch(ctx, el) {
  const s = el.s;
  const rand = seededRandom(el.seed || 7);
  for (let i = 0; i < 7; i++) {
    const fx = el.x + (rand() - 0.5) * 56 * s;
    const fy = el.y - rand() * 8 * s;
    line(ctx, fx, fy, fx, fy - 14 * s, '#3f7d4e', 2 * s);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 4.4 * s, fy - 16 * s + Math.sin(a) * 4.4 * s, 3.6 * s, el.c);
    }
    circle(ctx, fx, fy - 16 * s, 3 * s, '#ffd94d');
  }
}

function paintCrate(ctx, el) {
  const s = el.s;
  rect(ctx, el.x - 20 * s, el.y - 34 * s, 40 * s, 34 * s, el.c);
  ctx.strokeStyle = 'rgba(70,45,25,0.8)';
  ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(el.x - 20 * s, el.y - 34 * s, 40 * s, 34 * s);
  line(ctx, el.x - 20 * s, el.y - 34 * s, el.x + 20 * s, el.y, 'rgba(70,45,25,0.65)', 2.2 * s);
  line(ctx, el.x + 20 * s, el.y - 34 * s, el.x - 20 * s, el.y, 'rgba(70,45,25,0.65)', 2.2 * s);
  circle(ctx, el.x - 10 * s, el.y - 38 * s, 7 * s, el.c2 || '#e2483d');
  circle(ctx, el.x + 2 * s, el.y - 41 * s, 7 * s, el.c2 || '#e2483d');
  circle(ctx, el.x + 13 * s, el.y - 37 * s, 6.4 * s, el.c2 || '#e2483d');
}

function paintJar(ctx, el) {
  const s = el.s;
  roundRectPath(ctx, el.x - 13 * s, el.y - 36 * s, 26 * s, 36 * s, 7 * s);
  ctx.fillStyle = el.c;
  ctx.fill();
  rect(ctx, el.x - 9 * s, el.y - 43 * s, 18 * s, 8 * s, el.c2 || '#7a4a20');
  ellipse(ctx, el.x - 5 * s, el.y - 22 * s, 3.4 * s, 9 * s, 'rgba(255,255,255,0.45)');
}

function paintBarrel(ctx, el) {
  const s = el.s;
  roundRectPath(ctx, el.x - 17 * s, el.y - 42 * s, 34 * s, 42 * s, 9 * s);
  ctx.fillStyle = el.c;
  ctx.fill();
  rect(ctx, el.x - 17 * s, el.y - 34 * s, 34 * s, 4.6 * s, '#4a4a58');
  rect(ctx, el.x - 17 * s, el.y - 12 * s, 34 * s, 4.6 * s, '#4a4a58');
  ellipse(ctx, el.x, el.y - 42 * s, 17 * s, 4.6 * s, el.c2 || '#9a6a42');
}

function paintStall(ctx, el) {
  const s = el.s;
  rect(ctx, el.x - 52 * s, el.y - 46 * s, 104 * s, 46 * s, el.c2 || '#7d5638');
  rect(ctx, el.x - 56 * s, el.y - 54 * s, 112 * s, 10 * s, '#5a4030');
  line(ctx, el.x - 50 * s, el.y - 54 * s, el.x - 50 * s, el.y - 104 * s, '#5a4030', 5 * s);
  line(ctx, el.x + 50 * s, el.y - 54 * s, el.x + 50 * s, el.y - 104 * s, '#5a4030', 5 * s);
  for (let i = 0; i < 6; i++) {
    const sx = el.x - 60 * s + i * 20 * s;
    ctx.beginPath();
    ctx.moveTo(sx, el.y - 118 * s);
    ctx.lineTo(sx + 20 * s, el.y - 118 * s);
    ctx.lineTo(sx + 17 * s, el.y - 92 * s);
    ctx.arc(sx + 10 * s, el.y - 92 * s, 7 * s, 0, Math.PI);
    ctx.lineTo(sx + 3 * s, el.y - 92 * s);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#fdf6e3' : el.c;
    ctx.fill();
  }
  const goods = ['#e2483d', '#f2c14e', '#7fb069', '#e88ca0', '#f28c45'];
  for (let i = 0; i < 5; i++) {
    circle(ctx, el.x - 38 * s + i * 19 * s, el.y - 62 * s, 8 * s, goods[i]);
    circle(ctx, el.x - 38 * s + i * 19 * s, el.y - 74 * s, 6.4 * s, goods[(i + 2) % 5]);
  }
}

function paintTelescope(ctx, el) {
  const s = el.s;
  const dir = el.flip ? -1 : 1;
  line(ctx, el.x, el.y - 34 * s, el.x - 22 * s, el.y, '#4a4a58', 4.4 * s);
  line(ctx, el.x, el.y - 34 * s, el.x + 22 * s, el.y, '#4a4a58', 4.4 * s);
  line(ctx, el.x, el.y - 34 * s, el.x + 2 * s, el.y, '#3a3a48', 4.4 * s);
  ctx.save();
  ctx.translate(el.x, el.y - 40 * s);
  ctx.rotate(dir * -0.62);
  roundRectPath(ctx, -8 * s, -11 * s, 76 * s, 22 * s, 9 * s);
  ctx.fillStyle = el.c;
  ctx.fill();
  rect(ctx, 52 * s, -13 * s, 16 * s, 26 * s, el.c2 || '#c9973f');
  rect(ctx, -16 * s, -6 * s, 10 * s, 12 * s, '#3a3a48');
  circle(ctx, 66 * s, 0, 8 * s, '#bfe3ff');
  ctx.restore();
}

function paintDome(ctx, el) {
  const s = el.s;
  rect(ctx, el.x - 58 * s, el.y - 52 * s, 116 * s, 52 * s, el.c2 || '#4a4370');
  ctx.beginPath();
  ctx.arc(el.x, el.y - 52 * s, 58 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = el.c;
  ctx.fill();
  ctx.save();
  ctx.translate(el.x, el.y - 52 * s);
  ctx.rotate(-0.5);
  rect(ctx, 6 * s, -62 * s, 17 * s, 62 * s, '#241a4d');
  ctx.restore();
  rect(ctx, el.x - 10 * s, el.y - 34 * s, 20 * s, 34 * s, '#2e2440');
  circle(ctx, el.x + 6 * s, el.y - 17 * s, 2.2 * s, '#ffd98a');
  rect(ctx, el.x - 44 * s, el.y - 40 * s, 16 * s, 16 * s, '#ffe9a8');
  rect(ctx, el.x + 28 * s, el.y - 40 * s, 16 * s, 16 * s, '#ffe9a8');
}

function paintPlanet(ctx, el) {
  const s = el.s;
  circle(ctx, el.x, el.y, 26 * s, el.c);
  ctx.save();
  ctx.beginPath();
  ctx.arc(el.x, el.y, 26 * s, 0, Math.PI * 2);
  ctx.clip();
  ellipse(ctx, el.x - 6 * s, el.y - 10 * s, 30 * s, 6 * s, 'rgba(255,255,255,0.35)');
  ellipse(ctx, el.x + 4 * s, el.y + 8 * s, 30 * s, 7 * s, 'rgba(0,0,0,0.18)');
  circle(ctx, el.x + 10 * s, el.y - 2 * s, 6 * s, el.c2 || '#e88ca0');
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(el.x, el.y + 4 * s, 46 * s, 12 * s, -0.32, 0.15 * Math.PI, 0.95 * Math.PI);
  ctx.strokeStyle = 'rgba(255,233,168,0.9)';
  ctx.lineWidth = 5 * s;
  ctx.stroke();
}

function paintRocket(ctx, el) {
  const s = el.s;
  ellipse(ctx, el.x, el.y - 52 * s, 17 * s, 40 * s, '#f2ead8');
  triangle(ctx, el.x - 16 * s, el.y - 78 * s, el.x + 16 * s, el.y - 78 * s, el.x, el.y - 108 * s, el.c);
  circle(ctx, el.x, el.y - 62 * s, 9 * s, '#7fc4e8');
  circle(ctx, el.x, el.y - 62 * s, 9 * s, 'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.arc(el.x, el.y - 62 * s, 9 * s, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3 * s;
  ctx.stroke();
  triangle(ctx, el.x - 14 * s, el.y - 34 * s, el.x - 32 * s, el.y - 4 * s, el.x - 12 * s, el.y - 10 * s, el.c);
  triangle(ctx, el.x + 14 * s, el.y - 34 * s, el.x + 32 * s, el.y - 4 * s, el.x + 12 * s, el.y - 10 * s, el.c);
  rect(ctx, el.x - 17 * s, el.y - 22 * s, 34 * s, 7 * s, el.c2 || '#c9973f');
}

function paintCat(ctx, el) {
  const s = el.s;
  const dir = el.flip ? -1 : 1;
  ellipse(ctx, el.x, el.y - 12 * s, 20 * s, 13 * s, el.c);
  circle(ctx, el.x + dir * 18 * s, el.y - 24 * s, 11 * s, el.c);
  triangle(ctx, el.x + dir * 10 * s, el.y - 32 * s, el.x + dir * 15 * s, el.y - 42 * s,
    el.x + dir * 18 * s, el.y - 31 * s, el.c);
  triangle(ctx, el.x + dir * 20 * s, el.y - 33 * s, el.x + dir * 27 * s, el.y - 41 * s,
    el.x + dir * 28 * s, el.y - 29 * s, el.c);
  ctx.beginPath();
  ctx.arc(el.x - dir * 22 * s, el.y - 16 * s, 13 * s,
    dir > 0 ? Math.PI * 0.4 : Math.PI * 1.1, dir > 0 ? Math.PI * 1.25 : Math.PI * 1.95);
  ctx.strokeStyle = el.c;
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, el.x + dir * 22 * s, el.y - 25 * s, 1.9 * s, '#241a2e');
  rect(ctx, el.x - 12 * s, el.y - 6 * s, 6 * s, 7 * s, el.c);
  rect(ctx, el.x + 8 * s, el.y - 6 * s, 6 * s, 7 * s, el.c);
}

function paintSignpost(ctx, el) {
  const s = el.s;
  rect(ctx, el.x - 3.4 * s, el.y - 74 * s, 6.8 * s, 74 * s, '#6e4a2f');
  const board = (y, dir, fill) => {
    ctx.beginPath();
    ctx.moveTo(el.x, y);
    ctx.lineTo(el.x + dir * 40 * s, y);
    ctx.lineTo(el.x + dir * 50 * s, y + 8 * s);
    ctx.lineTo(el.x + dir * 40 * s, y + 16 * s);
    ctx.lineTo(el.x, y + 16 * s);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  board(el.y - 74 * s, 1, el.c);
  board(el.y - 52 * s, -1, el.c2 || '#7fb069');
  circle(ctx, el.x, el.y - 78 * s, 5 * s, '#c9973f');
}

function paintFence(ctx, el) {
  const s = el.s;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const fx = el.x - 55 * s + i * 22 * s;
    rect(ctx, fx - 4 * s, el.y - 34 * s, 8 * s, 34 * s, el.c);
    triangle(ctx, fx - 4 * s, el.y - 34 * s, fx + 4 * s, el.y - 34 * s, fx, el.y - 42 * s, el.c);
  }
  rect(ctx, el.x - 60 * s, el.y - 28 * s, 120 * s, 5 * s, el.c2 || '#8a6a4a');
  rect(ctx, el.x - 60 * s, el.y - 13 * s, 120 * s, 5 * s, el.c2 || '#8a6a4a');
}

function paintRock(ctx, el) {
  const s = el.s;
  ctx.beginPath();
  ctx.moveTo(el.x - 26 * s, el.y);
  ctx.lineTo(el.x - 16 * s, el.y - 20 * s);
  ctx.lineTo(el.x + 2 * s, el.y - 28 * s);
  ctx.lineTo(el.x + 20 * s, el.y - 16 * s);
  ctx.lineTo(el.x + 27 * s, el.y);
  ctx.closePath();
  ctx.fillStyle = el.c;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(el.x - 16 * s, el.y - 20 * s);
  ctx.lineTo(el.x + 2 * s, el.y - 28 * s);
  ctx.lineTo(el.x + 4 * s, el.y - 8 * s);
  ctx.lineTo(el.x - 8 * s, el.y - 6 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
}

function paintStringLights(ctx, el) {
  const s = el.s;
  const span = 150 * s;
  ctx.beginPath();
  ctx.moveTo(el.x - span / 2, el.y);
  ctx.quadraticCurveTo(el.x, el.y + 34 * s, el.x + span / 2, el.y);
  ctx.strokeStyle = 'rgba(40,30,60,0.85)';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  const colors = [el.c, '#ffd94d', '#7fc4e8', '#e88ca0', '#7fb069'];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const bx = el.x - span / 2 + span * t;
    const by = el.y + 2 * 34 * s * t * (1 - t) + 6 * s;
    circle(ctx, bx, by, 5.4 * s, colors[i % colors.length]);
    circle(ctx, bx - 1.6 * s, by - 1.8 * s, 1.7 * s, 'rgba(255,255,255,0.85)');
  }
}

function paintAnchorSign(ctx, el) {
  const s = el.s;
  rect(ctx, el.x - 4 * s, el.y - 58 * s, 8 * s, 58 * s, '#5a4030');
  roundRectPath(ctx, el.x - 30 * s, el.y - 96 * s, 60 * s, 42 * s, 7 * s);
  ctx.fillStyle = el.c;
  ctx.fill();
  ctx.strokeStyle = '#fdf6e3';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(el.x, el.y - 86 * s, 5 * s, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, el.x, el.y - 81 * s, el.x, el.y - 62 * s, '#fdf6e3', 3.4 * s);
  line(ctx, el.x - 11 * s, el.y - 76 * s, el.x + 11 * s, el.y - 76 * s, '#fdf6e3', 3.4 * s);
  ctx.beginPath();
  ctx.arc(el.x, el.y - 72 * s, 13 * s, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

const PAINTERS = {
  sun: paintSun, moon: paintMoon, cloud: paintCloud, bird: paintBird,
  house: paintHouse, lighthouse: paintLighthouse, boat: paintBoat,
  pine: paintPine, tree: paintRoundTree, lantern: paintLantern,
  tent: paintTent, campfire: paintCampfire, mushroom: paintMushroom,
  flowers: paintFlowerPatch, crate: paintCrate, jar: paintJar,
  barrel: paintBarrel, stall: paintStall, telescope: paintTelescope,
  dome: paintDome, planet: paintPlanet, rocket: paintRocket,
  cat: paintCat, signpost: paintSignpost, fence: paintFence,
  rock: paintRock, lights: paintStringLights, anchorsign: paintAnchorSign,
};

// Rough half-extents per kind, used for click radius and marker rings.
export const KIND_RADIUS = {
  sun: 30, moon: 26, cloud: 40, bird: 20, house: 52, lighthouse: 34,
  boat: 52, pine: 34, tree: 44, lantern: 24, tent: 56, campfire: 38,
  mushroom: 24, flowers: 36, crate: 30, jar: 24, barrel: 26, stall: 72,
  telescope: 48, dome: 72, planet: 52, rocket: 44, cat: 34, signpost: 40,
  fence: 64, rock: 32, lights: 80, anchorsign: 38,
};

export function paintElement(ctx, el) {
  const painter = PAINTERS[el.kind];
  if (painter) painter(ctx, el);
}
