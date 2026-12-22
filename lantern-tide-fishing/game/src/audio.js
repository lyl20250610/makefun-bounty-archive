// Lantern Tide sound: everything is synthesised with WebAudio, no audio files.
// A soft harbour pad under short, readable cues for cast, bite, reel and catch.

let ctx = null;
let master = null;
let muted = false;
let padStarted = false;

function ensureContext() {
  if (ctx) return ctx;
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();
  if (!padStarted) {
    padStarted = true;
    startHarbourPad(ac);
  }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = "sine", gain = 0.15, slideTo = null, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.12, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.9;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// Two detuned triangles on a slow pentatonic drift: dusk water, not a song.
function startHarbourPad(ac) {
  const notes = [196, 220, 261.63, 293.66, 329.63];
  let step = 0;
  const play = () => {
    if (!muted) {
      const base = notes[step % notes.length];
      tone(base, 3.6, "triangle", 0.028);
      tone(base * 1.5, 3.6, "sine", 0.016, null, 0.4);
      noiseBurst(1.8, 420, 0.012, 0.2); // a lap of water against the pier
    }
    step++;
    setTimeout(play, 3400);
  };
  setTimeout(play, 600);
}

export const sfx = {
  cast() { noiseBurst(0.35, 1400, 0.1); tone(520, 0.3, "sine", 0.05, 180); },
  plop() { tone(300, 0.18, "sine", 0.16, 90); noiseBurst(0.12, 700, 0.08); },
  nibble() { tone(880, 0.07, "sine", 0.06); },
  bite() { tone(1174, 0.16, "square", 0.07); tone(1568, 0.22, "square", 0.07, null, 0.09); },
  hook() { noiseBurst(0.15, 2000, 0.12); tone(660, 0.14, "triangle", 0.12, 990); },
  reelClick() { noiseBurst(0.03, 2600, 0.05); },
  strain() { tone(140, 0.2, "sawtooth", 0.05, 110); },
  splash() { noiseBurst(0.4, 600, 0.16); noiseBurst(0.25, 1100, 0.08, 0.08); },
  escape() { tone(440, 0.4, "sine", 0.1, 160); },
  snap() { noiseBurst(0.08, 3200, 0.18); tone(900, 0.3, "sawtooth", 0.06, 120); },
  coin() { tone(1318, 0.1, "square", 0.05); tone(1760, 0.18, "square", 0.05, null, 0.07); },
  buy() { sfx.coin(); tone(1046, 0.2, "triangle", 0.09, null, 0.14); },
  denied() { tone(196, 0.22, "square", 0.06, 147); },
  catchJingle(rarity = 1) {
    const base = [523, 587, 659, 784, 880][Math.min(4, rarity - 1)] || 523;
    [1, 1.25, 1.5, 2].forEach((m, i) => tone(base * m, 0.34, "triangle", 0.11, null, i * 0.11));
    if (rarity >= 4) [2.5, 3].forEach((m, i) => tone(base * m, 0.5, "sine", 0.09, null, 0.45 + i * 0.14));
  },
};
