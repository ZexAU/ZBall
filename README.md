# ZBall

A basketball game prototype that aims for a realistic feel with an arcade, isometric look.
Right now it is a physics sandbox: one player, one wandering teammate, a ball and two regulation
hoops, with every feel value on a slider.

It runs in the browser with no build step. Three.js draws it, Rapier runs the physics and
lil-gui provides the tuning panel, all loaded from a CDN.

The standing design rules are in [docs/design-principles.md](docs/design-principles.md).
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
  shooting-stats.md   the proposed shooting statistics model
```

The files in `src/` are plain scripts that share one scope, as if they were one long file
split by topic. That keeps the page publishable as-is with no build step. The one rule:
code that runs while a file loads can only use things from files earlier in the list in
`src/boot.js`. Code inside functions (run every frame or on input) can use anything.

Physics runs at a fixed rate (120 Hz by default). Each step runs, in order: player, ball
handling, teammate, mouse tool, air forces, the Rapier step, hoop and net, the body bumping
the ball, and floor effects. See `stepPhysics` in `src/loop.js`.

### Adding a feel value

1. Add it with a comment to `DEFAULTS` in `src/tuning.js`.
2. Add a slider for it in `src/panel.js`, with a plain-language tooltip.
3. Read it as `P.yourValue` wherever it is used.

Only values a person changed are saved in their browser, so new defaults still reach them.

### Ready for more players

The next feature is a defender. These are the places it plugs into:

- `knockLoose(impulse, reason)` in `src/handling.js` is the only way the ball is lost. Pokes
  and steals call it.
- The shot release point and height come from the `shoot` hand anchor in `src/handling.js`
  and the jump in `src/player.js`, which is what a block contest compares against.
- Drift caps in `src/shooting.js` keep shooters' paths predictable for blocks.
- `src/teammate.js` shows how a second body is moved and drawn today (its own state,
  meshes and per-step update). A defender can follow it, and the player in `src/player.js`
  is the model for a body with a real Rapier capsule.
- `G_PLAYER` in `src/physics.js` is the collision group for player bodies.

## Checking a change

```
npm install
npm run check
```

This loads the page in headless Chromium, plays a fixed script (walk, dribble, every pass,
both shot modes, a poke, test shots from five spots, a drop test) with seeded randomness, and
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
