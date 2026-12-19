# Game stats and the dashboard

Every game is recorded, wherever it is played, in one shape, and one dashboard charts them all (issue #126).

## Open it

- **On a PC with the code:** `npm run stats`. It opens `http://localhost:8790` in your browser with every game the
  sim, the bot tuner and the IQ study have saved on that computer. Leave it running; press Reload on the Data tab
  after a new run. (The Windows launcher's Stats dashboard button runs the same command.)
- **In the game:** game menu (Options or O), Stats. It shows the games this browser finished: yours, Watch bots
  games and online games. Circle or Esc closes it, L1 / R1 (Q / E) switch tabs. The game is paused meanwhile.
- **Without the code:** `stats.html` next to the game (on GitHub Pages: `/stats.html`) shows the same browser games.

## What is recorded, and when

| Played by | Saved to | Notes |
|---|---|---|
| `npm run sim` (games and the shooting drill) | `stats/`, one `.jsonl` file per run | `--label TEXT` names the run, `--no-stats` skips saving |
| `npm run tune`, `tune:overnight`, `tune:export` | `stats/` | By default the validation, baseline and confirm games (fixed seeds, so generations compare). `--stats all` adds every search game (big overnight), `--stats off` none. The search's own scores and decision values come from `tune-runs/` |
| `npm run iq-study` | `stats/` | Each game tagged with its row (build and IQ) |
| The browser (a finished game with the rules on, Watch bots, online) | the browser's localStorage, last 300 games | Stats, Data, Export saves a `.json` file: drop it in `stats/` (or import it on the dashboard) to see it with the rest |

`stats/` is ignored by git. Delete a file to forget a run. `ZBALL_STATS_DIR` or `--stats-dir` moves the folder.

## The tabs

- **Overview:** headline numbers, how points, margins and possessions are spread, FG% by zone, the latest games.
- **Shots:** the shot chart (every shot, or hexagons coloured by FG% against the zone average or against the shot
  model's chance), FG% by zone, by release timing, by contest and by kind, whether the shot model's chances match
  what went in, and when in the shot clock shots go up.
- **Compare:** any measure grouped by build, IQ, opponent IQ (difficulty), bot style, source, court and more, and a
  two-way grid (your build against the opponent's difficulty, say).
- **Bots:** what the bots do. For every bot in the filtered games: how often it shoots, drives, passes and resets per
  possession, what shot it hunts, forced pick-ups. For the tuner: where each style's search is, its scores by
  generation, how every decision value moved from its start, and how the tuned bot plays generation by generation
  (shot mix, choices, efficiency, ball security).
- **Trends:** any measure over the filtered games in the order they were played.
- **Games:** every game; click one for its box score, shot chart, score flow and possessions.
- **Data:** export (games as JSON, shots as CSV), import.

The filters in the top row (source, run, court, team, build, IQ, opponent IQ, bot style, when) apply to every tab.
Charts count **team-games**: a game has two teams, each a row. Hover anything for its numbers.

## Live stats while a game runs

`src/live.js` (game menu: Live stats). On by default while you watch bots; set it to Always to scout the bot in your
own games, or Off. It hides the debug read-out and the controls box while it shows.

- **Box score:** each team, and each player in 2v2, as the game goes (the same numbers the record keeps).
- **Shot quality:** every shot as it goes up with its make chance, contest and timing grade, then the result; and each
  team's expected points (make chance times the shot's worth, summed) against what those shots scored. A dunk shows no chance and is
  in neither sum while the physics decides it (`dunkPhysics`, M116): nobody knows its chance.
- **On the ball:** what the bot with the ball intends ("Hunting a three", "Driving, lane open") and the value of every
  option it is weighing, in the panel and as a small bubble over its head. The defender's bot gets a short tag.
- **Graphs:** the score, a simple win chance (the lead against how much the score can still swing in the time left,
  even teams assumed), and how long each bot took to act on a better option over the last minute.

Like `src/fx.js` it only reads the game once per drawn frame: no `Math.random`, no `log`, nothing written back. The
bot keeps two things for it that nothing else reads: the options of its last decision (`bot.opts`) and its last
changes of mind (`bot.trail`).

## The record

`src/stats.js` builds it (the schema is in the comment at its top; `STATS_VERSION` 1). It only watches: it reads the
game when a shot leaves the hand, when a shot ends, when a possession starts and at the final horn, never draws a
random number and never logs, so recording changes nothing about a game (`npm run check` passes unchanged).

- per game: source, run, seed, court, length, final score;
- per team: who played (pad, bot, online friend), build and ratings, defensive build, IQ and its level, bot style
  and profile, the bot's choices (shoot, drive, attack, pass, reset, and which shot its plans hunted), and the rules'
  box score (points, possessions, FG, 3P, FT, rebounds, steals, turnovers by kind, fouls, forced pick-ups);
- per shot: who, the spot on the floor (metres from the basket), kind (jump shot, set shot, layup, dunk, free
  throw), zone, contest, defender distance, timing grade and meter position, the model's make chance, the result, and
  the shot and game clocks; whose contest it took and who blocked it (`contestBy`, `blockBy`, player ids, M126; older files lack them);
- per possession: who got the ball, when, after what, and the score then.

**Counting field goals from the record (M42).** A shot row is a field-goal attempt exactly when the box score counted one: column `fga`
true. `fga` is false for a free throw, a shot released in a dead ball, and a shooting foul on a miss (also flagged `fouled`: the box
takes the attempt back). A make counts when `made` is true and `noBasket` is not (half court, the ball was not cleared). A shot still in
the air when a restart takes the ball away (a loose-ball foul before it lands, `rulesPlaceYou` in `src/rules.js`) is ended in the record
with `how` "dropped at a restart: ..." and `made` false, a missed attempt, as the box counts it. Readers: the dashboard (`prep` in
`src/statsdash.js`) keeps free throws and rows with `fga` true and counts a `noBasket` make as a miss; `tools/stats/fga-match.js` prints
the flag counts beside the box; the research room's `measure.js` should keep `fga` true rows (and treat `noBasket` as a miss) instead of
its `how === 'fouled'` filter. Files saved before M42 have no `fga`, `fouled` or `noBasket` columns: every field-goal row is read as an
attempt, as before (their fouled misses cannot be told apart). `npm run check` runs `tools/stats/record-check.js` (also
`npm run check:record`): four seeded games (1v1 half court, 2v2 full court), every team's and player's FGA, FGM, 3PA and 3PM from the
record by these rules must equal the box; `--file STATS.jsonl` checks saved games.

- per player (two a team in 2v2): who drives them, their bot's style and choices, and their own box score (points
  and shooting from their shots; rebounds, steals, blocks, dribbles poked loose (`blk`, `poke`, M126), turnovers and fouls counted on the player in that role when it
  happened). Compare has a Players table, and a game's box score lists each player under their team.

## Adding to it

- A new number per game: add it where the game knows it (the box score in `src/rules.js`, or a field in
  `statsTeam` / `statsShotStart` in `src/stats.js`), then a line in `MEASURES` in `src/statsdash.js` makes it
  available in every chart. A new way to split: a line in `GROUPS`.
- A new tool that plays games: `openRun()` from `tools/stats/store.js`, pass `run: run.id` to `runMatch`, and
  `run.add(result.record)`.
- Keep `src/stats.js` read-only towards the game: no `Math.random`, no `log`.
