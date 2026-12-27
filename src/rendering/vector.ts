// Small vector drawing kit. Everything in the world is drawn from these paths
// and gradients, in world units (16 to a tile), at the screen's own resolution.

export type Brush = CanvasRenderingContext2D;
export type Point = { x: number; y: number };

/** World units per tile. */
export const T = 16;
export const TAU = Math.PI * 2;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (k: number) => {
  const x = clamp(k);
  return x * x * (3 - 2 * x);
};

/** Repeatable noise in 0–1, so authored scenery never shimmers. */
export function hash(a: number, b = 0) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** The whole game's paint box. Yellow is kept for things you can stand on or climb. */
export const hue = {
  ink: "#1c1826",
  sky: "#fdfeff",
  haze: "#dcebf6",
  // Rooms are always night.
  cobalt: "#1a3cc8",
  cobaltDark: "#12289a",
  cobaltDeep: "#0c1a66",
  // Trunks and walls.
  slate: "#7189aa",
  slateLight: "#9ab0ca",
  slateDark: "#546a8c",
  ochre: "#a58f45",
  ochreDark: "#7d6a34",
  // Walkable.
  sun: "#ffd324",
  sunLight: "#fff09a",
  sunDark: "#e0a01c",
  amber: "#ffbf36",
  // Leaves.
  blue: "#2f8ade",
  blueLight: "#74c6f4",
  green: "#3b9a63",
  greenDark: "#27694f",
  lime: "#a9d13c",
  // Birds, banners and robes.
  pink: "#ec6ea8",
  pinkDark: "#b9447f",
  purple: "#9a4db4",
  coral: "#f0714f",
  coralDark: "#b93a58",
  red: "#da3c2c",
  redDark: "#982231",
  // Regalia and scrap: the only metal a magnet likes.
  brass: "#d9a62e",
  brassLight: "#fde684",
  brassDark: "#8b611c",
  cream: "#faeed2",
  creamDark: "#d9c39c",
  peri: "#8ea3e2",
  periDark: "#5f73bb",
  teal: "#55cad4",
  tealDark: "#2f8fa0",
};

export const cloth = [hue.red, hue.amber, hue.peri, hue.cream, hue.green, hue.pink];

/** Fills the current path, or a list of points, as a polygon. */
export function poly(c: Brush, fill: string | CanvasGradient, points: number[]) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

/** A soft closed blob through the points. */
export function blob(c: Brush, points: number[]) {
  const n = points.length / 2;
  const at = (i: number) => [points[((i + n) % n) * 2], points[((i + n) % n) * 2 + 1]];
  c.beginPath();
  const [ax, ay] = at(0),
    [zx, zy] = at(-1);
  c.moveTo((ax + zx) / 2, (ay + zy) / 2);
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i),
      [nx, ny] = at(i + 1);
    c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  c.closePath();
}

export function box(c: Brush, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}

export function dot(c: Brush, x: number, y: number, r: number, fill: string | CanvasGradient, ry = r) {
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}

export function line(c: Brush, color: string | CanvasGradient, width: number, points: number[]) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
}

/** A sagging cord between two points. */
export function cord(c: Brush, color: string, width: number, x1: number, y1: number, x2: number, y2: number, sag: number) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.stroke();
}

export function vertical(c: Brush, y1: number, y2: number, ...stops: string[]) {
  const g = c.createLinearGradient(0, y1, 0, y2);
  stops.forEach((s, i) => g.addColorStop(i / Math.max(1, stops.length - 1), s));
  return g;
}

/** Additive-looking halo. `rgb` is "r,g,b". */
export function glow(c: Brush, x: number, y: number, r: number, rgb: string, strength: number) {
  if (strength <= 0) return;
  const grad = c.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(${rgb},${strength})`);
  grad.addColorStop(0.4, `rgba(${rgb},${strength * 0.36})`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = grad;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A four-point twinkle. */
export function twinkle(c: Brush, x: number, y: number, r: number, color: string) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 - Math.PI / 2,
      d = i % 2 ? r * 0.26 : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

/** One pointed leaf from (x, y), `a` radians from pointing right. */
export function leaf(c: Brush, x: number, y: number, len: number, a: number, fill: string, width = 0.32) {
  const ux = Math.cos(a),
    uy = Math.sin(a),
    nx = -uy * len * width,
    ny = ux * len * width;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + (ux * len) / 2 + nx, y + (uy * len) / 2 + ny, x + ux * len, y + uy * len);
  c.quadraticCurveTo(x + (ux * len) / 2 - nx, y + (uy * len) / 2 - ny, x, y);
  c.fillStyle = fill;
  c.fill();
}

// ---------------------------------------------------------------- Pen and ink

/** Runs the pen round the current path. */
export function pen(c: Brush, width = 0.8, color = hue.ink) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = "round";
  c.stroke();
}
/** Fills the current path and outlines it. */
export function inked(c: Brush, fill: string | CanvasGradient, width = 0.8) {
  c.fillStyle = fill;
  c.fill();
  pen(c, width);
}
export function ibox(c: Brush, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, width = 0.8) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  inked(c, fill, width);
}
export function idot(c: Brush, x: number, y: number, r: number, fill: string | CanvasGradient, ry = r, width = 0.8) {
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, TAU);
  inked(c, fill, width);
}
export function ipoly(c: Brush, fill: string | CanvasGradient, points: number[], width = 0.8) {
  poly(c, fill, points);
  pen(c, width);
}
/** Strokes a path once in ink and again, thinner, in colour: an outlined tube. */
export function tube(c: Brush, color: string | CanvasGradient, width: number, path: number[] | (() => void), edge = 0.8, cap: CanvasLineCap = "round") {
  for (const [w, fill] of [[width + edge * 2, hue.ink], [width, color]] as const) {
    c.beginPath();
    if (typeof path === "function") path();
    else for (let i = 0; i < path.length; i += 2) c.lineTo(path[i], path[i + 1]);
    c.strokeStyle = fill;
    c.lineWidth = w;
    c.lineCap = cap;
    c.lineJoin = "round";
    c.stroke();
  }
}
/** A pen line that was never quite straight, and sometimes runs past its corner. */
export function sketch(c: Brush, x1: number, y1: number, x2: number, y2: number, seed: number, width = 0.8, color = hue.ink) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1,
    ux = (x2 - x1) / len,
    uy = (y2 - y1) / len,
    n = Math.max(1, Math.round(len / 26)),
    over = hash(seed, 1) * 1.6;
  c.beginPath();
  c.moveTo(x1 - ux * over, y1 - uy * over);
  for (let i = 1; i <= n; i++) {
    const f = i / n,
      m = (i - 0.5) / n,
      off = (hash(seed, i + 3) - 0.5) * 1.5;
    c.quadraticCurveTo(x1 + (x2 - x1) * m - uy * off, y1 + (y2 - y1) * m + ux * off, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f);
  }
  pen(c, width, color);
}

const mixed = new Map<string, string>();
/** Fades a colour towards the sky: 0 is close enough to touch, 1 is gone. */
export function fade(color: string, k: number, to = hue.haze) {
  const key = color + k + to;
  let out = mixed.get(key);
  if (!out) {
    const at = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
    out = "#" + [0, 1, 2].map((i) => Math.round(mix(at(color, i), at(to, i), k)).toString(16).padStart(2, "0")).join("");
    mixed.set(key, out);
  }
  return out;
}
