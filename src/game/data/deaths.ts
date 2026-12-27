// The Defect Board: a hand-written registry. Each death has a trigger predicate
// over a DeathEvent. The first matching entry wins, so specific combinations
// sit above the general causes they refine. Some deaths leave a body with a
// physical property (see traits.ts): death as a way of making tools.

import type { TraitId } from "./traits";

export type Cause =
  | "fall"
  | "tram"
  | "compactor"
  | "fryer"
  | "canal"
  | "bonk"
  | "vending"
  | "power"
  | "solar"
  | "drip"
  | "kindness"
  | "pigeons"
  | "zipline"
  | "powerline"
  | "bored"
  | "planted"
  | "springs"
  | "inflator"
  | "skyward";

export type CorpsePose = "upright" | "flat" | "upside" | "cube";
export type CorpseTint = "none" | "fried" | "wet" | "zapped" | "melted" | "rusty" | "leafy";

export type DeathEvent = {
  cause: Cause;
  /** Tiles fallen, for falls. */
  fall: number;
  /** What lifted the inspector before the fall, if anything. */
  lifted: "crane" | null;
  /** Carrying an old body at the moment of death. */
  holdingCorpse: boolean;
  /** For bonks: what landed on the inspector, and how many bonks in a short window. */
  bonkKind: "corpse" | "prop" | null;
  bonks: number;
  /** Neighbours who could see the death. */
  watchers: number;
  /** Thrown up by a spring-loaded body before the fall. */
  launched: boolean;
  /** For bonks: the body that landed had been thrown up by a spring. */
  bonkLaunched: boolean;
};

export type DeathId =
  | "gravity"
  | "tram"
  | "compacted"
  | "fried"
  | "canal"
  | "vending"
  | "overclocked"
  | "solar"
  | "crane"
  | "rusted"
  | "kindness"
  | "pigeons"
  | "clothesline"
  | "selfInflicted"
  | "twoForOne"
  | "stairway"
  | "groupHug"
  | "bored"
  | "embarrassment"
  | "plant"
  | "woundUp"
  | "overshot"
  | "returnToSender"
  | "hotAir"
  | "weatherBalloon";

export type DeathDef = {
  id: DeathId;
  /** Board number, 1–25. */
  n: number;
  name: string;
  /** The card's punchline. */
  joke: string;
  /** What the inspector writes in the notes field. */
  note: string;
  /** How the report was closed. Nothing has ever been fixed. */
  verdict: string;
  /** Rook's hint for a locked slot. */
  hint: string;
  /** Severity as rated by Rook, out of five. */
  stars: number;
  secret?: boolean;
  /** Needs old bodies to set up. */
  corpses?: boolean;
  /** Awarded alongside another death rather than instead of it. */
  bonus?: boolean;
  pose: CorpsePose;
  tint: CorpseTint;
  /** The property the body is left with, if any. */
  trait?: TraitId;
  match: (e: DeathEvent) => boolean;
};

/** In board order. Matching order is MATCH_ORDER below. */
export const DEATHS: DeathDef[] = [
  {
    id: "gravity",
    n: 1,
    name: "Gravity Compliance",
    joke: "Fell off the roof to confirm there was a ground. There was.",
    note: "Ground present in all tested locations.",
    verdict: "Works as designed",
    hint: "the roof has an edge. nobody's signed it off. just saying.",
    stars: 2,
    pose: "flat",
    tint: "none",
    match: (e) => e.cause === "fall",
  },
  {
    id: "tram",
    n: 2,
    name: "Mind the Gap",
    joke: "The tram was on time. First thing all day that was.",
    note: "Trams do not brake for staff.",
    verdict: "Won't fix: tram is senior to you",
    hint: "the tram doesn't brake for staff. stand on the track and get that in writing.",
    stars: 3,
    pose: "flat",
    tint: "none",
    trait: "flat",
    match: (e) => e.cause === "tram",
  },
  {
    id: "compacted",
    n: 3,
    name: "Reduced Footprint",
    joke: "Management asked for a smaller footprint. Here.",
    note: "I am 40% more portable and 100% less employed.",
    verdict: "Shipped",
    hint: "bas's compactor. stand under it. it's basically a meeting room.",
    stars: 3,
    pose: "cube",
    tint: "none",
    match: (e) => e.cause === "compactor",
  },
  {
    id: "fried",
    n: 4,
    name: "Deep Fried",
    joke: "Golden, crisp, and still on the clock.",
    note: "Fryer oil runs at 180 degrees. So, briefly, did I.",
    verdict: "Known issue: delicious",
    hint: "pell's cart has a very hot pot and no lid. that's two findings already.",
    stars: 3,
    pose: "upright",
    tint: "fried",
    match: (e) => e.cause === "fryer",
  },
  {
    id: "canal",
    n: 5,
    name: "Not Waterproof",
    joke: "The brochure said “water resistant”. The brochure was written by sales.",
    note: "Submersion rating: no.",
    verdict: "Documentation updated",
    hint: "the canal. walk in. the brochure says you'll be fine.",
    stars: 2,
    pose: "flat",
    tint: "wet",
    match: (e) => e.cause === "canal",
  },
  {
    id: "vending",
    n: 6,
    name: "Vending Dispute",
    joke: "It took the money, then the tester.",
    note: "The machine considers the matter closed. It is lying on it.",
    verdict: "Escalated",
    hint: "shake the drinks machine. keep shaking. it escalates.",
    stars: 4,
    pose: "flat",
    tint: "none",
    trait: "flat",
    match: (e) => e.cause === "vending",
  },
  {
    id: "overclocked",
    n: 7,
    name: "Overclocked",
    joke: "For one second you were very, very good at your job.",
    note: "Peak output achieved. Peak lasted one second.",
    verdict: "Performance issue",
    hint: "the power strip by the building. plug yourself in. read nothing first.",
    stars: 3,
    pose: "upright",
    tint: "zapped",
    trait: "charged",
    match: (e) => e.cause === "power",
  },
  {
    id: "solar",
    n: 8,
    name: "Burnout",
    joke: "Worked until you melted. HR calls it “engagement”.",
    note: "Tolerance for sunlight: high. Tolerance for this job: found it.",
    verdict: "Reclassified as passion",
    hint: "stand where all of bas's mirrors point. stay late.",
    stars: 4,
    pose: "upright",
    tint: "melted",
    match: (e) => e.cause === "solar",
  },
  {
    id: "crane",
    n: 9,
    name: "Crane Game",
    joke: "Picked up, carried, dropped. Like a project.",
    note: "I was magnetic for eleven seconds. It was nice to be wanted.",
    verdict: "Dropped from scope",
    hint: "the yard magnet picks up anything metal and lets go of it later. be metal.",
    stars: 4,
    pose: "flat",
    tint: "none",
    trait: "magnet",
    match: (e) => e.cause === "fall" && e.lifted === "crane",
  },
  {
    id: "rusted",
    n: 10,
    name: "Long-Term Support",
    joke: "Stood under a drip until the end of your service life.",
    note: "Everything is water damage if you wait.",
    verdict: "End of life",
    hint: "juniper's leaky pipe on the roof. stand under it. bring nothing to do.",
    stars: 2,
    pose: "upright",
    tint: "rusty",
    match: (e) => e.cause === "drip",
  },
  {
    id: "kindness",
    n: 11,
    name: "Crushed by Kindness",
    joke: "Helped a colleague. Never again, medically speaking.",
    note: "Kindness has a load limit. It is seven bowls.",
    verdict: "Won't fix: she means well",
    hint: "pell needs a crate at her cart. she will be so grateful. watch out.",
    stars: 5,
    pose: "flat",
    tint: "none",
    match: (e) => e.cause === "kindness",
  },
  {
    id: "pigeons",
    n: 12,
    name: "Duck Acquisition",
    joke: "They took you over. Then they let you go.",
    note: "Ducks act as a group and feel nothing.",
    verdict: "Restructured",
    hint: "get crumbs off pell. scatter them outside. hold still while the ducks discuss you.",
    stars: 5,
    pose: "flat",
    tint: "none",
    match: (e) => e.cause === "pigeons",
  },
  {
    id: "clothesline",
    n: 13,
    name: "Fast Track",
    joke: "The washing line ends at a sign. So did you.",
    note: "There is one way to move quickly here, and it is down.",
    verdict: "Road map item",
    hint: "the washing line runs from the roof to the tram stop. it has no brakes and neither do you.",
    stars: 4,
    pose: "upside",
    tint: "none",
    match: (e) => e.cause === "zipline",
  },
  {
    id: "selfInflicted",
    n: 14,
    name: "Self-Assessment",
    joke: "Hit on the head by your own past work.",
    note: "My earlier output carries more weight than expected.",
    verdict: "Assigned to: you",
    hint: "throw an old you straight up. then review it from underneath.",
    stars: 4,
    corpses: true,
    pose: "flat",
    tint: "none",
    match: (e) => e.cause === "bonk" && e.bonkKind === "corpse",
  },
  {
    id: "twoForOne",
    n: 15,
    name: "Batch Processing",
    joke: "Crushed two units in one cycle. Efficiency is up. Morale is a cube.",
    note: "Two of me fit in the space for one. Please do not tell Facilities.",
    verdict: "Duplicate",
    hint: "carry an old you into the compactor. hold on to it.",
    stars: 5,
    corpses: true,
    pose: "cube",
    tint: "none",
    match: (e) => e.cause === "compactor" && e.holdingCorpse,
  },
  {
    id: "stairway",
    n: 16,
    name: "Career Ladder",
    joke: "Climbed over your former selves to reach the top. It was a live wire.",
    note: "The view from the top is 11,000 volts.",
    verdict: "Promoted, posthumously",
    hint: "the power line over the street is too high for one of you. so use several.",
    stars: 5,
    corpses: true,
    pose: "upright",
    tint: "zapped",
    trait: "charged",
    match: (e) => e.cause === "powerline",
  },
  {
    id: "groupHug",
    n: 17,
    name: "Team Building",
    joke: "Three of you showed up. All of them landed.",
    note: "There is no “I” in team. There were four of me.",
    verdict: "Attendance was mandatory",
    hint: "get three old yous to land on you at once. it's called alignment.",
    stars: 5,
    corpses: true,
    pose: "flat",
    tint: "none",
    match: (e) => e.cause === "bonk" && e.bonks >= 3,
  },
  {
    id: "bored",
    n: 18,
    name: "Idle Timeout",
    joke: "Stood still for three minutes. The system assumed the worst and was right.",
    note: "Doing nothing is fatal. It is also most meetings.",
    verdict: "Session expired",
    hint: "do nothing. for three whole minutes. you'll be great at it.",
    stars: 3,
    secret: true,
    pose: "upright",
    tint: "none",
    match: (e) => e.cause === "bored",
  },
  {
    id: "embarrassment",
    n: 19,
    name: "Stakeholder Demo",
    joke: "It failed live, in front of everyone who matters.",
    note: "Works on my machine. I am the machine.",
    verdict: "Presented as intended",
    hint: "fail where all four of us can see it. we'll clear our calendars.",
    stars: 5,
    secret: true,
    bonus: true,
    pose: "flat",
    tint: "none",
    match: (e) => e.watchers >= 4,
  },
  {
    id: "plant",
    n: 20,
    name: "Put Down Roots",
    joke: "Juniper watered you. You did not grow as a person. Or a plant.",
    note: "Photosynthesis is not supported on this model.",
    verdict: "Feature request",
    hint: "juniper's planter has room for one more. get in. it's the only benefits package here.",
    stars: 4,
    secret: true,
    pose: "upright",
    tint: "leafy",
    match: (e) => e.cause === "planted",
  },
  {
    id: "woundUp",
    n: 21,
    name: "Wound Too Tight",
    joke: "The dial went to eleven. The knees went to the ceiling.",
    note: "Under enough tension, I am the one who gives.",
    verdict: "Stress test: passed",
    hint: "your own service station tightens knee springs. it does not know when to stop. who does.",
    stars: 3,
    pose: "upright",
    tint: "none",
    trait: "spring",
    match: (e) => e.cause === "springs",
  },
  {
    id: "overshot",
    n: 22,
    name: "Exceeded Targets",
    joke: "You beat the target by four storeys. The target was the floor.",
    note: "Growth is easy. It is the landing that gets audited.",
    verdict: "Rounded down",
    hint: "bounce off a springy you and hold jump all the way. do not plan the landing.",
    stars: 4,
    corpses: true,
    pose: "flat",
    tint: "none",
    match: (e) => e.cause === "fall" && e.launched,
  },
  {
    id: "returnToSender",
    n: 23,
    name: "Return to Sender",
    joke: "You threw yourself away. You were returned as undeliverable.",
    note: "I cannot get rid of me. I have tried the post.",
    verdict: "Reopened",
    hint: "throw an old you onto a springy you. then stand where it comes down.",
    stars: 5,
    corpses: true,
    pose: "flat",
    tint: "none",
    match: (e) => e.cause === "bonk" && e.bonkLaunched,
  },
  {
    id: "hotAir",
    n: 24,
    name: "Full of Hot Air",
    joke: "Inflated to 40 PSI. Rated for 30. Promoted immediately.",
    note: "I have never felt so light, or had so little in me.",
    verdict: "Overstated",
    hint: "bas keeps a tyre pump in his loft. use it on yourself. getting up there is your problem.",
    stars: 4,
    pose: "upright",
    tint: "none",
    trait: "balloon",
    match: (e) => e.cause === "inflator",
  },
  {
    id: "weatherBalloon",
    n: 25,
    name: "Moved to the Cloud",
    joke: "Everyone said to move to the cloud. It's cold and nobody answers.",
    note: "The sky has a top. I touched it. It felt painted.",
    verdict: "Migrated",
    hint: "hold a floaty you over bas's big fan. the fan has to be on. then stop arguing with it.",
    stars: 5,
    corpses: true,
    pose: "flat",
    tint: "wet",
    match: (e) => e.cause === "skyward",
  },
];

export const deathById = Object.fromEntries(DEATHS.map((d) => [d.id, d])) as Record<DeathId, DeathDef>;

/** Specific combinations first. Bonus deaths are matched separately. */
const MATCH_ORDER: DeathId[] = [
  "twoForOne",
  "groupHug",
  "crane",
  "returnToSender",
  "selfInflicted",
  "overshot",
  ...DEATHS.filter((d) => !d.bonus).map((d) => d.id),
];

export function classify(e: DeathEvent): DeathDef | null {
  for (const id of MATCH_ORDER) if (deathById[id].match(e)) return deathById[id];
  return null;
}

export function bonusFor(e: DeathEvent): DeathDef[] {
  return DEATHS.filter((d) => d.bonus && d.match(e));
}

/** Pose, tint and paperwork for a cause that matched nothing on the board. */
export const UNCATALOGUED = {
  pose: "flat" as CorpsePose,
  tint: "none" as CorpseTint,
  name: "Not Reproducible",
  joke: "You died, but not in a way anyone can use.",
  note: "Regular death. No findings.",
  verdict: "Not a bug",
};

/** Everything the player can find, in board order. */
export const BOARD = DEATHS;
