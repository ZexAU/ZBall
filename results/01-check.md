# 01: check of five closed tasks (M148, M151, M152, M156, M157)

1. All five do what their "Passes if" asks, at the commit each was closed on.
2. The new shooting arm (M157) is the clearest: the elbow bends, the shoulder stays in, for you and the bots, and the ball does not move by a digit.
3. The calm setting (M148) works: calm is the first choice, it is remembered, and nothing is left running after Stop.
4. One warning (M152): the elbow fault the check calls "a known bad start" is not one rare start. It comes in about 1 in 6 starts of that one shot, in the old look only.
5. The dunk numbers (M151) can be trusted, but they name no single culprit: in my games the misses are shared, mostly between where the ball goes and where the men are.

## Before the verdicts were read

Written from CJ's words, the Spec and the "Passes if" only. Scripts and raw output: `work/01-checker/`. Each task ran in its own copy at its commit. The cloud machine has 4 cores and is slow, and several runs shared it.

| Task | Commit | Passes if |
|---|---|---|
| M148 | 6514b74 | met |
| M151 | 33078d6 | met |
| M152 | 734ba75 | met, with a warning |
| M156 | 1fbbec3 | met |
| M157 | 3ba9459 | met |

### M148, the calm setting: met
- `node launcher/runs-test.js`: my first two runs failed on waiting times (600 s for "games an hour", then 400 s for two games to end), because this machine was busy. With only the test's waiting times made longer (6 times) it ends ALL OK (`m148-runs-test-long.txt`; the first failure is in `m148-runs-test.txt`). So the failures were my machine, not the launcher.
- In that run: calm is the first choice; calm played 2 games at once and full 5, on a pretended 6 threads; no process left after Stop in either; "full" was still chosen after the launcher was closed and opened; the row said "2 at once · 52 games an hour", and the times in the game files give 52.4.
- 24 threads gives 8 and 23 (`launcher/runs.js`, `procsFor`). `m148-row.png` is the row.
- `tools/stall-hunt.cmd`: calm too, and the folder's date is taken before the games. `NIGHT_OFF` in `tools/stall-find.js` is there and empty.
- Read, not run: the `.cmd` itself and anything only Windows does. Not checked: heat, and speed on CJ's PC.

### M151, why he does not see the block: met
- Line 1 (every part real, the read says what happened): 1104 of 1104 staged, 441 of 441 in 5v5, 1579 of 1579 in 2v2. The limit was 95%.
- Recording on and off, one game each of 5v5 and 2v2 (seed 201): the same to the last digit. Staged: the same in all 100 tries.
- My own games: 5v5 seeds 201 and 202, 2v2 seeds 201 to 205 (`--read --games`). His read before the gather, dunks he chose:

| | reads | wrong | ball's path | place of the men | time | jump | hand | end | fineness of his look |
|---|---|---|---|---|---|---|---|---|---|
| 5v5 | 43 | 11 | 42% | 19% | 26% | 1% | -3% | 2% | 13% |
| 2v2 | 142 | 50 | 31% | 25% | 11% | 6% | 5% | 9% | 13% |

- Every wrong read was "safe, but stopped". One real value alone mends few: in 2v2 the ball 5 of 50 and the place 5 of 50, in 5v5 the ball 4 and the place 2 of 11. By the task's reading rule no part may be called the cause.
- His reaction time alone mends 0 of 11 and 1 of 50, so it is not simply a man nobody could have seen.
- The staged cases point to the jump and the place instead (jump 29 to 54%). There the man is put on his spot by the script, so I trust the games more.
- Not done: the ten and ten games of line 4. Mine are 2 and 5, and the 5v5 shares rest on 11 misses.

### M152, the elbow check: met, with a warning
- 13 runs with `--gait classic --verbose`, most beside other heavy programs: every number the same (one checksum).
- `--bad-elbow` fails and names the elbow in all four shots. `npm run check`: exit 0.
- 50 starts one after another from 1000 ms, all at the start of a physics step: 0 fail.
- **Warning.** What decides it is how far the first picture falls into a physics step, not the clock. With that moved in 40 even steps, the 1.75 m sideways shot fails in 7 of 40 (0.075 to 0.225 of a step, the elbow up to 0.103 of his height out, limit 0.06). At 16 random starts it failed in 6. The other three shots never failed. The check's line names one start, 2204.2 ms, which reads as a rare one.
- The numbers come from the pose that is handed to the drawing, so the elbow really is drawn out there. I did not draw a still of it.
- The known bad start never fails the check, whatever goes wrong in it: it is only printed. Small, since nobody plays the classic look.

### M156, the check looks at the body CJ plays with: met
- `npm run check` plays the planted look here, exit 0. 16 random starts, 64 shots: all pass, no known fault past its number.
- `--bad-elbow`, `--bad-guide`, `--bad-foot`: each fails and names the joint, in all four shots.
- The recording put on this body (`shot-ref-newbody.json`) comes out the same to the byte when I build it again from the downloaded recording.
- The 22 (I got the same 22 with M152's tool on the planted look): the shooting shoulder (4) is a real fault. The elbow (4) is one too: its place is only just off, but the arm is locked straight, up to 80 degrees from the recorded bend. The big foot and knee numbers (up to 0.31) are men who walk on after landing while the recorded man stands: not a fault. What is left of the feet and knees is 0.03 to 0.065, from the wider hips of the stick figure.
- I looked at one strip, 1.90 m standing (`m156-strip-1.90-stand.jpg`): the straight arm and the gap at the shoulder are plain to see.
- Not checked: whether each of the 22 has its own written answer. The docs give them in groups, and I had not read the Results.

### M157, the arm after the release: met
- `node tools/mocap/shot-live.js`: exit 0, no known fault left, no limit changed. Elbow, guide hand and foot broken on purpose are still caught.
- `node tools/mocap/shot-arm.js`, 48 shots, 1.75 to 2.25 m, short to long arms, both hands, standing and running: the elbow's bend at most 11 degrees off after the release (91 before), the shoulder at most 2.6 cm out (18.4 before), the biggest jump after the release 3.1 (6.0 before, limit 7). The ball the same to the last digit in 48 of 48.
- My own script, `m157-bots.js`: three watched 2v2 bot games in the page, 150 s each. The ball and every body the same with the switch on and off, 18,000 steps a game. In all 17 jump shots the elbow was at 178 degrees before and bends now, and the shoulder went from 10.4 cm to 0.1 cm.
- `node tools/regression.js` with the switch on and off: the same as the baseline. `npm run check` and `npm run check:pose`: exit 0.
- I looked at one strip, `m157-strip-1.90-stand.jpg`: the drawn man lies on the recorded one from the release on.
- Two things the tool prints but does not judge: in the pictures round the release itself the hand's speed jumps by 8.0 to 8.4 for a right-hander of 1.75 or 1.90 m with usual arms (6.8 to 7.1 before). And a left-handed shooter (a slider only) holds the ball in his right hand until the release, as before.
- Not checked: a film of a whole game looked at by eye.
