# I4: Shots, contests, blocks, the rim and the rebound: what decides them?

**For CJ, five lines:**
1. Whether a jump shot or a layup goes in is still a hidden dice roll: the game works out a chance, rolls it, and then aims the ball to miss or make. Dunks, blocks and rebounds are already decided by bodies and the ball.
2. In the real world a hand in the face costs a three about 9 points (39% open, 29% very tight). In our bot games it costs about 25, and our threes go in 55% (5v5) and 75% (2v2) against 36% in the NBA.
3. A defender's block or perimeter rating does more to a shot than his body: going from 50 to 99 takes a competent shooter's perfect release from 36% to 11% at 1.3 m, while 10 cm more height takes it only to 30%. Today that rating is a pure multiplier, not a body.
4. Our shooters let go about 0.6 m higher than measured people (3.35 m against about 2.7 m for a 1.9 m man). The same legs jump 1.08 m when shooting but 0.70 m when defending. So jump shots are almost never blocked, and dunks take most of the blocks (33 of 46 in 5v5; in the NBA a blocked dunk is very rare).
5. Rebounds look like the real thing: where misses land, how far long shots bounce, and the offensive rebound share by shot distance are all close to tracking data. The one thing off is that too many are taken high in the air.

---

Detail for the Mediator follows. What I did: I read the code on 15955a0 in an unpacked copy. I played 8 games of 5v5 and 8 of 2v2 headless (10 game minutes each, seeds 1 to 8, game's defaults, every seat a bot). I ran one staged sweep of a jump shot against a closeout, changing one body part or rating at a time. For the world I used web sources, listed at the end. Everything about our game here is **counted**. I watched nothing, so nothing here says how anything looks or feels.

## 1. Ours, as it is: what decides each interaction

| Interaction | Where | What goes in | How it is decided | Dice? | Ratings that touch it |
|---|---|---|---|---|---|
| Jump shot made or missed | `src/shooting.js` `modelShotAim` 264-281; `src/shotmodel.js` `makeChance` 111-126, `planAim` 247-312 | distance, three or not, the shooter's range rating, meter grade (green, early or late, how bad), contest 0..1, drift, fatigue | A chance is built in log-odds and **rolled** (`Math.random() < p`, shooting.js 270). An aim point is then picked from the measured make map, so the real flight does what was rolled (also drawn with `Math.random`). | **Yes**: the make roll, plus a random pick of the aim point | rateClose, rateMid, rateThree, rateFree; the defender's rateBlock and ratePerim through the contest |
| Meter, for a person | `shooting.js` `gradeMeter` 136-152, `shooterRelease` 103-114 | stick hold time, green width (rating and live contest shrink it) | Timing. The green is wider by 1.5% per rating point over 75 and half as wide under a full contest. | No (the person's own timing) | range rating |
| Meter, for a bot | `src/bot.js` 1252-1269, `botiq.js` `timingSd` | hold for the green's centre plus an error | The error is **drawn** from the bot's timing spread (DECISIONS: "Bots go through the shot meter ... with an error drawn from its rating") | **Yes** (decided by CJ, 13 Dec) | bot IQ / timing |
| Contest (a number 0..1) | `src/defender.js` `defContestModel` 578-590, `defContestOf` 606-615 | hand-to-release distance (body distance minus how far the hand reaches out), angle off the shooter's line, ball height over the hand, effort (jump 1, standing 0.8, not reacted 0.3), closing speed, **rating multiplier 0.4 + 0.6 × max(block, perimeter)/99** | A product of straight-line pieces. Read once at release. | No, but the rating piece stands for no body part | rateBlock, ratePerim (whichever is higher), height and wingspan via reach |
| Block of a jump shot or layup | `defender.js` `defBlockModel` 638-668, `defShotReleased` 673-692, `defBallContact` 695-718 | the ball's real path, the defender's jump (vertical, reaction, lunge), arm envelope, hand size (block rating: +0 to +6 cm) | Physics, decided at release by flying both ahead. It lands exactly on the predicted step. | Direction only: the palm angle gets a **random** wrist turn (`defSwatWrist` 25°, `defDeflect` 733) | rateBlock (hand size), height, wingspan, vertical |
| Dunk made | `src/finishing.js` `decideDunkPhys` 584-598 (`dunkPhysics` 1, the default) | where the real hand has the ball, the swing, the rim | Physics: "no roll, the rim decides". The contest is logged but does nothing. | No | rateDunk only chooses whether the bot tries (bot.js 1171); body reach and jump decide the window |
| Dunk blocked | `defender.js` 76-100 (M128), `finishing.js` `dunkTouch` 650-669 | every defender's hand against the ball each step; the arm's mass × speed + strength on each side | Physics: the hand with more behind it wins. | No | defStrength, weight, height, wingspan, reaction (bot react + IQ lag) |
| Layup made | `finishing.js` `decideFinish` 534-573, `finishChance` shotmodel.js 151-164 | close rating, contest, speed, fall | **Rolled** (`Math.random()`, finishing.js 541), then aimed from the make map. A miss is randomly early or late (552). | **Yes** | rateClose; the defenders' block and perimeter ratings through the contest |
| Stuffed dunk (old path) | `finishing.js` 542, `dunkStuffAt` 0.45 | contest | Only with `dunkPhysics` 0 | (roll) | n/a today |
| Shooting foul | `src/fouls.js` `foulOnTheArm` 119-127 | contest hand within 0.30 m of the release that missed the ball, the defender's set time | Rule on distance and time | No | none. Fouls are off by CJ's choice (DECISIONS 152), so 0 were called in my games |
| Rebound: where the ball goes | rim, board and net physics (`rimBounce` 0.76, `rimGrip` 1.0, `boardBounce` 0.92, tuning.js 290-292) | the ball | Physics | No | none |
| Rebound: who crashes | `bot.js` `rebound()` 404-440 | the shot's distance, IQ `flightRead` and `reboundPosition` | Whether a bot crashes is **rolled** (`this.crashing = Math.random() < rate`, 418). Where it crashes comes from an IQ rule of thumb ("0.4 of the shot's distance, weak side"). | **Yes** (a choice, not an outcome) | bot IQ only |
| Rebound: the jump | `help.js` `ballJumpNow` 236-258 (bots in 2v2 and 5v5), `reach.js` `reboundAssist` 235-271 (a controller's jump) | the ball's flight, the jumper's reach, vertical and reaction | Physics plus a lookahead. The rating bends a controller's take-off toward the ball by up to 2 m/s. | No | **rateRebound / defRebound: read only through `reboundAssist`** (player.js 139, defender.js 349). `ballJumpNow` reads no rating. So a 5v5 man off the ball gets nothing from his rebounding rating (a guess from reading the code; I did not stage it) |
| Box-out | `src/contact.js` `boxOutSpot` 226-260, `offdef.js` 90 | nearest threat within `boxRange` 3 m, `boxSit` 0.5 m/s, strength and weight | Bodies (contact.js masses) | No | rateStrength, weight |

**The dice that are left in this area:** the jump-shot make roll and its aim pick, the layup make roll and its aim pick, the bot's timing error (decided by CJ), the block palm's wrist wobble, and the bot's decision to crash the glass. Dunks, blocks themselves, the rim and rebounds have none.

**Ratings that do less than they say:**
- *Shooter's range rating, on an open green:* 75 and 99 both give 95% (`greenOpen`; the rating only subtracts below 75, shotmodel.js 116). Above 75 it only widens the green (timing ease) and softens the contest (`contestRatingGrow`).
- *Block and perimeter defence in the contest:* only the higher of the two counts (`Math.max`, defender.js 584). On a shot they are the same rating.
- *Rebounding:* see the table. It helps only a controller-driven jump.

## 2. Ours, counted (16 headless games)

Script `shots/game-count.js`, sums by `shots/summarise.py`, all numbers in `shots/results-games.txt`. Settings are the game's defaults with fouls off. The "defender distance" is the shooter's **bound guard** (`STATS` `defDist`), not the nearest man as the NBA uses.

| | 5v5 (8 games) | 2v2 (8 games) | NBA 2024-25 |
|---|---:|---:|---:|
| Points a possession | 0.97 | 1.13 | about 1.14 (no source checked here) |
| Threes made | **55%** (103 tries) | **75%** (170) | 36.0% |
| Dunks, share of shots | **43%** (22.6 a game), 76% made | 47%, 54% made | 6.1% of FGA |
| Layups made | 43% | 35% | 0-3 ft 69.6% |
| Blocks, share of shots | **11.0%** | **15.6%** | 5.5% (4.9 BLK / 89.2 FGA) |
| Blocks that were dunks | 33 of 46 | 68 of 79 | "blocked dunks over ten times as rare as blocked layups"; over 55% of blocks within 5 ft |
| Jump shots blocked | 4 of about 160 | 5 of about 260 | none found |
| Offensive rebound share | 33% | 18% | 25.2% |
| Shooting fouls | 0 (fouls off) | 0 | FTr 0.243 |

**Threes by the guard's distance (5v5, made % with the mean rolled chance in brackets):**
- 2-4 ft: 27 shots, 41% (47%)
- 4-6 ft: 26 shots, 50% (46%)
- 6+ ft: 47 shots, 66% (67%)

In the NBA (2022-23 tracking, via Breakthrough Basketball, in `docs/shooting-stats.md`) the same bands are 29.4%, 34.6% and 38.6%. Real open-to-tight is about 9 points; ours is about 25. Our counts are small (about 25 a band) and it is the bound guard, not the nearest man.

**Meter grades on jump shots, 5v5:** green 109 (63% made), late 35 (49%), early 17 (35%). In 2v2: green 151 (85%). Bots hit the green on about two thirds of jump shots. That, with the 95% open green, is why our threes run far above the NBA's.

**Rolled chance against result:** across 234 rolled shots in 5v5 the mean chance was 60.7% and 53.4% went in. In 2v2 it was 63.7% against 64.6%. The roll does what it says. The gap in 5v5 is within noise or comes from finishes (I did not split it).

**Rebounds (5v5):**
- 135 counted, 90% taken within 2.44 m (8 ft) of the rim, median 1.07 m out.
- By shot: under 3 m, median 0.73 m out, offensive 38%; threes, median 1.85 m (mean 1.98 m = 6.5 ft), offensive 25%.
- From the sides, 48% came off on the far side.
- The ball was over 2.44 m when it was secured in **64%** (median 2.72 m). This is measured where the ball is at the moment the rebound is credited.
- 2v2 differs in one way: misses from three were rebounded by the offence 2% of the time (1 in 44), so nobody crashes there.

**Release heights in play:** jump shots median **3.35 m** (10th to 90th percentile 3.26 to 3.40), layups 3.04 m, dunks 3.03 m.

Not checked: rebound timing (my "time from miss" read 0 s because the record closes the miss at the rebound), and anything by player build. All games used default builds.

## 3. Staged: what moves a jump shot's contest, block and chance (one thing at a time)

Script `shots/contest-sensitivity.js`, output in `shots/results-contest-sensitivity.md`. It is the setup of `tools/defense-sweep.js` (shooter at the line, defender between him and the rim, jumping at the defaults), run headless with the game's **current** `defContestModel`, `defBlockModel`, `shotVelocity` and `makeChance`. The committed `tools/defense-sweep.md` uses an old mapping (contest × -4.1). Today a green takes contest × -5.0.

A competent (75) shooter on a green three, defender starting 1.3 m away (baseline: wing 1.98 m, 2.06 m span, 0.70 m jump, block 50, perimeter 50):

| Change | Contest | Green, rated 75 | Gap from ball to hand |
|---|---:|---:|---:|
| baseline | 0.64 | 36% | 22 cm |
| height +10 cm (span with it) | 0.69 | 30% | 12 cm |
| wingspan +10 cm only | 0.68 | 31% | 10 cm |
| vertical +10 cm | 0.66 | 34% | 17 cm |
| **block (or perimeter) rating 50 → 99** | **0.91** | **11%** | 19 cm |
| both ratings 50 → 25 | 0.50 | 55% | 24 cm |
| reaction 0.20 → 0.30 s | 0.53 | 51% | 41 cm |
| reaction 0.20 → 0.10 s | 0.69 | 30% | 10 cm |
| stays down, hand up | 0.31 | 78% | 80 cm |

At 1.0 m, height +10 cm or span +10 cm turns the same shot into a **block**, and that is physics. At 3.0 m nothing matters (94%). One oddity: in this staging a set shot from 2.0 m gets blocked while a hopping one does not, because a set shot releases low.

**What this shows:** the rating multiplier is the biggest lever on a contested shot. It is larger than 10 cm of height, length or jump, and larger than 0.1 s of reaction. In the world, the things that decide a contest are where the hand is, how high and how soon, and those are bodies (see 4). This is where "a stat that is a number, not a body" sits today.

## 4. The world, sourced

**Make rates by defender distance and hand**
- NBA threes by nearest defender, 2022-23 (NBA tracking, quoted by Breakthrough Basketball, from `docs/shooting-stats.md`): 0-2 ft 29.3%, 2-4 ft 29.4%, 4-6 ft 34.6%, 6+ ft 38.6%.
- An older tracking season (cited in van Maarseveen & Oudejans 2018): very tight 26.4%, tight 31.2%, open 35.4%, wide open 38.1%.
- **Hand up versus down** (Csapo & Raab 2014, PLoS ONE; 94,056 shots, 666 NBA games 2011-14, Vantage Sports coding):
  - open (nobody within 5 ft) 53.4%
  - guarded (3-5 ft) 49.8%
  - pressured (within 3 ft, hand down) 57.1%
  - contested (within 3 ft, hand up) 40.6%
  - Inside the same shot location, a raised hand costs **6.4 points** and a second defender 4.2 points. Distance bands are coarse and the coding is by people and software. How sure: a large sample, but categorical.
- **Shot kind** (same paper): dunk or layup 49.5%, hook 40.8%, floater 39.1%, regular jumper 36.6%, turnaround or fade 34.9%.
- **Shooter skill:** catch-and-shoot threes 37.4% and pull-up threes 32.9% (NBA.com, 2024-25). The best volume shooters make 44-47%, poor ones 28-31% (`docs/shooting-stats.md`). The spread from worst to best is about 15 points, against about 9 for the full range of defender distance.
- **How a contest makes a miss** (Daly-Grafstein & Bornn, J. Sports Analytics 2019; 50,916 NBA threes from 2014-15, ball tracked at 25 Hz):
  - tight threes (under 4 ft) have **56% more spread in depth** and **38% more spread side to side** than open ones (over 6 ft)
  - they land **shorter** and with a **higher entry angle**
  - defenders over 6'8" go with higher arcs, an effect the authors call likely minor
  - best depth is 10-11 in past the centre: 9 in made 60.1%, 10 in made 64.5%
  - Curry's modelled make fell from 0.477 open to 0.388 under 4 ft.
- **The NBA's own expected-FG model** (NBA.com) reads:
  - the defender's **nearest hand to the ball**
  - **hand height against ball height**
  - the hand's contest angle and vision interference
  - hip distance, the angle to the basket, the defender's speed and direction
  - the shooter's speed, tilt, head facing and hang time.

  It gives no weights. It is almost the same list as our `defContestModel`, so our inputs are the right kind.
- **The ideal flight** (Noah Basketball, "hundreds of millions" of shots, maker's figures): a 45° entry, 11 in past the front of the rim. Young players miss short about five times as often as long.

**Release time and height**
- **Catch to release:** NBA about 0.6 s, Curry about 0.4 s (Spalding page, from its app users; **no measurement method given**: treat as soft).
- **Lab studies:**
  - van Maarseveen & Oudejans 2018 (13 talented female youth, 5 m shots): 896 ms open against 817 ms contested; jump 249 against 277 ms; accuracy 52.2% against 51.3%.
  - Klostermann et al. 2017 (15 + 8 players): 1178 ms open against 519 ms contested.
  - Gorman & Maloney 2016 (n 12): over 20% lower accuracy under a defender, from 6 tries a kind.
  - Rojas et al. 2000 (10 pros): a defender makes the shot faster, released higher and at a steeper angle. No numbers in the summary I read.
- **The world's pattern:** a defender makes the shooter **faster, higher and steeper**. In ours the release time and height do not change with the defender.
- **Release height** (PMC8822900; 29 college-age recreational men, 1,740 shots): 1.37-1.39 × body height on twos; 1.35 (weaker) to 1.47 (proficient) × height on threes. Release angle 44-54°.
- **Ours:** 3.35 m for a 1.9 m man is about **1.76 × height**, far above the measured 1.35-1.47 × (2.57-2.79 m). Our jump shot hop is the full jump, `shotJumpScale` 1 → 1.08 m (`jumpSpeed` 4.6 m/s).
- **Combine jumps** (DraftExpress averages, 281-418 players a position): max vertical PG 35.8 in (0.91 m), SF 35.4 in, C 31.8 in; standing vertical 27.8-30.4 in (0.71-0.77 m). So a **1.08 m** shooting hop is higher than the average prospect's running max. `kitVertical` (players.js 248) gives the **same** 4.6 m/s body a 0.70 m defensive jump.
- **Standing reach** (same source): PG 8'1¾" (2.48 m), SF 8'8¼" (2.65 m), C 9'1¾" (2.79 m). Ours: `0.5 × height + 0.79 × wingspan` gives an average wing 2.62 m, which is close.

**Blocks**
- NBA 2024-25: 4.9 blocks a team-game on 89.2 FGA, about **5.5%** of shots (Basketball-Reference league averages).
- Over 55% of blocked shots are taken within 5 ft, against about 14% of misses. Blocked dunks are "over ten times as infrequent as a blocked layup" (Nylon Calculus 2015, play-by-play since 1997; no table).
- The shooting team keeps 31% (2014-15 SportVU) to 43% (1997-2015 PBP) of blocked shots.
- Block rate against standing reach or wingspan: I found **no direct source** in the time I had. PMC papers on combine measures were found but not opened.
- **Rim protection:** the best defender at the rim (Millsap 2017-18) held men to 47.7% at the rim, 14.5 points under their norm. That implies a league norm of about 62% (my sum: 47.7 + 14.5), shots within 6 ft (NBA defense dashboard, via Conor McLaughlin).

**Rebounds**
- **Where:** almost 80% within 8 ft (2.44 m) of the rim. Longer shots give longer rebounds, but even the longest misses average about 8 ft. Missed corner threes average 7.3 ft, only 56% on the weak side. Long rebounds are about 20% of all, with a strong-side lean. (Goldsberry, Grantland, about 95,000 rebounds from 2013-14 SportVU.)
- **Direction:** Maheswaran et al. (Sloan 2012; over 11,000 misses, SportVU 25 fps) find the angle "essentially uniformly random", with no direction bias.
- **Offensive rebound share by shot distance:**
  - Maheswaran: within 6 ft 36%, 6-10 ft 28%, 10-22 ft about 21.5%, threes about 25.5%.
  - Blackport hand-logged about 4,000 misses (2019-20): inside 4 ft 35%, 13-21 ft 17%, 28+ ft threes 25%. Balls rebounded past the arc go to the offence 56-69%.
  - Rim misses: 53% rebounded in the restricted area, offence 47% there.
- **Height:** "almost all rebounds were below 8 feet", about 15% under 1 ft (Maheswaran). Predicting which team gets it: 77% at the release, 87.5% once the ball drops to 8 ft.
- **Rate:** league offensive rebound share 25.2% in 2024-25 (Basketball-Reference). Team range 21.1-34.4% (TeamRankings, my read of its 2025 column).
- **Timing:** average rebound 1.15 s after the miss in play-by-play time (inpredictable, 2015-16; whole seconds only, so rough).
- **What drives it:** shot distance (above), crashers. Three-point-line crashing fell to 0.190 offensive rebound share (squared2020, 2018-19). Box-outs: **no source found that measures their effect**. One student study shows the defensive rebound margin goes with winning and the offensive one does not.

**Fouls on shots:** I found no clean rate by shot zone. Two sources were opened: a shooting-foul model and a map, both with their tables missing. League free-throw rate is 0.243 FTA a FGA (Basketball-Reference).

## 5. Variables: what each is in a body, its size in the world, and what it could change in ours without dice

Effects are from section 4. "Ours" says where it would act. **Proposals are mine, not decisions**, and none is a rating design (that is I6 and I7).

| Variable | In a body or a rating | Size in the world | What it could change in ours, no dice |
|---|---|---|---|
| Defender distance at release | place | about 9 points on a three, open to very tight | already in (`near`). Ours bites 2-3 times harder than the world in bot games (section 2) |
| Hand up versus down | arm, timing | 6.4 points within location; 16.5 raw | already in (hand height, effort). A defender who stays down with a hand up costs a green 95% → 78% at 1.3 m |
| Hand height against the ball | height, wingspan, vertical, jump timing | in the NBA model (no weight published) | already in (`high`). Sensitive to our release height, so fix that first |
| Release height | shooter's height, hop, arm | 1.35-1.47 × body height | **ours 1.76 ×**. A lower hop (`shotJumpScale`) or the shooter's own vertical would make jump shots blockable as in the world, and the same jump for both ends |
| Release time | shooter's skill (a time) | about 0.4 s (best) to about 0.6 s (NBA, soft source); a contest speeds it up | ours fixed: 0.40 s tap, 0.48 s meter centre. A per-shooter release time is a body number a rating could own: a quicker man beats the closeout physically |
| Contest makes it short and loose | the shooter's motor control under pressure | depth spread +56%, side +38%, shorter | today a roll then a planned aim. **Without dice:** let the contest add a **short bias** (deterministic) and widen the meter's off-green falloff, so a person's own timing still decides. A bot's timing error stays drawn (CJ's decision) |
| Shooter skill | timing consistency (green width), release time | 29-45% on threes, worst to best | ours: green width ±, and the contest's growth. Open-green make is the same 95% for 75 and 99 |
| Defender's block or perimeter rating | today a multiplier ×0.4..×1 | none (not a body) | **the largest lever today** (36% → 11%). As a body: reaction (already a 0.1 s swing = 30-51%), how fast the hand comes up, how far out it reaches (`defArmLean`) |
| Closeout speed | legs | none found | already in (`presenceCloseout` +20%) |
| Block | reach, vertical, timing, angle, hand size | 5.5% of FGA, mostly at the rim | already physics. Ours: 11% of shots in 5v5, mostly dunks, almost no jump shots, from the release height and the dunk mix |
| Layup and dunk against help | reach, jump, arm speed, strength | rim norm about 62%, best protector -14.5 points | dunks: physics (M128). **Layups still rolled.** The dunk path (a hand carries the ball and the rim decides) could serve the layup too |
| Where misses land | the ball, rim, board | about 80% within 8 ft; long shots longer; no side bias | physics. Ours matches (90% within 8 ft, threes mean 6.5 ft, 48% far side) |
| Who gets the rebound | place, timing, reach, vertical | offence 25%; 35-38% near the rim, about 17-21% mid, 25% three | ours 5v5 38% / 33% / 25% by the same bands, 33% overall. 2v2 offence never crashes threes (2%) |
| Rebound height | standing reach, jump | almost all under 8 ft | ours 64% secured over 8 ft. Look at whether our men jump too often or too high (the 1.08 m jump, `fallMultiplier` 1.6) |
| Box-out | strength, weight, place | no measured effect found | already bodies (`contact.js`) |
| Rebounding rating | today a take-off lean for a controller only | none | as a body it could be the reaction to the ball off the rim, the read of where it lands (today bot IQ), or the hands' grab radius. Make it read by bots too |
| Shooting foul | hand on the arm | FTr 0.243 a FGA (all fouls) | rule exists, fouls off |

**Worth most, in my view:**
1. Replace the jump-shot and layup roll with the shooter's own timing plus a contest that physically shortens and loosens the shot (world: shorter, more spread). Keep the make map as the measuring stick.
2. Put the release height and the shooting hop back to body size, and give one body one jump. Today it is 1.08 m to shoot and 0.70 m to defend.
3. Turn the contest's rating multiplier into body things: reaction, hand speed, hand reach.
4. Look at the bots' green rate. Two thirds green makes threes 55-75%.

## 6. What I did not check, and guesses

- I did not watch any game. "Rebounds taken high" and "jump shots never blocked" are counts, not looks.
- Fouls were off. Shooting fouls in ours are untested here.
- The defender distance in our counts is the bound guard. The NBA's is the nearest defender.
- Our band counts are small (about 25 shots a band). I did not test their significance.
- I did not check how other builds change any of this; every game used default builds.
- "The rebounding rating does nothing for a 5v5 man off the ball" is from reading `help.js` and the call sites, not from a staged test.
- The 0.6 s NBA release time has no published method.
- No source found for: block rate by reach, box-out effect, shooting-foul rate by zone, dunk make rate.
- I did not read `docs/dunk-design.md` or `src/help.js` beyond the parts cited.

## Scripts (`shots/`)
- `game-count.js`: one headless game; it only reads (wraps two record functions). Run `node shots/game-count.js 5 1 10 > g5-1.json` from the game's root.
- `summarise.py`: sums the game files. Run `python3 shots/summarise.py <folder>`.
- `contest-sensitivity.js`: the staged sweep. Run `node shots/contest-sensitivity.js` from the game's root.
- `results-games.txt`, `results-contest-sensitivity.md`: the outputs quoted above, on 15955a0, seeds 1-8.

## Sources
- Csapo & Raab 2014, "Hand down, man down", PLoS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/
- Daly-Grafstein & Bornn 2019, shot trajectories and defence: https://pdf.arxiv.org/pdf/1905.00822 and https://journals.sagepub.com/doi/10.3233/JSA-200400
- van Maarseveen & Oudejans 2018, Frontiers in Psychology (and the studies it cites): https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.00706/full
- Release height and angle by proficiency: https://pmc.ncbi.nlm.nih.gov/articles/PMC8822900
- NBA.com xFG inputs: https://www.nba.com/news/intro-to-expected-field-goal-percentage
- Spalding release time (soft): https://smartbasketball.spalding.com/pages/why-release-time-matters-time-is-space
- Noah 45/11: https://noahbasketball.com/blog/the-art-and-science-of-45/11
- Basketball-Reference 2024-25 league: https://www.basketball-reference.com/leagues/NBA_2025.html
- TeamRankings ORB%: https://www.teamrankings.com/nba/stat/offensive-rebounding-pct
- Maheswaran et al. 2012, Deconstructing the Rebound: https://cdn.prod.website-files.com/68d6be744d7efccc2207f571/68d6be744d7efccc220807a4_SSAC12%20-%20108-sloan-sports-2012-maheswaran-chang_updated.pdf
- Goldsberry, How Rebounds Work: https://grantland.com/features/how-rebounds-work/
- Nylon Calculus rebound tracking (Blackport): https://fansided.com/2020/01/28/nylon-calculus-nba-rebound-tracking/
- inpredictable, rebound time: https://www.inpredictable.com/2016/03/how-long-does-rebound-take.html
- squared2020, offensive crashing: https://squared2020.com/2019/11/18/offensive-crashing/
- Blocked shots: https://fansided.com/2015/04/13/a-quick-examination-of-blocked-shots and https://fansided.com/2015/09/21/shot-blocking-details-mining-19-years-of-play-by-play-data
- Rim protection 2017-18: https://www.conormclaughlin.net/2018/04/nba-rim-protection-in-2017-2018
- DraftExpress combine averages: https://www.draftexpress.com/average-measurements-by-position/all/NBA%2BDraft%2BCombine/all/all
- NBA three-point tracking by defender distance (via the game's own `docs/shooting-stats.md`): https://www.breakthroughbasketball.com/training/openshooting23data
