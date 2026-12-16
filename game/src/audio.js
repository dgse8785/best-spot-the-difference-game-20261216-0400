// audio.js — Lantern Twins sounds, synthesised live with WebAudio.
// No audio files: every chime, buzz and fanfare is a few oscillators.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gain) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
}

export function isSoundEnabled() {
  return enabled;
}

// A bright two-note chime; climbs a step with each find in a streak.
export function playFound(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.08);
}

export function playWrong() {
  tone(196, 0, 0.2, 'square', 0.05);
  tone(147, 0.09, 0.26, 'square', 0.05);
}

export function playHint() {
  tone(1175, 0, 0.18, 'sine', 0.1);
  tone(1568, 0.1, 0.24, 'sine', 0.1);
  tone(2093, 0.2, 0.3, 'sine', 0.07);
}

export function playTick() {
  tone(1046, 0, 0.07, 'triangle', 0.07);
}

export function playLevelClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.14));
  tone(1318, 0.56, 0.6, 'sine', 0.12);
}

export function playTimeUp() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.4, 'triangle', 0.13));
}

export function playClick() {
  tone(880, 0, 0.08, 'triangle', 0.06);
}
