# ZBall

A basketball game prototype that aims for a realistic feel with an arcade, isometric look.
Right now it is a physics sandbox: one player, one wandering teammate, one defender, a ball and
two regulation hoops, with every feel value on a slider.

It runs in the browser with no build step. Three.js draws it, Rapier runs the physics and
lil-gui provides the tuning panel, all loaded from a CDN.

The standing design rules are in [docs/design-principles.md](docs/design-principles.md).
The plan for bots is in [docs/ai-architecture.md](docs/ai-architecture.md).
Read them before changing how anything plays.

## Play it

- **Published:** the "Court physics demo" artifact on claude.ai. Each publish replaces the
  artifact's files, so the link stays the same.
- **Locally:** serve the folder and open `http://localhost:8080`:
  ```
  npm run serve
  ```
  Opening `index.html` straight from disk does not work, because browsers block scripts
  loaded that way.

## Controls

The game is controller first, with buttons named for a PlayStation pad. Keyboard keys are
admin and test tools only.

| On ball | |
|---|---|
| Left stick | Move and dribble |
| Right stick | Hold to load a shot, release in the green to shoot |
| Square | Chest pass (toward the teammate if they are roughly where you aim) |
| L1 / R1 | Bounce pass / lob |
| Cross | Jump (gathers the ball) |

| Off ball | |
|---|---|
| Left stick | Move; walk into a loose ball to pick it up |
| Square | Call for the ball |
| Square twice | Recall the ball to you |
| Select | Reset the ball |

**Shot modes** (Shooting folder in the panel): *Stick* means the right stick jumps and
shoots. *Split* means Cross jumps and the right stick shoots: a set shot on the ground, a
jump shot in the air.

| Admin keys | |
|---|---|
| WASD / arrows, Shift | Move, walk |
| Space | Jump |
| F / G | Shoot / pass (or call) |
| B / J | Bounce pass / lob |
| R / T | Reset ball / drop test from 1.8 m |
| C | Switch isometric and follow camera |
| Q E, mouse wheel | Rotate / zoom the camera |
| H / L | Hide the tuning panel / open the session log |
| V | Speed and spin arrows on the ball |
| K | Test poke (knocks the ball loose) |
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
  input.js        keyboard and gamepad read into one shape; PS button mapping
  scene.js        renderer, lights, court, walls
  physics.js      Rapier world, collision groups, floor and walls, simulation clock
  hoop.js         hoops, rim, board, net: visuals, animation and colliders
  ball.js         ball body, air drag and spin, floor rolling, bounce tracking, reset
  player.js       controlled player: body, movement, jumping, bumping a loose ball
  handling.js     who has the ball, hand anchors, catch buffer, steal hook, per-step handling
  dribble.js      guided dribble push and near-miss logging
  passing.js      chest, bounce and lob passes; release of every throw, shots included
  shooting.js     shot types, drift caps, gather, shot meter, aim and release solver
  teammate.js     teammate AI, catch intents, calling for the ball
  defender.js     the defender: guarding, contests, block check and deflection, pokes
  scoring.js      shot tracking after release: rim, board, make or miss, score
  shotmodel.js    shooting stats model and calibration maths (proposal: not in FILES yet)
  ui.js           toasts, session log panel, help box
  camera.js       isometric and follow cameras
  mouse.js        mouse test tools
  panel.js        tuning panel: one slider per feel value
  loop.js         physics step order, interpolation, frame loop, HUD, 1 s log snapshot
  main.js         start-up and the window.__demo test hooks
tools/
  page.js         opens the game headless for the tools below
  regression.js   headless check that behaviour is unchanged (see below)
  calibrate.js    fires a grid of shots to measure make chance against aim error
  calibration/    the measured make map and its tables
  baseline.txt    the recorded behaviour it compares against
docs/
  design-principles.md
  shooting-stats.md   the shooting statistics model
  ai-architecture.md  how bots perceive, decide, run plays and learn (design, not built yet)
```

The files in `src/` are plain scripts that share one scope, as if they were one long file
split by topic. That keeps the page publishable as-is with no build step. The one rule:
code that runs while a file loads can only use things from files earlier in the list in
`src/boot.js`. Code inside functions (run every frame or on input) can use anything.

Physics runs at a fixed rate (120 Hz by default). Each step runs, in order: player, ball
handling, teammate, defender, mouse tool, air forces, the Rapier step, hoop and net, the bodies
bumping the ball (player, then defender), and floor effects. See `stepPhysics` in `src/loop.js`.

### Adding a feel value

1. Add it with a comment to `DEFAULTS` in `src/tuning.js`.
2. Add a slider for it in `src/panel.js`, with a plain-language tooltip.
3. Read it as `P.yourValue` wherever it is used.

Only values a person changed are saved in their browser, so new defaults still reach them.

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
  bounce off the moving palm, which faces the shooter tilted down by `defSwatAngle`.
- **Sweep.** `npm run sweep` runs both models over defender builds, distances, jump timing,
  vertical and shooter height and writes the tables to `tools/defense-sweep.md`.
- **Pokes.** Only a dribble can be poked; a held ball is protected. If the dribble stays within
  `defPokeReach` of the defender (the faint red ring) for `defPokeTime`, it is knocked loose
  through `knockLoose()`. The defender never takes the ball for itself yet.
- **Body.** A loose ball bounces off the defender's body like it does off yours, so passes
  through the defender can be deflected. Admin throws (recall, mouse, test shots) pass through.

Still to come: steals where the defender keeps the ball, help defence, and fakes.

### Plug-in points for more players

- `knockLoose(impulse, reason)` in `src/handling.js` is the only way the ball is lost. Pokes
  and steals call it.
- The shot release point and height come from the `shoot` hand anchor in `src/handling.js`
  and the jump in `src/player.js`, which is what the block check compares against.
- Drift caps in `src/shooting.js` keep shooters' paths predictable for blocks.
- `src/defender.js` is the model for a second body with a real Rapier capsule, its own
  character controller and its own per-step update. `src/teammate.js` shows a body without one.
- `G_PLAYER` in `src/physics.js` is the collision group for player bodies.

## Checking a change

```
npm install
npm run check
```

This loads the page in headless Chromium, plays a fixed script (walk, dribble, every pass,
both shot modes, a poke, test shots from five spots, a drop test, then the defender: guarding,
a contested shot, a block, a poke, a pass) with seeded randomness, and
compares positions, score and the full session log with `tools/baseline.txt`. A pure
reorganisation must print "behaviour unchanged". When a change is meant to alter play,
check the lines it prints and run `npm run check:update` to record the new behaviour.

## Shot calibration

```
npm run calibrate
```

Fires about 120,000 shots headless (a few minutes) and writes the make map and tables in
`tools/calibration/`: how often a shot goes in for a given aim error, from each distance, angle
and release height. Re-run it after changing anything that moves the ball in flight or off the
rim. See [docs/shooting-stats.md](docs/shooting-stats.md).

## Publishing

The game is published as a multi-file artifact on claude.ai: `index.html`, `css/style.css`
and every file in `src/`. Ask Claude to "republish the ZBall artifact from the repo". It
republishes the same artifact, so the link does not change. Any new file in `src/` must be
added to `FILES` in `src/boot.js` and included in the publish.

## Troubleshooting

Press L in the game to open the session log. It records inputs, resets, camera and slider
changes, bounces, bumps, every shot and pass, a state snapshot each second, and any errors.
"Copy log" or "Copy last 30 s" puts it on the clipboard to paste into a chat.
