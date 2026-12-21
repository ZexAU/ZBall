Holds up with a warning: P4 (`contestHand` and `shotHopBody`, branch `p4-contest-hand` at 65a6bc9) breaks no rule and is `start` to the digit with both switches off, but a hand on the ball now costs a green three far more than the real game does, `shotHopBody` alone makes the big 2v2 moves (check-ball threes gone, steals up 2.5 times) and breaks the live shot drawing check, and on a jump shot the Block and Perimeter ratings now do almost nothing.

# Check of P4: the contest is the hand, not the rating

1. **On seeds 11 to 14 the piece moves the game the same way as on the builder's seeds, but 5v5 scoring falls less.** 5v5 points per 100 trips go from 93.8 to 83.2 (builder, seeds 1 to 4: 105 to 75). Threes fall from 26.8% to 13.8% of shots, jump shots from 74 to 41, steals rise from 35.5 to 41.9 per 100 trips. In 2v2, shots in the first second after the check ball fall from 244 (47% of shots) to 16 (4%), points per possession from 1.28 to 1.05, and steals rise from 3.8 to 9.3 a team.
2. **With both switches off, the game is `start` to the digit.** The regression check says "same as baseline" (with `--set` and with the defaults edited to 0), and seeds 11 to 14 give exactly the tables of `start`.
3. **The rules hold.** No `Math.random`, no dice, no new number without a slider, two switches of its own. A person defending and a bot defending go through the same `defContestOf` hand. The shooter bot's forecast of the hand (`contestHandGuess`) starts from the defender where the bot saw him its reaction plus read lag ago, as before; it never reads the live hand. It does use the defender's ratings to time his read, as the old model did with the rating factor: not new, but not something a person can see either.
4. **Warning, the size:** a hand at the ball leaves a green three by a 75 shooter 7 to 17% (staged case, which I reran: same table). In the NBA a very tight three goes in about 29% (39% open; `research/I4-shots.md` line 5). The contest is now bigger (no rating or effort factor, the arm reaches for the ball), while the shot model's −5.0 weight for a full contest was set on the old, smaller scale. BRIEF's 13:37 note asks P4 to size the contest from the measurement (CI7 fix 4); this piece did not, and says so. Fewer jump shots and threes follow from it.
5. **Warning, the second switch:** the 2v2 change is almost all `shotHopBody`. With the hand alone, 2v2 steals stay at 4.1 a team and 36% of shots still come off the check ball. With his own jump the bots stop shooting off the check, dribble more (2.9 to 5.0 a trip) and lose it to the old poke timer (pokes that land: 21 to 60 in four games, 1.5 to 2.8 per 100 dribbles). `shotHopBody` also fails `tools/mocap/shot-live.js` (2 EXIT failures, confirmed; it passes on `start` and with `shotHopBody` 0). Merge `contestHand`; keep `shotHopBody` off in `all` until the jump shot animation and P5 settle the hop.

Checked 21 Dec 2026 by the P4 checker (a fresh session that saw none of the building), on `start` and `p4-contest-hand` (65a6bc9), `npm ci` once (the two branches have the same lock file). I counted, ran the staged case and the live shot check, and read code. I watched no game.

## 1. Seeds 11 to 14, switches on and off

Command: `SEEDS="11 12 13 14" sh reports/measure/measure.sh <checkout> <out>` from `main`, on four checkouts: `start`; the branch as it is (both switches 1); the branch with `shotHopBody: 0` ("hand only"); the branch with both 0 ("off"). The last two are local edits of the defaults in `src/tuning.js`, not committed.

**G1, 5v5**

| | start | hand only | hand + own jump (default) | off |
|---|---:|---:|---:|---:|
| Scores | 38-41, 40-31, 46-32, 40-33 | 32-30, 41-30, 22-32, 23-30 | 37-28, 33-31, 27-28, 34-40 | same as start |
| Trips a team | 40.1 | 37.4 | 38.8 | 40.1 |
| Points per 100 trips | 93.8 | 80.3 | 83.2 | 93.8 |
| Points per 100 trips, by seed | 104, 99, 90, 85 | 93, 93, 68, 69 | 92, 93, 62, 91 | same |
| FG% | 65.9% | 61.2% | 66.3% | same |
| Threes: share of FGA, made | 26.8%, 53% | 13.1%, 50% | 13.8%, 64% (25 shots) | same |
| Jump shots / dunks / layups (attempts) | 74 / 89 / 40 | 39 / 107 / 37 | 41 / 103 / 37 | same |
| Steals per 100 trips | 35.5 | 38.8 | 41.9 | 35.5 |
| Turnovers per 100 trips | 42.1 | 44.5 | 47.1 | 42.1 |
| Blocks per 100 trips | 5.0 | 10.7 | 6.8 | 5.0 |
| Nearest defender 2-4 ft: shots, made | 120, 55% | 89, 37% | 101, 53% | same |
| 4-6 ft | 36, 69% | 31, 77% | 30, 63% | same |
| 6+ ft | 49, 90% | 63, 87% | 50, 94% | same |
| Passes / touches per trip | 2.58 / 3.80 | 2.82 / 4.20 | 2.77 / 4.07 | same |

**G2, 2v2 half court**

| | start | hand only | hand + own jump (default) | off |
|---|---:|---:|---:|---:|
| Points per possession | 1.28 | 1.03 | 1.05 | same as start |
| FG% | 43% | 38% | 45% | same |
| Threes: share of shots, made | 76%, 46% | 57%, 36% | 29%, 61% | same |
| Shots within 1 s of the check ball | 244 (47%), 27% in | 167 (36%), 20% in | 16 (4%), 50% in | same |
| Jumper / dunk / layup share | 83% / 7% / 9% | 66% / 20% / 12% | 38% / 36% / 22% | same |
| Passes / dribbles per possession | 0.18 / 2.9 | 0.51 / 4.2 | 0.88 / 5.0 | same |
| Steals / blocks / turnovers a team | 3.8 / 2.6 / 6.3 | 4.1 / 5.9 / 6.1 | 9.3 / 7.6 / 11.9 | same |

### Counts that moved by more than a quarter, and why

- **5v5 points per 100 trips, 105 to 75 on the builder's seeds; 94 to 83 (−11%) on mine.** Under a quarter here. The fall rests heavily on one seed (13: 90 to 62, with 50.6 steals per 100 trips); the other three fall 104→92, 99→93, 85→91. Read it as "scoring falls by roughly a tenth to a quarter", not as 30%. The causes the report gives hold: fewer threes (the bot weighs the bigger contest and drives) and more steals on the extra dribbling.
- **5v5 threes, 26.8% to 13.8% of shots; jump shots 74 to 41.** Reproduced. The bot's shot read now asks the same hand as the release (`contestHere` → `contestHandGuess`), and the hand is bigger than the old product for every rating below about 90 (staged case: 1.3 m, rating 50, 0.66 old against 0.93 now). With the shot model's −5.0 weight unchanged, a contested jumper is worth less, so the bot takes fewer. This is the same input the bot had before (the defender's seen spot and his build), now giving a bigger number: not new information.
- **2v2 steals, 3.8 to 9.3 a team (+145%), the brief's question.** It is not the contest. With `contestHand` alone they stay at 4.1. With `shotHopBody` the release falls 0.37 m (3.30 to 2.93 m in the staged case), the bot's block read (the real block model, `blockHere`) sees the guard's hand meet the ball at the check, and it stops shooting there (244 shots to 16). It drives instead: drive decisions 22.5 to 71 in four games, dribbles a trip 2.9 to 5.0. The steals are almost all the old poke timer (`defPokeReach` 0.8 m, `defPokeTime` 0.25 s, "always lands then"): pokes that knock the ball loose go from 21 to 60, and poke tries (landed, shielded or stopped) from 115 to 269. Per 100 dribbles, pokes that land rise from 1.5 to 2.8, because the dribbles now happen against the defender's body. So P4 is not adding dice, but it pushes the bots into the poke, which M155 is rebuilding. Read the 2v2 steal count again once that lands.
- **Blocks, 5v5 5.0 to 6.8 per 100 (hand only 10.7); 2v2 2.6 to 7.6 a team.** More dunks and layups, and with his own jump a lower release a hand can reach. The counts are small (16 to 21 blocks in four 5v5 games).

## 2. Regression with the switches off

On the branch: `node tools/regression.js --node --set contestHand=0,shotHopBody=0` and `--set contestHand=0` both print "Headless sim: same as baseline: behaviour unchanged." So does a plain `node tools/regression.js --node` in the checkout with both defaults edited to 0, and on `start`. With the defaults (on) it differs, as it should. `tools/baseline.txt` is not changed on the branch. `node tools/gen-bugroots.js --check`: current on both branches (the two flag changes in `src/bugroots.js` come from the regenerated list, not a hand edit).

## 3. The diff against BRIEF.md's rules

`git diff start..p4-contest-hand`: `src/defender.js` (+52), `src/bot.js` (12 lines), `src/shooting.js` (+13), `src/tuning.js` and `src/panel.js` (a switch each), `src/bugroots.js` (regenerated), `tools/contest-hand.js` (new), `reports/P4.md`.

- **Math.random, dice:** none added. The contest is still a number the make roll reads (`shotContest`), as before; P5 owns the roll.
- **Numbers tuned to a count:** none. No slider value changes. The arm raise (`armRaiseTime` 0.18 s) and the read (`blockReadSlow` 0.28 / `blockReadFast` 0.12 s) are existing sliders; the report says plainly that 0.18 s has no measured source and is a choice. 0.12 s for an elite read is quicker than a plain visual reaction (0.2 to 0.25 s, the report's own words); it is defended in the slider's note as reading the gather, which is the pre-existing claim, not a new one.
- **Sources:** the 0.70 m standing jump is `DEF_PRESETS.average.defVertical`, which the game already gives the same legs on defence (`kitVertical`, `src/players.js:248`). The 0.71 to 0.77 m standing vertical (DraftExpress combine averages by position) is in `research/I4-shots.md:139` with its link (:228). Fingertip reach is the game's existing `0.5 h + 0.79 wingspan`, which `docs/physical-limits.md:72` checked within 2 cm of measured standing reach at every position. The shoulder at 0.82 h is the existing block arm (`defArmAt`). Cabarkapa et al. 2021 (release 1.35 to 1.47 × height) is cited correctly; the release is now 1.59 ×, mended about halfway, which the report says.
- **People and bots:** the same `defContestOf` hand for the bound defender, a person defending and every other hand (`handsOthers`). Both shooters, person and bot, go through `requestShot` and `shotReleaseTime`, which both call `shotHopSpeed()`. No old hop expression is left in `src/`.
- **Bots told what they could not see (the brief's question, "bots now see the hand coming"):** they do not see it sooner. `contestHere` starts from `V.dDef`, the defender where the bot saw him `react + readLag` ago (`src/bot.js:500`), then forecasts where that body's hand can be at its own release. It never reads the defender's live hand or arm. Two things it does know that a person only learns by playing: the defender's Block or Perimeter rating (his read time, through `botAsDef`), and that a guard inside 2.5 m jumps at a jumper. The old model used both the same way (the rating factor, the 'jump' effort), so this is carried over, not added. The block read (`src/bot.js:1348`) is the same.
- **Shared switches, changes outside the piece:** `contestHand` and `shotHopBody` are P4's own. `shotHopBody` works only with `contestHand` on (the panel says so). It changes the jump shot's hop, which P5 (`shotPhys`) also builds on; the brief gave P4 the release height (I4), and the report names the shared lines (`requestShot`, `shotReleaseTime`, `contestHere`, the block read). No other piece's code is copied.

## 4. What else I found in the code

- **On a jump shot, the rating does almost nothing now.** With the jump shot let go 0.32 to 0.40 s after it starts, the slowest read (0.28 s at rating 0) plus the 0.18 s raise still has the arm 99% up. Staged case: at 1.3 m, jumping, ratings 25 / 50 / 99 give 0.84 / 0.93 / 0.96 with his own jump, and 0.88 for all three with the Cross hop. The rating only shows on quick releases (the set shot: 48% against 11%). The brief asks that "the rating sets how soon and how high the hand gets there"; it sets how soon, and on most shots soon enough is always. CJ dislikes a stat that does nothing: say it to him before merging.
- **A hand that is down still counts for 0.55.** Staged case, set shot, rating 25, arm 0% up, ball 1.27 m over the fingertips: contest 0.55, make 48% against about 87% open. That is `defContestLowHand` 0.55, kept from the old model. Csapo & Raab 2014 (I4) found a hand down within 3 ft costs nothing. The report names this and left it (it is shared with the off path). Under a model that is meant to be "the hand", it is the biggest number not set by the hand.
- **Facing is not checked.** The arm reaches for the ball from the shoulder whichever way he faces (`D.yaw` only moves the shoulder 0.12 m). A defender turned away still contests if he is near the shooter's line; only the position-based angle factor fades it. Small, but it is the kind of "faster than a body" the brief warns about.
- **The near and far distances changed meaning.** `defContestClose` 0.5 m and `defContestRange` 2.6 m were set for a hand 0.35 m in front of the body; now the hand reaches up to an arm's length toward the ball, so the same body distance contests more (2.0 m away, jumping: 0.34 to 0.63 old, 0.68 to 0.76 now). Same sliders, new geometry; nobody re-sourced them.

## 5. The live shot check

`CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/mocap/shot-live.js`:
- branch as it is: **2 failures**, "1.90 m L-dribble stand EXIT elbowR moves at 13.945 (limit 11 H/s) at 0.85 s after the release" and "1.75 m L-dribble side EXIT tipR moves at 11.769 (limit 11 H/s) at 0.86 s after the release", the same two the report gives.
- `shotHopBody` 0: passes. `start`: passes.

So the lower hop makes the drawn arm hurry after the landing (the shot animation is timed for the 1.08 m hop). It is drawing only, but it is a failing check in `npm run check`.

## 6. Against reports/P4.md

- What it says the code does, the code does. Its staged case reruns to the same table.
- Its numbers reproduce in direction on seeds 11 to 14. Its 5v5 scoring fall (105 to 75) is larger than mine (94 to 83, one seed carrying most of it); "the main warning" stands, its size does not.
- It says 2v2 steals and passes rise because the bots no longer shoot off the check: right, and my hand-only run shows that it is `shotHopBody`, not `contestHand`, that does it. The report's table shows that too (steals 4.4 hand only, 8.3 with the jump) but its first five lines lay the 2v2 change on the hand.
- It flags, honestly: the contest weight not resized, the failing live shot check, the low-hand 0.55, the release still high, the 0.18 s raise as a choice. It does not flag that ratings barely matter on jump shots, or the facing.

## The checker's word

Holds up with a warning. Merge `contestHand` behind its switch. Put `shotHopBody` in `all` switched **off** by default until the jump shot animation is retimed and P5 decides the hop, and tell CJ: with the hand, a tight green three goes in 7 to 17% (real game: about 29%) until the contest weight is sized from the measurement, and on jump shots his defenders' Block and Perimeter ratings barely change the contest.
