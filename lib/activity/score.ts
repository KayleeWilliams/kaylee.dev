// One eighth note per day at 168 bpm. Allow the final note to ring out.
export const DAY_SECONDS = 60 / 168 / 2;
export const duration = (days: number) =>
  days === 0 ? 0 : days * DAY_SECONDS + 0.84;

export function clock(seconds: number) {
  const whole = Math.ceil(Math.max(0, seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

// One bar per eight days. F♯7 pulls into B minor, with a chromatic
// approach to the next root when the chart gets busy.
const G = [31, 4, 11];
const A = [33, 4, 10];
const Fsm = [30, 3, 10];
const Fs7 = [30, 4, 10];
const Bm = [35, 3, 10];
const Em = [28, 3, 10];
const D = [38, 4, 11];
const B7 = [35, 4, 10];
const chords = [
  G,
  Fs7,
  Bm,
  D,
  G,
  A,
  Fsm,
  B7,
  Em,
  A,
  D,
  Fs7,
  G,
  A,
  Fsm,
  Bm,
  Em,
  Fs7,
  Bm,
  A,
  G,
  Fs7,
  Bm,
];
const chordAt = (index: number) =>
  chords[Math.floor(index / 8) % chords.length];

function pitch(strength: number, index: number, total: number) {
  if (index === total - 1) {
    return Bm[0];
  }
  const [root, third, seventh] = chordAt(index);
  const step = index % 8;
  const energy = Math.round(10 * strength);
  const line = [0, 0, third, 5, 7, seventh, 12, 14, 12 + third, 19, 24];
  if (step === 7 && energy >= 3 && energy < 7) {
    const next = chordAt(index + 1)[0];
    return next + (energy >= 5 ? 11 : 2);
  }
  // Anchor the downbeats. The offbeats open up into higher chord tones.
  if (step === 0 || step === 4) {
    return root + (energy >= 7 ? 12 : 0);
  }
  if (step === 2 || step === 6) {
    return root + [0, 7, 7, 7, 12, 12, 14, 12 + third, 19, 19, 24][energy];
  }
  if (step === 3) {
    return (
      root + [0, 7, 12, 12, 12, 12 + third, 12 + third, 19, 19, 19, 24][energy]
    );
  }
  return root + line[energy];
}

// Keep the range useful even when a single day dwarfs the rest of the chart.
export function score(counts: readonly number[]) {
  const peak = Math.log1p(Math.max(1, ...counts) / 10);
  return counts.map((count, index) => {
    const strength = Math.log1p(count / 10) / peak;
    const midi = pitch(strength, index, counts.length);
    const name =
      count === 0 ? "Rest" : names[midi % 12] + (Math.floor(midi / 12) - 1);
    return { index, strength, midi, name };
  });
}

type Day = ReturnType<typeof score>[number];

export interface Stroke {
  alternate: number;
  at: number;
  duration: number;
  level: number;
  midi: number;
  muted: boolean;
  slide: boolean;
  snap: number;
  touch: "index" | "middle" | "thumb" | "pop";
}

function jump(notes: Day[], index: number) {
  const low = notes[index];
  const high = notes[index + 1];
  if (!(low?.strength && high?.strength) || high.midi - low.midi < 9) {
    return 0;
  }
  return high.strength;
}

// Keep only the strongest leap within a bar on either side. Earlier
// beats win ties so adjacent peaks never turn into a run of slaps.
function slapPair(notes: Day[], index: number) {
  const strength = jump(notes, index);
  if (strength < 0.52) {
    return false;
  }
  for (let offset = 1; offset <= 8; offset++) {
    if (
      jump(notes, index - offset) >= strength ||
      jump(notes, index + offset) > strength
    ) {
      return false;
    }
  }
  return true;
}

function articulation({ index, midi, strength }: Day, notes: Day[]) {
  const step = index % 8;
  const jump = midi - (notes[index - 1]?.midi ?? midi);
  const rise = strength - (notes[index - 1]?.strength ?? strength);
  const slide = jump >= 7 && (strength >= 0.52 || rise > 0.22);
  const pop =
    !slide && (jump >= 7 || step === 3 || (step === 6 && strength > 0.22));
  if (index === notes.length - 1) {
    return { slide, pop, duration: 0.98 };
  }
  const fill =
    (step === 7 && strength > 0.16) ||
    (step === 5 && strength > 0.46) ||
    rise > 0.4;
  const ghost = step === 1 || (step === 4 && strength > 0.44);
  // Sixteenth-note pickups let the bass push against the backbeat.
  const offbeat = (step === 5 && !fill) || (step === 2 && strength < 0.22);
  const duration =
    fill || ghost || offbeat
      ? 0.085
      : [0.177, 0.113, 0.133, 0.174, 0.165, 0.1, 0.128, 0.102][step];
  return { slide, pop, fill, ghost, offbeat, duration };
}

function accent(day: Day, notes: Day[], bright: boolean, alternate: number) {
  if (slapPair(notes, day.index)) {
    return { touch: "thumb", strike: 0.14 } as const;
  }
  if (slapPair(notes, day.index - 1)) {
    return { touch: "pop", strike: 0.155 } as const;
  }
  return {
    touch: alternate ? "middle" : "index",
    strike: bright ? 0.2 : 0.065,
  } as const;
}

function playDay(day: Day, notes: Day[], strokes: Stroke[]) {
  const { index, strength, midi } = day;
  const start = index * DAY_SECONDS;
  const { slide, pop, fill, ghost, offbeat, duration } = articulation(
    day,
    notes
  );
  const pulse = [1, 0.74, 0.83, 0.98, 0.92, 0.74, 0.96, 0.85][index % 8];
  const volume = 0.43 * pulse * (0.88 + strength * 0.28);
  const force =
    0.97 + 0.055 * Math.sin(81.292 * index) + 0.1 * (strength - 0.36);
  const alternate = (index + Math.floor(index / 8)) % 2;
  const level = volume * force * (alternate ? 0.96 : 1) * (pop ? 1.09 : 1);
  const { touch, strike } = accent(day, notes, pop || slide, alternate);
  // A soft thumb stroke leaves room for the high string. Keep the slide
  // into that note and use less fret noise than on a regular accent.
  strokes.push({
    at: start + (offbeat ? DAY_SECONDS / 2 : 0),
    duration: touch === "thumb" ? duration * 0.95 : duration,
    midi,
    touch,
    alternate,
    slide,
    muted: false,
    level,
    snap: (strike * level) / 0.43,
  });

  if (fill || ghost) {
    const next = notes[index + 1].midi;
    const pickup =
      volume * (ghost ? 0.51 : 0.85) * force * (alternate ? 1 : 0.96);
    strokes.push({
      at: start + DAY_SECONDS / 2,
      duration: 0.077,
      midi: ghost ? midi : Math.max(28, next + (midi >= next ? 1 : -1)),
      touch: alternate ? "index" : "middle",
      alternate: 1 - alternate,
      slide: false,
      muted: ghost,
      level: pickup,
      snap: ghost ? 0.2 : (0.065 * pickup) / 0.43,
    });
  }
}

export function bassLine(notes: Day[]) {
  const strokes: Stroke[] = [];
  for (const day of notes) {
    if (day.strength) {
      playDay(day, notes, strokes);
    }
  }
  return strokes;
}
