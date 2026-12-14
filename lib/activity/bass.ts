import { bassLine, duration, type Stroke, score } from "./score";

const SAMPLE_RATE = 24_000;
type Voice = (
  key: string,
  seconds: number,
  sample: (t: number) => number
) => Float32Array;
const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const { PI, sin, cos, exp, sqrt, tanh } = Math;

// A fretted string's high partials go sharp with stiffness and die away
// at different speeds. Sample them at both Jazz Bass pickup positions.
function vibrate(midi: number, touch: Stroke["touch"]) {
  const open = Math.min(3, Math.max(0, Math.floor((midi - 30) / 5)));
  const ratio = 2 ** ((midi - 28 - open * 5) / 12);
  const stiff = [0.000_165, 0.000_117, 0.000_084, 0.000_059][open] * ratio ** 2;
  const thumb = touch === "thumb";
  const pop = touch === "pop";
  const slapped = thumb || pop;
  const point = { index: 0.203, middle: 0.173, thumb: 0.327, pop: 0.218 }[
    touch
  ];
  const hz = frequency(midi);
  const modes: number[] = [];
  let energy = 0;
  for (let n = 1; n <= 66; n++) {
    const f = hz * n * sqrt((1 + stiff * n * n) / (1 + stiff));
    if (f > 8950) {
      break;
    }
    const angle = PI * n * ratio;
    const neck = sin(angle * 0.177);
    const bridge = sin(angle * 0.072);
    const pickup = neck * (slapped ? 1.08 : 0.87) + bridge * 0.93;
    const pluck = sin(angle * point);
    const damping = exp(
      -(1.28 + n * 0.22 + f * 0.0016 + n * n * 0.008) / SAMPLE_RATE
    );
    const rolloff = 1 / (1 + (f / (slapped ? 5600 : 3500)) ** 2);
    const presence = 1 + ((slapped ? 1.41 : 0.85) * f * f) / (f * f + 750 ** 2);
    const level =
      (presence * pickup * pluck * rolloff) / n ** (slapped ? 0.94 : 1.11);
    const phase = (2 * PI * f) / SAMPLE_RATE;
    const offset =
      (thumb ? -0.52 : 0.38) * sin(n * 4.5) +
      (slapped ? 0.28 : 0.12) * sin(n * 7.3);
    // Store the two feedback coefficients and the last two samples.
    modes.push(
      2 * cos(phase) * damping,
      -damping * damping,
      level * sin(phase + offset) * damping,
      level * sin(offset)
    );
    energy += level * level;
  }
  const gain = 0.77 / sqrt(energy);
  const bank = new Float64Array(modes);
  return () => {
    let signal = 0;
    for (let k = 0; k < bank.length; k += 4) {
      const current = bank[k + 2];
      signal += current;
      bank[k + 2] = bank[k] * current + bank[k + 1] * bank[k + 3];
      bank[k + 3] = current;
    }
    return signal * gain;
  };
}

function pluck(voice: Voice, { midi, touch, slide, duration, muted }: Stroke) {
  // Softer attacks keep a thumb or a pop from sticking out above the melody.
  const response = touch === "thumb" || touch === "pop" ? 0.5 : 0.67;
  const ring = Math.max(0.2, duration) + 0.04;
  const key = [midi, touch, ring].join(".");
  let vibrateString: (() => number) | undefined;
  const sound = voice(key, ring, () => {
    vibrateString ??= vibrate(midi, touch);
    return vibrateString();
  });
  // Resample the same string to bend the attack and slide into higher notes.
  let noise = 61 * midi + (touch === "index" ? 17 : 45);
  let low = 0,
    high = 0,
    speaker = 0;
  const hz = frequency(midi);
  return voice(
    [key, duration, slide, muted].join("."),
    duration + 0.016,
    (t) => {
      const tension = 0.000_33 * (1 - exp(-44 * t));
      const shift = slide ? 0.0027 * (1 - exp(-53 * t)) : 0;
      const pos = (t + tension - shift) * SAMPLE_RATE;
      const sample = Math.floor(pos);
      const body =
        sound[sample] + (sound[sample + 1] - sound[sample]) * (pos - sample);
      noise = Math.imul(noise, 16_807);
      const random = noise / 2_147_483_648;
      high += 0.78 * (random - high);
      low += 0.26 * (random - low);
      const edge = high - low;
      const muteTime = Math.max(0, t - duration + 0.016);
      const stop = muteTime * 150 * exp(-150 * muteTime);
      const grit = 0.29 * edge * exp(-128 * t) + 0.09 * stop * edge;
      const phase = 2 * PI * t * hz;
      const fret =
        sin(phase * 7.11 + 1.5 * sin(phase * 5.16)) +
        0.7 * sin(phase * 14.02) +
        0.6 * sin(phase * 22.28);
      const buzz = fret * 0.082 * exp(-43 * t);
      const chatter =
        Math.max(0, body - 0.58) * exp(-18 * t) * (0.32 * edge + 0.14 * fret);
      const brush = slide
        ? edge * 0.18 * exp(-21 * t) * sin(2 * PI * 35 * t)
        : 0;
      const tap =
        sin(2 * PI * (t * 790 + 0.98 * (1 - exp(-300 * t)))) * exp(-213 * t);
      const mute = muted ? exp(-66 * t) : 1;
      const attack = 1 - exp(-600 * t);
      const release = exp(-Math.max(0, t - duration + 0.008) * 115);
      const drive = body * mute + grit + 0.12 * tap + buzz + brush + chatter;
      const amp = tanh(drive * 1.36);
      speaker += response * (amp - speaker);
      return speaker * attack * release;
    }
  );
}

// The hand and string hit the frets together. The short metallic
// knock is brightest on pops and remains audible on dead notes.
function contact(voice: Voice, midi: number, alternate: number) {
  const hz = frequency(midi);
  let seed = midi * 37 + (alternate ? 71 : 89);
  let air = 0;
  return voice(`hit:${midi}:${alternate}`, 0.061, (t) => {
    seed = Math.imul(seed, 16_807);
    const white = seed / 2_147_483_648;
    const click = white - air;
    air += click * 0.73;
    const phase = 2 * PI * (t + 0.001_55 * (1 - exp(-205 * t)));
    const wood =
      sin(phase * (315 + hz * 1.4)) + 0.78 * sin(phase * (611 + hz * 2.14));
    const metal =
      sin(phase * (1260 + hz * 3.7)) +
      0.8 * sin(phase * (2440 + hz * 5.6)) +
      0.47 * sin(phase * (3560 + hz * 4.7));
    return (
      (1 - exp(-2600 * t)) *
      (0.47 * wood * exp(-172 * t) +
        0.39 * metal * exp(-171 * t) +
        (0.93 * click + 0.39 * white) * exp(-158 * t))
    );
  });
}

// Render one stereo buffer per calendar. Cache identical plucks so
// repeated notes only need mixing, including their short reflections.
export function renderBass(counts: readonly number[]) {
  const frames = Math.ceil(duration(counts.length) * SAMPLE_RATE);
  const left = new Float32Array(frames);
  const right = new Float32Array(frames);
  const samples = new Map<string, Float32Array>();

  const voice: Voice = (key, seconds, sample) => {
    const cached = samples.get(key);
    if (cached) {
      return cached;
    }
    const data = new Float32Array(Math.round(seconds * SAMPLE_RATE));
    for (let i = 0; i < data.length; i++) {
      data[i] =
        sample(i / SAMPLE_RATE) *
        Math.min(1, (data.length - i) / (0.013 * SAMPLE_RATE));
    }
    samples.set(key, data);
    return data;
  };

  function hit(sound: Float32Array, at: number, volume: number, pan = 0) {
    const start = Math.round(at * SAMPLE_RATE);
    const len = Math.min(sound.length, frames - start);
    for (let i = 0; i < len; i++) {
      left[start + i] += sound[i] * volume * (1 - pan);
      right[start + i] += sound[i] * volume * (1 + pan);
    }
  }

  for (const stroke of bassLine(score(counts))) {
    const { at, midi, level, snap, alternate } = stroke;
    const string = pluck(voice, stroke);
    hit(string, at, level);
    hit(contact(voice, midi, alternate), at + 0.0015, 0.51 * snap);
    hit(string, at + 0.018, level * 0.042, -0.65);
    hit(string, at + 0.027, level * 0.033, 0.78);
  }
  for (const channel of [left, right]) {
    for (let i = 0; i < frames; i++) {
      const release = Math.min(1, (frames - i) / (0.22 * SAMPLE_RATE));
      channel[i] = 0.795 * tanh(channel[i]) * release;
    }
  }
  return { left, right, sampleRate: SAMPLE_RATE };
}
