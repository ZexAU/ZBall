# The bug log: replay a glitch instead of guessing at it

The game records itself all the time (`src/buglog.js`, `bugstate.js`, `bugsummary.js`). When something looks wrong, CJ
marks the moment and exports **one file**; a thread reads it, sees every player's position, speed and input, and can
**replay the same 120 s in the headless sim** and get the same game. **A thread chasing a glitch it cannot
reproduce asks CJ for a bug log first, and does not ship a guessed fix without one.** (Task T14, issue #278.)

## For CJ: two steps (unchanged)

1. **Mark it** the instant it happens: **touchpad click**, or **both sticks clicked in** (L3 + R3). On the keyboard,
   **N**. A toast says "Marked for the bug log". Keep playing. Online, a mark on either screen marks both.
2. **Export it** whenever you like: game menu, **Tools**, **Export bug log**, the online panel (Play online) or the
   session log (L). **Shift+N** works everywhere. The browser saves `zball-buglog-DATE-TIME.json.gz` (plain `.json` on the
   claude.ai play link). Drop the file in the chat and say what you saw.

Online, a file from **both** of you is best. Marking is optional: the file always holds the last 120 s of **game time** (physics steps), however slow the computer ran.

## For a thread: reading a file

```
node tools/buglog.js FILE                          summary: who played, what happened, the anomalies (what to look at)
node tools/buglog.js FILE --timeline [--from S --to S --types shot,foul --log]   every event in order (S = game seconds)
node tools/buglog.js FILE --table --from S --to S [--hz 10 --players h1,a1 --cols x,z,vx,vz,state,ix,iy,btn]
node tools/buglog.js FILE --replay [--tol 0.01]    play the window again in the headless sim and compare with the file
node tools/buglog.js FILE --sheet --from S --to S --out sheet.png [--panels 12]   contact sheet (top-down court)
node tools/buglog.js GUESTFILE --vs HOSTFILE       a guest's rows against the host's replay
```

Uploads land in `/mnt/project-files/uploads/hearth/` without an extension; the tool reads gzipped or plain JSON by content.
Start from the marks and CJ's words, find the player and column that is wrong, then the event just before it went wrong.
The summary's anomalies each carry a "why" when the cause is obvious (dead ball, pivot rules, boundary); the ones without
one are the ones to look at.

### What is in the file (`zballBugLog: 2`)

- `header`: commit (known only on the GitHub Pages build), page, mode, rules, `settings` (all of `P`), `seed`,
  `randomness`, `net`, and per player (`h1`, `a1`, `h2`, `a2`) the build, ratings, bot profile and IQ.
- `schema`: every column with its **unit** and its quantum (`step`). `ticks`: the per-physics-step table (columnar, delta
  coded, so it gzips well): for each player position, velocity, yaw, role, controller, state, in-air, the raw stick,
  sprint, protect, button bits and right stick, **both drawn feet** (`fLx/fLy/fLz` and `fRx/fRy/fRz`: world position of the ankle the renderer draws, `fLc/fRc` planted flag, `fLs/fRs` metres slid since the foot was planted: with the classic gait a planted foot slides 40 to 70 cm per step by design); the ball position, velocity, spin and state (live, caught, dead,
  held, flight, loose); owner, hold, pivot foot and its position; sim time, shot clock, game clock, score, possession, phase.
- `events`: `[tick, t, type, who, data]` for catch, dribble start/end, pass, release and shot (release parameters),
  shot_result, block, steal, foul, violation, turnover, possession, rebound counts, button presses, marks, session log lines.
- `frames`: one per input read, which is one per physics step since M124 (`inputPerStep` 0, and older files: one per rendered frame; `al` and `dr` say which pictures were drawn, so pictures = records with `al` plus half of every `dr`, plus the repeats in `rp` (M132: which picture, how many more times it was drawn unchanged, as in a pause; files from before have no `rp` and the replay reads the number off the clock): the pad as the game read it, the friend's pad, the random draws, the clock and the
  camera. `checkpoints`: a full copy of the game state every 10 s and after anything outside the frames changed it
  (a menu or tuning change, a mouse drag, a script). `summary`: the readable report. `cost`: what recording cost.
- A **guest's** file has no simulation: its rows are the host's rows as they arrived, its frames are the guest's own pad.

### Replay, and its limits

**Replay a file on the code it was recorded with** (`header.commit` in the file): `git worktree add ../w COMMIT`, copy today's `tools/buglog-replay.js` into it, run it there. On newer code the game itself has changed and the
replay parts from the file at once (M69). With it copy today's `tools/winmath.js`, `tools/page.js` and `tools/buglog.js`. `npm run check` records a short 2v2 and replays it each time (`tools/replay-check.js`; `--size 5` for 5v5, `--slow` with slow motion, freezes and single steps, `--cj` with the maths of CJ's browser, `--person` with a scripted person).

`--replay` restores the oldest checkpoint into a fresh copy of the game and re-runs every frame (`controlFrame`,
`stepPhysics`) with the recorded pads and random draws; it passes when every player and the ball stay within 1 cm
(the file keeps 1 mm). **It runs in headless Chromium by default** (`--node` uses the headless sim: five times faster, no feet).
**The maths of the browser that recorded it (M132, `tools/winmath.js`).** JavaScript leaves the last digit of sin, cos, tan, hypot, exp, log and atan2 to the browser, and that digit can decide a game: two
men who meet exactly head-on slide past each other to one side or the other. CJ's Firefox on Windows asks Windows for sin, cos and tan. The file says which browser it was (`userAgent`), and for Firefox the replay puts that
browser's own functions in place, checked against the Windows library and the real Firefox to the last bit. A log from Chrome is only sure to replay in a Chromium of the same version; an Intel or AMD processor without FMA3 (before
about 2013) rounds another way again. `--replay` also compares **the whole state at every checkpoint, to the last digit** ("7 of 12 the same"): a difference there comes long before one in the rows, which are rounded to 1 mm. Checks run in `npm run check:buglog` (1v1, 2v2, online host and guest; planted fault; N and Shift+N).
The feet come from the pose code (`src/anim.js`, `S.feetW`), which runs only where things are drawn, so replay re-runs the frame's drawing (`renderState` in `src/loop.js`, with the recorded blend and pose time) in Chromium; the Node replay has no feet. Limits: a change made outside the frames starts a new checkpoint rather than being replayed; mouse drags are not
replayed (their end starts a checkpoint); the headless sim has no rendering. **When you add a new top-level
variable or object to the game, run `node tools/gen-bugroots.js`** (it lists what a checkpoint copies; `--check` is part
of `npm run check`). The recorder is off in the headless sim, so sims and the regression baseline are untouched.
