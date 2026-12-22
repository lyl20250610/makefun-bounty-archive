// audio.js — every sound is synthesized with WebAudio: no files, no
// network. A soft marimba-ish pop for a find, a low thud for a miss,
// a glassy ping for a hint and a little arpeggio when a scene clears.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One enveloped tone. `type` is an oscillator waveform; `slideTo`
// optionally bends the pitch across the note.
function tone(freq, { at = 0, dur = 0.18, type = 'sine', gain = 0.16, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A find: two bright notes, higher as the combo chain grows.
export function playFound(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  tone(base, { dur: 0.14, type: 'triangle', gain: 0.2 });
  tone(base * 1.5, { at: 0.07, dur: 0.2, type: 'triangle', gain: 0.18 });
}

export function playMiss() {
  tone(150, { dur: 0.22, type: 'sine', gain: 0.2, slideTo: 90 });
}

export function playHint() {
  tone(1180, { dur: 0.3, type: 'sine', gain: 0.1 });
  tone(1770, { at: 0.09, dur: 0.34, type: 'sine', gain: 0.07 });
}

export function playTick() {
  tone(980, { dur: 0.05, type: 'square', gain: 0.035 });
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    tone(freq, { at: i * 0.11, dur: 0.34, type: 'triangle', gain: 0.18 });
  });
  tone(1318.5, { at: 0.46, dur: 0.5, type: 'sine', gain: 0.12 });
}

export function playLose() {
  const notes = [392, 349.23, 311.13, 261.63];
  notes.forEach((freq, i) => {
    tone(freq, { at: i * 0.16, dur: 0.3, type: 'triangle', gain: 0.14 });
  });
}

export function playClick() {
  tone(840, { dur: 0.06, type: 'triangle', gain: 0.08 });
}
