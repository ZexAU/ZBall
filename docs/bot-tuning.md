# Tuning the bots from simulated games

The bots in `src/bot.js` decide with weighted factors (see [ai-architecture.md](ai-architecture.md)). Their values were
set by hand. `npm run tune` learns them instead: it plays thousands of headless bot-vs-bot games
([headless-sim.md](headless-sim.md)) and keeps the values that win while still playing like real basketball. The results
are **profiles** (play styles) the game loads from `src/botprofiles.js`, and you pick one in the menu.

## Leave it running overnight (Windows)

The easy way: the **ZBall launcher** ([launcher.md](launcher.md)), Tune the bots overnight, Start. It updates ZBall
first, shows progress, and keeps the PC awake. By hand:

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

## Watch it learn

`npm run stats` opens the dashboard; its Bots tab shows each style's search (scores by generation), how every decision
value has moved from where it started, and how the tuned bot plays generation by generation: shot mix, choices per
possession, points per possession for and against, turnovers and forced pick-ups. It reads `tune-runs/` and the
validation games the tuner saves in `stats/`, so it works while the tuner is still running. See [stats.md](stats.md).

## What it learns

**The values.** Every number the bot decides with now has a name: the style weights (`BOT_STYLES`: shoot, drive,
three, attack, patience, pass) and the decision values (`BOT_PARAMS` at the top of `src/bot.js`: how much shot clock
urgency is worth, how much a smothered jumper or a long two is marked down, how much a drive under way is worth sticking
with, which shots an attack goes looking for, when to protect the ball, how often to crash the glass, how far to sag
off a drive, and so on). `tools/tune/specs.js` lists the 40 it may change and the range it searches for each. Skill is
not tuned (the shot timing spread, reaction time), and neither is basketball IQ ([bot-iq.md](bot-iq.md), the menu's
difficulty): the tuner's bots play at full IQ, and a tuned style can then be played at any difficulty.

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
the hand-tuned bots, and records that next to the profile, along with the hand-tuned bot's score in the same games. A
profile that doesn't beat the hand-tuned bot there is not exported.

## Profiles in the game

`src/botprofiles.js` holds the profiles (`BOT_PROFILES`): balanced, gunner, slasher. Each has a version (up by one each
export that changes it), the values, and how it was learned and how it did (`tuned`). In the game: menu, Builds (Play step 2, or the pause menu),
**Bot style**. *Hand-tuned* is the bot before tuning, and still the default. The style is what the bot likes to do;
**Difficulty** (its IQ) is how well it reads the game, so the two combine freely.

In the sim: `npm run sim -- --rules half --home-profile balanced --away-profile slasher` (`--home-profile`,
`--away-profile`, with `--home-iq` / `--away-iq` as before). In code: `new Bot({ profile: 'gunner', iq: 'pro' })`, and
explicit options (`w`, `k`, `crash`, `crashRate`, `sag`, `timingSd`, `react`) override the profile.

## Options

`npm run tune -- --help` lists them. The useful ones:

| Option | What it does |
|---|---|
| `--profile P` | `balanced`, `gunner`, `slasher` or `all` (default: takes turns, 5 generations each) |
| `--hours H` | Stop after H hours (`tune:overnight` uses 9) |
| `--stats S` | Games saved for the stats dashboard ([stats.md](stats.md)): `validation` (default), `all` or `off` |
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

## The first run (cloud, 14 Dec 2026)

A proof batch: 16 generations per profile (4,600 games, about 2 hours on 4 cores), on main from that morning. In the
validation games against the hand-tuned bots (net rating, points per 100 possessions):

| Profile | Hand-tuned start | Tuned | Shot mix (rim / mid / three) |
|---|---|---|---|
| Balanced | +6.5 | +27.3 | 39 / 20 / 41% |
| Gunner | -12.1 | +36.3 | 34 / 21 / 46% |
| Slasher | +16.0 | +41.5 | 60 / 19 / 21% |

Main then gained dead-ball dribble rules, box-outs and new foul calls, so export confirmed them on the newer game:
gunner +22.4 (hand-tuned gunner -32.1) and slasher +11.8 with a far more realistic game than the hand-tuned slasher (free
throw rate 0.27 against 1.08), so both were exported. Balanced still won (+10.1 against +2.1) but gave up forced pick-ups
on 28% of its possessions, a rule it had never seen, so it scored below the hand-tuned bot and was not exported. A fresh
overnight run on current main fixes that: `npm run tune -- --fresh` once, then `npm run tune:overnight`.

## Bot steals (issue #245, 14 Dec 2026)

Bot-vs-bot games used to have no steals: a guard standing `defGuard` (1.3 m) from the handler never gets the dribble inside
the defender's poke reach (`defPokeReach`, 0.8 m), and the handler turns into the protect stance (poke time x2.5) as it closes.
A bot defender now **reaches** (`reachIn` in `src/bot.js`): when the dribble is out on its side (not shielded by the handler's
body, `pokeGuard`), within `botStealRange`, the handler is slower than `botStealMaxSpeed` and the defender is between handler
and rim, it goes for the ball for `botStealTime`, and the poke lands `botStealStrike` (0.12 s, like the player's `stealHandTime`)
after the ball is in reach instead of `defPokeTime`. A try that gets nothing slows it for `botStealRecover`; `botStealCooldown`
spaces tries. `botSteal` 0 gives the old guard-only bot. No dice: the handler's protect turn (about 0.15 s) races the swipe.
Measured (1v1, half court, 16 games of 3 min, seed 100): steals per 100 possessions 0 before, about 6 at strike 0.12
(0.10: 12, 0.14: 2, so the strike time is the lever; real basketball is about 7.5 a team including passing lanes).
Since M155 (`pokeHand`) the swipe is his hand: it goes when it can get to the ball, he bends for it, and `botStealStrike` and `defPokeTime` are only asked with the switch off.
Not done: passing-lane steals (needs defenders that read passes; 2v2) and an IQ trait for gambling.
## The second run (cloud, 14 Dec 2026, evening)

Fresh run on main after block-aware shot selection (#195), the half-court clear fix and the gather: 10 generations per
profile (about 2,900 games on 4 cores, roughly 2 hours; the run was resumed once after the cloud machine restarted).
Export confirmed each profile in 96 fresh games against the hand-tuned bots (net rating, points per 100 possessions):

| Profile | Hand-tuned | Tuned | Shot mix (rim / mid / three) |
|---|---|---|---|
| Balanced (not shipped, see below) | +8.1 | +10.8 | 41 / 17 / 42% |
| Gunner | -23.1 | +24.7 | 29 / 14 / 57% |
| Slasher | +16.5 | +26.6 | 58 / 11 / 31% |

What the tuner could not fix: forced pick-ups stay at 30 to 40% of possessions and three-point percentage at 13 to 19%
for every profile, hand-tuned included. These are game and handling effects, not bot values, and they are most of every
profile's remaining realism penalty. In a mirror match (the profile against itself, half court) the new balanced
profile takes 44% of its shots at the rim and 45% of those are blocked (0.93 points per possession against the
hand-tuned 1.03), but only against itself: balanced against gunner, slasher or the hand-tuned bot blocks about 4 to 6% of shots. No bug in shared state (checked); cause not found, so balanced was left out of `botprofiles.js` and the hand-tuned balanced stays.
