import { TWIST_AT, TWIST_DARK_TICKS } from "./balance";
import { respawn, uniqueDeaths } from "./death";
import type { NeighbourId } from "./level/level";
import { emit, type Game } from "./state";

// The turn in the story, in two steps:
//   1. After TWIST_AT unique deaths, the replicator runs low on feedstock.
//   2. The next death has no ding. In the dark, the neighbours rebuild you
//      from their own things, a little too easily.
// Afterwards one record on the board is older than you are. Nothing explains
// it: the clues are kept in docs/GAME_DESIGN.md, and so is the fact that the
// answer has not been decided.

/** Lines heard in the dark, and when (ticks into the dark). */
export const DARK_LINES: { at: number; who: NeighbourId; text: string }[] = [
  { at: 40, who: "bas", text: "That's it. Hopper's empty. There's no more of them to put in." },
  { at: 120, who: "pell", text: "Then we use what we've got. Here. My good pot lid." },
  { at: 200, who: "rook", text: "take the arm off my desk robot. it only ever waved." },
  { at: 280, who: "juniper", text: "The shoulder wants something living in it. Hold it still. Like last time." },
  { at: 360, who: "bas", text: "We don't say \"last time\". ...Fire it up." },
];

/** Called after every death. */
export function afterDeath(g: Game) {
  if (g.twist === 0 && uniqueDeaths(g) >= TWIST_AT) {
    g.twist = 1;
    g.twistAttempt = g.attempts;
    emit(g, { type: "twist", step: 1 });
    emit(g, { type: "speech", who: "bas", text: "Feedstock's low. I'm nearly out of you. Try not to do anything stupid. ...Stupider." });
  } else if (g.twist === 1 && g.attempts > g.twistAttempt) {
    // This death is the one without a ding.
    g.twist = 1.5;
    g.phase = "twist";
    g.phaseTicks = 0;
    emit(g, { type: "twist", step: 2 });
  }
}

export function updateDark(g: Game) {
  if (g.phase !== "twist") return;
  for (const line of DARK_LINES)
    if (g.phaseTicks === line.at) emit(g, { type: "speech", who: line.who, text: line.text });
  if (g.phaseTicks >= TWIST_DARK_TICKS) {
    g.twist = 2;
    g.rebuilt = true;
    respawn(g);
    emit(g, { type: "speech", who: "rook", text: "you're back. you've been out for... a normal amount of time. don't check the board." });
  }
}
