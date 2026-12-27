// Draws the inspector onto its skeleton, one part at a time, so any part can be
// missing, swapped or somewhere else entirely. Old bodies use the same parts.
//
// It is dressed for a ceremony nobody has explained to it: a tall studded
// helmet, a robe covered in brass eyes, and thin tin limbs underneath.
import type { TraitId } from "../game/data/traits";
import type { PartKind } from "./loose";
import { REST, solve, type Arm, type Leg, type Pose, type Side, type Skeleton } from "./rig";
import { medal, stud } from "./terrain";
import { clamp, dot, glow, hash, hue, ibox, idot, inked, ipoly, leaf, line, mix, pen, poly, smooth, TAU, tube, type Brush, type Point } from "./vector";

export type Colors = {
  /** Helmet: lit side, middle and shaded side. */
  light: string;
  brass: string;
  shade: string;
  gem: string;
  skin: string;
  eye: string;
  robe: string;
  robeDark: string;
  limb: string;
  boot: string;
};
export const regalia: Colors = {
  light: hue.brassLight,
  brass: hue.brass,
  shade: hue.brassDark,
  gem: hue.red,
  skin: hue.teal,
  eye: hue.cream,
  robe: "#ee5f86",
  robeDark: "#b03263",
  limb: "#a7b4c8",
  boot: "#4a3b63",
};
const tints: Record<string, Partial<Colors>> = {
  fried: { light: "#e8b060", brass: "#a8682a", shade: "#5e3418", robe: "#c47a3a", robeDark: "#7c431f", skin: "#c98f50", limb: "#8c6a4a" },
  wet: { light: "#d6f0ff", brass: "#7fb0d8", shade: "#3f6ca8", robe: "#6f8fe0", robeDark: "#3a54ac", skin: "#a8e6f2", limb: "#a9c4e0" },
  zapped: { light: "#cfc4e8", brass: "#7d6fa0", shade: "#443860", robe: "#5a4d7c", robeDark: "#352b50", skin: "#9c90bc", limb: "#8a80a4" },
  melted: { light: "#fff0a0", brass: "#ffb52e", shade: "#e0702a", robe: "#ff8f4a", robeDark: "#d0523a", skin: "#ffc68a", limb: "#e8a878" },
  rusty: { light: "#e0a070", brass: "#b0643a", shade: "#6c3426", robe: "#a85a4a", robeDark: "#70352f", skin: "#c08a78", limb: "#a87258" },
  leafy: { light: "#e6f59a", brass: "#8fbf45", shade: "#3f7a35", robe: "#5fb06a", robeDark: "#2f7048", skin: "#bfe6a0", limb: "#8fae78" },
};
const traitColors: Partial<Record<TraitId, Partial<Colors>>> = {
  magnet: { light: "#ff9a86", brass: hue.red, shade: hue.redDark, gem: "#f4f2ff", robe: "#e4e6f2", robeDark: "#a9aecb", limb: hue.red },
  charged: { light: "#ffffff", brass: "#a5eaff", shade: "#3f9fe0", gem: hue.sun, robe: "#ffe45c", robeDark: "#e6a61e", skin: "#ffffff", limb: "#d9f6ff" },
};

export type Face = "open" | "blink" | "joy" | "worry" | "dizzy" | "off" | "crossed";

/** From the middle of the head to the top of a helmet that has not been sat on. */
export const HAT = 11;

// ---------------------------------------------------------------- Parts

export function drawArm(c: Brush, arm: Arm, k: Colors, toy = false) {
  const angle = Math.atan2(arm.hand.y - arm.elbow.y, arm.hand.x - arm.elbow.x);
  tube(c, toy ? hue.cobalt : k.limb, 1.3, [arm.elbow.x, arm.elbow.y, arm.hand.x, arm.hand.y], 0.55);
  c.save();
  c.translate(arm.hand.x, arm.hand.y);
  c.rotate(angle);
  c.beginPath();
  c.roundRect(-0.8, -1.4, 3, 2.8, 1.3);
  c.roundRect(-0.3, -2.1, 1.5, 1.6, 0.7);
  pen(c, 1);
  c.fillStyle = toy ? hue.sun : k.skin;
  c.fill();
  c.restore();
  // A sleeve, wider at the cuff.
  const ux = arm.elbow.x - arm.shoulder.x,
    uy = arm.elbow.y - arm.shoulder.y,
    len = Math.hypot(ux, uy) || 1,
    nx = -uy / len,
    ny = ux / len,
    ex = arm.elbow.x + (ux / len) * 0.8,
    ey = arm.elbow.y + (uy / len) * 0.8;
  c.beginPath();
  c.moveTo(arm.shoulder.x + nx * 1.5, arm.shoulder.y + ny * 1.5);
  c.lineTo(ex + nx * 2.2, ey + ny * 2.2);
  c.lineTo(ex - nx * 2.2, ey - ny * 2.2);
  c.lineTo(arm.shoulder.x - nx * 1.5, arm.shoulder.y - ny * 1.5);
  c.arc(arm.shoulder.x, arm.shoulder.y, 1.5, Math.atan2(-ny, -nx), Math.atan2(ny, nx), Math.cos(Math.atan2(uy, ux)) > 2);
  c.closePath();
  inked(c, toy ? hue.red : k.robe, 0.7);
  line(c, toy ? hue.sun : k.light, 0.9, [ex + nx * 1.7, ey + ny * 1.7, ex - nx * 1.7, ey - ny * 1.7]);
}

export function drawLeg(c: Brush, leg: Leg, k: Colors) {
  tube(c, k.limb, 1.4, [leg.hip.x, leg.hip.y, leg.knee.x, leg.knee.y, leg.ankle.x, leg.ankle.y], 0.6);
  dot(c, leg.knee.x, leg.knee.y, 0.7, hue.ink);
  c.save();
  c.translate(leg.ankle.x, leg.ankle.y);
  c.rotate(leg.pitch);
  c.beginPath();
  c.moveTo(-1.7, 1.4);
  c.quadraticCurveTo(-1.9, -1.1, -0.2, -1.2);
  c.quadraticCurveTo(1, -0.4, 3.2, 0);
  c.quadraticCurveTo(3.8, 0.8, 3.4, 1.4);
  c.closePath();
  inked(c, k.boot, 0.7);
  c.restore();
}

/** The robe hangs from the shoulders and is pushed about by the knees. */
function drawRobe(c: Brush, s: Skeleton, k: Colors, spread: number, back: boolean, face: Face) {
  const { near, far } = s.legs,
    behind = near.knee.x < far.knee.x ? near.knee : far.knee,
    ahead = near.knee.x < far.knee.x ? far.knee : near.knee,
    at = (d: number, side: number): Point => ({
      x: s.hip.x + Math.sin(s.lean) * d + Math.cos(s.lean) * side,
      y: s.hip.y - Math.cos(s.lean) * d + Math.sin(s.lean) * side,
    });
  const w = spread * 0.7,
    a = at(5.6, -2.8 - w),
    b = at(5.6, 3 + w),
    wa = at(0.6, -3.3 - w * 0.6),
    wb = at(0.6, 3.5 + w * 0.6),
    ha = { x: Math.min(behind.x - 2.4, wa.x - 0.6), y: behind.y + 2.3 },
    hb = { x: Math.max(ahead.x + 2.4, wb.x + 0.6), y: ahead.y + 2.3 };
  const shape = () => {
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.quadraticCurveTo(wa.x - 0.4, (a.y + wa.y) / 2, wa.x, wa.y);
    c.lineTo(ha.x, ha.y);
    c.quadraticCurveTo((ha.x + hb.x) / 2, (ha.y + hb.y) / 2 + 1.7, hb.x, hb.y);
    c.lineTo(wb.x, wb.y);
    c.quadraticCurveTo(wb.x + 0.6, (b.y + wb.y) / 2, b.x, b.y);
    c.closePath();
  };
  shape();
  c.fillStyle = k.robe;
  c.fill();
  c.save();
  c.clip();
  // Shade down the back, medals over all of it.
  poly(c, k.robeDark, [a.x - 2, a.y, a.x + 1, a.y, wa.x + 1.2, wa.y, ha.x + 2.2, ha.y + 3, ha.x - 4, ha.y + 3]);
  const mid = { x: (wa.x + wb.x) / 2, y: (wa.y + wb.y) / 2 },
    hem = { x: (ha.x + hb.x) / 2, y: (ha.y + hb.y) / 2 };
  if (back) {
    // On its back, a target. It has not been told.
    const y = at(2.4, 0);
    for (const [r, fill] of [[4, hue.redDark], [2.8, hue.amber], [1.5, hue.cobalt]] as const) dot(c, y.x, y.y, r, fill, r * 1.1);
  }
  for (const [f, dx, r] of [[0.55, -3.1, 2], [0.55, 2.7, 2.1], [1.02, -0.4, 1.6], [1.02, 5, 1.5], [1.02, -5.6, 1.5]]) {
    const open = face === "blink" || face === "off" || face === "crossed" ? 0.15 : 1;
    medal(c, mix(mid.x, hem.x, f) + dx * mix(0.8, 1.1, f), mix(mid.y, hem.y, f), r, open, 0.6);
  }
  line(c, k.light, 0.8, [mid.x + 0.2, mid.y, hem.x + 0.4, hem.y + 1.6]);
  c.restore();
  shape();
  pen(c, 0.75);
  if (!back) medal(c, at(3, 0.8).x, at(3, 0.8).y, 1.9, face === "off" || face === "crossed" ? 0.15 : 1, 0.6);
  // Belt.
  tube(c, k.brass, 1, [wa.x + 0.2, wa.y, wb.x - 0.2, wb.y], 0.5);
}

function eyes(c: Brush, face: Face, k: Colors, t: number) {
  for (const x of [0.5, 4]) {
    if (face === "open" || face === "worry") {
      const r = face === "worry" ? 1.45 : 1.3;
      idot(c, x, -0.2, r, k.eye, r, 0.45);
      dot(c, x + 0.5, -0.05, face === "worry" ? 0.45 : 0.62, hue.ink);
      if (face === "open") {
        // Half shut: it has been a long shift.
        c.beginPath();
        c.arc(x, -0.2, r + 0.05, Math.PI * 1.02, Math.PI * 1.98);
        c.closePath();
        inked(c, "#2f9aa8", 0.45);
      }
      continue;
    }
    c.beginPath();
    if (face === "blink") {
      c.moveTo(x - 1.1, 0);
      c.lineTo(x + 1.1, 0);
    } else if (face === "joy") c.arc(x, 0.5, 1.1, Math.PI * 1.1, Math.PI * 1.9);
    else if (face === "off") c.arc(x, -0.6, 1, Math.PI * 0.12, Math.PI * 0.88);
    else if (face === "crossed") {
      c.moveTo(x - 0.9, -1);
      c.lineTo(x + 0.9, 0.8);
      c.moveTo(x + 0.9, -1);
      c.lineTo(x - 0.9, 0.8);
    } else
      for (let i = 0; i < 14; i++) {
        const a = i * 0.75 + t / 5,
          r = i * 0.1;
        c.lineTo(x + Math.cos(a) * r, Math.sin(a) * r - 0.1);
      }
    pen(c, 0.65);
  }
  // Mouth. Mostly a formality.
  c.beginPath();
  if (face === "joy") c.arc(2.3, 1.2, 0.9, 0.2, Math.PI - 0.2);
  else if (face === "worry" || face === "dizzy") c.ellipse(2.3, 2, 0.5, 0.42, 0, 0, TAU);
  else {
    c.moveTo(1.5, 1.95);
    c.lineTo(3.1, face === "open" ? 1.8 : 2.05);
  }
  pen(c, 0.6, "#8a2348");
}

/** Helmet, centred on the origin and facing +x. `tall` is 1 as issued, less once it has been landed on. */
export function drawHead(c: Brush, k: Colors, face: Face, t: number, o: { back?: boolean; lid?: boolean; tall?: number; bend?: number } = {}) {
  const tall = o.tall ?? 1,
    tip = { x: (o.bend ?? 0) * 2.2, y: mix(-5.4, -HAT + 1.6, tall) },
    dent = (1 - tall) * 1.6;
  const shape = () => {
    c.beginPath();
    c.moveTo(-7, 4.6);
    c.quadraticCurveTo(-4.9, 3, -4.7, 0.6);
    c.bezierCurveTo(-4.6, -2.6, tip.x - 2.8 - dent, tip.y * 0.62, tip.x - 1.5, tip.y);
    c.lineTo(tip.x + 1.7, tip.y);
    c.bezierCurveTo(tip.x + 3.2 + dent, tip.y * 0.62, 6.2, -2.6, 6.2, 0.6);
    c.quadraticCurveTo(6.4, 3, 8, 4.6);
    c.quadraticCurveTo(0.6, 9.4, -7, 4.6);
    c.closePath();
  };
  shape();
  const g = c.createLinearGradient(-6, 0, 7, 0);
  for (const [at, col] of [[0, k.shade], [0.3, k.brass], [0.62, k.light], [1, k.brass]] as const) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  // Plates, chevron over chevron.
  for (const y of [-7.4, -5]) line(c, hue.ink, 0.45, [-5, y - 1.4, tip.x * 0.5 + 0.7, y + 0.9, 6.4, y - 1.4]);
  line(c, hue.ink, 0.5, [-7, 3.9, 0.7, 6.7, 8, 3.9]);
  if (o.back) for (const y of [-2.4, 0.4]) line(c, hue.ink, 0.45, [-6, y - 1.4, 0.7, y + 1, 7, y - 1.4]);
  c.restore();
  shape();
  pen(c, 0.8);
  for (const [x, y] of [[-3.6, 5.3], [0.6, 5.9], [4.8, 5.3]]) stud(c, x, y - 0.4, 0.8);
  if (tall > 0.7) stud(c, tip.x * 0.4 + 2.7, -4.6, 0.75);
  idot(c, tip.x + 0.1, tip.y - 0.9, 1.7, k.brass, 1.4, 0.6);
  stud(c, tip.x + 0.1, tip.y - 2.4, 0.9);
  if (!o.back) {
    c.beginPath();
    c.moveTo(-1.9, -2);
    c.quadraticCurveTo(2.4, -3.6, 6.1, -2);
    c.quadraticCurveTo(6.7, 0.6, 5.4, 2.8);
    c.quadraticCurveTo(2.2, 4.3, -1, 2.8);
    c.quadraticCurveTo(-2.2, 0.6, -1.9, -2);
    c.closePath();
    inked(c, k.skin, 0.65);
    eyes(c, face, k, t);
  }
  if (o.lid) {
    // Pell's good pot lid, where a cheek used to be.
    idot(c, -4, 1, 2.5, "#c9d0dc", 2.5, 0.6);
    idot(c, -4, 1, 1.3, "#eef1f6", 1.3, 0.4);
    dot(c, -4, 1, 0.5, hue.ink);
  }
}

/** Something living, where it was not installed. */
export function drawSprout(c: Brush, x: number, y: number, bend: number, size = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(bend * 0.6);
  tube(c, hue.green, 0.6 * size, [0, 0.4, bend * 1.2, -2.6 * size], 0.35);
  for (const [a, fill] of [[-2.5, hue.green], [-0.6, hue.lime]] as const) {
    leaf(c, bend * 1.2, -2.6 * size, 4 * size, a + bend * 0.7, fill, 0.5);
    pen(c, 0.45);
  }
  c.restore();
}

/** Worn by charged and magnetized bodies, so you can tell from across the yard. */
function drawTopper(c: Brush, trait: "magnet" | "charged") {
  if (trait === "charged") return ipoly(c, hue.sun, [1.2, -6.4, -2.4, -1.4, 0, -1.6, -0.8, 1.6, 2.8, -2.8, 0.5, -2.7, 2.4, -6.4], 0.7);
  tube(c, hue.red, 2, () => {
    c.moveTo(-2.4, -4);
    c.lineTo(-2.4, -1.4);
    c.arc(0, -1.4, 2.4, Math.PI, 0, true);
    c.lineTo(2.4, -4);
  }, 0.6, "butt");
  for (const x of [-3.7, 1.1]) ibox(c, x, -5.4, 2.6, 1.7, 0.2, "#ffffff", 0.5);
}

export type RobotLook = {
  colors?: Colors;
  face?: Face;
  t?: number;
  /** Limbs that are not attached right now. */
  missing?: ReadonlySet<PartKind>;
  /** How far the helmet's tip is lagging behind the rest of it. */
  bend?: number;
  tall?: number;
  /** Seen from behind, for climbing. */
  back?: boolean;
  rebuilt?: boolean;
  topper?: "magnet" | "charged";
  /** 0–1 while the replicator assembles it. */
  assembled?: number;
};

const NONE: ReadonlySet<PartKind> = new Set();
/** Where each part flies in from, and when, while being printed. */
const arrivals = {
  legs: [0, 7, 0],
  torso: [0, -9, 0.12],
  near: [-13, -3, 0.3],
  far: [13, -3, 0.38],
  head: [0, -15, 0.46],
} as const;

/** The whole inspector in local space, facing +x, feet at the origin. */
export function drawRobot(c: Brush, pose: Pose, look: RobotLook = {}) {
  const k = look.colors ?? regalia,
    s = solve(pose),
    t = look.t ?? 0,
    face = look.face ?? "open",
    missing = look.missing ?? NONE;
  const part = (name: keyof typeof arrivals, draw: () => void) => {
    if (look.assembled === undefined || look.assembled >= 1) return draw();
    const [dx, dy, at] = arrivals[name];
    const q = clamp((look.assembled - at) / 0.32);
    if (q <= 0) return;
    const away = Math.pow(1 - q, 3);
    c.save();
    c.globalAlpha *= smooth(q * 1.6);
    c.translate(dx * away, dy * away);
    draw();
    c.restore();
  };
  const limb = (side: Side) =>
    part(side, () => {
      const arm = s.arms[side];
      if (missing.has(`${side}Arm`)) {
        // An empty shoulder still has its wiring.
        idot(c, arm.shoulder.x, arm.shoulder.y, 1.3, hue.ink, 1.3, 0.4);
        line(c, hue.sun, 0.5, [arm.shoulder.x, arm.shoulder.y, arm.shoulder.x - 1.2, arm.shoulder.y + 2]);
        line(c, hue.red, 0.5, [arm.shoulder.x, arm.shoulder.y, arm.shoulder.x + 0.6, arm.shoulder.y + 2.2]);
        return;
      }
      drawArm(c, arm, k, look.rebuilt && side === "near");
      if (look.rebuilt && side === "far") drawSprout(c, arm.shoulder.x + 0.8, arm.shoulder.y - 0.8, look.bend ?? 0, 0.8);
    });
  // A raised near arm goes behind the helmet so it never hides the face.
  const raised = !look.back && Math.cos(pose.nearArm) < -0.35;
  if (!look.back) limb("far");
  if (raised) limb("near");
  part("legs", () => {
    if (!missing.has("farLeg")) drawLeg(c, s.legs.far, k);
    if (!missing.has("nearLeg")) drawLeg(c, s.legs.near, k);
  });
  if (look.back) {
    // Arms are on the far side of the body when it faces the wall.
    limb("far");
    limb("near");
  }
  part("torso", () => drawRobe(c, s, k, pose.spread, !!look.back, face));
  part("head", () => {
    c.save();
    c.translate(s.head.x, s.head.y);
    c.rotate(s.tilt);
    drawHead(c, k, face, t, { back: look.back, lid: look.rebuilt, tall: look.tall, bend: look.bend });
    if (look.topper) {
      c.translate(0.2, mix(-7.4, -HAT, look.tall ?? 1));
      drawTopper(c, look.topper);
    }
    c.restore();
  });
  if (!look.back && !raised) limb("near");
  return s;
}

// ---------------------------------------------------------------- Loose limbs

/** A part on its own, centred on the origin and pointing down. */
export function drawPart(c: Brush, kind: PartKind, bend: number, k: Colors, toy = false) {
  if (kind === "bolt") return stud(c, 0, 0, 1.2);
  const reach = 3.6,
    a = { x: 0, y: -reach },
    b = { x: 0, y: 0 },
    end = { x: Math.sin(bend) * reach, y: Math.cos(bend) * reach };
  if (kind.endsWith("Arm")) drawArm(c, { shoulder: a, elbow: b, hand: end, angle: bend }, k, toy);
  else drawLeg(c, { hip: a, knee: b, ankle: { x: -end.x, y: end.y }, pitch: 0.2 }, k);
}

/** Which limbs an old body lost. Fixed by its attempt number, so it never changes. */
export function partsLost(b: { attempt?: number; pose?: string; trait?: string }): Set<PartKind> {
  const n = b.attempt ?? 0;
  if (b.trait === "spring") return new Set(["nearLeg", "farLeg"]);
  if (b.pose === "cube" && !b.trait) return new Set(["nearArm", "farArm", "nearLeg", "farLeg"]);
  if (!n || (b.trait && b.trait !== "charged")) return new Set();
  const lost = new Set<PartKind>();
  if (hash(n, 1) < 0.8) lost.add(hash(n, 2) < 0.5 ? "nearArm" : "farArm");
  if (b.pose === "flat" && hash(n, 3) < 0.4) lost.add(hash(n, 4) < 0.5 ? "nearLeg" : "farLeg");
  return lost;
}

export const bodyColors = (b: { tint?: string; trait?: string }): Colors => ({
  ...regalia,
  ...(tints[b.tint ?? "none"] ?? {}),
  ...(traitColors[b.trait as TraitId] ?? {}),
});

// ---------------------------------------------------------------- Old bodies

export type OldBody = {
  pose?: string;
  tint?: string;
  trait?: string;
  attempt?: number;
  squash?: number;
  anchored?: boolean;
  grounded?: boolean;
};
/** How much the limbs hang, and which way they are swinging. */
export type Slack = { dangle: number; swing: number };
const STILL: Slack = { dangle: 0, swing: 0 };
/** Helmets do not survive their owners at full height. Bodies have to stack. */
const DENTED = 0.12;

function lying(c: Brush, b: OldBody, k: Colors, s: Slack, t: number, topper: RobotLook["topper"]) {
  const n = b.attempt ?? 0;
  // On its back, head to the left. Gravity now points along -x.
  const down = (rest: number, extra: number) => mix(rest, -Math.PI / 2 + extra + s.swing, s.dangle);
  c.translate(10.2, -4.5);
  c.rotate(-Math.PI / 2);
  c.scale(0.8, 0.8);
  drawRobot(
    c,
    {
      ...REST, hipY: 0.2, lean: 0, head: mix(-0.08, -0.4, s.dangle),
      nearArm: down(mix(-0.9, -0.2, hash(n, 5)), 0.2), nearElbow: mix(0.2, 0.9, hash(n, 6)),
      farArm: down(mix(0.7, 1.7, hash(n, 7)), -0.1), farElbow: mix(0.3, 1.1, hash(n, 8)),
      nearLeg: down(-0.05, 0.5), nearKnee: mix(0.15, 0.3, s.dangle),
      farLeg: down(mix(0.3, 1.1, hash(n, 9)), 0.8), farKnee: mix(0.6, 1.5, hash(n, 9)) * (1 - s.dangle * 0.7),
    },
    { colors: k, face: n % 3 ? "crossed" : "off", missing: partsLost(b), bend: s.swing, tall: 0.6, topper, t },
  );
}

function slumped(c: Brush, b: OldBody, k: Colors, s: Slack, t: number, topper: RobotLook["topper"]) {
  c.scale(0.77, 0.77);
  const sway = s.swing;
  drawRobot(
    c,
    {
      ...REST, hipX: -0.6, hipY: 1.3, lean: 0.2, head: 0.34 + sway * 0.4,
      nearArm: 0.1 + sway, nearElbow: 0.08, farArm: 0.16 + sway, farElbow: 0.12,
      nearLeg: 0.62, nearKnee: 1.05, farLeg: 0.7, farKnee: 1.0,
    },
    { colors: k, face: "off", missing: partsLost(b), bend: 0.6 + sway, tall: DENTED, topper, t },
  );
}

function headstand(c: Brush, b: OldBody, k: Colors, s: Slack, t: number, topper: RobotLook["topper"]) {
  c.scale(0.74, -0.74);
  c.translate(0, 28.6);
  const flop = s.swing;
  drawRobot(
    c,
    {
      ...REST, hipY: 0, lean: 0, head: 0.06, spread: 0.7,
      nearArm: -2.5 + flop, nearElbow: 0.5, farArm: 2.5 + flop, farElbow: -0.5,
      nearLeg: -1.15 + flop, nearKnee: 1.1, farLeg: 1.05 + flop, farKnee: -1.2,
    },
    { colors: k, face: "crossed", missing: partsLost(b), tall: DENTED, topper, t },
  );
}

/** Everything it was, in a convenient size. */
function cube(c: Brush, k: Colors) {
  ibox(c, -5, -9.8, 10, 9.6, 1.2, k.brass, 0.9);
  poly(c, k.robe, [-4.5, -3.6, -1, -4.6, 1.6, -3.4, 4.5, -4.2, 4.5, -0.8, -4.5, -0.8]);
  line(c, hue.ink, 0.5, [-4.6, -3.6, -1, -4.6, 1.6, -3.4, 4.6, -4.2]);
  line(c, k.light, 0.9, [-4, -9, 3.8, -9]);
  c.save();
  c.translate(-2, -6.8);
  c.rotate(0.1);
  c.scale(0.78, 0.78);
  c.beginPath();
  c.roundRect(-1.4, -2, 7.4, 5, 1.6);
  inked(c, k.skin, 0.7);
  eyes(c, "crossed", k, 0);
  c.restore();
  medal(c, 2.6, -2, 1.6, 0.15);
  stud(c, -3, -2, 0.9);
}

function spring(c: Brush, k: Colors, squash: number, s: Slack, t: number) {
  const height = mix(6, 2, squash);
  ibox(c, -6.2, -1.9, 12.4, 1.9, 0.9, hue.red, 0.7);
  for (const x of [-3.2, 3.2])
    tube(c, hue.sun, 1.1, () => {
      for (let i = 0; i <= 40; i++) {
        const f = i / 40;
        c.lineTo(x + Math.sin(f * TAU * 3) * 2.3, -1.9 - f * height + Math.cos(f * TAU * 3) * 0.55);
      }
    }, 0.5);
  c.translate(0, -height - 6.6);
  const hang = 0.5 + squash * 0.9;
  for (const side of [-1, 1]) {
    const shoulder = { x: side * 5, y: 3.6 },
      a = side * hang + s.swing,
      elbow = { x: shoulder.x + Math.sin(a) * 2.2, y: shoulder.y + Math.cos(a) * 2.2 };
    drawArm(c, { shoulder, elbow, hand: { x: elbow.x + Math.sin(a * 0.3) * 2, y: elbow.y + Math.cos(a * 0.3) * 2 }, angle: a }, k);
  }
  c.scale(0.86, 0.86);
  drawHead(c, k, squash > 0.2 ? "joy" : "open", t, { tall: 0.25, bend: s.swing - squash * 0.5 });
}

function flat(c: Brush, k: Colors) {
  // Rolled out like dough: boots at one end, helmet at the other.
  for (const y of [-3.6, -1.9]) ibox(c, 13.6, y, 5.4, 1.6, 0.7, k.boot, 0.6);
  ibox(c, -7, -4, 21.6, 4, 0.8, k.robe, 0.8);
  for (const x of [-3.4, 2, 7.4, 12]) {
    dot(c, x, -2, 2.1, hue.brassLight, 1.3);
    c.beginPath();
    c.ellipse(x, -2, 2.1, 1.3, 0, 0, TAU);
    pen(c, 0.45);
    line(c, hue.ink, 0.6, [x - 1.1, -2, x + 1.1, -2]);
  }
  c.beginPath();
  c.moveTo(-6.4, -0.1);
  c.lineTo(-5.6, -4.6);
  c.quadraticCurveTo(-13, -5.4, -18, -3.4);
  c.quadraticCurveTo(-19.6, -1.6, -18, -0.1);
  c.closePath();
  const g = c.createLinearGradient(0, -5, 0, 0);
  g.addColorStop(0, k.light);
  g.addColorStop(1, k.brass);
  inked(c, g, 0.8);
  c.beginPath();
  c.roundRect(-13.6, -3.7, 6.2, 2.8, 1.3);
  inked(c, k.skin, 0.55);
  for (const x of [-12, -9.2]) line(c, hue.ink, 0.7, [x - 0.8, -2.4, x + 0.8, -2.4]);
  for (const x of [-15.6, -17.4]) stud(c, x, -2, 0.7);
}

function balloon(c: Brush, k: Colors, s: Slack, t: number) {
  // Stubby limbs behind the bulge, paddling.
  for (const [x, y, rest] of [[-6.4, -6.5, -1.2], [6.4, -6.5, 1.2], [-3, -2.4, -0.4], [3, -2.4, 0.4]]) {
    const a = rest + s.swing * 0.8 + Math.sin(t / 14 + x) * 0.14,
      tip = { x: x + Math.sin(a) * 4, y: y + Math.cos(a) * 4 };
    tube(c, k.limb, 1.3, [x, y, tip.x, tip.y], 0.55);
    idot(c, tip.x, tip.y, 1.4, y > -4 ? k.boot : k.skin, 1.4, 0.5);
  }
  idot(c, 0, -8.6, 8.5, k.robe, 8, 0.9);
  c.save();
  c.beginPath();
  c.ellipse(0, -8.6, 8.5, 8, 0, 0, TAU);
  c.clip();
  dot(c, -3.6, -4.6, 8, k.robeDark, 5);
  dot(c, 1, -9.6, 7.6, k.robe, 6.6);
  for (const [x, y, r] of [[-5.6, -5.4, 2.2], [5.4, -5, 2.2], [0, -2.6, 2.2], [-6.6, -11, 1.9], [7, -11, 1.9]]) medal(c, x, y, r, 1, x / 9);
  c.restore();
  line(c, "#ffffff", 1.1, [-4.6, -13.4, -2.8, -15]);
  c.save();
  c.translate(-0.4, -11.4);
  c.scale(0.74, 0.74);
  drawHead(c, k, "joy", t, { tall: 0.35, bend: s.swing });
  c.restore();
  ipoly(c, k.brass, [-1.6, 0.6, 1.6, 0.6, 0.5, -1.2, -0.5, -1.2], 0.6);
}

/** An old body. Its property picks the silhouette, and its pose and tint show for the rest. */
export function drawBody(c: Brush, x: number, feetY: number, b: OldBody, t: number, reduced: boolean, slack: Slack = STILL) {
  const k = bodyColors(b),
    n = b.attempt ?? 0;
  const topper = b.trait === "magnet" || b.trait === "charged" ? b.trait : undefined;
  if (b.trait === "charged") glow(c, x, feetY - 7, 22, "150,230,255", reduced ? 0.7 : 0.66 + Math.sin(t / 9) * 0.14);
  c.save();
  c.translate(x, feetY);
  const flip = n % 2 === 1;
  if (flip) c.scale(-1, 1);
  const s = flip ? { ...slack, swing: -slack.swing } : slack;
  c.save();
  if (b.trait === "spring") spring(c, k, (b.squash ?? 0) / 12, s, t);
  else if (b.trait === "flat") flat(c, k);
  else if (b.trait === "balloon") {
    if (!b.grounded && !reduced) c.translate(0, Math.sin(t / 18 + n) * 0.8);
    balloon(c, k, s, reduced ? 0 : t);
  } else if (b.pose === "cube") {
    cube(c, k);
    if (topper) {
      c.translate(0, -10);
      drawTopper(c, topper);
    }
  } else if (b.pose === "upright") slumped(c, b, k, s, t, topper);
  else if (b.pose === "upside") headstand(c, b, k, s, t, topper);
  else lying(c, b, k, s, t, topper);
  c.restore();
  if (b.tint === "leafy") for (const [lx, a] of [[-3, -0.4], [0.6, 0.2], [3.6, 0.5]]) drawSprout(c, lx, -8, a, 0.9);
  if (b.trait === "charged" && !reduced) {
    // Little arcs that hop around the body.
    const beat = Math.floor(t / 4) + n * 7;
    for (let i = 0; i < 2; i++) {
      const ax = -8 + hash(beat, i) * 16,
        ay = -2 - hash(beat, i + 5) * 13,
        points = [ax, ay];
      for (let j = 1; j < 4; j++) points.push(ax + (hash(beat + j, i) - 0.5) * 7, ay - j * 1.7);
      line(c, hue.cobalt, 1.3, points);
      line(c, "#ffffff", 0.6, points);
    }
  }
  if (b.trait === "magnet" && b.anchored)
    for (let i = 0; i < 2; i++) {
      const r = 10.5 + i * 2.6 + (reduced ? 0 : (t / 14) % 2.6);
      c.globalAlpha = 0.9 - i * 0.35;
      for (const a of [0, Math.PI]) {
        c.beginPath();
        c.arc(0, -7, r, a - 0.5, a + 0.5);
        pen(c, 0.9, hue.red);
      }
      c.globalAlpha = 1;
    }
  c.restore();
}
