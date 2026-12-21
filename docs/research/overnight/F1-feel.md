# F1: How a controller should feel in a sports game

1. Inside the game a pass, a jump, a first step and a poke all show on screen one physics step (8 ms) after the press; the shot is the slow one: nothing shows for 117 ms, because a tilt with the ball in hand waits 100 ms for a flick move that is switched off.
2. A crossover is not a button: the ball changes hands 175 to 630 ms after the stick turns, depending on where the ball is in its bounce; the body starts to turn at 50 ms but moves less than 5 cm before 108 ms.
3. When you defend, there is no steal button: the game pokes for you once the dribble has stayed in reach for a quarter second, which pulls against "your input decides what you attempt" (the game's own notes say so and plan to change it, M155).
4. Pass aim is a full snap, not a bend: any pass within 70° of the teammate goes straight to their hands, and passes and shots turned the body 90 to 135° in one 8 ms step in my tests, far faster than a body turns.
5. Outside numbers agree with CJ's 100 ms target: people start to notice a press-to-screen delay at about 40 to 90 ms, and the best 60 fps console games measured 50 to 67 ms end to end; ZBall's in-game part is 8 ms for most actions, so the screen, not the game, will set most of it.

---

## What I did and did not do

- Read `src/input.js`, `src/control.js`, `src/loop.js`, and followed the press into `src/handling.js`, `src/passing.js`, `src/shooting.js`, `src/stance.js`, `src/pdefense.js`, `src/defender.js`, `src/teammate.js`, `src/tuning.js`. Line numbers are from the copy in `work/F1/game` (zip 15955a0).
- Measured in the headless game (`sim/context.js`), script `out/feel/latency.js`, raw results in `out/feel/latency-out.txt` and `latency-out.json`. Method: two copies of the game with the same seed and the same warm-up; at one step copy A gets the press, copy B goes on as before; both are read every physics step; the first step where the ball, the body, the facing, the ball hand, the shot meter or a reaching hand differ by more than a set amount (ball or body 5 mm, facing 2°) is "first visible". 3 press moments for a held ball, 12 spread over the dribble for dribbling and moving cases. Seed 1, defender off unless "guarded", teammate on for passes, off for dribble moves.
- **I only counted. I did not watch the game in a browser, did not measure the browser or the screen, and have no high-speed camera.** "Visible" means "the drawn thing has moved"; whether a 0.5 cm body change reads as a response on screen I cannot say.
- Not checked: whether a press during a pass wind-up can cancel it; the drawn skeleton's own smoothing of the facing snap (`src/anim.js`); online play (`src/net.js`); touch controls; a person playing 5v5.

## 1. How a press reaches the game (code)

- Physics runs at 120 steps a second (`src/tuning.js:10`), 8.3 ms a step.
- The pad is read once per drawn picture (`src/loop.js:364`). With `inputPerStep: 1` (`src/tuning.js:11`, M124) every press is kept until a physics step has read it (`padKeep` / `padTake`, `src/input.js:164-173`), so no press is lost on any screen speed. On a screen faster than 120 Hz some pictures run no step, and a press waits for the next one that does (at 144 Hz up to 6.9 ms; worked out from the rates, not measured).
- The picture is drawn between the last two physics states (`renderState`, `src/loop.js:308-315`): what you see trails the newest step by 0 to 8.3 ms.
- A right-stick tilt that comes and goes between two steps is still read as held for one step (`stickKeep`/`stickTake`, `src/input.js:162-163`).
- Stick dead zone 0.15 with the rest rescaled from 0, by the stick's whole length, not per axis (`src/input.js:50-52`). This is the "scaled radial" dead zone Josh Sutphin (Starhawk lead designer) recommends in "Doing Thumbstick Dead Zones Right" (Game Developer, 2013). Triggers count from 35% pull (`src/input.js:40`). A shot starts past 55% tilt (`shotStick`, `src/tuning.js:593`) and ends under 25% (`src/control.js:38`, a number in the code, not a slider).

## 2. Measured: press to first visible change (headless, step = 8.3 ms)

| Action | First visible | What moves first | Then |
|---|---|---|---|
| Pass (Square), ball held | 8 ms (all 3) | facing turns 135° in that one step | ball 10 cm off at 25 ms; leaves the hands at 83 ms |
| Pass, dribbling | 8 ms (all 12) | facing 90° | ball 10 cm off 17-25 ms; leaves at 83 ms |
| Shot (right stick up), ball held | 117 ms (all 3) | facing 102°, body leaves floor | meter shows at 125 ms; ball 10 cm off at 142 ms |
| Shot, dribbling | 108-117 ms (12) | facing, jump | meter 117-125 ms |
| Crossover, unguarded, stick turned 90° away from the ball hand | 50 ms (12), 0.5 cm of body | body | body 5 cm off at 108 ms; crossover starts at 108 ms; ball changes hands 175-633 ms |
| Crossover, guarded, same stick | 8-75 ms (facing 3°) | facing | ball changes hands 1017-1500 ms (12); the game picked through-the-legs first in 6 of 12 |
| Reversal (stick flipped 180°), unguarded | 42-50 ms (12), 0.6 cm | body | 5 cm at 125-142 ms; no hand change within 1.5 s (the body plants and brakes first) |
| First move from a held ball (stick) | 8 ms (3) | ball (dribble starts), facing | body 5 cm at 50 ms |
| Jump (Cross) | 8 ms (3) | body and ball | |
| Poke (right stick sideways, off the ball, teammate holding) | 8 ms (3) | your hand starts out | the poke is judged at 100 ms (`stealHandTime`) |

Where it comes from:
- **Shot**: with the ball in hand a tilt waits `flickWindow` 0.1 s before the shot starts (`src/control.js:19-36`, `src/tuning.js:76`). The wait exists so a quick flick can be a dribble move, but flick moves are parked and off (`flickMoves: false`, `src/tuning.js:77`); with them off a short tap still becomes a shot (`src/control.js:25`). The meter is shown only once the shot has started (`src/shooting.js:187`), so for 100 ms nothing on screen answers the stick. The grade still counts from the tilt (`src/handling.js:338`), so the wait costs no accuracy. Catch-and-shoot (no ball in hand) starts at once (`src/control.js:35`).
- **Crossover**: there is no crossover button. The left stick has to stay past 35° from the ball side for `handSwitchTime` 0.1 s (`src/stance.js:263-280`, `src/tuning.js:80`), and then the move waits for the ball to come back up (the `cross:wait` phase), which is why the hand change spreads from 175 to 633 ms over the dribble cycle.
- **Pass**: wind-up `passWindup` 0.07 s (`src/tuning.js:153`), ball out at 83 ms.
- **CJ's own target** for movement: "A visible body response within about 100 ms of a stick change" (`docs/DECISIONS.md` line 65; CJ 16 Dec: "for the input, 100 is very reasonable"). Counting 5 cm as clearly visible, the body crosses it at 108-142 ms after a turn or reversal; counting any change, at 42-50 ms. Which one counts as "visible" is something only watching it can settle.

## 3. How long a move commits you (code values, all sliders unless said)

| Thing | Value | Where |
|---|---|---|
| Pass wind-up | 0.07 s | `passWindup`, `src/tuning.js:153` |
| Shot wait with the ball in hand | 0.1 s | `flickWindow`, `src/tuning.js:76` |
| Shot: a pass out of it until release | Square turns a started shot into a pass (arms only, 62% speed) | `passFromShot`, `passArms`, `src/tuning.js:148-149` |
| Shot: least hold before a release counts | 0.08 s | `src/handling.js:307`, a number in the code, not a slider |
| Hand change: stick held before it starts | 0.1 s | `handSwitchTime`, `src/tuning.js:80` |
| Plant on a reversal | 0.08 s (`plantTime`); a 52° cut at 2.1 m/s logged a 212 ms plant | `src/tuning.js`, session log of probe2.js |
| Your poke: hand travel / slowed after / next poke | 0.1 / 0.3 s at 50% speed / 0.6 s | `src/tuning.js:310,315-317` |
| Defender's automatic poke: ball in reach for | 0.25 s, then 1.5 s cooldown | `defPokeTime`, `defPokeCooldown`, `src/tuning.js:588-590` |
| Picked-up ball can't be re-taken for | 0.6 s | `pickupCooldown` |

## 4. Buffers ZBall has (code)

- **Catch buffer**: shoot or pass up to 0.25 s before the ball arrives happens on the catch; a right stick held through the catch is catch-and-shoot (`inputBuffer`, `src/tuning.js:169`, used `src/handling.js:322-332`). CJ chose not to add a tap-back move because "a square s quick enough" with this buffer (`docs/DECISIONS.md` line 158).
- **Jump buffer**: Cross is remembered 0.12 s (`src/control.js:12`, `pl.jumpBuf = 0.12`) — a number in the code, not a slider, against principle 7 ("Every feel value is a slider").
- **Coyote time** 0.1 s (`coyoteTime`).
- **Double-tap Square** within 320 ms recalls the ball (`src/control.js:42`, number in the code; an admin tool).
- No buffer for a pass or shot pressed during your own pass wind-up or shot (not checked whether they are dropped or ignored).

## 5. Aim and target choice (code)

- **Passing**: the pass goes where the left stick points, or where the body faces with the stick still (`passDirection`, `src/passing.js:21-24`). If that is within `passAssist` 70° of the teammate (and the teammate is over 1.5 m away), the direction is replaced by the line to the teammate and the pass is solved to their hands and their committed run (`passTarget`, `src/teammate.js:497-503`; `src/passing.js:28-31`). Outside 70°, the ball goes 7 m straight ahead (`passRange`). So within a 140° cone the stick's exact angle does nothing: a snap, not a bend. The slider can be 0. The person's pass choice is only ever "the teammate or nowhere": I found no choice among several teammates (`passTarget` knows one, `mate`).
- **Facing snap**: a pass turns the body to the pass at once (`pl.yaw = ...`, `src/passing.js:33`); a shot turns it to the basket at once (`src/shooting.js:79`). Measured 90-135° in one 8 ms step. The game's own walking turn is limited to `hipTurnRate` 540°/s (`src/tuning.js`, `src/stance.js:102`) and its 180° reversal to `realTurn180` 0.45 s. For an outside comparison: pitchers' upper trunk, the fastest trunk turn I found data for, peaks near 1,060-1,155°/s (Fleisig and Fortenbaugh, ASMI, pro-level pitchers, quoted in a secondary source; peak, not average). At that peak a 135° turn takes over 115 ms. I did not check whether the drawn skeleton smooths the snap.
- **Your steal**: off the ball (only while your teammate holds the ball, `pdefHandler`, `src/pdefense.js:18-21`) the right stick left/right pokes with that hand. Which hand comes from the stick against your facing; whether it lands depends on the ball's side, 0.9 m reach, and whether the handler was in a loose moment (catch, before a pass), widened by hands rating over security (`src/pdefense.js:45-100`). No dice. This is the input-driven steal the rules ask for, but today it only exists against your own teammate (the file says so: "Today the only other ball handler is the teammate").
- **When you guard the ball**: your pad drives the defender's legs and Cross jumps (`src/defender.js:38-41`, `src/players.js:347`); I found no read of the right stick for the person defending, and pokes are automatic: "Once the ball has stayed within defPokeReach of the defender's centre for defPokeTime, it is knocked loose. Every time." (`src/defender.js:431-432`). `docs/design-principles.md` notes "The automatic poke still takes it on a clock, without a hand on it, until M155."
- **Defensive L2 assist**: L2 bends your stick toward the guard spot (`defAssist` 0.3, scaled by perimeter rating, `src/defender.js:536-555`); it "only steers" and "never slows you", and is a slider. But "With the stick still it drifts to the guard spot at the assist's share of top speed" (`src/defender.js:538`): with L2 held and the stick let go, it moves you where you did not push. Principle 9 says an assist "never moves you somewhere you didn't push". Holding L2 is an input, so whether this counts is CJ's call.

## 6. What other games and research say (sourced)

### Delay people notice
- Raaen, Eg, Griwodz (Simula, "Can gamers detect cloud delay?", about 2014): 41 volunteers (39 analysed) adjusted the delay between a button and a flash. Median detectable 51-90 ms (range given for the setup's uncertainty); the most sensitive 26-40 ms; a few could not see under 97-182 ms. Best-effort half: median 45-78 ms. Simple flash, not a game; system added about 12 ms.
- Jiang, Kundu, Liu, Salay, Xu, Claypool (WPI tech report 20-02 / CHI PLAY 2020): 243 players' own guesses for 567 online games: median noticeable 40 ms, mean 86 ms; median tolerable 120 ms, mean 608 ms; huge spread. Self-report about network lag, not measured.
- Mick West ("Measuring Responsiveness in Video Games", Game Developer, 2008): filmed pad and screen at 60 fps, minus 2 frames for the TV. Best at 60 fps: 3 frames (50 ms); Virtua Tennis 3 4 frames (67 ms); 30 fps games 100-167 ms, GTA IV raw 200 ms which he calls noticeably sluggish. Single hand counts per game, PS3/360. He notes Skate felt responsive at 10 frames because its stick gesture starts the move before the gesture ends.
- None found: a published press-to-screen measurement for NBA 2K. NBA2KLab tests hold-time windows with a machine, and reports a green window of about 15-20 ms without boosts (nba2klab.com, how many trials not stated); that is timing, not delay.

### Buffers
- Smash Bros. Ultimate: 9-frame (150 ms at 60 fps) press-and-hold buffer, Brawl 10 frames (SmashWiki, community frame data).
- Tekken 8: about 8 frames, only the last input kept; stance moves can't be buffered (Hotspawn guide, community; unverified against Bandai Namco).
- Celeste (released source, `Player.cs`): jump grace (coyote) 0.1 s.
- None found: a published buffer value for any basketball or football game.

### Commitment
- CJ's own reference: 2K's "stuck in mud" comes from root motion locked to clips until a step ends (`docs/DECISIONS.md` line 65).
- Motion matching (Simon Clavet, Ubisoft, GDC 2016, For Honor; read through secondary write-ups only): searches the whole motion library every frame for the pose that fits the stick's predicted path, so a new input counts at once instead of at the end of a clip.
- NBA 2K26 Courtside Report (2K, official): L2 during a euro-step slows it mid-move; tapping L2 (Quick Protect) counters a steal if the handler reacts fast enough. No numbers given.

### Aim and target choice
- Halo (Halopedia, from game files): three separate assists: friction (turning slows over a target), magnetism, and auto-aim that bends the shot's path toward the target; controllers only.
- Bateman, Mandryk, Stach, Gutwin, CHI 2011, "Target assistance for subtly balancing competitive play": area cursor and target gravity narrowed the score gap in a shooting gallery; less skilled players liked it even after learning it was there (abstract only read; participant count not seen).
- FIFA / EA FC: Assisted / Semi / Manual per pass type; Manual = the pass goes exactly where the stick points and power by hold time; Semi = a little help with direction (fan guide fifauteam.com, not EA's own text; EA's pages I tried were gone).
- EA NHL: a Pass Assist slider 0-100 for how exactly you must aim at a receiver; players say at high values the game may pick a closer teammate on the line (EA forum posts, not official).
- NBA 2K: icon passing: a button picks the receiver, the stick only leads (fan guides).
- None found: any maker's published cone angle, ranking or magnet strength for passes or steals in a sports game.

## 7. Summary against the rules

**What ZBall does that fits**
- Every press is kept until the game has used it, and the game reads it every 8 ms, the same for people and bots (M124). In-game delay is one step for pass, jump, first step and poke: far under the 40-90 ms people start to notice, leaving the screen and PC most of the budget.
- The scaled radial dead zone, the catch buffer (0.25 s), coyote time and the jump buffer are the same tools the genre uses, in the same range (Smash 150 ms, Tekken about 133 ms, Celeste 100 ms).
- Passes are solved to the receiver's committed run and fly honest physics; your off-ball poke is decided by reach, side and the handler's loose moments, not dice.
- No canned clips: the hand change, plants and the dribble move are decided from the body each step, which is the motion-matching idea, not the 2K one.

**What other games do better, within the rules**
- Start showing something during a gesture (Skate, per West): ZBall's shot shows nothing for 100 ms, a wait kept for a parked feature.
- A pass aim that bends rather than snaps (NHL's 0-100 assist, FIFA's Semi): ZBall's is all-or-nothing within 70°.
- Choosing among several receivers by input (2K icon pass: an exact choice by button, no guessing what you meant).
- A handler's reactive counter to a steal (2K's Quick Protect) and a defender's pressed poke: ZBall has L2 protect, but the person defending has no poke of their own.

**What other games do that the rules forbid**
- 2K steals and shots rest on rating-weighted chances and timing windows tuned by mode and difficulty (2K26 Courtside Report: green windows stricter or looser by mode; "only excellent green-timed shots go in" on higher difficulty): a hidden rule changing the same input's result.
- Halo-style bullet magnetism bends the ball's path after it leaves the hand; ZBall's rule is real flight after release.
- Turns and moves locked to animation clips until they end (2K "stuck in mud").
- Assists that change by difficulty or mode instead of a slider the player sees.

## Not finished / open
- Nothing measured in a real browser or on a real screen: total press-to-photon delay for ZBall is not known. A 240 fps phone camera on pad and screen, West's method, would give it.
- The facing snap: counted, not watched.
- Done within about one hour of the three allowed.
