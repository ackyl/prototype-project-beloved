// Puts the frame together: camera, still layers, then everything that moves.
import { KINDNESS_TICKS, PIGEON_GATHER_TICKS, SOLAR_TICKS } from "../game/balance";
import { target as useTarget } from "../game/interact";
import type { NeighbourId } from "../game/level/level";
import { bottom, centerX } from "../game/physics";
import { grabTarget } from "../game/props";
import type { Game } from "../game/simulation";
import { Animator } from "./animator";
import { liveDecor } from "./decor";
import { duck, lotus } from "./flora";
import { drawMachines, drawProp } from "./machinery";
import { drawNeighbour } from "./neighbours";
import { drawBody } from "./robot";
import { drawBirds, scenery } from "./scenery";
import { clamp, cloth, dot, glow, hash, hue, idot, inked, ipoly, leaf, line, pen, T, TAU, tube, twinkle, type Brush, type Point } from "./vector";

/** Shared with the DOM shell so it can place speech bubbles over the canvas. */
export const view = { camX: 0, camY: 0, w: 1, h: 1 };

const TALK_TICKS = 150;

export function scene() {
  const cam = { x: 0, y: 0, width: 0, height: 0 };
  const robot = new Animator();
  const background = scenery();
  const talked: Partial<Record<NeighbourId, { count: number; at: number }>> = {};
  /** `scale` is device pixels per world unit. `fixed` holds the camera still, for the menu. */
  return (c: Brush, g: Game, reduced: boolean, scale: number, fixed?: Point) => {
    const w = c.canvas.width / scale,
      h = c.canvas.height / scale,
      t = g.ticks,
      still = reduced ? 0 : t,
      level = g.level,
      p = g.player;
    robot.update(g, reduced);

    // Camera follows the player, or the fresh body while dead.
    const dead = g.phase === "dead" && g.last;
    const focusX = dead ? g.last!.x : centerX(p),
      focusY = dead ? g.last!.y : bottom(p);
    const tx = clamp(focusX * T - w / 2, 0, Math.max(0, level.w * T - w)),
      ty = clamp(focusY * T - h * 0.7, 0, Math.max(0, level.h * T - h));
    if (fixed) Object.assign(cam, fixed);
    else if (cam.width !== w || cam.height !== h || reduced) Object.assign(cam, { x: tx, y: ty, width: w, height: h });
    else {
      cam.x += (tx - cam.x) * 0.16;
      cam.y += (ty - cam.y) * 0.12;
    }
    // Whole device pixels keep the painted layers crisp.
    const camX = Math.round(cam.x * scale) / scale,
      camY = Math.round(cam.y * scale) / scale;
    Object.assign(view, { camX, camY, w, h });
    const seen = (x: number, y: number, r: number) => x + r > camX && x - r < camX + w && y + r > camY && y - r < camY + h;

    background(c, level, w, h, camX, camY, scale, still);
    c.save();
    c.translate(-camX, -camY);

    for (const d of level.decor) {
      const x2 = d.x2 ?? d.x,
        mid = ((d.x + x2) / 2) * T;
      if (seen(mid, d.y * T, Math.abs(x2 - d.x) * 8 + 190)) liveDecor(c, d, still, reduced, g);
    }
    drawMachines(c, g, t, reduced);
    for (const n of level.neighbours) {
      const heard = (talked[n.id] ??= { count: g.talks[n.id], at: -999 });
      if (heard.count !== g.talks[n.id]) Object.assign(heard, { count: g.talks[n.id], at: t });
      if (!seen(n.x * T, n.y * T, 60)) continue;
      const dx = centerX(p) - n.x;
      drawNeighbour(c, n.id, n.x * T, n.y * T, {
        t: still,
        look: Math.abs(dx) < 9 ? (dx < 0 ? -1 : 1) : n.id === "bas" || n.id === "juniper" ? 1 : -1,
        talk: reduced || t < heard.at ? 0 : clamp(1 - (t - heard.at) / TALK_TICKS),
      });
    }

    // Link the prompt to the exact E target in a busy room.
    const use = useTarget(g);
    if (use && use.kind !== "crumbs") {
      const x = use.x * T,
        y = use.y * T - (use.kind === "deathBoard" ? 64 : use.kind === "serviceStation" ? 58 : use.kind === "neighbour" ? 52 : 40) + Math.sin(still / 10) * 1.4;
      ipoly(c, hue.sun, [x - 5.6, y - 1, x + 5.6, y - 1, x, y + 7.4], 1.2);
      idot(c, x, y - 3.4, 2.2, hue.red, 2.2, 0.8);
    }

    // Props and bodies, then the player, then the carried thing on its head.
    const held = p.holding;
    const drawThing = (b: Game["bodies"][number], dx = 0, dy = 0) => {
      const x = (b.x + b.w / 2) * T + dx,
        y = (b.y + b.h) * T + dy;
      if (!seen(x, y, 48)) return;
      if (b.kind !== "corpse") return drawProp(c, b.kind, x - (b.w * T) / 2, y - b.h * T, b.w * T, b.h * T);
      const age = b.landed === undefined ? 99 : t - b.landed;
      const squash = age < 9 && !reduced ? Math.sin((1 - age / 9) * Math.PI) * 0.12 : 0;
      c.save();
      c.translate(x, y);
      c.scale(1 + squash, 1 - squash);
      drawBody(c, 0, 0, b, t, reduced, robot.slackOf(b));
      c.restore();
    };
    for (const b of g.bodies) if (b.id !== held || g.phase !== "alive") drawThing(b);
    robot.drawLoose(c, g);
    const target = grabTarget(g);
    if (target) corners(c, target.x * T - 3, target.y * T - 3, (target.x + target.w) * T + 3, (target.y + target.h) * T + 2, still);

    const px = centerX(p) * T,
      py = bottom(p) * T;
    if (g.phase === "alive") {
      if (p.heat > 0) glow(c, px, py - 11, 30, "255,190,90", Math.min(0.8, p.heat / SOLAR_TICKS));
      if (p.grounded && !p.zip && p.pigeons <= PIGEON_GATHER_TICKS) dot(c, px, py + 0.3, 8.5, "rgba(26,17,48,.3)", 1.5);
      if (p.pigeons && p.pigeons <= PIGEON_GATHER_TICKS) flock(c, p.pigeons, px, py, t, reduced);
      robot.player(c, g, reduced);
      extras(c, g, px, py, t, reduced);
      robot.stars(c, g);
    } else if (g.phase === "printing") {
      glow(c, px, py - 13, 40, "240,120,220", 0.75);
      robot.player(c, g, reduced);
    }
    if (g.phase === "alive" && held !== null) {
      const b = g.bodies.find((b) => b.id === held),
        o = robot.carryOffset(g);
      if (b) drawThing(b, o.x, o.y);
    }
    effects(c, g, t, reduced);
    if (dead && g.phaseTicks < 40 && !reduced) sparks(c, g);
    drawBirds(c, camX, camY, camX + w, camY + h, still);
    c.restore();
  };
}

/** Brackets round the thing Grab would pick up. */
function corners(c: Brush, x0: number, y0: number, x1: number, y1: number, t: number) {
  const s = 3.6 + Math.sin(t / 9) * 0.4;
  for (const [w, col] of [[3, hue.ink], [1.5, hue.sun]] as const)
    for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) line(c, col, w, [x + dx * s, y, x, y, x, y + dy * s]);
}

/** What the current predicament adds to the inspector. */
function extras(c: Brush, g: Game, x: number, y: number, t: number, reduced: boolean) {
  const p = g.player;
  if (p.zip) {
    tube(c, hue.brass, 1.5, [x - 6, y - 21, x + 6, y - 21], 0.6);
  }
  if (p.planted) {
    const grow = Math.min(1, p.planted / 150);
    for (const [a, len] of [[-2.7, 9], [-2.2, 12], [-0.95, 12], [-0.45, 9]]) {
      leaf(c, x, y - 25, len * grow, a, a < -1.6 ? hue.green : hue.lime, 0.4);
      pen(c, 0.7);
    }
    lotus(c, x, y - 27, 9 * grow, -Math.PI / 2);
    if (grow === 1) twinkle(c, x + 10, y - 38, 3, "#ffffff");
  }
  if (p.damp > 0 && !reduced)
    for (let i = 0; i < 3; i++) {
      const k = (t / 24 + i / 3) % 1;
      dot(c, x - 5 + i * 5, y - 24 + k * 20, 0.9, hue.blue, 1.5);
    }
  if (p.pigeons > PIGEON_GATHER_TICKS) flock(c, p.pigeons, x, y, t, reduced);
  if (g.kindness > 0) {
    const gone = KINDNESS_TICKS - g.kindness;
    for (let i = 0; i < Math.min(8, Math.ceil(gone / 5)); i++) {
      const drop = Math.max(0, 60 - Math.max(0, gone * 2 - i * 10)),
        by = y - 24 - i * 3.6 - drop;
      c.beginPath();
      c.arc(x, by, 5, 0, Math.PI);
      c.closePath();
      inked(c, i % 2 ? hue.cream : hue.red, 0.8);
    }
  }
}

/** The flock. The rules call them pigeons; nobody has corrected the rules. */
function flock(c: Brush, ticks: number, x: number, y: number, t: number, reduced: boolean) {
  const lifting = ticks > PIGEON_GATHER_TICKS,
    n = lifting ? 6 : Math.min(6, Math.floor(ticks / 14) + 1);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1,
      bx = lifting ? x - 17 + i * 6.8 : x + side * (10 + i * 3),
      hop = !lifting && !reduced ? Math.abs(Math.sin(t / 7 + i * 2)) * 1.2 : 0,
      by = lifting ? y - 34 - (i % 2) * 6 + Math.sin(t / 5 + i) * 1.4 : y - hop;
    if (lifting) line(c, hue.ink, 0.5, [bx, by, x + (i - 2.5) * 1.6, y - 22]);
    c.save();
    c.translate(bx, by);
    c.scale(lifting ? 1 : -side, 1);
    duck(c, 0, 0, 0.86, i % 3 ? hue.cream : hue.sun, i % 3 === 1 ? hue.red : undefined);
    if (lifting) {
      const flap = reduced ? -0.6 : Math.sin(t / 2 + i) * 0.9;
      leaf(c, -0.6, -3.4, 8, -2 + flap, hue.peri, 0.4);
      pen(c, 0.6);
    }
    c.restore();
  }
}

/** Dust, boings, sparks, clanks, pops and splashes, each short-lived. */
function effects(c: Brush, g: Game, t: number, reduced: boolean) {
  c.lineCap = "round";
  for (const f of g.fx) {
    const age = t - f.tick;
    if (age > 24 || age < 0) continue;
    const x = f.x * T,
      y = f.y * T,
      k = reduced ? 0.5 : age / 24,
      out = 1 - (1 - k) ** 2;
    c.globalAlpha = 1 - k;
    switch (f.kind) {
      case "dust":
        for (const i of [-2, -1, 1, 2]) idot(c, x + i * (3 + out * 6), y - 1.4 - out * 3, 1.4 + out * 1.8, hue.cream, 1.4 + out * 1.8, 0.6);
        break;
      case "boing":
        for (const r of [0, 0.35]) {
          const q = clamp(out - r);
          c.beginPath();
          c.ellipse(x, y - 4 - q * 10, 5 + q * 12, 1.6 + q * 3, 0, 0, TAU);
          pen(c, 1.3, r ? hue.red : hue.ink);
        }
        break;
      case "spark":
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU + f.tick,
            d = 3 + out * 13;
          line(c, i % 2 ? hue.sun : hue.cobalt, 1.1, [x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a + 0.2) * (d + 3.4), y + Math.sin(a + 0.2) * (d + 3.4)]);
        }
        break;
      case "clank":
        twinkle(c, x, y - 2, 3 + out * 7, "#ffffff");
        for (const s of [-1, 1]) line(c, hue.ink, 1.1, [x + s * (5 + out * 7), y, x + s * (8 + out * 7), y]);
        break;
      case "pop":
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU;
          dot(c, x + Math.cos(a) * (4 + out * 16), y + Math.sin(a) * (4 + out * 16), 1.8 * (1 - k * 0.6), cloth[i % cloth.length]);
        }
        break;
      case "splash":
        for (let i = -3; i <= 3; i++) dot(c, x + i * 3.6 * (0.4 + out), y - 11 * Math.sin(Math.PI * k) * (1 - Math.abs(i) * 0.16), 1.4, hue.blue, 2);
        break;
    }
    c.globalAlpha = 1;
  }
}

/** A ring and a few stars where it happened. */
function sparks(c: Brush, g: Game) {
  const x = g.last!.x * T,
    y = (g.last!.y - 0.6) * T,
    k = g.phaseTicks / 40,
    out = 1 - (1 - k) ** 3;
  c.globalAlpha = 1 - k;
  c.beginPath();
  c.arc(x, y, 6 + out * 34, 0, TAU);
  pen(c, 3 * (1 - k) + 0.3, hue.red);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + g.last!.attempt,
      d = out * (22 + (i % 4) * 8);
    twinkle(c, x + Math.cos(a) * d, y + Math.sin(a) * d - out * 6, 3.4 * (1 - k * 0.5), [hue.sun, hue.pink, "#ffffff"][i % 3]);
  }
  c.globalAlpha = 1;
}
