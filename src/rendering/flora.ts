// What grows here: sphere trees dabbed on in blue and green, slate trunks with
// their hands up, horned tendrils, dappled hills and coral trees in flower.
// `k` everywhere is distance: 0 is close enough to touch, 1 has faded into the sky.
import { cloth, dot, fade, hash, hue, idot, inked, leaf, line, mix, pen, poly, sketch, TAU, tube, vertical, type Brush } from "./vector";

/** The part of the world being painted, so dabs outside it can be skipped. */
export type Window = [x0: number, y0: number, x1: number, y1: number];
const outside = (w: Window | undefined, x: number, y: number, r: number) => !!w && (x + r < w[0] || x - r > w[2] || y + r < w[1] || y - r > w[3]);

const dab = (c: Brush, x: number, y: number, rx: number, ry: number, a: number, fill: string) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, 0, TAU);
  c.fillStyle = fill;
  c.fill();
};
/** Thin lines get thinner and paler with distance. */
const contour = (c: Brush, k: number, width = 0.8) => pen(c, width * (1 - k * 0.45), fade(hue.ink, k * 0.92));

/** A tree seen as a ball: dark in the middle, blue at the rim, white where the sky catches it. */
export function sphere(c: Brush, x: number, y: number, r: number, seed: number, k: number, w?: Window) {
  if (outside(w, x, y, r + 2)) return;
  dot(c, x, y, r, fade("#3b7563", k));
  const n = Math.round(r * r * 0.17),
    size = Math.sqrt(r / 46),
    deep = ["#36885a", "#5a7aa6", "#2f7452", "#4f8444", "#5f78b0"];
  for (let i = 0; i < n; i++) {
    const a = hash(seed, i) * TAU,
      d = Math.sqrt(hash(seed + 7, i)) * 0.965,
      ux = Math.cos(a),
      uy = Math.sin(a),
      px = x + ux * d * r,
      py = y + uy * d * r;
    if (outside(w, px, py, 5)) continue;
    const lit = d * d * 0.62 - uy * d * 0.46 - ux * d * 0.2 + (hash(seed + 3, i) - 0.5) * 0.3,
      pick = hash(seed + 5, i);
    const fill = lit > 1.02 ? "#ffffff" : lit > 0.8 ? hue.blueLight : lit > 0.5 ? (pick > 0.25 ? hue.blue : "#4a8fc0") : pick > 0.955 ? "#c273b4" : deep[Math.floor(pick * 5)];
    const long = mix(1.7, 3.3, hash(seed + 9, i)) * size;
    dab(c, px, py, long, long * 0.46, lit > 0.5 ? a : a + 1.2, fade(fill, k));
  }
  c.beginPath();
  c.arc(x, y, r, hash(seed, 2) * 6, hash(seed, 2) * 6 + TAU * 0.97);
  contour(c, k, 0.9);
}

/** A hill of stacked ovals: snow-bright at the crown, lime where it meets the ground. */
export function hill(c: Brush, x: number, y: number, rx: number, ry: number, seed: number, k: number, w?: Window) {
  if (x + rx < (w?.[0] ?? -Infinity) || x - rx > (w?.[2] ?? Infinity)) return;
  const shape = () => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, Math.PI, 0);
    c.closePath();
  };
  c.save();
  shape();
  c.clip();
  c.fillStyle = vertical(c, y - ry, y, fade("#5aa9e0", k), fade("#6f8dae", k), fade("#7fb04a", k), fade("#b4d63c", k));
  c.fillRect(x - rx, y - ry, rx * 2, ry);
  const n = Math.round(rx * ry * 0.085);
  for (let i = 0; i < n; i++) {
    const f = hash(seed, i),
      a = Math.PI + hash(seed + 4, i) * Math.PI,
      d = Math.sqrt(f) * 0.98,
      px = x + Math.cos(a) * d * rx,
      py = y + Math.sin(a) * d * ry;
    if (outside(w, px, py, 6)) continue;
    const up = -Math.sin(a) * d * 0.75 + d * 0.3 + (hash(seed + 2, i) - 0.5) * 0.22,
      pick = hash(seed + 6, i);
    const fill = up > 0.92 ? "#ffffff" : up > 0.74 ? (pick > 0.4 ? hue.blueLight : "#ffffff") : up > 0.52 ? (pick > 0.5 ? "#4a9be2" : "#7f95b8") : up > 0.3 ? (pick > 0.5 ? "#6d86a6" : "#4fa564") : pick > 0.4 ? "#4bab52" : "#a4cf3a";
    const s = mix(1.5, 3.5, hash(seed + 8, i)) * (up > 0.74 ? 0.72 : 1);
    dab(c, px, py, s, s * 0.8, pick * 3, fade(fill, k));
  }
  c.restore();
  shape();
  contour(c, k, 0.9);
}

/** Bare forked fingers, reaching. */
export function prongs(c: Brush, x: number, y: number, s: number, seed: number, k: number, lean = 0) {
  const skin = fade(hue.slate, k),
    edge = 0.55 * (1 - k * 0.4),
    side = hash(seed, 1) > 0.5 ? 1 : -1;
  c.save();
  c.translate(x, y);
  c.rotate(lean);
  c.scale(side, 1);
  const tines: number[][] = [
    [0, 0, 0, -s * 0.5, -s * 0.34, -s * 0.56, -s * 0.34, -s * 0.98],
    [0, -s * 0.36, s * 0.3, -s * 0.44, s * 0.3, -s * 1.08],
    [0, -s * 0.5, 0, -s * 0.9],
    [s * 0.3, -s * 0.6, s * 0.52, -s * 0.64, s * 0.52, -s * 0.94],
  ];
  // All the ink first, then all the skin, so the joints stay open.
  for (const [extra, color] of [[edge * 2, fade(hue.ink, k * 0.92)], [0, skin]] as const) for (const t of tines) {
    c.beginPath();
    for (let i = 0; i < t.length; i += 2) c.lineTo(t[i], t[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = s * 0.13 + extra;
    c.lineCap = "square";
    c.lineJoin = "miter";
    c.stroke();
  }
  c.restore();
}

/** A trunk like a ruled column, slate above and ochre where the light bounces up. */
export function trunk(c: Brush, x: number, y: number, h: number, w: number, seed: number, k: number, lean = 0) {
  const top = y - h,
    tx = x + lean,
    a = w * 0.36,
    b = w * 0.62;
  c.beginPath();
  c.moveTo(x - b, y);
  c.lineTo(tx - a, top);
  c.lineTo(tx - a * 0.4, top - w * 0.24);
  c.lineTo(tx + a * 0.2, top + w * 0.06);
  c.lineTo(tx + a, top - w * 0.1);
  c.lineTo(x + b, y);
  c.closePath();
  c.fillStyle = vertical(c, top, y, fade("#7a93b4", k), fade(hue.slate, k), fade("#76858f", k), fade(hue.ochre, k));
  c.fill();
  // Dry brush, up and down the grain.
  const strokes = Math.round(h / 11);
  for (let i = 0; i < strokes; i++) {
    const f = hash(seed, i),
      sx = (hash(seed, i + 40) - 0.5) * 1.5,
      sy = y - f * h * 0.94,
      cx = mix(x, tx, f) + sx * mix(b, a, f);
    c.globalAlpha = 0.3;
    line(c, fade(hash(seed, i + 80) > 0.5 ? hue.slateLight : f < 0.4 ? hue.ochreDark : hue.slateDark, k), mix(0.7, 1.9, hash(seed, i + 60)), [cx, sy, cx + lean * 0.05, sy - mix(9, 26, hash(seed, i + 20))]);
    c.globalAlpha = 1;
  }
  const ink = fade(hue.ink, k * 0.92),
    pw = 0.9 * (1 - k * 0.45);
  sketch(c, x - b, y, tx - a, top, seed, pw, ink);
  sketch(c, x + b, y, tx + a, top - w * 0.1, seed + 1, pw, ink);
  if (w > 7) for (const s of [-1, 1]) if (hash(seed, s + 9) > 0.3) prongs(c, tx + s * a * 0.8, top + w * 0.3, w * 1.25, seed + s, k, s * 0.12);
}

/** A tendril with a horn on the end, listening. Points are a cubic curve from the root. */
export function tendril(c: Brush, p: [number, number, number, number, number, number, number, number], width: number, k = 0) {
  const curve = () => {
    c.moveTo(p[0], p[1]);
    c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
  };
  for (const [w, color] of [[width + 1.5 * (1 - k * 0.4), fade(hue.ink, k * 0.92)], [width, fade(hue.amber, k)], [width * 0.32, fade("#ffe28a", k)]] as const) {
    c.beginPath();
    curve();
    c.strokeStyle = color;
    c.lineWidth = w;
    c.lineCap = "round";
    c.stroke();
  }
  const a = Math.atan2(p[7] - p[5], p[6] - p[4]);
  c.beginPath();
  c.ellipse(p[6], p[7], width * 0.72, width * 1.45, a, 0, TAU);
  c.fillStyle = fade(hue.sun, k);
  c.fill();
  contour(c, k, 0.8);
}

/** Folded-paper bird. `flap` is -1 to 1. */
export function bird(c: Brush, x: number, y: number, s: number, flap: number, color: string, k = 0, dir = 1) {
  c.save();
  c.translate(x, y);
  c.scale(dir * s, s);
  const up = -0.75 * flap;
  c.beginPath();
  c.moveTo(-1.35, up - 0.25);
  c.lineTo(-0.2, -0.2);
  c.lineTo(0.12, -0.02);
  c.lineTo(1.3, up - 0.45);
  c.lineTo(0.85, 0.12);
  c.lineTo(0.2, 0.36);
  c.lineTo(0.42, 0.98);
  c.lineTo(-0.42, 0.88);
  c.lineTo(-0.1, 0.34);
  c.lineTo(-0.85, 0.22);
  c.closePath();
  c.fillStyle = fade(color, k);
  c.fill();
  pen(c, (0.75 * (1 - k * 0.45)) / s, fade(hue.ink, k * 0.92));
  c.restore();
}

/** A pink pennant the size of a house, hung from something out of frame. */
export function pennant(c: Brush, points: number[], k: number) {
  poly(c, fade(hue.pink, k), points);
  contour(c, k, 0.9);
}

/** Water-lily head: a fan of pale petals. */
export function lotus(c: Brush, x: number, y: number, r: number, a = -Math.PI / 2, k = 0) {
  const petal = (off: number, len: number, fill: string) => {
    leaf(c, x, y, len, a + off, fade(fill, k), 0.44);
    contour(c, k, 0.5);
  };
  for (const off of [-1.25, 1.25, -0.82, 0.82]) petal(off, r * 1.05, "#d9b13c");
  for (const off of [-0.42, 0.42, 0]) petal(off, r * 1.16, "#f7e08c");
}

type Bough = { points: number[]; w: number; bloom?: number };
/** A coral tree: fat fingers, dark at the tips, each holding a flower. `s` is its height. */
export function coralTree(c: Brush, x: number, y: number, s: number, seed: number, k = 0) {
  const f = seed % 2 ? -1 : 1;
  const boughs: Bough[] = [
    { points: [0, 0, 0.02, -0.26, 0.06, -0.52], w: 0.15 },
    { points: [0.02, -0.28, -0.16, -0.4, -0.2, -0.6, -0.14, -0.76], w: 0.1, bloom: -1.75 },
    { points: [0.05, -0.46, 0.2, -0.56, 0.24, -0.76, 0.18, -0.92], w: 0.1, bloom: -1.5 },
    { points: [0.05, -0.5, -0.02, -0.66, 0.02, -0.86], w: 0.085, bloom: -1.6 },
    { points: [0.02, -0.2, 0.2, -0.28, 0.32, -0.42], w: 0.075, bloom: -0.9 },
    { points: [-0.05, -0.36, -0.28, -0.38, -0.36, -0.5], w: 0.07, bloom: -2.3 },
  ];
  c.save();
  c.translate(x, y);
  c.scale(f, 1);
  const g = c.createLinearGradient(0, 0, 0, -s);
  g.addColorStop(0, fade("#f58a5a", k));
  g.addColorStop(0.5, fade(hue.coral, k));
  g.addColorStop(0.85, fade(hue.coralDark, k));
  const path = (b: Bough) => {
    const p = b.points.map((v) => v * s);
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i + 3 < p.length; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    c.lineTo(p[p.length - 2], p[p.length - 1]);
  };
  // Roots.
  const root = (extra: number, fill: string | CanvasGradient) => {
    c.beginPath();
    c.moveTo(-s * 0.17 - extra, 0);
    c.quadraticCurveTo(-s * 0.075 - extra, -s * 0.05, -s * 0.07 - extra, -s * 0.2);
    c.lineTo(s * 0.09 + extra, -s * 0.2);
    c.quadraticCurveTo(s * 0.08 + extra, -s * 0.05, s * 0.19 + extra, 0);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  const edge = 0.85 * (1 - k * 0.4);
  for (const [extra, fill] of [[edge, fade(hue.ink, k * 0.92)], [0, g]] as const) {
    root(extra, fill);
    for (const b of boughs) {
      path(b);
      c.strokeStyle = fill;
      c.lineWidth = b.w * s + extra * 2;
      c.lineCap = c.lineJoin = "round";
      c.stroke();
    }
  }
  // Bark creases.
  for (const b of boughs) {
    path(b);
    c.setLineDash([s * 0.09, s * 0.06]);
    pen(c, 0.55 * (1 - k * 0.4), fade(hue.redDark, k));
    c.setLineDash([]);
  }
  for (const b of boughs) if (b.bloom !== undefined) lotus(c, b.points.at(-2)! * s, b.points.at(-1)! * s - s * 0.01, s * 0.105, b.bloom, k);
  c.restore();
}

/** Stiff grass, in a fan. */
export function tuft(c: Brush, x: number, y: number, s: number, seed: number, light = hue.lime, dark = hue.green) {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.27 + (hash(seed, i) - 0.5) * 0.18;
    leaf(c, x + (i - 3) * s * 0.07, y, s * mix(0.62, 1, hash(seed, i + 9)), a, i % 2 ? light : dark, 0.17);
    pen(c, 0.45);
  }
}

/** Little coral fingers coming up out of the ground. */
export function fingers(c: Brush, x: number, y: number, s: number, seed: number) {
  for (let i = 0; i < 4; i++) {
    const dx = (i - 1.5) * s * 0.24,
      h = s * mix(0.45, 1, hash(seed, i));
    tube(c, i % 2 ? hue.coral : "#f58a5a", s * 0.13, [x + dx, y - 0.4, x + dx * 1.25, y - h * 0.6, x + dx * 1.2 + (hash(seed, i + 5) - 0.5) * s * 0.2, y - h], 0.55);
  }
}

/** A striped pot with something in it. `kind` picks what. */
export function potted(c: Brush, x: number, y: number, s: number, kind = 0, bare = false) {
  const h = bare ? 0 : s * 0.42,
    top = y - h;
  if (kind % 3 === 1) {
    for (const [a, len] of [[-2.2, 0.62], [-0.95, 0.62], [-1.57, 0.8]]) {
      const ex = x + Math.cos(a) * s * len,
        ey = top + Math.sin(a) * s * len;
      tube(c, hue.green, 0.9, [x, top, ex, ey], 0.45);
      lotus(c, ex, ey, s * 0.21, a);
    }
  } else if (kind % 3 === 2) {
    for (const [dx, f] of [[-0.18, 0.62], [0.04, 0.95], [0.22, 0.7]]) {
      tube(c, hue.lime, s * 0.11, [x + dx * s * 0.6, top, x + dx * s, top - s * f], 0.5);
      idot(c, x + dx * s, top - s * f, s * 0.11, hue.pink, s * 0.11, 0.5);
    }
  } else tuft(c, x, top + 1, s * 0.92, x);
  if (bare) return;
  const w = s * 0.34;
  c.beginPath();
  c.moveTo(x - w, top);
  c.lineTo(x + w, top);
  c.lineTo(x + w * 0.7, y);
  c.lineTo(x - w * 0.7, y);
  c.closePath();
  inked(c, cloth[(kind + Math.floor(Math.abs(x))) % 3]);
  line(c, hue.cream, s * 0.07, [x - w * 0.82, top + h * 0.5, x + w * 0.82, top + h * 0.5]);
}

/** A duck, at rest, `s` high-ish. Used wherever a pigeon would have been too cheerful. */
export function duck(c: Brush, x: number, y: number, s: number, body = "#ecd9a4", hat?: string) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.beginPath();
  c.moveTo(-5.4, -4.6);
  c.quadraticCurveTo(-4.8, 0, 0, 0);
  c.quadraticCurveTo(4, -0.2, 3.6, -3.4);
  c.quadraticCurveTo(2.6, -5.2, 3, -6.4);
  c.bezierCurveTo(6, -6.4, 5.6, -10.6, 2.6, -10.4);
  c.bezierCurveTo(-0.4, -10.2, 0.8, -7, 0.4, -5.4);
  c.quadraticCurveTo(-2.4, -4.4, -5.4, -4.6);
  c.closePath();
  inked(c, body, 0.7);
  c.beginPath();
  c.moveTo(-3.8, -3.4);
  c.quadraticCurveTo(-1, -5, 1, -3.2);
  c.quadraticCurveTo(-0.6, -0.8, -3.8, -3.4);
  inked(c, "#b9762a", 0.5);
  c.beginPath();
  c.moveTo(4.6, -9);
  c.lineTo(7.8, -8);
  c.lineTo(4.6, -7.2);
  c.closePath();
  inked(c, "#7a5a3a", 0.5);
  dot(c, 3.6, -8.7, 0.55, hue.ink);
  if (hat) idot(c, 2.8, -11.4, 1.5, hat, 1.3, 0.5);
  c.restore();
}
