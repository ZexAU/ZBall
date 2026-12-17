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
- **Hard or soft ceiling:** settled by CJ (observation 2): soft.

## 2. Soft caps, for gameplay rather than realism (17 Dec)

CJ: "soft cap is a good idea. let's players make a wemby if they want to while sacrificing a lot more to make it happen,
instead of having an all rounder. but the concept isn't about realism, we know that elite tall shooters exist, brook
lopez, wemby, dirk, but there needs to be gameplay implications, otherwise a meta becomes, our shooters must be 8 foot
wingspan 3 point shooters, because you can't outpace that scoring. and that forces the other team to play 8 foot shot
blockers. which forces another team to have really fast players. and eventually the game becomes rock paper scissors"

Notes:

- **Decided: soft caps.** Past the line his body sets, a rating keeps rising but costs much more of the build budget, so
  a tall elite shooter is possible and pays for it everywhere else. The rating budget's prices (`docs/rating-budget.md`)
  are where this lives: the price of a rating point grows with how far past the body's line it is.
- **The purpose is balance, not realism.** So the soft-cap curve is a design lever (a slider, per principle 7), not a
  number that needs a real-world source. The body still sets where the line sits; how steep the cost past it is a tuning
  choice, measured by its effect on play.
- **What it must prevent:** a dominant build (everyone makes the same 8-foot-wingspan shooter), and the chain of counters
  CJ describes, where each answer to the last meta becomes the next meta until builds only beat each other in a cycle.
  The goal is many viable builds, each good at something and paying for it, and no build that every team must have or
  must answer.
- **It can be measured.** The Paper League's pool runner, and later the game's headless runs, can test it directly:
  random builds under the budget with the soft caps on, then (a) value by build kind (does one kind come out on top
  everywhere?), (b) the spread of value across kinds (many viable, or few?), and (c) for fixed teams of different kinds,
  whether results form a cycle (A beats B, B beats C, C beats A: the rock-paper-scissors CJ wants to avoid). Turning the
  cost curve up or down and watching those three numbers is how the curve gets tuned.

## 3. Personality barely changes how a player performs, as in the NBA (17 Dec)

CJ: "also one of our observations noticed that personalities don't matter much. i think we can see the same thing in the
NBA. we have foul baiting hot heads like doncic who are elite players because they're good, their personality does
nothing but get a few extra fouls a night and get on peoples nerves, i can't imagine he'd be a much different player
without those traits"

Notes:

- **The research agrees.** The player-model report (section D, findings 1 to 5): in athletes the Big Five predict
  performance only weakly (a meta-analysis of 18 studies, 4,101 athletes: only conscientiousness, r = .18, and
  extraversion, r = .15, predict it at all; Yang et al. 2024). Personality matters more for development over years,
  practice volume, burnout, fouls, coachability and team climate than for a single game.
- **So the Paper League's near-zero price for personality (run 1) is the right answer for one game,** not a flaw to fix.
  Personality's job is elsewhere:
  - **Growth and career:** how fast he improves (drive, discipline, curiosity), how he ages, burnout, how long he lasts.
    This shows over seasons, not games: the growth runs (John A and John B, fixed against free tendencies) are where to
    measure it.
  - **Small, visible moments in a game:** CJ's example, a few extra fouls drawn or given, technicals, reactions, tilt
    after misses, a hot streak. Real but small, and part of the player's character on screen (the quirks on the sheet).
  - **Team climate:** the report's finding 5, where the weakest member and the spread matter more than the average
    (antisocial teammates lower cohesion and raise burnout). A season-level effect too.
- **Design consequence:** keep personality's in-game effects small and visible (quirks), and give it its real weight in
  growth, careers and team chemistry. A personality should never make a player much better or worse in one game.

CJ, a minute later: "or at the very least, the personality shaped the player he became, which we are locking in
independently of the personality, so it becomes secondary or backstory"

- So for a player made today, his ratings and tendencies already contain whatever his personality did to him in the past;
  they are generated independently (CJ, Q13), and personality acts only from here on: in growth, ageing, burnout,
  chemistry and the small visible moments above.
- A choice for later, not urgent: whether a generated player's backstory should be consistent with his personality
  (a "gym rat" generated close to his potential, a "coaster" far from it), or whether a mismatch is fine as character.
  Independent generation (Q13) means mismatches will happen unless generation reads the personality.

CJ: "yeah i think that goes into our career sims when we can get there. data collection over semi random scenarios and
notice if any trends stand out, then we can use that to guide the stats." Agreed, with three safeguards for that work:
find a trend on one batch and confirm it on a fresh one (with 7 traits, 3 motives and dozens of outcomes, some trends
will appear by chance); compare career shapes with real ones (ageing curves, career length); and keep personality's
effects about as large as the research finds (correlations of about .15 to .2 with performance), not larger.

CJ: "yeah i think we flood it with traits and motives. there's a million personality types, we can at least give it a
pool to play with. or run specific tests where the players change but the personality stays the same, see how that turns
out. so much potential for research"

- **A wide pool of traits and motives** for the career sims (it matches his earlier "room for 20 personalities, so dont
  lock in any specific amounts", growth.md). The more traits, the more chance trends: the confirm-on-a-fresh-batch rule
  above matters more, not less.
- **Two controlled designs, the mirror of each other:**
  - *Same personality, different players:* one personality copied onto many bodies and skill sets. What follows the
    personality everywhere is the personality's effect.
  - *Same player, different personalities* (John A and John B turned round): one player copied with many personalities,
    same team and league. The spread in his careers is what personality can do to one player.
  - Run together, they separate what a personality does from what the player was going to do anyway.

## 4. Does the data hold true, or does it only read back our own rules? (17 Dec)

CJ: "with the amount of games we can play, how likely is it that our data holds true to the player, and where might it
slip into us pushing it in a random direction just so the data moves. example, a personality player playing like their
personality and giving them perceives benefits from that. like a career focused three point specialist becomes an all
star three point specialist because his personality was positive"

Notes:

- **Chance is not the risk; the rules are.** With millions of games the noise is tiny (run 1: ±0.36 net per 100 per
  player). The risk is circularity: the simulator can only show what its rules allow. If a growth rule says "a driven
  player grows faster", the data will show driven players growing faster. That is the rule read back, not a finding.
- **Feedback loops make it worse.** A small built-in advantage compounds: he grows, plays more, gets more reps, grows
  more. Over ten seasons a 5% edge in a rule can become an all-star against a role player. The crab check already showed
  one such loop (tendencies follow what a player did, which follows his tendencies, so styles polarise).
- **Rules to keep it honest:**
  1. Label every effect as an **input** (a rule we wrote, with its size and its source) or an **output** (something
     measured that no rule states directly). Only outputs are findings. "Positive personality helps growth" is an input;
     "teams with one difficult player win less over a season", if no rule says so, would be an output.
  2. **Switch it off and compare.** Run with the personality effects at zero: the difference is exactly what our rule
     caused. A conclusion that only appears because of the rule is an assumption, not a discovery.
  3. **Size inputs from real data** (personality and performance correlate about .15 to .2) and check outputs against
     real shapes (how often a specialist becomes a star, career lengths, ageing curves). An output far outside the real
     shape means a rule or a loop is too strong.
  4. **Measure the amplification:** compare an effect's size going in (per game) with its size coming out (per career).
     A large gain is a loop to look at.
  5. **Vary the rule's strength** across a plausible range; keep only conclusions that hold across it.
- **What the simulator is for:** "if this rule is true, what follows?", and "does it break balance?". Whether the rule is
  true comes from real data. CJ's example becomes: if a career-focused personality adds this much growth, how many
  specialists become all-stars, and is that about as often as in the real world?

## 5. Everything laid out, depth on demand (17 Dec)

CJ, after the first blind review suggested cutting the sheet down: "yup that's the plan already, i just wanted all the
data laid out at once. essentially you'd hover a stat then press a button to see either the definition (hovering a
rating) or a deeper look (a personality trait)."

- The mock's over-full layout is for choosing, not the final screen. The final sheet shows a readable top layer; each
  stat, when hovered (pad: highlighted), offers a button for more: a **definition** for a rating, a **deeper look** for a
  personality trait (and, by the same pattern, for a tendency, an IQ field or a badge).

## 6. "Dunk monkey": a body the data says cannot exist (18 Dec)

CJ: "we didnt account for all the size things, so now dunk monkey is blowing teams out. 1.5m tall, 2.5m wingspan, 1.9m
vert"

Notes (against the NBA baseline, CJ's yardstick; numbers from `src/limits.js` and `docs/physical-limits.md`, read on
Animation 18 Dec):

- **Wingspan:** the repo's data says wingspan = height + 10.8 cm, spread 5.8 cm (`limitWingspan`, z clamped to -2.7 and
  +4.3, the most extreme measured players). At 1.50 m that is 1.61 m typical and about 1.86 m at the most extreme ever
  measured. 2.50 m is about 15 spreads above typical. The build menu lets wingspan run from 1.60 to 2.50 m whatever the
  height (`src/menu.js` 126, `src/gallery.js` 57): `limitWingspan` exists but the menu does not use it.
- **Reach:** the game's reach is 0.5 x height + 0.79 x wingspan, so this body stands with a 2.73 m reach: more than most
  centres, on a 1.50 m frame that also gets the short player's speed ceiling, light mass and quickness.
- **Vertical (corrected, CJ: "apologies, 157cm", with a screenshot of the build menu):** the menu shows 99, 157 cm. That
  is the cap working: 99 is the best dunk-equivalent vertical ever tested (1.22 m, `LIMIT_REC_V`), and the menu shows the
  raw jump height behind it (157 cm), not the dunk-equivalent number (`docs/physical-limits.md` already proposes showing
  the dunk-equivalent instead). Short players are not penalised on vertical, so 99 is allowed at 1.50 m.
- **Weight:** 38 kg at 1.50 m is a BMI of about 17; the data's typical for that height is about 55 kg (BMI 24.5,
  `limitMassTypical`). The menu does not hold weight to the height either.
- **The budget:** the screenshot shows overall 177 against the soft cap of 99, so this is a "special" far over the cap.
  The budget prices the build but does not stop it; in Practice that may be intended.
- **Height:** 1.50 m is below any NBA player (the shortest were about 1.60 m). Allowing it can be a deliberate departure,
  but then its proportions should still follow the data.
- **Why it wins:** every advantage of a small body (speed, quickness, low mass) plus every advantage of a long one
  (reach, blocks, dunks), with no cost for the combination. Exactly the "unstoppable archetype" CJ wants soft caps to
  prevent (observation 2).
- **The fix in CJ's terms:** wingspan, reach and vertical follow the height-based data, with soft caps past it (allowed,
  steeply more expensive), so an extreme body is possible but pays for it everywhere else. For the Mediator.
- **"Although it doesnt look like he jumps very high"** (CJ). A likely reason, not checked: the dunk take-off window
  (`docs/dunk-design.md`, T13) makes a dunk jump only as high as the dunk from that spot needs. With a 2.73 m standing reach
  the hand is almost at the rim already, so near the basket he needs a small hop; only a take-off from the far edge of his
  window uses the full vertical. Worth checking whether other jumps (a jump shot, a rebound, a block, a dunk from far out)
  reach the full height; if they also look low, that is a bug. A bug log of one such jump would show the apex height.

## 7. High flyers jump higher than they need to (18 Dec)

CJ: "gotcha, that was another point i needed to make. only as high as required isn't a very common trait for high flyers"

Notes:

- Today every dunk jumps only as high as it needs (`docs/dunk-design.md`, T13), which makes every player dunk like the
  most economical player in the league.
- Ways to make it a player's own, in the model's terms (proposals, none sourced yet):
  - **A tendency, "jump margin":** how much higher than needed he jumps, measured from his own play like every
    tendency. Some players skim the rim; high flyers clear it by a lot.
  - **Personality shapes it:** a high Spotlight leans to the showy jump (CJ's observation 3: personality shows in small,
    visible moments).
  - **A real reason to jump higher:** a defender near the rim. Extra height buys room over a contest at the cost of a
    later dunk and a longer time in the air, a visible counter rather than a die (principle 9).
- A data question before numbers go in: how much clearance real dunkers take over the rim (tracking or video
  measurements of hand height at the dunk), and how it differs between high flyers and others.
