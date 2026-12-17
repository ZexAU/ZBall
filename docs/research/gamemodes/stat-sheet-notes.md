# Player stat sheet: CJ's observations

Notes on the player stat sheet mock (https://claude.ai/artifact/MY97rouZrubmDW8348F5ET, 17 Dec 2026). CJ is exploring it
and listing what he sees; each observation is recorded here in his words with this room's notes. Research only: what
becomes work is the Mediator's call.

## 1. "Out of reach for his body" applies to skills, not only athletics (17 Dec)

CJ: "i really like the potential physical sections with "out of reach for his body". needs some refining of course, but
that applies really well to the build making. example, a 7 foot 4 long arm person can never be the GOAT in 3 point
shooting. this prevents truly unstoppable archetypes. similarly, short players can never dunk in some cases, and not
well in most cases, so their dunk stats can be "out of reach" as well."

Notes:

- **What exists.** The game already caps four athletic ratings by height from real data (`src/limits.js`,
  `ratingCeiling` in `src/ratings.js`; `docs/physical-limits.md`): speed, quickness, vertical and strength. CJ's point
  extends the same idea to skill ratings, so every rating can have a body cap.
- **Dunking has the data.** `docs/physical-limits.md` already works out who can dunk: the hand must reach 0.18 m over
  the rim (3.23 m); about 44% of combine players at 1.85 m can, 10% at 1.75 m, 1% at 1.65 m, and about 1.64 m is the
  shortest a record jump can manage. So a dunking cap by height, wingspan and vertical can be derived, not invented:
  below the line dunking is out of reach, just above it only a low ceiling.
- **Three-point shooting needs a source first.** Very tall, long-armed players are rarer as elite shooters, but the
  cause (release consistency, mechanics, selection) and the size of the effect need data before a number goes in (the
  repo's rule: no number without a source). Possible sources: three-point percentage and volume by height in NBA data,
  free-throw percentage by height (a cleaner skill measure, no defence). Until then it is a proposal with no curve.
- **The principle.** It is the "body gates everything" rule (proposed principle 10, waiting for CJ) applied to builds:
  a body sets the ceiling of every rating, so no build is the best at everything. It also gives the build menu the same
  "out of reach" hatching for skills as the sheet shows for athletics.
- **A design choice to settle later:** a hard ceiling (cannot exceed) or a soft one (costs more past the line, as the
  rating budget already does with prices). The sheet shows a hard ceiling; the build menu might prefer soft.
