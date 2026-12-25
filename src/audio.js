// All sound is made on the fly, so the app needs no audio files.
let ctx, master, musicBus, timer, step = 0;
export const audio = { music: true, effects: true };

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = audio.music ? 0.32 : 0; musicBus.connect(master);
  const echo = ctx.createDelay(1), fb = ctx.createGain(); echo.delayTime.value = 0.34; fb.gain.value = 0.3; musicBus.connect(echo); echo.connect(fb); fb.connect(echo); fb.connect(master);
  timer = setInterval(tick, 310);
  document.addEventListener('visibilitychange', () => (document.hidden ? ctx.suspend() : ctx.resume()));
}
export function setMusic(on) { audio.music = on; if (musicBus) musicBus.gain.linearRampToValueAtTime(on ? 0.32 : 0, ctx.currentTime + 0.4); }

function note(freq, dur, type = 'sine', vol = 0.3, at = 0, to = master, slide = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(to); o.start(t); o.stop(t + dur + 0.05);
}
// A slow music box over four gentle chords.
const CH = [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [55, 59, 62, 69]], hz = (m) => 440 * 2 ** ((m - 69) / 12);
function tick() {
  if (!audio.music || ctx.state !== 'running') return;
  const c = CH[Math.floor(step / 16) % 4], s = step++ % 16;
  if (s === 0) { note(hz(c[0] - 12), 3.6, 'sine', 0.22, 0, musicBus); note(hz(c[2] - 12), 3.6, 'sine', 0.12, 0, musicBus); }
  if (s % 2 === 0 ? Math.random() < 0.78 : Math.random() < 0.2) { const f = hz(c[Math.floor(Math.random() * 4)] + 12); note(f, 1.5, 'sine', 0.16, 0, musicBus); note(f * 3, 0.5, 'sine', 0.03, 0, musicBus); }
}
let last = 0;
export function sfx(name) {
  if (!ctx || !audio.effects || ctx.state !== 'running') return;
  const now = performance.now(); if (now - last < 40) return; last = now;
  switch (name) {
    case 'tap': note(620, 0.07, 'sine', 0.16); break;
    case 'pick': note(420, 0.12, 'sine', 0.2, 0, master, 1.6); break;
    case 'place': note(300, 0.13, 'triangle', 0.32, 0, master, 0.6); note(880, 0.12, 'sine', 0.08, 0.03); break;
    case 'no': note(220, 0.16, 'triangle', 0.2, 0, master, 0.75); break;
    case 'build': [392, 494, 587, 784].forEach((f, i) => note(f, 0.25, 'triangle', 0.18, i * 0.06)); break;
    case 'remove': note(500, 0.18, 'sine', 0.2, 0, master, 0.45); break;
    case 'heart': [659, 880, 1047].forEach((f, i) => note(f, 0.35, 'sine', 0.12, i * 0.08)); break;
    case 'do': note(523, 0.12, 'sine', 0.1); note(784, 0.16, 'sine', 0.1, 0.08); break;
    case 'splash': for (let i = 0; i < 6; i++) note(500 + Math.random() * 900, 0.09, 'sine', 0.06, i * 0.06, master, 1.7); break;
    case 'talk': { const b = 330 + Math.random() * 160; for (let i = 0; i < 5; i++) note(b * (0.85 + Math.random() * 0.45), 0.09, 'triangle', 0.07, i * 0.11); break; }
    case 'tune': [523, 659, 784, 659, 880, 784, 1047].forEach((f, i) => note(f, 0.4, 'triangle', 0.1, i * 0.2)); break;
    case 'photo': note(1800, 0.03, 'square', 0.06); note(900, 0.05, 'square', 0.05, 0.07); break;
  }
}
