import type { NeighbourId } from "../level/level";
import { BOARD, deathById, type DeathId } from "./deaths";
import { TRAITS, type TraitId } from "./traits";

// The four residents. Lines are short and chosen from game state: how many
// runs, which defects, and whether you have been rebuilt. No dialogue trees.
// Now and then one of them says slightly too much. The list of those is in
// docs/GAME_DESIGN.md; keep the two in step.
export const NEIGHBOURS: Record<NeighbourId, { name: string; short: string }> = {
  pell: { name: "Auntie Pell", short: "Pell" },
  rook: { name: "Rook", short: "Rook" },
  bas: { name: "Bas", short: "Bas" },
  juniper: { name: "Juniper", short: "Juniper" },
};

/** What the talk lines can see of the game. */
export type TalkState = {
  attempts: number;
  board: Partial<Record<DeathId, { count: number }>>;
  carted: number;
  /** The rebuild: 0 before it, 1 while feedstock is low, 2 after it. */
  twist: number;
  /** How many times you have talked to this neighbour. */
  talks: number;
  hasCrumbs: boolean;
  /** Body properties discovered so far. */
  traits?: TraitId[];
  /** Old bodies lying around the block. */
  bodies?: number;
  /** Whether a dead you is currently running Bas's lift or fan. */
  lift?: boolean;
  fan?: boolean;
};

const pick = (lines: string[], n: number) => lines[n % lines.length];
const has = (s: TalkState, id: DeathId) => !!s.board[id];
const found = (s: TalkState) => BOARD.filter((d) => s.board[d.id]).length;
const knows = (s: TalkState, t: TraitId) => !!s.traits?.includes(t);

export function talk(id: NeighbourId, s: TalkState): string {
  switch (id) {
    case "pell":
      if (s.twist === 2)
        return pick(
          [
            "That cheek was my good pot lid. It looks better on you. It did before, too.",
            "Eat something. I know you can't. Humour me. You used to.",
            "I made your usual. You don't have a usual. Forget I said that.",
          ],
          s.talks,
        );
      if (s.twist === 1) return "Bas has been round asking for pots. He only asks for pots when it's bad.";
      if (!s.hasCrumbs && s.talks === 0)
        return "New unit, is it? You look thin. Here, crumbs. They're for the ducks. The ducks are not your friends.";
      if (has(s, "fried") && s.talks % 3 === 1)
        return "You were in my fryer again. I threw out the batch. Most of the batch. Anyway, lunch is half price.";
      if (s.attempts >= 10 && s.talks % 3 === 2)
        return `${s.attempts} of you now. I've stopped laying places. It was getting to be a wake.`;
      if (knows(s, "flat") && s.talks % 4 === 1)
        return "That flat one of you makes a lovely tray. I'd ask permission, but you were very dead about it.";
      if (knows(s, "balloon") && s.talks % 4 === 3)
        return "One of you floated past at breakfast. I waved. It had the same expression you've got now.";
      return pick(
        [
          "Noodles? Suit yourself. You always sit there and say no. ...You've sat there once. Of course you have.",
          "My cart could use a crate, if you're passing. I'm very grateful to people. It's caused injuries.",
          "Is it a good job, quality assurance? No, don't answer. I can see your face. It's that bit there.",
          "More crumbs. The ducks have been asking about you. By serial number.",
        ],
        s.talks,
      );
    case "rook": {
      if (s.twist === 2)
        return pick(
          [
            "there's an entry on your board i didn't write. it's in your handwriting. i'm sure it's fine.",
            "i asked upstairs about record zero. they asked how i knew there was an upstairs.",
            "your new arm waved at me this morning. you were asleep. do you sleep?",
          ],
          s.talks,
        );
      const next = BOARD.find((d) => !s.board[d.id] && !d.bonus);
      if (s.attempts === 0) return "you're the new tester. i'm audit. you break, i write it down. neither of us gets paid. go on.";
      if (!next) return "that's all of them. every defect in the book. nobody's ever finished the book. what the hell do we do now.";
      if (s.traits?.length && s.talks % 4 === 3)
        return s.traits.length >= 5
          ? "springy, flat, buzzy, clingy, floaty. you've become a full set of office supplies. five stars."
          : `you're reusing your own remains now. ${s.traits.length} kind${s.traits.length > 1 ? "s" : ""} so far. ${TRAITS[s.traits[s.traits.length - 1]].nickname} is my favourite. don't tell the others.`;
      if (s.attempts >= 6 && s.talks % 5 === 4)
        return "notebook's nearly full. this is volume nine. don't ask about one to eight.";
      return pick(
        [
          `that's ${found(s)} of ${BOARD.length} defects. next on the test plan: ${next.hint}`,
          `your last report was a bit "robot falls over". try harder: ${next.hint}`,
          `i don't make the test plan. i don't know who does. ${next.hint}`,
        ],
        s.talks,
      );
    }
    case "bas":
      if (s.twist === 2)
        return pick(
          [
            "Every one of you went back in that hopper. Went in easy, too. Like it knew the way.",
            "Don't look at me like that. Somebody has to do the recycling. Somebody always has.",
            "That left arm's off a desk toy. Pay grade's about the same.",
          ],
          s.talks,
        );
      if (s.twist === 1) return "Feedstock's low. I'm out of you. Try not to do anything stupid. ...Stupider.";
      if (s.carted > 0 && s.talks % 2 === 0)
        return `I've carted off ${s.carted + 212} of you. ...${s.carted}. I meant ${s.carted}. Long week.`;
      if (s.lift && s.talks % 3 === 1)
        return "First useful thing you've done here, running my lift. Well. Your corpse did it. Give it a raise.";
      if (s.fan && s.talks % 3 === 2)
        return "Fan's on. Anything light goes straight up. Anything stupid goes with it. That's you, that is.";
      if (knows(s, "magnet") && s.talks % 4 === 3)
        return "Your magnet one's stuck to my fence again. Leave it. It's the only thing here with any commitment.";
      return pick(
        [
          "Don't touch the compactor. ...Unless it's for work. Then I never saw you.",
          "The magnet picks up anything metal. I've filed a complaint. It picked that up too.",
          "Lift to my loft's been dead for years. Runs off a battery, or anything with enough buzz left in it.",
          "Mirrors are for the solar still. Not for standing in. Last one who stood in it said it was \"quite nice, actually\".",
          "You again. Which one are you? Doesn't matter. I only do disposal.",
        ],
        s.talks,
      );
    case "juniper":
      if (s.twist === 2)
        return pick(
          [
            "Your shoulder's sprouting. It took straight away this time.",
            "Things grow back here. I've never found out what they're growing back from.",
          ],
          s.talks,
        );
      if (has(s, "rusted") && s.talks % 2 === 1) return "You made excellent compost. Very rich in iron. The tomatoes taste of overtime.";
      if (knows(s, "spring") && s.talks % 3 === 2) return "Bouncy. Like a seedling in spring. That was a joke. It's the only one I get.";
      if ((s.bodies ?? 0) >= 15 && s.talks % 3 === 0) return `${s.bodies} of you lying about. I've started putting little labels in. They all say the same thing.`;
      if (s.attempts >= 4 && s.talks % 6 === 5)
        return "The big tree's older than the block. I counted the rings. There's a serial number in the middle. It's yours.";
      return pick(
        [
          "Sun's good today. They've done it very well.",
          "Mind the drip. It's for the tomatoes, not you. You'd only rust, and then I'd have to be sad.",
          "The planter's got room for one more, if you're looking to put down roots. No interview.",
          "That washing line goes all the way to the tram stop. Fast way down. Nobody's complained. Nobody's been able to.",
          "Every body you leave is good for something. Compost. A ladder. A warning.",
        ],
        s.talks,
      );
  }
}

const TRAIT_REACTIONS: Record<NeighbourId, Partial<Record<TraitId, string>>> = {
  pell: { flat: "Oh, love. You're all... admin.", balloon: "Don't float off! Take a bowl with you.", charged: "You're humming, dear. It's the old tune, too." },
  rook: { spring: "boing. severity: funny.", magnet: "clingy. four stars.", balloon: "you've been inflated. like the budget." },
  bas: { magnet: "Now you'll stick to my yard forever. Marvellous.", charged: "Don't leave that one near my lift battery. ...Actually, do.", flat: "Flat. Stacks better, at least." },
  juniper: { spring: "Bouncy. Don't put it near the greenhouse.", balloon: "Light as a dandelion clock. And about as employable.", charged: "Lovely glow. Keep it off the tomatoes." },
};

/** A neighbour who saw a death says something about it. */
export function reaction(id: NeighbourId, death: DeathId | null, attempt: number, trait?: TraitId | null): string {
  const special = trait ? TRAIT_REACTIONS[id][trait] : undefined;
  if (special && attempt % 2 === 1) return special;
  const name = death ? deathById[death].name : null;
  const lines: Record<NeighbourId, string[]> = {
    pell: ["Oh, sweetheart.", "Not over the food, love.", "I'll put the kettle on. For me.", "That one looked like it hurt. Did you put that in the report?"],
    rook: [
      name ? `${name.toLowerCase()}. severity: fatal. priority: low.` : "not reproducible. doesn't count.",
      "closed as expected behaviour.",
      "ooh. that's going on the board.",
    ],
    bas: ["That's coming out of your deposit.", "I'll get the cart.", "Hell's sake. Mind the paintwork."],
    juniper: ["Back to the earth. Well, the pavement.", "Mulch.", "You'll grow back. You do."],
  };
  return lines[id][attempt % lines[id].length];
}
