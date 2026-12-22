In our game a body turns to face a new way about four to ten times faster than any measured person: a standing about-face takes under 0.2 s, against about 1.5 s for young adults turning as fast as they are told.
Starting from standing is also too sudden: our players reach 3 m/s in under a tenth of a second, while real athletes need about 0.15 to 0.2 s just to move their body the first quarter metre.
Our on-ball defender slides and backpedals much faster than measured people (about 5 m/s, where the best numbers found are 2.3 to 2.6 m/s peak for a shuffle). He also turns and runs at full speed the instant he is about a metre out of place, with no drop step or open step costing him anything.
Quickness changes how fast a body speeds up, brakes and plants, but not how fast it turns; and every defender bot shares one quickness value.
Several things have no measured numbers anywhere I or my helpers looked: drop step and open step times, slide top speed, how long a slide can be held, and how fast a basketball pivot turns. The table at the end marks each of those.

---

# B1: How a body turns, starts and slides (research, 21 Dec 2026)

Brief B1. This report does not redo the starts, stops and planted cuts already in `docs/research/movement-realism.md` and `src/movereal.js`. I read both and only add what they leave out.

What I did:
- I read the code that turns, slides and starts a body.
- I staged drills in the headless game: `out/turns/turns.js` for the player, `out/turns/defslide.js` for the on-ball defender. Outputs are in `out/turns/q50.txt`, `q75.txt` and `q99.txt`, one per quickness rating.
- Two helper researchers searched papers. Their sources are listed below with how sure each one is.

What these numbers are:
- Everything from the game is counted: positions, speeds and facing, logged every 1/120 s step. I did not watch any of it drawn, so nothing here says how it looks.
- Fatigue was off for the numbers below (`P.fatigueOn=0`), because with it on the later sprint drills started tired. With fatigue on, the 10 m sprint at quickness 75 took 1.93 s instead of 1.55 s.

## 1. What in our game turns, starts and slides (file and line)

| Thing | Where | What it does |
|---|---|---|
| Facing while jogging or sprinting | `src/player.js` 194–199; `src/stance.js` 34–52 | Facing chases the direction of travel. Each step it closes the share `1 - exp(-turnRate·dt)` of the gap. `turnRate` is 16 (`src/tuning.js` 103), and a sprint keeps half of it (`sprintTurn` 0.5, `src/tuning.js` 30). There is no cap in degrees per second. |
| Facing while square to the basket (guarded) or in the L2 off-ball stance | `src/stance.js` 99–104 (`hipTurn`) | 540 °/s (`hipTurnRate`, `src/tuning.js` 50). Speed lowers it by up to 60% (`hipTurnSpeedLoss`). |
| On-ball defender's facing | `src/defender.js` 421–426 | Square: `hipTurn` toward the handler. Open: the same exponential `turnRate` chase as yours. |
| Defender opens his hips (turn and run) | `src/defender.js` 370–372 | Opens when more than 1.2 m (`defOpenDist`) from his guard spot in a direction more than 60° off his facing. It is instant: the top speed jumps from the slide share to full (`src/defender.js` 374). There is no drop step or open step and no cost. |
| Slide and backpedal speeds, player | `src/player.js` 74–77; `src/stance.js` 96–98 | `moveSide` 0.65 and `moveBack` 0.7 of the stance's top speed (jog 4.5 m/s), so 2.9 and 3.2 m/s. |
| Slide and backpedal speeds, defenders | `src/defender.js` 374, 492; `src/help.js` 34, 127 | 0.65 (`defSide`) and 0.7 (`defBack`) of the man's own top sprint speed (M43, `ownSpeed`), so 4.55 and 4.9 m/s for a 7.0 m/s body. In the L2 stance, perimeter defence adds or removes up to 10%. |
| How long a slide can be held | none | No limit apart from the fatigue bar. |
| Starting from standing | `src/player.js` 108–113; `src/stance.js` 33–53 | Straight to the target speed at `accel` 38 m/s², or 9 m/s² above a jog. Quickness sets `accel` (`src/ratings.js` 52): 27.6 at quickness 50, 48 at 99. The defender uses `defAccel` 30 (`src/defender.js` 390). Realistic movement does not touch speeding up yet (`src/movereal.js` 9: "Speeding up and turning the facing are steps to come"). |
| Cuts and reversals at speed | `src/movereal.js` 32–82 | Already documented in `movement-realism.md` §6. |
| Turning with a dead ball (pivot) | `src/pivot.js` 128–132 | The body swings round the planted foot at no more than `pivotStepSpeed` 2.2 m/s (`src/tuning.js` 344) at its distance from the foot (0.1 to 0.45 m). That is 280 °/s at a full stride and up to 1260 °/s close in. A 180° pivot at 0.3 m takes about 0.43 s. This is worked out from the code; I did not stage it. |
| Quickness and turning | `src/ratings.js` 51–52 | Quickness writes only `accel` and `decel`, plus plants and braking through `realQ` (`src/movereal.js` 16). `turnRate`, `hipTurnRate` and `pivotStepSpeed` are the same for every body. |
| Defender quickness per player | `src/help.js` 29, `src/defender.js` 390, `src/help.js` 132 | Each body has its own top speed (`kit.off.sprintSpeed`), but every defender speeds up at the one `P.defAccel`. I found no per-player quickness for defenders: I searched for `accel` and `quick` in `src/kit.js`, `src/players.js`, `src/five.js`, `src/help.js` and `src/botprofiles.js`. I did not check every bot path. |

## 2. Staged turns in the game (headless, 120 Hz, no ball, defender off; `out/turns/turns.js`)

How each drill runs:
- The player starts at (-11, 0) facing +x.
- Run-up: 1.6 s at a jog or at a sprint.
- Then the stick is turned by the angle and held there for 2.5 s.

What the columns mean:
- **face ±10°**: time until the facing is within 10° of the new heading.
- **move ±10°**: time until the direction of travel is within 10° of it.
- **peak yaw**: the largest facing change in one step, as °/s.
- **brake / plant**: time spent in the braking steps and on the plant foot (`src/movereal.js`).

Quickness 75 (`q75.txt`):

| Drill | face ±10° | move ±10° | peak yaw | brake / plant |
|---|---|---|---|---|
| Standing, stick 90° | 0.14 s | 0.02 s | 1348 °/s | 0 / 0 |
| Standing, stick 180° | 0.18 s | 0.02 s | 2696 °/s | 0 / 0 |
| Standing, light stick (0.15) 180° | 0.18 s | 0.07 s | 2696 °/s | 0 / 0 |
| Jog 4.5 m/s, 90° | 0.33 s | 0.23 s | 516 °/s | 0 / 0.28 s |
| Jog 4.5 m/s, 180° | 0.86 s | 0.72 s | 2696 °/s | 0.25 / 0.45 s |
| Sprint 7.0 m/s, 90° | 0.78 s | 0.57 s | 383 °/s | 0.33 / 0.28 s |
| Sprint 7.0 m/s, 180° | 1.46 s | 1.13 s | 1393 °/s | 0.67 / 0.45 s |

Standing start (stick and sprint from still):
- Quickness 75: 4.4 m/s after 0.12 s, 5 m after 0.83 s, 10 m after 1.55 s.
- From standing, the body is at 3 m/s after 0.083 s. It covers about 1.1 m in the first 0.3 s whichever way it turns.

By quickness (`q50.txt`, `q99.txt`):
- The standing facing turn does not change with quickness: 0.18 to 0.19 s for 180° at quickness 50, 75 and 99.
- Jog 180° to moving the new way: 1.02 s at 50, 0.72 s at 75, 0.55 s at 99.
- Sprint 180°: 1.62 s at 50, 1.13 s at 75, 0.88 s at 99.
- 10 m sprint: 1.58 s at 50, 1.55 s at 75, 1.53 s at 99. Quickness moves the 10 m time by only 0.05 s, because only the first 0.1 to 0.2 s, up to a jog, uses `accel`.

Oddities I counted but did not explain:
- "Standing, stick 135°" logs about 0.8 s in a plant state, but the body is already at 3 m/s in 0.08 s; the 180° drill shows no plant. Not followed up.
- A 45° sprint cut logs about 0.65 s of plants, which looks like more than one plant in a row. Not followed up.

## 3. Staged defender (`out/turns/defslide.js`)

How it runs:
- The handler stands still at the origin holding the ball. The defender starts 1.5 m away, square to him.
- The defender's stick (`def.input`) is held for 2.5 s. Quickness is the default (`defAccel` 30); his top speed is 7.0 m/s.

| Drill | Peak speed while still square | Held square for | Time to 1 m / 3 m |
|---|---|---|---|
| L2 slide sideways | 5.2 m/s | 1.43 s, then opens at 2.7 m from the handler (leaves the stance range) | 0.40 s / 0.84 s |
| L2 backpedal (straight away) | 4.9 m/s | 0.84 s, then opens at 4.6 m | 0.37 s / 0.78 s |
| Plain stick sideways or away (no L2) | opens on the first step | 0 s | 0.26 s / 0.54 s, at full 7 m/s |

- Without L2, a full push opens the hips on the first step: the guard target is 3 m out, which is past `defOpenDist`. The defender then runs at full speed in any direction from a standing square stance.
- Running straight back, he covered 3 m in 0.54 s. That includes the 180° turn of his facing, which takes about 0.18 s, the same as the player's.
- The L2 slide's first step logs as "open" before the stance takes over. I did not look into that one step.

## 4. Real numbers, by topic

A reminder on these numbers:
- "[full]" means the full text was read. "[abstract]" or "[snippet]" means only that was seen, so it is less sure.
- "Worked out" means my own or my helpers' arithmetic on published values; it is not something the authors measured.

### Turning to face a new way while standing

- **Young adults, own-pace standing turns.** Khobkhun et al. 2022, Applied Sciences 12:5474 [full]. 20 people, 10 men and 10 women.
  - Turn speed: 79 ± 10 °/s for 180° and 97 ± 21 °/s for 90°.
  - Steps: 3.25 for 180° and 1.95 for 90°.
  - Order: head, then trunk, then pelvis, then feet. Pelvis onset was 0.58 s after the cue for 180°.
- **Young adults, fastest paced turn (180° in 1.5 s).** Khobkhun & Thanakamchokchai 2023, Sci Rep 13:22112 [full]. 50 people, 25 men and 25 women.
  - Peak head yaw: about 295 °/s (median) for both men and women.
  - Steps: 2.5 for 180°, about 112° to 122° of turn per step.
  - Lead foot leaves 0.46 s after the cue for men and 0.51 s for women (a significant difference).
  - Pelvis yaw speed was not reported.
- **Ceilings found for how fast a pelvis turns.**
  - Elite female dancers' pirouette: about 360 to 375 °/s (8 dancers, Cullen et al., J Dance Med Sci [abstract]).
  - Baseball pitchers with the feet planted: 675 °/s (11 adolescent elite pitchers; Leenen et al. 2022, Front Sports Act Living [full]). This is a hip rotation, not a body turning over the floor.
- **No standing-turn speeds found for athletes or basketball players.**

### Turning while jogging and sprinting

- **Single-step cuts at about 3 m/s.** 7 adults, 5 men; Qiao, Brown & Jindrich 2014, J Exp Biol 217:432 [full].
  - Aiming at 45°, the body's path turned only about 25° to 27° in the turning step; the rest happened in the steps around it.
  - Body yaw at touchdown was 65 °/s.
  - Single-step turns of 28° to 42° are reported in Jindrich et al. 2006 (J Biomech) [abstract plus figures cited by Qiao].
- **Running on circles at top speed.** 5 recreationally fit men; Chang & Kram 2007, J Exp Biol 210:971 [full].
  - Top speed: 7.7 m/s straight, 5.7 at a 6 m radius, 4.5 at 3 m, 3.0 at 1 m.
  - Worked out from these: sideways push of about 5.3 m/s² at 6 m up to about 8.9 m/s² at 1 m. Heading change of about 15° per step at 6 m and about 46° per step at 1 m.
  - Step rate stays about 3.3 to 4 steps/s.
- **Soccer curve sprint.** 28 professional under-20 players; Loturco et al. 2020, Biol Sport [full].
  - 9.15 m radius at about 6.3 to 6.5 m/s, against 6.7 m/s straight.
  - Worked out: about 40 °/s of heading change.
- **Basketball curve sprint along the 3-point line.** 30 national-level players; Baena-Raya et al. 2023, JSCR [abstract]. Slower than straight; no speed values in the abstract.

### Defensive slide (shuffle)

- **5-5 shuffle (5 m out, 5 m back).** 140 elite men (NBA, G-League, EuroLeague, NCAA D1), 2.0 m tall; Leidersdorf et al. 2022, Sports 10:186 [full].
  - Fast half 2.67 ± 0.07 s, slow half 2.87 ± 0.08 s.
  - Worked out: about 3.7 m/s average, turn included. Peak speed was not reported.
- **Peak pelvis speed in a shuffle: 2.3 to 2.6 m/s.** 16 adults; Mohr & Federolf 2021, Eur J Sport Sci [snippet for the numbers, abstract for the finding that it falls with fatigue].
- **Approach speed: 2.1 ± 0.4 m/s for a shuffle against 3.4 for a side-step cut.** Young recreational athletes; Gait & Posture, about 2016 [snippet].
- **2-2 shuffle: 1.23 s for faster and 1.40 s for slower national players.** Already in `movement-realism.md` [S9].
- **First move of a reactive shuffle.** 37 national-level athletes; Pojskic, Sekulic et al. 2019, J Sports Sci Med 18:623 [full].
  - From a low, wide stance, a shuffle to a sensor 1.8 m away took 0.68 to 0.70 s, reaction included.
  - Non-agility athletes took 0.86 s.
- **Shuffles in games.** Elite men; Khoramipour 2021 [full].
  - Guards: about 66 high-intensity shuffles a game, about 2.2 s each.
  - Bigs: about 22 a game, about 3.2 s each.
- **How long a maximal slide can be held before speed drops: none found.**
- **The distance at which turning and running beats sliding: none found as a measurement.**
  - Coaching pages say to cross over from about 4 yards (3.7 m).
  - Volleyball (Buekers 1991, cited second-hand) says slide for short, cross over for long.

### Drop step, open step and other lateral starts

- **Sideways sprint starts from a ready stance.** 22 male athletes; Vuong et al. 2022, J Hum Kinet 85:13 [full]. Times are after a reaction time of 0.24 to 0.26 s.

  | Start | 0.25 m | 1 m | 5 m |
  |---|---|---|---|
  | Jab step | 0.14 s | 0.40 s | 1.24 s |
  | Crossover (pivot) start | 0.18 s | 0.45 s | 1.27 s |
  | Counter step | 0.20 s | 0.43 s | 1.21 s |

- **Base-steal style 90° turn-and-go.** 14 male varsity baseball players; Miyanishi & Endo, ISBS [full]. The start phase takes about 0.80 s for both crossover and jab step, ending at 3.4 to 3.5 m/s.
- **Drop step and hip turn for a 180° defensive start: none found with times.** A study of 14 college women says the hip turn beat the drop step, but its numbers could not be opened.

### Backpedalling

- **High-school boys running backwards.** 34 boys; Uthoff et al. 2018, Sports 6:77 [full].
  - Average 4.0 to 4.1 m/s over 10 m and 4.6 m/s over 20 m.
  - That is 73% to 76% of their forward speed.
- **Collegiate soccer.** 21 players; Uthoff et al. 2021 [abstract]. 29% slower backwards over 20 m.
- **Elite women's rugby sevens.** 16 players; Brennan et al. 2026 [full].
  - Fastest backward stride 5.3 m/s, against 8.45 forward.
  - Worked out: backwards is about 63% of forward at top speed.

### First step from a defensive stance and from triple threat

- **Reaction before the first move.** 0.23 to 0.26 s to a light (Vuong 2022; Knudsen & Andersen 2017).
- **Basketball reactive agility.** 12 state-level men; Scanlan et al. 2015 [abstract].
  - Response time: 0.31 s for starters against 0.43 s for non-starters.
- **After the reaction.** The first 0.25 m takes 0.14 to 0.20 s and the first metre 0.40 to 0.50 s (Vuong 2022, above).
- **Triple-threat first step (jab step or direct drive): no basketball measurement found.** The jab-step row above is the nearest.

### Turning with the ball (pivot)

- **Pivot speed or time, free-foot stride and spin-move kinematics: none found.**
- **Pivots and ACL tears.** Pivoting was the action in 47% of 23 NBA ACL tears (Hurley et al. 2024 [abstract]). This is context only.

### Ordinary against quick bodies (what was found)

- **Shuffle tests.**
  - 2-2 shuffle: 1.23 s against 1.40 s, a 14% gap.
  - 5-5 shuffle: 2.67 s against 2.87 s, a 7% gap. The faster elite shufflers were slightly lighter and about 3 cm shorter, and pushed harder sideways (9.5 against 8.9 N/kg).
- **Reaction.** Agility athletes react about 0.17 s sooner than non-agility athletes (Pojskic 2019). Basketball starters respond about 0.12 s sooner than non-starters (Scanlan 2015).
- **Sex.** Women's lead foot left a fast 180° standing turn 0.05 s later than men's (Khobkhun 2023).
- **Height.** Shorter subjects were slower in lateral starts (Ostarello 2002, ISBS [full]).
- **None found:** whether quick athletes turn their bodies faster in degrees per second.

## 5. Where this pulls against the rules

- **"Nothing faster than a body could be."**
  - The facing turn: a standing about-face in 0.18 s with no step taken, and a 2700 °/s first frame.
  - The instant first step.
  - The defender's 5 m/s slide.
  - All three are faster than any number found. They are not dice; they are values with no source (`turnRate` 16 has no source line in `src/tuning.js` 103).
- **"A stat that does nothing."**
  - Quickness does nothing to turning.
  - Defender bots cannot differ in quickness at all (one `defAccel`).
- **What a fix would need.** Turning could become a body action, with steps and a turn speed, without any dice: everything above is physical and timed. Where numbers are missing (drop step, slide hold, pivot speed), a value would have no source today. Whether to wait for one or build without one is CJ's call.

## 6. Real against ours

Quickness 75, fatigue off. "How far apart" is ours compared with the real value.

| What | Real (source) | Ours (where measured) | How far apart |
|---|---|---|---|
| Standing 180° facing turn | about 1.5 s fastest paced, 2.5 steps; own pace 79 °/s (Khobkhun 2022, 2023) | 0.18 s to within 10°, no steps, peak 2700 °/s in one 1/120 s step (turns.js) | about 8× quicker |
| Standing 90° facing turn | own pace 97 °/s, 1.95 steps (Khobkhun 2022) | 0.14 s (turns.js) | about 7× quicker than own pace |
| Pelvis turn rate ceiling | about 360 °/s pirouette; 675 °/s pitching hips (Cullen; Leenen 2022) | square hip turn 540 °/s (`hipTurnRate`); open facing has no cap | square: between the two ceilings; open facing: no ceiling |
| Heading change per step, running | 28° to 42° in one cut step at 3 m/s; about 15° per step at 6 m radius to 46° per step at 1 m radius when sprinting curves (Jindrich, Qiao, Chang & Kram) | jog 45° cut redirected in one plant of 0.21 s; jog 90° in 0.23 s (turns.js) | ours turns about 45° to 90° in one plant; real single steps reach about 40° |
| Sideways push in a curve | about 5.3 to 8.9 m/s², worked out from Chang & Kram 2007 | 10 m/s² (`realGrip`) at any speed | 10% to 90% more |
| Facing turn while sprinting | no direct number found | `turnRate` × 0.5, exponential; 90° facing within 10° at 0.78 s including the plant | can't compare |
| First step from stance: first 0.25 m | 0.14 to 0.20 s after reaction (Vuong 2022) | about 0.11 s (worked out from 38 m/s²; 3 m/s at 0.083 s, measured) | about 1.5× quicker |
| First metre | 0.40 to 0.50 s after reaction (Vuong 2022) | about 0.28 s (worked out) | about 1.6× quicker |
| Lateral 5 m from stance | 1.21 to 1.29 s (Vuong 2022) | defender running: about 0.83 s (defslide.js, 3 m 0.54 s plus 2 m at 7 m/s) | about 1.5× quicker |
| Defender slide speed | peak pelvis 2.3 to 2.6 m/s (Mohr, snippet); elite 5-5 average 3.7 m/s (Leidersdorf 2022) | 4.55 m/s cap, 5.2 m/s peak measured in L2 (defslide.js) | 1.4 to 2× faster |
| Player slide speed (square, with ball) | as above | 2.9 m/s (`moveSide` × jog) | inside the range |
| How long a slide can be held | none found | unlimited apart from fatigue | — |
| When the defender turns and runs | coaching figure 3.7 m; nothing measured | over 1.2 m from his spot and more than 60° off his facing (`src/defender.js` 371) | no real number to compare |
| Drop step and open step cost | none found (hip turn said to beat drop step, numbers not reached) | no cost: full speed at once, facing turns in about 0.18 s | — |
| Backpedal speed | 4.0 to 4.6 m/s average (boys); 5.3 m/s top (elite women); 63% to 76% of forward | defender 4.9 m/s (0.7 × 7.0); player 3.2 m/s | defender at the top of the range; share 0.7 inside it |
| Triple-threat first step | none found (jab step above is nearest) | same as the standing start | — |
| Pivot with the ball | none found | 280 °/s at full stride, about 0.43 s per 180° at 0.3 m (`src/pivot.js` 128–132, from code, not staged) | — |
| Quick against ordinary, turning | none found | no difference: quickness does not change `turnRate`, `hipTurnRate` or `pivotStepSpeed` | — |
| Quick against ordinary, shuffle | 7% to 14% faster on tests | defender slide: no difference between defender bots (one `defAccel`); player: quickness changes speeding up only | — |

## 7. Not done and not checked

- **The pivot was not staged:** its numbers come from the code. The triple-threat first step with rules on was not staged either.
- **Not checked:**
  - Help defenders and the teammate (`src/help.js`, `src/teammate.js`). They use the same `turnRate` chase and slide shares, so I expect the same results, but that is a guess.
  - Online.
  - The drawn animation: whether the feet step during our facing turns.
- **Papers that might hold the missing numbers but could not be opened:**
  - The drop step against hip turn study.
  - Sekulic et al. 2017, basketball defensive agility.
  - Scanlan 2011, shuffle durations.
  - Rovan et al. 2014, steps needed to turn at different speeds.
- **The helpers' web search budget ran out partway**, so "none found" means none found in about an hour each, not that nothing exists.
