Setup took 1 minutes before checking began; the check took 41.

- Judgement: **met**, with warnings. Run at a man who stands, press L2, let the stick go: he brakes once, goes down as he brakes, and stands. The creep of about 1.5 s is gone in all 26 ways I ran in and let the stick go.
- Warning 1: if he stops beside his place (off his man's line, or from a slow run), he stops, slides on at 1 m/s for 0.6 to 1.8 s, and stops again: two moves for one press. The Spec allows that. And from straight beside his man (90° round) he does not go: he stays there with the way to the rim open.
- Warning 2: someone who holds L2 and never touches the stick again is passed a little more often in 1v1: 5.2 more in 100 (give or take 2.8). Someone who steps back in front himself is not, and points against did not move.
- Warning 3: a man who only twitches gets a quick 25 to 35 cm step from you each time, where before you hardly moved or drifted slowly. It is a stop and start for every twitch.
- The pause menu, the online host and friend, the drawn feet and the regression are in order. Nothing changed that nobody asked for, apart from small side effects listed in part 3.

Studied: main at 7715f6de (the build) against 2f74b12d (before). "Before, Both" is the old version at `defHelp` 3, the fair comparison, because its own default was Lock on. All scripts and raw output are in `work/25-checker/`. I kept to the brief's Read list, so I did not open or run `mediator/checks/l2-person.js`, which the pass lines name; I built my own stage instead.

## Findings, the worst first

**1. From the side he stops beside his man and stays there.** `node beside.js` (`beside.txt`): I run at him from 90° round (level with him), L2 at 3 m, the stick let go. Now I stand 1.30 m from him but still 90° round and 1.84 m from my place, for as long as I watched (4 s). Before, I ended in front of him. From 85° I do go in front, from 90° and 95° I do not. The cause is `S.short = S.ran && s > 0.7 * da` in `defSettleStep`: coming from the side his place counts as "ahead", so it is taken for a run-out that stopped short, and that stays "however far". He goes as soon as his man moves or the stick is pushed. The Spec's "stays" is about stopping short of his man, not beside him.

**2. One press, two moves, when he stops beside his place.** `node stops.js old3,new w` (output in `stops.txt`), speeds every 0.05 s:
- How long the second move lasts (`node walks.js`, `walks.txt`): aimed 0.6 m beside him with L2 at 2 m, 0.97 s and 0.9 m; 1 m beside, 1.27 s; 1.5 m beside, 1.75 s and 1.7 m; from 60° round him, 1.32 s; straight at him but late, at 2 m, 0.64 s.
- Half stick (arrives at 2.0 m/s), L2 at 2.5 m: stops after about 0.3 s, then at once 1.0 m/s for 0.87 s. The same press arriving at 3.4 m/s stops 1.51 m from him and stays. The cause is `ran: sp > 2` in `defSettleStep` (`src/defender.js`): only a run faster than 2 m/s counts as a run-out that may stop short. A player cannot see that line.
- It is one even speed and a real stop, not a creep, and the Spec's point 1 allows it for a man who stops short. The builder's own reason for not doing it straight ahead (the comment above the function: "one press of L2 was then a stop, a dash and a stop") fits these cases as well.

**3. Passed a little more often if you only hold L2.** `node games.js`, then `node sum.js` (`games-pairs.txt`). In the 1v1 games where the script lets the stick go for good, passed 5.2 more per 100 times on the ball, ±2.8 (95%), over 68 pairs of games. In 2v2 0.2 ± 4.0. With a script that steps back in front when it sees itself 0.6 m off: 1.3 ± 3.1 in 1v1, 0.9 ± 4.3 in 2v2. Points against, all games: 0.7 a game more, ±2.1, so nothing I can tell from chance. I added seeds 171 to 186 because the asked seeds alone were too close to call (1.7 ± 2.0 over all). Is it "clearly more often", the task's stop condition? I say no: it shows in one way of playing only, and it costs no points. It is the Mediator's to weigh.
   Likely reason, a guess: he stands 0.2 to 0.7 m further off after an early L2, and he waits for his man to move before he goes.

**4. A twitching man makes you twitch.** `node slow.js` (`slow.txt`): he nudges the stick 0.15 s once a second. Now: 7 nudges, 7 steps of mine, 25 to 29 cm in 0.3 s each. Before: one long drift. Sidesteps of 0.4 s: now 33 to 37 cm in 0.4 s each time, before mostly 4 cm. In the games such steps under 0.35 s went from 2.2 to 3.4 a minute of L2 with the stick let go. Against a man who jogs, stops and goes (check b) it is clean: one start for each of his, or none in between (`jog.txt`).

**5. L2 let go early is no harder a stop than no L2.** Pressed 4 m away with the stick let go, he takes 0.81 s and stands 2.0 m from him, braking at the ordinary 6 m/s², not 8.5. At 3 m: 0.71 s, 1.30 m. That follows the Spec ("planned so that it ends at guarding distance"). But from 4 m he ends 0.7 m short, and he waits there.

**6. One odd dip of the hips.** `node dip.js`: with L2 held behind a sidestepping man, the drawn hips went from 76 to 65 cm in 0.07 s once in 7 s, as his drawn gait went from slide to walk. Not with `defSettle` 0. In 74 s of L2 in whole games it did not happen (`dips.txt`), so it is rare. I only counted this one; I have no picture of it.

## 1. Is "Passes if" met?

| Part | Verdict | What I ran |
|---|---|---|
| brakes once | met straight at him; two moves from beside him (findings 1 and 2) | `stops.js`, 26 ways of letting the stick go |
| sinks as he brakes | met | the build's strip tool, looked at: hips 88, 78, 69 cm in the first 0.31 s, then 78 standing; before 89, 83, 81, then 90 (`strip/`) |
| stands still | met | speed 0.0 to the end of 4 s |
| never creeps | met | longest time under 0.5 m/s in those stops: 0.08 s, before up to 1.66 s |

"Never under 0.5 m/s longer than 0.2 s" (pass line 2) holds in every staged stop. In whole games the longest was 0.64 s, before 1.55 s. That 0.64 s was not a creep: I was held up by the body of my own team-mate while my man ran (`longcreep.txt`, touching `away2`).

The stop with the stick kept at him is the same to the printed digit as before at Both, from 4, 3 and 2 m. `defSettle` 0 gave the same numbers as before at Both in every case. The regression with `defSettle=0,defHelp=0` equals the baseline (`node tools/regression.js --node --set defSettle=0,defHelp=0`; headless only, I did not run the browser half).

### Stops, the man standing, L2 and the stick let go together (holds up)

| L2 at | before, Both: stands after, gap, longest creep | now |
|---|---|---|
| 4 m | 2.93 s, 1.32 m, 1.54 s | 0.81 s, 2.00 m, 0.08 s |
| 3.5 m | 2.46 s, 1.32 m, 1.54 s | 0.81 s, 1.51 m, 0.08 s |
| 3 m | 1.92 s, 1.32 m, 1.54 s | 0.71 s, 1.30 m, 0.07 s |
| 2.5 m | 0.55 s, then drifts on, 1.28 m, 1.42 s | 0.55 s, 1.08 m, 0.03 s |
| 2 m | bumps him, drifts back, 1.28 m, 1.54 s | stops near him, steps back at 1 m/s, 1.29 m, 0.03 s |
| 1.5 m | bumps him, drifts back, 1.28 m, 1.54 s | bumps him, two small jerks in 0.25 s, back at 1 m/s, 1.29 m, 0.07 s |

## 2. The long checks

**a. Whole games, half court, seeds 161 to 166** (holds up, with a warning: my script is not CJ). 5-minute games, me as Blue 1 and as Red 1, bodies of 1.75, 1.95 and 2.15 m, 144 games on each side. "Passed" is my own count: he gets 0.3 m nearer the rim than I am, from within 3.5 m. The by-height and by-seat rows are in `games-161-166.txt`.

| seeds 161 to 166, now minus before (144 pairs) | |
|---|---|
| passed per 100 times on the ball | +1.7 ± 2.0 |
| mean distance at his shots | -0.03 ± 0.05 m |
| pokes that knock it loose, a game | -0.03 ± 0.12 |
| points against, a game | +0.4 ± 2.6 |

Pokes are few (under one a game), so only a large change would show. The distance at shots is that of whoever shoots while I guard the ball.

**b. A man who jogs, stops, goes again** (holds up): `jog.js`, 27 patterns. The longest time under 0.5 m/s is 0.11 s (before up to 3.3 s). At a jog I set off once for each time he does. At a slow shuffle (0.7 m/s) it is short steps: finding 4.

**c. L2 quickly, with R2, as he shoots and picks up the ball** (holds up for what I ran): `drawn.js`, 14 cases at 60 pictures a second, two of them at 1.75 and 2.15 m too.
- L2 tapped, 4 and 8 times a second: hips move at most 1.7 cm a picture; no jump. Tapping 4 a second pumps him 80 to 86 cm.
- As he shoots he comes up while L2 is still held, 77 to 89 cm in about 0.25 s, because the ball is loose; when it is picked up he goes down again.
- Feet: the lower ankle stays at standing height (7.9 cm) when he stands. Feet on the floor slide no more than before (`feet.txt`; the few large numbers in both versions are my stage putting the men in place).
- Bodies: about 11 to 14 cm lower at 1.75, 1.90 and 2.15 m.
- `npm run check:pose` and `check:snapshot` pass.
- Not covered: the moment of a pass in 2v2. My reading of the man who becomes the helper was not of the drawn figure, so I leave it out.

**d. The pause menu** (holds up): `menu.js`, opened with the key, walked with the arrows, closed and opened. The row is gone in Quick Game 1v1, 2v2 and Practice, and for the online host and the friend. `npm run check:menu` passes. One picture looked at (Quick Game 1v1). Online, the friend's L2 reaches the host and he is drawn low on both screens, hips 90 to 78 cm (`guest.js`).

## 3. What else changed

- A saved `defHelp` from before is dropped once and becomes 3, so CJ's last pick in the old row is gone (`src/tuning.js`, the line with `since`). Checked: saved 0 and 2 load as 3; a pick made since the build stays.
- `sim/context.js` marks its settings as new, so old tools keep their `--set defHelp`.
- Moved by more than a quarter, all from `defSettleStep`: creeping 5.9% to 2.2% of the time with L2 and the stick let go; steps under 0.35 s 2.2 to 3.4 a minute (finding 4); the gap after L2 at 4 m, 1.32 to 2.00 m (finding 5).
- Bots on the ball are not drawn lower: 0% of one minute of 2v2.

What I did not do: the whole of `npm run check`, the Harder stop and Lock on settings by themselves in games, the old default (Lock on) in whole games, a real pad in a hand.

## Against the Results

Read only after everything above was written and pushed.

**They agree with me on**
- The stops: they have 0.08, 0.08, 0.08 and 0.03 s of creep from 4, 3.5, 3 and 2.5 m, standing at 2.01, 1.48, 1.30 and 1.09 m. I have 0.08, 0.08, 0.07 and 0.03 s, at 2.00, 1.51, 1.30 and 1.08 m.
- The regression with both switches at 0, and the stop with the stick kept at him, unchanged.
- He goes 12 cm further down, and a defender on the ball was already drawn low before.
- The stop is gentler when there is room: half his speed is gone after 0.38 s, before 0.29 (my finding 5).
- The hips dip up to 9 cm in mid-brake: my strip shows 69 cm on the way to 78.
- A saved `defHelp` is dropped once.

**Where they do not agree with me, or do not say it**
- "In his man's chest, or beside him by over 0.5 m, he does go to his place." Not from 90° round or more: he stays 1.84 m from it (my finding 1).
- They describe the second move but not how often a player meets it or how long it lasts, up to 1.8 s (finding 2). That a run under 2 m/s does it too is not mentioned.
- Getting by: they count 31 against 30 of 128 from a stand and 72 against 72 out of the run-out. That is one staged moment, where the guard slides back in front. My games with a guard who does the same show no sure change either. The rise I found is only for a guard who never touches the stick again, in 1v1, and they did not test that.
- The quick step at every twitch of the man (finding 4) and the rare dip while he steps (finding 6) are not mentioned.

**What they left open, and I ran:** the friend online, on two pages in one browser: it works both ways, and both screens draw him low. Not over a real internet link.

**What I could not confirm:** the numbers from `l2-person.js`, among them the missed line (28 of 40 against 29), because I did not run that file.
