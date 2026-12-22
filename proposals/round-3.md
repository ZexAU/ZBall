# Proposal: round 3 of the swarm

From the director, 22 Dec 2026, for the Mediator to sign off. **Nothing here has been started, and `BRIEF.md` is unchanged.** CJ asked for the next research to be proposed and signed off by the Mediator first.

## In short

1. Nothing has landed in this repo since round 2 ended (last push 21 Dec, 05:51 UTC, 16:21 Adelaide). If work has been done in the real game since, this repo doesn't have it: see "What I need from the Mediator".
2. **The biggest fault left in 5v5 is the empty rim, not the jump shot.** On `all`, 58% of 5v5 shots are dunks (NBA about 6%), and two thirds of the dunks have nobody within 6 ft. Giving the ball handler a real body (R3) cuts dunks to 31%.
3. **The likely cause is that bots still plan with the old body.** They move at about 7 m/s² but work out who gets where first at 30. This is a guess from the code, and job 2 tests it.
4. I propose one merge, then five research jobs. Each traces its cause before it changes anything.
5. Four games a setting is too few. Two such runs can differ by about 21 points per 100 trips by luck alone, so I propose 16 games a setting on new seeds.

## Where the round 2 follow-ups stand

| Follow-up | Now |
|---|---|
| `r1-shot-arm` and `r3-ball-body` are unmerged and unchecked | **Open.** I merged both onto `all` in a scratch copy: no conflicts, and `shot-live.js` and `traj-check.js --gait classic` pass with both on. Neither has had a fresh checker. |
| The hand contest pushes 5v5 and 2v2 opposite ways | **Mostly answered** from round 2's own games, below. What remains is why, in jobs 3 and 5. |
| How hard shooting should be | **CJ's call**, one slider (`shotPhysTimeSpeed`). It holds nothing up. Job 1 gives him three settings to try. |
| The bots' own shot judgement (`shotPhysBotGuess`) is off | **Open**, job 5. |
| The heavier jump (`shotHopBody`) is off | **Open, but parked.** The drawn shot must be refitted to a lower hop, which is animation work. |
| `--set` for `measure.sh` is only on `r2-measure` | **Open**, a small part of job 1. |
| Four games a row is noise | **Confirmed and sized**, below. |
| 2v2 dunks got worse with `shotNoWait` (25% made, P6's checker) | **Not seen on `all`**: 49 of 65 went in on the same seeds. On R3 it is 9 of 23, too few to read. Job 1 recounts it. |

## What round 2's games show that its tables did not

I replayed `all` and `r3-ball-body` on seeds 11 to 14 with the same script. The tables came out identical to round 2's, and I then read the shot records. These are counts; I watched nothing.

| 5v5, seeds 11 to 14 | `all` | `r3-ball-body` |
|---|---:|---:|
| Shots | 227 | 177 |
| Dunks: share of shots, made | 132 (58%), 90% | 54 (31%), 87% |
| Dunks with nobody within 6 ft | 89, all made | 29, all made |
| Jump shots made | 80, 71% | 104, 62% |
| Threes made (NBA 36%) | 70% | 57% |
| Took over 8 s of game clock to cross half way | 37 of 248 | 66 of 179 |

- **"Open shots go in 92%" was mostly dunks.** Of the 130 open shots on `all`, 89 were dunks. The other 41 went in 76% of the time.
- **The hand contest's split is two different shots.** In 5v5, `contestHand` on goes with more dunks (77 to 132), worth about 35 more points per 100 trips; everything else gives about 9 fewer. In 2v2 it cuts the three shot straight off the check ball (49% to 27% in). That one shot accounts for the whole 2v2 drop.
- **The real body makes the ball slow to come up.** The game has no 8-second rule, so nothing punishes it. R3's own figures put a 15 m dribble from standing at about 3 s, so the body alone does not explain it. The count starts when the possession does, so it includes fetching the ball after a make and is not quite the NBA's count.
- **Noise.** The spread between single 5v5 games within a setting is about 15 points per 100 trips. In R2's 5v5 points column, only `defOwnBody` (30 points) and `contestHand` (27) stand clear of the 21-point luck range. The other four switches can't be ranked from it.

## The jobs, most important first

Job 1 runs first. Jobs 2 to 6 start from its branch, `all2`, one builder each. Every rule in `BRIEF.md` still holds: a switch for each change, no dice, the same for people and bots, sourced numbers, nothing tuned until a count comes out right.

### 1. One base everybody can trust (`all2`)
- Give R1 and R3 the fresh checker they missed. Merge what holds up, with `measure.sh --set` from `r2-measure`.
- Run the full `npm run check` with the browser, which `all` never had.
- Add to the standard table: shots by kind, open dunks, time to cross half way, and the spread between games.
- Make the "before" on the new seeds. Run `shotPhysTimeSpeed` at 0.28, 0.4 and 0.5, so CJ can choose with numbers beside what he feels.
- **Done when** `all2` with every new switch off is `start` to the digit, and the before table is in `reports/before3.md`.

### 2. Do bots plan with the bodies they really have? (`planBody`)
- **Why:** these forecasts still use `P.defAccel` (30 m/s²): `botCover` and `laneNear` (`src/bot.js`), `odAcc` (`src/offdef.js`), `icFoes` and `icBodies` (`src/intercept.js`), `fiveActor` and the pass read in `src/five.js`, and one each in `src/help.js` and `src/teammate.js`. So a helper may believe he can still get there, and leave late.
- **First:** log each forecast against when the man really arrived, and report the error by kind.
- **Then:** make each forecast use that man's own start, top speed and braking, behind one switch.
- **Done when** the staged forecast errors shrink. **If dunks don't fall, say so:** the guess was wrong, and job 3 carries it.

### 3. Why is nobody at the rim? (a trace, then at most one fix)
- **For every open dunk:** where were the five defenders, what had each chosen to do, when could he first have seen the drive, and could his real body have got there?
- **Sort them into:** saw it late, chose something else, or could not get there. Split fast breaks from set defence: on `all`, 52 of the 89 open dunks came in the first 8 s of the possession.
- Say also why bots drive more when the hand contest is on.
- Run the trace with `planBody` off and on, once job 2 is in.
- **Then:** if one wrong fact explains most of them, fix that fact behind a switch. Never a bonus for standing near the rim.

### 4. Why does the ball take so long to come up? (a trace)
- **Split each slow trip into:** fetching the ball, the throw-in, standing, dribbling, restarting after a move, and passing.
- **Answer:** is it the body, the choice not to pass ahead, or the dribble's stops and starts?
- No 8-second rule yet. It would turn slow trips into turnovers and hide the cause.

### 5. Do bots know which shots are good? (a trace, then a fix)
- **Why:** in 2v2 on `all`, 45% of shots are threes within a second of the check ball. They bring 0.8 points a shot, and all other shots bring 1.7. R3 doesn't change that.
- **First:** log what the bot believed each option was worth against what it brought, by range, hand and timing.
- **Then:** mend `shotPhysBotGuess` where it is wrong. P5's checker found it expects 81% where 54% go in.
- **Done when** belief and result agree on seeds the builder didn't use, and bots still pass with it on.

### 6. What does a hand do to a well-timed shot? (sources first)
- **Why:** on `all` in 2v2, a green under a hand (contest 0.4 or more) went in 68%, and P5 found a hand costs a green almost nothing on its own branch. In the NBA, threes run from 39% open to 29% very tight.
- **Find:** how much shorter contested shots fall, in centimetres. `research/I4-shots.md` has the direction and the spread, but no size for the shortfall.
- **Build, only if a size is found:** a fixed short lean from where the hand is, the same every time, with no roll. If none is found, report the gap and leave the game alone.
- Stage it at three hand distances. It must hold at all three `shotPhysTimeSpeed` settings, so it doesn't wait on CJ.

## How it would be measured

- **Seeds:** builders 31 to 46, checkers 51 to 66. Seeds 1 to 14 have been looked at too often to be a fair test.
- **Games:** 16 a setting. That brings the luck range in 5v5 points from about 21 down to about 10 per 100 trips. Anything smaller is reported as "can't tell".
- **Cost:** about 17 minutes a setting for 5v5 and 2v2 together on a 4-core machine, from my two replays at about 4 minutes for 4 games of each.
- **Time:** stop after 2 hours, pushing every 30 minutes. If time runs short, jobs 1, 2 and 3 matter most, then 4, 5 and 6.
- **What CJ gets:** `all2` as a zip, the switch list, and one thing to watch: "when somebody drives, does a defender come, and does he look late or lost?"

## Left out on purpose

Screens, fakes, fouls, badges, nerve and new ratings. Each builds on defenders being in the right place. The poke (M155) and catching (M169, M170) belong to the real game.

## What I need from the Mediator

1. **Sign-off** on the jobs, or changes to them.
2. **Has the real game moved since ae294f0 in a way that matters here?** If M155, M161, M169 or M170 is built, should `start` be refreshed first? Without an answer I would stay on `all`, so results can be compared with rounds 1 and 2.
3. **May R3's real body for the ball handler be on in the base?** I recommend yes. With it off, every result is bent by one man starting five times quicker than the rest.

To sign off, add a "Round 3" section to `BRIEF.md` on `main`, as for round 2, pointing here with any changes.
