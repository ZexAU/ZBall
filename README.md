# ZBall

A basketball game prototype that aims for a realistic feel with an arcade, isometric look.
Right now it is a physics sandbox: one player, one wandering teammate, one defender, a ball and
two regulation hoops, with every feel value on a slider.

It runs in the browser with no build step. Three.js draws it, Rapier runs the physics and
lil-gui provides the tuning panel, all loaded from a CDN.

The standing design rules are in [docs/design-principles.md](docs/design-principles.md).
The plan for bots is in [docs/ai-architecture.md](docs/ai-architecture.md).
Bots' basketball IQ (and the opponent's difficulty) is in [docs/bot-iq.md](docs/bot-iq.md).
The bots learn their tendencies from simulated games, overnight on a PC if you like: [docs/bot-tuning.md](docs/bot-tuning.md) (`npm run tune:overnight`).
Every game (sim, tuner, browser) records its stats, and `npm run stats` or the game menu's Stats opens the dashboard: [docs/stats.md](docs/stats.md).
The stance and lateral movement proposal is in [docs/stance-and-movement.md](docs/stance-and-movement.md).
How real basketball movement maps onto the procedural animation rig is in [docs/movement-animation.md](docs/movement-animation.md).
The real-world numbers behind the ball, rim and board (FIBA equipment tests, drag, spin) are in [docs/ball-physics.md](docs/ball-physics.md); `npm run bench` checks them.
How every player reaches for the ball (rebounds, catches, blocks, pokes) is in [docs/reach.md](docs/reach.md).
How bodies push each other (box-outs, post-ups, drives, weight and strength, push fouls) is in [docs/contact.md](docs/contact.md).
Read them before changing how anything plays.

Backlog, ideas and open questions are on the board: [issue #82](https://github.com/zexau/zball/issues/82).
How to add to it is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Play it

- **On Windows, the easy way:** the ZBall launcher, one desktop shortcut with a button for playing, updating,
  bot tuning, sims and stats. One-time setup and how it works: [docs/launcher.md](docs/launcher.md).
- **Locally:** serve the folder and open `http://localhost:8080`:
  ```
  npm run serve
  ```
  Opening `index.html` straight from disk does not work, because browsers block scripts
  loaded that way.
- **Online and solo, one link:** https://zexau.github.io/ZBall/ (GitHub Pages; every push to main is live there).
- **Online with a friend:** `npm run build:online` makes `dist/zball.html`, one file you both open from
  disk. One hosts, the other joins with a room code and plays your teammate. See [docs/online.md](docs/online.md).

## Controls

The game is controller first, with buttons named for a PlayStation pad. Keyboard keys are
admin and test tools only.

| On ball | |
|---|---|
| Left stick | Walk to jog by how far you tilt it, and dribble. Guarded, you face the basket: sideways is a slide, away is a backpedal |
| R2 (hold) | Sprint: a speed dribble with the ball pushed further out in front |
| L2 (hold) | Protect the ball: turn your back or shoulder to the defender, ball on the far side, slower. Near the rim, backed in to the defender, it is a post-up: back them down (weight and strength decide) |
| Right stick | Hold to load a shot, release in the green to shoot (starts 0.1 s after the tilt; the meter counts from the tilt) |
| R2 + right stick near the rim | Dunk, if your body can dunk from there (where you take off comes from your reach, vertical and speed); otherwise a layup or a jump shot |
| R2 + right stick in the air (a jump, an offensive rebound, a catch up high; setting "Dunk from the air", on by default) | Dunk, if the flight you are in gets the ball over the rim before you land (your reach from where you are, time for the hand to carry the ball up); otherwise the jump shot it was |
| Right stick near the rim, driving, no R2 | Layup |
| Square | Chest pass, always to your teammate: whatever the stick says, near or far (`passAlwaysMate`). With no teammate it does nothing |
| Square, in a shot, layup or dunk | From the gather to the release, on the floor or in the air: throws it to the teammate instead, from where your hands are (slower: only your arms throw). Land with the ball and it is a travel |
| L1 / R1 | Bounce pass / lob, also always to your teammate |
| Cross | Jump (gathers the ball) |
| Circle | Optional: starts a dribble from a catch (rules on). Pushing the stick does it too: a caught ball has a pivot foot, a push (or R2 with a move) dribbles, a light touch pivots |

| Off ball | |
|---|---|
| Left stick | Move (R2 sprints); walk into a loose ball to pick it up |
| L2 (hold) | Defensive stance: face the ball, slide and backpedal at stance speeds. Guarding the ball handler, the stick moves you around them: sideways slides round them, toward closes in, away gives space. Run at them with L2 held and you brake in time to stop in front; let the stick go and you brake once and stand, low (tuning panel > Defender) |
| Right stick up (hold) | Arm up, like the defender: contests the handler's shot |
| Right stick left / right | Poke with that hand (see "Your defence") |
| Square | Call for the ball |
| R1 | Call for a lob to the rim (alley-oop): Cross to go up, hold R2 at the catch to dunk it, the right stick to lay it in |
| Square twice | Recall the ball to you |
| Select | Reset the ball |
| Options | Open the game menu (pauses the game) |

**Touch (phone testing, M28).** With Settings > Controls and camera > **Touch controls** on Auto (the default),
the first touch on a touch screen shows a simple layout; a key or a pad hides it again.

| Touch | |
|---|---|
| Joystick (left half, appears under your thumb) | Left stick. Pushed all the way out (95% of its reach, slider "Touch stick sprint at") it also holds R2: sprint |
| Shoot (hold, release) | The right stick held up and let go: the shot meter, layups and dunks as with the stick. In menus: select |
| Jump | Cross. In menus: back |
| Pass | Square: chest pass, or call for the ball |
| Menu (top right) | Opens and closes the game menu; there the joystick moves the focus |

**Main menu.** One menu, one flow (`src/menu.js`, `src/menuplay.js`; spec `docs/menu-spec.md`). The main menu is **Play**,
**Multiplayer** (Host a game, Join a game: online lives only here), **My player**, **Stats**, **Settings**
and **Tools**. **Play** has **Play again** (the last game), **Quick Game** (pick 1v1 or 2v2) and **Practice** (straight in).
Quick Game opens the **side-select screen**: Blue boxes on the left, Red on the right, your token in the centre. Left / right
moves the token, Cross sits it in Blue 1 (Red seating needs engine work, so only Blue 1 for now), Circle stands you up. With
the cursor on a bot box, L1 / R1 (Q / E on the keyboard) cycles the bot level (Rookie to Hall of Fame), Cross opens its
Level, Style and Player rows, on your own box left / right picks your player (My Player or a preset), the **Rules** pill
opens court, length, clock and fouls, and Start (or Triangle / Tab) tips off. A bot game plays behind the main menu like a wallpaper; the greyed line under the menu, "Select to view game in progress" (pad Select, Tab, or a click), steps into it, and its pause menu has Watch speed, Live stats and Watch setup (the side-select screen with no token). Settings, Display, Menu background game turns the wallpaper off. Seats come from the slot model in `src/menurules.js`; `npm run check:menu` fails if a
screen and the validity table disagree. It moves the same on pad and keyboard: d-pad or left stick,
left / right to change, Cross or Enter to select, Circle or Escape back one screen. Game menu, Main menu goes back to it
(not while online). An invite link, `?join=CODE`, skips it and joins that room.

**Pause menus.** One per context (`PAUSE_ROWS` in `src/menu.js`, spec §7.9). Quick Game: Resume, Restart game, Game setup (the side-select screen, Apply and restart), My Player, Stats, Settings, Tools, Quit to main menu. Practice: Resume, Teammate, Defender (and its build and jumps), Reset ball, My Player, Stats, Settings, Tools, Quit. Watch Bots: Resume, Watch speed, Live stats, Watch setup, Settings, Tools, Back to main menu. Online host: Resume, My Player, Settings, Tools, Leave game. Online pause: only the host pauses, and it pauses everyone. A guest has no pause button; the host's pause opens the guest's menu (Settings, Leave game, header "Paused by host"). Resuming is a 2 second "Resuming in 2... 1..." countdown on every screen, and the guest's menu closes when it ends.

**Game menu.** Options (O on the keyboard) pauses and opens the player-facing menu: your player's
build (balanced, sharpshooter, slasher, big, unicorn), its overall against the build cap, and its ratings in five
categories, each a sub-menu (see "Ratings and the build budget" below), the opponent bot's difficulty (its basketball IQ: Rookie to Hall of Fame, see [docs/bot-iq.md](docs/bot-iq.md)), defender on or off, the defender's build (small guard, average wing, big, elite rim protector) and whether
it jumps at shots, shot mode, camera, and which boxes are on screen. It has four tabs: Menu (resume, rules
and match options, resets), Player, Opponent and Settings (controls, camera, presentation, screen); L1 / R1 (Q / E
on the keyboard) switch tabs. Move with the d-pad or left
stick, change with left and right, Cross selects (and opens a sub-menu), Circle backs out of a sub-menu or closes,
Options closes. It sets the same values as the tuning panel, so the two always agree. The tuning panel (H) stays the
place for raw sliders.

**Ratings and the build budget** (`src/ratings.js`, issue #96). Every rating is 0 to 99, 75 is competent. They are
grouped into Shooting (three-pointers, mid-range, free throws), Finishing (close shots and layups, dunking),
Playmaking (ball handling), Defence (block) and Physicals (Body: height and wingspan in metres; Athleticism: speed,
quickness and vertical, each a 0-99 face on sprint and jog speed, acceleration and take-off speed). **Real limits** (`src/limits.js`, `docs/physical-limits.md`): 99 speed is the fastest anyone has been timed (a guard, 7.76 m/s) and 99 vertical the best ever tested; a rating means the same at every height, but height caps how high speed, vertical, quickness and strength can go (speed 99 at 1.90 m, 78 at 2.25 m; quickness 99 at 1.9 m, 70 at 2.25 m; strength 99 only at 1.95 to 2.05 m, 82 at 2.15 m and above, 67 at 1.75 m and below), and the menu will not go above your ceiling. A build's
**overall** is what its ratings cost: each costs `weight x ((rating - costFreeBelow) / (99 - costFreeBelow)) ^
costCurve`, so the first 25 points are free and every point costs more than the one before. The weights are what each
rating is worth in play, measured by `node tools/rating-value.js` (points per possession and margin per possession
in half-court bot games when one rating moves), so a three-point point costs more than a free-throw point. Height
and wingspan are priced on the same scale (1.75 m free, 2.25 m at 99; wingspan by how much longer than your height
it is), and the taller you are the more athleticism costs (`costBodyTrade`). The **build cap** (99 overall,
`buildCap`) is soft for your own player: the menu lets you raise ratings past it and shows the overall as over the cap.
A preset over the cap is a special (Unicorn). Bots and presets are still built to the cap.
Every price is a slider in the panel's Build budget folder. To add a rating, add it to `RATINGS` and a category in
`RATING_CATS`, a weight in `DEFAULTS`, and a row through `ratingRow()` in `src/menu.js`.

**Playing the bot.** With the rules on (game menu, Rules: half or full court) and the teammate off, the defender's
team plays its own possessions: a bot (`src/bot.js`) takes the ball, and you defend.
Your left stick runs you in plain directions (you turn and run where you push). Holding L2 is the defensive stance:
you stay square to the ball handler and the stick moves you around them. Sideways slides you round them at the
distance you are at (hold it and you keep circling), toward them closes in, away gives space (`defStance`, with
`defStanceSnap` degrees of snapping to a pure slide or a pure step). The stance moves at slide and backpedal speeds
(`defSide`, `defBack`; perimeter defence makes the slide up to `defStancePerim` quicker or slower), so it is the
controlled way to stay in front and running (let go of L2, or hold R2) is the quick way to cover ground: a handler
who keeps their speed still gets by a slide. The stance holds only on the ball and in front of it: more than `defStanceRange` (4 m) from the handler, or once they are by you (`defStanceBeaten`, 100° round from their line to the basket), L2 runs in plain directions at full speed until you are back in front, and the handler's own cuts never turn your stick's directions. L2 also bends your stick a little toward the spot between the
ball handler and the basket (`defAssist`, scaled by your perimeter defence `defPerim`; it only steers, never speeds you up, so a quick move still
beats you; in the stance with the stick pushed it only bends you round the handler). `npm run stance-study` plays bot
games against a defender that holds L2 all game, to check drives still score. Cross jumps at a shot; contests, blocks, pokes and
grabbing a loose ball work as they do for the defender. Every player keeps their own body and colour all game
(`src/players.js`): win the ball with a steal or a defensive rebound and you have it, play on. Game menu, Opponent's
ball: Skipped turns this off.

**Watching bots.** Game menu, Watch bots: On puts a bot on every player, both teams, and the camera follows the
ball. Games run back to back, the scoreboard calls the teams Blue and Red, and Watch speed runs it at 1x, 2x or 4x (and 1/8x to 1/2x).
**The director's camera** (M110, `src/dircam.js`, `directorCam`) has the controls while you watch. Pad: left stick moves, right stick turns, L2/R2
zoom, L1/R1 view, Triangle next man, Cross freeze, Square one step (hold to run on), d-pad up/down speed, Circle back. Mouse: drag moves, right-drag turns,
the wheel zooms, double-click a man to follow him (the camera goes with him and keeps its angle; only you turn it). Keys: 1 game view, 2 sideline, 3 behind a basket (again: the other), 4 overhead, 5 follow, 6 free; Tab next man,
Space freeze, full stop one step, - and + speed, Escape back, H a clean picture (Shift+H: the tuning panel).
**Whose decisions show** (M140, `src/live.js`): d-pad right, I or the pause menu's Decisions row steps through nobody, the man with the ball and his defender, also the ball side's
other men, and everybody. A man away from the ball shows what his bot last chose (its CHOICE line in the log), or nothing when he is not doing something he chose; `node tools/decisions-check.js`. Nothing it does touches the ball or changes the game.
Turn it off to play again; your settings come back as they were. With Players on 2v2 it is four bots.

**2v2.** Game menu, Players: 1v1, 1v1 + teammate, or 2v2. In 2v2 the teammate and red's second player (orange) are
full players: whoever has the ball can drive, pass or shoot, and anyone can catch, steal or rebound and play on. Off the
ball your teammate cuts and spaces (`src/teammate.js`), and the second defender guards them, helps and closes out
(`src/help.js`). When your teammate has the ball you're off the ball: move with the left stick, and Square calls for it.
Each defender guards their own player. The bots pass more in 2v2, and more still to a player who just called.
Bots off the ball pick an open spot twice a second (spaced from the ball, a clear passing lane, their defender not on
it) and cut to the rim when their defender loses them; the help defender steps into the lane when the ball handler gets
past their man, which leaves the pass open. Off the ball the camera sits between you and the ball. Cross jumps in every role: off the ball you jump your build's height, helping you jump a defender's (the hands go up with the body, so rebounds and loose balls above the reach are yours); there is no block check for a helper yet. Online, 2v2 gives
your friend the teammate (or red, in Against you) on their own body, with bots as the other two players.

**Shot modes** (game menu, or the Shooting folder in the panel): *Stick* means the right stick jumps and
shoots. *Split* means Cross jumps and the right stick shoots: a set shot on the ground, a
jump shot in the air.

| Admin keys | |
|---|---|
| WASD / arrows | Move (full speed only; walk with a small stick tilt) |
| Space | Jump |
| F / G | Shoot / pass (or call) |
| B / J | Bounce pass / lob |
| R / T | Reset ball / drop test from 1.8 m |
| C | Switch isometric and follow camera |
| Q E, mouse wheel | Rotate / zoom the camera |
| O / Esc | Open / close the game menu (arrows, Enter in it) |
| H / L | Hide the tuning panel / open the session log |
| V | Speed and spin arrows on the ball |
| M | Sound on or off |
| K | Test poke (knocks the ball loose) |
| Z / X (hold) | Sprint / protect the ball |
| Mouse | Drag the ball to throw it, right-click to flick it to a spot, Shift+right-click for a test shot from that spot |

Button numbers for the pad are in `PAD` in `src/input.js`.

## How the code is laid out

```
index.html        page markup: HUD, help box, shot meter, session log panel
css/style.css     page styles
src/boot.js       loads the libraries, starts Rapier, then runs the files below in order
src/
  core.js         $ and log helpers
  tuning.js       every feel value (DEFAULTS) and the live values P, saved per browser
  ratings.js      player ratings by category, and the build budget that prices them (the overall and its cap)
  shotmodel.js    shooting stats: make chance from range, rating, meter, contest, drift; picks the aim
  shotmap.js      the measured make map the shot model aims from (generated by npm run calibrate)
  input.js        keyboard and gamepad read into one shape; PS button mapping
  scene.js        renderer, lights, court, walls
  physics.js      Rapier world, collision groups, floor and walls, simulation clock
  hoop.js         hoops, rim, board, net: visuals, animation and colliders
  ball.js         ball body, air drag and spin, floor rolling, bounce tracking, reset
  player.js       controlled player: body, movement, jumping, bumping a loose ball
  handling.js     who has the ball, hand anchors, catch buffer, steal hook, per-step handling
  pdefense.js     your defence off the ball: arm up, pokes, the steal model
  stance.js       square, jog, sprint (R2) and protect (L2): facing, speed by direction, plants, ball hand, dribble moves, poke shielding, approach()
  pivot.js        dead-ball footwork: footfalls, the gather steps, the planted pivot foot and where the body can step and turn round it
  dribble.js      guided dribble push and near-miss logging
  passing.js      chest, bounce and lob passes; release of every throw, shots included
  shooting.js     shot types, drift caps, gather, shot meter, aim and release solver
  teammate.js     teammate AI, catch intents, calling for the ball
  defender.js     the defender: guarding, contests, block check and deflection, pokes
  scoring.js      shot tracking after release: rim, board, make or miss, score
  finishing.js    dunks and layups: which one you asked for, take-off, hand to the rim, make chance, release
  oop.js          alley-oops: the lob call (R1 off the ball), the teammate's lob, the oop take-off, and the finish from the air
  rules.js        game rules: possessions, 2s and 3s, out of bounds, check ball and inbounds, rebounds, shot and game clocks, box score
  skeleton.js     drawing only: stick skeletons sized from height and wingspan, arm IK to hand targets (handTargets, animPose hooks)
  ui.js           toasts, session log panel, help box
  camera.js       isometric and follow cameras
  mouse.js        mouse test tools
  panel.js        tuning panel: one slider per feel value
  fx.js           presentation only: synthesized sound, callouts, camera shake, the arena dressing and arcade scoreboard
  buglog.js       the bug log: an always-on, replayable record of the last 120 s (every input, player and ball state, events, anomaly summary), marks and Export bug log (docs/bug-log.md)
  live.js         the live stats panel while a game runs: box score, shot quality, what the bot is thinking, graphs (docs/stats.md)
  menurules.js    the menu's slot model (Blue 1, Blue 2, Red 1, Red 2) and the validity table of which options exist where (docs/menu-spec.md); pure data, also read by `npm run check:menu`
  menuplay.js     the Play hub, the 1v1 / 2v2 choice and the side-select screen (also Watch Bots)
  menu.js         main menu (the Play flow) and pause menu, one screen stack: player-facing options (rules, teammate, opponent presets, shot mode, camera), pauses the game
  control.js      one controller's input (the pad's shape) applied to the game: the browser and the headless sim both use it
  loop.js         physics step order, interpolation, frame loop, HUD, 1 s log snapshot
  main.js         start-up and the window.__demo test hooks
sim/              the headless sim: see docs/headless-sim.md
  context.js      runs the src/ files in Node with no browser or drawing
  stub.js         the do-nothing stand-in for the page, renderer and panel in a headless run
  sim.js          the Sim object: one copy of the game, stepped at the fixed rate, players driven by controllers
  controllers.js  scripted controllers (a shooter, a scripted scorer for rules games, any function of time)
  match.js        runMatch(): a seeded match (the shooting drill, or a real game with the rules on), zone readout, box score
  pool.js         runs matches in worker threads, one per core
  cli.js          npm run sim
  test.js         npm run sim:test: determinism checks
tools/
  page.js         opens the game headless for the tools below
  regression.js   headless check that behaviour is unchanged (see below)
  calibrate.js    fires a grid of shots to measure make chance against aim error
  calibration/    the measured make map and its tables
  baseline.txt    the recorded behaviour it compares against
docs/
  design-principles.md
  rules.md            the game rules: what each one does and how it is decided
  shooting-stats.md   the shooting statistics model
  ai-architecture.md  how bots perceive, decide, run plays and learn (design, not built yet)
  stance-and-movement.md  facing, slides, dribble hands and moves (proposal, not built yet)
  movement-animation.md   real move mechanics and how the procedural rig draws them (research)
```

The files in `src/` are plain scripts that share one scope, as if they were one long file
split by topic. That keeps the page publishable as-is with no build step. The one rule:
code that runs while a file loads can only use things from files earlier in the list in
`src/boot.js`. Code inside functions (run every frame or on input) can use anything.

Physics runs at a fixed rate (120 Hz by default). Each step runs, in order: player, ball
handling, teammate, defender, mouse tool, air forces, the Rapier step, hoop and net, the bodies
bumping the ball (player, then defender), floor effects and the rules (clocks, out of bounds, who has the ball).
See `stepPhysics` in `src/loop.js`.

### Adding a feel value

1. Add it with a comment to `DEFAULTS` in `src/tuning.js`.
2. Add a slider for it in `src/panel.js`, with a plain-language tooltip.
3. Read it as `P.yourValue` wherever it is used.

Only values a person changed are saved in their browser, so new defaults still reach them.

### Your size

`plHeight` and `plWingspan` (Player folder, or the game menu) set your body. Height rebuilds your
capsule and scales every hand anchor (the hand sliders are written for a 1.9 m player). The shot
release follows standing reach (0.5 x height + 0.79 x wingspan, the same fit as the defender), so a
taller, longer player releases higher and is harder to block, and catches wider and higher. Your
anchors go through `plAnchor()` in `src/handling.js`; the teammate and defender keep `anchorWorld()`.
Your hand marker is placed by `playerHandPos()` there: on the ball whenever the ball is in your hands (under it
through a shot, behind it through a pass), then through a follow-through after a shot: it pushes out along the ball's launch line (`followReach`, `followPush`), the
wrist snaps over (`followSnap`), and it stays up for `followThrough` seconds.

### The defender

One defender (the red capsule) guards whoever has the ball: you, or the teammate while they hold
it. Every rule below is a fixed calculation with no randomness, and every number is a slider in
the Defender folder of the panel. Each decision is written to the session log under `DEFEND`.

- **Guarding.** The defender stands `defGuard` metres in front of the ball handler, on the
  straight line to the basket they attack. It moves to where the handler was `defReaction`
  seconds ago, at up to `defSpeed`. It has a real Rapier capsule, so neither of you can walk
  through the other (the player's capsule now also collides with `G_PLAYER`).
- **Build.** Height, wingspan, vertical and a block rating (0 to 99). Standing reach comes from
  height and wingspan (0.5 x height + 0.79 x wingspan, a rough fit to typical draft-combine
  measurements). The block rating widens the hand that can touch the ball and scales the contest.
  `defJumps` picks whether the defender jumps at shots (auto, always, never).
- **Contests.** One number from 0 to 1 per shot, read at release by `defContestModel()`:
  how near the raised hand is to the release point, how far the defender is off the line from
  shooter to basket, how high the hand is against the ball at that instant, whether the
  defender jumped, stayed down or had not reacted yet, and the block rating. Each part is a
  straight line between two sliders and every part is logged. The number is kept in
  `shotContest` for the shot model; until that is wired in, contest x `defContest` comes off the
  shot quality.
- **Blocks.** When a shot starts within `defBlockRange` (and the defender jumps), it jumps
  `defReaction` later: straight up `defVertical`, carrying at most `defLunge` toward the shooter
  and always stopping short of their body. At release, `defBlockModel()` flies the ball and the
  defender forward step by step and decides whether the ball meets the raised arm. That decision
  is final and logged before it happens. A block lands on exactly the predicted step as a real
  bounce off the moving palm, which faces the shooter tilted down by `defSwatAngle`. Where the ball goes comes off the
  contact itself: the palm is turned a little by the wrist each time (`defSwatWrist`, one spread in degrees, 0 = the same
  palm every time) and the hand's firmness varies; how far the ball's path misses the middle of the hand (head-on 0 to a graze 1)
  swings the bounce from straight off the palm to sideways along the true surface normal, with a weaker swat for a tip; the hand's
  own velocity is in the closing speed. The log line says whether it was flush on the palm or a glancing tip.
  `node tools/block-study.js` counts where blocked balls end up (out of bounds, offence or defence recovers).
- **Presence: length and closeouts.** A long defender's raised hand gets further out: `defArmLean` for an average wing
  (wingspan 8 cm over height) plus `presenceLength` x the rest of the wingspan over height, for contests and blocks alike.
  A defender coming at the shooter at release contests up to `presenceCloseout` (20%) more at `presenceCloseFull` (4 m/s),
  times 0.4 + 0.6 x perimeter defence (`defPerim`) / 99. It is their real speed, so a hard closeout is also a step to
  drive past. The contest's rating part uses the better of the block and perimeter defence ratings. The contest log line
  shows both.
- **Block read and quick rise** (`blockLaunch()`). A defender reads a shot `blockReadSlow` (0.28 s) after its motion
  starts at block rating 0, down to `blockReadFast` (0.12 s, an elite blocker reading the gather) at 99. A block jump that
  leaves later than its read, while the ball is still in the shooter's hands (your late Cross, or a slow bot), rises
  quicker to win back `blockCatchUp` of the lost time: the hands top out when a jump on the read would have, never higher
  than `defVertical` and never off the floor faster than `blockTakeoffMax` (4.4 m/s, an elite 1.0 m vertical). The log
  line for the jump says how late it was and how quick the rise. A jump on the read, before it, or after the release is
  the plain jump.
- **Sweep.** `npm run sweep` runs both models over defender builds, distances, jump timing,
  vertical and shooter height and writes the tables to `tools/defense-sweep.md`.
- **Pokes.** Only a dribble can be poked; a held ball is protected. It is a hand on the ball (M155, `pokeHand`): the defender's hand goes to the dribble when it can
  get there from where it is, and knocks it loose if it does. The faint ring is the length of his arm. Off (0): if the dribble stays within
  `defPokeReach` of the defender for `defPokeTime`, it is knocked loose
  through `knockLoose()`. The defender never takes the ball for itself yet.
- **Bots go to meet a pass (M146, `meetPass`).** From 0.2 s after the passer begins (`meetReact`) a bot runs on if he was running, steps to meet the ball, or sets his feet for a shot with a short hop, turned to the rim. Your bot team-mates do it for your passes too; you go where your stick sends you. Throw-ins and alley-oops are as they were.
- **Bots need a moment with the ball (M129, `botCatchSee`).** A bot who gets the ball (a pass, a steal, a rebound, a loose ball) does nothing new with it until he has seen it and made up his mind: his reaction plus his decision time, about 0.4 s. That time runs while the ball is on its way to him, a pass from the first moment of the passer's wind-up, so he usually shoots, drives or turns to pass as he catches it (M145, `botFlightThink`). A pass still leaves his hands no sooner than 0.25 s after the catch (`botPassHands`), and he is seen turning to it. If time is left over he runs on as he was, brakes before a line, or squares up to the rim. A person's own input is never held back.
- **Bots look up at a check ball (M183, `placeSee`).** A bot handed the ball at a check ball looks at where everybody stands now and takes the same moment (about 0.4 s) before he acts, instead of acting at once on where they stood before the whistle. He may still shoot over a man he sees.
- **He looks where he stands (M187, `lookStill`).** While a bot looks up, at a check ball or after a catch made standing, he squares up to the rim on the spot; he no longer steps about 0.35 m toward it, into the man in front of him. With nobody within 4 m of him he still turns with a step.
- **Bots look before they dribble (M102, `dribbleRoom`).** A bot with a live ball asks whether the first bounce would land at the feet of the man guarding him, where the game makes him pick it up. If so he starts with his body between them (L2) or another way, or passes, shoots or holds the ball until there is room, or 2 s are left of the 5. A person's dribble is unchanged.
- **Your pass always goes to your teammate (M175, `passAlwaysMate`).** Square, the bounce pass and the lob never go into space: the stick and the way you face do not choose, you turn to him and throw, with the same lead on a moving man. A man beside you is handed the ball, and he can take it straight back from you. With no teammate (1v1, or free play without one) nothing is thrown and you play on. A chest pass carries about 16 m and a lob about 4 m; a bot comes to meet it, an online friend further off than that has to go and get it. Bots pass as before. Off (0): only when you aim within `passAssist` of him, else `passRange` ahead.
- **A shot can become a pass (M130, `passFromShot`).** From the first step of the gather to the release Square throws the ball to the teammate, wherever he is round you, from where your hands are. Only the arms throw (`passArms`, 62% of a normal pass: 8 m/s), so it is short and slow and the lane closes sooner. With nobody to throw to, the shot goes on; down with the ball still in your hands is a travel. A bot looks again ten times a second on the way up: when a hand has cost his shot something and a teammate the pass gets to has the better one, for as long as he needs to decide, he passes.
- **Dunks can be blocked (M128, `dunkBlock`).** A defender whose hand gets to the ball in the dunker's hand stops the dunk when his hand has more behind it: speed, weight and strength. No dice. A hand that is late, short or weaker is thrown off and the dunk goes on. A defender straight in front goes up with both hands, and both count (M139, `dunkWall`).
- **Every defender's hands (M126, `handsAll`).** In 2v2 and 5v5 the contest, the block and the poke are not only the man on the ball's: each
  defender on the floor is read by the same models with his own build, place and jump. A shot takes the strongest contest, the first
  hand on the ball's path blocks it, and any of them pokes a dribble his hand gets to. The log and the stats name
  him. Off: only the man guarding the ball. `node tools/hands-check.js` stages each case.
- **Body.** A loose ball bounces off the defender's body like it does off yours, so passes
  through the defender can be deflected. Admin throws (recall, mouse, test shots) pass through.

Still to come: steals where the defender keeps the ball, help defence, and fakes.

### Sprint and protect (stance)

Every number is a slider in the Player and Sprint and protect folders. Each stance change is written to the session
log under `STANCE`, and the HUD shows the current stance.

- **Jog.** Full stick without a trigger is a jog at `jogSpeed` (4.5 m/s, about 4 with the ball).
- **Sprint (R2).** Full stick with R2 runs up to `sprintSpeed` (7 m/s, about 6.3 with the ball). Up to jog speed
  you accelerate as before; above it the top end builds at `sprintAccel`, and stops and cuts use `sprintDecel` of
  the normal braking, so a cut from a sprint is a smooth, wider arc. The body turns at `sprintTurn` of the turn rate,
  and the dribble moves `sprintDribbleFwd` further out in front (easier to poke from in front).
- **Protect (L2).** With the ball, the body turns `protectAngle` away from the defender (140°: back and shoulder),
  choosing the way round that puts the ball hand farthest from them, and moves at up to `protectSpeed`. The dribble
  sits low on the far side. While the straight line from the defender to the ball passes through your body (body
  radius + `protectShield`), nobody can poke it (with `pokeHand` 0 pokes otherwise take `protectPokeTime` times as long).
  A held ball stays protected as before.
- **approach()** returns `{ sprinting, sprintTime, speed, closing, rimDist, airborne }`: the read dunks will use.
  Stances only change on the ground, so a sprinting take-off still reads as a sprint.
- **Adding a stance** is one entry in `STANCES` plus a line in `pickStance()` in `src/stance.js`.

### Your defence (right stick off the ball)

While another player holds the ball (today the teammate), the right stick is your hands. Sliders are in the Your
defence folder; the log tag is `PDEF`.

- **Arm up (hold up).** Raises your arm to standing reach (0.5 x height + 0.79 x wingspan, the defender's fit). A shot
  is contested through the same `defContestModel` the AI defender uses (`plContestAt`); the teammate never shoots, so
  for now the log says what a shot right then would be contested.
- **Poke (left or right).** The hand on that side of the screen reaches. It only gets to the ball if the ball is on
  that side of you (or within `stealCentre` of your middle), within `stealReach` of the hand, and not behind the
  handler's body. Otherwise it is a whiff. Either way your arm is out and you are slowed for `stealRecover`.
- **Steal timing** (`stealTiming`), no dice. The hand lands `stealHandTime` (0.1 s) after the stick, and steals
  only if the ball is out of the handler's control at that moment: within `stealCatchWindow` (0.2 s) after a catch,
  or `stealPassWindow` (0.15 s) before a pass. Each window grows by `stealWindowPerPoint` per point of your hands
  (`stealRating`) over their ball security, shrinks when they are better, and loses `stealProtectCut` while they
  protect. A steal goes through `knockLoose()`. The log says which window and how many ms inside or outside it.

### Dunks and layups

Every number is a slider in the Dunks and layups folder (and your dunk rating in Shot stats and the game menu). The log
tag is `FINISH`; the contest is logged under `DEFEND` as for shots.

- **Your input decides, never the game.** R2 + the shot stick is a dunk attempt once the far edge of your take-off window (below) is a short run-in away (`finRunIn`, 0.3 s at your speed, plus the gather). A player who cannot dunk from where they are (no window at all, or not from this far out) gets what the stick gives without R2: a layup driving in, a jump shot otherwise (CJ, 15 Dec, T28). Defenders never count in that choice. `node tools/dunk-choice-check.js` checks it over 90 bodies, with and without a defender at the rim.
  Within `layupRange` (2.8 m), the shot stick without R2 while moving toward the rim at `layupMinClosing` (1 m/s) or more
  is a layup. Anything else is a jump shot as before. A dunk short on reach stays a dunk: it goes in less often and misses
  look like it. `dunkLayupBand` (0, off) turns a dunk short by less than that into a layup, if that is ever wanted.
- **The gather (`finGather`, on).** A finish does not jump from the run: the shot stick starts two steps first. **Two long strides (M147, `finStride`, on):** their time and length come from his legs and his speed, from measured ones (1.66 m and 0.25 s a step for a 1.80 m man at 6.7 m/s; a 1.98 m man at 6 m/s takes about 1.7 and 1.4 m in 0.56 s), and he leaves the floor where the second one brings him. With no room for both they are quicker; from further out he runs in first, still dribbling, then picks the ball up. The ball is secured in both hands (a dribble is picked up), the hips sink, the plant step takes `finGatherBrake` (30%) of the speed off, then the take-off. A finish pressed further out runs in to its take-off spot first, so the take-off is where the body can reach the rim. `dunkRange` and `layupRange` count where you take off (the two strides cover about 3 m of a run), and the run-up lift reads the speed going into the plant. Sources and the authored shares: `data/reference/dunk-approach.json`.
- **Dunk take-off window (T13, `docs/dunk-design.md`).** A dunk jumps only as high as it needs from where it leaves the floor (yours; a bot goes up as high as it can, `dunkJumpMax`, M66). From your reach (height, wingspan, the arm envelope), your full dunk jump and the speed the plant leaves you, `dunkWindow` solves the window: the near edge is the least jump (the top of the jump is the dunk); the far edge is the full jump, which peaks before the rim and puts the ball down onto it on the way down (timed with `fallMultiplier`). Coming in from outside you run in to the far edge and leave there with your momentum: a 2.21 m, 2.43 m wingspan big leaves about 3.7 m out, a 1.85 m guard about 2.5 m. Pressed inside the window you leave from there with the jump that spot needs. `node tools/dunk-window-check.js` (in `npm run check`) sweeps 90 bodies; `npm run sheet:dunkwindow` draws four.
- **Take-off (layups, and a dunk with no window).** The jump is your regular jump times `dunkJumpScale` (0.65) or `layupJumpScale` (0.55), plus up to
  `dunkRunLift` (0.2 m) from a full sprint, counting only speed toward the rim (half on layups). The body carries toward the
  rim so it is `dunkStandoff` (0.45 m; further out for a jumper whose head comes up level with the rim, so the head passes in front of it, `finishStandoff`) or `layupStandoff` (0.9 m) from it at the top, at up to `finishDriftMax` and no faster
  than your run allows (`finishStandCarry` from a standstill). Finishes are not under the jump-shot drift caps.
- **Reach.** A dunk needs the hand over the middle of the rim, not straight above your head. From the top of the jump the
  nearer shoulder is the arm envelope of `src/reach.js` (0.82 x height up, 0.12 x height to the side) and the arm is
  standing reach (0.5 x height + 0.79 x wingspan) less the shoulder height, so the hand gets as high over the rim as the
  arm allows at your distance from it (`finishHandOverRim`). A clean dunk needs it `dunkClear` (0.18 m) over the rim. A
  layup tops out straight up (feet's peak + standing reach). The ball is never carried past the arm (`finishInReach`).
  The log line at take-off shows the hand's peak, what was needed and how much to spare or short.
  `node tools/dunk-sweep.js` prints clean-dunk and open-make rates for each build over a grid of approaches.
- **Hand to the rim.** The ball rises with the hand, then goes out over the rim at the top. Your arm is drawn from the shoulder to the hand.
  The hand goes up over the head first (the ball over the body, not out in front of it, so a close take-off does not carry it up through
  the net), then out over the rim as the body tops out: the move's `wy` track leads and `wh` follows late. No rule steers the ball around
  the rim; it clears it because it is up before it is across. `node tools/dunk-path-check.js` (in `npm run check`) sweeps approach
  angle, distance and run-up and checks the ball never goes through the tube or up through the net, never rides along the rim, the body
  and ball never jump, and the slam is not during the rise. It also reports how many "clean" dunks only just fit: a ball held under
  the palm needs the palm 0.21 m over the rim to clear the front of it; `dunkClear` is 0.18 because a hard slam forces the ball over from a little lower, so the 0.18 to 0.21 band scrapes the rim by up to 3 cm. A dunk is then
  slammed from wherever your hand topped out down into the rim, speeding up to `dunkSlamSpeed` (at least `dunkSlamTime`),
  the hand stays on the rim for `dunkHang` (or until your fall stretches the arm), and your flight is checked (`dunkAfterCarry`). A layup leaves
  the fingers `layupReachFwd` in front of you with `layupSpin`.
- **Make chance** (`finishChance()` in `src/shotmodel.js`, log-odds like shots): dunk = `dunkOpen` (97%), minus your dunk
  rating below 75, minus `dunkShortLogit` per metre short (5 cm 93%, 15 cm 68%, 30 cm 13%), minus the contest x `dunkContest`.
  Layup = `layupOpen` (92%), your close rating, the contest x `layupContest`, and speed over `layupSpeedFree`.
- **Contest and misses.** The contest model is the jump shot's, read at the rim and measured along your line in from the
  take-off. The make is rolled at the top and the release delivers it: a made dunk is thrown down through the middle, a
  missed one is thrown onto the outside of the front rim and kicks out, and one missed with a contest of `dunkStuffAt`
  (0.45) or more is stuffed back out. Layups aim from the measured make map like jump shots, and get the same final block check.

### Alley-oops

Every number is a slider in the Alley-oops folder; the log tag is `OOP`. The finish itself is the dunk and layup model above.

- **Calling the lob (R1 off the ball).** While the teammate holds the ball and you are within `oopCallRange` (8 m) of the rim,
  R1 calls for the lob. The teammate throws it `mateReaction` later, solved through the real flight (drag and spin) to a spot
  `oopCatchFwd` in front of your body spot (`dunkStandoff` from the rim on your line in), timed for you to run on at your
  speed, take off, and meet it at the top of your jump. It is aimed `oopLobUnder` under the top of your reach (standing reach
  plus the oop jump), between `oopLobLow` and `oopLobHigh` against the rim, and is in the air at least `oopMinFlight`.
- **Going up (Cross).** With the lob in the air and you within `oopJumpRange` of the body spot, the jump is the dunk take-off
  (`dunkJumpScale` of your jump plus the run-up lift) and you carry to the spot on a path fixed at take-off, no faster than your
  run allows, as for a finish from the ground. The log says how early or late your top is against the ball. Jump far too early
  and you come down before it gets there.
- **The catch decides the finish.** The hands catch it through the reach (`docs/reach.md`). In the air within `dunkRange` of
  the rim: R2 held is a dunk attempt whatever your reach, the shot stick without R2 is a lay-in, and neither is a plain catch
  (you come down with it). A pass caught in the air near the rim works the same way.
- **Judged like any dunk.** Your hand tops out at your feet at the top of the jump (or where you are, if you caught it on
  the way down, plus `oopMinCarry` of falling) plus standing reach. Short of `dunkClear` over the rim, or off the body spot,
  costs `dunkShortLogit` per metre, so a short player or a mistimed jump misses more and is never turned into a lay-in. The
  contest is read at the rim; a lay-in caught while falling loses `oopFallLogit` per m/s. The slam starts from your hand's
  real height.
- **Hands.** `handTargets('you')` gives both palms on the ball from the catch, and the right hand over the top for the slam
  (`kind: 'oop'`), so the skeleton's IK draws what was judged.
- Not yet: lobs from you to the teammate (the teammate cannot jump until the 2v2 player work lands), lobs off the backboard,
  and putbacks off a rebound.

### Square stance, slides and dribble moves

The design and the research behind it are in [docs/stance-and-movement.md](docs/stance-and-movement.md). Every number is a
slider in the Stance and dribble moves folder (and the Defender folder for its own slide). The log tags are `STANCE`
and `MOVE`.

- **Square (guarded, with the ball).** With the ball and the defender on you within `stanceRange` (4 m) and no R2, your hips face the basket and
  turn at `hipTurnRate`, slower at speed. Facing and movement are separate: moving sideways to your facing is a
  slide at `moveSide` (65%) of top speed, moving away from it a backpedal at `moveBack` (70%). The dribble is low and
  tight (`controlDribbleHeight`). Holding the stick more than `stanceOpenAngle` (110°) from the basket for
  `stanceOpenTime` (0.3 s) opens the hips and you jog facing where you go; R2 does it at once.
- **Defensive stance (L2 off the ball).** Without the ball, L2 squares you to the ball at the same slide and
  backpedal speeds; R2 still turns and runs. Without L2, off-ball movement faces where you go. With the ball, L2 is
  protect.
- **Plant.** A change of direction sharper than `plantAngle` (100°) above `plantSpeed` (2 m/s) has to stop first:
  feet down for `plantTime` (80 ms), braking only. The defender pays the same, so a crossover it sees
  `defReaction` late gains a fixed, repeatable distance.
- **The defender** slides square to you at `defSide` (65%) of its top speed and backpedals at `defBack` (70%). Left
  more than `defOpenDist` from its guard spot in a direction its hips don't face, it opens up and runs at full speed,
  and squares up again within `defSquareDist`.
- **Ball hand and pokes.** The ball is in one hand (`stance.hand`, shown in the 1 s snapshot) until a move switches it.
  A poke cannot land while the line from the defender to the ball passes through your body (`offArmShield`), so the
  hand away from the defender is safe.
- **Ball to the side you move (`autoHand`).** The ball goes to the hand on the side you move to. Square, that is the
  stick's side of your facing; jogging or sprinting, it is the way you turn. Moving past `handSwitchAngle` (35°)
  toward the other side for `handSwitchTime` (0.1 s) crosses it over: one dribble carried low in front of you to the
  other hand, costing `crossCost` of top speed while it runs. A front crossover passes in front of you, so it is what
  a close defender can poke.
- **How you move picks the hand change (`autoMoves`).** There is no move button: the left stick decides. Square to the
  basket, going across in front of you is a front crossover; going back across (stick more than `autoLegsAngle`, 100°, from
  your facing) goes through the legs; turning your back (past `autoPivotAngle`, 150°) with the defender within
  `autoPivotRange` (1.6 m) is a body-turn hand change, the ball brought round your hip as you turn. Jogging or sprinting, a
  turn of `autoTurnAround` (110°) or more is a turn-around: through the legs in the open, a body turn with the defender
  close. A smaller cut at a sprint goes behind the back, at a jog it is a front crossover. Turning past 90° toward the
  empty hand always changes hands. Moves for breaking a defender down (hesitation, in-and-out, spin, stepback) are on hold.
- **Ball handling (`rateHandle`, game menu and builds).** 75 is competent and plays exactly as the sliders say. Each point
  over 75 takes `handleCostPerPoint` (2%) off a hand change's speed loss and, with `pokeHand` 0, gives a poke `handleExposePerPoint` (1%) more
  time while the ball crosses in front of you (front crossover, in-and-out); each point under adds the same. Hand changes
  through the legs, behind the back or round the hip are shielded by your body as before. The log says when handling
  changed a poke.
- **Shot delay.** A right stick shot starts `flickWindow` (0.1 s) after the tilt, and the meter counts from the tilt,
  so green timing is unchanged.
- **Flick moves (parked, off).** `flickMoves` turns right stick flicks back into dribble moves (in-and-out,
  crossover, between the legs, behind the back, hesitation). They felt wrong in play, so they wait until the physics
  is further along.

### Plug-in points for more players

- `knockLoose(impulse, reason)` in `src/handling.js` is the only way the ball is lost. Pokes
  and steals call it.
- The shot release point and height come from the `shoot` hand anchor in `src/handling.js`
  and the jump in `src/player.js`, which is what the block check compares against.
- Drift caps in `src/shooting.js` keep shooters' paths predictable for blocks.
- `src/defender.js` is the model for a second body with a real Rapier capsule, its own
  character controller and its own per-step update. `src/teammate.js` has the same kind of body
  (`mateMove`, `mateBallContact`): you, the defender and the teammate all block each other, and loose balls
  bounce off the teammate when it can't catch them.
- `G_PLAYER` in `src/physics.js` is the collision group for player bodies.
- `src/players.js` binds the four players to roles each possession: `att` (on the ball), `dfn` (guarding it), `off`
  (the attacking team's other player) and `help` (guarding them). `bindFor(att)` sets up a 2v2 matchup. Red's second
  player gets their collider only when 2v2 first starts, so 1v1 plays exactly as it did before.

## Presentation: sound, callouts, arena

`src/fx.js` is the arcade layer on top of the game, and it is visual and audio only. Each drawn frame it reads the
game's state (the ball's contacts, `lastRimHit`, `ctl`, the rules' box score and clocks, the bodies' movement) and plays
sound, shows callouts and moves the camera. It never writes game state, never logs during play and never draws from
`Math.random` (it has its own generator). The one hook inside the game is `fxShotEnd()` in `endShot`, which does nothing
until the browser draws frames, so the regression check and the headless sim run exactly as before.

- **Sound.** Everything is synthesized with WebAudio, no samples: ball on hardwood, rim (a few out-of-tune partials,
  louder and longer when hit harder), backboard, net, sneaker squeaks on hard cuts and stops, landings, catches and
  passes, the whistle on fouls, the horn, shot clock ticks in the last five seconds, and a crowd that murmurs, applauds
  and goes "ooh" and "aww". A shared arena reverb ties it together. Browsers keep a page quiet until it is used, so the
  first key press, click or touch starts it. M toggles it.
  The rim clanks once a shot (`brickByShot`, M76): in full for a shot from 6 m or further, half as loud from 3 to 6 m, not at
  all for a dunk, a lay-up, a shot from nearer or a loose ball. Only a miss clanks, off the outside or the top of the rim (the
  ball's centre at or beyond the ring as it touches, M112, or 5 cm or more above it, M121; `brickMissOnly`), not off its inside face.
- **Callouts.** Kept small and short. Big ones only for dunks, threes, blocks, and-ones and the final; a small one for a
  swish, a bank, a steal, a shot clock violation and a streak. Gold for your team, red for theirs.
  Under a basket's word and AND ONE a small line says what it was worth, read from the score: "+2" or "+3", nothing more
  (`calloutPoints`, M113, M143); the other words stand alone. `node tools/popup-check.js` holds every line against the game.
- **Online.** The host decides every cue (sound, callout, shake, rim flash) and sends them in its snapshots
  (`fxNetTake`, `fxNetGive`); the friend's screen plays them, panning sounds from its own camera.
- **Camera.** Shake on dunks, blocks and hard rim hits, and a short punch in on a dunk.
- **Arena (arcade).** Stands with a crowd that jumps when it cheers, scrolling LED boards on the walls, a centre-court
  logo, a glossier floor, rims and board strips that light up on a make, shot clocks over the boards, and a vignette.
  The stands hide with the walls between the camera and the court.
- **Settings** are in the game menu (Presentation) and the tuning panel (Presentation folder): sound, volume, crowd,
  callouts, camera shake, arena (arcade or plain) and scoreboard (arcade or plain). They are saved per browser apart
  from the tuning values.

## Checking a change

```
npm install
npm run check
```

This loads the page in headless Chromium, plays a fixed script (walk, dribble, every pass,
both shot modes, a poke, test shots from five spots, a drop test, then the defender: guarding,
a contested shot, a block, a poke, a pass, then a jog, a sprint and a cut, the protect stance, and a dunk, a layup, a short dunk and a contested dunk) with seeded randomness, and
compares positions, score and the full session log with `tools/baseline.txt`. It then plays the
same script in the headless sim (Node, no browser, `sim/context.js`) and compares that with the
same baseline, so the check also proves the headless sim is the same game, bit for bit.
`npm run check:node` runs only the headless half, with no browser needed. A pure
reorganisation must print "behaviour unchanged" twice. When a change is meant to alter play,
check the lines it prints and run `npm run check:update` to record the new behaviour.

`npm run check:buglog` checks the bug log: two tabs play 2v2 online, mark a moment, export on both and read the
files back. When you see a glitch, mark it (touchpad click, or N) and use Export bug log in the game menu:
[docs/bug-log.md](docs/bug-log.md).

## Headless sim

```
npm run sim -- --matches 1000 --seed 1 --out results.json
```

Plays matches with no browser, on every CPU core, deterministic by seed, at about 80x real time per core, and
prints shooting percentages by zone. By default a match is a shooting drill against the defender (for
calibration); `--rules half` or `--rules full` plays real games with the rules on and adds a box score. How to
run it on Windows, the options and how it works: [docs/headless-sim.md](docs/headless-sim.md). The rules
themselves: [docs/rules.md](docs/rules.md).

## Shot calibration

```
npm run calibrate
```

Fires about 120,000 shots headless (a few minutes) and writes the make map and tables in
`tools/calibration/`: how often a shot goes in for a given aim error, from each distance, angle
and release height. Re-run it after changing anything that moves the ball in flight or off the
rim: it also rewrites `src/shotmap.js`, the copy the game aims from. `npm run calibrate --
--verify-only` checks that planned makes and misses come true. See
[docs/shooting-stats.md](docs/shooting-stats.md).

## Publishing

Every push to `main` goes live on https://zexau.github.io/ZBall/ by itself (`.github/workflows/pages.yml`). Any new file in
`src/` must be added to `FILES` in `src/boot.js`.

## Troubleshooting

Press L in the game to open the session log. It records inputs, resets, camera and slider
changes, bounces, bumps, every shot and pass, a state snapshot each second, and any errors.
"Copy log" or "Copy last 30 s" puts it on the clipboard to paste into a chat.
