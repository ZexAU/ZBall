# CI7: Check of I7, the design brief

Check of `I7/I7-brief.md` against the eleven reports (I1 to I6, I8 to I12), sources of my own, five of the reports' sources picked at random, and the game at 15955a0 (unpacked into a fresh folder of my own). I saw none of I7's making. Written 21 Dec 2026. Scripts in `interact-check/`.

## The five lines for CJ

1. **Most of the brief holds up.** Its numbers match the research, its pointers into the game's code are right, and the main idea is sound: every play is a race between a ball and a body, with no dice. Your passing case holds when I work it again: long passes lose more, a faster ball wins time back, and a defender who reads the pass early gains a lot.
2. **The brief gets one key number wrong: how fast a player gets going from a standstill.** It went against the research reports and said real players speed up about twice as hard as measured. Two separate kinds of study agree with the reports: real players speed up about a quarter as hard as ours do today. The brief was misled by combine sprint times, where the clock starts after the player is already moving. With the real number, breaks may get slower, and that is yours to watch.
3. **The work plan has a hole the builders would fall into.** Each piece is built on a fresh copy of the game. Later pieces need the code from earlier ones, but nobody is named to bring the pieces together. Several pieces that run at once also edit the same files.
4. **Three smaller clashes.** Its catching times differ from the fumble task already written (M170). Its "bots choke under pressure" option uses the score and the clock, which the brief itself forbids. And it reads the paper on how a hand in the face spreads shots as about twice what the paper says.
5. **Verdict: good enough to build from once five fixes are made** (listed at the end). None changes the plan's shape. The first is to put in the measured acceleration before the first wave of building.

---

## How I checked

- **Step 1, before reading I2 to I6 and I8 to I12:** I picked the three numbers that most decide I7's design and looked them up myself. The first push: every race leans on it, as I7's section 9 says. When a defender starts: I7 4b.2 says reading the pass is "worth more than any rating". Threes against a closeout: the shot without a roll is sized on it. The CI7 brief also suggested the catcher's time. I checked that one against the game's own task M170 (below), because it is CJ's rule, not a number from the world.
- **Step 2:** every number I7 tags to a report (91 claims) looked up in that report by script (`claims.py`, output in `claims.out.txt`), then read by hand where the wording differed.
- **Step 3:** five sources drawn at random (seeded) from the 185 distinct links in the reports (`pick5.py`). One could not be opened, so I drew a sixth.
- **Step 4:** I7's references to the code, about 40, read in the unpacked game.
- **Step 5:** I7's own arithmetic for CJ's case (its Table A) run again (`race.py`, `race.out.txt`).
- **I only counted and read.** I played no game and watched nothing.

---

## Step 1: the three numbers, found again

### 1. The first push: how fast a man speeds up from standing. **Does not hold in I7.**

**What I7 says (2.3 point 2, 4b.2, 9, 9b):** the radar's 7.3 to 7.7 m/s² "can not give the combine's 3/4-court times", so a real first push is "about 11 to 22 m/s²". By that account today's men are "too quick off the mark by about a third to a half, not five times". The defenders of 4b.2 are set at 12 / 14 / 16 m/s², to stand "until a source is found".

**My own sources:**

| Source | Who | First push (F0 per kg, about a0 at zero speed) | Top speed (V0) |
|---|---|---|---|
| Jiménez-Reyes et al. 2018, *PeerJ* 6:e5937, Table 2 ([link](https://peerj.com/articles/5937/)) | basketball men, professional (n 12); semi-professional (n 16) | **6.98 ± 1.06; 6.71 ± 0.72 N/kg** | 8.56 ± 0.40; 8.53 ± 0.49 m/s |
| same table, other team sports | international futsal men (n 39), handball (n 31), soccer (n 21) | 7.70; 7.24; 7.35 | 9.01; 8.54; 9.25 |
| *Kinesiology* 57 (2025) 1:64-73 ([link](https://ojs.srce.hr/kinesiology/article/download/34245/17882)) | junior basketball men (n 19) | 7.58 ± 1.19 N/kg | 8.82 ± 0.65 m/s |
| Cabarkapa et al. 2024, *Front. Sports Act. Living* ([link](https://www.frontiersin.org/articles/10.3389/fspor.2024.1394739)), also I3's source | 11 NBA/Euroleague men + 10 3x3 national men; radar (Stalker ATS II, 47 Hz); 10 m sprints | peak 7.69 ± 0.82 / 7.30 ± 0.93 m/s² | 6.3 m/s (10 m only; top speed not reached) |
| Football tracking model: Spearman's pitch control, as coded by Friends of Tracking ([link](https://www.github.com/Friends-of-Tracking-Data-FoTD/LaurieOnTracking/blob/master/Metrica_PitchControl.py)) | a modelling choice, not a measurement | 0.7 s to "react and change trajectory. Roughly determined as vmax/amax", with vmax 5 m/s: about 7 m/s² | 5 m/s |

Three kinds of evidence (force-velocity profiles, radar, football models) agree on a first push near **7 m/s² (6.3 to 7.7 by level)**, with a top speed of about 8.5 m/s.

**Why the combine seems to disagree:** sprint gates start the clock when the man is already moving. Weakley et al. ([link](https://eprints.leedsbeckett.ac.uk/id/eprint/9733/1/ComparisonOfSprintTimingMethodsOnPerformanceAndDisplacementAndVelocityAtTimingInitiationAM-WEAKLEY.pdf)) timed the same 5 m (12 team-sport athletes) five ways. Times ran from 1.68 s (clock on first movement) to 1.03 s (front-foot switch); with the front-foot switch the man had already gone 0.86 m and reached 3.06 m/s when the clock started. The review table I3 cites for "5 m in 0.80 to 1.14 s from a standing start" ([PMC9213321 Table 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321/table/Tab7)) gives no start method; the words "standing start" are I3's. From true stillness, 5 m takes 1.36 to 1.44 s on the bodies above (`race.py`), so 0.80 s can only come from a moving start. How the NBA combine starts its clock: **not found** (Topend Sports says it found no published combine procedure).

**My arithmetic (`race.py`):** with a0 7.0 to 7.7 and top speed 8.3 to 9.0, 22.86 m from true stillness takes 3.66 to 3.90 s. That agrees with I7's own 3.60 to 3.78 s. It matches the combine's 3.23 to 3.35 s if the man has already moved 0.5 to 1.8 m when the clock starts, which is the size of the offsets Weakley measured. So the combine times **do not** support 11 to 22 m/s². They fit a 7 m/s² body with a moving start.

**What follows:**
- **The reports were right.** I2, I3, I11 and the game's own `docs/physical-limits.md:312` say about **four to five times** (30 to 38 against about 7). I7's section 9b sides against them on arithmetic that leaves out how the clock starts.
- Today's man covers 6.4 m in his first second (I7's [run]; I get 6.36 m). A real body covers 2.7 to 3.0 m. That is more than twice too far, not "a third to a half".
- **Q11's reason changes.** The combine does not show that "top speed should be higher anyway" by much: the measured V0 of about 8.5 m/s is only 1.5 m/s above today's 7.0. Breaks will probably get slower once bodies are real. That is a change in feel for CJ to watch, and the brief undersells it.
- The 4b.2 defenders (12 / 14 / 16 m/s²) should be about 6.3 / 7.0 / 7.7. **With those bodies the shape of 4b.2 holds** (Step 2, 4b.2). I7's own point 8 shows a slower-body version and already says "the shape is the same".
- W1's "first task: one good source" is done: Jiménez-Reyes 2018, Table 2. W2's check that "the sheet's curve gives the combine's 3/4-court and 5 m times within their bands" (6.4) would **fail a correct body** unless the moving start is modelled. Check against the F0 and V0 bands instead.

**Verdict:** I7 2.3 point 2, 4b.2's defender anchors, the 7.1 Sprint row and its W2 check, 9 row 1, 9b row 4 and Q11's reason **do not hold**. The fix is sourced and ready.

### 2. When a defender starts. **Holds, with a warning.**

**My own sources:**
- Barrett et al. 2020, *Sci. Rep.* 10:13216 ([link](https://researchonline.ljmu.ac.uk/id/eprint/13119/10/Faster%20visual%20reaction%20times%20in%20elite%20athletes%20are%20not%20linked%20to%20better%20gaze%20stability.pdf)). This is also I10's source; I reached it from my own search. Key press to a light: women controls 311.9 ms (n 20); elite women cricketers 249.3 ms (n 16); men controls 296.0 ms (n 30); men cricketers 276.8 ms (n 28); professional men rugby league players 278.6 ms (n 21).
- Wickemeyer et al., *PLOS One* ([link](https://journals.plos.org/plosone/article/file?type=printable&id=10.1371/journal.pone.0332823)): the point of no return on a pump fake was 461.7 ms before the release (21 students, not experts). This matches I11's 462 ms.
- The football model above uses 0.7 s to react and turn.

**Against I7:**
- The 0.25 to 0.31 s range is right, but it is a **key press**. Starting a whole body takes longer; I3's Vater figure (0.38 to 0.63 s, with a step) is closer to a man in a game. 4b.2 uses 0.25 s as a plain defender's start, which favours the defender. Every defender gets the same lag, so no conclusion changes.
- **"The best about 50 ms quicker"** (I7 2.2 and 2.3; Q3's "about 50 ms from worst to best, the measured spread") holds **for women only** (62.6 ms). Among men the athletes were only **17 to 19 ms** quicker than controls. I6's null result (292 against 286 ms) agrees. Q3's recommendation (a small body part inside Quickness) still fits, and fits better: the part is smaller than I7 says.
- How early a basketball defender reads a pass: I found nothing better than the reports' handball 400 ms. I7 marks it as a gap. **Holds.**

### 3. Threes against a closeout. **Holds.**

**My own sources:**
- Rolland, Vuillemot, Bos and Rivière: SportVU 2015-16, 632 games, 26,332 threes ([link](https://cdn.prod.website-files.com/5f1af76ed86d6771ad48324b/5f6a67209d0f9ca30dcf67e6_Rolland_characterization_of_Space_and_Time-Dependece_of_3-Point_Shots_in_Basketball.pdf)): 34.7 % overall; **27.9 % with the nearest man within 4 ft**, 33.6 % within 8 ft. Make rates change around 6 ft, about 0.4 s for the defender to arrive.
- CBS Sports, from NBA.com tracking 2015-16 ([link](https://www.cbssports.com/nba/news/wide-open-3s-and-ranking-how-each-nba-team-fared-at-making-defenses-pay)): **wide open (6 ft or more) 38.6 %**, on 39.4 % of attempts.

So open to tight is about **10 points** in 2015-16, against I7's "about 9" (2022-23, from I4). **Holds.** Two warnings:
- These are shots as taken. A tight three is also more often late in the clock or taken by a weaker shooter, so the body's own effect may be smaller. I7 uses the 9 points as a check, which is right. It should not be a target to tune to (Step 4).
- **Spread or variance:** I7 3.8 and 2.5 (carried over from I4) say tight threes have "depth spread +56 %, side +38 %". The paper says **"56 % larger variance in depth"** (Daly-Grafstein and Bornn, [arXiv 1905.00822](https://pdf.arxiv.org/pdf/1905.00822), which I opened). A variance 56 % larger is a spread about 25 % wider; 38 % more variance is about 17 % more spread. A swarm that widens the spread by 56 % makes the contest about twice as strong as measured.

---

## Step 2: does each section stand on the reports? Verdicts

Of the 91 numbers I7 tags to a report, 73 matched the report's text exactly. I read the other 18 by hand: the wording differed, and all but the ones noted below say what I7 says. Of about 40 code references, all match; two are off by a few lines (noted below).

| I7 section | Verdict | Why |
|---|---|---|
| Five lines | **Holds with a warning** | line 4's "the sources don't agree on how quick off the mark" is answered in Step 1.1: they agree once you know how the clock starts |
| 1 Goal | **Holds** | CJ's words quoted as in the I briefs |
| 2.1 Rules | **Holds** | as in "The I briefs, together"; the one allowed draw is named |
| 2.2 The root | **Holds** | every code line checked: `defAccel` 30 (`src/tuning.js:545`, read `src/defender.js:390`); `accel` 38 (`src/tuning.js:96`, `src/ratings.js:51`); `defReaction` 0.2 (`:546`); `mateWeight` 95 and `mateStrength` 60 (`:413-414`, used `src/contact.js:44`); `fiveLoose` (`src/five.js:251`) |
| 2.3 Body sheet | **Does not hold (point 2)**; the rest holds | the 11 to 22 m/s² (Step 1.1); the 50 ms spread is women only (Step 1.2) |
| 2.4 Four contests | **Holds** | `icArrive` is at `src/intercept.js:74` and `icIntercept` at :86 (I7 says 83 and 96); `defBlockModel` checked |
| 2.5 Dice left | **Holds** | as stated: rolls at `src/shooting.js:270-271` and `src/finishing.js:541,552`; the block's random wrist at `src/defender.js:733-734`; `src/bot.js:418`; the oop comment at `src/oop.js:12` ("the make is rolled at the top") |
| 3.1 Pass | **Holds with a warning** | the numbers match I2 and I6. Unmentioned: today `passSpeed` is **13 m/s** (`src/tuning.js:146`), so I6's 75 = 11.8 m/s makes an average pass **slower** than now. That changes how passing feels, and no package is told to watch for it |
| 3.2 Catch | **Holds with a warning** | the numbers match I2 (S7). **Clashes with M170 as written:** M170's spec (`mediator/TASKS.md`, M170 "Spec (1)") sets 0.25 / 0.20 / 0.15 s at handles 50 / 75 / 99, as "the Mediator's numbers". I7 and I6 use 0.26 / 0.20 / 0.12 and call 50 and 99 "authored". W5 must build on "M169/M170 as built", so it meets two sets of numbers with nobody to ask |
| 3.3 Lane | **Holds with a warning** | "team leaders 14 to 22 deflections a game": in I2 (S2), 14.2 was the **middle** team; the top teams were 18.7 (2021-22) and 21.7 (2024-25). The steal-share arithmetic and the code (`defPassGrace` 0.25 at `src/tuning.js:357`, `defSecureReach` 0.75 at :356) match |
| 3.4 Dribble hand | **Holds** | `defPokeReach` 0.8 and `defPokeTime` 0.25 (`src/tuning.js:587-588`); I3's numbers match |
| 3.5 Blow-by | **Holds** | Vater and Esteves (44 %) as I3. The L2 disagreement is settled by the code (`src/bot.js:256,1445`, `src/defender.js:489`): I checked, and I1 is right |
| 3.6 Moves | **Holds** | |
| 3.7 Loose ball | **Holds** | `looseSpeed` = `dunkHandSpeed × h / 1.9` at `src/dribble.js:181` |
| 3.8 Jump shot | **Holds with a warning** | variance read as spread (Step 1.3). "Sized so that open to very tight costs about 9 points" tunes to a number: size the effect from the measured spread and the short bias, then check the 9 points |
| 3.9 Fake | **Holds** | 462 ms confirmed by my own read of Wickemeyer; a fixed threshold instead of a chance is right |
| 3.10 Block | **Holds** | 5.5 % and 33 of 46 as I4; `blockRead` at `src/defender.js:303`, `defHandR` (+6 cm) at :559 |
| 3.11 Finishing | **Holds** | |
| 3.12 Rebound | **Holds** | 64 % taken above 2.44 m, as I4 |
| 3.13 Bodies | **Holds** | |
| 3.14 Screens | **Holds** | |
| 3.15 Off the ball | **Holds** | `offDefLag` at `src/offdef.js:27`; live positions read at `src/offball.js:52` |
| 3.16 Transition | **Holds** | CTG numbers checked at the source (Step 3) |
| 3.17 Fouls, free throws | **Holds with a warning** | "ours 91 %" is 31 of 34 shots (I10): enough to say "too high", not more |
| 3.18 Fatigue | **Holds** | |
| 3.19 Nerve | **Holds with a warning** | the numbers match I12, but option B breaks a rule if switched on (Step 4) |
| 4.1 Ratings | **Holds with a warning** | the count of 19 checks out; Quickness and Speed anchors depend on Step 1.1; the Hands anchors clash with M170 |
| 4.2 Candidates | **Holds** | one line each, as asked; I8's verdicts and I7's differences are marked. I spot-checked rows only |
| 4.3 Badges | **Holds** | Q8's answer (an Earlier badge acts on starts the body makes by itself, not on reads) keeps people and bots alike |
| 4.4 Order | **Holds** | I6's pricing notes match (1.3 hours; 25 to 40 % over) |
| 4b.1 Odds | **Holds** | I9's numbers match (AUC 0.71; Brier 0.079 and 0.033; 68 of 3,356). The 0.45 s spread: the code calls it "Spearman 2018", I7 says 2017. Minor |
| 4b.2 CJ's case | **Holds with a warning** | see below |
| 5 Architecture | **Holds** | `sim/context.js:5` ("so the headless game is the browser game: npm run check:node proves it"), seeded at :76; `src/buglog.js:81` records draws; `tools/court/` is Python, as stated |
| 6 Work for a swarm | **Does not hold as written** | see Step 5 |
| 7 Judged | **Holds with a warning** | the Sprint row needs Step 1.1's fix; the rest match the reports |
| 8 Questions | **Holds with a warning** | Q3's "50 ms" and Q11's reason need the fixes above. The recommendations still stand; only Q11's reason changes |
| 9 Gaps | **Holds with a warning** | row 1 is no longer a gap (Step 1.1) |
| 9b Disagreements | **Holds with a warning** | row 4 went the wrong way |
| 10 Scripts | **Holds** | what I7 says it did not check is stated honestly |

**4b.2, CJ's case, in detail.** I reproduced Table A exactly, but only with the "already running" defender **standing still through his 0.25 s lag**. If he keeps running during the lag, every margin is about 0.12 s smaller. With measured bodies (Step 1.1) and a defender who keeps moving, a 75 passer against a 50 / 75 / 99 defender gets margins of +0.47 / +0.45 / +0.42 s at 4 m, +0.30 / +0.28 / +0.26 at 8 m, +0.13 / +0.11 / +0.09 at 12 m and −0.04 / −0.06 / −0.08 at 16 m (`race.out.txt`).

What still holds: a long pass is worse by physics alone (about 0.17 s lost per 4 m); a faster passer wins time back; an Interceptor badge of 0.10 s is a fitting size.

What changes: **"reading the passer is worth more than any rating" holds only for reads of more than about 0.1 s.** With real, slower bodies, ratings count for more than in I7's tables. For a standing defender, going from a 50 to a 99 defender gains 0.12 s; reading 0.10 s early gains 0.10 s; reading 0.30 s early gains 0.30 s. For a defender already running at the lane, 50 to 99 gains 0.04 s, a 0.10 s read 0.04 s, and a 0.30 s read 0.13 s. So a good read is worth about as much as the whole rating range, and a great read is worth more. I7 had ratings at "only about 0.06 to 0.07 s". The message to CJ still stands; the size is smaller.

---

## Step 3: five sources at random

Drawn with `pick5.py` (seed 20261221) from 185 distinct links, plus one replacement draw (seed 20261222).

| # | Report | Source | What the report says | What the source says | Verdict |
|---|---|---|---|---|---|
| 1 | I11 | Cleaning the Glass, league context ([guide](https://cleaningtheglass.com/stats/guide/league_context); [data](https://cleaningtheglass.com/stats/league/context)) | transition 15.6 % of plays; 67.4 % of steals become transition, at 138.2 per 100; live rebounds 29.8 % at 118.2; half court 98.2; putbacks 111.8; season not named | the guide page that was drawn has none of it. The data page that I11 lists beside it has every number exactly, season not named | **Holds** |
| 2 | I2 | Supola, Hoch and Baca 2023, the extra pass ([link](https://www.researchgate.net/publication/369087445)) | 15,479 assisted shots; 0.6 % against 2.3 % turned over by lane crowding | ResearchGate refused; the journal's PDF host is blocked from here; the abstract has no numbers | **Not checked**; replaced by #6 |
| 3 | I8 | Dexerto, 2K25 badges ([link](https://dexerto.com/nba-2k/all-badges-in-nba-2k25-full-list-how-progression-works-2856379)) | 2K24 had 77 badges (the criticism is sourced elsewhere) | "There are just 40 Badges in NBA 2K25, down from 77 in NBA 2K24" | **Holds** |
| 4 | I10 | SI, 2024-25 free throws ([link](https://www.si.com/nba/thunder/news/using-four-factors-to-explain-2024-25-okc-thunder-dominance-part-four-free-throws)) | NBA 2024-25: 78.0 % | "cumulative free throw percentage was 78.0%" | **Holds** |
| 5 | I12 | "Is clutch performance predictable?" ([link](https://themathchecksout.substack.com/p/is-clutch-performance-predictable)) | cWPA; about 5,500 player-seasons; year to year R² 0.26; to the playoffs 0.15; a weak source | the same numbers (3,244 season pairs; 1,352 for the playoff link) | **Holds** |
| 6 | I5 | EA, Madden 23 Gridiron Notes ([link](https://www.ea.com/inside-ea/news/gridiron-notes-madden-nfl-23-gameplay-foundational-football)), cited in a group with a GameSpot link | two placement circles, sized by accuracy, foot placement and pressure; "takes some of Madden's RNG elements and swaps them out" | EA's page only names Skill-Based Passing and catches that follow where the ball is placed. The circles and the RNG line are in the GameSpot link from the same group, which I opened, and which says them | **Holds with a warning**: with links grouped, it is hard to tell which source says what |

Also opened along the way, not drawn: Cabarkapa 2024 and PMC9213321 Table 7 (I3), Barrett 2020 (I10), Daly-Grafstein and Bornn (I4), Wickemeyer (I11). All say what the reports say, **except** two points: I3's "standing start" is not in its table, and I4's "spread" is "variance" in the paper.

---

## Step 4: does any part of I7 break the rules?

| Where | Rule | Finding | Verdict |
|---|---|---|---|
| 3.19 option B and Q12: "a bot's existing release spread widens with the stakes" | no dice where a body can decide; the same for people and bots; I7's own "never: a clock, score or crowd term in a chance" | This widens a random draw by the score and the clock, and only for bots: a score-and-clock term on a die, which I7 bans two lines further down. People get nothing, so bots and people differ. It sits behind a slider at 0, so nothing breaks by default | **Breaks the rules if switched on.** Tell CJ plainly in Q12, or tie it to a body change a person's man would share (I12's "a shorter last look") |
| Q6 (b), "Block kept only as the jump's timing spread for bots" | a stat that does nothing; the same for people and bots | a rating that only changes a bot's draw does nothing for a person's man | **Holds with a warning**: tell CJ it would work for bots only |
| 3.8, "sized so that open to very tight costs about 9 points" | no tuning until a number comes out | setting a body's effect so it reproduces a league average is tuning to a number | **Holds with a warning**: size it from Daly-Grafstein's measured spread and bias; check the 9 points afterwards |
| 2.5, "Dice in a bot's choice … stay" | outcomes predictable | these are choices, not outcomes; they are seeded and logged; I1 lists them | **Holds** |
| 4b.1, M2 curves for bots | bots get abilities, never numbers to reach; never told what they could not see | curves are fitted offline and read from the bot's own view of the floor; M3 stays offline | **Holds** |
| 4.3 Earlier badge, Q8 (b) | the same for people and bots | it moves starts the body makes by itself, for both | **Holds** |
| 5.4, what a person sees | one game for all | the same M1 function bots use, seen a lag late (Q2 b) | **Holds** |

---

## Step 5: could a swarm build from it with no one to ask?

**What is there:** every package has its inputs, its outputs, the files it may write and must not touch, an order, a judge and cross-checks. Choices that are CJ's go to the recommended option behind a switch; gaps go to authored sliders marked [gap]. That is enough to start.

**What is missing or contradicts:**
1. **No merge step (this blocks the build).** Section 6.1 says "each package is one chat, on its own fresh copy of main". But W2 needs W1's `bodysheet.js`, W6 needs W3 and W5, and so on, and nothing is pushed anywhere (no GitHub). Nobody is named to carry one package's files into the next package's copy, or to merge packages that ran side by side. **Fix:** name the Mediator, or a merge package, as the integrator. Each wave starts from "main plus every package of the earlier waves", and every merge is checked with the judge.
2. **Same files in the same wave.** In wave 2, W4 (`stepPoke`), W7 (`defContestModel`) and W8 (the block and `defDeflect`) all write `src/defender.js`. W4, W9 and W10 all write `src/bot.js`. W5 and W6 both write `src/five.js` and `src/teammate.js`, but one after the other, which is fine. Each package names its functions, so this can work, but only with fix 1 and a rule: "change only the named functions; report any other change instead of making it."
3. **Which version of the game?** The reports are at 15955a0. The brief says M159, M161, M169 and M170 have changed or will change the game, and W5 needs "M169/M170 as built". A swarm handed the 15955a0 zip does not have them. **Fix:** say which version the swarm gets, and whether W5 builds M169 and M170 itself from `mediator/TASKS.md`.
4. **M170's numbers against I7's** (3.2 above): pick one set.
5. **W1 with the wrong first push:** 4b.2's 12 to 16 m/s² would be used "until a source is found". The source is in Step 1.1. W2's check against combine times would then fail a correct body. Check against F0 and V0 bands instead (F0 6.3 to 7.7 N/kg, V0 8.0 to 9.0 m/s, Jiménez-Reyes 2018), and use the combine only once the moving start is modelled.
6. **The contest's size:** variance against spread (3.8).
7. **Smaller points:** two line numbers are off: `icIntercept` is at `src/intercept.js:86`, and the `meetPlan` ramp is at `src/teammate.js:106`, as `0.5 + safe / (2 × MEET.sure)`. The pass speed at 75 drops from 13 to 11.8 m/s, and nobody is told to watch for it.

**Verdict for section 6:** does not hold as written because of point 1. With points 1 to 3 added, it holds with a warning.

---

## The five fixes before a task is written (most important first)

1. **First push from the force-velocity studies:** about 7 m/s² (6.3 / 7.0 / 7.7 for ratings 50 / 75 / 99), with top speed about 8.0 / 8.5 / 9.0 m/s, not 11 to 22 from combine times. Correct 2.3, 4b.2's anchors and its "reading beats any rating" sizes, the 7.1 Sprint row, W2's check, row 1 of section 9, row 4 of 9b, and Q11's reason. Tell CJ breaks may get slower.
2. **Name who merges the packages,** say what each wave starts from, and add the "change only named functions" rule.
3. **Say which version of the game the swarm gets,** and settle M170's hands numbers (0.25 / 0.20 / 0.15 s in the task, against 0.26 / 0.20 / 0.12 in I7).
4. **The contest:** 56 % and 38 % are variance (about +25 % and +17 % in spread). Size the contest from the measurement, not to hit 9 points.
5. **Nerve option B:** tell CJ in Q12 that it puts the score and the clock on a draw only bots have, or replace it with a body change a person's man shares.

## What I did not check

- I played no game and watched nothing. I re-ran only I7's closed-form arithmetic.
- I did not open most of the reports' sources: six drawn at random (one unreadable) and five more along the way.
- I did not read the reports in full. I looked up each number I7 cites in its report; report numbers I7 does not use were not checked.
- I did not check section 4.2's 60 rows against I8 one by one. I spot-checked a handful, and they matched.
- How the NBA combine starts its sprint clock: not found. The moving-start explanation rests on Weakley's measured offsets and the arithmetic; the combine's own method is unknown.
- Not reachable from here: the Supola paper (ResearchGate refused; the journal's host is blocked) and the IJSPP sprint paper (refused).

## Scripts (`interact-check/`)

- `pick5.py`, `pick5.out.txt`: the seeded random draw of sources.
- `claims.py`, `claims.txt`, `claims.out.txt`: each I7 number looked up in its report.
- `race.py`, `race.out.txt`: sprint times with and without a moving start; the head start needed to match combine times; I7's Table A reproduced, then with a defender who keeps moving and with measured bodies; what reading early is worth against the rating range. Run with `python3 -I race.py` (needs numpy).
