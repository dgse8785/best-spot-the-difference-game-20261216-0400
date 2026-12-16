// main.js — Lantern Twins game flow: levels, timer, scoring, hints,
// mouse + keyboard marking, found-marker animation and the end screens.
// The pictures themselves are painted by scenes.js / paint.js; this file
// only decides what happens when the player hunts.

import { SCENES, LEVELS, PANEL_W, PANEL_H, paintScene, elementCentre } from './scenes.js';
import {
  playFound, playWrong, playHint, playTick, playLevelClear, playTimeUp,
  playClick, setSoundEnabled, isSoundEnabled,
} from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const SCALE = 2; // canvas backing store is 2x for crisp lines
canvas.width = 1180 * SCALE;
canvas.height = 470 * SCALE;
ctx.scale(SCALE, SCALE);

const PANELS = [
  { x: 8, y: 24, side: 'left', label: 'ORIGINAL' },
  { x: 612, y: 24, side: 'right', label: 'THE TWIN' },
];

const el = (id) => document.getElementById(id);
const hud = {
  remaining: el('remaining'), found: el('foundCount'), clock: el('clock'),
  score: el('score'), level: el('levelName'), fill: el('timerFill'),
  dots: el('dots'), message: el('message'), hintsLeft: el('hintsLeft'),
  hintButton: el('hintButton'), overlay: el('overlay'),
  overlayTitle: el('overlayTitle'), overlayText: el('overlayText'),
  overlayStats: el('overlayStats'), overlayButton: el('overlayButton'),
};

const game = {
  levelIndex: 0,
  level: null,
  scene: null,
  diffs: [],          // {diff, centre, radius, found, foundAt}
  foundCount: 0,
  score: 0,
  levelStartScore: 0,
  streak: 0,
  mistakes: 0,
  hints: 3,
  secondsLeft: 0,
  state: 'playing',   // playing | clear | lost | won
  hintUntil: 0,
  hintTarget: null,
  wrongMarks: [],     // {panel, x, y, at}
  particles: [],
  ring: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTickSecond: -1,
  panelImages: [null, null],
};

function renderPanelImages() {
  game.panelImages = PANELS.map((panel) => {
    const off = document.createElement('canvas');
    off.width = PANEL_W * SCALE;
    off.height = PANEL_H * SCALE;
    const octx = off.getContext('2d');
    octx.scale(SCALE, SCALE);
    paintScene(octx, game.scene, game.level, panel.side);
    return off;
  });
}

function startLevel(index, keepScore) {
  game.levelIndex = index;
  game.level = LEVELS[index];
  game.scene = SCENES[game.level.scene];
  if (!keepScore) game.score = 0;
  game.levelStartScore = game.score;
  game.streak = 0;
  game.mistakes = 0;
  game.hints = game.level.hints;
  game.secondsLeft = game.level.seconds;
  game.state = 'playing';
  game.hintTarget = null;
  game.wrongMarks = [];
  game.particles = [];
  game.lastTickSecond = -1;
  const byId = new Map(game.scene.elements.map((e) => [e.id, e]));
  game.diffs = game.level.diffs.map((diff) => {
    const piece = byId.get(diff.id);
    const centre = elementCentre(piece);
    if (diff.dx) centre.x += diff.dx / 2;
    if (diff.dy) centre.y += diff.dy / 2;
    return {
      diff, centre,
      radius: Math.max(30, Math.min(56, centre.r * 0.82)),
      found: false, foundAt: 0,
    };
  });
  game.foundCount = 0;
  renderPanelImages();
  hud.overlay.hidden = true;
  hud.message.textContent = game.level.intro;
  buildDots();
  updateHud();
}

function buildDots() {
  hud.dots.innerHTML = '';
  for (let i = 0; i < game.diffs.length; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    hud.dots.appendChild(dot);
  }
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  const remaining = game.diffs.length - game.foundCount;
  hud.remaining.textContent = String(remaining);
  hud.found.textContent = `${game.foundCount} / ${game.diffs.length}`;
  hud.clock.textContent = formatClock(game.secondsLeft);
  hud.clock.classList.toggle('low', game.secondsLeft <= 15 && game.state === 'playing');
  hud.score.textContent = String(game.score);
  hud.level.textContent = `${game.levelIndex + 1} · ${game.level.name}`;
  const frac = Math.max(0, game.secondsLeft / game.level.seconds);
  hud.fill.style.width = `${frac * 100}%`;
  hud.fill.classList.toggle('low', game.secondsLeft <= 15);
  hud.hintsLeft.textContent = `(${game.hints})`;
  hud.hintButton.disabled = game.hints <= 0 || game.state !== 'playing';
  [...hud.dots.children].forEach((dot, i) => {
    dot.classList.toggle('found', i < game.foundCount);
  });
}

function burst(panelIndex, x, y) {
  const panel = PANELS[panelIndex];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 90;
    game.particles.push({
      x: panel.x + x, y: panel.y + y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 30,
      born: performance.now(), life: 620 + Math.random() * 300,
      color: ['#ffd98a', '#ffb84d', '#fff6e0', '#7fe0b2'][i % 4],
    });
  }
}

function markAt(panelIndex, x, y) {
  if (game.state !== 'playing') return;
  let nearest = null;
  let nearestDist = Infinity;
  for (const item of game.diffs) {
    const d = Math.hypot(x - item.centre.x, y - item.centre.y);
    if (d < nearestDist) { nearestDist = d; nearest = item; }
  }
  if (nearest && nearestDist <= nearest.radius) {
    if (nearest.found) {
      hud.message.textContent = 'You already found that one — keep hunting!';
      return;
    }
    nearest.found = true;
    nearest.foundAt = performance.now();
    game.foundCount += 1;
    game.streak += 1;
    const gained = 100 + (game.streak - 1) * 20;
    game.score += gained;
    if (game.hintTarget === nearest) game.hintTarget = null;
    burst(panelIndex, nearest.centre.x, nearest.centre.y);
    burst(1 - panelIndex, nearest.centre.x, nearest.centre.y);
    playFound(game.streak);
    const remaining = game.diffs.length - game.foundCount;
    hud.message.textContent = remaining > 0
      ? `${nearest.diff.label} +${gained} — ${remaining} still hiding.`
      : nearest.diff.label;
    if (remaining === 0) levelClear();
  } else {
    game.streak = 0;
    game.mistakes += 1;
    game.secondsLeft = Math.max(0, game.secondsLeft - 5);
    game.score = Math.max(game.levelStartScore, game.score - 25);
    game.wrongMarks.push({ panel: panelIndex, x, y, at: performance.now() });
    playWrong();
    hud.message.textContent = 'Nothing different there — minus 5 seconds!';
    if (game.secondsLeft <= 0) timeUp();
  }
  updateHud();
}

function useHint() {
  if (game.state !== 'playing' || game.hints <= 0) return;
  const hidden = game.diffs.filter((d) => !d.found);
  if (!hidden.length) return;
  game.hints -= 1;
  game.score = Math.max(game.levelStartScore, game.score - 50);
  game.hintTarget = hidden[Math.floor(Math.random() * hidden.length)];
  game.hintUntil = performance.now() + 2400;
  playHint();
  hud.message.textContent = 'A lantern flares near one hiding difference…';
  updateHud();
}

function showOverlay(title, text, stats, buttonLabel) {
  hud.overlayTitle.textContent = title;
  hud.overlayText.textContent = text;
  hud.overlayStats.innerHTML = stats
    .map(([label, value]) => `<div><b>${value}</b>${label}</div>`).join('');
  hud.overlayButton.textContent = buttonLabel;
  hud.overlay.hidden = false;
  hud.overlayButton.focus();
}

function levelClear() {
  const timeBonus = Math.ceil(game.secondsLeft) * 5;
  game.score += timeBonus;
  const last = game.levelIndex === LEVELS.length - 1;
  game.state = last ? 'won' : 'clear';
  playLevelClear();
  updateHud();
  if (last) {
    showOverlay('You lit every lantern!',
      'All six twin pictures solved. The harbor, forest and market can rest easy.',
      [['final score', game.score], ['mistakes', game.mistakes], ['time bonus', `+${timeBonus}`]],
      'Play again');
  } else {
    showOverlay(`${game.level.name} — clear!`,
      `Every difference found with ${formatClock(game.secondsLeft)} to spare.`,
      [['score', game.score], ['mistakes', game.mistakes], ['time bonus', `+${timeBonus}`]],
      `Next: ${LEVELS[game.levelIndex + 1].name}`);
  }
}

function timeUp() {
  game.state = 'lost';
  playTimeUp();
  updateHud();
  const remaining = game.diffs.length - game.foundCount;
  showOverlay('The lanterns dimmed…',
    `${remaining} difference${remaining === 1 ? '' : 's'} stayed hidden — they are ringed in red behind this card.`,
    [['found', `${game.foundCount} / ${game.diffs.length}`], ['score', game.score], ['mistakes', game.mistakes]],
    'Try this level again');
}

// --- drawing ---------------------------------------------------------------

function drawMarker(x, y, radius, now, foundAt, style) {
  const age = now - foundAt;
  const pop = age < 320 ? 1 + 0.55 * (1 - age / 320) : 1;
  const pulse = 1 + Math.sin(now / 260) * 0.045;
  const r = radius * pop * pulse;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = style.ring;
  ctx.lineWidth = 4.5;
  if (style.dashed) ctx.setLineDash([9, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.strokeStyle = style.halo;
  ctx.lineWidth = 2;
  ctx.stroke();
  // check tick at the top of the ring
  const tx = x + r * 0.72;
  const ty = y - r * 0.72;
  ctx.beginPath();
  ctx.arc(tx, ty, 11, 0, Math.PI * 2);
  ctx.fillStyle = style.badge;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tx - 5, ty);
  ctx.lineTo(tx - 1.5, ty + 4);
  ctx.lineTo(tx + 5.5, ty - 4.5);
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawBoard(now) {
  ctx.clearRect(0, 0, 1180, 470);
  const bg = ctx.createLinearGradient(0, 0, 0, 470);
  bg.addColorStop(0, '#2c2160');
  bg.addColorStop(1, '#1a1240');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1180, 470);

  PANELS.forEach((panel, i) => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, PANEL_W, PANEL_H, 14);
    ctx.clip();
    ctx.drawImage(game.panelImages[i], panel.x, panel.y, PANEL_W, PANEL_H);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, PANEL_W, PANEL_H, 14);
    ctx.strokeStyle = 'rgba(255,217,138,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // label tab: outer corner of each panel, clear of the centre pill
    ctx.font = 'bold 13px Verdana, sans-serif';
    const tw = ctx.measureText(panel.label).width + 26;
    const tabX = i === 0 ? panel.x + 14 : panel.x + PANEL_W - 14 - tw;
    ctx.beginPath();
    ctx.roundRect(tabX, panel.y - 13, tw, 26, 13);
    ctx.fillStyle = '#ffb84d';
    ctx.fill();
    ctx.fillStyle = '#2a1c05';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(panel.label, tabX + tw / 2, panel.y + 1);
  });

  // centre pill: how many are still hiding
  const remaining = game.diffs.length - game.foundCount;
  ctx.beginPath();
  ctx.roundRect(590 - 64, 2, 128, 34, 17);
  ctx.fillStyle = remaining === 0 ? '#3f9d63' : '#e2483d';
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(remaining === 0 ? 'ALL FOUND' : `${remaining} TO FIND`, 590, 20);

  // found markers on both panels; missed ones in red after time up
  for (const item of game.diffs) {
    if (item.found) {
      for (const panel of PANELS) {
        drawMarker(panel.x + item.centre.x, panel.y + item.centre.y,
          item.radius, now, item.foundAt,
          { ring: '#2ee66b', halo: 'rgba(46,230,107,0.45)', badge: '#1f9d4d' });
      }
    } else if (game.state === 'lost') {
      for (const panel of PANELS) {
        drawMarker(panel.x + item.centre.x, panel.y + item.centre.y,
          item.radius, now, now - 1000,
          { ring: '#ff5a4d', halo: 'rgba(255,90,77,0.4)', badge: '#c93a30', dashed: true });
      }
    }
  }

  // hint flare
  if (game.hintTarget && now < game.hintUntil && !game.hintTarget.found) {
    const t = 1 - (game.hintUntil - now) / 2400;
    for (const panel of PANELS) {
      const x = panel.x + game.hintTarget.centre.x;
      const y = panel.y + game.hintTarget.centre.y;
      const r = 26 + Math.sin(now / 130) * 8;
      ctx.beginPath();
      ctx.arc(x, y, r + 26, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,217,138,${0.75 * (1 - t)})`;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -now / 40;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // wrong-click crosses
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.at < 750);
  for (const mark of game.wrongMarks) {
    const panel = PANELS[mark.panel];
    const fade = 1 - (now - mark.at) / 750;
    const x = panel.x + mark.x;
    const y = panel.y + mark.y;
    ctx.strokeStyle = `rgba(255,90,77,${fade})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
  }

  // particles
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  for (const p of game.particles) {
    const age = (now - p.born) / 1000;
    const fade = 1 - (now - p.born) / p.life;
    ctx.globalAlpha = Math.max(0, fade);
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // keyboard ring
  if (game.ring.visible && game.state === 'playing') {
    const panel = PANELS[game.ring.panel];
    const x = panel.x + game.ring.x;
    const y = panel.y + game.ring.y;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff6e0';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -now / 50;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6e0';
    ctx.fill();
  }
}

// --- input -----------------------------------------------------------------

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1180 / rect.width),
    y: (event.clientY - rect.top) * (470 / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const point = canvasPoint(event);
  const panelIndex = PANELS.findIndex((p) =>
    point.x >= p.x && point.x <= p.x + PANEL_W && point.y >= p.y && point.y <= p.y + PANEL_H);
  if (panelIndex < 0) return;
  const panel = PANELS[panelIndex];
  game.ring = { panel: panelIndex, x: point.x - panel.x, y: point.y - panel.y, visible: false };
  markAt(panelIndex, point.x - panel.x, point.y - panel.y);
});

canvas.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 48 : 18;
  const ring = game.ring;
  switch (event.key) {
    case 'ArrowLeft': ring.x = Math.max(8, ring.x - step); ring.visible = true; break;
    case 'ArrowRight': ring.x = Math.min(PANEL_W - 8, ring.x + step); ring.visible = true; break;
    case 'ArrowUp': ring.y = Math.max(8, ring.y - step); ring.visible = true; break;
    case 'ArrowDown': ring.y = Math.min(PANEL_H - 8, ring.y + step); ring.visible = true; break;
    case 'Tab': ring.panel = 1 - ring.panel; ring.visible = true; break;
    case 'Enter':
    case ' ':
      ring.visible = true;
      markAt(ring.panel, ring.x, ring.y);
      break;
    default: return;
  }
  event.preventDefault();
});

document.addEventListener('keydown', (event) => {
  if (event.target === hud.overlayButton && (event.key === 'Enter' || event.key === ' ')) return;
  const key = event.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'r' && game.state === 'playing') { playClick(); startLevel(game.levelIndex, true); game.score = game.levelStartScore; updateHud(); }
  else if (key === 'm') toggleSound();
});

function toggleSound() {
  setSoundEnabled(!isSoundEnabled());
  el('soundButton').innerHTML = isSoundEnabled() ? 'Sound on <kbd>M</kbd>' : 'Sound off <kbd>M</kbd>';
  if (isSoundEnabled()) playClick();
}

hud.hintButton.addEventListener('click', useHint);
el('restartButton').addEventListener('click', () => {
  playClick();
  const keep = game.levelStartScore;
  startLevel(game.levelIndex, true);
  game.score = keep;
  game.levelStartScore = keep;
  updateHud();
});
el('soundButton').addEventListener('click', toggleSound);
hud.overlayButton.addEventListener('click', () => {
  playClick();
  if (game.state === 'clear') startLevel(game.levelIndex + 1, true);
  else if (game.state === 'won') startLevel(0, false);
  else if (game.state === 'lost') {
    const keep = game.levelStartScore;
    startLevel(game.levelIndex, true);
    game.score = keep;
    game.levelStartScore = keep;
    updateHud();
  }
});

// --- main loop -------------------------------------------------------------

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.state === 'playing') {
    game.secondsLeft -= dt;
    const whole = Math.ceil(game.secondsLeft);
    if (whole <= 10 && whole >= 1 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      playTick();
    }
    if (game.secondsLeft <= 0) {
      game.secondsLeft = 0;
      timeUp();
    }
    updateHud();
  }
  drawBoard(now);
  requestAnimationFrame(frame);
}

startLevel(0, false);
requestAnimationFrame(frame);
