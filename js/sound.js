// Web Audio 合成音效（不需要任何音檔）
import { getState } from './store.js';

let ctx = null;
export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    // iOS 需要在點擊當下播一個極短的聲音才會真正解鎖
    const b = ctx.createBuffer(1, 1, 22050); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
  } catch (e) { /* ignore */ }
}
function on() { return ctx && getState().sound; }

function tone(freq, dur, { type = 'sine', vol = 0.15, at = 0, slide = 0 } = {}) {
  if (!on()) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, { vol = 0.12, at = 0, hp = 800 } = {}) {
  if (!on()) return;
  const t = ctx.currentTime + at;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(ctx.destination); s.start(t);
}

export const SoundFX = {
  click: () => tone(660, 0.06, { type: 'triangle', vol: 0.08 }),
  coin: () => { tone(1320, 0.08, { type: 'square', vol: 0.06 }); tone(1760, 0.18, { type: 'square', vol: 0.06, at: 0.07 }); },
  shutter: () => { noise(0.05, { vol: 0.25, hp: 2000 }); noise(0.07, { vol: 0.18, hp: 1200, at: 0.08 }); },
  beep: () => tone(880, 0.12, { type: 'sine', vol: 0.12 }),
  tear: () => noise(0.12, { vol: 0.06, hp: 3000 }),
  printer: () => { for (let i = 0; i < 3; i++) { noise(0.35, { vol: 0.05, hp: 400, at: i * 0.45 }); tone(140, 0.3, { type: 'sawtooth', vol: 0.03, at: i * 0.45 }); } },
  shake: () => { for (let i = 0; i < 8; i++) noise(0.05, { vol: 0.09, hp: 1500, at: i * 0.11 }); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'triangle', vol: 0.12, at: i * 0.12 })),
  rise: () => tone(200, 1.7, { type: 'sawtooth', vol: 0.06, slide: 1400 }),
  pop: () => tone(520, 0.12, { type: 'sine', vol: 0.12, slide: 400 }),
  stamp: () => { tone(90, 0.12, { type: 'square', vol: 0.12 }); noise(0.06, { vol: 0.08, hp: 600 }); },
  wrong: () => { tone(300, 0.15, { type: 'square', vol: 0.06 }); tone(220, 0.22, { type: 'square', vol: 0.06, at: 0.13 }); },
  ready: () => { tone(988, 0.09, { type: 'triangle', vol: 0.1 }); tone(1319, 0.14, { type: 'triangle', vol: 0.1, at: 0.08 }); },
  rip: () => { noise(0.28, { vol: 0.16, hp: 1800 }); noise(0.16, { vol: 0.1, hp: 900, at: 0.12 }); },
  rattle: () => { for (let i = 0; i < 12; i++) { noise(0.035, { vol: 0.08, hp: 2500, at: i * 0.11 + Math.random() * 0.03 }); tone(1800 + Math.random() * 900, 0.03, { type: 'triangle', vol: 0.025, at: i * 0.11 }); } },
  clack: () => { tone(420, 0.06, { type: 'square', vol: 0.08 }); noise(0.05, { vol: 0.12, hp: 1200 }); tone(330, 0.06, { type: 'square', vol: 0.06, at: 0.09 }); noise(0.04, { vol: 0.08, hp: 1200, at: 0.09 }); },
  whoosh: () => { noise(0.4, { vol: 0.07, hp: 500 }); },
  sparkle: () => [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.12, { type: 'sine', vol: 0.05, at: i * 0.06 })),
  tape: () => { noise(0.22, { vol: 0.14, hp: 2400 }); tone(220, 0.1, { type: 'sawtooth', vol: 0.03 }); },
};
