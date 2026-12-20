# The headless sim

The game can run with no browser and no drawing, in Node.js, as fast as the CPU allows. Bot training, stat
calibration and testing all build on this (issue #1). This page says how it works and how to run it, on Windows
first because that is where big batches run.

## Run it on Windows

The easy way is the **ZBall launcher** ([launcher.md](launcher.md)): one setup line, then a Run sims button. By hand:

You need two things installed once:

1. **Node.js 22 or newer** (the LTS installer from nodejs.org; keep "Add to PATH" ticked).
2. **Git for Windows** (git-scm.com), to get the code.

Then, in PowerShell or Windows Terminal:

```powershell
git clone https://github.com/ZexAU/ZBall.git
cd ZBall
npm install
npm run sim -- --matches 1000 --seed 1 --out results.json
```

To update later: `git pull` then `npm install` in the same folder.

It uses every CPU core (one worker thread each) and prints progress as it goes, then a table like this:

```
Zone                       Shots  Made    FG%  ±95%  Model chance  Green  Blocked  Avg contest
Close (under 3 m)            121    39  32.2%   8.3         35.8%  46.3%     0.8%         0.54
...
All threes                   231    89  38.5%   6.3         36.4%  43.3%     0.0%         0.50

Three-point percentage 38.5% (target 30-40%: inside). Per match: median 39.4%, middle 80% from 24% to 46.2%.
Speed: 2402 s of game time in 10.2 s, 235x real time (59x per thread).
```

Each match is about 7 s of work on one core for 10 minutes of game time, so 1000 matches on a 16-thread PC take
roughly 7 to 10 minutes. Try `--matches 50` first to see it work.

If PowerShell says scripts are disabled when running `npm`, run `npm.cmd run sim -- ...` instead, or once:
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

### Options

| Option | What it does |
|---|---|
| `--matches N` | How many matches (default 100) |
| `--seed S` | First seed (default 1). Match *i* uses seed S + *i*, so any match can be replayed alone |
| `--minutes M` | Game minutes per match (default 10) |
| `--threads T` | Worker threads (default: one per core). Lower it to keep the PC usable meanwhile |
| `--defender B` | `small`, `average` (default), `big`, `elite` or `off` |
| `--timing-ms MS` | The shooter's hold-time spread around the green's centre, in ms (default 45; in `--rules` games the bots use the `botTiming` setting, 30 ms, unless this is given) |
| `--zones a,b` | Only some zones: `close`, `mid`, `long2`, `corner3`, `three` |
| `--rules R` | `half` or `full`: play games with the rules on instead of the drill (see below). `--minutes` is then the game clock |
| `--teammate` | With `--rules`: the teammate plays too (default 1v1; the defender's possessions are then skipped) |
| `--home H` | With `--rules`: `bot` (default) or `script` (the old scripted scorer) plays for you |
| `--away A` | With `--rules`: `bot` (default in 1v1) plays the defender's team's possessions, `off` skips them |
| `--home-style S`, `--away-style S` | The bots' tendencies: `balanced` (default), `gunner` or `slasher` |
| `--home-profile P`, `--away-profile P` | A tuned style from `src/botprofiles.js` ([bot-tuning.md](bot-tuning.md)): `balanced`, `gunner` or `slasher` |
| `--home-iq Q`, `--away-iq Q` | The bots' basketball IQ ([bot-iq.md](bot-iq.md)): `0`-`100`, a level (`rookie`, `pro`, `allstar`, `superstar`, `hof`) or traits, e.g. `overall=60,selfKnowledge=95` (default 100) |
| `--set key=value` | Any tuning value from the panel, e.g. `--set rateThree=60` (repeat for more) |
| `--out FILE` | Save the summary: `.json` (summary, speed and every match's totals) or `.csv` (one row per zone) |
| `--shots FILE.csv` | Save every shot as a row: zone, distance, contest, meter result, rolled chance, made |
| `--replay SEED` | Play the match with that seed alone and print its whole session log |
| `--label TEXT` | A name for this batch on the stats dashboard |
| `--no-stats`, `--stats-dir DIR` | Every game is saved to `stats/` for the dashboard ([stats.md](stats.md), `npm run stats`); skip that, or save elsewhere |

`npm run sim -- --help` prints the same list.

### The other commands

- `npm run sim:test` checks determinism: the same seed gives the same match bit for bit, a different seed
  differs, and a match in a worker thread equals one on the main thread.
- `npm run tune` learns the bots' tendencies from bot-vs-bot games and writes them as profiles the game loads;
  `npm run tune:overnight` leaves it running for a night, with resume. See [bot-tuning.md](bot-tuning.md).
- `npm run check:node` plays the regression script in the headless sim and compares it with the baseline (no
  browser needed). `npm run check` does the browser and the headless sim; the browser half needs a one-time
  `npx playwright install chromium`.

## What a match is

There are two kinds.

**A game** (`--rules half` or `--rules full`): the rules from `docs/rules.md` are on, so a match has possessions,
made and missed baskets, rebounds, out of bounds, a shot clock and a game clock, and ends at the final horn. In 1v1
both teams are played by the bot in `src/bot.js` (issue #6), the same code that is your opponent in the browser:

- **Every player has their own body** (`src/players.js`, issue #2). The team with the ball runs the ball handler's
  code (dribbling, shooting, finishing) on its player's body, and the other team the defender's (guarding, contests,
  blocks, pokes). Each player keeps their body, ratings and colour all game. A defensive rebound or steal keeps the
  ball live: the player who won it attacks from where they are.
- **Offence:** about ten times a second the bot scores shoot (expected points from the shot model with the contest it
  expects and its chance of hitting the green), drive (a finish at the rim, scaled by how open the lane is), attack (go
  to a better spot, worth about a point early in the clock and less as it runs down) and reset (back out behind the
  arc), and does the best. It shoots by holding the right stick for the green's centre plus a timing error
  (`--timing-ms`), lays it up or dunks (R2) at the rim, and protects the ball (L2) with the defender close. Every
  change of mind is logged under `BOT` with the scores and the factors.
- **Defence:** it slides (left stick) to the guard spot between the handler and the basket, as seen its reaction time
  ago and led by the handler's speed, giving more cushion the faster they drive, and presses Cross to jump at a shot
  started within block range.

`--home script` puts the old scripted scorer (`ScriptedPlayer`) on your side instead, and `--away off` skips the
defender's team's possessions as before. Both teams are identical by default in the sim (`oppBuild: mirror`). The
readout adds a box score for both teams, wins and the average margin. `npm run sim -- --replay SEED --rules half`
prints a game's whole log, rules and bot decisions included.

**The shooting drill** (the default, for calibration): the ball is passed in to the shooter at a random spot in one of five zones (picked evenly), the
defender guards from wherever it was, and a scripted shooter waits 0.3 to 1.2 s and shoots with the right stick,
holding it for the green's centre plus a timing error (`--timing-ms`). Everything after the input is the real
game: the meter grade, the contest, the shot model's roll, the flight, the rim.

So the readout is a first calibration check, not a league box score: shot selection is uniform across zones and
the defender is nearly always close (average contest about 0.5). Once the bots exist, rules games become the
league check from `docs/shooting-stats.md` (team three-point percentage 30 to 40%).

Reading the table: **FG%** is what went in, with its 95% margin. **Model chance** is the average make chance the
shot model rolled against, so FG% and model chance should agree (if they don't, the make map is out of date:
`npm run calibrate`). **Green** is the share of releases in the green.

## How it works

- **The same code.** `sim/context.js` runs the game's own `src/` files, in the order `src/boot.js` lists them, in
  an isolated Node `vm` context: a fresh copy of the whole game, like a new browser tab. The page, the WebGL
  renderer and the tuning panel are a do-nothing stub (`sim/stub.js`); three.js itself runs as-is.
- **Proof it is the same game.** `npm run check` plays the regression script in Chromium and in Node and
  compares both with one baseline: positions to six decimals, the score and the whole session log must match.
- **Determinism.** Each copy's `Math.random` is its own seeded generator, and `performance.now()` reads the
  simulation clock. Physics steps at the fixed rate (`P.hz`, 120 Hz). Same seed, same settings and same
  controllers give the same match. Rapier is deterministic on one machine and build, which is all training and
  replays need; a different CPU or Node version may round differently, so compare results from one machine.
- **Controllers.** Every input goes through `applyControl` in `src/control.js`, the function the browser calls
  before each physics step with the pad. A controller returns the same shape the pad fills (`{ x, y, sprint, protect, jump,
  shoot, pass, lob, bounce, reset, rs }`), so a bot can only do what a person with a pad can. `sim/controllers.js`
  has `ScriptedController` (any function of time), `ScriptedShooter`, `ScriptedPlayer` and `BotController` (the
  game's own bot). A controller that sets `defends` is also asked for its player's input on defence when its team
  doesn't have the ball (`input(sim, 'defence')`, which goes to `def.input`).
- **The Sim object** (`sim/sim.js`): `Sim.create({ seed, settings })`, `setController('you', c)`, `step(n)`,
  `state()`, `logText()`. Controllers are per team: `setController('home' | 'away', c)` (`'you'` is home). The team
  with the ball drives its player on offence. The teammate still runs its built-in logic.
- **The runner** (`sim/match.js`): `runMatch({ seed, minutes, defBuild, timingSd, settings, rules, teammate })`
  returns every shot, the zone totals, the box score (`box`, rules games) and, with `keepLog`, the session log.
- **Parallel** (`sim/pool.js`): one worker thread per core, each playing match after match.

## Adding to it

- A new `src/` file goes in `FILES` in `src/boot.js` as usual; the headless sim reads that list, so there is
  nothing else to do. If it touches the page at load (an element, a canvas), the stub covers it.
- Anything that happens during a physics step must use `simTime`, never `performance.now()`, and the game's
  `Math.random`, never another random source, or matches stop being repeatable. `npm run sim:test` catches most
  slips.
- Don't check for something a later file declares with `typeof x !== 'undefined'` in code that runs while the
  files load. The headless sim runs the same compiled files in many copies of the game in one process, and V8 can
  remember the first copy's answer: issue #89 sent the defender to the wrong basket in every full-court game after
  a worker's first. Have the later file set a hook instead (see `goalRule` in `src/hoop.js`). `npm run sim:test`
  plays a full-court game after others and alone and checks they match.

## The /test/ settings in every run (M46)

`test-settings.json` (repo root) lists what /test/ changes from main's defaults: today `animGait` planted, `ownCapsule` 1,
`touchControls` auto, `holdCount` held, `fiveOn` 1, `keepAfterMake` 1, `botFinishAsk` 1, `ownSpeed` 1 and `foulsOn` false (CJ, 17 Dec,
A19: fouls off while measuring things that do not rely on them; on for a sanity run). The deploy writes the values as the defaults of
the /test/ copy (`node tools/test-settings.js apply`, in `.github/workflows/pages.yml`); the measurement tools (`stall-find`, `pace-check`,
`dunk-check`, `bot-release`, `keep-check`) start every game from the same list through `tools/test-settings.js` (`fromArgs`, `applyJs`)
and print it first. `--build main` runs on main's defaults instead, `--fouls on` (or `off`) sets fouls on top, `--set k=v,...` anything
else. `npm run check` runs `node tools/test-settings.js check`: the deploy runs `apply` and sets no listed key of its own, every value is
plain, and applying the list to a copy of the source reads back the listed defaults (a key the checkout's source lacks is reported, as
the deploy warns). A new /test/ switch is one line in the list.

## Speed (M32, 17 Dec 2026, measure only)

Where a headless game's time goes, for `node sim/cli.js --rules half --matches 4 --seed 1 --minutes 10 --threads 2 --no-stats`
(1v1, bot against bot, on main 5d1495e; this machine has 2 cores). Timed 3 times: 41.5, 40.0, 40.8 s (spread 1.5 s, about 4%),
93 to 94x real time, 46 to 47x per thread, about 0.18 ms of CPU per physics step (M31's 1v1 spike: 0.171 ms, spread 0.025).
With stats recording on (the default) two runs took 42.7 and 42.0 s: about 1.5 s more, near the noise.

Profile: `node --cpu-prof`, both workers' profiles, every sample put in exactly one part (the first rule that matches its stack;
script and profiles in `mediator/evidence/2026-12-17-m32-*`). 89.2 s of CPU in all.

| Part | Share | Needed for the same result? |
|---|---|---|
| Bots: block read for the shot choice (`blockHere`, `src/bot.js` 305, called from `decide` 356 every step) | 13.8% | Yes: it feeds the shoot option's score. One call (0.5%) only fills a log line (`src/bot.js` 530) and is computed with the log off |
| Physics: character controllers (`computeColliderMovement`, `src/player.js` 139, `src/defender.js` 205) | 12.0% | Yes: it is how both bodies move |
| Shot aim from the measured map (`planAim`, `src/shotmodel.js` 247, via `src/passing.js` 115 and `decideFinish`) | 10.2% | Yes: it picks where every shot goes. Most of it is the same work redone each shot |
| Physics: Rapier world step (solver, its timers) (`src/loop.js` 15) | 8.8% | Yes; Rapier's own timers (`performance.now`, about 1.1%) are not |
| Physics: Rapier's post-step bookkeeping (`mapNewSoftBodies`, run by `world.step` in Rapier 0.21) | 8.3% | No: it re-lists all 75 colliders and 6 bodies every step for objects made inside the step; ZBall makes none (its new colliders and bodies are listed when they are made) |
| Bots: other offence decisions | 6.9% | Yes |
| Player movement and stance (`stepPlayer`, apart from the controller) | 5.7% | Yes |
| Bots: defence and loose balls (look-aheads in `src/intercept.js`) | 5.5% | Yes |
| `stepPhysics` itself (small steps the compiler folded into it) | 5.1% | Yes |
| Defender body (`stepDefender`, apart from the controller) | 5.0% | Yes |
| Ball handling, shots and passes (`stepBallControl`, apart from `planAim`; includes the shot path from the capture, `src/shooting.js` 229) | 4.5% | Yes |
| Contact, hoop, ball forces and contacts | 4.0% | Yes |
| Garbage collection | 2.9% | Partly: objects made per step in hot loops (`heightAt`, the block model) |
| Reach (`stepReach`) | 2.9% | Yes |
| Rules and fouls | 2.5% | Yes |
| Control input, sim glue; start-up (contexts, Rapier load) | 1.8% | Yes |
| Poses and animation | 0% | Not run: the sim's step is `applyControl` + `stepPhysics` only (`sim/sim.js` 33); poses are drawn in `renderState` (`src/loop.js`), never called |
| Session log | 0.05% | Off in `sim/cli.js` (`log: false`, line 114) |
| Stats recording | 0.02% (off here) | Only when saving games; about 1.5 s of 41 with it on |

**Ideas that keep every result the same**, ranked by measured gain. Each was tried in a scratch copy (not committed; the patch is
`mediator/evidence/2026-12-17-m32-prototype.patch`), added one at a time; after each, the 4 games' summary and totals and every
shot (793 rows, sorted) were identical to the original, and with all of them two full session logs (`--replay 1`, `--replay 3`,
13 049 and 12 630 lines) were identical line for line. One run per step, so a single step's gain is only trusted above the 1.5 s
spread; the whole stack was timed 3 times: 32.4, 33.9, 33.7 s against 41.5, 40.0, 40.8 s (about 18% less time, 1.22x as fast).

| # | Idea | Profile share it removes | Wall time after it (one run) | Risk |
|---|---|---|---|---|
| 1 | Skip Rapier's post-step re-listing (`world.mapNewSoftBodies = () => {}` after the world is made) | about 8% | 41.2 -> 38.4 s | A later Rapier, or soft bodies or fracture, could make objects inside a step; the regression and sameness runs would show it |
| 2 | `heightAt` in `shotVelocity` with plain numbers, not a new object per 1/240 s step (same arithmetic) | part of 5.9% plus GC | 38.4 -> 35.7 s | None found; same operations in the same order |
| 3 | The block model (`defBlockModel`) with the arm and the closest point worked out in numbers, constants read once | part of 7.5% | 35.7 -> 34.5 s | None found; same arithmetic |
| 4 | `planAim`: keep, per set of maps and make or miss, the cells that fit and each cell's distance to the nearest make (found by rings around the cell, the same `hypot` over the same cells) | about 6 of 10% | 34.5 -> 32.3 s | The cache lives per game (a new context per game); wrong if the map data changed mid-game (it does not) |
| 5 | Rapier's per-step timers read a fixed clock in a worker | about 1.5% | 32.3 -> 33.3 s (inside the noise) | None for results; Rapier's own timing counters read 0 |
| 6 | Skip the block read that only fills the log line when the log is off (`src/bot.js` 530) | 0.5% | not tried | None if `blockHere` stays free of randomness (it is now) |

How to prove sameness when built: `node tools/regression.js` equal to the baseline; for a spread of seeds in 1v1, 2v2 and full
court, `--out` and `--shots` files identical (shots sorted, as the workers finish in any order) and `--replay` session logs identical.

**Ideas that would change results** (need CJ's word; gains are estimates from the shares above, not measured):
- Physics at 60 steps a second instead of 120 (`P.hz`): nearly everything above is per step, so close to half the time; every
  result changes (contacts, jumps, the ball).
- Bots decide every second or fourth step instead of every step (`decide`, 15% after the ideas above, and the defence look-aheads):
  up to about 10%; reactions get slower by up to a 30th of a second.
- The block read with fewer variations (5 now) or a coarser trial flight (`heightAt` at 1/120 s, up to 10 flights per read):
  about 5%; shot choices near a defender change slightly.
- Fewer court colliders (59 boxes of 75) or simpler character-controller settings: unknown, would have to be measured; movement and
  contacts change.

Not a code change: games are independent, so on CJ's PC each thread plays its own; this machine has 2 cores, so the per-thread
rate (46 to 47x real time, about 0.18 ms a step) is the number to scale by threads.

## 5v5, first cut (M33, 17 Dec 2026): built behind `fiveOn`

`P.fiveOn` 1 (off on main, on in /test/) lets 5v5 be played; `P.teamSize` 5 puts it on (src/five.js). Ten seats: the first four are
today's players (H1, A1, H2, A2, made at load in the same order, so 1v1 and 2v2 are bit-identical), the six more (Blue 3 to 5, Red 3
to 5) are made the first time 5v5 goes on, each with their own body, kit (the opponent's build, as H2 and A2), rig and head shade
(src/kit.js). `guardOf` reads a matchup table (`p.guard`: seat n guards the other team's seat n). Full court, rules on.

Who plays what: the ball handler, their guard, one off-ball attacker and their help defender play today's 2v2 code unchanged. The other
six play a **placeholder** role 'spot', moved by one function, `fivePlaceholderStep` (src/five.js), marked for replacement by the open
action set (CJ, 17 Dec 11:52): an attacker holds a spot (the two corners and the top of the key at the end their team attacks), a
defender stays between their man and the basket. They are real bodies: everyone else's character controller runs into them. They
never touch the ball, reach, foul or box out yet (those are the next tasks), so in this cut only the four 2v2 players score.

**M90 (18 Dec, `fiveFree`, on by default, read when a game starts): any of the ten plays the ball.** The four live roles stay (on the ball, guarding it, off
the ball, helping); which seat fills "off the ball" changes: the man a pass is for is bound as the pass starts (`Bot.passOptions` scores all four team-mates,
`fiveBindOff`), then the passer, and after a change of possession the team-mate nearest the ball (`fiveMate`, src/five.js); his guard helps. Everyone else plays 'spot'
(a spot or his man) whatever his seat. Nobody in the air is re-bound by a pass choice; a catch or steal keeps a man's height and speed. Each pass and throw-in
logs `CHOICE <id> ball pass|throwin <x>,<z> <score> top|kept of <action>=<score>,...`. **What room is worth in a pass (M149, `passRoom`):** for the receiver and for the handler, how far each is short of being left alone until he has acted (`passClear`, src/bot.js): the ground each opponent could cover toward him by then (the receiver: flight, catch and decision; the handler, who has the ball already: his decision), to within 1.2 m, against how far off that opponent is. Two men nobody can get to are level, however much floor is round them. With it 0 the old comparison, the gap to his guard against the gap to the handler's. **Whom a pass can reach (M95):** no distance limit. `fivePassRead` (src/five.js) flies the pass as `passTo` would throw it, a
chest pass, then a lob, to where the man will be, and asks whether any of the five defenders gets there first (`icIntercept`); about 16 m is as far as the game's pass goes, and it
aims none at a man under 1.5 m away. A pass is worth what it gains: his room and his shot against the handler's own. The handler writes a CHOICE line each time
he takes up another option or what is on offer changes (`top`, or `kept` when he stays with it though another scores a little more). `node tools/five-check.js draw` counts the drawn figures; `stall-find.js` prints a table per seat. The two paragraphs above describe `fiveFree` 0.

**He looks once more as he lets go (M99, inside `fiveFree`).** As the wind-up ends (0.07 s) a bot reads the pass again with the same `fivePassRead`, through his IQ, for the pass he is throwing and with no wind-up left (`fiveKeepsPass`, src/five.js). Shut: he
keeps the ball and chooses again at once; if he was dribbling, the ball is picked up and dead. The release time does not change. Not for a person's pass or a throw-in. Log: `PASS <name>: keeps the ball, ...`; `tools/stall-find.js` counts them.

**Every attacker without the ball goes where he wants (M98, `fiveOffFree`, on, inside `fiveFree`; src/offball.js).** No list of spots: every 0.4 s (`offEvery`) each man draws 24 places
(`offPoints`: a quarter anywhere on the floor, a quarter in the half his team attacks, a quarter within 5 m of him, a quarter within 9 m of the ball), adds where he is and where he is going, and scores each in expected points: his shot there
(in full only if `fivePassRead` says a pass would reach him there), the room, team-mates too near (where they will be on their own runs when he gets there), the seconds it takes, and how much the handler
needs him (dead dribble, a defender on him, the 5 s; shared among the men he can already pass to). His guard is read as following him. Beside that he can call for it, rest, and with a shot up crash or
get back. The best score wins, read through his IQ (`laneMargin`, `spotNoise`). Log: `CHOICE <id> off move|cut|come|stay|rest|call|crash|back ...`; `cut` and `come` only describe the place chosen. Every weight is an `off...` slider. At a
throw-in the man the thrower looks for still gets open as M89 has him. No screens yet. `stall-find.js` prints where they stand, what they run, how close they get to each other and each dead dribble far from the rim.

**Every body meets the ball (M91, inside `fiveFree`).** The ball bounces off all ten (`fiveBallContact`, src/five.js: each man's own height; a ball squeezed between two men goes
out sideways). A man at a spot takes a ball within 0.55 m of him and under 2.3 m (`fiveTake`, the help defender's grab), a pass or a rebound too, and is bound as the handler through the
same catch, rebound and steal code as 2v2. A loose ball has one chaser a team (`fiveChaser`): whoever of the five meets it soonest by the look-ahead, read every 0.05 s and changed
only for a man 0.1 s sooner; he then decides with `icChase` and his own IQ, against the other five, and logs `CHASE` when he changes his mind. The defence's chaser also goes for a pass he can
cut out. A jump for it, with the hands up, is anybody's, and so is a jump at a shot or a finish (M127, `jumpAll`, docs/reach.md; `node tools/jump-count.js`). **The limit:** on their
feet, hands up for a ball over 2.3 m are only for the man on the ball, his guard and the man off the ball (src/reach.js): the other seven take what comes under 2.3 m standing. `stall-find.js` prints rebounds and loose balls won per seat, the steps with the ball inside a body, and two of one team on one ball.

- **Headless:** `node sim/cli.js --rules full --team-size 5 --matches 10 --seed 1` plays it with every seat a bot, through the game's
  own Watch bots loop (`window.__demo.play`: the frame loop's control and physics), and prints the box score per player.
- **Browser:** Tools > Watch 5v5 (only with `fiveOn`): the same game in the frame loop, ten stick players, the iso camera on the ball
  zoomed to `fiveZoom` (26 m, the full court). Stopping watching goes back to the team size it came from.
- **One program:** `node tools/five-check.js same` plays the first 60 s of game clock of the same seed headless and in the browser page
  and compares the shot lists; `node tools/five-check.js watch` runs the browser's own frame loop to the final horn with screenshots.
- **Not yet:** the bug log records the first four seats only; online, the lobby and the menus have no 5v5.
- **Seen while checking (not caused by 5v5):** full-court Watch bots games can stall: a loose ball nobody goes for (every bot judges
  that an opponent gets there first) or a held dead ball the 5-second count keeps restarting on. Headless, seeds 1 to 10, longest stall
  in game time: 2v2 four games over 150 s (one never ends: the clock stops on the held ball), 5v5 three games over 450 s.

Speed (one thread, this 2-core cloud machine, Watch bots full court, seed 1, 120 s of sim time after a 5 s warm-up, 3 runs):

| Game | ms per physics step | Median | Spread | Game clock per sim second | Games per hour per thread (10-min clock) |
|---|---|---|---|---|---|
| 1v1 | 0.139, 0.168, 0.146 | 0.146 | 0.029 | 0.52 | 179 |
| 2v2 | 0.214, 0.205, 0.226 | 0.214 | 0.021 | 0.78 | 181 |
| 5v5 (this cut) | 0.342, 0.351, 0.352 | 0.351 | 0.011 | 0.88 | 126 |

The game clock per sim second depends on how often each one-seed game stops; a whole batch says more: `--matches 10` (seeds 1 to 10,
10-minute clock) played 7089 s of sim time in 260 s on 2 threads, 69 games an hour per thread, stalls included.

### Stalls (M35, 17 Dec 2026, measure only)

`node tools/stall-find.js [--sizes 1,2,5] [--seeds 1-20] [--out FILE.json]` plays full-court Watch bots games (every seat a bot, 10-minute
clock, the frame loop's control and physics, to the final horn or 2400 s) and lists every stretch of more than 10 s of sim time with no
change of possession, no shot and the ball loose, held or held by the off-ball teammate (a dribble ends it). Sim time, not the game
clock: the clock stops on some dead balls, and sim time is what a watcher waits. Measured on Animation 40721b2, seeds 1 to 20, twice:

| Game | Games | Not over (2400 s cap) | Sim time, s | Stalls | Time stalled, s (share) | Loose: stalls, s | Held: stalls, s | Teammate holds: stalls, s |
|---|---|---|---|---|---|---|---|---|
| 1v1 | 20 | 0 | 19878 | 0 | 0 (0.0%) | 0, 0 | 0, 0 | 0, 0 |
| 2v2 | 20 | 1 | 16484 | 280 | 9922 (60.2%) | 4, 1114 | 276, 8807 | 0, 0 |
| 5v5 | 20 | 0 | 14204 | 258 | 8601 (60.6%) | 6, 2418 | 252, 6183 | 0, 0 |

By kind (share of stalled time): **2v2**: held: after a restart (inbound) 268 stalls, 6663 s (67.2%); held: free throw not taken 1 stalls, 1980 s (20.0%); held: other 7 stalls, 165 s (1.7%); loose: let go, opponent "sooner" 4 stalls, 1114 s (11.2%). **5v5**: held: after a restart (inbound) 243 stalls, 5977 s (69.5%); held: other 9 stalls, 206 s (2.4%); loose: let go, opponent "sooner" 6 stalls, 2418 s (28.1%).

Three kinds, in a sentence each:
- **Held after a restart (the big one, about 95% of stalls).** After a made basket, a made free throw or an out of bounds the inbounder gets the
  ball on the baseline with everyone else back at the other end; his only pass (the teammate, `mate`) is about 19 m away, past
  `passRange` 7 m (`src/bot.js` 385), so he dribbles into his defender, the dribble is forced dead (`src/handling.js` 350), and the bot
  holds it on the pivot, away from the defender (`src/bot.js` 403, 445). Each step past `closeGuardDist` 1.8 m puts the 5-second count
  back to 0 (`src/rules.js` 383; median 17 restarts a stall), so nothing ends it until the shot clock forces a heave (median 25 s). The
  inbound spot after a basket is `src/rules.js` 168. Rule: FIBA Art. 27 (2024) counts 5 s with an opponent in an active guarding position
  no more than 1 m away and says nothing about restarting; the code uses 1.8 m (6 ft, the NCAA/US high-school distance) and restarts at
  every step away. No source for either in `data/reference/`. M36 (count while held, whatever the distance) and M37 (no reset of positions
  after a basket) are the fixes CJ named.
- **Loose ball nobody takes.** A loose ball near the help defender (or, in 2v2, the off-ball attacker): each chasing bot lets it go
  because "an opponent is there sooner" (`src/intercept.js` 124), but that opponent is a body that never chases (`src/intercept.js`
  133 to 145: the foes include the help defender and the teammate, who "hold their spots and only take a ball that comes to them",
  `src/help.js` `helpSpot`, `src/teammate.js`). The ball lies there until the game clock runs out (it runs: the ball is live).
- **A free throw never taken (seen once, 2v2 seed 10: the game never ends).** A layup fouled in the act leaves the bot's shot plan
  (`this.shot`) set; at the line `freeThrow` returns nothing while it is set (`src/bot.js` 538 to 542: it clears only once the ball has
  left the hands), and the clock is stopped for the free throw. Listed, not called a cause (one game).

### 5v5 loose-ball stall (M61, 18 Dec 2026, measure only)

Main f9dc777 (liveAfterMake 0, dunkPhysics 0, fiveOn 1), `node tools/stall-find.js --sizes 5 --seeds 1-10`: one stall, seed 7, twice identical
(51.9 s from sim 572.2 s to the final horn, 8.3% of the game, 50-53). Seed 5 (M51's 540 s stall) no longer stalls, with or without
`liveAfterMake` and `dunkPhysics`. Seed 7 with `liveAfterMake=1` does not stall either.

What keeps seed 7's ball on the floor (a missed three rolls under the basket red attacks, red's ball; the help defender is 2.9 m away):
- **The defender is pinned by a placeholder's body.** The home bot decides to go (look 'def', intercept about 1.3 s) but its character
  controller returns zero movement every step: it touches away5's capsule at toi 0 (gap 0.62 m = radii 0.30 + 0.30 + the controller offset
  0.02), and away5 holds its spot at the top of the key. `src/defender.js` 210, `src/five.js` 58. With away5's collider off for 0.3 s the
  defender reaches the ball in 1.4 s and play goes on.
- **The ball team's bot stands down for the help defender.** "Opponent (off): loose ball, lets it go: an opponent is there 1.05 s sooner":
  the look-ahead's foes are the defender and the help defender (`src/intercept.js` 144, 124), and the help seat never chases a loose ball
  (`src/help.js` 279 to 284, takes it only within `HELP.grab`). `src/bot.js` 249 sends it back up the court.
- A placeholder is **not** the predicted taker: `icBodies` never lists the six spot seats. It matters only as a body in the way.

Proposed fixes (not built): (A) a controller that touches another player's capsule at toi 0 separates or slides along the normal before it
moves (`src/player.js` `makeCC`, `src/defender.js` 210), or placeholders step off a body they stand on (`src/five.js` 58); (B) the look-ahead
counts as foes only bodies that chase (`src/intercept.js` 144), or the help seat chases a loose ball it is first to (`src/help.js`). B is
also the M35 "opponent sooner" kind in 2v2. Full numbers: M61 in `mediator/TASKS.md` (archive once done).

### Frozen games: the taker is pinned (M85, 18 Dec 2026, measure only)

The overnight run on abeb3be (`mediator/overnight/2026-12-17-summary.txt`) froze 1,365 of 11,310 games (151 2v2, 1,214 5v5): 120 s over
one ball nobody takes. The summary files each frozen game under its last log line, and that line is not the cause. "Lets it go: the ball is
dead before it can get there" (`src/intercept.js` 122) is usually right: the ball had gone out or been made, and `src/bot.js` 338 logs a
decision only when it changes. The defender lines ("Hips open", "level with the ball") are chatter while the game waits.

**The cause, in every frozen game looked at (27):** the player who should take the ball (the throw-in fetcher the rules name, `src/rules.js`
254; the after-make taker, `src/rules.js` 205; or the bot that "goes for" a live loose ball) touches a body that never moves (gap 0.60 to
0.69 m, two radii 0.30 plus the controller's offset), his steering points into it, and his character controller returns zero movement every
step (`src/player.js` 159, `src/defender.js` 211). Nobody else goes: only the named player may take a throw-in or an after-make ball
(`src/bot.js` 304), the help seat and teammate never chase (`src/intercept.js` 142 to 145), and the look-ahead counts the pinned body as
"there sooner" (`src/intercept.js` 124). In 5v5 the body is a placeholder seat (`src/five.js` 39 to 58; the seat-5 pair stands touching at
the top of the key) in 16 of 18 cases; in 2v2 it is the help defender, the teammate or a defender guarding him. M61 found the same pin on
one 5v5 seed.

Checked: 2 games for each of the 9 largest last-line labels (85% of the frozen games), positions every second for 6 s from the stall's
start + 15 s: in all 18 the taker moved 0.00 m (10 throw-in fetches, 3 after-make takers, 5 live loose balls). On main 4d7e5f6, 5v5
seed 116 (7 s), 5v5 seed 3 with the default builds (421.1 s) and four games from a 15-minute hunt (8 of 70 froze, 11%) still freeze the same way.

**Fixes proposed (not built):** (A) unstick a mover whose controller gives under 0.02 m for 0.3 s while touching a capsule: step along the
contact's tangent, or slide off a capsule touched at toi 0; (B) bodies that stand (placeholders, a still help defender or teammate) step
off a player pressing into them, or placeholders stop blocking players; (C) when the named taker has not got closer for 2 s, the ball goes
to the next nearest player of his team, and the look-ahead drops a foe who has not moved for 1 s. Full numbers: M85 in `mediator/TASKS.md`.

**Fixed by M92 (18 Dec):** every body takes part in contact (`contactAll`, `docs/contact.md`), with a fail-safe behind it (`takerFailsafe`, `docs/rules.md`). To test a fix on a
real freeze: `node tools/stall-find.js --builds average --sizes 2 --seeds 203-203 --set contactAll=0,takerFailsafe=0 --thaw contactAll=1` plays until a game has been stuck for
40 s, changes only the `--thaw` values in the running game and prints how long until play goes on. A seed that froze yesterday proves nothing today: any
change sends the game down another path.

### Pace (M39, 17 Dec 2026, measure only)

`node tools/pace-check.js [--sizes 2,5] [--seeds 1-5] [--out FILE]` (on Animation: it needs the 5v5 code) plays full-court Watch bots
games on the /test/ settings (`keepAfterMake` 1, `holdCount` 'held', `ownCapsule` 1), 10-minute clock, and reads the game's own records
(`rules.box`, `STATS.poss`, `STATS.shots`) against the NBA 2024-25 numbers in `docs/research/gamemodes/paperleague/real.js`. Seeds 1 to
5, Animation 068dda8, twice identical. **The clock:** the game clock stops whenever the ball is dead, after every made
basket included (`rulesDead`, `src/rules.js`); the NBA's runs on made baskets except in the last two minutes, so the tables give pace
in game-clock minutes and in sim-time minutes. The NBA's pace here is derived from real.js's average possession (14.88 s, report B.1.4)
and ORtg (1.145): 2.02 possessions per team per minute, 4.62 points a minute for both teams (no direct pace figure in real.js).
Zones are basketball-reference's distance buckets; a finish's distance is its take-off spot, so dunks fall in "paint".

#### 2v2 (5 games, 663 possessions, 632 field-goal attempts)

| Measure | Game | NBA 2024-25 | NBA source (real.js) |
|---|---|---|---|
| Points per minute, both teams (game clock) | 23.62 | 4.62 | derived: secs_per_poss and pts_per_poss |
| Possessions per team per game minute | 6.63 | 2.02 | 60 / (2 x secs_per_poss 14.88 s: report B.1.4, inpredictable) |
| Possessions per team per sim minute | 4.58 | (NBA clock runs on makes) | |
| Seconds per possession, median: sim / game clock | 6.2 / 4.2 | 14.88 | secs_per_poss (report B.1.4) |
| Game clock running share of possession time | 69% | no source | |
| Points per possession | 1.781 | 1.145 | pts_per_poss, ORtg 114.5 (BBR) |
| Field-goal attempts per possession | 0.95 | no source | |
| FG% | 90.5% | no source (eFG 0.543) | |
| Free-throw attempts per FGA | 0.051 | 0.243 | ft_rate (BBR) |
| Turnovers per possession | 0.068 | 0.126 | tov_rate, TOV% (BBR) |
| Offensive rebound rate (OREB / (OREB + opp DREB)) | 0.604 | 0.252 | oreb_rate, ORB% (BBR) |

| Zone | Share of FGA | NBA share | FG% | NBA FG% | Attempts |
|---|---|---|---|---|---|
| rim | 1.7% | 22.6% | 45.5% | 69.6% | 11 (under 30) |
| paint | 82.0% | 21.4% | 96.5% | 46.1% | 518 |
| short_mid | 1.3% | 9.1% | 75.0% | 44.3% | 8 (under 30) |
| long_mid | 10.6% | 4.8% | 83.6% | 40.0% | 67 |
| corner3 | 0.6% | 10.7% | 50.0% | 38.8% | 4 (under 30) |
| above3 | 3.8% | 31.4% | 20.8% | 35.0% | 24 (under 30) |

| Closest defender | Share of FGA | NBA share | FG% | NBA FG% (weak source) | Attempts |
|---|---|---|---|---|---|
| very_tight | 0.5% | 6.7% | 66.7% | 39.4% | 3 (under 30) |
| tight | 42.7% | 38.6% | 93.0% | 42.8% | 270 |
| open | 27.1% | 29.9% | 89.5% | 47.1% | 171 |
| wide_open | 29.7% | 24.8% | 89.4% | 51.3% | 188 |

| Shot type | Attempts | FG% | Mean make chance | Mean distance (finishes: take-off), m | Mean closest defender, m |
|---|---|---|---|---|---|
| dunk | 509 | 97.6% | 96.5% | 1.85 | 1.82 |
| jumper | 120 | 63.3% | 71.9% | 7.43 | 2.32 |
| layup | 2 (under 30) | 50.0% | 85.9% | 1.67 | 1.09 |
| set | 1 (under 30) | 0.0% | - | 1.09 | 3.58 |

Seconds of sim time from the start of the possession to the shot, median: 4.2 (632 shots).

| How possessions end | Count | Share |
|---|---|---|
| make | 585 | 88.9% |
| turnover: steal | 30 | 4.6% |
| miss, defensive rebound | 19 | 2.9% |
| turnover: out of bounds | 19 | 2.9% |
| foul | 5 | 0.8% |

Gap in points per minute: 5.12x the NBA = pace 3.29x times points per possession 1.56x; share of the gap (log): pace 73%, efficiency 27%.

#### 5v5 (5 games, 631 possessions, 543 field-goal attempts)

| Measure | Game | NBA 2024-25 | NBA source (real.js) |
|---|---|---|---|
| Points per minute, both teams (game clock) | 20.28 | 4.62 | derived: secs_per_poss and pts_per_poss |
| Possessions per team per game minute | 6.31 | 2.02 | 60 / (2 x secs_per_poss 14.88 s: report B.1.4, inpredictable) |
| Possessions per team per sim minute | 4.40 | (NBA clock runs on makes) | |
| Seconds per possession, median: sim / game clock | 6.3 / 4.3 | 14.88 | secs_per_poss (report B.1.4) |
| Game clock running share of possession time | 70% | no source | |
| Points per possession | 1.607 | 1.145 | pts_per_poss, ORtg 114.5 (BBR) |
| Field-goal attempts per possession | 0.86 | no source | |
| FG% | 85.5% | no source (eFG 0.543) | |
| Free-throw attempts per FGA | 0.125 | 0.243 | ft_rate (BBR) |
| Turnovers per possession | 0.146 | 0.126 | tov_rate, TOV% (BBR) |
| Offensive rebound rate (OREB / (OREB + opp DREB)) | 0.525 | 0.252 | oreb_rate, ORB% (BBR) |

| Zone | Share of FGA | NBA share | FG% | NBA FG% | Attempts |
|---|---|---|---|---|---|
| rim | 2.2% | 22.6% | 25.0% | 69.6% | 12 (under 30) |
| paint | 76.2% | 21.4% | 95.9% | 46.1% | 414 |
| short_mid | 2.2% | 9.1% | 66.7% | 44.3% | 12 (under 30) |
| long_mid | 7.4% | 4.8% | 95.0% | 40.0% | 40 |
| corner3 | 2.6% | 10.7% | 14.3% | 38.8% | 14 (under 30) |
| above3 | 9.2% | 31.4% | 40.0% | 35.0% | 50 |

| Closest defender | Share of FGA | NBA share | FG% | NBA FG% (weak source) | Attempts |
|---|---|---|---|---|---|
| very_tight | 1.5% | 6.7% | 87.5% | 39.4% | 8 (under 30) |
| tight | 41.3% | 38.6% | 85.7% | 42.8% | 224 |
| open | 13.8% | 29.9% | 77.3% | 47.1% | 75 |
| wide_open | 43.3% | 24.8% | 89.8% | 51.3% | 235 |

| Shot type | Attempts | FG% | Mean make chance | Mean distance (finishes: take-off), m | Mean closest defender, m |
|---|---|---|---|---|---|
| dunk | 395 | 97.0% | 96.4% | 1.85 | 2.78 |
| jumper | 136 | 58.1% | 61.0% | 7.94 | 2.36 |
| layup | 8 (under 30) | 75.0% | 57.9% | 1.73 | 2.17 |
| set | 3 (under 30) | 0.0% | 84.8% | 0.48 | 0.88 |

Seconds of sim time from the start of the possession to the shot, median: 4.2 (542 shots).

| How possessions end | Count | Share |
|---|---|---|
| make | 487 | 77.8% |
| turnover: steal | 48 | 7.7% |
| turnover: out of bounds | 44 | 7.0% |
| miss, defensive rebound | 29 | 4.6% |
| foul | 18 | 2.9% |

Gap in points per minute: 4.39x the NBA = pace 3.13x times points per possession 1.40x; share of the gap (log): pace 77%, efficiency 23%.

**Where the gap comes from** (points a minute = game-clock pace x points per possession; split in log shares):

| | 2v2 | 5v5 |
|---|---|---|
| Points a minute, against the NBA | 5.12x | 4.39x |
| The clock stopping on every dead ball (game-clock pace over sim-time pace) | 1.45x (23%) | 1.43x (24%) |
| Possessions faster in real time (sim-time pace over the NBA's) | 2.27x (50%) | 2.18x (53%) |
| Points per possession | 1.56x (27%) | 1.40x (23%) |

**The biggest cause, in a sentence:** nearly every possession is a dunk about 4 s after it starts, and it goes in 97% of the time. 81%
(2v2) and 73% (5v5) of attempts are dunks, made 97.6% and 97.0% (the model's chance 96.5%, with the closest defender 1.8 to 2.8 m away);
the median shot comes 4.2 s of sim time into the possession (the NBA's whole possession averages 14.88 s). The code: the bot's drive is
worth `fin.ep` x (driveBase + driveLane x lane) (`src/bot.js` 365 to 370), and `fin.ep` comes from `finishChance` (`src/shotmodel.js`
142 to 165: `dunkOpen` 0.97, a contest costs a dunk only `dunkContest` 0.8 of a jump shot's); at about 1.9 points the drive beats every
other option from the inbound on, so the bots run the floor and dunk, and the efficiency (1.4 to 1.6 points a possession) and the pace
(possessions 2.2x quicker in real time) come from the same choice. The second cause is the clock stopping on makes (about a quarter of
the gap). The NBA makes 69.6% at 0 to 3 ft (real.js).

## 5v5 (M31, 17 Dec 2026, measure only)

What in the game assumes at most two players a side, what a five-a-side headless game would cost, and the order to build it in.
CJ, 17 Dec: "Today we implement 5v5, work on things as we go". Counted on main 069b429.

**In short.** The game was built for one ball handler and one defender, bound to global names (`pl`, `def`, ...) for whichever two
players are in the matchup (src/players.js). 2v2 added one off-ball attacker and one help defender the same way: one set of names each
(`mate`, `CTX.off`, `CTX.help`). Five a side keeps the single ball handler and defender, but needs the off-ball and help roles as lists
(four each), a roster made from seats instead of four named players, and every place that names a role ('you', 'mate', 'def', 'help')
to name a player instead. Making ten bodies needs no shared change: the spike made six more from outside.

### Every assumption found

| # | Where (file:line) | Kind | What it assumes | What five a side needs |
|---|---|---|---|---|
| 1 | src/players.js:31-76 (`H1`, `A1`, `H2`, `A2`), :78 `const players = [H1, A1, H2, A2]` | roster | exactly four players, made by hand at load, each with its own special case | players made from a seat list (team, seat, body, kit, controller); `players` as long as the game needs |
| 2 | src/player.js:30-31, src/defender.js:34-35, src/teammate.js:48-49 (`playerBody`, `defBody`, `mateBody` and colliders); src/players.js:59-66 `playerBodyAt`, `playerColMake` | bodies | three bodies made at load, a fourth (A2) made lazily | a body per seat from `playerBodyAt` + `playerColMake` (the spike did this for six more without changing code); keep the first four's creation order so 1v1 and 2v2 stay bit-identical |
| 3 | src/players.js:81-84 `guardOf`, `mateOf`, `teamLead`, `twoOn` | matchups | one opponent to guard and one teammate per player | a matchup table (who guards whom, settable for switches), `teammates(p)` as a list, `teamLead` = the team's first seat |
| 4 | src/players.js:89 `CTX = { att, dfn, off }` + `CTX.help`; :176-201 `offBind`, `bindFor`, `bindOne` | roles | one ball handler, one on-ball defender, one off-ball attacker, one help defender | att and dfn stay single (one ball); `off` and `help` become lists (up to 4 each); `bindFor(att)` binds att/dfn and marks the rest off/help |
| 5 | src/players.js:163 `playerOn`; :165-174 `playerShow` (H2 and A2 special-cased) | roster | who is on the floor by identity (H2 with `P.mateOn`, A2 in 2v2) | on the floor by seat filled; one code path for every player |
| 6 | src/teammate.js:31 `let mate`, the off-ball bound names (`mate`, `mateBody`, `mateGroup`, `mateCol`, `mateCC`, `skel.mate`, `ANIM.mate`; `\bmate\.` 364 uses in 22 files) | bound globals | the off-ball player is run through one set of global names (`offBind` points them at `CTX.off`) | teammate.js's step and `offBotStep` (teammate.js:277) take the player (`p.f.mate`) and run once per off-ball player; every reader of `mate` asks about a given player |
| 7 | src/help.js:50-51, :103, :120, :131-133 | bound role | one help defender (`CTX.help`), guarding `CTX.off` | one help step per off-ball attacker's guard (`guardOf`), each with `p.h` (already per player) |
| 8 | src/handling.js:30, :64; src/rules.js:234 `rulesHolder`; src/pdefense.js:19, :110; src/defender.js:48; src/fouls.js:63, :76, :80 | ball state | `ctl.state === 'mate'`: "the teammate has it", meaning `mate` | the state names who holds it (a player id); readers ask that player |
| 9 | src/passing.js:27-29, :87 (`passTarget(dir) === 'mate'`) | passing | one pass target | pick the receiver among the teammates (direction, lead, openness); the catch binds that player (`teamCatch`, players.js:388, already does it for `CTX.off`) |
| 10 | src/teammate.js:113-116, src/players.js:388 `teamCatch` | possession | the catcher is `CTX.off` | the catcher is whoever caught it |
| 11 | src/contact.js:32-39 `contactBodies` | contact | bodies 'you', 'def', 'mate' (not the help defender, not A2's own) | every body on the floor by player id; the pair loop is already n² (45 pairs for ten) |
| 12 | src/reach.js:33-34, :73-83, :104 (`['you', 'mate', 'def']`) | reach | three reachers (help reaches in help.js) | every player reaches, by id |
| 13 | src/intercept.js:141-142 | loose ball | actors you, mate, def, help | every player an actor |
| 14 | src/fouls.js:38, :184, :187 | fouls | bodies you, def, mate; a free-throw setup places `mate` | every body; free-throw line-up for nine others |
| 15 | src/rules.js:19 `teamCanPlay` (A1, `P.mateOn`, `twoOn`) | rules | red can play when A1 has a controller and 1v1 or 2v2 | a team can play when every filled seat has a controller |
| 16 | src/rules.js:34-42 (kits of H1, A1, H2, A2), :48 `SLOT_PLAYER` b1, b2, r1, r2 | rules / seats | four seats, kits copied from A1 to H2 and A2 | kits per seat (ten); seat ids beyond four |
| 17 | src/rules.js:77, :209 (`bindFor(teamLead(team))`), :224-227 (help defender placed between the teammate and the basket) | rules restarts | a restart goes to the team's first player; one help defender placed | restart to the inbounder / first seat; place every defender on their man |
| 18 | src/rules.js:244, :252, :259, :363-364, :395 (`who` = 'you', 'mate', 'def', 'help') | rules credit | rebounds, steals, turnovers by role name | by player |
| 19 | src/stats.js:79 `statsCredit` (role to player), :145 (`H1`, `A1` for the team record) | stats | four roles map to four players; team meta from the first player | credit by player id (stats.js:118 already lists every player of a team); team meta from the team |
| 20 | src/buglog.js:28 `BUG_IDS = ['h1','a1','h2','a2']`, :109 (row has `mate.x`, `mate.z`), :163-164, :189, :344 (`teamSize` 1 or 2) | bug log | four player columns, one off-ball state | ten columns (ids from `players`); a format bump, `tools/buglog.js` reads both |
| 21 | src/net.js:390 `NET_OBJS` (one `mate`), :418-419 (`s.c` four roles, one help state `s.hl`), :80, :112-113, :156-187 (friend seated by H2 / A1) | online snapshot | four roles, one off-ball and one help state | every player's role and state in the snapshot (by id); seats by id (`netSeat` already is); size grows about 2.5x |
| 22 | src/anim.js:95-101, :130, :591; src/skeleton.js:306; src/loop.js:84 | drawing | one off-ball and one help player drawn from the bound names | draw each player from their own state (`roleMotion` in players.js:126 already does it per player) |
| 23 | src/players.js:314-322 `camFocus` | camera | off the ball or helping in 2v2, the midpoint with the ball | unchanged in kind (per local player); full-court framing for ten later |
| 24 | src/bot.js:279-280, :382-389, :478; src/teammate.js:66, :260-262 | bots | the ball handler's bot reads one teammate (`mate`) and one help defender | read every teammate and every defender (lists) |
| 25 | src/tuning.js:375 `teamSize: 1` (1 or 2); `P.mateOn`, `P.mateWeight`, `P.mateStrength`, `P.mateSecurity` (68 uses in 20 files) | settings | team size 1 or 2; the teammate's body in P | `teamSize` 5 behind its own switch; off-ball players' builds from their kits, not P |
| 26 | src/menurules.js:8-9, :19, :34, :49-50 (`SLOT_IDS` b1, b2, r1, r2; `teamSize` 1v1 / 2v2); src/menu.js:216-267, :318; src/menuplay.js:55 | menus | four seats, 1v1 or 2v2 | ten seats; the approved menu spec has four, so CJ first |
| 27 | sim/sim.js:22-33 (`API_SRC`: one `mate`), :64-71 `step` (one controller per team drives the bound attacker / defender), :78-92 `state()` (you, mate, def) | sim | one controller per team; the teammate and help defender run their own built-in logic | a controller per player (or per team handing out inputs), `state()` lists every player |
| 28 | sim/match.js:11, :23 (`teammate` true/false), :53-57 | sim | 1v1 or 1v1 + passing teammate | `teamSize` option |
| 29 | tools/regression.js:365-385, tools/net-test.js, tools/menu-test.js, tools/snapshot-check.js, tools/body-per-possession.js, tools/buglog-*.js (65 uses of H1..A2, 33 of teamSize) | tools | 1v1 and 2v2 | unchanged for 1v1 / 2v2 (they are the "nothing else changed" proof); 5v5 lines added later |

### Counts

Re-run from the repo root (main 069b429; `X` leaves out the generated files):
```
X='src/bugroots.js|src/shotref.js|src/swishdata.js|src/limits.js'
for pat in '\b(H1|H2|A1|A2)\b' '\b(teamSize|twoOn\(\))' 'CTX\.(off|help)\b' '\bmate\.[a-zA-Z]' "'mate'" '\b(guardOf|mateOf|teamLead)\(' \
  '\b(mateBody|mateGroup|mateCol|mateCC|mateRing|mateHand)\b' "\bwho === '(you|def|help)'" '\bP\.mate[A-Z][a-zA-Z]*\b'; do
  echo "$pat: src+sim $(grep -rnoE "$pat" src sim --include=*.js | grep -vE "$X" | wc -l) in $(grep -rlE "$pat" src sim --include=*.js | grep -vE "$X" | wc -l) files, tools $(grep -rnoE "$pat" tools --include=*.js | wc -l)"; done
```
| Pattern (what it finds) | src + sim | files | tools |
|---|---|---|---|
| `H1`, `H2`, `A1`, `A2` (the four players by name) | 139 | 7 | 65 |
| `teamSize`, `twoOn()` (1v1 or 2v2) | 69 | 17 | 33 |
| `CTX.off`, `CTX.help` (the one off-ball and one help player) | 82 | 14 | 4 |
| `mate.` (the one off-ball player's state, bound or `p.f.mate`) | 364 | 22 | 20 |
| `'mate'` (the role or ball-state name) | 85 | 23 | 7 |
| `guardOf(`, `mateOf(`, `teamLead(` | 13 | 3 | 0 |
| `mateBody`, `mateGroup`, `mateCol`, `mateCC`, `mateRing`, `mateHand` (bound off-ball body and meshes) | 89 | 8 | 0 |
| `who === 'you' / 'def' / 'help'` (roles named, not players) | 42 | 8 | 0 |
| `P.mate...` (the teammate's build and switches in P) | 68 | 20 | 2 |

### What it costs (spike)

Spike (not committed; `/tmp` script on main 069b429, `sim/context.js` as is): a headless rules game, full court, 10-minute clock,
watch-bots mode (every player a bot, `__demo.play` = `controlFrame` + `stepPhysics` + `readCur` each step), seed 1; 5 s warm-up, then
14 400 steps (120 s of sim time) timed with `process.hrtime`. "5v5" = the 2v2 game plus six more bodies made from outside with the
game's own `makePlayer`, `playerBodyAt` and `playerColMake` (no shared code changed) and moved every step through their own character
controller towards a spot near the ball: ten bodies in one world, but the six extra run no bot, no rules role, no reach, no contact,
no animation. Three runs of each, same seed, one thread (this machine: 2 cores).

| Game | ms per physics step, 3 runs | Median | Spread | Game clock per sim second | Games per hour per thread (10-min clock) | Sim speed, x real time |
|---|---|---|---|---|---|---|
| 1v1 | 0.152, 0.177, 0.171 | 0.171 | 0.025 | 0.53 | 156 | 49 |
| 2v2 | 0.205, 0.230, 0.232 | 0.230 | 0.027 | 0.63 | 137 | 36 |
| 2v2 + 6 bodies ("5v5", bodies only) | 0.290, 0.289, 0.279 | 0.289 | 0.011 | 0.52 | 90 | 29 |

Games per hour = 3600 / (600 s of clock / clock per sim second x 120 steps x ms per step). Differences bigger than the spread: 2v2
costs 0.059 ms a step more than 1v1 (two more players with bots, roles, reach, contact, animation state); the six bare bodies cost
0.059 ms more than 2v2. Not measured, an estimate only: five a side with every player doing what the 2v2 players do now, at 2v2's
0.03 ms a player: about 0.17 + 8 x 0.03 = 0.41 ms a step, about 65 games per hour per thread at a 10-minute clock (the clock ratio
taken as 2v2's). The game clock per sim second differs between the games (0.52 to 0.63) with what happened in each one-seed game (stoppages); it is not a cost.

### The order to build it

**CJ's direction (17 Dec 11:52, `docs/DECISIONS.md`):** rather than coding in specific off-ball movements, open the rules up so the
off-ball players can do anything, then run the sim and explore what they learn to do and the outcomes. For the order below this
means (the Agent's reading, for the Mediator to settle): the off-ball players get the same free set of actions as any player (move
anywhere, call for the ball, screen, cut, box out, help) within the game's rules and bodies, not a scripted spacing rule; task 1's
"simple spacing rule" is only a starting policy so a game can finish, and tasks 2 and 3 give them open choices to be explored and
measured in sim batches (what they end up doing, and what it does to the score). Also since this section was written (CJ, 17 Dec
11:46): the menu spec is not a gate while 5v5 is developed, and every step should be watchable at /test/, not headless only.


Proposed order (each its own switch, `teamSize` 5 off by default; with it off, `node tools/regression.js` equals the baseline):

| # | Task | Size | Ends in | Must not change |
|---|---|---|---|---|
| 1 | **Headless 5v5, first cut.** Players from a seat list (ten seats, H1..A2 kept as the first four, made in today's order); bodies for the six more from `playerBodyAt`; a matchup table for `guardOf`; `teamSize` 5 puts them on. The ball handler, their guard, one off-ball attacker and their help defender play today's 2v2 code; the other three a side are placed by a simple spacing rule (attackers at five spots, defenders between their man and the basket) as real bodies the others bump into. `sim/match.js` gets a `teamSize` option | 2 h | a headless 5v5 bot game, full court, finishes, with its box score; timed | 1v1, 2v2, the regression, the menus |
| 2 | **Every off-ball attacker is a full off-ball player.** teammate.js runs per player (`p.f.mate`, not the bound `mate`), each with `offBotStep`; the ball state names who holds it; passes choose a receiver among the teammates; a catch binds whoever caught it | 2 h | 5v5 games with passes to any teammate; pass and catch counts per player | 1v1, 2v2 (`mate` stays bound for them) |
| 3 | **Every defender off the ball helps.** help.js per off-ball attacker's guard (`p.h` is per player already); bots read every teammate and defender (bot.js:279, :382, :478) | 1.5 h | 5v5 games with man-to-man and help; steals and blocks by any defender | 1v1, 2v2 |
| 4 | **Bodies meet everyone.** contact, reach, intercept and fouls over every body by player id (contact.js:32, reach.js:104, intercept.js:141, fouls.js:38) | 2 h | box-outs, rebounds and fouls by any of the ten | 1v1, 2v2 |
| 5 | **Rules and records for ten.** Restarts and inbounds by seat, credit by player id (rules.js, stats.js:79), bug log columns from `players` (format bump), `tools/buglog.js` reads both | 1.5 h | a 5v5 bug log that replays | 1v1, 2v2 records and old bug logs |
| 6 | **The sim and the overnight runner at 5v5.** `sim/sim.js` state of every player, a controller per player, the overnight runner's 5v5 option; then M32's speed work on the measured profile | 1.5 h | 5v5 batches with the stats dashboard | 1v1 / 2v2 batches |
| 7 | **Drawing ten in the browser.** anim, skeleton and meshes per player (anim.js:95, :591; skeleton.js:306; loop.js:84), camera framing; Watch bots at 5v5 behind the switch | 2 h | CJ watches a 5v5 bot game at /test/ | 1v1, 2v2 drawing |
| 8 | **Menus and seats** (approved menu spec has four seats: CJ first) | after CJ | ten seats, human, bot or empty | the approved spec until CJ changes it |
| 9 | **Online with ten** (snapshot per player, lobby seats) | later | | today's online 1v1 / 2v2 |

