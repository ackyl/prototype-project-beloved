// Everything that stands still: the forest behind the block, the cobalt rooms
// inside the walk-up, and what has been planted along the way.
import { type Level } from "../game/level/level";
import { stillDecor } from "./decor";
import * as flora from "./flora";
import { Layer, type Painter } from "./layers";
import { medal, stud, terrain } from "./terrain";
import { clamp, dot, fade, glow, hash, hue, ibox, idot, inked, line, mix, pen, sketch, T, TAU, tube, twinkle, vertical, type Brush } from "./vector";

/** Backdrop layers, far to near: how much each follows the camera. */
export const DEPTHS = [0.08, 0.17, 0.3, 0.46] as const;
/** How far each has faded into the sky. */
const HAZE = [0.6, 0.36, 0.16, 0.08] as const;

/** Where a backdrop layer's view starts for a camera position. Always inside the painted area. */
export const parallax = (depth: number, camX: number, camY: number) => ({ x: camX * depth, y: camY * depth });

/** Street level in a layer's own coordinates, lined up for a camera down on the street. */
const STREET_CAM = 250;
const horizon = (depth: number) => 30 * T - STREET_CAM * (1 - depth);
const overlaps = (x: number, reach: number, x0: number, x1: number) => x + reach > x0 && x - reach < x1;

// ---------------------------------------------------------------- Backdrop

/** The forest floor: strips of sun between strips of shade. */
function floor(c: Brush, x0: number, x1: number, y: number, k: number, seed: number) {
  c.fillStyle = fade("#a99a4c", k);
  c.fillRect(x0, y, x1 - x0, 500);
  for (let i = Math.floor(x0 / 60) - 2; i <= x1 / 60 + 1; i++)
    for (let j = 0; j < 4; j++) {
      const x = i * 60 + hash(i + seed, j) * 50,
        w = mix(40, 120, hash(i, j + seed));
      c.beginPath();
      c.ellipse(x, y + 5 + j * 11 + hash(j, i) * 5, w / 2, mix(1.4, 3.6, hash(i, j + 4)), 0, 0, TAU);
      c.fillStyle = fade(j % 2 ? hue.sun : "#ffe558", k);
      c.fill();
    }
}

/**
 * One depth of forest. `spread` is the gap between trunks; crowns sit along the
 * top so there is always some white sky left between them.
 */
function wood(i: number, spread: number, thick: [number, number], crown: [number, number], rows: number): Painter {
  const k = HAZE[i],
    g = horizon(DEPTHS[i]);
  return (c, x0, y0, x1, y1) => {
    const w: flora.Window = [x0, y0, x1, y1],
      n = Math.ceil((112 * T * DEPTHS[i] + 900) / spread);
    floor(c, x0, x1, g + 14, k, i * 9);
    // Crowns behind the trunks, big ones high up.
    for (let r = 0; r < rows; r++)
      for (let j = -1; j < n; j++) {
        const seed = i * 1000 + r * 100 + j;
        if (hash(seed, 1) < 0.16) continue;
        const rad = mix(crown[0], crown[1], hash(seed, 2)) * (1 - r * 0.16);
        flora.sphere(c, j * spread + (r % 2) * spread * 0.5 + hash(seed, 3) * spread * 0.5, g - 214 + r * 62 + hash(seed, 4) * 34, rad, seed, k + r * 0.03, w);
      }
    for (let j = -1; j < n; j++) {
      const seed = i * 1000 + 500 + j,
        x = j * spread + hash(seed, 1) * spread * 0.8,
        tw = mix(thick[0], thick[1], hash(seed, 2)),
        lean = (hash(seed, 3) - 0.5) * 34;
      if (!overlaps(x, 60, x0, x1)) continue;
      // Saplings stop short and hold their hands out. The rest go straight up.
      const h = hash(seed, 4) > 0.62 ? mix(130, 180, hash(seed, 5)) : 330;
      flora.trunk(c, x, g + 20 + hash(seed, 6) * 8, h, tw * (h < 200 ? 0.7 : 1), seed, k, lean);
      if (hash(seed, 7) > 0.5 && i > 0) {
        const s = hash(seed, 8) > 0.5 ? 1 : -1,
          ty = g - mix(40, 170, hash(seed, 9)),
          reach = mix(18, 40, hash(seed, 10)) * s;
        flora.tendril(c, [x, ty, x + reach * 0.5, ty - 14, x + reach * 0.6, ty + 20, x + reach, ty + mix(-14, 10, hash(seed, 11))], tw * 0.2, k * 0.8);
      }
    }
    // Birds that have been there a while.
    if (i > 0)
      for (let j = 0; j < n; j++) {
        const seed = i * 1000 + 800 + j,
          x = j * spread + hash(seed, 1) * spread,
          y = g - mix(30, 220, hash(seed, 2));
        if (hash(seed, 3) > 0.55 && overlaps(x, 20, x0, x1)) flora.bird(c, x, y, mix(3.4, 9, hash(seed, 4) ** 2) * (0.6 + i * 0.22), mix(-0.4, 1, hash(seed, 5)), hash(seed, 6) > 0.3 ? hue.purple : hue.pink, k * 0.75, hash(seed, 7) > 0.5 ? 1 : -1);
      }
  };
}

const far = wood(0, 74, [7, 13], [30, 48], 2);
const middle = wood(1, 104, [9, 18], [38, 62], 2);
const woods: Painter = (c, x0, y0, x1, y1) => {
  wood(2, 158, [13, 26], [50, 80], 2)(c, x0, y0, x1, y1);
  // Someone's enormous washing, or a flag. It has never been claimed.
  const g = horizon(DEPTHS[2]),
    k = HAZE[2] * 0.75;
  for (const [x, y, s] of [[150, g - 238, 1], [640, g - 226, -1], [1080, g - 240, 1]])
    if (overlaps(x, 130, x0, x1)) flora.pennant(c, [x - 96 * s, y - 20, x + 74 * s, y - 14, x + 26 * s, y + 22, x - 30 * s, y + 18, x - 10 * s, y + 66, x - 72 * s, y + 48], k);
};
const thicket: Painter = (c, x0, y0, x1, y1) => {
  const g = horizon(DEPTHS[3]),
    k = HAZE[3],
    w: flora.Window = [x0, y0, x1, y1];
  for (let i = 0; i < 15; i++) {
    const x = i * 118 + hash(i, 1) * 50,
      ry = mix(34, 78, hash(i, 2));
    if (hash(i, 9) < 0.2) continue;
    if (overlaps(x, 80, x0, x1) && i % 2)
      flora.tendril(c, [x + 20, g + 30, x + 66, g - 10, x + 30, g - ry - 20, x + 62, g - ry - 34], 4.4, k);
    flora.hill(c, x, g + 40, ry * mix(0.8, 1.05, hash(i, 3)), ry + 26, i + 60, k, w);
  }
  floor(c, x0, x1, g + 38, k, 40);
};

/** A watcher with wings, a long way off. Nobody has reported it. */
function watcher(c: Brush, x: number, y: number, s: number, t: number) {
  const k = 0.35;
  c.save();
  c.translate(x, y + Math.sin(t / 60) * 3);
  c.rotate(-0.16 + Math.sin(t / 90) * 0.04);
  c.scale(s, s);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(d * 4, -2);
    c.lineTo(d * 13, -5 + Math.sin(t / 14) * 0.8);
    c.lineTo(d * 12, 1);
    c.lineTo(d * 15, 4);
    c.lineTo(d * 4, 3);
    c.closePath();
    c.fillStyle = fade("#4b9bd8", k);
    c.fill();
    pen(c, 0.6, fade(hue.ink, k));
  }
  c.beginPath();
  c.roundRect(-6, -4.4, 12, 9, 2);
  c.fillStyle = fade("#6fb4e6", k);
  c.fill();
  pen(c, 0.6, fade(hue.ink, k));
  dot(c, 0, 0, 3.4, fade(hue.sun, k * 0.4), 2.9);
  dot(c, Math.sin(t / 130) * 1.4, 0, 1.2, fade(hue.ink, k));
  c.restore();
}

// ---------------------------------------------------------------- Rooms

/** A round window onto daylight. The forest looks in. */
function porthole(c: Brush, x: number, y: number, r: number, seed: number) {
  idot(c, x, y, r + 3.4, hue.coral, r + 3.4, 1);
  idot(c, x, y, r, hue.sky, r, 0.9);
  c.save();
  c.beginPath();
  c.arc(x, y, r - 0.4, 0, TAU);
  c.clip();
  c.fillStyle = vertical(c, y - r, y + r, hue.sky, "#e3f1fb");
  c.fillRect(x - r, y - r, r * 2, r * 2);
  flora.sphere(c, x + (hash(seed, 1) - 0.5) * r, y - r * 0.3, r * 0.72, seed, 0.3);
  flora.trunk(c, x + r * 0.5, y + r, r * 1.7, r * 0.2, seed, 0.25, 2);
  flora.hill(c, x - r * 0.4, y + r, r * 0.9, r * 0.8, seed + 1, 0.2);
  if (seed % 3 === 0) flora.bird(c, x - r * 0.4, y - r * 0.5, r * 0.18, 0.7, hue.purple, 0.1);
  c.restore();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  pen(c, 0.9);
}

/** A bead of light on a string, with a star in it. */
function bead(c: Brush, x: number, y: number, drop: number) {
  line(c, hue.ink, 0.9, [x, y, x, y + drop]);
  glow(c, x, y + drop + 5, 34, "240,130,220", 0.55);
  idot(c, x, y + drop + 5, 4.8, "#e98fe0", 4.8, 0.7);
  twinkle(c, x, y + drop + 5, 4.2, "#ffffff");
}

/** One storey, seen in cutaway: night, with trees holding up the ceiling. */
function room(c: Brush, top: number, base: number, upstairs: boolean) {
  const x0 = 23 * T,
    x1 = 45 * T;
  c.fillStyle = upstairs ? vertical(c, top, base, hue.cobalt, "#2149d8") : vertical(c, top, base, hue.cobaltDark, hue.cobalt);
  c.fillRect(x0 - T, top, x1 - x0 + 2 * T, base - top);
  for (let i = 0; i < 54; i++) {
    const x = x0 + hash(i, top) * (x1 - x0),
      y = top + hash(i, top + 1) * (base - top - 14);
    if (i % 13 === 0) twinkle(c, x, y, 2.4, hue.sunLight);
    else dot(c, x, y, 0.4 + hash(i, 3) * 0.6, i % 3 ? "#7fa0ff" : "#dfe8ff");
  }
  // A low mossy rise along the skirting.
  for (let i = 0; i < 15; i++) {
    const x = x0 + i * 26 + hash(i, top + 4) * 10,
      r = mix(12, 22, hash(i, top + 5));
    c.beginPath();
    c.ellipse(x, base, r, r * 0.42, 0, Math.PI, 0);
    c.closePath();
    inked(c, i % 2 ? "#2f7d3c" : "#4a8f34", 0.6);
    c.beginPath();
    c.ellipse(x - r * 0.1, base - r * 0.12, r * 0.66, r * 0.2, 0, Math.PI, 0);
    c.fillStyle = "rgba(190,215,60,.45)";
    c.fill();
  }
  const panes = upstairs ? [27.7, 31.9, 35.8, 39.4, 43.3] : [28.2, 32.4, 36.7, 39.6];
  panes.forEach((x, i) => porthole(c, x * T, base - (upstairs ? 44 : 50), i % 2 ? 12.6 : 15, i + (upstairs ? 1 : 9)));
  // Coral ribs, branching into the ceiling.
  for (let n = 0, x = x0; x <= x1; x += 5.5 * T, n++) {
    const g = vertical(c, top, base, hue.coralDark, hue.coral, "#f58a5a"),
      rib = () => {
        c.moveTo(x, base);
        c.bezierCurveTo(x - 4, base - 30, x + 3, top + 34, x - 18, top - 2);
        c.moveTo(x - 0.4, top + 40);
        c.quadraticCurveTo(x + 3, top + 14, x + 20, top - 2);
      };
    tube(c, g, 6, rib, 0.9);
    c.beginPath();
    rib();
    c.setLineDash([7, 5]);
    pen(c, 0.5, hue.redDark);
    c.setLineDash([]);
    flora.lotus(c, x + 9 * (n % 2 ? 1 : -1), top + 12, 6, 1.2 * (n % 2 ? 0.6 : 1.8));
  }
  sketch(c, x0, base - 0.6, x1, base - 0.6, top, 0.8);
  if (upstairs) {
    for (const x of [29.6, 38.2, 42]) bead(c, x * T, top, 14);
    ornaments(c, 30.3 * T, 21 * T);
    flora.potted(c, 24.3 * T, base, 20, 1);
  } else {
    for (const x of [27, 36.6, 42.7]) bead(c, x * T, top, 12);
    pegs(c, 38 * T, base - 40);
    flora.potted(c, 39.4 * T, base, 18, 2);
  }
}

/** Shelf of things kept because someone once signed for them. */
function ornaments(c: Brush, x: number, y: number) {
  ibox(c, x, y - 10, 5, 10, 0.8, hue.red, 0.6);
  ibox(c, x + 5.4, y - 12, 3.6, 12, 0.8, hue.cream, 0.6);
  ibox(c, x + 9.4, y - 9, 4.6, 9, 0.8, hue.amber, 0.6);
  flora.duck(c, x + 24, y, 1, hue.cream);
  medal(c, x + 37, y - 5.6, 5.2, 1);
  flora.potted(c, x + 51, y, 11, 1);
}
function pegs(c: Brush, x: number, y: number) {
  ibox(c, x - 17, y, 34, 20, 2, hue.green);
  ibox(c, x - 14.6, y + 2.4, 29.2, 15.2, 1, hue.red, 0.6);
  for (let i = 0; i < 4; i++) {
    const px = x - 10.4 + i * 7;
    tube(c, hue.brass, 1.2, [px, y + 5, px, y + 14], 0.5);
    if (i % 2) idot(c, px, y + 5.4, 2, hue.cream, 2, 0.5);
    else ibox(c, px - 2.4, y + 4, 4.8, 2.8, 0.6, hue.peri, 0.5);
  }
}

/** The scrapyard shack: a stump somebody hollowed out and never came out of. */
function stump(c: Brush) {
  const x = 63 * T,
    y = 22 * T,
    base = 30 * T;
  for (const wx of [3.4, 8.4]) {
    const cx = x + wx * T,
      cy = y + 2.9 * T;
    glow(c, cx, cy, 36, "255,224,90", 0.5);
    idot(c, cx, cy, 11.6, hue.brass, 11.6, 0.9);
    idot(c, cx, cy, 8.8, hue.sunLight, 8.8, 0.8);
    line(c, hue.ink, 1, [cx - 8.8, cy, cx + 8.8, cy]);
    line(c, hue.ink, 1, [cx, cy - 8.8, cx, cy + 8.8]);
    for (let i = 0; i < 8; i++) stud(c, cx + Math.cos((i * TAU) / 8 + 0.4) * 10.2, cy + Math.sin((i * TAU) / 8 + 0.4) * 10.2, 0.8);
  }
  const dx = x + 5.9 * T,
    door = (r: number, h: number) => {
      c.beginPath();
      c.moveTo(dx - r, base);
      c.lineTo(dx - r, base - h);
      c.arc(dx, base - h, r, Math.PI, 0);
      c.lineTo(dx + r, base);
      c.closePath();
    };
  door(14, 30);
  inked(c, hue.amber, 0.9);
  door(11, 30);
  inked(c, hue.cobaltDark, 0.8);
  medal(c, dx, base - 29, 6, 0.24);
  for (const k of [-5, 5]) ibox(c, dx + k - 3.4, base - 20, 6.8, 16, 1, hue.cobalt, 0.6);
  idot(c, dx + 8, base - 23.4, 1.5, hue.sun, 1.5, 0.5);
  tube(c, hue.slate, 4, [x + 9.4 * T, base, x + 9.4 * T, y + 6.4 * T, x + 8.9 * T, y + 5.4 * T, x + 8.9 * T, y + 5 * T], 0.8);
  flora.fingers(c, x + 2 * T, base, 18, 4);
  flora.tuft(c, x + 8 * T, base, 13, 6);
}

// ---------------------------------------------------------------- Planting

type Plant = [x: number, y: number, draw: (c: Brush, x: number, y: number) => void];
const coral = (s: number): Plant[2] => (c, x, y) => flora.coralTree(c, x, y, s, Math.round(x));
const ball = (r: number, h: number): Plant[2] => (c, x, y) => {
  flora.trunk(c, x, y, h, r * 0.3, Math.round(x), 0);
  flora.sphere(c, x, y - h - r * 0.55, r, Math.round(x), 0);
};
const mound = (rx: number, ry: number): Plant[2] => (c, x, y) => flora.hill(c, x, y, rx, ry, Math.round(x), 0);
const horn = (s: number, side: number): Plant[2] => (c, x, y) => flora.tendril(c, [x, y, x + s * 0.5 * side, y - s * 0.3, x - s * 0.3 * side, y - s * 0.7, x + s * 0.4 * side, y - s], s * 0.085);
const grass = (s: number): Plant[2] => (c, x, y) => flora.tuft(c, x, y, s, Math.round(x));
const nubs = (s: number): Plant[2] => (c, x, y) => flora.fingers(c, x, y, s, Math.round(x));
const pot = (s: number, kind: number): Plant[2] => (c, x, y) => flora.potted(c, x, y, s, kind);

/** Planting plan, in tiles. Everything here grows behind the action. */
const gardens: Plant[] = [
  // West street.
  [2.4, 30, coral(108)], [5.4, 30, mound(26, 24)], [7, 30, grass(14)], [11, 27, mound(20, 15)], [13.2, 30, horn(40, -1)], [12, 30, nubs(18)],
  [20.6, 30, mound(20, 20)], [18.6, 24, pot(18, 1)], [20.6, 24, grass(13)],
  // Roof.
  [24.2, 18, pot(20, 2)], [32.9, 18, coral(74)], [38, 18, grass(13)], [42.6, 18, pot(22, 1)],
  // East street.
  [50.6, 30, nubs(16)], [51.9, 30, grass(14)], [59, 30, horn(34, 1)], [62.2, 30, mound(15, 16)],
  [64.9, 22, horn(40, 1)], [68.2, 22, ball(24, 40)], [71.4, 22, mound(18, 15)],
  // Scrapyard.
  [75.1, 30, mound(18, 24)], [78, 30, horn(40, -1)], [87, 30, grass(13)], [88.9, 19, pot(20, 1)],
  [94, 30, nubs(20)], [97.4, 16, pot(18, 2)], [99, 16, grass(12)], [102.9, 30, grass(14)],
  [106.4, 30, mound(28, 30)], [109.8, 30, coral(96)], [102.6, 9, grass(12)],
];

const world =
  (level: Level): Painter =>
  (c, x0, y0, x1, y1) => {
    const shown = (d: Level["decor"][number]) => overlaps(((d.x + (d.x2 ?? d.x)) / 2) * T, 400, x0, x1);
    if (x1 > 21 * T && x0 < 47 * T && y1 > 18 * T && y0 < 31 * T) {
      c.save();
      c.beginPath();
      c.rect(22 * T, 18 * T, 24 * T, 12 * T);
      c.clip();
      room(c, 19 * T, 24 * T, true);
      room(c, 25 * T, 30 * T, false);
      c.restore();
    }
    for (const [x, y, draw] of gardens) if (overlaps(x * T, 130, x0, x1) && overlaps(y * T, 150, y0, y1)) draw(c, x * T, y * T + 1);
    for (const d of level.decor) if (stillDecor.behind.has(d.kind) && shown(d)) stillDecor.draw(c, d);
    terrain(c, level, x0, y0, x1, y1);
    if (x1 > 60 * T && x0 < 75 * T) stump(c);
    for (const d of level.decor) if (stillDecor.front.has(d.kind) && shown(d)) stillDecor.draw(c, d);
  };

/** Paper tooth, laid over the finished frame's backdrop so nothing looks printed. */
let grain: HTMLCanvasElement | undefined;
function tooth(c: Brush, w: number, h: number) {
  if (!grain) {
    grain = document.createElement("canvas");
    grain.width = grain.height = 256;
    const g = grain.getContext("2d")!,
      image = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const n = hash(i % 256, Math.floor(i / 256)) - 0.5;
      image.data[i * 4] = image.data[i * 4 + 1] = image.data[i * 4 + 2] = n > 0 ? 255 : 30;
      image.data[i * 4 + 3] = Math.abs(n) * 34;
    }
    g.putImageData(image, 0, 0);
  }
  const p = c.createPattern(grain, "repeat")!;
  p.setTransform(new DOMMatrix().scale(0.42));
  c.fillStyle = p;
  c.fillRect(0, 0, w, h);
}

export function scenery() {
  const backdrop = [new Layer(far, 0.5), new Layer(middle, 0.6), new Layer(woods), new Layer(thicket)];
  let block: Layer | undefined, owner: Level | undefined;
  return (c: Brush, level: Level, w: number, h: number, camX: number, camY: number, scale: number, t: number) => {
    if (owner !== level) {
      owner = level;
      block = new Layer(world(level));
    }
    // White above the canopy, warming towards the ground.
    c.fillStyle = vertical(c, 0, h, hue.sky, "#f2f8fd", "#fdf6d8");
    c.fillRect(0, 0, w, h);
    backdrop.forEach((layer, i) => {
      const view = parallax(DEPTHS[i], camX, camY);
      layer.draw(c, view.x, view.y, w, h, scale);
      if (i === 1) watcher(c, w * 0.62 - camX * 0.1 + ((t * 0.03) % 200), 44 - camY * 0.12 + 20, 1.5, t);
      if (i < 3) {
        // Morning, between one row of trees and the next.
        c.fillStyle = vertical(c, h * 0.3, h, "rgba(240,248,255,0)", ["rgba(240,248,255,.45)", "rgba(246,248,232,.34)", "rgba(252,248,200,.24)"][i]);
        c.fillRect(0, h * 0.3, w, h * 0.7);
      }
    });
    tooth(c, w, h);
    block!.draw(c, camX, camY, w, h, scale);
  };
}

/** Birds crossing in front of the block, in world coordinates. Ambient only. */
const flights: [number, number, number][] = [[4, 21.4, 7], [15, 19.6, 5], [50, 21, 8], [57, 15, 5], [69, 17, 9], [78, 14.6, 6], [92, 20, 7], [105, 22, 6]];
export function drawBirds(c: Brush, x0: number, y0: number, x1: number, y1: number, t: number) {
  flights.forEach(([wx, wy, s], i) => {
    const a = t / (260 + i * 30) + i * 2,
      x = wx * T + Math.cos(a) * 54,
      y = wy * T + Math.sin(a * 2) * 12;
    if (x < x0 - 20 || x > x1 + 20 || y < y0 - 20 || y > y1 + 20) return;
    const glide = clamp(Math.sin(t / 50 + i) * 2, 0, 1);
    flora.bird(c, x, y, s * 0.72, mix(Math.sin(t / 7 + i), 0.5, glide), i % 3 ? hue.purple : hue.pink, 0, Math.sin(a) > 0 ? -1 : 1);
  });
}
