# Tuning the bots from simulated games

The bots in `src/bot.js` decide with weighted factors (see [ai-architecture.md](ai-architecture.md)). Their values were
set by hand. `npm run tune` learns them instead: it plays thousands of headless bot-vs-bot games
([headless-sim.md](headless-sim.md)) and keeps the values that win while still playing like real basketball. The results
are **profiles** (play styles) the game loads from `src/botprofiles.js`, and you pick one in the menu.

## Leave it running overnight (Windows)

Once, if you haven't already: install Node.js 22+ and Git, clone the repo and run `npm install` (the first section of
[headless-sim.md](headless-sim.md)). Then, in the ZBall folder:

```powershell
git pull
npm install
npm run tune:overnight
```

Or double-click **`tools\tune-overnight.cmd`**, which does the last line and shows a summary at the end.

- It runs for up to 9 hours, on every core but one, at below-normal priority, so the PC stays usable.
- **To stop:** Ctrl+C, or close the window. **To carry on:** run the same command again. It saves after every game and
  picks up where it stopped (each new start gets 9 more hours).
- Progress is saved in the `tune-runs` folder (not part of the repo). `npm run tune -- --status` shows each profile's
  score, at the start and at its best, any time.
- When it's done, `npm run tune:export` writes the results into `src/botprofiles.js`. To get them into the game, commit
  that file, or send it (or the whole `tune-runs` folder) to a Claude thread.

Each generation is 96 games of 4 minutes. On a 16-thread PC that is roughly 25 to 40 seconds, so a night is about
1000 generations: over 300 per profile, well past where the search settles (it stops a profile at 200 by default).

## What it learns

**The values.** Every number the bot decides with now has a name: the style weights (`BOT_STYLES`: shoot, drive,
three, attack, patience, pass) and the decision values (`BOT_PARAMS` at the top of `src/bot.js`: how much shot clock
urgency is worth, how much a smothered jumper or a long two is marked down, how much a drive under way is worth sticking
with, which shots an attack goes looking for, when to protect the ball, how often to crash the glass, how far to sag
off a drive, and so on). `tools/tune/specs.js` lists the 40 it may change and the range it searches for each. Skill is
not tuned: the shot timing spread and reaction time are the **level** (below).

**The score.** A set of values plays 1v1 games, half court and full court in turn (`--court`), against a pool of opponents: the three hand-tuned bots
(balanced, gunner, slasher) and the profile's own last three bests (so it also has to beat itself). Each opponent is
played from both ends with the same seed, so a home or away bias (fouls, say) cancels out instead of being learned.
The score is its **net rating** (its points per 100 possessions minus its opponent's) less a **realism penalty** for
every number of its own offence outside a band around the real league average:

| | Target | Band | Source |
|---|---|---|---|
| Shots under 3 m | 44% | ±4 | NBA 2024-25 shot dashboard ([shooting-stats.md](shooting-stats.md)) |
| Twos from 3 m to the arc | 14% | ±4 | same |
| Threes, share of shots | 42% | ±4 | same |
| Three-point percentage | 36% | ±3 | same (skipped under 20 threes) |
| Offensive rebound rate | 24.5% | ±4 | Basketball-Reference league averages, 2024-25 |
| Turnovers per possession | 13% | ±6 | same (weighted lightly: turnovers come from the game's handling, not bot choices) |
| Free throw rate (FTA/FGA) | 0.25 | ±0.08 | same (lightly: how many fouls a drive draws is mostly the defence and the foul rules, not the shooter's choices) |
| Forced pick-ups per possession | 0 | +4% | this game's own (src/handling.js): protect the dribble instead of getting crowded into a dead ball |
| Points per possession | 1.145 | ±0.10 | same |

A miss is squared up to one "scale" past the band and grows in a straight line after, so one far-off number can't
drown out the rest. The gunner and slasher profiles change the shot mix targets (over half threes; most shots at the
rim) and keep the rest. All of it is in `tools/tune/specs.js`.

**The search.** CMA-ES (`tools/tune/cmaes.js`, the separable version): each generation it tries 12 sets of values
around its current guess, plays each one's games (all twelve play the same opponents with the same seeds, which
cancels most of the luck), and moves its guess and its spread toward the best half. Every 5 generations its guess plays
48 **validation** games against the hand-tuned bots only, with the same seeds every time, so the validation scores
compare. The best validated set is the profile's result. Export confirms it in 96 more games it has never seen, against
the hand-tuned bots, and records that next to the profile, along with the hand-tuned bot's score in the same games.

## Profiles and levels in the game

`src/botprofiles.js` holds:

- **Profiles** (`BOT_PROFILES`): balanced, gunner, slasher. Each has a version (up by one each export that changes it),
  the values, and how it was learned and how it did (`tuned`). In the game: menu, **Opponent style**. *Hand-tuned* is
  the bot before tuning, and still the default.
- **Levels** (`BOT_LEVELS`): rookie (45 ms timing spread, 0.26 s reactions), pro (the default bot: 30 ms, 0.18 s),
  all-star (20 ms, 0.12 s). Menu, **Opponent level**. Levels change skill only, so any style can be played at any level.

In the sim: `npm run sim -- --rules half --home-profile balanced --away-level rookie` and so on (`--home-profile`,
`--away-profile`, `--home-level`, `--away-level`). In code: `new Bot({ profile: 'gunner', level: 'allstar' })`, and
explicit options (`w`, `k`, `crash`, `crashRate`, `sag`, `timingSd`, `react`) override both.

## Options

`npm run tune -- --help` lists them. The useful ones:

| Option | What it does |
|---|---|
| `--profile P` | `balanced`, `gunner`, `slasher` or `all` (default: takes turns, 5 generations each) |
| `--hours H` | Stop after H hours (`tune:overnight` uses 9) |
| `--generations G` | Stop a profile at G generations (default 200) |
| `--threads T` | Worker threads (default: every core but one) |
| `--court C` | `half`, `full` or `mixed` (default: every other pair of games full court, so it learns transition and range too) |
| `--games N`, `--minutes M`, `--lambda L` | Games per candidate (8), game length (4 min), candidates per generation (12) |
| `--fresh` | Start again, throwing away saved progress for the profile(s) |
| `--status` | Print where each profile is |
| `--export` | Confirm each profile's best and write `src/botprofiles.js` |

Settings that shape a run (games, minutes, candidates, seed) are fixed when it starts; to change them, start it again
with `--fresh`. A change to the game itself (physics, rules, the shot model) can make a run's results stale: after a big
one, start fresh.

## Adding a value or a profile

- **A new decision value:** add it to `BOT_PARAMS` in `src/bot.js` with today's number (so nothing changes), use it as
  `this.k.name`, and add `['k.name', min, max]` to `PARAMS` in `tools/tune/specs.js`. A run started before the change
  doesn't know it: start fresh.
- **A new profile:** add it to `PROFILES` in `tools/tune/specs.js` (a starting style, a label, a description and the
  targets it changes) and run `npm run tune -- --profile name`.
