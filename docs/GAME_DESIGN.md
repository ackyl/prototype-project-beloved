# Project Beloved — Every Death is a Toll

## Concept

**Status:** v0.3 slice implemented: one block, 25 authored deaths and *Every Death Leaves a Tool*, the body-property sandbox. In December 2026 the premise, writing, art and music were redone around quality assurance and one visual style. Earlier versions are listed in [History](HISTORY.md).
**Hook:** a quality assurance robot tests a neighbourhood by dying of it, and every body it leaves behind becomes a new tool.
**Genre:** Dreamlike sandbox platformer. Dry workplace comedy, with something wrong underneath.
**Platform:** Landscape browser play with keyboard or touch controls.

A small robot in ceremonial brass has a work order: test the block until something fails. So far it's always the robot. A replicator prints a replacement each time, and the old body stays exactly where it fell. Each death is filed as a defect, closed for a bad reason, and never fixed. The order is addressed to "Beloved". It isn't signed. The handwriting looks like the robot's own.

## Design pillars

**Pillars**

1. **Dying is the job, and it's funny.** Each new way to die is a small discovery. It earns a defect report with a severity, the inspector's notes and a verdict, for example: *"Ducks act as a group and feel nothing. Closed: Restructured."*
2. **Your past is physical, and useful.** Every body stays. You can grab it, throw it, stack it, or use it as a doorstop, a counterweight or a ladder. Some deaths leave a body with a property (springy, flat, charged, magnetized, inflated) that changes what it can do anywhere in the block. Death is a way of making tools, and some deaths are only reachable with the tools earlier deaths made.
3. **Colleagues who notice.** Four residents react to your deaths, remember them and slowly change how they treat you. They also know more than they say.
4. **A dream that is slightly off.** The forest is huge, calm and beautiful, and everybody treats it as an ordinary place of work. Unease comes from small wrong details, never from threat or gore.
5. **Endless by design.** There is no fail state. Completing the Defect Board is the long goal. The rebuild lands partway through, and play continues afterwards.

**Humour**

Dry and bleak, for adults. The jokes come from work: performance, meetings, sign-off, disposal. Deliver them flat and let the horror be administrative. Mild swearing only ("hell", "crap"), and rarely. No innuendo, no gore, no jokes about a real person or group. The robot is competent, tired and polite about it.

**Tone guardrail**

Deaths are slapstick, environmental and specific to this city: trams, compactors, ducks, fryers, solar mirrors. They never imitate real-world self-harm methods, such as ropes, pills or blades. The robot dies because testing goes wrong, never because it wants to stop existing. Keep that line clear, since the humour is bleak.

## Core loop

Explore the block, try a new stunt, respawn at the replicator, and check the Defect Board for hints. Look at each machine and ask what it would do to a body, carry the bodies it makes somewhere else, and combine them to reach new setups. Talk to neighbours as their reactions change.

## Every death leaves a tool

**Creative anchor:** what if every death permanently expanded the possibilities of the playground?

- **Properties, not keys.** A property is a physical rule that applies to any body that has it, in any place: any spring bounces, any charged body powers any socket, any magnetized body sticks to any scrap metal. No body opens one particular door.
- **Machines make and change bodies.** A machine kills the robot and leaves a body with a property, or works on an old body you carry to it: the service station tightens springs, the power strip charges, the tram and the vending machine flatten, the crane magnetizes what it carries, Bas's tyre pump inflates, and the compactor squashes any property out of a body.
- **Several answers.** The loft, the fire escape balcony, the crow's nest and the power line can each be reached in more than one way: the lift, a spring, stuck magnets, stacked bodies, or a balloon in the fan's updraft.
- **Progression is understanding.** There is no skill tree, currency or crafting menu. The Defect Board's *Reusable remains* shelf records each property the first time it turns up, with the body and one sentence.
- **Onboarding.** The first property is a few steps from spawn: the robot's own service station tightens its knee springs until they go *sproing*. The fire escape's lower flight has rusted off just outside the door, so the springy body has an obvious use within a minute.

## Playable scope

**The slice: one block**

A small playable area, about 4–5 screens wide and 3 screens tall. The level is a hand-authored tilemap, not procedural, so that the death setups can be designed.

| Area | Contents |
| --- | --- |
| **The Building**, a 3-floor walk-up | **Ground:** the robot's flat, with the **Replicator pod** where you respawn, the robot's **service station** (it tightens knee springs) and the **Defect Board**, a corkboard of reports. **Floor 2:** neighbours' flats and a shared stairwell with a ladder. **Roof:** solar panels, Juniper's planters, a water tank, an antenna and Juniper's garden. |
| **The Street** | Auntie Pell's noodle cart, a tipsy vending machine, a market power strip, a tram line with a stop, laundry lines strung between buildings, a canal where old bodies float, a fire escape with a rusted-off lower flight, and a tin shack whose west wall is scrap metal. |
| **The Scrapyard** | Bas's yard, with a magnet crane, a trash compactor and the solar mirror array. **Bas's loft** sits over the first scrap pile with his tyre pump; a dead freight lift climbs to it and runs off any charged body on its socket pad. The **yard fan** blows an updraft past the gantry and the **crow's nest**, where a lever runs the crane, and on into the sky. |

**Neighbours**

| Name | Who | Role in play | Role in the rebuild |
| --- | --- | --- | --- |
| **Auntie Pell** | Runs the noodle cart. Feeds you anyway, and remembers your usual, which you don't have. | Sets up kitchen deaths. Hands out crumbs for the ducks. | Gives her good pot lid. |
| **Rook** | Audit. A kid with a notebook, always lowercase, who writes down how you break. | Gives hints for untested slots. | Gives the arm off a desk robot. Asks about record zero. |
| **Bas** | Disposal. The grumpy scrapyard keeper. | Runs the crane, the compactor, the lift and the fan. Carts away your oldest plain bodies, and fetches bodies stuck out of reach if you ask twice. | Has been feeding your bodies into the replicator. |
| **Juniper** | A rooftop gardener. Calm about everything. | Runs the irrigation and the planters. | Grows your new shoulder. |

Their lines are short and state-driven. They change with the attempt count, specific deaths and twist progress. There are no dialogue trees.

**The rebuild**

1. After 12 unique deaths the replicator runs low: *"Replicator feedstock low."* Bas says he's nearly out of you.
2. The next death has no ding. The screen goes dark, and you hear the four of them rebuild you from their own things, a little too easily. Juniper says "Like last time." Bas says "We don't say 'last time'."
3. You wake mismatched: a pot-lid cheek, a toy arm, a sprouting shoulder. These changes are permanent and cosmetic. Rook tells you not to check the board.
4. The board has a new record, **#000 [ withheld ]**: *"Reported by: you. Filed eleven years before you were installed. Closed: do not reopen."*

Nobody explains it. Play continues, and the neighbours' lines slip more often.

## The secret

Something is going on underneath the job. **The answer has not been decided or disclosed.** It belongs to the project's author. Do not write an explanation into the game, and do not add a clue that settles it, until they have.

The clues already in the game, so that a future answer can be checked against all of them:

| Where | Clue |
| --- | --- |
| Work Order (guide) | Addressed to "Beloved", unsigned, in handwriting like yours |
| Defect Board, #000 | You reported it, eleven years before you were installed |
| Pell | You "always sit there". She knows your usual, says you used to eat, and thinks the cheek looked better on you "before, too". The ducks ask for you by serial number. A charged body hums "the old tune". She says "You remembered" about a crate she only just asked for, and keeps your bowls warm because she "always" does. |
| Rook | On volume nine of the notebook, and won't discuss one to eight. Doesn't know who writes the test plan. There is an "upstairs" that didn't expect to be known about. |
| Bas | Says he has carted off 212 more of you than you have died. Bodies go into the hopper "like it knew the way". Somebody "always has" done the recycling. |
| Juniper | The big tree is older than the block and has your serial number in the middle. The sun is good today: "They've done it very well." Your shoulder "took straight away this time". |
| The dark | "Like last time." |
| The sky | It has a top, and it felt painted (#25, Moved to the Cloud). Bas says the horizon "peels" and the sky is "closer than it looks". |

The robot never comments on any of it. Keep this table in step with [neighbours.ts](../src/game/data/neighbours.ts), [twist.ts](../src/game/twist.ts) and [deaths.ts](../src/game/data/deaths.ts).

## Presentation

A live corner of the block, drawn with the game's own art, opens the game beside **Clock in** and a short **How to play** section. There is one visual style: a giant dappled forest in ink outlines, with rooms that are always night. The music is an original slow waltz, *Regression Waltz*. See [Visual direction](VISUAL_DIRECTION.md).

## Out of scope

Combat, enemies, health bars, timers or any fail state, procedural levels, dialogue trees, crafting trees or menus, skill trees, currency or shops, roguelike structure, multiple districts, online features and accounts.

## Success criteria

1. Walking, jumping and throwing feel good with nothing dying.
2. A new player discovers their first death within about 30 seconds, and their first corpse-based death without being told.
3. Players laugh at defect reports and go back to check hints on the Defect Board.
4. After the rebuild, at least one playtester has a theory, and it is not the same as another playtester's.
5. After the rebuild, players keep hunting for the remaining deaths.
6. Players carry a transformed body somewhere it was not made and use it there, and find at least one solution nobody wrote down.
