// The ground itself, traced from the level's tiles: slate walls with ochre
// feet, a coral stump, the yellow street, hat-brim ledges and studded brass.
// One rule holds everywhere: a yellow edge is something you can stand on.
import { INTERIOR, isSolid, tileAt, type Level } from "../game/level/level";
import { cloth, dot, hash, hue, ibox, idot, inked, ipoly, line, mix, pen, sketch, T, tube, vertical, type Brush } from "./vector";

export type Span = { x: number; y: number; w: number };
export type Block = Span & { h: number };

const stony = (ch: string) => ch === "#" || ch === "B";

/** Runs of tiles along a row that pass a test. */
export function spans(level: Level, test: (x: number, y: number) => boolean): Span[] {
  const out: Span[] = [];
  for (let y = 0; y < level.h; y++)
    for (let x = 0; x < level.w; x++) {
      if (!test(x, y)) continue;
      const from = x;
      while (x + 1 < level.w && test(x + 1, y)) x++;
      out.push({ x: from, y, w: x - from + 1 });
    }
  return out;
}

/** Splits a kind of tile into as few rectangles as a greedy sweep finds. */
export function blocks(level: Level, ch: string): Block[] {
  const used = new Set<number>(),
    out: Block[] = [];
  const free = (x: number, y: number) => x < level.w && y < level.h && tileAt(level, x, y) === ch && !used.has(y * level.w + x);
  for (let y = 0; y < level.h; y++)
    for (let x = 0; x < level.w; x++) {
      if (!free(x, y)) continue;
      let w = 1,
        h = 1;
      while (free(x + w, y)) w++;
      const row = (yy: number) => Array.from({ length: w }, (_, i) => free(x + i, yy)).every(Boolean);
      while (row(y + h)) h++;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add((y + j) * level.w + x + i);
      out.push({ x, y, w, h });
    }
  return out;
}


const STREET_Y = 30 * T;
/** West of here walls are slate. The shack to the east is a coral stump. */
const STUMP = 60 * T;

/** Walls: long dry brush strokes over a colour that warms towards the street. */
function wall(c: Brush, x0: number, x1: number, y0: number, y1: number, red: boolean) {
  c.fillStyle = red ? vertical(c, 21 * T, STREET_Y, "#d9506a", "#ee6c50", "#f79a5e") : vertical(c, 16 * T, STREET_Y, "#86a0c0", hue.slate, "#75869a", hue.ochre);
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = Math.floor(x0 / 7) - 1; i <= x1 / 7 + 1; i++)
    for (let j = Math.floor(y0 / 30) - 1; j <= y1 / 30 + 1; j++) {
      const seed = i * 13 + j * 71,
        x = i * 7 + hash(seed, 1) * 7,
        y = j * 30 + hash(seed, 2) * 22;
      c.globalAlpha = 0.34;
      line(c, hash(seed, 3) > 0.5 ? (red ? "#ffb27c" : hue.slateLight) : red ? "#a8304f" : y > 24 * T ? hue.ochreDark : hue.slateDark, mix(0.8, 2.6, hash(seed, 4)), [x, y, x + (hash(seed, 5) - 0.5) * 2, y + mix(8, 26, hash(seed, 6))]);
      c.globalAlpha = 1;
    }
  if (!red) return;
  // Grain, folded like cloth.
  for (let i = Math.floor(x0 / 24) - 1; i <= x1 / 24 + 1; i++) {
    const x = i * 24 + hash(i, 8) * 12;
    c.beginPath();
    c.moveTo(x, 22 * T);
    c.bezierCurveTo(x + 14, 24 * T, x - 12, 27 * T, x + 8, STREET_Y);
    pen(c, 0.7, hue.redDark);
  }
}

/** Under the street: bands of light laid down one on another, all the way to ochre. */
function street(c: Brush, x0: number, x1: number) {
  const bands = [hue.sun, "#f7b92a", "#ffe04e", "#d99d2b", "#efc238", "#b98c38", "#94793d", "#6f6240"];
  let y = STREET_Y;
  c.fillStyle = bands[0];
  c.fillRect(x0, y, x1 - x0, 6 * T);
  bands.slice(1).forEach((color, i) => {
    y += [6, 5, 6, 7, 6, 8, 9][i];
    c.beginPath();
    c.moveTo(x0, 40 * T);
    for (let x = Math.floor(x0 / 16) * 16; x <= x1 + 16; x += 16) c.lineTo(x, y + Math.sin(x / (57 + i * 13) + i * 2) * 2.2 + (hash(x, i) - 0.5) * 1.1);
    c.lineTo(x1, 40 * T);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  });
  // Long low sun, lying about in stripes.
  for (let i = Math.floor(x0 / 46) - 2; i <= x1 / 46 + 1; i++) {
    const x = i * 46 + hash(i, 1) * 30,
      w = mix(24, 70, hash(i, 2)),
      sy = STREET_Y + 9 + hash(i, 3) * 28;
    c.beginPath();
    c.ellipse(x, sy, w / 2, 0.9 + hash(i, 4), 0, 0, Math.PI * 2);
    c.fillStyle = i % 3 ? "rgba(255,240,150,.6)" : "rgba(120,96,40,.4)";
    c.fill();
  }
}

/** A one-way ledge: the brim of a very large hat, pompoms included. */
function brim(c: Brush, s: Span) {
  const x = s.x * T,
    y = s.y * T,
    w = s.w * T,
    n = Math.max(2, Math.round(w / 15));
  for (let i = 0; i < n; i++) {
    const px = x + ((i + 0.5) / n) * w,
      drop = 11 + (i % 2) * 2.4;
    line(c, hue.ink, 0.6, [px, y + 8, px, y + drop]);
    idot(c, px, y + drop + 1.8, 2.1, cloth[(i + s.x) % cloth.length], 2.1, 0.6);
  }
  c.beginPath();
  c.moveTo(x + 1, y + 6);
  c.quadraticCurveTo(x + w / 2, y + 14, x + w - 1, y + 6);
  c.closePath();
  inked(c, hue.cream);
  ibox(c, x - 1.6, y, w + 3.2, 7.4, 3.4, hue.red);
  c.save();
  c.beginPath();
  c.roundRect(x - 1.6, y, w + 3.2, 7.4, 3.4);
  c.clip();
  c.fillStyle = hue.redDark;
  c.fillRect(x - 2, y + 5.6, w + 4, 2);
  c.fillStyle = hue.sun;
  c.fillRect(x - 2, y, w + 4, 2.8);
  line(c, hue.ink, 0.5, [x - 1, y + 2.9, x + w + 1, y + 2.9]);
  c.restore();
}

function shelf(c: Brush, s: Span) {
  const x = s.x * T,
    y = s.y * T,
    w = s.w * T;
  for (const px of [x + 8, x + w - 8]) ipoly(c, hue.coral, [px - 3, y + 3, px + 3, y + 3, px, y + 11]);
  ibox(c, x - 1, y, w + 2, 3.8, 1.6, hue.sun);
}

/** Two tendrils and some rungs. */
function ladder(c: Brush, x: number, y0: number, y1: number) {
  const cx = x * T + 8,
    top = y0 * T - 1,
    end = y1 * T;
  for (let y = top + 4; y < end - 1; y += 8) tube(c, hue.cream, 1.5, [cx - 5, y, cx + 5, y + (hash(x, y) - 0.5) * 0.8], 0.7);
  for (const side of [-1, 1])
    tube(c, hue.amber, 1.9, () => {
      c.moveTo(cx + side * 5.6, top);
      for (let y = top; y < end; y += 8) c.quadraticCurveTo(cx + side * (5.6 + (Math.round(y / 8) % 2 ? 0.9 : -0.5)), y + 4, cx + side * 5.6, Math.min(end, y + 8));
    });
  for (const side of [-1, 1]) idot(c, cx + side * 6, top - 1, 2, hue.sun, 1.5);
}

/** A round red stud. Studs mean brass, and brass means magnets. */
export const stud = (c: Brush, x: number, y: number, r = 1.1) => {
  idot(c, x, y, r, hue.red, r, 0.5);
  dot(c, x - r * 0.3, y - r * 0.35, r * 0.3, "#ffffff");
};
/** A stamped medallion with an eye in it. */
export function medal(c: Brush, x: number, y: number, r: number, open = 1, look = 0) {
  idot(c, x, y, r, hue.brassLight, r, Math.min(0.8, r * 0.16));
  dot(c, x, y + r * 0.14, r * 0.72, "#eeb537", r * 0.62);
  c.beginPath();
  c.moveTo(x - r * 0.66, y);
  c.quadraticCurveTo(x, y - r * 0.8 * open, x + r * 0.66, y);
  c.quadraticCurveTo(x, y + r * 0.62 * open, x - r * 0.66, y);
  inked(c, hue.cream, r * 0.1);
  if (open > 0.3) dot(c, x + look * r * 0.24, y - r * 0.04, r * 0.24, hue.ink);
}

/** Magnetic scrap: always studded brass, so magnets have something to aim for. */
function brass(c: Brush, b: Block) {
  const x = b.x * T,
    y = b.y * T,
    w = b.w * T,
    h = b.h * T;
  ibox(c, x + 0.4, y + 0.4, w - 0.8, h - 0.8, 2, vertical(c, y, y + h, "#f0c651", hue.brass, "#a67a26"), 1);
  if (b.w === 1)
    for (let j = 0; j < b.h; j++) {
      const ty = y + j * T;
      for (const [w2, col] of [[1.8, hue.brassLight], [0.6, hue.ink]] as const) line(c, col, w2, [x + 2, ty + 5, x + 8, ty + 11, x + 14, ty + 5]);
      stud(c, x + 3.4, ty + 12, 1.1);
      stud(c, x + 12.6, ty + 12, 1.1);
    }
  else {
    // Armour plate, chevron over chevron, with an eye in the middle.
    c.save();
    c.beginPath();
    c.roundRect(x + 1, y + 1, w - 2, h - 2, 2);
    c.clip();
    for (let i = -1; i < h / 13 + 3; i++) {
      const py = y + i * 13 - 8,
        cols = Math.round(w / 32),
        cw = w / cols;
      for (let k = 0; k < cols; k++) {
        const px = x + k * cw;
        line(c, hue.brassLight, 1.8, [px, py + 1.4, px + cw / 2, py + 12.4, px + cw, py + 1.4]);
        line(c, hue.ink, 0.6, [px, py, px + cw / 2, py + 11, px + cw, py]);
        if (i >= 0) for (const f of [0.18, 0.5, 0.82]) stud(c, px + cw * f, py + (f === 0.5 ? 16 : 8.8), 1);
      }
    }
    c.restore();
    const r = Math.min(h * 0.3, 11);
    for (const f of b.w > 4 ? [0.25, 0.75] : [0.5]) medal(c, x + w * f, y + h * 0.56, r, hash(b.x, f) > 0.4 ? 1 : 0.24, hash(b.y, f) - 0.5);
  }
  line(c, "#fff6c8", 1.2, [x + 2.4, y + 1.8, x + w - 2.4, y + 1.8]);
}

/** Roof water tank: brass, so magnetic, with a night sky's worth of water in it. */
function tank(c: Brush, b: Block) {
  const x = b.x * T,
    y = b.y * T,
    w = b.w * T,
    h = b.h * T;
  ibox(c, x + 0.4, y + 0.4, w - 0.8, h - 0.8, 7, vertical(c, y, y + h, "#f4cf62", hue.brass, "#a67a26"), 1);
  ibox(c, x + 9, y + 9, w - 18, h - 17, 9, hue.cobaltDark);
  c.save();
  c.beginPath();
  c.roundRect(x + 9, y + 9, w - 18, h - 17, 9);
  c.clip();
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + 20);
  for (let i = 0; i < 6; i++) c.quadraticCurveTo(x + (i + 0.5) * (w / 6), y + 20 + (i % 2 ? 3 : -3), x + (i + 1) * (w / 6), y + 20);
  c.lineTo(x + w, y + h);
  c.closePath();
  inked(c, hue.teal, 0.7);
  for (let i = 0; i < 9; i++) dot(c, x + 12 + hash(i, 1) * (w - 24), y + 24 + hash(i, 2) * 14, 0.6 + hash(i, 3), "#e9fdff");
  c.restore();
  for (const px of [x + 4.6, x + w - 4.6]) for (let i = 0; i < 4; i++) stud(c, px, y + 7 + i * 11, 1.2);
  line(c, "#fff6c8", 1.2, [x + 7, y + 1.8, x + w - 7, y + 1.8]);
}

/** All ground, in draw order. */
export function terrain(c: Brush, level: Level, x0: number, y0: number, x1: number, y1: number) {
  const near = (s: Span, h = 1) => s.x * T - 40 < x1 && (s.x + s.w) * T + 40 > x0 && s.y * T - 40 < y1 && (s.y + h) * T + 40 > y0;
  const rock = spans(level, (x, y) => stony(tileAt(level, x, y))).filter((s) => near(s));
  if (rock.length) {
    c.save();
    c.beginPath();
    for (const s of rock) {
      // Bleed into the row below so no seam shows between rows.
      const joined = s.y + 1 < level.h && stony(tileAt(level, s.x, s.y + 1)) && stony(tileAt(level, s.x + s.w - 1, s.y + 1));
      c.rect(s.x * T, s.y * T, s.w * T, T + (joined ? 1 : 0));
    }
    c.clip();
    if (y0 < STREET_Y) {
      // The coral stump is the only wall east of here.
      if (x0 < STUMP) wall(c, x0, Math.min(x1, STUMP), y0, Math.min(y1, STREET_Y), false);
      if (x1 > STUMP) wall(c, Math.max(x0, STUMP), x1, y0, Math.min(y1, STREET_Y), true);
    }
    if (y1 > STREET_Y) street(c, x0, x1);
    c.restore();
    for (const s of rock)
      for (let x = s.x; x < s.x + s.w; x++) {
        if (s.y + 1 < level.h && !isSolid(level, x, s.y + 1)) {
          c.fillStyle = "rgba(28,24,38,.26)";
          c.fillRect(x * T, (s.y + 1) * T - 3, T, 3);
          sketch(c, x * T, (s.y + 1) * T, (x + 1) * T, (s.y + 1) * T, x * 3 + s.y, 0.9);
        }
        for (const side of [-1, 1])
          if (x + side >= 0 && x + side < level.w && !isSolid(level, x + side, s.y)) {
            const px = side < 0 ? x * T : (x + 1) * T;
            c.fillStyle = side < 0 ? (s.y < 30 ? "rgba(255,255,255,.4)" : "rgba(255,240,150,.3)") : "rgba(28,24,38,.22)";
            c.fillRect(side < 0 ? px : px - 2.6, s.y * T, 2.6, T);
            sketch(c, px, s.y * T, px, (s.y + 1) * T, x * 5 + s.y * 3, 0.9);
          }
      }
  }
  for (const b of blocks(level, "M")) if (near(b, b.h)) (b.w === 4 && b.h === 3 && b.y < 18 ? tank : brass)(c, b);
  for (const s of spans(level, (x, y) => tileAt(level, x, y) === "=")) if (near(s)) brim(c, s);
  for (const s of spans(level, (x, y) => tileAt(level, x, y) === "_")) if (near(s)) shelf(c, s);
  // Yellow along every edge you can stand on.
  const exposed = (x: number, y: number) => stony(tileAt(level, x, y)) && (y === 0 || !isSolid(level, x, y - 1));
  for (const s of spans(level, exposed)) {
    if (!near(s)) continue;
    const inside = INTERIOR.has(tileAt(level, s.x + (s.w >> 1), s.y - 1)),
      x = s.x * T,
      y = s.y * T,
      w = s.w * T,
      left = isSolid(level, s.x - 1, s.y) ? 0 : 1.6,
      right = isSolid(level, s.x + s.w, s.y) ? 0 : 1.6,
      deep = inside ? 3.6 : 5.4;
    c.beginPath();
    c.moveTo(x - left, y);
    c.lineTo(x + w + right, y);
    c.lineTo(x + w + right, y + deep);
    for (let px = x + w; px > x; px -= 11) c.quadraticCurveTo(px - 5.5, y + deep + (hash(px, y) - 0.3) * 3, Math.max(x, px - 11), y + deep);
    c.lineTo(x - left, y + deep);
    c.closePath();
    inked(c, s.y === 30 ? "#ffea73" : hue.sun, 0.7);
    line(c, "#fff8cf", 1, [x + 1, y + 1.3, x + w - 1, y + 1.3]);
    sketch(c, x - left, y, x + w + right, y, s.x + s.y, 1);
  }
  for (let x = 0; x < level.w; x++)
    for (let y = 0; y < level.h; y++) {
      const ch = tileAt(level, x, y);
      if (ch !== "H" && ch !== "L") continue;
      const from = y;
      while (tileAt(level, x, y + 1) === ch) y++;
      if (near({ x, y: from, w: 1 }, y - from + 1)) ladder(c, x, from, y + 1);
    }
}
