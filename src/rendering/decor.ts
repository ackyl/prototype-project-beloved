// Furniture and fittings, in world coordinates. The still parts are painted
// into the cached scenery; anything that lights up, drips or flaps is live.
import type { Decor, DecorKind } from "../game/level/level";
import type { Game } from "../game/state";
import * as flora from "./flora";
import { medal, stud } from "./terrain";
import { box, clamp, cloth, cord, dot, glow, hash, hue, ibox, idot, inked, ipoly, line, pen, poly, sketch, T, TAU, tube, twinkle, vertical, type Brush } from "./vector";

type Still = (c: Brush, x: number, y: number, d: Decor) => void;
type Live = (c: Brush, x: number, y: number, t: number, reduced: boolean, g: Game, d: Decor) => void;

/** A post: a tube with a lit side and a band or two. */
export function post(c: Brush, x: number, y0: number, y1: number, w: number, color = hue.slate, band: string | null = hue.cream) {
  ibox(c, x - w / 2, y0, w, y1 - y0, w * 0.2, color);
  c.fillStyle = "rgba(255,255,255,.35)";
  c.fillRect(x - w * 0.32, y0 + 1, w * 0.22, y1 - y0 - 2);
  if (band) for (let y = y0 + 8; y < y1 - 5; y += 22) ibox(c, x - w / 2 - 0.3, y, w + 0.6, 2.6, 0.4, band, 0.5);
}
/** A machine casing: flat colour, bright lip, studs in the corners when there is room. */
export function casing(c: Brush, x: number, y: number, w: number, h: number, r: number, color = hue.red, lip = hue.cream) {
  ibox(c, x, y, w, h, r, color, 0.9);
  if (h > 10 && w > 14) {
    c.beginPath();
    c.roundRect(x + 2.2, y + 2.2, w - 4.4, h - 4.4, Math.max(0.6, r - 1.4));
    pen(c, 1.1, lip);
  } else line(c, lip, 0.9, [x + r, y + 1.5, x + w - r, y + 1.5]);
}
export function bolt(c: Brush, x: number, y: number, s: number, fill: string) {
  ipoly(c, fill, [x + s * 0.3, y - s, x - s * 0.6, y + s * 0.15, x, y + s * 0.15, x - s * 0.3, y + s, x + s * 0.6, y - s * 0.2, x + s * 0.05, y - s * 0.2], s * 0.16);
}
export function stripes(c: Brush, x: number, y: number, w: number, h: number) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 1.4);
  c.clip();
  c.fillStyle = hue.cream;
  c.fillRect(x, y, w, h);
  for (let i = -1; i < w / 10 + 1; i++) poly(c, hue.red, [x + i * 10, y + h, x + 5 + i * 10, y + h, x + 5 + h + i * 10, y, x + h + i * 10, y]);
  c.restore();
  c.beginPath();
  c.roundRect(x, y, w, h, 1.4);
  pen(c, 0.8);
}
/** Pompoms along an edge. */
export function pompoms(c: Brush, x0: number, x1: number, y: number, step = 6, r = 1.6) {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) idot(c, x0 + ((x1 - x0) * i) / n, y, r, cloth[(i * 5 + 1) % cloth.length], r, 0.5);
}
function dial(c: Brush, x: number, y: number, r: number) {
  idot(c, x, y, r + 1, hue.brass, r + 1, 0.8);
  idot(c, x, y, r, hue.cream, r, 0.5);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i * Math.PI) / 4;
    line(c, i > 2 ? hue.red : hue.ink, r * 0.16, [x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58]);
  }
  line(c, hue.red, r * 0.2, [x, y, x + r * 0.45, y - r * 0.5]);
}
function rail(c: Brush, x: number, x2: number, y: number, h: number) {
  for (let px = x + 2; px <= x2; px += 14) tube(c, hue.amber, 0.9, [px, y - h, px, y - 1], 0.5);
  tube(c, hue.amber, 1.5, [x, y - h, x2, y - h], 0.6);
}
const mirrorSpots = (d: Decor) =>
  ([[-2.9, 27], [2.4, 27], [5.5, 30], [8, 30]] as const).map(([dx, my]) => {
    const mx = (d.x + dx) * T;
    return [mx, my * T, clamp((d.x * T - mx) / 260, -0.5, 0.5)] as const;
  });

const still: Partial<Record<DecorKind, Still>> = {
  bulkhead(c, x, y) {
    tube(c, hue.coral, 5, () => {
      c.moveTo(x - 8, y);
      c.lineTo(x - 8, y - 37);
      c.quadraticCurveTo(x - 8, y - 46, x, y - 46);
      c.quadraticCurveTo(x + 8, y - 46, x + 8, y - 37);
      c.lineTo(x + 8, y);
    }, 0.9, "butt");
    medal(c, x, y - 46, 4.4, 1);
  },
  serviceStation(c, x, y) {
    casing(c, x - 15, y - 9, 30, 9, 2.4);
    for (const side of [-1, 1]) post(c, x + side * 12, y - 34, y - 8, 3.6, hue.peri);
    casing(c, x - 16, y - 40, 32, 8, 3.4, hue.red, hue.sun);
    pompoms(c, x - 13, x + 13, y - 31, 6.5, 1.5);
    tube(c, hue.sun, 2.2, () => {
      for (let i = 0; i <= 60; i++) c.lineTo(x + Math.sin((i / 60) * TAU * 4) * 6.2, y - 29 + (i / 60) * 19 + Math.cos((i / 60) * TAU * 4) * 1.3);
    }, 0.7);
    dial(c, x, y - 43.4, 5.4);
  },
  sofa(c, x, y) {
    for (const dx of [-15, 12.6]) ibox(c, x + dx, y - 3, 3, 3, 0.4, hue.brass, 0.6);
    ibox(c, x - 19, y - 17, 38, 15, 7, hue.red, 0.9);
    for (let i = 0; i < 4; i++) dot(c, x - 11 + i * 7.4, y - 13, 0.9, hue.redDark);
    for (const dx of [-14.6, 0.2]) ibox(c, x + dx, y - 9.6, 14.4, 6.6, 3, hue.peri, 0.7);
    for (const dx of [-21, 13.6]) ibox(c, x + dx, y - 12.4, 7.4, 10.4, 3.4, hue.amber, 0.8);
  },
  lamp(c, x, y) {
    idot(c, x, y - 1.2, 5, hue.brass, 1.6, 0.7);
    tube(c, hue.brass, 1.3, [x, y - 22, x, y - 2], 0.6);
    ibox(c, x - 9, y - 25, 18, 4, 2, hue.red, 0.8);
    c.beginPath();
    c.arc(x, y - 25, 5.6, Math.PI, 0);
    c.closePath();
    inked(c, hue.sunLight, 0.8);
    pompoms(c, x - 7, x + 7, y - 19.6, 4.6, 1.3);
  },
  plant: (c, x, y, d) => flora.potted(c, x, y, 21, d.x > 40 ? 1 : 0),
  solar(c, x, y) {
    post(c, x, y - 9, y, 2.8, hue.brass, null);
    c.save();
    c.translate(x, y - 14);
    c.transform(1, 0, -0.32, 1, 0, 0);
    ibox(c, -18, -7, 36, 15, 1.4, hue.amber, 0.9);
    ibox(c, -16, -5.4, 32, 11.8, 0.6, hue.cobalt, 0.6);
    for (let i = -1; i <= 1; i++) line(c, "#86a6ff", 0.7, [i * 8, -5, i * 8, 6]);
    line(c, "#86a6ff", 0.7, [-15.6, 0.5, 15.6, 0.5]);
    poly(c, "rgba(255,255,255,.35)", [-12, 6, -3, -5, 1, -5, -8, 6]);
    c.restore();
  },
  antenna(c, x, y) {
    ipoly(c, hue.brass, [x - 7, y, x + 7, y, x + 2, y - 4, x - 2, y - 4]);
    tube(c, hue.amber, 1.4, [x, y - 4, x, y - 18], 0.6);
    for (const r of [4, 7.4]) tube(c, hue.cream, 0.9, () => c.arc(x, y - 14, r, Math.PI * 1.15, Math.PI * 1.85), 0.5);
    // A duck. It gives excellent reception.
    flora.duck(c, x - 0.6, y - 18, 0.86, undefined, hue.red);
  },
  dumpster(c, x, y) {
    for (const dx of [-14, 14]) idot(c, x + dx, y - 2, 2.4, hue.ink, 2.4, 0.4);
    ipoly(c, hue.green, [x - 21, y - 23, x + 21, y - 23, x + 18, y - 2.4, x - 18, y - 2.4], 0.9);
    c.beginPath();
    c.ellipse(x, y - 12.6, 8.4, 7.4, 0, 0, TAU);
    c.fillStyle = "#a8504c";
    c.fill();
    dot(c, x, y - 12.6, 4.8, "#a98240", 4.2);
    ibox(c, x - 22.6, y - 26.4, 45.2, 4.4, 2, hue.sun, 0.9);
  },
  streetLamp(c, x, y) {
    tube(c, hue.amber, 3.2, () => {
      c.moveTo(x, y);
      c.bezierCurveTo(x - 4, y - 16, x + 4, y - 28, x - 1, y - 42);
      c.quadraticCurveTo(x - 2, y - 53, x + 9, y - 49);
    });
    c.beginPath();
    c.ellipse(x + 10.6, y - 46.4, 7.6, 3.6, 0.5, 0, TAU);
    inked(c, hue.sun, 0.8);
    dot(c, x + 11, y - 45.8, 4.8, "#ffffff", 1.9);
  },
  tramSign(c, x, y) {
    x -= 17;
    post(c, x, y - 34, y, 2.8, hue.peri);
    idot(c, x, y - 40, 9.6, hue.red, 9.6, 0.9);
    idot(c, x, y - 40, 6.8, hue.cream, 6.8, 0.6);
    ibox(c, x - 4.4, y - 43.6, 8.8, 6.2, 1.6, hue.cobalt, 0.5);
    for (const dx of [-3.2, 0.6]) box(c, x + dx, y - 42.4, 2.6, 2.4, 0.4, hue.sunLight);
  },
  compactor(c, x, y) {
    const top = y - 8 * T;
    // A dark room with a moving ceiling.
    c.fillStyle = vertical(c, top, y, hue.cobaltDark, hue.cobaltDeep);
    c.fillRect(x - 40, top - 2, 80, y - top + 4);
    for (const dx of [-42.4, 42.4]) post(c, x + dx, top, y, 5.4, hue.slate, hue.red);
    stripes(c, x - 47, top - 7.4, 94, 7.4);
  },
  compactorButton(c, x, y) {
    post(c, x, y - 14, y, 3, hue.brass, null);
    casing(c, x - 5.4, y - 22, 10.8, 9, 2, hue.cream, hue.creamDark);
    idot(c, x, y - 17.5, 3, hue.red, 3, 0.7);
    dot(c, x - 0.9, y - 18.6, 0.8, "#ffffff");
  },
  powerStrip(c, x, y) {
    casing(c, x - 13, y - 25, 26, 25, 3.4, hue.amber, hue.cream);
    ibox(c, x - 8.6, y - 21, 17.2, 11, 2, hue.cobaltDark, 0.7);
    bolt(c, x, y - 15.5, 4.8, hue.sun);
    for (const dx of [-7, 0, 7]) {
      idot(c, x + dx, y - 5.6, 2.4, hue.cream, 2.4, 0.5);
      for (const s of [-0.9, 0.9]) box(c, x + dx + s - 0.35, y - 6.8, 0.7, 2, 0.3, hue.ink);
    }
  },
  powerline(c, x, y, d) {
    const x2 = (d.x2 ?? d.x) * T;
    for (const [i, px] of [x, x2].entries()) {
      flora.trunk(c, px, 30 * T, 30 * T - y + 6, 6, 31 + i, 0);
      ibox(c, px - 8, y - 5.6, 16, 3, 1, hue.red, 0.7);
      for (const dx of [-5.4, 5.4]) idot(c, px + dx, y - 1.4, 1.7, hue.cream, 1.7, 0.5);
    }
    ibox(c, x + 5, y + 9, 23, 10, 1.4, hue.sun, 0.8);
    bolt(c, x + 11.4, y + 14, 3.4, hue.red);
    line(c, hue.ink, 0.9, [x + 17, y + 12.6, x + 25, y + 12.6]);
    line(c, hue.ink, 0.9, [x + 17, y + 15.6, x + 23, y + 15.6]);
  },
  planterBox(c, x, y) {
    flora.tuft(c, x - 11, y - 9, 13, 3);
    flora.tuft(c, x + 11, y - 9, 12, 5);
    for (const [dx, a] of [[-4, -1.8], [5, -1.3]]) {
      tube(c, hue.green, 0.9, [x + dx, y - 9, x + dx * 1.6, y - 20], 0.45);
      flora.lotus(c, x + dx * 1.6, y - 20, 5, a);
    }
    casing(c, x - 19, y - 10, 38, 10, 2, hue.red, hue.green);
    for (let i = 0; i < 4; i++) dot(c, x - 12 + i * 8, y - 5, 1.5, hue.amber);
  },
  drip(c, x, y) {
    const top = y - 3 * T;
    tube(c, hue.peri, 3.2, [x + 34, top + 2, x + 6, top + 2, x + 3, top + 5, x + 3, top + 8]);
    ibox(c, x - 0.6, top + 7, 7.2, 3.4, 1, hue.red, 0.7);
    flora.fingers(c, x + 3, y, 10, 2);
  },
  mirrors(c, _x, _y, d) {
    for (const [mx, my, tilt] of mirrorSpots(d)) {
      post(c, mx, my - 9, my, 2.6, hue.slate, null);
      c.save();
      c.translate(mx, my - 14);
      c.rotate(tilt);
      idot(c, 0, 0, 8.4, hue.red, 6.8);
      idot(c, 0, 0, 6.2, "#d8f2ff", 4.8, 0.6);
      poly(c, "#ffffff", [-3.6, 2.4, 0, -4, 2, -4, -1.6, 3.2]);
      c.restore();
    }
  },
  crane(c, x, _y, d) {
    const top = (d.y2 ?? 16) * T,
      hook = (d.x2 ?? d.x) * T;
    tube(c, hue.slate, 6.4, [x + 9, 30 * T, x + 9, top - 31, hook - 6 * T, top - 31], 0.9);
    tube(c, hue.slate, 2.6, [x + 9, top - 8, x - 16, top - 30], 0.8);
    for (let px = hook - 5.4 * T; px < x + 2; px += 12) ibox(c, px, top - 33.6, 4, 5.2, 0.4, hue.red, 0.5);
    flora.prongs(c, x + 9, top - 33, 16, 5, 0);
  },
  laundry(c, x, y, d) {
    post(c, x, y - 4, 18 * T, 2.8, hue.coral, null);
    if (d.x2 && d.y2 && d.y2 < 22) post(c, d.x2 * T, d.y2 * T - 3, 22 * T, 2.8, hue.coral, null);
  },
  brokenLadder(c, x, y) {
    for (const [dx, h] of [[-6, 9], [6, 6]]) tube(c, hue.amber, 1.7, [x + dx, y, x + dx + 0.8, y + h], 0.7);
    tube(c, hue.cream, 1.3, [x - 6, y + 5, x + 5, y + 6], 0.6);
    c.save();
    c.translate(x + 18, 30 * T - 2.4);
    c.rotate(-0.06);
    for (let i = 0; i < 4; i++) tube(c, hue.cream, 1.2, [-9 + i * 6.4, 0, -9 + i * 6.4, -5], 0.5);
    for (const dy of [0, -5]) tube(c, hue.amber, 1.5, [-13, dy, 14, dy], 0.7);
    c.restore();
  },
  loft(c, x, y, d) {
    rail(c, x, (d.x2 ?? d.x) * T, y, 11);
    ibox(c, x + 62, y - 25, 38, 13, 2, hue.cream, 0.8);
    idot(c, x + 71, y - 18.5, 4, hue.ink, 4, 0.3);
    dot(c, x + 71, y - 18.5, 1.7, hue.cream);
    line(c, hue.ink, 1.7, [x + 80, y - 16.6, x + 91, y - 20]);
    dot(c, x + 92.4, y - 20.5, 2.1, hue.red);
  },
  inflator(c, x, y) {
    casing(c, x - 12, y - 14, 24, 14, 3.4, hue.peri, hue.cream);
    tube(c, hue.brass, 1.8, [x - 4, y - 24, x - 4, y - 14], 0.7);
    tube(c, hue.red, 2.2, [x - 10, y - 25.4, x + 2, y - 25.4], 0.7);
    tube(c, hue.amber, 2, () => {
      c.moveTo(x + 9, y - 8);
      c.bezierCurveTo(x + 24, y - 12, x + 10, y - 26, x + 20, y - 22);
    }, 0.7);
    dial(c, x + 4, y - 7, 3.4);
  },
  crowsNest(c, x, y, d) {
    const x2 = (d.x2 ?? d.x) * T;
    rail(c, x, x2, y, 10);
    post(c, x2 - 2, y - 30, y, 2, hue.coral, null);
  },
  noodleCart(c, x, y) {
    for (const dx of [-20, 20]) {
      idot(c, x + dx, y - 5, 5, hue.red, 5, 0.9);
      idot(c, x + dx, y - 5, 2.6, hue.cream, 2.6, 0.6);
    }
    casing(c, x - 27, y - 27, 54, 20, 3, hue.red, hue.green);
    // Duck bunting, painted on. There were complaints.
    for (let i = 0; i < 4; i++) flora.duck(c, x - 18 + i * 12, y - 11.4, 0.66);
    pompoms(c, x - 24, x + 24, y - 6.4, 7, 1.5);
    ibox(c, x - 29, y - 30, 58, 4, 1.8, hue.amber, 0.8);
    ibox(c, x - 13, y - 35.4, 26, 6, 2.4, hue.slate, 0.8);
    idot(c, x, y - 35, 11, hue.sun, 1.7, 0.6);
    for (const dx of [-25, 25]) tube(c, hue.peri, 1.6, [x + dx, y - 52, x + dx, y - 30], 0.7);
    for (let i = 0; i < 6; i++) {
      const a = x - 30 + i * 10,
        top = (px: number) => y - 51 - 9 * (1 - ((px - x) / 31) ** 2);
      c.beginPath();
      c.moveTo(a, top(a));
      c.lineTo(a + 10, top(a + 10));
      c.lineTo(a + 10, y - 48);
      c.arc(a + 5, y - 48, 5, 0, Math.PI);
      c.closePath();
      inked(c, i % 2 ? hue.cream : hue.red, 0.7);
    }
  },
};

export const stillDecor = {
  /** Drawn before the ground, so walls and floors cover their feet. */
  behind: new Set<DecorKind>(["bulkhead", "powerline", "crane", "laundry", "streetLamp", "tramSign", "compactor"]),
  front: new Set<DecorKind>(["serviceStation", "sofa", "lamp", "plant", "solar", "antenna", "dumpster", "noodleCart", "compactorButton", "powerStrip", "planterBox", "drip", "mirrors", "brokenLadder", "loft", "inflator", "crowsNest"]),
  draw: (c: Brush, d: Decor) => still[d.kind]?.(c, d.x * T, d.y * T, d),
};

/** Green arms on a brass foot, holding a bead of light. New copies step out of it. */
function replicator(c: Brush, x: number, y: number, t: number, reduced: boolean, g: Game) {
  const low = g.twist === 1 || g.twist === 1.5,
    cy = y - 24,
    beat = low ? (reduced || t % 48 < 30 ? 0.7 : 0.3) : 0.9 + Math.sin(t / 20) * 0.1;
  glow(c, x, cy, 50, low ? "230,70,60" : "240,120,220", 0.55 * beat);
  // Jointed arms, raised.
  for (const s of [-1, 1]) {
    tube(c, hue.green, 4, [x + s * 6, y - 4, x + s * 21, y - 16, x + s * 19.6, y - 34], 0.9);
    idot(c, x + s * 21, y - 16, 2.8, hue.lime, 2.8, 0.7);
    for (const [a, len] of [[-1.9, 8], [-1.35, 9], [-0.8, 7]])
      tube(c, hue.lime, 1.6, [x + s * 19.6, y - 34, x + s * (19.6 - Math.cos(a + 1.2) * len * 0.75), y - 34 + Math.sin(a) * len], 0.6);
  }
  const pool = c.createRadialGradient(x, cy, 1, x, cy, 16.4);
  if (low) for (const [at, col] of [[0, "#ffe3c0"], [0.5, "#e8604a"], [1, hue.redDark]] as const) pool.addColorStop(at, col);
  else for (const [at, col] of [[0, "#fff4ff"], [0.45, "#ef8fdc"], [0.8, "#a86ae0"], [1, "#7a62e6"]] as const) pool.addColorStop(at, col);
  idot(c, x, cy, 16.4, pool, 16.4, 1);
  c.save();
  c.translate(x, cy);
  c.rotate(reduced ? 0 : t / 160);
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 4.6 : 7.4 * beat;
    c.lineTo(Math.cos((i / 16) * TAU) * r, Math.sin((i / 16) * TAU) * r);
  }
  c.closePath();
  c.fillStyle = "#ffffff";
  c.fill();
  c.restore();
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + (reduced ? 0 : t / 90),
      r = 20 + Math.sin(t / 30 + i * 2) * 2.4;
    dot(c, x + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, 0.9, low ? hue.red : "#ffb8f0");
  }
  ipoly(c, hue.brass, [x - 17, y, x + 17, y, x + 11, y - 7, x - 11, y - 7], 0.9);
  for (const dx of [-10, 0, 10]) stud(c, x + dx, y - 3, 1.2);
}

const live: Partial<Record<DecorKind, Live>> = {
  replicator,
  lamp: (c, x, y) => glow(c, x, y - 24, 40, "255,226,110", 0.4),
  streetLamp: (c, x, y, t) => glow(c, x + 11, y - 44, 30, "255,220,90", 0.5 + Math.sin(t / 50 + x) * 0.05),
  deathBoard(c, x, y, _t, _r, g) {
    for (const dx of [-15, 15]) line(c, hue.ink, 0.9, [x + dx, y - 52, x + dx * 1.05, y - 26]);
    ibox(c, x - 22, y - 27, 44, 27, 2.4, hue.green, 0.9);
    ibox(c, x - 19, y - 24, 38, 20, 1, hue.red, 0.7);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(x - 13 + i * 8.6, y - 14 + (i % 2) * 2.4 - 1);
      c.rotate((hash(i, 2) - 0.5) * 0.3);
      ibox(c, -3.6, -4.8, 7.2, 9.6, 0.3, hue.cream, 0.5);
      box(c, -2.5, -3.7, 5, 4.4, 0.2, [hue.cobalt, hue.amber, hue.pink, hue.green][i]);
      for (const dy of [2, 3.4]) line(c, hue.ink, 0.35, [-2.4, dy, dy > 3 ? 0.6 : 2.4, dy]);
      dot(c, 0, -4.6, 0.9, hue.ink);
      c.restore();
    }
    pompoms(c, x - 18, x + 18, y + 1.4, 7.2, 1.7);
    if (g.rebuilt) {
      // A fifth report. It is older than the board.
      c.save();
      c.translate(x + 13, y - 20);
      c.rotate(0.14);
      ibox(c, -4, -5, 8, 10, 0.2, "#d9c79a", 0.6);
      for (const dy of [-2.4, -0.4, 1.6]) box(c, -2.8, dy, 5.6, 1.1, 0, hue.ink);
      dot(c, 0, -5, 1.1, hue.purple);
      c.restore();
    }
  },
  noodleCart(c, x, y, t) {
    for (let i = 0; i < 4; i++) {
      const age = (t / 60 + i / 4) % 1,
        px = x - 6 + i * 4 + Math.sin(t / 22 + i) * 3,
        py = y - 38 - age * 24;
      c.globalAlpha = (1 - age) * 0.85;
      c.beginPath();
      c.arc(px, py, 1.6 + age * 3.6, 0.6, 5.4);
      pen(c, 0.7);
      c.globalAlpha = 1;
    }
  },
  canal(c, x, y, t, _r, _g, d) {
    const x2 = (d.x2 ?? d.x) * T,
      top = y + 5;
    c.beginPath();
    c.moveTo(x, y + 32);
    c.lineTo(x, top);
    for (let px = x; px < x2; px += 8) c.quadraticCurveTo(px + 4, top - 1.8 + Math.sin(t / 18 + px) * 1.3, px + 8, top);
    c.lineTo(x2, y + 32);
    c.closePath();
    c.fillStyle = vertical(c, top, y + 32, "#4b7bf0", hue.cobalt, hue.cobaltDeep);
    c.fill();
    pen(c, 0.8);
    for (let i = 0; i < 11; i++) {
      const px = x + 3 + ((hash(i, 1) * (x2 - x) + t / 12) % (x2 - x - 11)),
        py = y + 9 + (i % 5) * 4.4;
      if (i % 4 === 0) twinkle(c, px, py, 1.8, "#ffffff");
      else line(c, "#9fc0ff", 0.8, [px, py, px + 3 + (i % 3) * 2, py]);
    }
  },
  powerline(c, x, y, t, _r, _g, d) {
    const x2 = (d.x2 ?? d.x) * T,
      k = (t / 50) % 1;
    cord(c, hue.ink, 1.9, x, y, x2, y, 1.5);
    cord(c, hue.sun, 0.8, x, y, x2, y, 1.5);
    twinkle(c, x + (x2 - x) * k, y + 6 * k * (1 - k), 4.4, "#ffffff");
    glow(c, x + (x2 - x) * k, y + 6 * k * (1 - k), 9, "255,214,60", 0.8);
  },
  drip(c, x, y, t, reduced) {
    const top = y - 3 * T + (reduced ? 12 : (t * 0.9) % 38);
    idot(c, x + 3, top + 13, 1.5, hue.teal, 2.5, 0.5);
  },
  mirrors(c, x, y, t, _r, _g, d) {
    for (const [mx, my] of mirrorSpots(d)) {
      const beam = c.createLinearGradient(mx, my - 14, x, y);
      beam.addColorStop(0, "rgba(255,226,80,.75)");
      beam.addColorStop(1, "rgba(255,226,80,.25)");
      poly(c, beam, [mx - 3, my - 16, mx + 3, my - 12, x + 1.4, y + 1, x - 1.4, y - 1]);
    }
    glow(c, x, y, 26, "255,210,40", 0.7 + Math.sin(t / 12) * 0.1);
    twinkle(c, x, y, 8 + Math.sin(t / 9), "#ffffff");
  },
  laundry(c, x, y, t, _r, _g, d) {
    const x2 = (d.x2 ?? d.x) * T,
      y2 = (d.y2 ?? d.y) * T;
    cord(c, hue.ink, 0.9, x, y, x2, y2, 6);
    const count = Math.max(3, Math.floor(Math.abs(x2 - x) / 28));
    for (let i = 0; i < count; i++) {
      const f = (i + 0.7) / (count + 0.4),
        px = x + (x2 - x) * f,
        py = y + (y2 - y) * f + 24 * f * (1 - f),
        w = [10, 8, 12][i % 3],
        h = [11, 14, 10][i % 3],
        sway = Math.sin(t / 30 + i * 1.3) * 1.8;
      ipoly(c, cloth[i % cloth.length], [px - w / 2, py, px + w / 2, py, px + w / 2 + sway, py + h, px + sway, py + h * (i % 2 ? 0.8 : 1.12), px - w / 2 + sway, py + h], 0.7);
      dot(c, px + sway * 0.4, py + h * 0.45, 1.8, i % 2 ? hue.sun : hue.cream);
    }
  },
  inflator(c, x, y, t, reduced) {
    if (!reduced && t % 120 < 30) idot(c, x + 23 + (t % 120) * 0.3, y - 22, 1.2, "#ffffff", 1.2, 0.4);
  },
  crowsNest(c, _x, y, t, _r, _g, d) {
    const px = (d.x2 ?? d.x) * T - 2,
      wave = Math.sin(t / 10) * 1.6;
    c.beginPath();
    c.moveTo(px, y - 30);
    c.bezierCurveTo(px + 6, y - 32 + wave, px + 11, y - 27 - wave, px + 20, y - 28 + wave);
    c.lineTo(px + 15, y - 25);
    c.lineTo(px + 20, y - 21 + wave);
    c.bezierCurveTo(px + 11, y - 20 - wave, px + 6, y - 24 + wave, px, y - 21);
    c.closePath();
    inked(c, hue.pink, 0.8);
    idot(c, px, y - 31, 1.8, hue.sun, 1.8, 0.6);
  },
  craneLever(c, x, y, _t, _r, g) {
    const pulled = g.crane?.phase !== "idle",
      tip = x + (pulled ? 6 : -6);
    tube(c, hue.cream, 1.6, [x, y - 6, tip, y - 17], 0.6);
    idot(c, tip, y - 18, 2.8, hue.red, 2.8, 0.7);
    casing(c, x - 7, y - 8, 14, 8, 2, hue.green, hue.lime);
    idot(c, x, y - 4, 1.4, pulled ? hue.sun : hue.greenDark, 1.4, 0.4);
  },
};

export const liveDecor = (c: Brush, d: Decor, t: number, reduced: boolean, g: Game) => live[d.kind]?.(c, d.x * T, d.y * T, t, reduced, g, d);
