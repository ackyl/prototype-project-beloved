// Renders the score, "Regression Waltz", from nothing but arithmetic.
//
//   node tools/score.mjs
//
// Writes public/audio/regression-waltz.mp3 (needs ffmpeg). The loop is rendered
// twice and the second pass is kept, so reverb tails wrap round the join. A
// little of each end is repeated outside the loop: MP3 encoders pad files, and
// this way the join stays seamless wherever the padding lands. If the timing
// changes, change LOOP in src/game/sound.ts too.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RATE = 44100,
  BPM = 76,
  BEAT = 60 / BPM,
  BARS = 32,
  LOOP = BARS * 3 * BEAT,
  ROLL = 0.25,
  TAU = Math.PI * 2;
const N = Math.round(LOOP * RATE),
  TOTAL = N * 2;
const left = new Float32Array(TOTAL),
  right = new Float32Array(TOTAL),
  wetL = new Float32Array(TOTAL),
  wetR = new Float32Array(TOTAL);

let seed = 7;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const names = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const hz = (note) => {
  const [, name, octave] = /^([A-G]b?)(\d)$/.exec(note);
  return 440 * 2 ** ((names[name] + (Number(octave) + 1) * 12 - 69) / 12);
};
/** A worn tape: slow pitch drift, in whole cycles so it repeats with the loop. */
const drift = (t) => 1 + 0.0022 * Math.sin((TAU * 13 * t) / LOOP) + 0.0011 * Math.sin((TAU * 37 * t) / LOOP + 1);

/** Plays one voice into the mix at `at` seconds, in both passes. */
function play(at, seconds, pan, send, voice) {
  const gl = Math.cos((pan + 1) * (Math.PI / 4)),
    gr = Math.sin((pan + 1) * (Math.PI / 4)),
    count = Math.round(seconds * RATE);
  const sound = new Float32Array(count);
  for (let i = 0; i < count; i++) sound[i] = voice(i / RATE, 1 / RATE, at + i / RATE);
  for (const start of [at, at + LOOP, at - LOOP]) {
    const from = Math.round(start * RATE);
    for (let i = Math.max(0, -from); i < count && from + i < TOTAL; i++) {
      const s = sound[i];
      left[from + i] += s * gl;
      right[from + i] += s * gr;
      wetL[from + i] += s * gl * send;
      wetR[from + i] += s * gr * send;
    }
  }
}
const ease = (t, a) => (t < a ? (1 - Math.cos((Math.PI * t) / a)) / 2 : 1);

/** Kalimba: a thumb on a tine, with the box it is screwed to. */
function tine(at, note, level, pan = 0) {
  const f = hz(note);
  let p = 0;
  play(at, 1.7, pan, 0.45, (t, dt, now) => {
    p += f * drift(now) * dt;
    const body = Math.sin(TAU * p) * Math.exp(-t * 3.2) + 0.32 * Math.sin(TAU * p * 2.76) * Math.exp(-t * 13) + 0.12 * Math.sin(TAU * p * 5.4) * Math.exp(-t * 26);
    return body * level * ease(t, 0.003);
  });
}
/** Glass: a bell struck a long way off. */
function glass(at, note, level, pan = 0) {
  const f = hz(note);
  let p = 0;
  play(at, 3.6, pan, 1.1, (t, dt, now) => {
    p += f * drift(now) * dt;
    const mod = Math.sin(TAU * p * 3.01) * 1.5 * Math.exp(-t * 5);
    return (Math.sin(TAU * p + mod) * Math.exp(-t * 1.5) + 0.25 * Math.sin(TAU * p * 2.003) * Math.exp(-t * 2.4)) * level * ease(t, 0.004);
  });
}
/** A tuba, remembered fondly. */
function bass(at, note, beats, level) {
  const f = hz(note),
    seconds = beats * BEAT;
  let p = 0;
  play(at, seconds + 0.25, 0, 0.1, (t, dt, now) => {
    p += f * drift(now) * dt;
    const env = ease(t, 0.03) * Math.exp(-t * 1.5) * (t > seconds ? Math.max(0, 1 - (t - seconds) / 0.25) : 1);
    return Math.tanh(1.5 * (Math.sin(TAU * p) + 0.34 * Math.sin(TAU * p * 2) + 0.12 * Math.sin(TAU * p * 3))) * env * level;
  });
}
/** Ocarina: breath first, then the note, then a bit of wobble once it feels safe. */
function ocarina(phrase, level) {
  for (const [at, beats, note, from] of phrase) {
    const f = hz(note),
      f0 = from ? hz(from) : f * 0.985,
      seconds = beats * BEAT * 0.97;
    let p = 0,
      air = 0;
    play(at, seconds + 0.16, 0.12, 0.7, (t, dt, now) => {
      const slide = f + (f0 - f) * Math.exp(-t * 26),
        vibrato = 1 + 0.006 * ease(Math.max(0, t - 0.25), 0.5) * Math.sin(TAU * 4.7 * t);
      p += slide * vibrato * drift(now) * dt;
      air += (random() * 2 - 1 - air) * 0.32;
      const env = ease(t, 0.055) * (t > seconds ? Math.max(0, 1 - (t - seconds) / 0.16) : 1) * (0.86 + 0.14 * Math.exp(-t * 2));
      return (Math.sin(TAU * p) + 0.1 * Math.sin(TAU * p * 2) + 0.05 * Math.sin(TAU * p * 3) + air * (0.028 + 0.2 * Math.exp(-t * 18))) * env * level;
    });
  }
}
/** Pad: three slightly different opinions about each note. */
function pad(at, notes, beats, level) {
  const seconds = beats * BEAT;
  notes.forEach((note, n) => {
    for (const side of [-1, 1]) {
      const f = hz(note) * (1 + side * 0.0024);
      let p = random();
      play(at, seconds + 1.4, side * 0.75, 0.7, (t, dt, now) => {
        p += f * drift(now + n) * dt;
        const env = ease(t, 0.9) * (t > seconds ? Math.max(0, 1 - (t - seconds) / 1.4) ** 1.5 : 1),
          x = TAU * p;
        return (Math.sin(x) + 0.16 * Math.sin(x * 3) / 1.6 + 0.2 * Math.sin(x * 2 + Math.sin(TAU * 0.31 * t))) * env * level;
      });
    }
  });
}
/** A knuckle on a desk. */
function knock(at, level, pan) {
  play(at, 0.12, pan, 0.3, (t) => Math.sin(TAU * (560 + 260 * Math.exp(-t * 90)) * t) * Math.exp(-t * 58) * level * ease(t, 0.001));
}

// ---------------------------------------------------------------- The tune

const chords = {
  F: ["F2", ["A3", "C4", "E4"]],
  GF: ["F2", ["G3", "B3", "D4"]],
  Em: ["E2", ["G3", "B3", "D4"]],
  Am: ["A2", ["G3", "C4", "E4"]],
  Dm: ["D2", ["F3", "A3", "C4"]],
  Gs: ["G2", ["G3", "C4", "D4"]],
  G: ["G2", ["G3", "B3", "D4"]],
  C: ["C3", ["G3", "B3", "E4"]],
  Db: ["Db3", ["Ab3", "C4", "F4"]],
  DbA: ["Ab2", ["Ab3", "C4", "Eb4"]],
  Bbm: ["Bb2", ["Ab3", "Db4", "F4"]],
  Cm: ["C3", ["G3", "Bb3", "Eb4"]],
  Bb: ["Bb2", ["A3", "D4", "F4"]],
  CBb: ["Bb2", ["G3", "C4", "E4"]],
};
const A = ["F", "GF", "Em", "Am", "F", "GF", "Dm", "Gs"],
  A2 = ["F", "GF", "Em", "Am", "Dm", "G", "F", "C"],
  B = ["Db", "DbA", "Bbm", "Cm", "Bb", "CBb", "Am", "Gs"];
const harmony = [...A, ...A2, ...B, ...A2];
// Each bar is [beats, note] pairs.
const tuneA = [
  [[2, "C5"], [1, "B4"]], [[2, "D5"], [1, "G4"]], [[1.5, "E5"], [0.5, "D5"], [1, "B4"]], [[3, "C5"]],
  [[1, "A4"], [1, "C5"], [1, "E5"]], [[2, "D5"], [1, "B4"]], [[1.5, "A4"], [0.5, "G4"], [1, "F4"]], [[3, "G4"]],
];
const tuneA2 = [
  [[2, "C5"], [1, "B4"]], [[2, "D5"], [1, "G4"]], [[1.5, "E5"], [0.5, "D5"], [1, "G5"]], [[3, "E5"]],
  [[1, "F5"], [1, "E5"], [1, "C5"]], [[2, "D5"], [1, "B4"]], [[1.5, "A4"], [0.5, "B4"], [1, "E5"]], [[3, "B4"]],
];
const tuneB = [
  [[2, "F5"], [1, "C5"]], [[3, "Eb5"]], [[1, "Db5"], [1, "F5"], [1, "Ab5"]], [[3, "G5"]],
  [[2, "F5"], [1, "D5"]], [[2, "E5"], [1, "G5"]], [[1.5, "E5"], [0.5, "D5"], [1, "C5"]], [[2, "C5"], [1, "B4"]],
];
const bar = (n) => n * 3 * BEAT;

harmony.forEach((name, n) => {
  const [root, voicing] = chords[name],
    at = bar(n),
    quiet = n >= 16 && n < 24;
  bass(at, root, quiet ? 2.6 : 1.5, 0.15);
  pad(at, voicing, 3, quiet ? 0.021 : 0.014);
  // Pah, pah. The third one is always a hair late: it has a lot on.
  for (const [beat, level, late] of quiet ? [[2, 0.026, 0.02]] : [[1, 0.044, 0.004], [2, 0.034, 0.022]])
    voicing.forEach((note, i) => tine(at + beat * BEAT + late + i * 0.012, note, level, (i - 1) * 0.4));
  if (!quiet && n % 2) knock(at + 2.5 * BEAT, 0.02, 0.5);
  if (!quiet && n % 4 === 0) knock(at, 0.026, -0.4);
});

function sing(tune, first, level) {
  let before = null;
  const phrase = [];
  tune.forEach((notes, n) => {
    let beat = 0;
    for (const [beats, note] of notes) {
      phrase.push([bar(first + n) + beat * BEAT, beats, note, before]);
      before = note;
      beat += beats;
    }
  });
  ocarina(phrase, level);
}
sing(tuneA, 0, 0.082);
sing(tuneA2, 8, 0.082);
// The middle belongs to the glass, far away and slightly doubled.
tuneB.forEach((notes, n) => {
  let beat = 0;
  for (const [beats, note] of notes) {
    const at = bar(16 + n) + beat * BEAT;
    glass(at, note, 0.062, -0.25);
    glass(at + 0.5 * BEAT, note, 0.016, 0.7);
    beat += beats;
  }
});
sing(tuneA2, 24, 0.076);
// Second time round the tune has company, a third below and not quite sure.
tuneA2.forEach((notes, n) => {
  if (n % 2 === 0) glass(bar(24 + n) + 2 * BEAT, ["E6", "D6", "B5", "G5", "C6", "B5", "E6", "D6"][n], 0.022, 0.5);
});
// Things falling out of the trees.
const scale = ["C6", "D6", "E6", "G6", "A6", "B6"];
for (let n = 0; n < BARS; n++) {
  if (random() < 0.45 || (n >= 16 && n < 20)) continue;
  const count = 1 + Math.floor(random() * 3),
    from = Math.floor(random() * 3);
  for (let i = 0; i < count; i++) tine(bar(n) + (Math.floor(random() * 3) + 0.5 * i) * BEAT + 0.01, scale[(from + i * 2) % 6], 0.016, random() * 1.6 - 0.8);
}

// ---------------------------------------------------------------- The room

/** Four combs and two allpasses a side: a hall, or possibly a very large tree. */
function reverb(input, offset) {
  const out = new Float32Array(TOTAL);
  for (const [delay, feedback] of [[1687, 0.84], [1931, 0.82], [2213, 0.8], [2473, 0.78]]) {
    const line = new Float32Array(delay + offset);
    let i = 0,
      damp = 0;
    for (let n = 0; n < TOTAL; n++) {
      const y = line[i];
      damp += (y - damp) * 0.42;
      line[i] = input[n] + damp * feedback;
      out[n] += y * 0.25;
      if (++i === line.length) i = 0;
    }
  }
  for (const delay of [556, 341]) {
    const line = new Float32Array(delay + offset);
    let i = 0;
    for (let n = 0; n < TOTAL; n++) {
      const y = line[i],
        x = out[n];
      line[i] = x + y * 0.5;
      out[n] = y - x * 0.5;
      if (++i === line.length) i = 0;
    }
  }
  return out;
}
const roomL = reverb(wetL, 0),
  roomR = reverb(wetR, 23);
let peak = 0;
for (let i = 0; i < TOTAL; i++) {
  left[i] += roomL[i] * 0.42;
  right[i] += roomR[i] * 0.42;
  if (i >= N) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}

// The second pass, with a little of each end repeated outside the join.
const roll = Math.round(ROLL * RATE),
  frames = N + roll * 2,
  gain = 0.76 / peak,
  wav = Buffer.alloc(44 + frames * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + frames * 4, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(frames * 4, 40);
for (let i = 0; i < frames; i++) {
  const at = N + ((i - roll + N) % N);
  wav.writeInt16LE(Math.round(left[at] * gain * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(right[at] * gain * 32767), 46 + i * 4);
}
const dir = mkdtempSync(join(tmpdir(), "score-")),
  file = join(dir, "waltz.wav"),
  target = fileURLToPath(new URL("../public/audio/regression-waltz.mp3", import.meta.url));
writeFileSync(file, wav);
const made = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-c:a", "libmp3lame", "-b:a", "96k", "-map_metadata", "-1", target], { stdio: "inherit" });
rmSync(dir, { recursive: true });
if (made.status !== 0) throw new Error("ffmpeg could not write the file");
console.log(`${target}\nloop ${LOOP.toFixed(4)} s, starting at ${ROLL} s`);
