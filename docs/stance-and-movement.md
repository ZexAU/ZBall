# Stance, lateral movement and side-to-side dribbling

Research and a proposal, now built: see "Square stance, slides and dribble moves" in the README for what
the game does and the slider names. Auto-picking the ball hand while running is not built: the hand changes only
through a move. It covers how real players move when they
face one way and travel another (slides, backpedals, turning to run), how a ball handler
dribbles from side to side, and how ZBall could model both without breaking the
[design principles](design-principles.md). The decisions it needs from the director are listed
at the end.

It is written to fit around the work going on in parallel: **R2 sprint** (with a lower base
speed) and an **L2 back-to-basket stance** that protects the ball.

## The short version

- **Facing and movement become two separate things.** Today the body always turns to face
  where it moves (`pl.yaw` follows velocity in `stepPlayer`), and the defender moves at full
  speed in every direction while facing the ball. Real players face the play and move under
  their hips: forward, sideways (a slide) or backward (a backpedal), and each is a lot slower
  than the one before.
- **Speed depends on the angle between facing and movement.** Measured numbers put a defensive
  slide at roughly half of sprint speed and a backpedal at about 70% of forward running. In the
  game: forward 1.0, sideways about 0.65, backward about 0.7 of the base speed, blended
  smoothly in between.
- **Stance when guarded, run when not, sprint means turn and run.** Without R2, a player who
  is guarded (or guarding) faces the focus of the play and slides. R2 opens the hips toward the
  stick and runs. L2 faces away from the defender and protects. That is three facing modes,
  one rule each.
- **Changing direction costs time, and that time is what a crossover wins.** A plant (braking
  to reverse) and a hip turn (opening from a slide to a run) are explicit, logged costs. A
  defender who sees the move `defReaction` late and then pays the plant falls behind by a
  readable, repeatable amount. No dice.
- **The dribble gets a hand.** `ctl.hand` is left or right. The dribble anchor sits on that
  side. A crossover is one push aimed at the other hand's anchor, and the push solver in
  `dribblePush()` already does the maths. Move types (front cross, between the legs, behind
  the back) are short paths for the hand anchor before the push, so they differ in where the
  ball travels, which decides how exposed it is to a poke.
- **The off arm and the body protect the ball.** A dribble on the far side of the body from
  the defender, behind the off arm, cannot be poked. That makes "dribble with the hand away
  from the defender" a rule the player can see and use.

## Part 1. What real players do

### 1.1 How fast each direction is

| Movement | Real measurement | Share of forward | Source |
|---|---|---|---|
| Forward sprint | 3/4 court sprint (22.9 m from a standing start): typical 3.2 s, best 3.06 s at the 2026 NBA combine, so about 7.1 m/s average and over 8 m/s at the end | 1.0 | [NBADraft.net 2026 combine results](https://www.nbadraft.net/2026-nba-draft-combine-athleticism-testing/) |
| Lateral shuffle (defensive slide) | 5-5 shuffle (5 m out, reverse, 5 m back): elite basketball players 2.67 to 2.87 s, about 3.5 to 3.75 m/s average including one reversal | about 0.5 of sprint top speed | Leidersdorf et al. 2022, *Sports* 10(11):186 ([PMC9697629](https://pmc.ncbi.nlm.nih.gov/articles/PMC9697629/)) |
| Backpedal | Maximal backward running is about 70% of maximal forward running (6.42 vs 9.10 m/s in Weyand et al. 2010), with shorter strides and faster turnover | about 0.7 | Uthoff et al., review of backward running ([core.ac.uk](https://core.ac.uk/download/161882308.pdf)) |
| Dribbling (straight line) | 20 m sprint: 4.11 s without the ball, 4.83 s dribbling with the strong hand (18% slower), 5.30 s with the weak hand (29% slower). Change-of-direction course: 22% slower with the ball. Youth players; the gap shrinks with skill | 0.82 strong hand, 0.71 weak hand (youth) | "Dribble deficit" study, *Biology of Sport* 2020 ([PMC7433332](https://pmc.ncbi.nlm.nih.gov/articles/PMC7433332)) |

The lane agility drill at the NBA combine mixes all of these on purpose: sprint forward, slide
across the baseline, backpedal up the lane, slide back, all while facing the same way. Guards
run it in about 10.2 to 10.9 s, forwards 11.0 to 11.4 s, centres 11.5 to 12.3 s
([Topend Sports, lane agility](https://www.topendsports.com/testing/tests/agility-lane.htm)).
That spread by position is a good target for a "lateral quickness" rating.

Coaches split the slide from the run by distance. The slide is for short distances (roughly
under 15 feet, about 4.5 m): it starts and stops quickly and keeps balance. Over longer
distances a defender uses a crossover step or turns and runs, and that is faster but easier to
beat with a change of direction
([Breakthrough Basketball, crossover step](https://www.breakthroughbasketball.com/defense/defense-crossover-step)).
The slide itself should push off the trail leg rather than drag it
([Breakthrough Basketball, step slide](https://www.breakthroughbasketball.com/defense/step-slide)).
These are coaching views, not measurements, but they match the numbers above.

### 1.2 Speeding up, stopping and cutting

- **Acceleration and braking are about equal in size.** IMUs on professional players measured
  peak horizontal acceleration of about 9.7 and deceleration of about 9.7 (no significant
  difference) over the shortest windows
  ([Roell et al. 2020, *Frontiers in Sports and Active Living*](https://pmc.ncbi.nlm.nih.gov/articles/PMC7739610)).
  The game uses 38 m/s² to speed up and 50 m/s² to stop, several times higher. That is an
  arcade choice and it is fine, but sprinting is where a lower acceleration would read as
  weight: a sprint that takes a second to build is a sprint the defender can see coming.
- **The sharper the cut, the slower you must be going into it.** The "angle-velocity
  trade-off": at higher entry speed the turn comes out rounder and wider, a 90° cut needs a
  longer braking distance than a 45° cut, and fast 90° cuts often take three to five steps. A
  110° cut loads the leg sideways more than three times as much as a 45° cut
  ([Dos'Santos et al. 2018, *Sports Medicine*](https://link.springer.com/article/10.1007/s40279-018-0968-3)).
  In game terms: the faster you go, the slower you can turn, and a reversal costs a plant.

### 1.3 The ball handler

Coaching guidance is consistent across sources
([Coach's Clipboard, dribbling](https://www.coachesclipboard.net/Dribbling.html),
[UGA open text, dribbling fundamentals](https://open.online.uga.edu/basketball/chapter/fundamentals-dribbling/)):

- **Control dribble** (defender close): crouched, body between the ball and the defender, ball
  low, back and close to the body, off arm out as a bar. The arm shields; pushing off with it
  is a foul.
- **Speed dribble** (open floor): the ball is pushed out in front, at waist height or higher,
  head up, as fast as the ball can be controlled.
- **Which hand:** the one away from the defender. Turning the body so it sits between the ball
  and the defender does the same job.
- **Crossover:** one bounce in front of the body to the other hand, then change direction.
  Quick and low.
- **In-and-out:** fake a crossover (the hand rolls over the ball toward the middle and back)
  and go the same way.
- **Hesitation (rocker):** come at the defender, stop on the inside foot and rock back, then go
  past when the defender closes.
- **Between the legs and behind the back:** used when a defender overplays one side. The body
  gets ahead of the ball first, so the ball is protected while it changes hands.
- **Spin:** reverse pivot on the front foot and pull the ball around the body. The blind side
  is the danger.
- **Retreat dribble:** back off a trap or pressure, then cross over to escape.

Skilled dribblers keep the ball in the hand longer and catch and release it lower than
unskilled ones (motion capture at 250 Hz, [Hirata et al. 2011, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/4779)),
and experts are more consistent in where the ball lands front to back, though not more accurate
on average ([Park and Jeong 2023, *IJERPH* 20(10):5788](https://pmc.ncbi.nlm.nih.gov/articles/PMC10218343/)).
So "handle" as a rating is less about how close each bounce comes back and more about how low,
how quick and how repeatable it is.

### 1.4 Facing against the defender

A study of 1,736 one-on-one dribbles in elite football found that the defender's hip
orientation relative to the attacker was the single most useful body-pose feature for
predicting whether the dribble got past
([Schepers et al. 2025, arXiv:2506.22503](https://arxiv.org/pdf/2506.22503)). It is football,
not basketball, but the mechanism is the same one coaches describe: a defender whose hips are
turned one way has to turn them back before they can go the other way. That is the reason to
model facing as its own state and make turning it cost time.

### 1.5 How other games split the controls

NBA 2K puts sprint on the right trigger, a quick "protect" on a tap of the left trigger (held
to back a defender down in the paint), and every dribble move on the right stick, which is also
its shot stick: a quick flick is a move, a hold is a shot
([2K26 gameplay guide](https://nba.2k.com/2k26/game-guide/gameplay/),
[Operation Sports dribble tutorial](https://www.operationsports.com/the-ultimate-dribble-tutorial-for-nba-2k26)).
That is the same R2 and L2 split this project is building, and it shows the one real input
conflict: our right stick already loads the shot meter from the first frame it is tilted.

## Part 2. What the game does today

- `stepPlayer` (`src/player.js`) moves toward the stick at `maxSpeed` (6.5 m/s) times
  `dribbleSpeedMult` (0.9) with the ball, the same speed in every direction. `pl.yaw` turns
  to face velocity at `turnRate`. Shots lock facing.
- The dribble anchor (`ANCHORS.dribble` in `src/handling.js`) is always on the right
  (`dribbleSide` 0.42 m). There is no left hand.
- `dribblePush()` (`src/dribble.js`) solves the push so the bounce comes back to where the hand
  will be, and `airSteer` corrects it in flight. This is exactly the tool a crossover needs:
  aim the push at the other hand instead.
- The defender (`src/defender.js`) faces the handler and moves at `defSpeed` (5.5 m/s) in any
  direction, sideways included. It pokes when the dribble stays inside `defPokeReach` for
  `defPokeTime`, from any side.

### L2 on defence helps a person stop in front of his man (M193, M195, setting `defHelp`, 3)

CJ, 23 Dec: L2 "should give a slight lock on/deceleration assist". Without it a stop takes 2.0 m from 4.9 m/s, so he had to press L2 and let the stick go 3.3 m before his man, and with the stick kept at him he
always ran into his chest. Two helps, both on since M195 (tuning panel > Defender > L2 on defence): 0 as before, 1 lock on, 2 a harder stop, 3 both. A person guarding the ball only; bots wait for M192.
- **Lock on** (`defLock`, `defLockStep` in `src/defender.js`): with L2 held and the stick at his man, he goes at him no faster than his body can still brake from to stand `defGuard` (1.3 m) in front of him, from however far that takes
  (the round-the-man frame keeps its 4 m). It reads his man where he saw him `defReaction` ago, gone on as he was going, and takes speed only along the stick, never sends him back. A stick that points more than `defLockAim` (0.8 m) past his man is a run beside him and is not touched.
  The push he ran in with does not take him closer; the stick let go and pushed again from his place closes in. It lets go as the stance does: L2 let go, R2, a loose ball, the man by him.
- **A harder stop** (`defLockBrake`, 8.5 m/s² for a 75 body instead of `realDecel` 6): whatever he slows for with L2 held, the braking steps before a cut included. At 6 it adds nothing.
- **He stops, and then he stands** (M195, `defSettle`, `defSettleStep` in `src/defender.js`; CJ: "how floaty our player feels"): with L2 held and the stick let go he brakes once, evenly, to end at his place; never softer than his own stop (`realDecel`), never harder than
  `defLockBrake`. Then he stands. Nothing has a speed that fades out. Short of his man he stays where he stopped, and a new push closes in. In his man's chest or beside him by more than `defSettleStep` (0.5 m) he goes to his place at the pull's one speed (about 1 m/s, `defAssist`) and stops;
  the same when his man moves, from the first step.
- **He goes down** (M195, `defLow` 0.12 m at 1.90 m, drawing only, `S.low` in `src/anim.js`): every defender on the ball is drawn about 12 cm under a stand, L2 or not; with L2 held, whoever holds it, he goes as much lower again as he slows, and comes up when it is let go (`def.l2Low`, in the online snapshot).
- `node tools/l2-stop.js` stages the run-outs (a man who stands, comes, goes across, goes away; a run beside him; a drive right after); `sheet OUTDIR` draws them. The log and the pause menu's row say the last run-out in numbers.

### Own speeds (M43, switch `ownSpeed`, on in /test/)

With `ownSpeed` 1 every body moves at its own build's speed, from one source: upright, its sprint (`sprintSpeed` from the speed
rating, capped by height, `src/ratings.js`, `limits.js`); crouched in a stance, a slide's share (`defSide` 0.65, the L2 stance's
perimeter-defence adjustment kept) or a backpedal's (`defBack` 0.7) of it, whichever way it moves, toward its facing included
(`stanceMult`, `src/help.js`: before, a step toward the facing went at the full top speed, a crouched sprint); with the ball,
`ownDribbleShare` 0.88 of it (Conte et al. 2020, 20-m sprint 3.99 s against 4.54 s dribbling, Under-10, the nearest sourced value;
`data/reference/movement-speeds.json`). Who: the ball handler (only the dribble share changes), the on-ball defender
(`src/defender.js`: hips open and running = its top; square = the stance), the help defender (`src/help.js`, a person and the bot:
the bot squares up near its spot and opens up to run when it is more than `defOpenDist` off at more than 60 degrees, as the on-ball
defender does, `ownBodyStep`), the off-ball attacker (`src/teammate.js`, its own jog and sprint, before the ball handler's), the 5v5
placeholders (`src/five.js`), and the bots' predictions of them (`src/intercept.js`, `src/reach.js`, `src/contact.js`, the bot's seal).
`node tools/speed-table.js` prints every way of moving per build, before and after, and a scripted 2-2 shuffle in the L2 stance:
1.30 s Balanced, 1.37 s Big, 1.23 s at 1.50 m, 1.30 s at 2.40 m (S9: 1.23 to 1.40 s; before, 1.35 s for every build).
With `ownSpeed` 0: the fixed caps (`defSpeed` 5.5, the help bot 0.92 of it in any direction).

## Part 3. The proposal

### 3.1 Facing, separate from movement

Every player body (the player, the defender, later every bot) gets a **facing** angle `face`
that is its own state, turned by its own rate, and a **focus point** that facing aims at.
`pl.yaw` becomes `face`. Movement keeps its own velocity.

Three modes decide where facing aims. One is active at a time, and the session log notes each
switch under `STANCE` with the reason.

| Mode | When | Facing aims at | Feels like |
|---|---|---|---|
| **Stance** | Not sprinting, and guarded or guarding: an opponent within `stanceRange` (about 4 m) | The focus: the basket you attack with the ball, the ball handler on defence, the ball off the ball | Squared up. Moving sideways is a slide, moving away is a backpedal or retreat dribble |
| **Run** | Sprint held (R2), or nobody within `stanceRange` | Where you are moving | Turn and run. Facing follows velocity as it does today |
| **Protect** | L2 held (the parallel thread's back-to-basket stance) | Away from the nearest defender | Back or shoulder to the defender, ball on the far side |

Shots keep their own facing lock on top of all three, unchanged.

Two rules keep stance from feeling sticky:

- **Opening the hips.** In stance, if the stick stays more than `stanceOpenAngle` (about 110°)
  from the focus for longer than `stanceOpenTime` (about 0.3 s), the player opens up and runs
  even without R2. This is the coaching "turn and run" when you've been beaten. Holding R2
  does it at once.
- **The turn itself costs time.** Facing turns at `hipTurnRate` (degrees per second, not the
  current exponential), and that rate falls as speed rises:
  `rate = hipTurnRate × (1 − hipTurnSpeedLoss × speed / sprintSpeed)`. Fast players turn wide.

### 3.2 Speed by direction

The top speed for a step is the base speed times a multiplier that depends on the angle θ
between facing and the stick direction:

```
fwd  (θ = 0°)    1.0
side (θ = 90°)   moveSide  ≈ 0.65
back (θ = 180°)  moveBack  ≈ 0.70
in between: blend with cos θ (forward to side for 0 to 90°, side to back for 90 to 180°)
```

With the sprint thread's lower base speed, suggested starting values are:

| | Speed | From |
|---|---|---|
| Sprint (R2, run mode, facing = movement) | 7.5 m/s | under the real 8+ m/s top speed, because the court is small |
| Base, forward | 5.0 to 5.5 m/s | the sprint thread sets this |
| Slide | about 3.5 m/s (0.65 of base) | the 5-5 shuffle average |
| Backpedal | about 3.8 m/s (0.70 of base) | backward running at 70% |
| With the ball | × `dribbleSpeedMult` (0.9 today), and × `weakHandMult` (about 0.95) on the weak hand | the dribble deficit, scaled down for skilled players |

**Sprint does not make a slide faster.** R2 switches to run mode, so a sprint is always a
forward run. This is the real trade: you can go fast or you can stay square, not both.

The defender gets the same rule. Today it slides at 5.5 m/s, faster than you can jog with the
ball. Under this proposal it slides at about 3.5 m/s in stance, and has to open its hips
(paying `hipTurnRate`) to run with you. That one change is what lets a ball handler actually
get by.

### 3.3 Changing direction: the plant

When the wanted direction swings more than `plantAngle` (about 100°) from the current
velocity above `plantSpeed` (about 2 m/s), the body plants: it brakes at `decel` to near zero
before accelerating the new way, and it cannot accelerate during `plantTime` (about 0.08 s,
the ground contact). The log records each plant with the speed it was entered at and the time
it cost.

This already half-exists (braking uses `decel`), so the change is the explicit plant window,
the speed-dependent turn rate, and logging it, so a pasted log shows "defender planted at
3.4 m/s, lost 0.21 s" after a crossover.

Why this matters: a crossover is a direction reversal for the ball handler. The defender sees
it `defReaction` (0.2 s) late and then pays its own plant. The handler gets a head start equal
to the reaction delay plus the difference in plant costs. Both numbers are sliders, both come
from ratings later, and the same move against the same defender always gains the same
distance. That is "stupid predictable" applied to beating your man.

### 3.4 The dribble hand

`ctl.hand` is `'R'` or `'L'`. `ANCHORS.dribble` puts the hand at `side = ±dribbleSide`. Every
dribble move is a short path for the hand anchor while the hand rides the ball (`phase ===
'hand'`), then one push to the anchor of the hand that will catch it. `dribblePush()` stays as
it is; it is given a different target.

| Move | Hand path while riding the ball | Push aims at | Ball passes through | Pokeable? |
|---|---|---|---|---|
| Pound (no move) | stays at the hand | same hand | the ball-side, in front | only if the defender is on the ball side |
| Front crossover | swings toward the midline, low | other hand | in front of the body, centre | **yes**, it crosses in front of the defender |
| Between the legs | drops behind the front foot | other hand | between the feet | no: the legs shield it |
| Behind the back | swings behind the hip | other hand | behind the body | no, but costs speed at low speed and is quickest at speed |
| In-and-out | swings toward the midline and back | same hand | in front, ball side | briefly, while it is in the middle |
| Hesitation | hand rides the ball longer (`handContact` × 2) and higher | same hand | ball side | as a pound |
| Retreat dribble | none, the body backs off | same hand | ball side | as a pound |

Each move has its own time (a few tenths, roughly one dribble cycle), speed cost and exposure,
all sliders. Low dribbles are quicker cycles: lowering `dribbleHeight` shortens the trip,
which is what makes a low crossover quick.

**Speed dribble and control dribble come from context, not a button.** In run mode (and
especially sprinting) the anchor moves forward and up (`dribbleForward` and `dribbleHeight`
grow with speed: the ball is pushed out in front at waist height). In stance with a defender
close, the anchor drops and pulls back (low, beside the back hip). Both are blends driven by
two sliders each.

### 3.5 Protection: the off arm and the body

Pokes today count time inside `defPokeReach` from any side. The proposal adds one geometric
rule: **a poke only counts while the defender's hand can reach the ball without crossing the
handler's body.** In practice, the poke timer runs only while the defender is on the
ball-hand side of the handler's facing (within `pokeSideAngle` of the ball's side). The off arm
is drawn on the other side, pointing at the defender, as the visible reason.

That gives the player clear rules they can see:

- Dribble with the hand away from the defender and you cannot be poked.
- A front crossover passes in front of the defender, so it can be poked if the defender is
  close and square. That is its risk.
- Between the legs and behind the back are safe while they cross, slower or riskier in other
  ways.
- L2 protect puts the body fully between the ball and the defender, so the ball cannot be
  poked at all; it trades that for speed.

### 3.6 Choosing the hand

Two ways to decide which hand dribbles. Either keeps hands predictable.

- **Automatic (stick swing).** In stance, the ball hand follows the stick: moving left of facing
  puts the ball in the left hand, right puts it in the right. When the stick swings across the
  midline (with some hysteresis, `handSwitchAngle` about 30° past centre) the handler crosses
  over. The move type comes from the situation: defender close and square → between the legs;
  defender overplaying the new side → behind the back; open floor → front crossover. In run
  mode the ball goes to the hand on the side away from the nearest defender. Nothing to learn,
  but the player does not choose the move.
- **Buttons for moves.** Circle crosses over (left stick picks the type: toward the basket =
  front cross, neutral = between the legs, away = behind the back), Triangle hesitates (with
  the stick held forward: in-and-out). The hand stays where it is until you move it. More
  control, two more buttons.
- **Right stick flicks, like 2K.** A quick flick of the right stick is a move and a hold is a
  shot. It is the most expressive, but it delays every shot start until the stick has been
  held long enough to rule out a flick (about 0.1 s), which touches the shot meter timing
  (principle 4). **This is the option the director chose**, built as below.

**Flick or shot.** The right stick is read the same way it is now, with one window added:

- When the stick passes `shotStick`, the game notes the time and direction but starts nothing
  yet.
- If the stick comes back under `shotStick` within `flickWindow` (0.2 s by default after play-testing, a slider), it
  was a flick: a dribble move, picked by the flick direction relative to facing and the ball
  hand. A flick toward the empty hand is a front crossover, sideways and back toward the empty
  hand is between the legs, down toward the empty hand is behind the back, up then back toward
  the ball hand is an in-and-out, toward the ball hand is a hesitation. The left stick still
  steers where you go after it.
- If the stick is still held at the end of the window, it is a shot, and the **meter clock is
  backdated to the first tilt**. The grade still depends only on how long the stick was held
  from the first frame, so principle 4 holds and a hold of 0.53 s grades exactly as it does
  today. The only change is that the meter appears on screen 0.2 s after the tilt, already
  part-filled, and the wind-up starts then.
- A buffered catch-and-shoot (stick held before the catch) is a shot, as today: a flick needs
  the ball in hand.
- Each decision is logged: `MOVE: right stick flick 0.07 s up-left -> front crossover R to L`
  or `SHOT: stick held past the flick window, meter backdated 0.10 s`.

The director wants this slight delay before a shot starts, so it is part of the design, not a cost to minimise.
`flickWindow` should be tested against real pads: too short and fast flicks become shots, too
long and the meter's late appearance starts to feel like lag.

### 3.7 Inputs, all together

| Input | Off ball | On ball |
|---|---|---|
| Left stick | Move. In stance this is a slide or backpedal relative to facing | Move. Also picks the ball hand (automatic) or the move type (buttons) |
| R2 | Sprint: open the hips and run | Sprint: speed dribble, ball out front. Later: dunk on the shot stick when close (the sprint thread) |
| L2 | (later) defensive stance tighter / deny | Protect: back or shoulder to the defender, ball on the far side, slow, unpokeable |
| Right stick | Unchanged | Flick: dribble move. Hold: shot, graded from the first tilt |
| Circle / Triangle | Free | Free |

### 3.8 Sliders and future ratings

New `DEFAULTS` in `src/tuning.js`, each with a slider in a new **Stance** folder:

| Slider | Default | Becomes a rating |
|---|---|---|
| `moveSide` | 0.65 | Lateral quickness |
| `moveBack` | 0.70 | Lateral quickness |
| `sprintSpeed` | 7.5 m/s | Speed |
| `sprintAccel` | about 15 m/s² | Acceleration |
| `hipTurnRate` | about 540 °/s | Lateral quickness / agility |
| `hipTurnSpeedLoss` | 0.6 | Agility |
| `stanceRange` | 4 m | (tactics) |
| `stanceOpenAngle`, `stanceOpenTime` | 110°, 0.3 s | (feel) |
| `plantAngle`, `plantSpeed`, `plantTime` | 100°, 2 m/s, 0.08 s | Agility |
| `weakHandMult` | 0.95 | Weak hand |
| `handSwitchAngle` | 30° | (feel) |
| `crossTime`, `legsTime`, `behindTime`, `hesiTime` | about 0.25 to 0.4 s | Ball handle |
| `crossSpeedCost`, `legsSpeedCost`, `behindSpeedCost` | 0 to 0.2 | Ball handle |
| `controlDribbleHeight`, `speedDribbleHeight`, `speedDribbleForward` | 0.7 m, 1.0 m, 0.6 m | Ball handle |
| `pokeSideAngle` | 100° | (defender) |

Ratings plug in the same way `shooterRelease(who)` does for shooters: a per-player table read
through one function, so the sliders stay the defaults.

### 3.9 Logging

New `STANCE` entries: mode switches and why (`stance -> run: R2`, `stance -> run: stick 128°
off the basket for 0.31 s`), each plant with entry speed and time lost, each hand switch with
the move type and why it was chosen, and the per-second snapshot gains `face`, the movement
angle and the speed cap in force. Pokes say which side the defender was on.

## Part 4. How it would be built

In order, each step its own PR, each checked with `npm run check` and a new baseline:

1. **Facing as state.** `pl.face` separate from velocity, the three modes, `hipTurnRate`, the
   direction multipliers. The defender gets the same. Fits on top of the sprint and protect PR.
2. **Plants.** The plant window and the speed-dependent turn, with logging.
3. **Hands.** `ctl.hand`, the mirrored anchor, automatic hand choice in run mode, the poke side
   rule and the off arm marker.
4. **Moves.** Crossover, between the legs, behind the back, in-and-out, hesitation, driven by
   right stick flicks with the `flickWindow` split from shots.
5. **Defender reads.** The defender opens its hips when beaten and recovers, so the moves have
   something to beat. A headless sweep (like `npm run sweep`) measures the separation each move
   gains against each defender build, so the numbers are visible before anyone plays them.

## Decisions for the director

1. **How facing works without R2. Decided: stance when guarded.** Squared up and sliding
   when an opponent is within `stanceRange`, running otherwise, R2 to turn and run. After play-testing: this is
   for the ball handler only. Off the ball, the player faces where they move unless L2 is held, which is the
   defensive stance (square to the ball, slides and backpedals). (The
   alternatives were always facing movement with a slower hip turn, or a held stance button.)
2. **How dribble moves are triggered. Decided: right stick flicks, like 2K.** A quick flick is
   a move and a hold is a shot. See "Flick or shot" in 3.6 for how this keeps the meter grade
   depending on hold time only. After play-testing the flicks felt wrong and are parked (`flickMoves`, off):
   the ball now goes to the hand on the side you move to and crosses over when you change sides, and the right
   stick only shoots, 0.1 s after the tilt. The director then settled it: for now dribble moves are only what happens
   automatically, mapped from how the left stick moves (`autoMoves`): crossover, through the legs on a turn-around,
   behind the back on a sprint cut, a body-turn hand change near the defender. Moves for breaking a defender down are on hold.
3. **The defender's slide speed. Settled:** `defSide` 0.65 and `defBack` 0.70 of its top speed while square, both
   sliders, and it opens up to run at full speed when beaten.
4. **Sprint acceleration. Settled by the sprint work:** above jog speed a sprint builds at `sprintAccel` (9 m/s²),
   a slider.
