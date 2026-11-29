// Serif vector font for the news-image v2 entry.
// Hand-drawn newspaper serif: thick vertical stems, thin horizontals,
// bracketed serif ticks, curved bowls as arc strokes. All glyphs live on
// a 12-unit cap-height grid (baseline y=12, descender to y=16, x-height
// y=4..12). No bitmap data: every letter is stroked vector geometry,
// so it stays sharp at any size and compresses as clean vector art.
//
// A stroke is [x0, y0, x1, y1, w] in em units. A zero-length stroke is a
// round dot of diameter w. ARC() expands to a polyline of strokes.

export type Stroke = [number, number, number, number, number];
export interface Glyph { w: number; s: Stroke[] }

export interface Ctx {
  px(x: number, y: number, c: number[]): void;
  rect(x: number, y: number, w: number, h: number, c: number[]): void;
  poly(pts: number[][], c: number[]): void;
  disc(cx: number, cy: number, r: number, c: number[]): void;
}

const S = (x0: number, y0: number, x1: number, y1: number, w: number): Stroke =>
  [x0, y0, x1, y1, w];
const D = S; // diagonal stroke
const HB = (x0: number, x1: number, y: number, w: number): Stroke =>
  [x0, y, x1, y, w];
// Vertical stem with bracketed serif ticks at both ends.
const V = (x: number, y0: number, y1: number, w: number): Stroke[] => [
  [x, y0, x, y1, w],
  [x - w / 2 - 1.1, y0, x + w / 2 + 1.1, y0, 1.05],
  [x - w / 2 - 1.1, y1, x + w / 2 + 1.1, y1, 1.05],
];
// Arc of an ellipse, angles in degrees, 0 = east, increasing clockwise
// (y grows downward). If a1 > a0 the sweep runs forward; if a1 < a0 it
// runs backward (through the north). Returns polyline strokes.
function ARC(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, seg = 16): Stroke[] {
  const fwd = a1 > a0;
  const span = fwd ? a1 - a0 : a0 - a1;
  const n = Math.max(2, Math.round((seg * span) / 360));
  const out: Stroke[] = [];
  let px0 = cx + rx * Math.cos((a0 * Math.PI) / 180);
  let py0 = cy + ry * Math.sin((a0 * Math.PI) / 180);
  for (let i = 1; i <= n; i++) {
    const a = fwd ? a0 + (span * i) / n : a0 - (span * i) / n;
    const px1 = cx + rx * Math.cos((a * Math.PI) / 180);
    const py1 = cy + ry * Math.sin((a * Math.PI) / 180);
    out.push([px0, py0, px1, py1, w]);
    px0 = px1; py0 = py1;
  }
  return out;
}

// Polyline path as strokes (for letters arcs cannot describe, like S).
function POLY(pts: number[][], w: number): Stroke[] {
  const out: Stroke[] = [];
  for (let i = 0; i + 1 < pts.length; i++)
    out.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w]);
  return out;
}

export const FONT: Record<string, Glyph> = {
  // ---------------- uppercase ----------------
  A: { w: 11, s: [
    D(1.2, 12, 5.5, 0, 2.2), D(9.8, 12, 5.5, 0, 2.2),
    HB(3.2, 7.8, 7.6, 1.3), HB(-0.1, 2.5, 12, 1.0), HB(8.5, 11.1, 12, 1.0),
  ] },
  B: { w: 10, s: [
    ...V(1.8, 0, 12, 2.4),
    ...ARC(2.5, 3.1, 4.8, 3.1, -90, 90, 1.6),
    ...ARC(2.5, 8.9, 5.2, 3.1, -90, 90, 1.7),
    HB(1.8, 6.2, 0, 1.4), HB(1.8, 6.8, 6.2, 1.3), HB(1.8, 7.2, 12, 1.4),
  ] },
  C: { w: 10.5, s: [...ARC(5.5, 6, 4.6, 6, 55, 305, 2.2)] },
  D: { w: 10.5, s: [
    ...V(1.8, 0, 12, 2.4),
    ...ARC(2, 6, 6.2, 6, -90, 90, 2.2),
    HB(1.8, 6, 0, 1.4), HB(1.8, 6, 12, 1.4),
  ] },
  E: { w: 9.5, s: [
    ...V(1.8, 0, 12, 2.4),
    HB(1.8, 8.5, 0, 1.4), HB(1.8, 6.8, 6, 1.2), HB(1.8, 8.5, 12, 1.4),
  ] },
  F: { w: 9, s: [
    ...V(1.8, 0, 12, 2.4),
    HB(1.8, 8.5, 0, 1.4), HB(1.8, 6.8, 6, 1.2),
  ] },
  G: { w: 11, s: [
    ...ARC(5.8, 6, 4.8, 6, 50, 310, 2.2),
    HB(5.8, 10.2, 7.8, 1.3),
    ...V(9.6, 7.8, 12, 1.6),
  ] },
  H: { w: 11, s: [
    ...V(1.8, 0, 12, 2.4), ...V(9.2, 0, 12, 2.4), HB(1.8, 9.2, 6, 1.5),
  ] },
  I: { w: 7, s: [...V(3.5, 0, 12, 2.4), HB(1.8, 5.2, 0, 1.2), HB(1.8, 5.2, 12, 1.2)] },
  J: { w: 10, s: [
    HB(5, 9.5, 0, 1.2), ...V(7.8, 0, 8.5, 2.0),
    ...ARC(4.8, 8.5, 3, 3.5, 0, 175, 1.9),
  ] },
  K: { w: 10.5, s: [
    ...V(1.8, 0, 12, 2.4),
    D(4.2, 6.2, 9.8, 0, 1.8), D(3.6, 6.8, 10.2, 12, 1.9),
  ] },
  L: { w: 9.5, s: [...V(1.8, 0, 12, 2.4), HB(1.8, 9, 12, 1.4)] },
  M: { w: 12, s: [
    ...V(1.8, 0, 12, 2.4), ...V(10.2, 0, 12, 2.4),
    D(1.8, 0, 6, 6.5, 1.7), D(10.2, 0, 6, 6.5, 1.7),
  ] },
  N: { w: 11, s: [
    ...V(1.8, 0, 12, 2.4), ...V(9.2, 0, 12, 2.4), D(1.8, 0, 9.2, 12, 1.7),
  ] },
  O: { w: 11.5, s: [...ARC(5.75, 6, 4.6, 6, 0, 360, 2.3)] },
  P: { w: 9.5, s: [
    ...V(1.8, 0, 12, 2.4),
    ...ARC(2.2, 3.2, 5, 3.2, -90, 90, 1.7),
    HB(1.8, 6.2, 0, 1.4), HB(1.8, 6.5, 6.4, 1.3),
  ] },
  Q: { w: 11.5, s: [
    ...ARC(5.75, 6, 4.6, 6, 0, 360, 2.3),
    D(7.5, 8.5, 11, 13, 1.5),
  ] },
  R: { w: 10, s: [
    ...V(1.8, 0, 12, 2.4),
    ...ARC(2.2, 3.2, 5, 3.2, -90, 90, 1.7),
    HB(1.8, 6.2, 0, 1.4), HB(1.8, 6.5, 6.4, 1.3),
    D(4.2, 6.6, 10, 12, 1.9),
  ] },
  S: { w: 10, s: [...POLY([
    [8.6, 2.2], [7.0, 1.0], [4.5, 0.6], [2.4, 1.6], [1.2, 3.4], [1.4, 5.2],
    [2.6, 6.4], [4.5, 7.0], [6.5, 7.8], [8.2, 9.2], [8.6, 10.6], [7.2, 11.6],
    [4.8, 11.8], [2.6, 11.2], [1.4, 10.2],
  ], 2.05)] },
  T: { w: 10.5, s: [
    HB(0.8, 9.7, 0, 1.7), ...V(5.25, 0, 12, 2.3), HB(3.6, 6.9, 12, 1.1),
  ] },
  U: { w: 11, s: [
    ...V(1.8, 0, 8.5, 2.3), ...V(9.2, 0, 8.5, 2.3),
    ...ARC(5.5, 8.5, 3.7, 3.5, 0, 180, 2.1),
  ] },
  V: { w: 11, s: [
    D(1, 0, 5.5, 12, 2.1), D(10, 0, 5.5, 12, 2.1),
    HB(0, 2.2, 0, 1.0), HB(8.8, 11, 0, 1.0),
  ] },
  W: { w: 12.5, s: [
    D(0.8, 0, 3.4, 12, 1.8), D(6.2, 0, 3.4, 12, 1.8),
    D(6.2, 0, 9, 12, 1.8), D(11.7, 0, 9, 12, 1.8),
  ] },
  X: { w: 10.5, s: [D(1.2, 0, 9.3, 12, 1.9), D(9.3, 0, 1.2, 12, 1.9)] },
  Y: { w: 10.5, s: [
    D(1, 0, 5.25, 6, 2.1), D(9.5, 0, 5.25, 6, 2.1),
    ...V(5.25, 6, 12, 2.3), HB(3.6, 6.9, 12, 1.1),
  ] },
  Z: { w: 10, s: [
    HB(1.2, 9.3, 0, 1.5), D(9.3, 0, 1.2, 12, 1.9), HB(1.2, 9.3, 12, 1.5),
  ] },

  // ---------------- lowercase (x-height y=4..12) ----------------
  a: { w: 9.5, s: [
    ...ARC(4.8, 8.2, 3.3, 3.8, 0, 360, 1.7),
    ...V(8.2, 3.5, 12, 1.8),
    HB(3.4, 8.2, 4, 1.1),
  ] },
  b: { w: 9.5, s: [
    ...V(1.8, 0, 12, 2.0),
    ...ARC(2.2, 8, 4.2, 4, -90, 90, 1.7),
    HB(1.8, 5.8, 4, 1.2),
  ] },
  c: { w: 9, s: [...ARC(4.8, 8, 3.6, 4, 50, 310, 1.7)] },
  d: { w: 9.5, s: [
    ...ARC(5, 8, 3.4, 4, 90, 270, 1.7),
    ...V(8.2, 0, 12, 2.0),
    HB(5, 8.2, 4, 1.2), HB(5, 8.2, 12, 1.2),
  ] },
  e: { w: 9, s: [
    ...ARC(4.8, 8.2, 3.5, 3.8, 20, 340, 1.7),
    HB(1.6, 8, 8.2, 1.3),
  ] },
  f: { w: 7, s: [
    ...V(4, 0.5, 12, 1.8),
    ...ARC(4, 2.5, 2.4, 2.4, 90, 270, 1.6),
    HB(1.8, 6.8, 5.5, 1.2),
  ] },
  g: { w: 9.5, s: [
    ...ARC(4.8, 8, 3.4, 4, 0, 360, 1.7),
    ...V(8.2, 4, 14.5, 1.8),
    ...ARC(5, 14, 3.2, 2, 0, 180, 1.6),
  ] },
  h: { w: 9.5, s: [
    ...V(1.8, 0, 12, 2.0),
    ...ARC(2.2, 8, 4.2, 4, -90, 0, 1.7),
    ...V(6.4, 8, 12, 1.8),
  ] },
  i: { w: 5, s: [...V(2.5, 4, 12, 1.8), S(2.5, 1.6, 2.5, 1.6, 2.6)] },
  j: { w: 7, s: [
    ...V(4.5, 4, 14, 1.8),
    ...ARC(3.2, 14, 2, 2, 0, 180, 1.6),
    S(4.5, 1.6, 4.5, 1.6, 2.6),
  ] },
  k: { w: 9.5, s: [
    ...V(1.8, 0, 12, 2.0),
    D(4.5, 7.5, 8.5, 4, 1.6), D(3.8, 8.2, 9, 12, 1.7),
  ] },
  l: { w: 5, s: [...V(2.5, 0, 12, 2.0), HB(1.2, 3.8, 0, 1.0), HB(1.2, 3.8, 12, 1.0)] },
  m: { w: 11, s: [
    ...V(1.8, 4, 12, 1.8),
    ...ARC(2.2, 8, 3.4, 4, -90, 0, 1.6),
    ...V(5.6, 8, 12, 1.6),
    ...ARC(6, 8, 3.4, 4, -90, 0, 1.6),
    ...V(9.4, 8, 12, 1.6),
  ] },
  n: { w: 9.5, s: [
    ...V(1.8, 4, 12, 1.8),
    ...ARC(2.2, 8, 4.2, 4, -90, 0, 1.7),
    ...V(6.4, 8, 12, 1.8),
  ] },
  o: { w: 9.5, s: [...ARC(4.75, 8, 3.6, 4, 0, 360, 1.8)] },
  p: { w: 9.5, s: [
    ...V(1.8, 4, 16, 2.0),
    ...ARC(2.2, 8, 4.2, 4, -90, 90, 1.7),
    HB(1.8, 5.8, 4, 1.2), HB(1.8, 5.8, 12, 1.2),
  ] },
  q: { w: 9.5, s: [
    ...ARC(5, 8, 3.4, 4, 90, 270, 1.7),
    ...V(8.2, 4, 16, 2.0),
    HB(5, 8.2, 4, 1.2), HB(5, 8.2, 12, 1.2),
  ] },
  r: { w: 8, s: [
    ...V(1.8, 4, 12, 1.8),
    ...ARC(2.2, 6.5, 3, 2.5, -90, 30, 1.5),
  ] },
  s: { w: 9, s: [...POLY([
    [7.6, 5.2], [6.2, 4.3], [4.3, 4.2], [2.6, 5.0], [1.7, 6.4], [1.9, 7.8],
    [3.0, 8.7], [4.6, 9.3], [6.2, 10.0], [7.4, 11.0], [7.0, 11.8], [5.0, 12.1],
    [3.0, 11.7], [1.9, 10.9],
  ], 1.7)] },
  t: { w: 7.5, s: [
    ...V(3.8, 2, 12, 1.8),
    HB(1.6, 6.4, 6, 1.1),
    ...ARC(5.8, 12, 2, 2, 90, 180, 1.5),
  ] },
  u: { w: 9.5, s: [
    ...V(1.8, 4, 9, 1.8),
    ...ARC(5, 9, 3.2, 3, 0, 180, 1.7),
    ...V(8.2, 4, 12, 1.8),
  ] },
  v: { w: 9.5, s: [D(1, 4, 4.75, 12, 1.8), D(8.5, 4, 4.75, 12, 1.8)] },
  w: { w: 13, s: [
    D(0.8, 4, 3.2, 12, 1.6), D(6, 4, 3.2, 12, 1.6),
    D(6, 4, 9, 12, 1.6), D(12.2, 4, 9, 12, 1.6),
  ] },
  x: { w: 9, s: [D(1.2, 4, 7.8, 12, 1.6), D(7.8, 4, 1.2, 12, 1.6)] },
  y: { w: 9.5, s: [
    D(1, 4, 4.75, 12, 1.8), D(8.5, 4, 4.75, 12, 1.8), D(4.75, 12, 1.8, 16, 1.6),
  ] },
  z: { w: 9, s: [HB(1.2, 7.8, 4, 1.3), D(7.8, 4, 1.2, 12, 1.6), HB(1.2, 7.8, 12, 1.3)] },

  // ---------------- digits ----------------
  "0": { w: 10, s: [...ARC(5, 6, 4.2, 6, 0, 360, 2.0)] },
  "1": { w: 10, s: [D(2.5, 3.5, 5, 0, 1.5), ...V(5, 0, 12, 2.1), HB(2.5, 7.5, 12, 1.1)] },
  "2": { w: 10, s: [
    ...ARC(5, 3.6, 4, 3.6, 180, 360, 2.0),
    S(9, 3.6, 8.8, 5.5, 2.0), D(8.8, 5.5, 1.2, 12, 1.9), HB(1.2, 8.8, 12, 1.4),
  ] },
  "3": { w: 10, s: [
    ...ARC(3, 3.2, 5, 3.2, -90, 90, 1.9),
    ...ARC(3, 8.8, 5.2, 3.2, -90, 90, 2.0),
    HB(2.2, 6.5, 0, 1.3), HB(2.2, 6.8, 6.2, 1.2), HB(2.2, 7, 12, 1.3),
  ] },
  "4": { w: 10, s: [D(7.5, 0, 1.5, 8.5, 1.7), HB(1.5, 8.5, 8.5, 1.4), ...V(6.8, 0, 12, 2.1)] },
  "5": { w: 10, s: [
    HB(1.5, 8.5, 0, 1.4), ...V(1.8, 0, 6, 2.0), HB(1.8, 5.5, 6, 1.3),
    ...ARC(5, 8.8, 3.8, 3.2, -45, 225, 1.9),
  ] },
  "6": { w: 10, s: [
    ...ARC(5, 8.5, 3.8, 3.5, 0, 360, 1.9),
    ...ARC(5, 4.5, 3.8, 4.5, 90, 260, 1.9),
  ] },
  "7": { w: 10, s: [HB(1.2, 8.8, 0, 1.5), D(8.8, 0, 4, 12, 1.9)] },
  "8": { w: 10, s: [
    ...ARC(5, 3.4, 3.8, 3.4, 0, 360, 1.8),
    ...ARC(5, 8.6, 4.1, 3.4, 0, 360, 1.9),
  ] },
  "9": { w: 10, s: [
    ...ARC(5, 3.5, 3.8, 3.5, 0, 360, 1.9),
    ...ARC(5, 7.5, 3.8, 4.5, 270, 450, 1.9),
  ] },

  // ---------------- punctuation ----------------
  " ": { w: 4, s: [] },
  ".": { w: 5, s: [S(2.5, 11, 2.5, 11, 2.4)] },
  ",": { w: 5, s: [S(2.5, 11, 2.5, 11, 2.4), D(2.5, 11.5, 1, 14.5, 1.5)] },
  ":": { w: 5, s: [S(2.5, 4.5, 2.5, 4.5, 2.2), S(2.5, 10.5, 2.5, 10.5, 2.2)] },
  ";": { w: 5, s: [S(2.5, 4.5, 2.5, 4.5, 2.2), S(2.5, 11, 2.5, 11, 2.4), D(2.5, 11.5, 1, 14.5, 1.5)] },
  "!": { w: 6, s: [...V(3, 0, 8.5, 2.0), S(3, 11, 3, 11, 2.4)] },
  "?": { w: 10, s: [
    ...ARC(5, 3.5, 3.5, 3.5, 180, 390, 1.7),
    D(8.2, 5.2, 5, 8.5, 1.6), S(5, 11, 5, 11, 2.4),
  ] },
  "'": { w: 6, s: [D(3.5, 0, 2, 4, 1.8)] },
  "\u2019": { w: 6, s: [D(3.5, 0, 2, 4, 1.8)] },
  '"': { w: 8, s: [D(2.5, 0, 1, 4, 1.6), D(6.5, 0, 5, 4, 1.6)] },
  "\u201c": { w: 8, s: [D(2.5, 0, 1, 4, 1.6), D(6.5, 0, 5, 4, 1.6)] },
  "\u201d": { w: 8, s: [D(2.5, 0, 1, 4, 1.6), D(6.5, 0, 5, 4, 1.6)] },
  "(": { w: 6, s: [...ARC(6, 6, 3, 6, 90, 270, 1.6)] },
  ")": { w: 6, s: [...ARC(0, 6, 3, 6, 270, 450, 1.6)] },
  "-": { w: 10, s: [HB(1.5, 8.5, 7.5, 1.4)] },
  "\u2013": { w: 11, s: [HB(1, 10, 7.5, 1.4)] },
  "\u2014": { w: 12, s: [HB(0.5, 11.5, 7.5, 1.4)] },
  "/": { w: 10, s: [D(8, 0, 2, 12, 1.6)] },
  "%": { w: 10, s: [
    ...ARC(2.8, 3, 2, 2, 0, 360, 1.3),
    ...ARC(7.2, 9, 2, 2, 0, 360, 1.3),
    D(8.5, 1, 1.5, 11, 1.4),
  ] },
  $: { w: 10, s: [
    ...POLY([
      [8.6, 2.2], [7.0, 1.0], [4.5, 0.6], [2.4, 1.6], [1.2, 3.4], [1.4, 5.2],
      [2.6, 6.4], [4.5, 7.0], [6.5, 7.8], [8.2, 9.2], [8.6, 10.6], [7.2, 11.6],
      [4.8, 11.8], [2.6, 11.2], [1.4, 10.2],
    ], 1.7),
    S(5, -1, 5, 13, 1.2),
  ] },
  "&": { w: 10, s: [
    ...ARC(5, 3.2, 2.6, 2.6, 0, 360, 1.4),
    D(7.2, 4.5, 2, 12, 1.5),
    ...ARC(4, 9, 2.6, 2.6, 0, 360, 1.4),
  ] },
  "+": { w: 10, s: [HB(1.5, 8.5, 6, 1.4), ...V(5, 1.5, 10.5, 1.4)] },
  "=": { w: 10, s: [HB(1.5, 8.5, 4.5, 1.3), HB(1.5, 8.5, 8, 1.3)] },
  "*": { w: 8, s: [S(4, 1, 4, 7, 1.4), D(1.5, 2.5, 6.5, 5.5, 1.4), D(6.5, 2.5, 1.5, 5.5, 1.4)] },
  "\u2022": { w: 7, s: [S(3.5, 8, 3.5, 8, 3)] },
  "\u00b7": { w: 5, s: [S(2.5, 7, 2.5, 7, 2.6)] },
  "~": { w: 10, s: [...POLY([[1, 7.5], [3, 5.5], [5, 7.5], [7, 5.5], [9, 7.5]], 1.5)] },
  "\u25cf": { w: 8, s: [S(4, 8, 4, 8, 6.5)] },
  "\u25cb": { w: 8, s: [...ARC(4, 8, 3, 3, 0, 360, 1.6)] },
  "\u00d7": { w: 10, s: [D(2, 5, 8, 11, 1.6), D(8, 5, 2, 11, 1.6)] },
  _: { w: 10, s: [HB(0.5, 9.5, 13, 1.2)] },
  "\u00b0": { w: 7, s: [...ARC(3.5, 2, 2, 2, 0, 360, 1.2)] },
  "\u2026": { w: 12, s: [S(2, 11, 2, 11, 2.2), S(6, 11, 6, 11, 2.2), S(10, 11, 10, 11, 2.2)] },
  "<": { w: 9, s: [D(7, 1, 2, 6, 1.6), D(2, 6, 7, 11, 1.6)] },
  ">": { w: 9, s: [D(2, 1, 7, 6, 1.6), D(7, 6, 2, 11, 1.6)] },
};

// ---------------- renderer ----------------
// Draw one thick stroke as a filled quad with round caps.
function thickLine(g: Ctx, x0: number, y0: number, x1: number, y1: number, w: number, c: number[]) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 0.001) { g.disc(x0, y0, Math.max(0.6, w / 2), c); return; }
  const nx = (-dy / len) * (w / 2), ny = (dx / len) * (w / 2);
  g.poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
  g.disc(x0, y0, Math.max(0.6, w / 2), c);
  g.disc(x1, y1, Math.max(0.6, w / 2), c);
}

// Horizontal squeeze: a condensed newspaper face. All advance widths and
// glyph x-coordinates are scaled by SQ; stroke thickness follows the
// transformed geometry (vertical stems get a touch thinner, as in real
// condensed serif type).
const SQ = 0.85;

export interface TextOpts { weight?: number; track?: number; }

export function textW(s: string, size: number, o: TextOpts = {}): number {
  const sc = size / 12;
  const track = (o.track ?? 0.8) * sc;
  let w = 0;
  for (const ch of s) {
    const gl = FONT[ch] || FONT["?"];
    w += gl.w * sc * SQ + track;
  }
  return w - track;
}

export function drawText(g: Ctx, s: string, x: number, yTop: number, size: number, c: number[], o: TextOpts = {}): number {
  const sc = size / 12;
  const track = (o.track ?? 0.8) * sc;
  const wt = o.weight ?? 1;
  let cx = x;
  for (const ch of s) {
    const gl = FONT[ch] || FONT["?"];
    for (const [x0, y0, x1, y1, w] of gl.s) {
      thickLine(g, cx + x0 * sc * SQ, yTop + y0 * sc, cx + x1 * sc * SQ, yTop + y1 * sc, Math.max(0.9, w * sc * wt), c);
    }
    cx += gl.w * sc * SQ + track;
  }
  return cx - track - x;
}

export function drawTextC(g: Ctx, s: string, cx: number, yTop: number, size: number, c: number[], o: TextOpts = {}): number {
  return drawText(g, s, cx - textW(s, size, o) / 2, yTop, size, c, o);
}

export function drawTextR(g: Ctx, s: string, rx: number, yTop: number, size: number, c: number[], o: TextOpts = {}): number {
  return drawText(g, s, rx - textW(s, size, o), yTop, size, c, o);
}

// Word-aware wrap on pixel width.
export function wrapText(s: string, size: number, maxW: number, o: TextOpts = {}): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const cand = cur === "" ? w : cur + " " + w;
    if (textW(cand, size, o) <= maxW) cur = cand;
    else { if (cur !== "") lines.push(cur); cur = w; }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// Draw a wrapped paragraph; returns the y just below the last line.
export function drawPara(g: Ctx, s: string, x: number, y: number, size: number, maxW: number, c: number[], o: TextOpts & { lh?: number; maxLines?: number } = {}): number {
  const lh = o.lh ?? size * 1.32;
  const lines = wrapText(s, size, maxW, o).slice(0, o.maxLines ?? 99);
  lines.forEach((ln, i) => drawText(g, ln, x, y + i * lh, size, c, o));
  return y + lines.length * lh;
}
// news-image-20261128 v2 — "The Saturday Globe", full-day Saturday 28 Nov 2026.
// Node 22, stdlib only. No network, no clock, no randomness. Deterministic.
// Facts come ONLY from research/brief-v2.md (41 verified stories, 10+ regions).
// Serif newspaper typography via the hand-drawn vector serif font in
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---------- palette ----------
const PAPER = [247, 243, 234];
const INK = [17, 17, 17];
const RED = [178, 34, 34];
const RED_D = [140, 22, 22];
const NAVY = [20, 33, 61];
const NAVY_L = [38, 58, 96];
const GOLD = [201, 162, 39];
const GREY = [110, 110, 105];
const GREY_D = [80, 80, 76];
const LIGHT = [232, 226, 212];
const LIGHT2 = [238, 233, 221];
const SKY = [168, 205, 225];
const SKY_D = [140, 185, 210];
const SEA = [190, 214, 222];
const LAND = [226, 205, 160];
const LAND_G = [186, 205, 150];
const GREEN = [74, 124, 72];
const GREEN_D = [52, 96, 52];
const WHITE = [255, 255, 255];
const DARK = [30, 30, 30];
const TAN = [214, 186, 140];
const ORANGE = [205, 110, 40];
const BLUE = [40, 90, 160];

// ---------- pixel buffer ----------
const buf = new Uint8Array(W * H * 3);
function fill(c: number[]) {
  for (let i = 0; i < W * H; i++) {
    buf[i * 3] = c[0]; buf[i * 3 + 1] = c[1]; buf[i * 3 + 2] = c[2];
  }
}
function px(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: number[]) {
  for (let yy = y; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) px(xx, yy, c);
}
function hline(x0: number, x1: number, y: number, c: number[], th = 1) {
  for (let t = 0; t < th; t++) for (let x = x0; x <= x1; x++) px(x, y + t, c);
}
function vline(x: number, y0: number, y1: number, c: number[], th = 1) {
  for (let t = 0; t < th; t++) for (let y = y0; y <= y1; y++) px(x + t, y, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: number[]) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    px(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}
function disc(cx: number, cy: number, r: number, c: number[]) {
  for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
    for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
      if (x * x + y * y <= r * r) px(Math.round(cx + x), Math.round(cy + y), c);
}
function ring(cx: number, cy: number, r: number, c: number[]) {
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    px(Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t)), c);
  }
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[]) {
  poly([[x0, y0], [x1, y1], [x2, y2]], c);
}
function poly(pts: number[][], c: number[]) {
  const minY = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1]))));
  const maxY = Math.min(H - 1, Math.ceil(Math.max(...pts.map((p) => p[1]))));
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y))
        xs.push(Math.round(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.max(0, xs[k]); x <= Math.min(W - 1, xs[k + 1]); x++) px(x, y, c);
  }
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: number[]) {
  for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++)
    for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++)
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) px(Math.round(cx + x), Math.round(cy + y), c);
}
// deterministic hash-based pseudo-random in [0,1) — no Math.random anywhere
function hash(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  h = (h ^ (h >>> 13)) * 1274126177;
  return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
}
function shade(c: number[], f: number): number[] {
  return [Math.round(c[0] * f), Math.round(c[1] * f), Math.round(c[2] * f)];
}
function mix(c1: number[], c2: number[], t: number): number[] {
  return [Math.round(c1[0] + (c2[0] - c1[0]) * t), Math.round(c1[1] + (c2[1] - c1[1]) * t), Math.round(c1[2] + (c2[2] - c1[2]) * t)];
}
// vertical gradient with a whisper of deterministic grain
function vgrad(x: number, y: number, w: number, h: number, c1: number[], c2: number[]) {
  for (let yy = y; yy < y + h; yy++) {
    const t = (yy - y) / Math.max(1, h - 1);
    const base = mix(c1, c2, t);
    for (let xx = x; xx < x + w; xx++) {
      const n = (hash(xx, yy) - 0.5) * 5;
      px(xx, yy, [base[0] + n, base[1] + n, base[2] + n]);
    }
  }
}
const G: Ctx = { px, rect, poly, disc };

// ---------- PNG encoder (filter 0, zlib level 9) ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- shared bits ----------
function rule(x0: number, x1: number, y: number, th = 1, c: number[] = INK) {
  hline(x0, x1, y, c, th);
}

// ---------- masthead ----------
function masthead() {
  rule(24, 1000, 8, 2);
  drawTextC(G, "THE SATURDAY GLOBE", 512, 16, 46, INK, { weight: 1.35 });
  rule(24, 1000, 70, 1);
  drawText(G, "No. 332 — VOL. VII", 24, 76, 11, GREY_D);
  drawTextC(G, "41 STORIES FROM 10 REGIONS — FULL-DAY EDITION", 512, 76, 12, INK, { weight: 1.3 });
  drawTextR(G, "PRICE: ONE DAY", 1000, 76, 11, GREY_D);
  rule(24, 1000, 92, 4);
  drawTextC(G, "SATURDAY 28 NOVEMBER 2026", 512, 100, 29, INK, { weight: 1.4 });
  drawTextC(G, "TAIWAN SAYS YES TO NUCLEAR  ·  10 DEAD IN KUNAR SCHOOL BLAST  ·  WILSON, 36, MAKES HISTORY", 512, 134, 14, RED, { weight: 1.35 });
  // region pills
  const pills: [string, number][] = [
    ["ASIA-PACIFIC", 9], ["EUROPE", 5], ["MIDDLE EAST", 5],
    ["AFRICA", 4], ["AMERICAS", 10], ["SPORT", 8],
  ];
  let total = 0;
  for (const [s, n] of pills) total += textW(`${s} ${n}`, 11, { weight: 1.3 }) + 22;
  total += (pills.length - 1) * 8;
  let px0 = 512 - total / 2;
  for (const [s, n] of pills) {
    const w = textW(`${s} ${n}`, 11, { weight: 1.3 }) + 22;
    rect(px0, 156, w, 20, LIGHT);
    rect(px0, 156, w, 1, GREY); rect(px0, 175, w, 1, GREY);
    rect(px0, 156, 1, 20, GREY); rect(px0 + w - 1, 156, 1, 20, GREY);
    drawText(G, s, px0 + 11, 160, 11, INK, { weight: 1.3 });
    drawText(G, String(n), px0 + 11 + textW(s, 11, { weight: 1.3 }) + 4, 160, 11, RED, { weight: 1.4 });
    px0 += w + 8;
  }
}

// ---------- hero scenes (each ~320 x 92) ----------
// Taiwan: sky, island, ballot box, cooling towers, scoreboard bars
function sceneTaiwan(x: number, y: number, w: number, h: number) {
  vgrad(x, y, w, h, [196, 222, 235], SKY);
  disc(x + w - 30, y + 18, 11, [255, 214, 90]);
  disc(x + w - 30, y + 18, 14, [255, 214, 90]); // sun glow (overdrawn below by clouds)
  // clouds
  ellipse(x + 40, y + 16, 22, 7, WHITE);
  ellipse(x + 62, y + 14, 16, 6, WHITE);
  ellipse(x + w - 90, y + 30, 18, 6, WHITE);
  // sea
  rect(x, y + h - 26, w, 26, [150, 190, 210]);
  for (let i = 0; i < 8; i++) {
    const wx = x + 8 + i * 38 + Math.floor(hash(i, 3) * 10);
    hline(wx, wx + 22, y + h - 20 + (i % 2) * 6, WHITE, 2);
  }
  // island of Taiwan (elongated, green)
  poly([
    [x + 128, y + 30], [x + 142, y + 26], [x + 152, y + 34], [x + 150, y + 52],
    [x + 144, y + 70], [x + 134, y + 76], [x + 126, y + 62], [x + 124, y + 44],
  ], LAND_G);
  poly([
    [x + 132, y + 38], [x + 140, y + 36], [x + 143, y + 44], [x + 140, y + 58],
    [x + 134, y + 64], [x + 129, y + 50],
  ], GREEN);
  disc(x + 138, y + 46, 2, RED); // Taipei marker
  // cooling towers (nuclear)
  for (const tx of [x + 168, x + 196]) {
    poly([[tx, y + 78], [tx + 6, y + 52], [tx + 22, y + 52], [tx + 28, y + 78]], [225, 225, 220]);
    rect(tx + 4, y + 50, 20, 3, GREY_D);
    ellipse(tx + 14, y + 44, 8, 4, WHITE);
    ellipse(tx + 18, y + 38, 6, 3, WHITE);
  }
  // ballot box
  rect(x + 14, y + 46, 46, 32, [240, 240, 235]);
  rect(x + 14, y + 46, 46, 7, RED);
  rect(x + 30, y + 36, 14, 10, WHITE);
  line(x + 32, y + 38, x + 42, y + 44, INK);
  line(x + 42, y + 38, x + 32, y + 44, INK);
  drawText(G, "VOTE", x + 20, y + 58, 10, INK, { weight: 1.3 });
  // jets (33 warplanes around the island)
  for (const [jx, jy] of [[x + 96, y + 22], [x + 226, y + 18], [x + 250, y + 40]] as const) {
    tri(jx, jy, jx + 18, jy + 3, jx, jy + 6, GREY_D);
    tri(jx + 6, jy + 3, jx + 11, jy + 10, jx + 9, jy + 3, GREY_D);
  }
  // scoreboard strip
  rect(x, y + h - 26, w, 26, NAVY);
  drawText(G, "KMT 11", x + 10, y + h - 21, 12, [120, 180, 255], { weight: 1.4 });
  drawText(G, "DPP 10", x + 86, y + h - 21, 12, [120, 230, 150], { weight: 1.4 });
  drawText(G, "IND 1", x + 164, y + h - 21, 12, WHITE, { weight: 1.4 });
  drawTextR(G, "62% YES", x + w - 10, y + h - 22, 14, GOLD, { weight: 1.5 });
}

// Kunar: dusty sky, school, ambulance, dust cloud, rubble
function sceneKunar(x: number, y: number, w: number, h: number) {
  vgrad(x, y, w, h, [232, 208, 170], [214, 186, 140]);
  disc(x + w - 34, y + 16, 10, [255, 226, 150]);
  // mountains
  poly([[x, y + 58], [x + 60, y + 28], [x + 110, y + 58]], [176, 150, 112]);
  poly([[x + 90, y + 58], [x + 170, y + 24], [x + 240, y + 58]], [164, 138, 100]);
  poly([[x + 60, y + 28], [x + 52, y + 36], [x + 68, y + 36]], WHITE);
  // school building
  rect(x + 30, y + 48, 96, 34, [244, 240, 228]);
  tri(x + 26, y + 48, x + 78, y + 32, x + 130, y + 48, [150, 70, 60]);
  for (let i = 0; i < 4; i++) rect(x + 40 + i * 20, y + 56, 10, 12, [90, 130, 170]);
  rect(x + 72, y + 68, 12, 14, DARK);
  // flag pole
  vline(x + 140, y + 26, y + 48, INK, 2);
  tri(x + 142, y + 26, x + 142, y + 36, x + 158, y + 31, RED);
  // dust cloud over the depot (right side)
  ellipse(x + 250, y + 46, 34, 16, [200, 172, 128]);
  ellipse(x + 232, y + 56, 24, 12, [188, 160, 116]);
  ellipse(x + 268, y + 58, 20, 10, [188, 160, 116]);
  // depot shed, damaged
  poly([[x + 216, y + 66], [x + 226, y + 58], [x + 262, y + 58], [x + 272, y + 66], [x + 272, y + 82], [x + 216, y + 82]], [150, 120, 90]);
  tri(x + 216, y + 66, x + 244, y + 54, x + 272, y + 66, [120, 95, 70]);
  // rubble
  tri(x + 200, y + 82, x + 214, y + 72, x + 226, y + 82, GREY_D);
  tri(x + 230, y + 82, x + 242, y + 74, x + 252, y + 82, GREY_D);
  // ambulance
  rect(x + 150, y + 66, 44, 16, WHITE);
  rect(x + 150, y + 66, 44, 3, RED);
  rect(x + 166, y + 70, 12, 3, RED); rect(x + 170, y + 66, 3, 11, RED);
  disc(x + 160, y + 84, 4, DARK); disc(x + 184, y + 84, 4, DARK);
  // rescue figures
  for (const fx of [x + 96, x + 108, x + 120]) {
    disc(fx, y + 70, 3, [40, 70, 120]);
    rect(fx - 2, y + 73, 4, 9, [40, 70, 120]);
  }
  // ground
  rect(x, y + h - 8, w, 8, [176, 148, 104]);
}

// Victoria: Melbourne skyline, ballot paper with tick
function sceneVictoria(x: number, y: number, w: number, h: number) {
  vgrad(x, y, w, h, [168, 205, 225], [196, 222, 235]);
  disc(x + 30, y + 16, 10, [255, 214, 90]);
  ellipse(x + 60, y + 14, 18, 6, WHITE);
  ellipse(x + 250, y + 22, 20, 6, WHITE);
  // skyline (Eureka Tower gold, Rialto, Arts Centre spire)
  const base = y + h - 26;
  rect(x + 12, base - 34, 18, 34, [120, 130, 150]);
  rect(x + 12, base - 40, 18, 6, GOLD);
  rect(x + 34, base - 52, 14, 52, [150, 130, 90]);
  tri(x + 34, base - 52, x + 41, base - 64, x + 48, base - 52, GOLD);
  rect(x + 52, base - 28, 20, 28, [90, 110, 140]);
  rect(x + 76, base - 44, 16, 44, [70, 95, 130]);
  tri(x + 76, base - 44, x + 84, base - 58, x + 92, base - 44, [70, 95, 130]);
  rect(x + 96, base - 22, 24, 22, [110, 120, 135]);
  // windows
  for (let i = 0; i < 12; i++) {
    const wx = x + 14 + (i % 4) * 5 + Math.floor(i / 4) * 22;
    const wy = base - 32 + Math.floor(i / 4) * 10;
    rect(wx, wy, 3, 4, [255, 240, 170]);
  }
  // Yarra river
  rect(x, base, w, 26, [120, 165, 195]);
  for (let i = 0; i < 6; i++) hline(x + 10 + i * 50, x + 34 + i * 50, base + 8 + (i % 2) * 8, WHITE, 2);
  // ballot paper (right side, overlapping skyline)
  poly([[x + 210, y + 30], [x + 292, y + 22], [x + 300, y + 70], [x + 218, y + 78]], WHITE);
  poly([[x + 210, y + 30], [x + 292, y + 22], [x + 300, y + 70], [x + 218, y + 78]], WHITE);
  rect(x + 210, y + 30, 82, 2, GREY);
  drawText(G, "COALITION", x + 240, y + 36, 10, NAVY, { weight: 1.4 });
  drawText(G, "LABOR", x + 240, y + 50, 10, GREY_D, { weight: 1.2 });
  // tick in the Coalition box
  rect(x + 224, y + 34, 12, 12, WHITE);
  rect(x + 224, y + 34, 12, 1, INK); rect(x + 224, y + 45, 12, 1, INK);
  rect(x + 224, y + 34, 1, 12, INK); rect(x + 235, y + 34, 1, 12, INK);
  line(x + 226, y + 40, x + 229, y + 43, RED);
  line(x + 229, y + 43, x + 234, y + 36, RED);
  line(x + 226, y + 41, x + 229, y + 44, RED);
  line(x + 229, y + 44, x + 234, y + 37, RED);
  // empty box for Labor
  rect(x + 224, y + 48, 12, 12, WHITE);
  rect(x + 224, y + 48, 12, 1, INK); rect(x + 224, y + 59, 12, 1, INK);
  rect(x + 224, y + 48, 1, 12, INK); rect(x + 235, y + 48, 1, 12, INK);
  // big number strip
  rect(x, y + h - 26, w, 26, NAVY);
  drawText(G, "COALITION 50+ SEATS", x + 10, y + h - 21, 12, [120, 180, 255], { weight: 1.4 });
  drawTextR(G, "WILSON, 36", x + w - 10, y + h - 21, 12, GOLD, { weight: 1.4 });
}

// ---------- heroes ----------
interface Hero {
  x: number; kicker: string; head: string; sub: string; body: string;
  src: string; chip: string; chipBg: number[]; scene: (x: number, y: number, w: number, h: number) => void;
}
function heroes() {
  const list: Hero[] = [
    {
      x: 24, kicker: "TAIWAN · LOCAL ELECTIONS + REFERENDUM",
      head: "TAIWAN VOTES YES TO NUCLEAR",
      sub: "KMT 11 — DPP 10 IN LOCAL POLLS",
      body: "Voters back nuclear power 7.43m to 4.56m, ending the nuclear-free policy. KMT holds Taipei; DPP flips Taichung.",
      src: "REPORTED — CEC via ASD Taiwan", chip: "REPORTED", chipBg: GREEN, scene: sceneTaiwan,
    },
    {
      x: 352, kicker: "AFGHANISTAN · KUNAR PROVINCE",
      head: "BLAST BESIDE SCHOOL KILLS 10",
      sub: "110 HURT — ACCIDENT, NOT ATTACK",
      body: "A depot of mining explosives blew up beside a school in Asadabad on Saturday. Officials blame negligence.",
      src: "REPORTED — AP, CNN", chip: "REPORTED", chipBg: GREEN, scene: sceneKunar,
    },
    {
      x: 680, kicker: "AUSTRALIA · VICTORIA ELECTION",
      head: "WILSON, 36, MAKES HISTORY",
      sub: "COALITION ENDS 12 YEARS OF LABOR",
      body: "Jess Wilson, 36, is Victoria's 51st premier — first woman popularly elected. Carroll loses his seat, a first since 1945.",
      src: "REPORTED — ABC, Guardian Australia", chip: "REPORTED", chipBg: GREEN, scene: sceneVictoria,
    },
  ];
  for (const h of list) {
    const w = 320, y = 184;
    h.scene(h.x, y, w, 92);
    rect(h.x, y + 92, w, 1, GREY);
    let cy = y + 96;
    drawText(G, h.kicker, h.x, cy, 9.5, RED, { weight: 1.35 });
    cy += 16;
    drawText(G, h.head, h.x, cy, 14, INK, { weight: 1.45 });
    cy += 18;
    drawText(G, h.sub, h.x, cy, 11, NAVY, { weight: 1.35 });
    cy += 15;
    drawPara(G, h.body, h.x, cy, 11, w, INK, { lh: 13.5, maxLines: 3 });
    drawText(G, h.src, h.x, y + 192, 9, GREY_D, { weight: 1.2 });
    vline(h.x + w + 4, y, y + 196, LIGHT, 1);
  }
}

// ---------- numbers strip ----------
function numbersStrip() {
  const y = 388, h = 46;
  rect(24, y, 976, h, NAVY);
  drawText(G, "THE DAY IN", 36, y + 8, 10, GOLD, { weight: 1.4 });
  drawText(G, "NUMBERS", 36, y + 22, 10, GOLD, { weight: 1.4 });
  const items: [string, string][] = [
    ["10 · 110", "KUNAR DEAD · HURT"],
    ["62%", "TAIWAN SAYS YES"],
    ["11–10", "KMT–DPP TAIWAN"],
    ["$13.1B", "BLACK FRIDAY"],
    ["M5.0", "LA QUAKE"],
    ["~1,000", "RESCUED OFF CRETE"],
    ["26–8", "ALL BLACKS WIN"],
  ];
  const x0 = 140, cw = (1000 - x0) / items.length;
  items.forEach(([num, lab], i) => {
    const cx = x0 + i * cw;
    drawTextC(G, num, cx + cw / 2, y + 6, 18, WHITE, { weight: 1.5 });
    drawTextC(G, lab, cx + cw / 2, y + 28, 8, [190, 200, 220], { weight: 1.25 });
    if (i > 0) vline(Math.round(cx), y + 8, y + h - 8, NAVY_L, 1);
  });
}

// ---------- UTC timeline ----------
function timeline() {
  const y = 438;
  drawText(G, "SATURDAY IN UTC —", 24, y + 4, 10, RED, { weight: 1.4 });
  const items = [
    "07:00 FUNERAL, S. AFRICA", "08:00 TAIWAN POLLS CLOSE", "08:30 VICTORIA CALLED",
    "13:15 KAMCHATKA M6.7", "17:30 LA QUAKE",
  ];
  let x = 24 + textW("SATURDAY IN UTC — ", 10, { weight: 1.4 }) + 8;
  for (const it of items) {
    drawText(G, it, x, y + 4, 10, INK, { weight: 1.25 });
    x += textW(it, 10, { weight: 1.25 }) + 16;
    if (it !== items[items.length - 1]) {
      disc(x - 8, y + 8, 2, RED);
    }
  }
  rule(24, 1000, 460, 1);
}

// ---------- mid icons (22x22) ----------
function iconPlane(x: number, y: number) {
  tri(x + 2, y + 12, x + 20, y + 8, x + 20, y + 14, NAVY);
  tri(x + 8, y + 11, x + 12, y + 18, x + 14, y + 11, NAVY);
  tri(x + 4, y + 11, x + 7, y + 5, x + 9, y + 11, NAVY);
}
function iconSchool(x: number, y: number) {
  rect(x + 3, y + 9, 16, 10, [150, 70, 60]);
  tri(x + 1, y + 9, x + 11, y + 2, x + 21, y + 9, [120, 55, 50]);
  rect(x + 9, y + 13, 4, 6, WHITE);
}
function iconQuake(x: number, y: number) {
  line(x + 2, y + 4, x + 7, y + 10, RED);
  line(x + 7, y + 10, x + 11, y + 6, RED);
  line(x + 11, y + 6, x + 15, y + 12, RED);
  line(x + 15, y + 12, x + 20, y + 8, RED);
  line(x + 4, y + 16, x + 18, y + 16, GREY_D);
  line(x + 6, y + 19, x + 16, y + 19, GREY_D);
}
function iconBoat(x: number, y: number) {
  tri(x + 3, y + 8, x + 19, y + 8, x + 15, y + 15, [120, 90, 60]);
  rect(x + 10, y + 2, 2, 6, INK);
  tri(x + 12, y + 2, x + 18, y + 6, x + 12, y + 6, WHITE);
  hline(x + 2, x + 20, y + 18, BLUE, 2);
}
function iconCrowd(x: number, y: number) {
  for (const [cx, cy] of [[5, 7], [11, 5], [17, 7], [8, 12], [14, 12]] as const)
    disc(x + cx, y + cy, 3, NAVY);
  rect(x + 3, y + 15, 16, 4, RED);
}
function iconCyber(x: number, y: number) {
  rect(x + 2, y + 4, 18, 12, DARK);
  rect(x + 4, y + 6, 14, 8, [90, 200, 120]);
  line(x + 6, y + 12, x + 12, y + 8, DARK);
  line(x + 12, y + 8, x + 16, y + 11, DARK);
  rect(x + 1, y + 17, 20, 2, DARK);
}
function iconFlag(x: number, y: number) {
  vline(x + 5, y + 2, y + 20, INK, 2);
  tri(x + 7, y + 2, x + 7, y + 10, x + 19, y + 6, RED);
}
function iconTennis(x: number, y: number) {
  disc(x + 11, y + 11, 9, [200, 220, 80]);
  ring(x + 11, y + 11, 9, WHITE);
  line(x + 4, y + 5, x + 8, y + 17, WHITE);
  line(x + 18, y + 5, x + 14, y + 17, WHITE);
}
function iconRugby(x: number, y: number) {
  ellipse(x + 11, y + 11, 10, 6, [120, 70, 40]);
  line(x + 4, y + 11, x + 18, y + 11, WHITE);
  line(x + 8, y + 6, x + 8, y + 16, WHITE);
  line(x + 14, y + 6, x + 14, y + 16, WHITE);
}
function iconSkate(x: number, y: number) {
  rect(x + 4, y + 6, 10, 8, [90, 90, 110]);
  tri(x + 4, y + 6, x + 14, y + 6, x + 14, y + 3, [90, 90, 110]);
  hline(x + 2, x + 20, y + 16, GREY_D, 2);
  disc(x + 11, y + 10, 2, WHITE);
}
function iconTrophy(x: number, y: number) {
  rect(x + 8, y + 3, 6, 9, GOLD);
  tri(x + 8, y + 3, x + 3, y + 3, x + 5, y + 9, GOLD);
  tri(x + 14, y + 3, x + 19, y + 3, x + 17, y + 9, GOLD);
  rect(x + 10, y + 12, 2, 4, GOLD);
  rect(x + 6, y + 16, 10, 2, GOLD);
}
function iconChess(x: number, y: number) {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      if ((r + c) % 2 === 0) rect(x + 2 + c * 5, y + 2 + r * 5, 5, 5, INK);
  rect(x + 2, y + 2, 20, 1, INK); rect(x + 2, y + 21, 20, 1, INK);
  rect(x + 2, y + 2, 1, 20, INK); rect(x + 21, y + 2, 1, 20, INK);
}
function iconBag(x: number, y: number) {
  poly([[x + 5, y + 7], [x + 17, y + 7], [x + 19, y + 19], [x + 3, y + 19]], RED);
  line(x + 8, y + 7, x + 8, y + 3, RED);
  line(x + 14, y + 7, x + 14, y + 3, RED);
  line(x + 8, y + 3, x + 14, y + 3, RED);
  drawText(G, "$", x + 9, y + 10, 8, WHITE, { weight: 1.4 });
}

// ---------- mids ----------
interface Mid { n: number; head: string; body: string; src: string; icon: (x: number, y: number) => void; }
function mids() {
  const y0 = 464;
  drawText(G, "THE DAY'S NEWS", 24, y0, 13, INK, { weight: 1.45 });
  drawTextR(G, "13 STORIES", 1000, y0, 11, GREY_D, { weight: 1.3 });
  rule(24, 1000, y0 + 16, 2);
  const list: Mid[] = [
    { n: 1, head: "MYANMAR WEDDING STRIKE: 21 KILLED", body: "Airstrike hits a wedding in Moe Bye; 5 children among the dead, 40+ hurt.", src: "AFP · REPORTED", icon: iconPlane },
    { n: 2, head: "MYANMAR SCHOOL STRIKE: 29 KILLED", body: "Thu 26 Nov strike in Magway; toll reported Saturday.", src: "AFP/NUG · REPORTED", icon: iconSchool },
    { n: 3, head: "LA QUAKE M5.0, BIGGEST SINCE 2014", body: "40+ aftershocks incl. M4.5; no serious damage reported.", src: "USGS · REPORTED", icon: iconQuake },
    { n: 4, head: "~1,000 RESCUED OFF CRETE", body: "12+ operations off Crete; 2 dead, 41 rescued on Gavdos.", src: "Reuters · REPORTED", icon: iconBoat },
    { n: 5, head: "TIRANA PROTEST: 47 IN HOSPITAL", body: "Student protest on Independence Day turns violent.", src: "Reuters · REPORTED", icon: iconCrowd },
    { n: 6, head: "UK PENSIONS DEPT CYBERATTACK", body: "DWP confirms attack; payments continue, no data taken.", src: "Reuters · OFFICIAL", icon: iconCyber },
    { n: 7, head: "GEORGIA: 2 YEARS OF PROTESTS", body: "Tens of thousands rally in Tbilisi; 731 days of protest.", src: "AFP · REPORTED", icon: iconFlag },
    { n: 8, head: "DAVIS CUP: SPAIN 2–0 BRITAIN", body: "Jodar and Alcaraz win; Spain face Italy in Sunday's final.", src: "AP · REPORTED", icon: iconTennis },
    { n: 9, head: "ALL BLACKS 26–8 ENGLAND", body: "At Twickenham; Sititi and Roigard score, Mo'unga 16 pts.", src: "Reuters · REPORTED", icon: iconRugby },
    { n: 10, head: "MALININ WINS NHK TROPHY, 305.31", body: "Free skate 190.50 after Friday's short-program record 114.81.", src: "AP · REPORTED", icon: iconSkate },
    { n: 11, head: "PALMEIRAS WIN 4TH LIBERTADORES", body: "Sosa 52' seals 1–0 win over Estudiantes in Montevideo.", src: "Reuters · REPORTED", icon: iconTrophy },
    { n: 12, head: "GUKESH–SINDAROV DRAWN 2–2", body: "34-move draw in Geneva; 10 games to go, Game 5 Sunday.", src: "Chess.com · REPORTED", icon: iconChess },
    { n: 13, head: "BLACK FRIDAY: RECORD $13.1B SALES", body: "Online sales +11.1% YoY; peak ~$14m a minute.", src: "Adobe · REPORTED", icon: iconBag },
  ];
  const cols = 3, colW = 320, gap = 8;
  const rowH = 36;
  list.forEach((m, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = 24 + col * (colW + gap);
    const y = 486 + row * rowH;
    // icon box
    rect(x, y, 24, 24, LIGHT);
    rect(x, y, 24, 1, GREY); rect(x, y + 23, 24, 1, GREY);
    rect(x, y, 1, 24, GREY); rect(x + 23, y, 1, 24, GREY);
    m.icon(x + 1, y + 1);
    const tx = x + 30;
    drawText(G, `${m.n}.`, tx, y, 10.5, RED, { weight: 1.45 });
    const nw = textW(`${m.n}. `, 10.5, { weight: 1.45 });
    drawText(G, m.head, tx + nw, y, 10.5, INK, { weight: 1.35 });
    const body = `${m.body} (${m.src})`;
    const lines = wrapText(body, 10, colW - 30, { weight: 1.1 }).slice(0, 2);
    lines.forEach((ln, li) => drawText(G, ln, tx, y + 13 + li * 11, 10, GREY_D, { weight: 1.1 }));
    if (row < 4) hline(x, x + colW - 4, y + 35, LIGHT2, 1);
  });
}

// ---------- also today ----------
function alsoToday() {
  const y0 = 666;
  drawText(G, "ALSO TODAY", 24, y0, 13, INK, { weight: 1.45 });
  drawTextR(G, "25 MORE STORIES", 660, y0, 11, GREY_D, { weight: 1.3 });
  rule(24, 660, y0 + 16, 2);
  const items: [string, string][] = [
    ["F1 QATAR:", "Russell on pole, 1:21.695."],
    ["RUSSIA CLAIMS", "1,246 drones downed — CLAIM."],
    ["HOUTHI", "missile at Riyadh intercepted."],
    ["GAZA:", "strike killed two MSF staff."],
    ["ZELENSKYY:", "Merkury sinking uncoordinated."],
    ["KERCH BRIDGE:", "demolition plans ordered."],
    ["US STORMS:", "900,000+ lost power at peak."],
    ["MACY'S PARADE", "marched Sat, first delay ever."],
    ["ITLOS", "rules 18–3 against Argentina."],
    ["TIANGONG:", "first foreign astronaut aboard."],
    ["MLAMBO-NGCUKA", "funeral in Middledrift."],
    ["KAMCHATKA", "quake M6.7; no damage."],
    ["WALES 40–10 JAPAN", "in playoff."],
    ["USWNT", "beat El Salvador 8–0."],
    ["INDIA", "beat China 3–1, hockey title."],
    ["CRICKET:", "NZ 356; India 116/6."],
    ["CANARY BOAT:", "14 dead, ~90 rescued."],
    ["CLOUD ONE BREACH", "hits Air Force cloud."],
    ["S&P", "cut France's outlook."],
    ["BRAZIL", "named a new finance minister."],
    ["SOUTH SUDAN:", "registration ends."],
    ["TWO AA JETS", "clipped wingtips."],
    ["SOMALI PIRATES", "hijacked a UAE ship."],
    ["EL NIÑO FLOODS", "hit Peru and Ecuador."],
    ["WALL ST (Fri):", "S&P 500 7,297.49 (+1.60%)."],
  ];
  const cols = 2, colW = 312, gap = 12;
  const rowH = 20;
  items.forEach(([lead, rest], i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = 24 + col * (colW + gap);
    const y = 688 + row * rowH;
    const num = `${i + 1}.`;
    drawText(G, num, x, y, 9.5, RED, { weight: 1.4 });
    const nx = x + textW(num + " ", 9.5, { weight: 1.4 });
    drawText(G, lead, nx, y, 9.5, INK, { weight: 1.4 });
    const lw = textW(lead + " ", 9.5, { weight: 1.4 });
    drawText(G, rest, nx + lw, y, 9.5, INK, { weight: 1.1 });
  });
}

// ---------- world map + still to come ----------
function worldMap(x0: number, y0: number, w: number, h: number) {
  // schematic equirectangular map; lon -170..190 -> x, lat 75..-60 -> y
  const mx = (lon: number) => Math.round(x0 + ((lon + 170) * w) / 360);
  const my = (lat: number) => Math.round(y0 + ((75 - lat) * h) / 135);
  rect(x0, y0, w, h, SEA);
  // faint lat/long grid
  for (let lon = -150; lon <= 180; lon += 30) vline(mx(lon), y0, y0 + h, [200, 220, 228], 1);
  for (let lat = 60; lat >= -60; lat -= 30) hline(x0, x0 + w, my(lat), [200, 220, 228], 1);
  const cont = (pts: number[][], c: number[]) =>
    poly(pts.map(([lo, la]) => [mx(lo), my(la)]), c);
  cont([[-168, 66], [-140, 70], [-125, 72], [-110, 68], [-95, 69], [-85, 66], [-75, 62], [-65, 60], [-55, 52], [-60, 46], [-70, 42], [-75, 35], [-80, 26], [-85, 21], [-90, 14], [-95, 16], [-105, 20], [-115, 28], [-125, 40], [-125, 48], [-135, 58], [-155, 58], [-165, 60]], LAND);
  cont([[-55, 60], [-40, 64], [-30, 68], [-25, 70], [-40, 76], [-58, 76], [-60, 70]], LAND);
  cont([[-80, 9], [-75, 11], [-62, 10], [-52, 5], [-50, 0], [-40, -5], [-35, -8], [-40, -20], [-48, -28], [-55, -35], [-65, -40], [-70, -50], [-73, -53], [-70, -30], [-70, -18], [-77, -12], [-80, -5], [-81, 0], [-80, 6]], LAND);
  cont([[-10, 36], [-9, 43], [-2, 48], [0, 50], [5, 53], [8, 57], [10, 59], [18, 56], [21, 55], [24, 58], [28, 60], [30, 62], [25, 65], [20, 70], [15, 70], [10, 64], [5, 60], [0, 55], [-5, 50], [-10, 45]], LAND);
  cont([[-17, 15], [-15, 25], [-10, 30], [-5, 35], [0, 36], [10, 37], [20, 32], [30, 31], [32, 28], [35, 28], [38, 22], [40, 15], [43, 11], [48, 11], [51, 10], [44, 0], [40, -10], [35, -18], [32, -26], [28, -33], [20, -35], [15, -30], [12, -18], [12, -5], [9, 4], [0, 5], [-8, 5], [-13, 8], [-17, 12]], LAND);
  cont([[30, 62], [40, 68], [55, 68], [70, 72], [90, 75], [110, 76], [130, 72], [160, 70], [178, 66], [170, 60], [162, 58], [158, 52], [142, 50], [140, 42], [130, 42], [127, 38], [122, 32], [120, 25], [110, 20], [105, 10], [100, 8], [95, 15], [90, 22], [80, 15], [75, 8], [72, 20], [65, 25], [60, 25], [55, 26], [50, 28], [48, 30], [43, 35], [38, 38], [35, 36], [30, 36], [28, 40], [30, 45], [30, 50]], LAND);
  cont([[113, -22], [114, -30], [115, -35], [120, -34], [129, -32], [135, -35], [140, -38], [145, -38], [150, -37], [153, -32], [150, -25], [146, -19], [142, -15], [142, -11], [136, -12], [132, -11], [126, -14], [122, -17], [118, -20]], LAND);
  cont([[95, 5], [100, 0], [105, -5], [110, -7], [115, -8], [120, -10], [125, -8], [130, -3], [135, -2], [140, -5], [145, -8]], LAND);
  cont([[130, 31], [132, 33], [135, 34], [138, 35], [140, 37], [141, 39], [141, 42], [143, 44], [145, 44], [142, 42], [140, 39], [137, 37], [134, 34], [131, 32]], LAND);
  cont([[-5, 50], [-3, 53], [-5, 56], [-3, 58], [-1, 57], [0, 53], [1, 51], [-2, 50]], LAND);
  // pins: red = heroes, navy = mids, grey = also-today, gold ring = still to come
  const pin = (lon: number, lat: number, c: number[]) => {
    disc(mx(lon), my(lat), 4, WHITE);
    disc(mx(lon), my(lat), 3, c);
  };
  pin(121, 25, RED); pin(67, 34.5, RED); pin(145, -37.8, RED);
  pin(96, 20, NAVY); pin(-118, 34, NAVY); pin(24, 35, NAVY);
  pin(19.8, 41.3, NAVY); pin(-0.1, 51.5, NAVY); pin(44.8, 41.7, NAVY);
  pin(-3.7, 40.4, NAVY); pin(6.1, 46.2, NAVY); pin(-56.2, -34.9, NAVY);
  pin(46.7, 24.6, GREY_D); pin(34.5, 31.5, GREY_D); pin(51.5, 25.4, GREY_D);
  pin(158, 53, GREY_D); pin(-18, 27.7, GREY_D);
  // Anchorage — still to come (hollow gold ring)
  ring(mx(-150), my(61.2), 5, GOLD);
  ring(mx(-150), my(61.2), 4, GOLD);
  disc(mx(-150), my(61.2), 1, GOLD);
  // labels for the heroes only
  drawText(G, "TAIPEI", mx(121) - 46, my(25) - 12, 8.5, INK, { weight: 1.4 });
  drawText(G, "KUNAR", mx(67) - 34, my(34.5) - 12, 8.5, INK, { weight: 1.4 });
  drawText(G, "MELBOURNE", mx(145) - 62, my(-37.8) + 6, 8.5, INK, { weight: 1.4 });
  drawText(G, "LOS ANGELES", mx(-118) - 30, my(34) + 6, 8.5, INK, { weight: 1.4 });
}

function bottomRow() {
  // Right column: world map (top) + STILL TO COME box (below)
  const y0 = 666;
  drawText(G, "THE WORLD — WHERE IT HAPPENED", 672, y0, 13, INK, { weight: 1.45 });
  rule(672, 1000, y0 + 16, 2);
  worldMap(672, 688, 328, 132);
  drawText(G, "● HERO  ● MID  ● ALSO  ○ STILL TO COME", 672, 824, 9, GREY_D, { weight: 1.2 });
  // STILL TO COME box
  const bx = 672, bw = 328, by = 830, bh = 114;
  rect(bx, by, bw, bh, LIGHT2);
  rect(bx, by, bw, 1, GREY); rect(bx, by + bh - 1, bw, 1, GREY);
  rect(bx, by, 1, bh, GREY); rect(bx + bw - 1, by, 1, bh, GREY);
  drawText(G, "STILL TO COME — NOT YET DECIDED", bx + 10, by + 6, 11, RED, { weight: 1.45 });
  const items = [
    "TRUMP–PUTIN SUMMIT, SUNDAY, ANCHORAGE — 11:30 a.m. local; aim: a Ukraine ceasefire.",
    "SPAIN VOTES SUNDAY — snap election; People's Party ahead in final polls.",
    "DAVIS CUP FINAL, SUNDAY — Spain vs Italy.",
    "F1 QATAR GP — race Sunday at Lusail.",
    "GUKESH–SINDAROV GAME 5, SUNDAY — 2–2.",
  ];
  let yy = by + 22;
  for (const it of items) {
    const lines = wrapText(it, 9.5, bw - 36, { weight: 1.1 });
    drawText(G, "○", bx + 10, yy, 9.5, RED, { weight: 1.4 });
    drawPara(G, it, bx + 24, yy, 9.5, bw - 34, INK, { lh: 11.5, maxLines: 2 });
    yy += lines.length * 11.5 + 2;
  }
}

// ---------- footer ----------
function footer() {
  const y0 = 952;
  rule(24, 1000, y0, 2);
  const dc = "DATE CHECK — SATURDAY 28 NOVEMBER 2026. Every story above happened or was first reported on this day (UTC), except where the day is labelled (Myanmar school strike Thu 26 Nov; Gaza MSF late Fri; Black Friday Fri; Wall Street Fri close; Canary boat found Fri). Excluded as wrong-day: Germany budget, Kenya verdict, Peru crash, Niger attack, Canada Bill 21, Uganda Ebola trial.";
  let y = drawPara(G, dc, 24, y0 + 6, 9.5, 976, INK, { lh: 12, maxLines: 3 });
  drawText(G, "HOW SURE —", 24, y + 2, 9.5, RED, { weight: 1.4 });
  const hs = "REPORTED = confirmed by AP/Reuters or official statement · CLAIM = a party's claim, not independently verified · OFFICIAL = government announcement.";
  drawText(G, hs, 24 + textW("HOW SURE — ", 9.5, { weight: 1.4 }), y + 2, 9.5, GREY_D, { weight: 1.1 });
  drawText(G, "SOURCES: AP · REUTERS · AFP · USGS · CEC · ABC · GUARDIAN · ADOBE · CHESS.COM · ATP · F1 · XINHUA", 24, y + 15, 9, GREY_D, { weight: 1.2 });
}

// ---------- main ----------
function main() {
  fill(PAPER);
  masthead();
  heroes();
  numbersStrip();
  timeline();
  mids();
  alsoToday();
  bottomRow();
  footer();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/entry.png`, encodePNG());
}

main();
