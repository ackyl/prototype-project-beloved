// Machines and loose props that move, in world coordinates.
import { tramBox } from "../game/props";
import type { Game } from "../game/state";
import { bolt, casing, pompoms, post, stripes } from "./decor";
import * as flora from "./flora";
import { medal, stud } from "./terrain";
import { cloth, dot, glow, hue, ibox, idot, inked, ipoly, leaf, line, pen, poly, T, TAU, tube, vertical, type Brush } from "./vector";

/** Socket pads and their cables, Bas's lift and the yard fan. */
function devices(c: Brush, g: Game, t: number, reduced: boolean) {
  for (const d of g.level.devices) {
    const on = g.devices[d.id].powered,
      sx = d.socket.x * T,
      sy = (d.socket.y + d.socket.h - 0.1) * T,
      sw = d.socket.w * T;
    const end = d.kind === "lift" ? { x: d.x + 0.2, y: d.bottom } : { x: d.air.x + d.air.w / 2, y: d.socket.y + d.socket.h - 0.1 };
    const ex = end.x * T,
      ey = end.y * T - 1,
      from = ex > sx ? sx + sw : sx;
    tube(c, on ? hue.sun : hue.slateDark, 1.7, () => {
      c.moveTo(from, sy - 1.4);
      c.lineTo(ex, sy - 1.4);
      if (Math.abs(ey - sy) > 4) c.lineTo(ex, ey);
    }, 0.7);
    if (on && !reduced) glow(c, from + (ex - from) * ((t / 26) % 1), sy - 1.4, 8, "255,255,255", 1);
    if (on) glow(c, sx + sw / 2, sy - 4, 28, "255,210,50", 0.7);
    ibox(c, sx - 1.4, sy - 3.6, sw + 2.8, 3.8, 1, on ? hue.sun : hue.cream, 0.8);
    const bx = sx + sw / 2;
    tube(c, hue.brass, 1.4, [bx, sy - 7, bx, sy - 4], 0.5);
    idot(c, bx, sy - 11.4, 5, on ? hue.cobalt : hue.cobaltDeep, 5, 0.9);
    bolt(c, bx, sy - 11.4, 3.5, on ? hue.sun : hue.slate);
    if (d.kind === "lift") {
      const x = d.x * T,
        w = d.w * T,
        top = (d.top - 2.2) * T,
        base = d.bottom * T,
        y = g.devices[d.id].y * T;
      c.fillStyle = "rgba(18,40,154,.32)";
      c.fillRect(x - 1, top, w + 2, base - top);
      for (const rx of [x - 1.4, x + w + 1.4]) post(c, rx, top, base, 3.2, hue.peri, on ? hue.sun : hue.cream);
      line(c, hue.ink, 0.9, [x + w / 2, top, x + w / 2, y - 13]);
      casing(c, x - 6, top - 9, w + 12, 9, 3, hue.red, hue.cream);
      medal(c, x + w / 2, top - 4.5, 3.8, on ? 1 : 0.2, on ? Math.sin(t / 20) : 0);
      for (const s of [-1, 1]) line(c, hue.ink, 0.9, [x + w / 2, y - 13, x + w / 2 + s * (w / 2 - 1), y]);
      ibox(c, x - 1.8, y, w + 3.6, 5.4, 2.4, hue.red, 0.9);
      ibox(c, x - 1.8, y, w + 3.6, 2.6, 1.3, hue.sun, 0.7);
      pompoms(c, x + 2, x + w - 2, y + 7, 7, 1.5);
    } else {
      const x = d.air.x * T,
        w = d.air.w * T,
        base = (d.air.y + d.air.h) * T,
        cx = x + w / 2;
      if (on) {
        const top = d.air.y * T,
          shaft = c.createLinearGradient(0, base - 20, 0, base - 330);
        shaft.addColorStop(0, "rgba(116,198,244,.6)");
        shaft.addColorStop(1, "rgba(116,198,244,.06)");
        poly(c, shaft, [x, base - 16, x + w, base - 16, x + w + 5, top, x - 5, top]);
        for (let i = 0; i < 16; i++) {
          const rise = reduced ? i * 33 : (t * 2.4 + i * 47) % (base - top),
            px = cx + Math.sin(rise / 26 + i) * (w * 0.4);
          line(c, i % 2 ? "#ffffff" : hue.cobalt, 0.9, [px, base - 18 - rise, px + Math.cos(rise / 26 + i) * 1.4, base - 27 - rise]);
        }
      }
      casing(c, x - 4, base - 7, w + 8, 7, 2, hue.green, hue.lime);
      idot(c, cx, base - 14, 12, hue.amber, 8.6, 0.9);
      idot(c, cx, base - 14, 9.8, hue.cobaltDeep, 6.6, 0.6);
      c.save();
      c.translate(cx, base - 14);
      c.scale(1, 0.66);
      c.rotate(on && !reduced ? t / 3.2 : 0.4);
      for (let i = 0; i < 5; i++) {
        c.rotate(TAU / 5);
        leaf(c, 0, 0, 9.2, 0, on ? hue.pink : hue.peri, 0.6);
        pen(c, 0.5);
      }
      idot(c, 0, 0, 2.3, hue.sun, 2.3, 0.5);
      c.restore();
    }
  }
}

function crane(c: Brush, g: Game) {
  const at = g.level.machines.crane,
    k = g.crane;
  if (!at || !k) return;
  const x = k.x * T,
    y = k.y * T,
    top = (at.liftY - 1.1) * T,
    busy = k.phase === "lowering" || k.phase === "lifting" || k.phase === "moving";
  casing(c, x - 8, top - 6, 16, 6, 2.4, hue.brass, hue.brassLight);
  line(c, hue.ink, 1.6, [x, top, x, y - 12]);
  if (busy) glow(c, x, y - 1, 26, "236,110,168", 0.7);
  tube(c, hue.red, 5, () => {
    c.moveTo(x - 7, y - 3);
    c.lineTo(x - 7, y - 6);
    c.arc(x, y - 6, 7, Math.PI, 0);
    c.lineTo(x + 7, y - 3);
  }, 0.9, "butt");
  for (const s of [-1, 1]) ibox(c, x + s * 7 - 3.2, y - 4, 6.4, 4, 0.6, busy ? "#ffffff" : hue.cream, 0.8);
}

function vending(c: Brush, g: Game, t: number, reduced: boolean) {
  const at = g.level.machines.vending,
    v = g.vending;
  if (!at || !v) return;
  const shake = v.phase === "up" && v.shakes && !reduced ? Math.sin(t * 1.9) * Math.min(2, v.shakes) * 0.7 : 0;
  const angle = v.phase === "tipping" ? (v.timer / 18) ** 2 * (Math.PI / 2) * v.dir : v.phase === "down" ? (Math.PI / 2) * v.dir : 0;
  const pivot = v.dir > 0 ? 9 : -9;
  c.save();
  c.translate(at.x * T + shake + (angle ? pivot : 0), at.y * T);
  c.rotate(angle);
  if (angle) c.translate(-pivot, 0);
  casing(c, -12, -34, 24, 34, 5, hue.peri, hue.cream);
  ibox(c, -8.6, -29.6, 12.4, 20, 1.6, hue.cobaltDeep, 0.7);
  for (let i = 0; i < 9; i++) {
    const px = -6 + (i % 3) * 3.8,
      py = -26 + Math.floor(i / 3) * 6.4;
    dot(c, px, py, 1.4, cloth[i % cloth.length]);
    line(c, hue.peri, 0.5, [px - 1.6, py + 2.4, px + 1.6, py + 2.4]);
  }
  // It has a face, and it has opinions.
  idot(c, 7.3, -24.6, 2.2, hue.sun, 2.2, 0.6);
  line(c, hue.ink, 0.6, [5.6, -25.4, 9, -25]);
  dot(c, 7.3, -24.2, 0.7, hue.ink);
  for (const dy of [-18.6, -15]) idot(c, 7.3, dy, 1.1, hue.red, 1.1, 0.4);
  ibox(c, -8, -7, 16, 3.4, 1, hue.ink, 0.4);
  c.restore();
}

/** Runs on time, on legs of pure spite. */
function tram(c: Brush, g: Game, t: number) {
  const b = tramBox(g);
  if (!b) return;
  const x = b.x * T,
    y = b.y * T,
    w = b.w * T,
    h = b.h * T,
    base = y + h;
  c.beginPath();
  c.moveTo(x, base - 5);
  c.lineTo(x, y + 12);
  c.quadraticCurveTo(x, y + 1, x + 13, y + 1);
  c.lineTo(x + w - 22, y + 1);
  c.quadraticCurveTo(x + w - 2, y + 3, x + w, base - 12);
  c.quadraticCurveTo(x + w, base - 5, x + w - 5, base - 5);
  c.closePath();
  inked(c, hue.red, 1);
  ibox(c, x + 0.6, base - 14, w - 2, 5, 1, hue.sun, 0.6);
  for (let i = 0; i < 4; i++) {
    idot(c, x + 15 + i * 21.4, y + 12.4, 7.4, hue.cream, 7.4, 0.8);
    idot(c, x + 15 + i * 21.4, y + 12.4, 5.4, "#cfeafc", 5.4, 0.6);
    flora.duck(c, x + 14 + i * 21.4, y + 17, 0.62, undefined, i % 2 ? hue.cobalt : undefined);
  }
  ibox(c, x + 10, y - 3.4, 58, 4.6, 2.2, hue.cream, 0.8);
  pompoms(c, x + 13, x + 65, y - 4.4, 8.6, 1.7);
  for (const f of [0.14, 0.33, 0.66, 0.85]) {
    c.save();
    c.translate(x + w * f, base - 4.6);
    idot(c, 0, 0, 4.4, hue.amber, 4.4, 0.8);
    c.rotate(b.x * 4);
    line(c, hue.ink, 0.8, [-3, 0, 3, 0]);
    line(c, hue.ink, 0.8, [0, -3, 0, 3]);
    c.restore();
  }
  idot(c, x + w - 4, base - 19, 3, hue.sunLight, 3, 0.7);
  dot(c, x + w - 3.4, base - 19, 1.1, hue.ink);
  glow(c, x + w + 2, base - 18, 34 + Math.sin(t / 9) * 2, "255,226,90", 0.55);
}

function compactor(c: Brush, g: Game, t: number, reduced: boolean) {
  const at = g.level.machines.compactor,
    k = g.compactor;
  if (!at || !k) return;
  const x = at.x * T,
    w = at.w * T,
    plate = k.plate * T,
    top = (at.floor - 8) * T;
  ibox(c, x + w / 2 - 4.6, top, 9.2, plate - 8 - top, 1, vertical(c, top, plate, hue.cream, hue.creamDark), 0.9);
  casing(c, x + 0.8, plate - 11, w - 1.6, 11, 2, hue.purple, hue.pink);
  stripes(c, x + 1.4, plate - 4.4, w - 2.8, 4.2);
  if (k.phase === "warning") {
    const lit = reduced || Math.floor(t / 8) % 2;
    for (const px of [x - 5, x + w + 5]) {
      idot(c, px, top - 12, 3.6, lit ? hue.red : hue.redDark, 3.6, 0.8);
      if (lit) glow(c, px, top - 12, 26, "235,60,40", 0.7);
    }
  }
}

export function drawMachines(c: Brush, g: Game, t: number, reduced: boolean) {
  devices(c, g, t, reduced);
  crane(c, g);
  vending(c, g, t, reduced);
  tram(c, g, t);
  compactor(c, g, t, reduced);
}

export function drawProp(c: Brush, kind: string, x: number, y: number, w: number, h: number) {
  switch (kind) {
    case "crate":
      ibox(c, x + 0.3, y + 0.3, w - 0.6, h - 0.6, 1, hue.amber, 0.9);
      ibox(c, x + 2, y + 2, w - 4, h - 4, 0.4, hue.red, 0.5);
      for (const p of [[2.4, 2.4, w - 2.4, h - 2.4], [w - 2.4, 2.4, 2.4, h - 2.4]]) tube(c, hue.amber, 1.2, [x + p[0], y + p[1], x + p[2], y + p[3]], 0.4);
      return;
    case "pot":
      flora.potted(c, x + w / 2, y + h, h * 1.7, 0);
      return;
    case "cube":
      casing(c, x + 0.4, y + 0.4, w - 0.8, h - 0.8, 1.4, hue.brass, hue.brassLight);
      stud(c, x + w / 2, y + h / 2, 1.4);
      return;
    case "tire":
      idot(c, x + w / 2, y + h / 2, w / 2, hue.slateDark, h / 2, 0.9);
      idot(c, x + w / 2, y + h / 2, w / 3.4, hue.cream, h / 3.6, 0.6);
      dot(c, x + w / 2, y + h / 2, w / 7, hue.ink, h / 8);
      return;
  }
}
