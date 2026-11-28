// news-image-20261128 v1 — draws one 1024x1024 image summing Saturday 28 November 2026.
// Node 22, stdlib only. No network, no clock, no randomness. Deterministic output.
// Facts come only from research/brief.md. All text is upper-case, drawn with a
// thick 5x7 bitmap font (drawn 2-3 px wide per pixel at body sizes) for legibility.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---------- palette ----------
const PAPER = [247, 243, 234];
const INK = [17, 17, 17];
const RED = [178, 34, 34];
const NAVY = [20, 33, 61];
const GOLD = [201, 162, 39];
const GREY = [110, 110, 105];
const LIGHT = [232, 226, 212];
const SKY = [168, 205, 225];
const SEA = [190, 214, 222];
const LAND = [226, 205, 160];
const GREEN = [74, 124, 72];
const WHITE = [255, 255, 255];
const DARK = [30, 30, 30];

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
function hline(x0: number, x1: number, y: number, c: number[]) {
  for (let x = x0; x <= x1; x++) px(x, y, c);
}
function vline(x: number, y0: number, y1: number, c: number[]) {
  for (let y = y0; y <= y1; y++) px(x, y, c);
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
function circle(cx: number, cy: number, r: number, c: number[]) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r) px(cx + x, cy + y, c);
}
function disc(cx: number, cy: number, r: number, c: number[]) { circle(cx, cy, r, c); }
function ring(cx: number, cy: number, r: number, c: number[]) {
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    px(Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t)), c);
  }
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[]) {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
  if (d === 0) return;
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const a = ((x1 - x) * (y2 - y) - (y1 - y) * (x2 - x)) / d;
      const b = ((x2 - x) * (y0 - y) - (y2 - y) * (x0 - x)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) px(x, y, c);
    }
}
// filled polygon (convex or concave, scanline)
function poly(pts: number[][], c: number[]) {
  const minY = Math.min(...pts.map((p) => p[1]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        xs.push(Math.round(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = xs[k]; x <= xs[k + 1]; x++) px(x, y, c);
  }
}

// ---------- thick 5x7 bitmap font (all caps) ----------
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "<": ["00001", "00010", "00100", "01000", "00100", "00010", "00001"],
  ">": ["10000", "01000", "00100", "00010", "00100", "01000", "10000"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
};
function charW(scale: number) { return 6 * scale; }
function textW(s: string, scale: number) {
  return s.length * 6 * scale - scale;
}
function drawChar(ch: string, x: number, y: number, scale: number, c: number[]) {
  const g = FONT[ch] || FONT["?"];
  for (let r = 0; r < 7; r++)
    for (let col = 0; col < 5; col++)
      if (g[r][col] === "1") rect(x + col * scale, y + r * scale, scale, scale, c);
}
function drawText(s: string, x: number, y: number, scale: number, c: number[]) {
  const up = s.toUpperCase();
  for (let i = 0; i < up.length; i++) drawChar(up[i], x + i * 6 * scale, y, scale, c);
  return textW(up, scale);
}
function drawTextC(s: string, cx: number, y: number, scale: number, c: number[]) {
  drawText(s, cx - Math.floor(textW(s, scale) / 2), y, scale, c);
}
// wrap text to lines of at most maxChars characters (word-aware)
function wrap(s: string, maxChars: number): string[] {
  const words = s.toUpperCase().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}
function drawPara(s: string, x: number, y: number, scale: number, maxChars: number, c: number[], maxLines = 99) {
  const lines = wrap(s, maxChars).slice(0, maxLines);
  lines.forEach((ln, i) => drawText(ln, x, y + i * (7 * scale + 2), scale, c));
  return lines.length;
}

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
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- small drawn scenes (shared) ----------
function skyBox(x: number, y: number, w: number, h: number) {
  rect(x, y, w, h, SKY);
  disc(x + w - 26, y + 16, 9, [255, 214, 90]);
}
function ground(x: number, y: number, w: number, h: number, c: number[]) {
  rect(x, y, w, h, c);
}
function jet(x: number, y: number, s: number, c: number[]) {
  // side-view jet: fuselage triangle + wing + tail
  tri(x, y, x + 26 * s, y + 4 * s, x, y + 8 * s, c);
  tri(x + 8 * s, y + 4 * s, x + 16 * s, y + 14 * s, x + 12 * s, y + 4 * s, c);
  tri(x + 2 * s, y + 4 * s, x + 6 * s, y - 6 * s, x + 8 * s, y + 4 * s, c);
  line(x - 14 * s, y + 4 * s, x - 2 * s, y + 4 * s, [200, 200, 200]);
}
function ballotBox(x: number, y: number, s: number) {
  rect(x, y, 34 * s, 26 * s, [240, 240, 235]);
  rect(x, y, 34 * s, 5 * s, RED);
  rect(x + 12 * s, y - 6 * s, 10 * s, 6 * s, WHITE);
  line(x + 12 * s, y - 6 * s, x + 22 * s, y - 6 * s, INK);
  drawText("VOTE", x + 4 * s, y + 9 * s, 1, INK);
}
function flagUS(x: number, y: number, w: number, h: number) {
  for (let i = 0; i < 7; i++) rect(x, y + Math.floor((i * h) / 7), w, Math.ceil(h / 7), i % 2 ? WHITE : RED);
  rect(x, y, Math.floor(w * 0.45), Math.floor(h * 0.55), NAVY);
  for (let r = 0; r < 3; r++)
    for (let c2 = 0; c2 < 4; c2++)
      disc(x + 4 + c2 * 6, y + 4 + r * 5, 1, WHITE);
}
function flagRU(x: number, y: number, w: number, h: number) {
  rect(x, y, w, Math.ceil(h / 3), WHITE);
  rect(x, y + Math.ceil(h / 3), w, Math.ceil(h / 3), [0, 60, 160]);
  rect(x, y + (2 * Math.ceil(h / 3)), w, h - 2 * Math.ceil(h / 3), RED);
}
function building(x: number, y: number, w: number, h: number, c: number[]) {
  rect(x, y, w, h, c);
  tri(x - 4, y, x + w / 2, y - 12, x + w + 4, y, [120, 60, 50]);
  for (let i = 0; i < 3; i++) rect(x + 6 + i * (w / 3), y + 10, 10, 12, [255, 240, 170]);
  rect(x + w / 2 - 6, y + h - 16, 12, 16, DARK);
}
function barChart(x: number, y: number, w: number, h: number, vals: number[], c: number[]) {
  const bw = Math.floor(w / vals.length);
  const mx = Math.max(...vals);
  vals.forEach((v, i) => {
    const bh = Math.max(2, Math.floor((v / mx) * h));
    rect(x + i * bw + 2, y + h - bh, bw - 4, bh, c);
  });
  hline(x, x + w, y + h, INK);
}
function candle(x: number, y: number, w: number, h: number) {
  // small candlestick chart, rising
  const pts = [0.3, 0.45, 0.4, 0.6, 0.55, 0.75, 0.7, 0.9];
  pts.forEach((v, i) => {
    const cx = x + 6 + i * Math.floor((w - 12) / pts.length);
    const top = y + h - Math.floor(v * h);
    const body = 6 + ((i * 3) % 8);
    vline(cx, top - 4, top + body + 4, INK);
    rect(cx - 3, top, 6, body, i % 2 ? GREEN : RED);
  });
  hline(x, x + w, y + h, INK);
}
function seatArc(x: number, y: number, r: number, seats: number[], c1: number[], c2: number[]) {
  // parliament-style arc of dots
  let idx = 0;
  for (let row = 0; row < 3; row++) {
    const rr = r - row * 9;
    const n = seats[row];
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.15 + (0.7 * i) / Math.max(1, n - 1));
      const cx = Math.round(x + rr * Math.cos(a));
      const cy = Math.round(y - rr * Math.sin(a));
      disc(cx, cy, 3, idx < seats[0] ? c1 : c2);
      idx++;
    }
  }
}
function drone(x: number, y: number, s: number) {
  rect(x - 6 * s, y - 2 * s, 12 * s, 4 * s, DARK);
  hline(x - 10 * s, x + 10 * s, y - 4 * s, INK);
  hline(x - 10 * s, x + 10 * s, y + 4 * s, INK);
  disc(x - 8 * s, y - 4 * s, 2 * s, GREY);
  disc(x + 8 * s, y - 4 * s, 2 * s, GREY);
  disc(x, y, 2 * s, RED);
}
function carF1(x: number, y: number, s: number) {
  rect(x, y, 34 * s, 8 * s, [200, 30, 40]);
  tri(x + 8 * s, y - 6 * s, x + 20 * s, y - 6 * s, x + 20 * s, y, DARK);
  disc(x + 8 * s, y + 8 * s, 4 * s, DARK);
  disc(x + 26 * s, y + 8 * s, 4 * s, DARK);
  rect(x + 34 * s, y - 2 * s, 6 * s, 3 * s, DARK);
}
function labelChip(x: number, y: number, label: string, c: number[]) {
  const w = textW(label, 1) + 8;
  rect(x, y, w, 11, c);
  drawText(label, x + 4, y + 2, 1, WHITE);
  return w;
}
function cardFrame(x: number, y: number, w: number, h: number) {
  rect(x, y, w, h, WHITE);
  rect(x, y, w, 2, INK);
  for (let i = 0; i < w; i += 2) { px(x + i, y + h - 1, GREY); }
  vline(x, y, y + h - 1, GREY);
  vline(x + w - 1, y, y + h - 1, GREY);
}

// ---------- masthead / headline / timeline ----------
function masthead() {
  rect(0, 0, W, 64, NAVY);
  drawTextC("THE SATURDAY GLOBE", W / 2, 8, 4, WHITE);
  drawTextC("SATURDAY 28 NOVEMBER 2026  -  28 STORIES  -  ONE DAY, ONE PAGE", W / 2, 42, 1, [200, 210, 225]);
  rect(0, 64, W, 3, GOLD);
}
function headlineBlock() {
  drawTextC("TAIWAN VOTES AS CHINA CIRCLES", W / 2, 74, 4, INK);
  drawTextC("SUMMIT EVE: TRUMP WARNS RUSSIA OF 'VERY SEVERE CONSEQUENCES'", W / 2, 112, 2, RED);
  // region pills
  const pills = ["ASIA 9", "EUROPE 7", "AMERICAS 5", "AFRICA 4", "SPORT 3"];
  let px0 = 14;
  const pw = [74, 92, 104, 92, 80];
  pills.forEach((p, i) => {
    rect(px0, 140, pw[i], 20, i === 0 ? RED : NAVY);
    drawTextC(p, px0 + pw[i] / 2, 145, 1, WHITE);
    px0 += pw[i] + 8;
  });
  drawText("ALL STORIES HAPPENED OR WERE FIRST REPORTED TODAY, UTC", 500, 145, 1, GREY);
}
function timeline() {
  const y = 168;
  rect(14, y, 996, 2, INK);
  const items: [string, string][] = [
    ["MORNING", "BLAST BESIDE SCHOOL IN ASADABAD, KUNAR"],
    ["08:00 UTC", "TAIWAN POLLS CLOSE AFTER VOTING IN 22 AREAS"],
    ["~15:48 UTC", "ADOBE: RECORD $13.1BN BLACK FRIDAY SALES"],
    ["EVENING", "VICTORIA: LIBERALS WIN, CARROLL CONCEDES"],
    ["18:00 UTC", "F1 QATAR QUALIFYING: RUSSELL ON POLE"],
    ["SATURDAY", "SAUDI DEFENCES STOP HOUTHI MISSILE AT RIYADH"],
  ];
  items.forEach(([t, s], i) => {
    const x = 14 + i * 166;
    disc(x + 4, y + 1, 4, RED);
    drawText(t, x, y + 10, 1, RED);
    drawPara(s, x, y + 22, 1, 26, INK, 2);
  });
}

// ---------- heroes ----------
function heroTaiwan(x: number, y: number, w: number, h: number) {
  cardFrame(x, y, w, h);
  skyBox(x + 2, y + 2, w - 4, 96);
  // island of Taiwan (green, vertical)
  poly([[x + 150, y + 14], [x + 168, y + 22], [x + 172, y + 46], [x + 164, y + 78], [x + 152, y + 92], [x + 142, y + 60], [x + 144, y + 30]], GREEN);
  disc(x + 158, y + 52, 4, GOLD);
  jet(x + 30, y + 24, 1, [60, 60, 60]);
  jet(x + 220, y + 48, 1, [60, 60, 60]);
  jet(x + 240, y + 18, 1, [90, 90, 90]);
  ground(x + 2, y + 98, w - 4, 8, [120, 150, 90]);
  ballotBox(x + 20, y + 66, 1);
  labelChip(x + 8, y + 112, "REPORTED", RED);
  drawText("AP - REUTERS", x + 96, y + 114, 1, GREY);
  drawPara("TAIWAN VOTES UNDER CHINESE PRESSURE", x + 8, y + 128, 2, 24, INK, 2);
  drawPara("22 AREAS VOTE; 33 WARPLANES, 8 WARSHIPS. POLLS CLOSED 08:00 UTC.", x + 8, y + 164, 1, 27, DARK, 3);
}
function heroKunar(x: number, y: number, w: number, h: number) {
  cardFrame(x, y, w, h);
  skyBox(x + 2, y + 2, w - 4, 96);
  // smoke plume
  disc(x + 210, y + 30, 16, [150, 150, 150]);
  disc(x + 228, y + 42, 12, [170, 170, 170]);
  disc(x + 196, y + 44, 10, [130, 130, 130]);
  building(x + 60, y + 40, 130, 58, [200, 170, 120]);
  // red cross flag on a pole
  vline(x + 230, y + 30, y + 96, INK);
  rect(x + 230, y + 30, 34, 20, WHITE);
  rect(x + 243, y + 33, 6, 14, RED);
  rect(x + 238, y + 38, 16, 5, RED);
  ground(x + 2, y + 98, w - 4, 8, [150, 130, 100]);
  labelChip(x + 8, y + 112, "REPORTED", RED);
  drawText("AP - REUTERS", x + 96, y + 114, 1, GREY);
  drawPara("BLAST BESIDE SCHOOL KILLS 7 CHILDREN", x + 8, y + 128, 2, 24, INK, 2);
  drawPara("DEPOT BLAST IN ASADABAD, KUNAR; UP TO 99 HURT. OFFICIALS BLAME NEGLIGENCE.", x + 8, y + 164, 1, 27, DARK, 3);
}
function heroSummit(x: number, y: number, w: number, h: number) {
  cardFrame(x, y, w, h);
  skyBox(x + 2, y + 2, w - 4, 96);
  // Anchorage mountains
  poly([[x + 2, y + 98], [x + 70, y + 30], [x + 130, y + 98]], [90, 110, 140]);
  poly([[x + 100, y + 98], [x + 180, y + 22], [x + 260, y + 98]], [70, 90, 120]);
  disc(x + 70, y + 30, 6, WHITE);
  disc(x + 180, y + 22, 6, WHITE);
  // summit table with two flags
  rect(x + 90, y + 62, 140, 8, [120, 80, 50]);
  rect(x + 96, y + 70, 6, 28, DARK);
  rect(x + 218, y + 70, 6, 28, DARK);
  flagUS(x + 96, y + 28, 52, 30);
  flagRU(x + 172, y + 28, 52, 30);
  ground(x + 2, y + 98, w - 4, 8, [120, 150, 90]);
  labelChip(x + 8, y + 112, "REPORTED", RED);
  drawText("CFR - REUTERS", x + 96, y + 114, 1, GREY);
  drawPara("SUMMIT EVE: 'VERY SEVERE CONSEQUENCES'", x + 8, y + 128, 2, 24, INK, 2);
  drawPara("TRUMP, PUTIN MEET IN ANCHORAGE SUNDAY 11:30. CEASEFIRE IS THE GOAL.", x + 8, y + 164, 1, 27, DARK, 3);
}

// ---------- mid cards ----------
interface Mid { scene: (x: number, y: number, w: number) => void; label: string; lc: number[]; head: string; body: string; src: string; }
function midCard(x: number, y: number, w: number, h: number, m: Mid) {
  cardFrame(x, y, w, h);
  rect(x + 2, y + 2, w - 4, 52, LIGHT);
  m.scene(x + 2, y + 2, w - 4);
  labelChip(x + 6, y + 58, m.label, m.lc);
  drawText(m.src, x + 6 + textW(m.label, 1) + 14, y + 60, 1, GREY);
  drawPara(m.head, x + 6, y + 74, 2, 15, INK, 3);
  drawPara(m.body, x + 6, y + 122, 1, 30, DARK, 2);
}
const MIDS: Mid[] = [
  {
    scene: (x, y) => { building(x + 55, y + 14, 80, 36, [190, 160, 110]); seatArc(x + 95, y + 50, 34, [7, 6, 5], RED, NAVY); },
    label: "REPORTED", lc: RED, head: "VICTORIA: LIBERALS END 12 YEARS OF LABOR",
    body: "WILSON FIRST ELECTED FEMALE PREMIER. CARROLL CONCEDED.", src: "AP",
  },
  {
    scene: (x, y) => { barChart(x + 20, y + 8, 120, 36, [3, 5, 4, 7, 9], GREEN); drawText("$13.1BN", x + 130, y + 6, 1, GREEN); },
    label: "REPORTED", lc: RED, head: "BLACK FRIDAY ONLINE SALES HIT RECORD $13.1BN",
    body: "UP 11.1% ON LAST YEAR. PEAK $14M A MINUTE.", src: "ADOBE",
  },
  {
    scene: (x, y) => { drone(x + 40, y + 22, 1); drone(x + 100, y + 14, 1); drone(x + 150, y + 30, 1); drawText("1,246?", x + 120, y + 38, 1, RED); },
    label: "CLAIM", lc: [200, 120, 0], head: "RUSSIA CLAIMS RECORD 1,246 DRONES DOWNED",
    body: "KYIV: 162 LAUNCHED, 141 DOWNED. CEASEFIRE PROPOSED.", src: "REUTERS",
  },
  {
    scene: (x, y) => { line(x + 20, y + 44, x + 90, y + 10, RED); disc(x + 90, y + 10, 7, [255, 200, 60]); disc(x + 90, y + 10, 3, RED); building(x + 120, y + 22, 50, 28, [180, 180, 180]); },
    label: "REPORTED", lc: RED, head: "HOUTHI MISSILE AT RIYADH INTERCEPTED",
    body: "THIRD WEAPON TYPE IN 72 HOURS. PAKISTAN, TURKIYE BACK SAUDI.", src: "AP - REUTERS",
  },
  {
    scene: (x, y) => { building(x + 60, y + 16, 70, 34, WHITE); rect(x + 88, y + 22, 14, 14, RED); rect(x + 93, y + 25, 4, 8, WHITE); rect(x + 90, y + 28, 10, 3, WHITE); },
    label: "REPORTED", lc: RED, head: "GAZA: ISRAELI STRIKE KILLED TWO MSF STAFF",
    body: "ARMY CONFIRMED THE STRIKE. 17 MSF DEAD IN GAZA.", src: "MSF - AP",
  },
  {
    scene: (x, y) => { building(x + 40, y + 12, 110, 38, [170, 170, 190]); barChart(x + 150, y + 14, 36, 30, [4, 6, 8], NAVY); drawText("556BN", x + 140, y + 4, 1, NAVY); },
    label: "OFFICIAL", lc: NAVY, head: "GERMANY PASSES RECORD 556BN EURO BUDGET",
    body: "317-260 FOR 2027. 12BN AID FOR UKRAINE.", src: "REUTERS",
  },
  {
    scene: (x, y) => { carF1(x + 60, y + 22, 1); for (let i = 0; i < 8; i++) rect(x + 140 + (i % 4) * 8, y + 8 + Math.floor(i / 4) * 8, 8, 8, i % 2 ? INK : WHITE); },
    label: "REPORTED", lc: RED, head: "F1 QATAR: RUSSELL ON POLE, 1:21.695",
    body: "MERCEDES FRONT-ROW LOCKOUT. NORRIS 3RD, PIASTRI 4TH.", src: "F1 - THE RACE",
  },
  {
    scene: (x, y) => { rect(x + 20, y + 34, 150, 12, [40, 90, 140]); tri(x + 60, y + 34, x + 90, y + 14, x + 120, y + 34, [120, 120, 120]); line(x + 90, y + 14, x + 90, y + 2, INK); },
    label: "REPORTED", lc: RED, head: "ZELENSKYY: LIBYA STRIKE NOT COORDINATED",
    body: "KYIV ACTED ALONE ON MERKURY SINKING. CONVOY TURNED BACK.", src: "REUTERS",
  },
  {
    scene: (x, y) => { for (let i = 0; i < 5; i++) { rect(x + 40 + i * 22, y + 30, 14, 18, [120, 90, 60]); tri(x + 38 + i * 22, y + 30, x + 47 + i * 22, y + 18, x + 56 + i * 22, y + 30, [90, 60, 40]); } },
    label: "REPORTED", lc: RED, head: "KENYA: CULT LEADER GUILTY OF 123 DEATHS",
    body: "MACKENZIE TOLD FOLLOWERS TO FAST TO DEATH.", src: "AP - REUTERS",
  },
  {
    scene: (x, y) => { tri(x + 70, y + 10, x + 130, y + 10, x + 100, y + 26, [80, 80, 80]); rect(x + 60, y + 26, 80, 12, [100, 100, 100]); disc(x + 75, y + 40, 4, DARK); disc(x + 125, y + 40, 4, DARK); },
    label: "REPORTED", lc: RED, head: "PERU: HELICOPTER CRASH KILLS 8",
    body: "RESCUE MISSION IN VRAEM VALLEY. ONE SURVIVOR.", src: "AP - REUTERS",
  },
];

// ---------- numbers band ----------
function numbersBand() {
  const y = 750;
  rect(14, y, 996, 62, NAVY);
  drawText("THE DAY IN NUMBERS", 24, y + 6, 2, GOLD);
  const stats: [string, string][] = [
    ["7", "STUDENTS KILLED, ~99 HURT, KUNAR BLAST"],
    ["$13.1BN", "RECORD BLACK FRIDAY ONLINE SALES, +11.1%"],
    ["556BN", "EUROS: GERMANY RECORD 2027 BUDGET, 317-260"],
    ["1,246", "DRONES CLAIMED DOWNED BY RUSSIA (UNVERIFIED)"],
    ["1:21.695", "RUSSELL POLE LAP, QATAR GP, LUSAIL"],
  ];
  let x = 24;
  stats.forEach(([n, s]) => {
    drawText(n, x, y + 26, 2, WHITE);
    drawPara(s, x, y + 42, 1, 30, [200, 210, 225], 2);
    x += 200;
  });
}

// ---------- world map + also on ----------
function worldMap() {
  const x = 14, y = 818, w = 480, h = 132;
  rect(x, y, w, h, SEA);
  rect(x, y, w, 16, NAVY);
  drawText("WHERE IT HAPPENED - WORLD MAP", x + 6, y + 4, 1, WHITE);
  // rough continents (drawn y-compressed x0.85 so two legend lines fit below)
  poly([[x + 30, y + 34], [x + 90, y + 22], [x + 150, y + 29], [x + 140, y + 53], [x + 90, y + 61], [x + 40, y + 53]], LAND); // N America
  poly([[x + 105, y + 68], [x + 135, y + 66], [x + 145, y + 85], [x + 125, y + 104], [x + 110, y + 88]], LAND); // S America
  poly([[x + 225, y + 44], [x + 265, y + 37], [x + 290, y + 49], [x + 280, y + 78], [x + 245, y + 85], [x + 228, y + 65]], LAND); // Africa
  poly([[x + 230, y + 26], [x + 260, y + 20], [x + 275, y + 31], [x + 250, y + 36], [x + 232, y + 34]], LAND); // Europe
  poly([[x + 285, y + 24], [x + 380, y + 19], [x + 430, y + 29], [x + 420, y + 56], [x + 350, y + 61], [x + 295, y + 49]], LAND); // Asia
  poly([[x + 400, y + 82], [x + 440, y + 78], [x + 450, y + 92], [x + 415, y + 95]], LAND); // Australia
  // pins numbered to match the legend: 1 TAIWAN (E Asia), 2 KUNAR (Afghanistan),
  // 3 RIYADH, 4 GAZA, 5 MELBOURNE, 6 BERLIN, 7 LUSAIL (Qatar, NE of Riyadh),
  // 8 MOMBASA, 9 VRAEM (Peru), 10 ANCHORAGE (Alaska), 11 MADRID, 12 BENGHAZI.
  const pins: [number, number, string][] = [
    [395, 44, "1"], [338, 37, "2"], [310, 49, "3"], [292, 37, "4"], [425, 85, "5"],
    [258, 27, "6"], [323, 42, "7"], [272, 75, "8"], [128, 82, "9"], [52, 39, "10"],
    [238, 32, "11"], [282, 54, "12"],
  ];
  pins.forEach(([px2, py2, n]) => {
    disc(x + px2, y + py2, 7, RED);
    drawText(n, x + px2 - (n.length > 1 ? 6 : 3), y + py2 - 3, 1, WHITE);
  });
  drawText("1 TAIWAN  2 KUNAR  3 RIYADH  4 GAZA  5 MELBOURNE  6 BERLIN", x + 6, y + 110, 1, INK);
  drawText("7 LUSAIL  8 MOMBASA  9 VRAEM  10 ANCHORAGE  11 MADRID  12 BENGHAZI", x + 6, y + 122, 1, INK);
}
function alsoOn() {
  const x = 506, y = 818, w = 504, h = 132;
  rect(x, y, w, h, WHITE);
  rect(x, y, w, 16, RED);
  drawText("ALSO ON - SATURDAY 28 NOVEMBER 2026", x + 6, y + 4, 1, WHITE);
  const items = [
    "1. SPAIN VOTES SUNDAY; PP AHEAD IN POLLS",
    "2. SOMALI PIRATES HIJACK UAE SHIP",
    "3. CANARY ISLANDS: 14 DEAD ON BOAT",
    "4. NIGER: 13 SOLDIERS KILLED, DAESH CLAIM",
    "5. CANADA UPHOLDS QUEBEC SYMBOLS BAN",
    "6. US AIR FORCE CLOUD BREACH REPORTED",
    "7. INDIA BEAT CHINA 3-1, HOCKEY TITLE",
    "8. USWNT 8-0 EL SALVADOR, WORLD CUP PLACE",
    "9. CRICKET: NZ 356; INDIA 116/6",
    "10. UGANDA STARTS MRNA EBOLA TRIAL",
    "11. SOUTH SUDAN: LAST DAY OF REGISTRATION",
    "12. FRANCE OUTLOOK CUT; BRAZIL MINISTER",
    "13. TWO AMERICAN JETS CLIPPED WINGTIPS",
    "14. WALL ST (FRI): S+P 7,297.49, +1.60%",
    "15. WALL ST BEST WEEK IN OVER A YEAR",
  ];
  // two columns: 8 left, 7 right
  items.forEach((it, i) => {
    const col = i < 8 ? 0 : 1;
    const row = i < 8 ? i : i - 8;
    drawText(it, x + 6 + col * 252, y + 22 + row * 14, 1, INK);
  });
}

// ---------- footer ----------
function footer() {
  const y = 956;
  rect(14, y, 996, 2, INK);
  drawTextC("DATE CHECK: SATURDAY 28 NOVEMBER 2026", W / 2, y + 8, 2, INK);
  drawTextC("EVERY STORY HAPPENED OR WAS FIRST REPORTED ON THIS DAY (UTC).", W / 2, y + 26, 1, GREY);
  drawTextC("STORIES FROM 22, 26 AND 27 NOV WERE CHECKED AND EXCLUDED.", W / 2, y + 38, 1, GREY);
  drawTextC("HOW SURE: REPORTED = AP/REUTERS OR OFFICIAL  -  CLAIM = NOT INDEPENDENTLY VERIFIED  -  OFFICIAL = GOVERNMENT ANNOUNCEMENT", W / 2, y + 52, 1, DARK);
  drawTextC("SOURCES: AP, REUTERS, BBC, CFR, ADOBE ANALYTICS, F1 / THE RACE", W / 2, y + 64, 1, GREY);
}

// ---------- main ----------
function main() {
  fill(PAPER);
  masthead();
  headlineBlock();
  timeline();
  heroTaiwan(14, 212, 322, 216);
  heroKunar(346, 212, 322, 216);
  heroSummit(678, 212, 322, 216);
  MIDS.forEach((m, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    midCard(14 + col * 202, 434 + row * 158, 196, 152, m);
  });
  numbersBand();
  worldMap();
  alsoOn();
  footer();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outDir + "/entry.png", encodePNG());
}
main();
