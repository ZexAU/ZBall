# The Mediator's own counts (18 Dec 2026)

Small headless counts the Mediator wrote to check a claim without the builder's tools. Run from the repo's root after `npm ci`; they only read the game. Each number below is on the commit named.

| File | What it counts | Run | Last reading |
|---|---|---|---|
| `lane-read.js` | 5v5: a defender stands on the handler's line to the rim; how he reads the lane (M104) | `node mediator/checks/lane-read.js 1` (seed) | dd76893: a body in the lane 966 of 1,353, read as open 605 (63%), one he never looks at in it 394. 8ffdb37 (M104 in): 28 of 967, 2 |
| `speed-on-role-change.js` | the jump in speed as a man becomes the ball handler (M107) | `... speed-on-role-change.js 2` or `5` (team size) | d8c0642: over 4 m/s in 192 of 473 (2v2), 227 of 602 (5v5) |
| `thrower-out.js` | the man who threw the ball in still out 1, 2, 3 s later; shots from beyond 12 m (M101) | `... thrower-out.js 2` or `5` | d8c0642: 0 of 151, 1 of 180; shots 2 and 0 |
| `dead-dribble-far.js` | 5v5: how dead dribbles beyond 12 m end, and how soon after the first bounce they came (M102) | `... dead-dribble-far.js 3 4` (seeds) | 3975c70: 37, none a shot, 24 lost within 1 s of the first bounce |
| `throwin-crowd.js` | opponents near, touching or over the line at a throw-in (M96) | `... throwin-crowd.js . 5` (folder of a build, team size; three games, over 3 minutes) | 48bb084: within 1 m 4%, touching 0% |
| `shot-mix.js` | 5v5: shots by kind, points and turnovers a possession | `... shot-mix.js 1 2 3 4` (seeds) | dd76893: dunks 47%, turnovers 179 in 502 possessions |
| `turnovers.js` | 5v5: how possessions end, and what came before each steal | `... turnovers.js 0` or `2` (seeds 1-2 or 3-4) | dd76893: pokes 63, passes 43, throw-ins 25 of 131 steals |
| `pass-fate.js` | 5v5: passes lost, kept at the release, shots soon after a catch, drive-and-kicks (M99) | `... pass-fate.js 11 12` (seeds), `off` first: without M99 | 2266eda, seeds 11-18: lost 6.8% off, 2.4% on |
| `skate-count.js` | 5v5 in the real page (needs Chromium): feet on the floor that slide, by what the foot was doing (M109) | `... skate-count.js 3 60` (seed, seconds), `stand` last: the cause taken out | 7ad7b78, seed 3: 313 slides; `stand` 139 |
| `night-choices.py` | What a tried choice of the handler brought against his favourite, the chance of each try turned back (M122) | `python3 ...` on the 200 games of branch `night-1218`, unpacked as its first lines say | 95f5c18: drive to shoot +0.39, pass to attack +0.25 |
| `looks-like-basketball.py` | 5v5: the things a blind watcher found unlike basketball, counted on track files already played. For after a series of major changes (CJ, 19 Dec 14:03), not every change; no target, no priority, no bot reads it | `python3 ... <folder>` (`--explore 0.5`, `--half 0` and `1` for the spread) | 95f5c18, 200 games, normal / half the choices tried: nobody near the rim on a jump shot 57.5 / 17.9%; attackers already back 2.50 / 1.28; one left behind 63 / 70%; mate within 2.5 m 52 / 43%; mate near the rim 36 / 66%; knot of six 9.3 / 7.3%; corner threes 5.9 / 8.2%; shot after half way 2.2 / 3.2 s; out of bounds 17.7 / 16.8%; carried out 10.1 / 7.0% |
| `first-move.py` | 5v5: how long a man has the ball before he does anything with it (M129) | `python3 ... <folder of whole logs> 1 200 4` (seeds from, to, step) | 95f5c18, 50 games: middle case 0.01 s, 77% under 0.1 s; first-move passes 51% under 0.1 s |
| `backcourt-passes.py` | 5v5: passes in the own half, with nobody near, and the time to bring the ball over half way (M149) | `python3 ... <folder with track/ and logs/> 1-20` (seeds; files plain or .gz) | 68b7b30, 60 games at explore 0: 4+ own-half passes 58%, over half way 7.8 s; 95f5c18: 11%, 3.8 s |
| `finishes.py` | dunks and layups begun, taken, made, stopped by a hand (M147) | `python3 ... <folder with track/ and logs/>` (plain files of `stall-find.js --log --track`) | 6df1317, 5v5 seeds 31 to 40: made 14.5 a game with `finStride` off and on |

`../checker-record.js` records games for the blind checker (a branch `checker-N`, no docs and no code on it).
| `ideas-status.py` | Where each of CJ's console ideas really is, written into its last line on the branch `ideas` | `python3 mediator/checks/ideas-status.py <checkout of ideas>` |
| `ideas-update.sh` | fetches `ideas`, runs the line above, pushes, lists what is new | `bash mediator/checks/ideas-update.sh` |
| `verdict.py` | writes a verdict and moves the task to the archive | `python3 mediator/checks/verdict.py <n> "Done" <file>` |
| `handover.py` | whether a new Mediator can start: pushed, ideas taken, the console's form, the handoff newer than the last verdict, how much there is to read (rule 25) | `python3 mediator/checks/handover.py` |
