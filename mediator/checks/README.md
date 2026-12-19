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

`../checker-record.js` records games for the blind checker (a branch `checker-N`, no docs and no code on it).
