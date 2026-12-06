// Synthesised sound only: no audio files. A small pentatonic pluck (pelog flavour),
// UI clicks, a pickup chime, a stove sizzle, and a night-cricket bed made from
// filtered noise. Everything is created lazily on the first user gesture so the
// browser's autoplay rules are never a problem.
let ctx = null;
let master = null;
let muted = false;
let cricketTimer = null;

// Pelog-ish scale on A: A C D E G, across two octaves.
const SCALE = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startCrickets();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function pluck(freq, when, dur, vol, type = 'triangle') {
  if (!ctx || !master || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

// A short three-note motif used when a puzzle step lands.
export function chime() {
  if (!ctx) return;
  const t = ctx.currentTime;
  pluck(SCALE[5], t, 0.5, 0.16);
  pluck(SCALE[7], t + 0.09, 0.5, 0.14);
  pluck(SCALE[9], t + 0.18, 0.8, 0.12);
}

export function click() {
  if (!ctx) return;
  pluck(660, ctx.currentTime, 0.08, 0.1, 'square');
}

export function pickup() {
  if (!ctx) return;
  const t = ctx.currentTime;
  pluck(SCALE[4], t, 0.25, 0.14);
  pluck(SCALE[6], t + 0.07, 0.35, 0.12);
}

// A soft plucked phrase, used as the title / ending melody.
export function melody(notes, step = 0.22) {
  if (!ctx) return;
  const t = ctx.currentTime + 0.02;
  notes.forEach((n, i) => pluck(SCALE[n % SCALE.length], t + i * step, 0.4, 0.11));
}

export function sizzle() {
  if (!ctx || !master || muted) return;
  const dur = 0.9;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 5200;
  filter.Q.value = 0.6;
  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
}

function startCrickets() {
  if (!ctx || cricketTimer) return;
  // A cricket chirp every ~1.4 s: three fast high blips. Quiet, so it sits under the music.
  cricketTimer = window.setInterval(() => {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 3; i++) pluck(4200 + i * 120, t + i * 0.05, 0.05, 0.02, 'sine');
  }, 1400);
}
