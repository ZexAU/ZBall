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
  each frame with the pad. A controller returns the same shape the pad fills (`{ x, y, sprint, protect, jump,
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
