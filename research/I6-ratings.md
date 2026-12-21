# I6: What ratings does a player need, and what is each in a body?

**For CJ (five lines):**
1. Every skill a pass, a steal, a catch, a shot or a block rests on can be turned into a body number (a time, a speed, a distance or an error): I found a real measurement for nine of them, and for most only the middle or the best end, not both.
2. Three new ratings are worth having: **Passing** (how fast the ball goes and how soon it leaves), **Release** (how quickly a shot goes up after the catch) and **Hands** (how soon a man's hands are ready for a pass), and Hands could stay inside Ball handling, as you said for fumbles. A fourth, **Hand speed** for steals, only pays once steals are decided by a moving hand rather than a timer.
3. Three of today's ratings are numbers more than bodies: **Rebounding** is not priced and only leans a jump toward the ball, **Block** also makes the hand thicker, and **Perimeter defence** mostly bends the defender's stick toward the right spot rather than making his feet quicker; each has a body meaning it could take instead (below).
4. Real reaction time is the same for basketball players and for anyone else; what good players have is reading the play early. So "reaction" should not be a body rating: reading belongs to a bot's IQ and, for you, to your own eyes.
5. In the game's own sim, a faster pass is worth about as much as dunking; a quicker hand on a steal is worth almost nothing as steals are built today, because there a steal is decided by how far the hand reaches, which is arm length, a body.

---

Detail for the Mediator below. Every number has an S id; the sources are listed at the end. "Authored" means no source: a choice, not a fact. I only counted and read; I watched nothing on screen. Game read and run only from the unpacked copy of main at 15955a0.

## 1. What I did and what I did not check

- Read `src/ratings.js`, `docs/rating-budget.md`, `docs/physical-limits.md`, `docs/design-principles.md`, `docs/DECISIONS.md`, `tools/rating-value.js`, and every place in `src/` that reads a rating (grep of `rate*` and `def*` rating keys, listed in section 2).
- Searched the web for the measurements in section 3 (about 35 searches and page reads). Most pages were read through a summariser; where only an abstract was read, it says so.
- Wrote and ran one script on the game's own headless sim (section 5, 340 games) and two that only do arithmetic. All in `ratings/`.
- **Not checked:** I did not read I2 to I4's reports (they run beside this one), so passing, on-ball and shot variables are from their briefs and my own sources; I did not open any 2K or other game data (I5, I8); I did not check how each rating is used by bots in 5v5 seats other than the one the sim drives (I1's job); nothing was watched in a browser.

## 2. Today's ratings, and what each is in a body now

From `src/ratings.js` and where `src/` reads each (game files at 15955a0).

| Rating | What it sets today (file:line) | A body or a number? |
|---|---|---|
| Height, wingspan, weight | Body sizes in metres and kg; reach = 0.5 h + 0.79 W (`docs/physical-limits.md` 2) | Body |
| Speed | Sprint speed m/s, jog follows (`src/ratings.js:49`) | Body (3/4 court sprint, S-combine) |
| Quickness | Accel and decel m/s² (`src/ratings.js:51`); its face is lane agility time (`ratings.js:24-26`) | Body, but the game's own lane drill barely moves with it (`docs/physical-limits.md` 4b: accel 30 to 48 changes the drill by 0.34 s) |
| Vertical | Take-off speed (`src/ratings.js:53`) | Body |
| Strength | Push force share of body weight (`src/contact.js:41,55`, `src/defender.js:206`) | Body (bench reps, weak proxy) |
| Three, mid, free, close | A log-odds make chance and a green width (`src/shotmodel.js:113-133`), read at `src/shooting.js:119`, `src/bot.js:166` | **Number.** Under 75 lowers the chance; over 75 widens the green. Not a body quantity |
| Dunk | Same log-odds for dunks (`src/shotmodel.js:153`, `src/finishing.js:539`); bots also gate dunk choice on it (`src/bot.js:1171`) | Number |
| Ball handling | Speed kept through a dribble move, 2 % of the loss per point over 75 (`src/stance.js:249-256`, `handleCostPerPoint`), and how long a crossing ball is exposed to a poke (`handleExposePerPoint`) | Half body (speed kept), half clock (poke time) |
| Block | Read time after a shot starts, 0.28 s at 0 to 0.12 s at 99 (`src/defender.js:303`), after which a late jump (a person's press or a bot's) rises quicker to catch up (`src/defender.js:295-301`); **hand thickness 6 cm to 12 cm** (`src/defender.js:559`); a contest multiplier 0.4 to 1.0 (`src/defender.js:586`) | Read: head. Hand thickness: a body that grows with a skill rating. Contest: a number |
| Perimeter defence | Slide speed in L2 stance ±10 % (`src/defender.js:492`); **the L2 stay-in-front stick assist** (`src/defender.js:540-554`, read from `def.input`, which is a pad, a remote or a bot's `defence()`, `src/players.js:347`; bots hold L2 too, `src/bot.js` defenceMove `protect: l2`); contest and closeout multipliers (`src/defender.js:586-588`) | Mostly an input bend and numbers; slide ±10 % is the only body part |
| Rebounding | Leans a jump toward the ball, `reboundAssist` (`src/reach.js:235`, `src/player.js:139`, `src/defender.js:349`) | Assist; **priced at 0** (`costRebound: 0`, `src/tuning.js:200`) |

No passing, catching, steal, hand-speed or release rating exists. Passes all fly at `passSpeed` 13 m/s with a 0.07 s wind-up (`src/tuning.js:146,153`); the 13 has no source in the file. Pokes land after a fixed 0.25 s dwell inside a fixed 0.8 m (`src/tuning.js:587-588`), the same for every defender, whatever his arm.

## 3. The skills, measured in real people

One row a skill. "Spread" is from an ordinary to the best player where a source gives it. "In a body" is the quantity a rating would set.

| Skill (interaction) | How it is measured | Ordinary to best | In a body | Sources |
|---|---|---|---|---|
| Pass speed (pass) | Radar or video on a chest (push) pass | Youth national players 11.8 m/s rested, 11.1 m/s tired; no adult elite study found | Ball speed, m/s | S-pass-fatigue |
| Pass mix and long passes (pass) | Match video; film of long passes | Chest 39.9 %, one-hand baseball 20.9 %, overhead 18.2 %, bounce 21 % of passes (150 top-level games); peak hand speed 10 to 14 m/s on long overarm fast-break passes (3 U18 players) | Ball speed by kind | S-izzo, S-shafe |
| Pass execution time (pass) | IMU on wrist, time of the pass | Experienced 16-year-olds 19 % quicker on a chest pass than novices; no absolute time read | Wind-up, s | S-q-pass |
| Pass accuracy (pass) | Target tests; no study with an angle error found | Experienced far more accurate on hard passes (behind-the-back accuracy factor +109 %), no raw numbers | Aim error, deg | S-q-pass; shooting proxy S-slegers |
| Disguise (pass vs a reader) | Reaction time with a head fake | A head fake costs the reader 22 ms (11 to 42 ms; 63 ms on a poor view); basketball players no less fooled overall | Delay to the defender's read, ms | S-headfake, S-headfake-exp |
| Hands ready (catch) | Simple and located-light reaction time | Players 292 ± 59 ms, non-players 286 ± 54 (no difference); located light 507 vs 464 ms (no difference) | Time to hands up, s | S-rt-null; CJ M169 0.2 s |
| Hand timing (catch, swipe) | Hitting a moving ball | Skilled cricket and table tennis about 4 ms sd; untrained 5 to 6 ms; at least 100 ms before a moving hand can change course | Timing error, ms; correction delay | S-smeets |
| Hand speed (steal, poke, deflection) | Peak fist speed in a straight punch (no basketball swipe study found) | Junior boxers 6.32 ± 0.42 m/s, elite 7.16 ± 0.48 | Peak hand speed, m/s | S-punch (proxy) |
| Steals and deflections (outcome, not a body) | Play-by-play and tracking | League about 1.3 steals and 2.5 deflections per player per 40 min; season leaders 3.1 to 4.75 steals per 100 possessions | (outcome to check against) | S-deflect, S-stl100 |
| Reading the play (every defence) | Predicting a free throw from the shooter's body | Pros predict earlier and better than coaches with equal viewing; no ms read | Head: how early a read starts | S-aglioti |
| Tracking many men (vision) | 3D multiple-object tracking | High vs low level differ only at 6 targets (η²p 0.30) | Head | S-3dmot-cn |
| Dribble speed (on ball) | Dribble deficit: sprint or cut with the ball minus without | Pro handball players lose 6.4 to 7.8 % (0.14 s over 10 m); basketball dribble and sprint times correlate 0.64 to 0.82, deficit independent of sprint | Speed kept with the ball, % | S-dd-handball (proxy), S-dd-u10 |
| Eyes off the ball (on ball) | Eye tracking | Better young footballers look at the ball 3 % of the time vs 11 % (trend, 11 children) | Head and hands | soccer only, not used |
| First step, slides (on ball defence) | Lane agility, T-test, reactive shuttle | Lane: drafted guards 11.1 ± 0.45, centres 11.9 ± 0.63; record 9.97 (game); reactive shuttle 3.0 ± 0.2 s (2.3 to 3.7); T-test NCAA D1 8.92 ± 0.30 | Accel, slide speed | S-combine-hands, S-combine10y, S-cod-review |
| Shot release consistency (shot) | Release speed and angle, shot to shot | Speed sd 0.05 to 0.13 m/s, which tracks makes (r = -0.96 threes, -0.88 free throws); angle sd 0.8 to 1.6 deg, weaker (r = -0.41, -0.69) | Release speed error, m/s | S-slegers |
| Shot results (shot) | Box score | League FT 78.3 %, 3P 36.0 %; FT leaders 92 to 94 % a season | (outcome to check against) | S-bref-league, S-ftlead |
| Release time (shot) | Sensor ball, catch to release | NBA average about 0.60 s, Curry about 0.40 s, amateurs often over 1.0 s | Time, s | S-release-spalding (maker's blog) |
| Block (shot) | Height, reach, vertical (combine) | Already in the game's limits | Body (already) | `docs/physical-limits.md` |
| Rebound (rebound) | Tracking: where rebounds fall, who gets them | No number read (the Sloan paper abstract only; Northwestern blog found no link from shot length to defensive rebound distance) | Body + position | S-sloan-reb (abstract), S-nw-reb |
| Hand size (catch, palm) | Combine hand length and width | Guards 21.2 cm long, centres 23.6; **drafted and undrafted do not differ** | Body | S-combine-hands |
| Strength (contact, post, box-out) | Bench reps at 84 kg | 8.8 ± 4.7 reps in ten years of drafted players | Push force | S-combine10y; game uses brief 4 |

Three things the measurements say plainly:

- **Simple reaction does not separate players from anyone** (S-rt-null, and the game's own brief 1c, `docs/physical-limits.md` 4b "reaction ... not capped"). What separates them is starting earlier from cues (S-aglioti) and being fooled a little less often (S-headfake-exp). A "reaction" rating on a body would be a number with no real spread behind it.
- **Shooting skill is release consistency**, and the speed of the release more than its angle (S-slegers). This is a body quantity the game can already use: the meter grade sets an aim spread (`docs/design-principles.md` 1, 4).
- **Hand size does not separate drafted from undrafted players** (S-combine-hands). It is a body number to show, not one to price.

## 4. A set of ratings, each a body quantity

Printed by `node ratings/rating-scale.js --md`. 75 = competent, 99 = best measured, 50 = ordinary. Linear between anchors (25 points below 75, 24 above), as `src/ratings.js` does for speed and quickness.

| Rating | In the body | 50 | 75 | 99 | Sources (S ids) | What it would set |
|---|---|---|---|---|---|---|
| Hands (catch) | hands-ready time after the passer begins | 0.26 s | 0.20 s | 0.12 s | 50: S-rt-null, one sd of reaction slower (authored use of the sd); 75: CJ, M169/M170; 99: authored, about 1.3 sd faster | M170 fumble window, M169 hands-out start |
| Ball handling | dribble deficit | 12 % | 7 % | 3 % | 75: S-dd-handball (proxy); 50, 99: authored | speed kept through moves, poke exposure, dribble speed cap |
| Passing | chest-pass ball speed, wind-up shortened in proportion | 10.5 m/s | 11.8 m/s | 13.5 m/s | 75: S-pass-fatigue rested; 50: below its tired 11.1 (authored margin); 99: authored | passSpeed and passWindup per passer |
| Pass accuracy (only if kept apart) | aim error at release, sd | 2.5° | 1.6° | 0.8° | 75, 99: S-slegers (shots, proxy); 50: authored | an aim error on passes: none exists today (rule question, section 6) |
| Release (shot) | catch to release | 0.75 s | 0.60 s | 0.40 s | 75: NBA average, 99: Curry (S-release-spalding); 50: authored | shooterRelease fill time (`src/shooting.js`; design principle 4 names it) |
| Shooting: three, mid, free | release speed sd shot to shot | 0.13 m/s | 0.09 m/s | 0.05 m/s | 50 and 99: worst and best of S-slegers; 75: authored, between | the aim spread a grade gives, in place of the make-chance log-odds |
| Close, dunk | hand delivery wobble at the rim (DECISIONS: "a wobble with its own slider") | none found | | | none found | as today's decided design (M49, M50) |
| Hand speed (steals) | peak hand speed of a reach or swipe | 5.6 m/s | 6.3 m/s | 7.2 m/s | 75: junior boxers, 99: elite boxers (S-punch, punches as proxy); 50: authored | defPokeTime and botStealStrike; a hand at a pass in a lane |
| Block | how early the jump is read | 0.20 s | 0.16 s | 0.12 s | the game's own line (`src/tuning.js:562-563`), its 0.12 s cites anticipation (S-aglioti) | blockRead(). But see "head, not body" below |
| Quickness (takes in perimeter slide) | lane agility time | 11.62 s | 11.12 s | 9.97 s | the game's (brief 4, `docs/physical-limits.md` 4b) | accel and decel today; proposed: defSide too |
| Speed, vertical, strength, height, wingspan, weight | as today | | | | as today | as today |

Where two can be one:

- **Hands into Ball handling.** CJ already tied the fumble time to handles (DECISIONS row 82, M170: "based on handles rating"). One "ball in your hands" rating keeps the list short. The world says they are different (a big man can catch well and dribble badly), so I would keep them one now and split only if bigs fumble more in the sim than a big man does. **Recommendation: one, as CJ said.**
- **Perimeter defence into Quickness.** Its one body part is slide speed, and lane agility, already Quickness's anchor, is a test of slides and backpedals (S-cod-review). The rest of it is a stick assist (people and bots alike, when they hold L2) and two contest multipliers.
- **Pass accuracy into Passing.** One "Passing" rating could set speed, wind-up and aim error together. Two would let a man throw hard and wild; nothing I found says passers differ that way. **Recommendation: one.**
- **Free throws into Mid-range.** The game already treats a free throw as a mid-range shot on its own rating (`src/shooting.js:116`). Real FT% and 3P% are different columns in every box score, so I would keep them apart; this one is CJ's taste.

Ratings that would do nothing, or nothing a body does not already do:

- **Rebounding** as it stands: height, reach, vertical, strength and where a man stands decide a rebound; the rating only leans the jump (an assist) and costs nothing. Either drop it, or make it a body quantity: how fast a man gets off the floor the second time (no source found), or let Hands cover the catch in traffic.
- **A reaction rating**: no real spread (S-rt-null). For bots, reading is IQ (`docs/iq-spec.md` 9, 9b, 15); for a person, his own eyes.
- **Hand size** as a priced rating: no difference between drafted and undrafted (S-combine-hands). Keep it as a body number if anything (palming, a bigger catch area).
- **Block's read part**, by the same logic as reaction: it is how early a man reads, which is head. What is body in a block is already height, reach and vertical. Block's hand thickness (6 to 12 cm, `src/defender.js:559`) is a body that grows with a skill, which the rules do not allow ("nothing faster, higher or luckier than a body could be"). Today the read works for people and bots alike, by quickening a late jump (section 6). **Keeping it is CJ's choice.**

## 5. Pricing a new rating

### The method today

`docs/rating-budget.md`: cost = weight × ((rating − 25) / 74)^1.5, weights set so a point at 75 costs in proportion to its value in points per possession (PPP), measured in half-court 1v1 by `tools/rating-value.js`. A new rating needs a value, which needs the rating to exist in the game. None does. So I priced each through the slider it would move, which does exist (`ratings/price-proxy.js`):

| New rating | Slider it would move | Steps | Mode |
|---|---|---|---|
| Hand speed | `defPokeTime` | 0.30 / 0.25 / 0.20 s | half-court 1v1, 40 games a step, 10 min |
| (reach, a body number) | `defPokeReach` | 0.70 / 0.80 / 0.90 m | same |
| Read (to price IQ, not a rating) | `defReaction` | 0.25 / 0.20 / 0.15 s | same |
| Passing | `passSpeed` | 11 / 13 / 15 m/s | 5v5 full court, 20 games a step |

These sliders are global: they change both sides at once. So I read the value as the change in the game's PPP when every defender (or passer) has it, which is what facing one such defender costs an offence. This differs from rating-value.js, which moves one side's build and reads the margin.

### Results

`node ratings/price-proxy.js <game> --games 40 --minutes 10 --five 20` (340 games, 43 min on 4 cores, seeds 1000+ for 1v1 and 2000+ for 5v5, the same seeds for every step), then `node ratings/price-new.js <game> price-proxy-result.json`. Raw output: `ratings/price-proxy-result.json`, `ratings/price-new-output.txt`.

| Slider | Step | Game PPP (±SE) down / default / up | Turnovers a possession down / default / up |
|---|---|---|---|
| defPokeReach (1v1) | 0.70 / 0.80 / 0.90 m | 1.333 (0.013) / 1.351 (0.014) / 1.287 (0.016) | 0.068 / 0.069 / 0.107 |
| defPokeTime (1v1) | 0.30 / 0.25 / 0.20 s | 1.363 (0.014) / 1.351 / 1.348 (0.015) | 0.067 / 0.069 / 0.068 |
| defReaction (1v1) | 0.25 / 0.20 / 0.15 s | 1.374 (0.013) / 1.351 / 1.348 (0.017) | 0.063 / 0.069 / 0.063 |
| passSpeed (5v5) | 11 / 13 / 15 m/s | 0.873 (0.029) / 0.890 (0.027) / 1.011 (0.024) | 0.436 / 0.439 / 0.385 |

Turned into a price (value per rating point × today's cost per point of value, see below):

| Would-be rating | Value of the whole step (offence PPP, ±SE) | Value per rating point near 75 | Weight at 99 by the method | Compare today |
|---|---|---|---|---|
| Passing (11 to 15 m/s; 0.071 m/s a point) | +0.138 (±0.037) | 0.0024 PPP | **12.2** | like Dunking 12.5, Quickness 12.5 |
| Hand speed (dwell 0.30 to 0.20 s; mapping authored: dwell = 0.25 s × 6.3 / hand speed) | +0.015 (±0.021): **inside the noise** | 0.0002 PPP | 1.1 | below Strength 5 |
| Read (defReaction 0.25 to 0.15 s; spread as blockRead's 0.16 s over 99 points) | +0.026 (±0.021): inside the noise | 0.0004 PPP | 2.1 | below Strength 5 |
| Poke reach (a body number, per cm) | +0.046 (±0.021) over 20 cm | 0.0023 PPP a cm | (a body number: not a rating) | Wingspan is priced 0.47 a cm today |

What the numbers say (counting only; I watched none of these games):

- **A faster pass is worth a lot, and only above today's speed.** 11 to 13 m/s changed nothing (−0.017, inside the noise); 13 to 15 m/s gave +0.12 PPP and 5 fewer turnovers in 100 possessions. A guess: at 13 m/s the passes that are picked off or reach a man too late are the ones a faster ball beats. I2 and I9 should say whether that is what happens.
- **How far a hand reaches matters; how soon it lands does not.** 10 cm more poke reach took 0.06 PPP off the offence and raised turnovers from 7 to 11 in 100 possessions; a 0.1 s quicker poke changed nothing measurable. So in the game as it is, a steal is decided by reach, which is a body (arm length), and a hand-speed rating would do little **unless pokes are rebuilt around the hand** (today the dwell is a clock, `src/defender.js:432-452`). Priced now, Hand speed would be the cheapest rating in the game. If poke reach followed the arm (wingspan), wingspan's value would rise: about 0.0023 PPP a cm of reach.
- **Reading earlier is worth little in 1v1 as built** (+0.026 ± 0.021 for 0.1 s). Relevant to DECISIONS A4 (does IQ cost budget points): measured this way, not much.
- Noise: the SEs above treat the games as independent; the seeds are the same across steps, so the true error of a difference is likely smaller. I did not run a paired test. 20 5v5 games is few.
- Not checked: the 5v5 game turns the ball over on **44 % of possessions** at default settings (0.439 a possession), against 14.5 turnovers in about 99 possessions in the NBA (S-bref-league). Every 5v5 price here sits on that. That is I1's ground; I note it because it may decide what any passing value means.

### The method's own scale does not match its table

`ratings/price-new.js` reads today's weights from `src/tuning.js` and the "value used" column of `docs/rating-budget.md`, and checks that one more point at 75 costs the same per unit of value for every rating. For the eight offence and athletic ratings it does: 0.083 of overall per 0.001 PPP. For three it does not: **Block costs 0.117, Perimeter defence 0.116 and Strength 0.104**, so they are priced 25 to 40 % over their measured value. The table in `docs/rating-budget.md` says a block point costs 0.16 and a perimeter point 0.15; the formula with weights 14 and 12.5 gives 0.233 and 0.208. Either the doc table or the weights were changed without the other. Rebounding has no price at all (`costRebound: 0`). I used the median (0.083) for the new prices.

How to price a new rating for real, once it is built: add it to `TESTS` in `tools/rating-value.js` as one side's build (not a global slider, as here), run it overnight with the others (`docs/rating-budget.md` "Re-pricing"), and set the weight from the PPP change per point. For passing that needs 5v5 games, which `rating-value.js` does not play today (it is 1v1): a 5v5 branch is needed, about 90 s a game on one core, so 200 games a step is about 1.3 hours on 4 cores per rating.

## 6. Where this pulls against the rules, for CJ

- **A pass with an aim error can go where nobody is.** "The ball is lost only through another player's action" (`docs/design-principles.md` 2). M170 already lets a pass that comes too soon be fumbled; a pass that goes wide is the same idea one step further. Without an aim error, a passing rating can only be speed and wind-up. CJ: is a wide pass allowed to go loose?
- **Block's read is a head made into a body.** It sets when a defender has read the shot (0.28 to 0.12 s, `src/defender.js:303`), and a jump pressed later than that, by a person or a bot, gets a quicker take-off that catches up part of the lost time (`blockCatchUp`, `src/defender.js:295-301`), never past the defender's own vertical or `blockTakeoffMax`. It is the same for people and bots, and inside a body's limits; but it forgives a late press by a rating, which is close to "a number to reach". CJ: keep it so, or let only height, reach, vertical and the press decide? (I first wrote that Perimeter defence's stick assist was a person's only; it is not: bots hold L2 through the same input, `src/players.js:347`.)
- **Today's skill ratings are dice-shaped.** Three, mid, free, close and dunk feed a log-odds make chance (`src/shotmodel.js`). The decided design already moves dunks off a make roll (DECISIONS row 145). Release-speed consistency (S-slegers) is the body version for jump shots.
- **Steals today are a clock, not a hand.** A poke lands after 0.25 s inside 0.8 m for everyone (`src/defender.js:432-452`). Hand speed and arm length (from wingspan) would make it a body.

## 7. The set, against today

| Rating | Today | Proposed | Change |
|---|---|---|---|
| Height, wingspan, weight | body | body | none |
| Speed, vertical, strength | body | body | none |
| Quickness | accel | accel + slide speed | takes Perimeter defence's slide |
| Three, mid, free | make-chance log-odds | release speed consistency | same names, new body meaning |
| Release | none | catch to release time | **new** |
| Close, dunk | make-chance log-odds | hand delivery at the rim | as already decided (M49, M50) |
| Ball handling | move speed, poke exposure | dribble deficit, + hands-ready time | takes Hands (M170) |
| Passing | none | ball speed, wind-up (and aim error if CJ allows) | **new** |
| Hand speed | none | peak hand speed: pokes, swipes, lane hands | **new, but only with steals rebuilt around the hand** (section 5: as built it is worth almost nothing) |
| Block | read time, hand thickness, contest | CJ's choice: drop (the body decides) or keep the read and quick rise without the thicker hand | changed or dropped |
| Perimeter defence | slide ±10 %, stick assist, contest | into Quickness | merged |
| Rebounding | assist, unpriced | drop, or second-jump time (no source) | dropped or changed |

**New against today:** Passing, Release; Hands inside Ball handling; Hand speed once steals use a moving hand. **Gone or merged:** Perimeter defence, Rebounding, probably Block.

## 8. Left without a source

- The 50 anchor of almost every rating, and the 99 of Passing, Hands and Ball handling. These are marked authored in section 4.
- Any pass speed for adult or NBA players, by pass kind (bounce, overhead, one hand, lob, skip). The game's 13 m/s has no source.
- Any measured pass accuracy as an angle or a distance; I used shooting's release angle as a proxy.
- Any basketball hand-swipe speed; I used boxers' punches.
- Any basketball dribble deficit for adults; I used women's professional handball.
- Any measure of rebounding skill apart from the body.
- Any catching time; 0.2 s is CJ's (M169) and agrees with plain reaction (S-rt-null).
- How long it takes a good defender to read a pass from the passer's eyes and shoulders in milliseconds: the papers say experts read earlier (S-aglioti) and are fooled about as often (S-headfake-exp), not by how much.

## Sources

- **S-slegers**: Slegers, Lee & Wong 2021, J Sports Sci Med 20(3):508-515 (PMC8256521). 12 men (6 secondary, 6 college), 75 threes and 50 free throws each. Release speed 8.71 m/s (three), 7.02 (FT); speed sd 0.05 to 0.13 m/s, r with makes -0.96 / -0.88; angle sd 0.8 to 1.6 deg, r -0.41 / -0.69; FT 79 ± 11 %. Small sample; read in full text summary.
- **S-izzo**: Izzo & Russo 2011, Timisoara Phys Educ Rehabil J 3(6): pass kinds in about 150 Italian, NCAA and NBA games. Frequencies only, no speeds.
- **S-shafe**: Shafe & Kanon 2012, World J Sport Sci 7(4):164-172: three U18 players, peak hand speed 10.0 to 13.9 m/s on long overarm passes (hand, not ball; one figure in the paper conflicts with its text).
- Rejected: Freyre Vazquez & Mendez Infante 2026 (RIAF 4(2)) report a chest-pass ball speed of 1.62 m/s for 7 players, far below every other source; not used.
- **S-pass-fatigue**: "Influence of Fatigue on Some Kinematic Parameters of Basketball Passing" (ResearchGate 348521407). 11 Croatian youth national players, push pass 42.4 km/h rested, 40.0 km/h fatigued. Read through a summariser.
- **S-q-pass**: Q-Pass Index, Sensors 2021 (PMC8271510). 16 male players aged 16 (8 experienced, 8 novice). Relative differences only.
- **S-headfake**: Kunde, Skirde & Weigelt 2011, J Exp Psychol Applied. Novices, n = 16 to 32 an experiment; head fake 11 to 42 ms (63 ms degraded).
- **S-headfake-exp**: Weigelt et al. 2017, Psychon Bull Rev (doi 10.3758/s13423-016-1140-4). 16 basketball, 24 soccer, 24 non-athletes; effect similar overall.
- **S-rt-null**: PMC7749222. 18 university basketball players vs 15 sedentary men; no difference in simple or located reaction.
- **S-dynavision**: PMC6335314. 20 varsity basketball players vs 20 controls on a light-press board (reaction plus movement): 592 ± 49 vs 720 ± 130 ms. A mixed task; not used for an anchor.
- **S-smeets**: Brenner & Smeets, J Neurophysiol 2018 review (VU Amsterdam): at least 100 ms to change an ongoing hand movement; 240 to 400 ms movement times. Brenner et al., J Vision 2015: hitting precision 4 ms sd (skilled cricket and table tennis, cited), 5 to 6 ms untrained.
- **S-aglioti**: Aglioti et al. 2008, Nature Neuroscience 11:1109 (doi 10.1038/nn.2182). Abstract only: pros predict free throws earlier and better than coaches and journalists and novices.
- **S-3dmot-cn**: PMC12627010. 24 high-level vs 24 low-level male players, 3D multiple-object tracking.
- **S-punch**: PMC9798280. 16 male boxers, lead straight punch peak fist speed elite 7.16 ± 0.48 m/s, junior 6.32 ± 0.42. A punch, not a swipe.
- **S-dd-handball**: PMC11757884. 11 professional women handball players, dribble deficit 0.14 to 0.53 s (6.4 to 7.8 %); cites basketball correlations 0.64 to 0.82. Proxy.
- **S-dd-u10**: Biology of Sport 2020 (doi 10.5114/biolsport.2020.95637). 81 U9 and U10 boys; abstract only, no values.
- **S-release-spalding**: Spalding Smart Basketball, Poropudas, "Why release time matters". Sensor app, sample not given. A maker's blog.
- **S-deflect**: Nylon Calculus 2016 (FanSided), NBA tracking deflections, players with 200+ minutes, to 16 Nov 2016.
- **S-stl100**: basketball-reference.com, yearly leaders in steals per 100 possessions.
- **S-bref-league**: basketball-reference.com, NBA league averages per game, 2025-26.
- **S-ftlead**: basketball-reference.com, yearly FT% leaders (2026-27 row is a part season).
- **S-combine-hands**: Frontiers in Psychology 2019, doi 10.3389/fpsyg.2019.02359 (the game's own `combine-frontiers`), Table 2: hand length and width by position, drafted and undrafted, n 183 to 591 a group.
- **S-combine10y**: PMC9213321, Table 3: ten years of drafted combine players (reactive shuttle, lane, bench, verticals). Title not on the table page.
- **S-cod-review**: PMC9213321, Table 8: change-of-direction tests in adult male basketball, many studies.
- **S-sloan-reb**: Maheswaran et al., MIT Sloan Sports Analytics Conference 2012, "Deconstructing the Rebound with Optical Tracking Data". Abstract only.
- **S-nw-reb**: Northwestern sports analytics blog, 28 Feb 2018: no link found between shot distance and defensive rebound distance (team level).
