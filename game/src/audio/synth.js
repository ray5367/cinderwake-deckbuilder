// WebAudio synth: no audio files. SFX bank + a slow ember-pad music director.
let ctx = null, muted = false, musicTimer = null;
export function toggleMute() { muted = !muted; return muted; }
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, dur = 0.15, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { /* audio is optional */ }
}
export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.07, 240),
  hit: () => tone(160, 0.18, 'sawtooth', 0.06, -90),
  burn: () => { tone(900, 0.3, 'sawtooth', 0.04, -700); tone(1400, 0.2, 'sine', 0.03, -900); },
  block: () => tone(300, 0.12, 'square', 0.04),
  coin: () => { tone(1180, 0.09, 'sine', 0.06); setTimeout(() => tone(1560, 0.14, 'sine', 0.06), 70); },
  hurt: () => tone(110, 0.25, 'sawtooth', 0.08, -50),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.07), i * 160)),
  turn: () => tone(440, 0.08, 'sine', 0.04),
};
const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 196, 246.9]];
export function startMusic() {
  if (musicTimer) return;
  let step = 0;
  const bar = () => { if (!muted) CHORDS[step % 4].forEach(f => tone(f, 2.4, 'sine', 0.018)); step++; };
  bar(); musicTimer = setInterval(bar, 2600);
}
