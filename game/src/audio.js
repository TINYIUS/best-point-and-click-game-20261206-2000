// Tiny sounds, generated with WebAudio: no audio files, no network.
// Everything is a short blip, so a missed gesture or a muted tab
// simply stays silent.

import { state } from './state.js';

let ctx = null;

function audioContext() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, when, vol) {
  const c = audioContext();
  if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function sfx(kind) {
  if (state.muted) return;
  try {
    if (kind === 'click') tone(660, 0.06, 'square', 0, 0.05);
    else if (kind === 'talk') { tone(520, 0.08, 'sine', 0, 0.08); tone(660, 0.08, 'sine', 0.07, 0.08); }
    else if (kind === 'pickup') { tone(523, 0.09, 'sine', 0, 0.1); tone(784, 0.12, 'sine', 0.08, 0.1); }
    else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.12, 0.12));
  } catch {
    // Silence is fine: the game never depends on sound.
  }
}
