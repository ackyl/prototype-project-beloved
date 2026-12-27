// The four neighbours: jointed figures that breathe, turn to look at the
// inspector and move their hands about when they talk. Every one of them is
// dressed for something. None of them will say what.
import type { NeighbourId } from "../game/level/level";
import * as flora from "./flora";
import { medal, stud } from "./terrain";
import { dot, hue, ibox, idot, inked, ipoly, leaf, line, pen, poly, TAU, tube, type Brush } from "./vector";

type Mood = { t: number; look: 1 | -1; talk: number };

/** A sleeve and mitten in two bones. Returns the hand. */
function arm(c: Brush, x: number, y: number, a: number, b: number, sleeve: string, hand: string, w = 3.2) {
  const ex = x + Math.sin(a) * 5,
    ey = y + Math.cos(a) * 5,
    hx = ex + Math.sin(a + b) * 5,
    hy = ey + Math.cos(a + b) * 5;
  idot(c, hx, hy, 1.8, hand, 1.8, 0.7);
  tube(c, sleeve, w, [x, y, ex, ey, hx - Math.sin(a + b) * 1.4, hy - Math.cos(a + b) * 1.4], 0.7);
  return { x: hx, y: hy };
}
function legs(c: Brush, color: string, boots: string, spread: number, top = -8, w = 3) {
  for (const s of [-1, 1]) {
    tube(c, color, w, [s * spread, top, s * spread, -2], 0.7);
    ibox(c, s * spread - 2, -2.8, 5.4, 2.8, 1.3, boots, 0.7);
  }
}
/** A garment: shoulders at `top`, flaring to `hem`. */
function robe(c: Brush, top: number, w: number, hem: number, flare: number, fill: string) {
  c.beginPath();
  c.moveTo(-w, top + 1.4);
  c.quadraticCurveTo(0, top - 1.8, w, top + 1.4);
  c.quadraticCurveTo(w * 1.1, (top + hem) / 2, flare, hem);
  c.quadraticCurveTo(0, hem + 1.8, -flare, hem);
  c.quadraticCurveTo(-w * 1.1, (top + hem) / 2, -w, top + 1.4);
  c.closePath();
  inked(c, fill, 0.9);
}
/** Two dots, a nose and a line. They are paid the same whether or not they react. */
function face(c: Brush, x: number, y: number, m: Mood, s = 1, ink = hue.ink) {
  const blink = (m.t + 40) % 230 > 222,
    talking = m.talk > 0.05 && Math.sin(m.t / 3) > 0;
  for (const dx of [-1.5, 1.7]) {
    if (blink) line(c, ink, 0.6 * s, [x + (dx - 0.6) * s, y, x + (dx + 0.6) * s, y]);
    else dot(c, x + dx * s, y, 0.6 * s, ink, 0.75 * s);
    line(c, ink, 0.45 * s, [x + (dx - 0.9) * s, y - 1.7 * s, x + (dx + 0.8) * s, y - 1.5 * s]);
  }
  line(c, ink, 0.45 * s, [x + 0.3 * s, y, x + 0.9 * s, y + 1.5 * s, x + 0.2 * s, y + 1.6 * s]);
  if (talking) dot(c, x + 0.4 * s, y + 3 * s, 0.9 * s, "#8a2348", 0.8 * s);
  else line(c, ink, 0.55 * s, [x - 0.8 * s, y + 3 * s, x + 1.4 * s, y + 2.9 * s]);
}

type Draw = (c: Brush, m: Mood, breath: number, wave: number) => void;
const people: Record<NeighbourId, Draw> = {
  // Pell: canteen. Everything is a duck now.
  pell(c, m, breath, wave) {
    legs(c, hue.cream, hue.red, 3.4, -6);
    arm(c, -7, -19 + breath, -0.5, 0.7, hue.cream, "#f4c9a0", 3.6);
    robe(c, -22 + breath, 6.6, -4, 9.6, hue.cream);
    // Apron, with its flock.
    c.beginPath();
    c.moveTo(-4.4, -18 + breath);
    c.lineTo(6, -18 + breath);
    c.quadraticCurveTo(8.4, -11, 8, -4.6);
    c.quadraticCurveTo(1, -3, -6, -4.6);
    c.quadraticCurveTo(-6, -11, -4.4, -18 + breath);
    c.closePath();
    inked(c, hue.red, 0.8);
    c.beginPath();
    c.moveTo(-5.8, -5.6);
    c.quadraticCurveTo(1, -4, 7.8, -5.6);
    pen(c, 1.8, hue.green);
    for (const [x, y, s] of [[-2.4, -7.4, 0.46], [3.6, -7.6, 0.46], [0.6, -12.2, 0.5]]) flora.duck(c, x, y + breath * 0.5, s);
    c.save();
    c.translate(0.6, -26.4 + breath * 1.2);
    idot(c, 0, 0, 4.6, "#f4c9a0", 5, 0.8);
    face(c, 1, -0.4, m);
    // A hat like the sun coming up on a bad day.
    idot(c, 0, -5, 10.4, hue.red, 3, 0.9);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + ((i + 0.5) / 9) * Math.PI;
      line(c, hue.sun, 1.3, [Math.cos(a) * 5.4, -6 + Math.sin(a) * 4.6, Math.cos(a) * 8.2, -6 + Math.sin(a) * 7.6]);
    }
    c.beginPath();
    c.arc(0, -6, 5.2, Math.PI, 0);
    c.closePath();
    inked(c, hue.sun, 0.8);
    c.restore();
    const h = arm(c, 6.6, -19 + breath, 0.6 + wave * 0.9, 0.9 + wave * 0.5, hue.cream, "#f4c9a0", 3.6);
    tube(c, hue.brass, 1, [h.x, h.y + 1, h.x + 3.4, h.y - 8], 0.5);
    idot(c, h.x + 3.8, h.y - 9.4, 2.3, hue.brassLight, 1.7, 0.6);
  },
  // Rook: a triangle on the audit side. Watches everything, twice.
  rook(c, m, breath, wave) {
    for (const s of [-1, 1]) {
      tube(c, hue.ink, 1, [s * 2.2, -8, s * 2.6, -1], 0.1);
      ibox(c, s * 2.6 - 1.4, -1.8, 4.2, 1.8, 0.8, hue.sun, 0.6);
    }
    arm(c, -4, -16 + breath, -0.7, 1.4, hue.peri, hue.cream, 1.8);
    ipoly(c, hue.red, [-0.6, -30 + breath, 9.6, -6.6, -10, -6.6], 0.9);
    c.save();
    c.beginPath();
    c.moveTo(-0.6, -30 + breath);
    c.lineTo(9.6, -6.6);
    c.lineTo(-10, -6.6);
    c.closePath();
    c.clip();
    poly(c, hue.redDark, [-0.6, -30, -3.4, -6, -11, -6]);
    for (const x of [-7, -2.4, 2.4, 7]) dot(c, x, -6.6, 1.6, hue.sun);
    c.restore();
    for (const [r, fill] of [[4, hue.cream], [2.7, hue.cobalt], [1.3, hue.sun]] as const) idot(c, 0.4, -12.4 + breath * 0.6, r, fill, r, 0.6);
    c.save();
    c.translate(0.2, -26.4 + breath * 1.2);
    idot(c, 0, -1, 4, "#d9b2e6", 4.6, 0.8);
    face(c, 0.9, -1.4, m, 0.9);
    // Paper cone. Regulation.
    ipoly(c, hue.green, [-4.2, -4, 4.2, -4.6, -1.4, -14], 0.8);
    line(c, hue.cream, 0.9, [-3.3, -6.2, 3, -6.8]);
    line(c, hue.cream, 0.9, [-2.6, -9, 1.2, -9.4]);
    idot(c, -1.4, -14.4, 1.7, hue.pink, 1.7, 0.6);
    c.restore();
    const h = arm(c, 4, -16 + breath, 0.9 + wave * 0.7, 0.9, hue.peri, hue.cream, 1.8);
    c.save();
    c.translate(h.x + 0.6, h.y - 1);
    c.rotate(-0.2 + wave * 0.2);
    ibox(c, -1.6, -4.4, 7.4, 9, 0.5, hue.amber, 0.7);
    ibox(c, -0.8, -3.2, 5.8, 7.2, 0.2, hue.cream, 0.4);
    for (const y of [-1.6, 0, 1.6]) line(c, hue.ink, 0.5, [0.2, y, 4, y]);
    line(c, hue.red, 0.8, [0.2, 3, 1.2, 3.8, 3.4, 2.4]);
    c.restore();
  },
  // Bas: asset disposal. The biggest coat and the smallest window in it.
  bas(c, m, breath, wave) {
    legs(c, hue.red, hue.cobaltDark, 4, -8, 4.6);
    arm(c, -9, -21 + breath, -0.3, 0.4, hue.peri, hue.amber, 4.6);
    robe(c, -25 + breath, 9.4, -7, 11, hue.peri);
    for (let i = 0; i < 3; i++) {
      line(c, hue.cobalt, 0.8, [-8 + i * 5.4, -9.4, -7 + i * 5.4, -14]);
      dot(c, -5.4 + i * 5.4, -11, 1.1, hue.sun);
    }
    for (const x of [-4.4, 1.2, 6.8]) idot(c, x, -19.4 + breath, 1.5, [hue.red, hue.sun, hue.green][Math.round((x + 4.4) / 5.6)], 1.5, 0.5);
    ibox(c, -10.6, -9.4, 21.2, 2.8, 1, hue.amber, 0.8);
    c.save();
    c.translate(0.6, -31.4 + breath * 1.2);
    // A red bulb of a helmet with a ribbon nobody dares read.
    c.beginPath();
    c.moveTo(-7.4, 6.6);
    c.bezierCurveTo(-12, -2, -7, -11, 0, -11);
    c.bezierCurveTo(7.4, -11, 12, -2, 7.8, 6.6);
    c.quadraticCurveTo(0, 9.4, -7.4, 6.6);
    c.closePath();
    inked(c, hue.red, 0.9);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      ipoly(c, hue.sun, [1 + Math.cos(a - 0.2) * 5, -1 + Math.sin(a - 0.2) * 5, 1 + Math.cos(a) * 7.6, -1 + Math.sin(a) * 7.6, 1 + Math.cos(a + 0.2) * 5, -1 + Math.sin(a + 0.2) * 5], 0.4);
    }
    idot(c, 1, -1, 5, "#e9a77e", 5, 0.8);
    face(c, 1.6, -1.8, m, 0.9);
    c.beginPath();
    c.ellipse(1.8, 0.7, 2.4, 0.9, 0, Math.PI, 0);
    c.fillStyle = hue.ink;
    c.fill();
    idot(c, 0, -11.6, 1.8, hue.green, 1.8, 0.6);
    c.restore();
    arm(c, 9, -20.6 + breath, 0.35 + wave * 0.9, 0.5 + wave * 0.6, hue.peri, hue.amber, 4.6);
  },
  // Juniper: grounds. Three hats, because the ducks wanted somewhere to stand.
  juniper(c, m, breath, wave) {
    legs(c, hue.green, hue.brass, 2.2, -5);
    arm(c, -4.4, -20 + breath, -0.5 - wave, 0.6, hue.green, "#8a5a44", 2.8);
    robe(c, -23.4 + breath, 4.4, -3, 7.6, hue.cream);
    for (const [y, w] of [[-7, 6.4], [-11, 5.7], [-15, 5]]) {
      c.beginPath();
      c.moveTo(-w, y);
      c.quadraticCurveTo(0, y + 1.8, w, y);
      pen(c, 1, y === -11 ? hue.cobalt : hue.red);
    }
    line(c, hue.ink, 0.6, [0.8, -22 + breath, 1.4, -3]);
    leaf(c, -2.6, -18 + breath, 4, -1, hue.green, 0.5);
    c.save();
    c.translate(0.4, -27 + breath * 1.3);
    idot(c, 0, 0, 3.7, "#8a5a44", 4.8, 0.8);
    face(c, 0.9, -0.2, m, 0.86, "#24121c");
    idot(c, 0, -4.4, 13, hue.red, 2.4, 0.9);
    for (let i = 0; i < 9; i++) idot(c, -11 + i * 2.75, -3.2 + Math.sin((i / 8) * Math.PI) * 0.9, 1, i % 2 ? hue.sun : hue.cream, 1, 0.35);
    ipoly(c, hue.cobalt, [-4, -5.4, 4, -5.6, 0.4, -13], 0.8);
    stud(c, 0.4, -13.4, 1.1);
    flora.duck(c, -8.4, -6, 0.6, hue.cream);
    flora.duck(c, 8.2, -6, 0.6, hue.sun);
    c.restore();
    const h = arm(c, 4.4, -19.6 + breath, 0.7, 0.6, hue.green, "#8a5a44", 2.8);
    c.save();
    c.translate(h.x + 1, h.y + 2);
    c.rotate(0.12 + wave * 0.25);
    c.beginPath();
    c.arc(0, -2.4, 3, Math.PI, 0);
    pen(c, 1.2);
    tube(c, hue.brass, 1.4, [2.6, 2, 7.4, -2.6], 0.6);
    idot(c, 7.8, -3, 1.8, hue.brassLight, 1.2, 0.5);
    ibox(c, -3.6, -2.4, 7.2, 6.4, 1.4, hue.brass, 0.8);
    medal(c, 0, 0.8, 1.7, 1);
    c.restore();
  },
};

/** `look` is the way to face, and `talk` runs 1 → 0 after they are spoken to. */
export function drawNeighbour(c: Brush, id: NeighbourId, x: number, feet: number, mood: Mood) {
  const breath = Math.sin((mood.t + id.length * 9 + x) / 28) * 0.45;
  c.save();
  c.translate(x, feet);
  dot(c, 0, 0.4, 9, "rgba(26,17,48,.28)", 1.5);
  c.scale(mood.look, 1);
  people[id](c, mood, breath, mood.talk * (0.5 + 0.5 * Math.sin(mood.t / 5)));
  c.restore();
}
