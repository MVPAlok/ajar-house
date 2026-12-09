/**
 * Everything here was measured from source/film.mp4 (29.92 s, three Gemini clips joined at 10.0 s and 19.96 s).
 *   0.0 – 7.0   the corridor; the keyhole is the only warm light
 *   7.0 – 10.6  the keyhole, until gold fills the frame
 *  10.6 – 16.4  the drowned room: moonlight, still water, a doorway glowing ahead
 *  16.4 – 19.8  the doors swing open; through them
 *  19.8 – 22.6  a small lamp-lit library
 *  22.6 – 24.6  a bookcase slides open onto a round hall
 *  24.6 – 29.9  the orb
 */
export const FILM_SECONDS = 29.92;
export const TRACK_VH = 1000; // scroll length of the hero, in viewport heights

/** scroll progress → film time. Flat stretches are the pauses where something is found. */
export const BEATS: [p: number, t: number][] = [
  [0, 0],
  [0.05, 0], // arrival: the dark, and your light
  [0.2, 4.6],
  [0.27, 6.85],
  [0.315, 7.05], // at the door — "Look closer."
  [0.39, 9.4],
  [0.435, 10.7], // through the keyhole, into gold
  [0.49, 12.7],
  [0.535, 13.1], // the drowned room — words in the water
  [0.6, 16.6],
  [0.645, 17.25], // the doors open — "It was never locked."
  [0.695, 19.9],
  [0.735, 21.9],
  [0.775, 22.15], // the shelf — "Not every shelf is a shelf."
  [0.835, 24.7],
  [0.95, FILM_SECONDS - 0.05],
  [1, FILM_SECONDS - 0.05], // the orb
];

export function timeAt(p: number) {
  if (p <= 0) return 0;
  for (let i = 1; i < BEATS.length; i++) {
    const [p1, t1] = BEATS[i];
    if (p <= p1) {
      const [p0, t0] = BEATS[i - 1];
      const k = (p - p0) / (p1 - p0);
      return t0 + (t1 - t0) * (k * k * (3 - 2 * k)); // ease into and out of every beat
    }
  }
  return BEATS[BEATS.length - 1][1];
}

export const CHAPTERS = [
  { t: 0, n: "I", name: "The corridor" },
  { t: 7.2, n: "II", name: "The keyhole" },
  { t: 10.6, n: "III", name: "The drowned room" },
  { t: 16.4, n: "IV", name: "The door" },
  { t: 19.8, n: "V", name: "The library" },
  { t: 23.4, n: "VI", name: "The light" },
];
export const chapterAt = (t: number) => {
  let c = 0;
  for (let i = 0; i < CHAPTERS.length; i++) if (t >= CHAPTERS[i].t) c = i;
  return c;
};

/** Lines that arrive at the pauses. [start, peak-in, peak-out, end] in film seconds. */
export const LINES = [
  { text: "Look closer.", win: [6.3, 6.85, 7.15, 7.9] },
  { text: "It was never locked.", win: [16.7, 17.1, 17.4, 18.3] },
  { text: "Not every shelf is a shelf.", win: [21.3, 21.8, 22.25, 22.9] },
];

/**
 * Whispers: words that exist only where your light falls.
 * x, y in screen fractions; size in fractions of the shorter side.
 */
export type Whisper = { text: string; alt?: string; x: number; y: number; size: number; rot: number };
/** `alt`: what the word becomes once you've looked at it and looked away. */
export const WHISPERS: { win: [number, number]; words: Whisper[] }[] = [
  {
    win: [0, 6.4],
    words: [
      { text: "who left the light on?", alt: "we did.", x: 0.2, y: 0.4, size: 0.05, rot: -0.06 },
      { text: "don't knock.", alt: "don't look back.", x: 0.8, y: 0.34, size: 0.055, rot: 0.04 },
      { text: "it has been waiting", alt: "it is closer now", x: 0.5, y: 0.84, size: 0.045, rot: 0.0 },
    ],
  },
  {
    win: [19.9, 21.4],
    words: [
      { text: "every book here is about you", alt: "you are the last chapter", x: 0.24, y: 0.3, size: 0.042, rot: -0.03 },
      { text: "don't look behind the lamp", alt: "it saw you look", x: 0.76, y: 0.72, size: 0.044, rot: 0.03 },
    ],
  },
  {
    win: [24.8, 28.4],
    words: [
      { text: "almost there", alt: "too late to turn back", x: 0.2, y: 0.62, size: 0.045, rot: -0.04 },
      { text: "it remembers you", alt: "it is looking at you", x: 0.82, y: 0.6, size: 0.045, rot: 0.04 },
    ],
  },
];

/** Words that only exist in the water's reflection, upside down. */
export const REFLECTION = { text: "it is behind you", win: [11.6, 12.6, 14.6, 16.2] as const };

/** The orb in the final frames (video uv, y down); radius as a fraction of video width. */
export const ORB = { x: 0.502, y: 0.493, r: 0.062 };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** 0 → 1 → 0 across [a, b, c, d] */
export const win4 = (w: readonly number[], x: number) => smooth(w[0], w[1], x) * (1 - smooth(w[2], w[3], x));
export const bump = (c: number, w: number, x: number) => Math.exp(-((x - c) * (x - c)) / (w * w));

/** How dark the film is shown — your light does the rest. */
export function darkAt(t: number) {
  const keys: [number, number][] = [
    [0, 0.74], [6.6, 0.7], [9.2, 0.32], [10.0, 0], [10.9, 0.05], [11.6, 0.4], [16.2, 0.38], [17.6, 0.22],
    [19.6, 0.15], [20.4, 0.46], [22.4, 0.46], [23.2, 0.36], [24.8, 0.52], [29.9, 0.46],
  ];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, d0] = keys[i - 1], [t1, d1] = keys[i];
      return d0 + (d1 - d0) * smooth(0, 1, (t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
}

/** Piecewise-linear lookup through [t, value] keys. */
export function keys(k: [number, number][], t: number) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1], [t1, v1] = k[i];
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return k[k.length - 1][1];
}

/** The corridor door, measured from the film (video uv): where its foot is, how wide it is. */
export const DOOR_FOOT: [number, number][] = [[0, 0.65], [0.5, 0.655], [2, 0.68], [3.5, 0.73], [5, 0.84], [6.2, 0.95], [6.8, 1.05]];
export const DOOR_W: [number, number][] = [[0, 0.15], [2, 0.16], [3.5, 0.2], [5, 0.28], [6.2, 0.39], [6.8, 0.5]];
export const KEYHOLE = { x: 0.5, y: 0.47 };

/** The drowned room: the waterline under the far doorway, and the doorway's size. */
export const SEA_WATER: [number, number][] = [[11, 0.56], [12, 0.57], [14, 0.6], [16, 0.67], [16.6, 0.7]];
export const SEA_DOOR_W: [number, number][] = [[11, 0.05], [12, 0.06], [14, 0.1], [16, 0.17], [16.6, 0.2]];
export const SEA_DOOR_H: [number, number][] = [[11, 0.18], [12, 0.2], [14, 0.27], [16, 0.4], [16.6, 0.45]];

/** How afraid the house wants you to be, 0–1. Drives the breathing dark, the heartbeat and the drone. */
export const TENSION: [number, number][] = [
  [0, 0.5], [3, 0.55], [6.4, 0.95], [7.4, 0.7], [9.6, 0.9], [10.6, 0.2], [12.2, 0.75], [15.6, 0.6], [17.1, 0.85],
  [19.8, 0.35], [21.6, 0.7], [23, 0.8], [25, 0.5], [28.5, 0.9], [29.9, 1],
];

/** Moments where the scroll gets heavy — something on the other side pushing back. */
export const HEAVY: [number, number][] = [[6.55, 7.4], [16.85, 17.5], [21.6, 22.35]];
