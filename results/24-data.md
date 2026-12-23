# 24 data: the new man in a copy of the real game

For CJ, in five lines:
1. He runs in a copy of the real game: https://claude.ai/artifact/Qso9K6ofYrpaX3GM2SL51W ("In the game 1", private to you). Practice, him alone, no ball, pad or keys, with a button for today's man.
2. Three ways were measured. When he leads the body, his numbers are the sandbox's own and body and man are never apart. When the game leads, they are 26 to 54 cm apart in the middle case, 1.5 m at worst.
3. With the ball on, whole bot games play to the end with him on the ball. Dunks begun fell from 35 to 5 in six games, because he does not sprint.
4. Same seed: the same game twice in Node. Against the browser the same pieces, the same score, and places within 0.000000000000004 m.
5. Ten of him take about 5% of one processor core in the browser here. The recordings add 2.5 MB of download and about half a second at the start.

Written by the researcher, 23 December 2026 by this machine's clock. No interpretation here; that is in 24-conclusion.md.

## What was used

- **Main at e43ad30386c4e4c6196c319f11de09fc5523b2a3.** Line numbers below are that commit's. Nothing was pushed to main.
- **The man:** `work/20-researcher/man2.js` with `pool-turns.js` (Trial A2, 290.5 s).
- **The copy:** `work/24-researcher/in-the-game.patch`, then `make-man.py GAME` for the man and his pool. Tried on a fresh checkout: it gives the same files. All of it is off by default (`manIn` 0), and then `node tools/regression.js --node` says "same as baseline: behaviour unchanged".
- **The page:** `make-page.py GAME OUT`. It was tried in Chromium with keys and with a made-up pad. Nobody has steered it with a real pad yet.
- Four processor cores, Node 22.24, Chromium with software drawing.
- **Seen by accident:** `index.html` on main is not on the reading list; a script of mine printed its script and link lines and ids, to build the page. A search in `CLAUDE.md` ran past "Key systems" into its working rules. Three commit titles on lab went by. None held a finding on this topic.

## 1. The three ways (`measure.js`, `ways.js`)

- **1, he leads:** his recording gives the speed, in `stepPlayer`. Walls, lines and other bodies can still stop it.
- **2, the game leads:** the body moves as today and he is steered after it.
- **3, by the moment:** the game leads; from the plant foot coming down until he is on his new way, he does.

Him alone, no ball, 12 moments a case. Middle values. "Seen" is the drawn man's hips. `m-*.txt` also has the spread.

| | Sandbox | Today | 1 he leads | 2 game leads | 2, held tight | 3 by the moment |
|---|---|---|---|---|---|---|
| start, seen, 1.5 / 3.5 m/s after s | 0.17 / 0.55 | 0.04 / 0.10 | 0.18 / 0.63 | 0.13 / 0.33 | 0.10 / 0.19 | 0.13 / 0.33 |
| thrown right back, seen: runs on, m | 1.26 | 1.58 | 1.30 | 1.48 | 1.48 | 1.32 |
| let go: stands after s | 0.76 | 0.68 | 0.81 | 1.85 | 0.73 | 1.77 |
| side to side every 0.45 s, m a throw | 0.70 | 1.40 | 0.70 | 1.10 | 1.17 | 0.79 |
| side to side every 0.8 s, m a throw | 0.93 | 1.53 | 0.93 | 0.52 | 1.26 | 1.14 |
| poor joins, side 0.8 / quick stick, % | 33 / 16 | – | 29 / 16 | 24 / 14 | 21 / 23 | 27 / 13 |
| body to man, start, cm mid / most | 0 | – | 0 / 0 | 33 / 90 | 10 / 42 | 33 / 90 |
| body to man, side 0.45, cm mid / most | 0 | – | 0 / 0 | 54 / 116 | 28 / 50 | 26 / 89 |
| body to man, quick stick, cm mid / most | 0 | – | 0 / 0 | 33 / 152 | 15 / 51 | 13 / 131 |

- His first joint has moved 3 cm after 0.03 s in every way.
- From the first round only: right back, 1.5 / 3.5 m/s after 0.78 / 1.26 s in the sandbox, 0.75 / 1.24 in way 1, 0.74 / 0.79 today.
- **Switched off while he leads:** the plant and braking rules (`movereal.js`), speeding up and slowing down (`player.js` about 95 to 120), speed by direction, the turning rules (`player.js:195` on) and R2.
- **Kept:** walls, throw-in limits, body contact, jumps, everything in the air.
- **The game takes over** in the air, for a shot, a finish, the dead-ball pivot, L2 and free throws, faded over 0.18 s.
- **Way 2 changes only the drawing:** its two bot games had the same points, shots, steals and finishes as today's (`g-0.txt`, `g-2.txt`).
- **Against a wall** he runs along it and comes away when the stick turns (`look-wall.jpg`).

## 2. The map

How sure: **T** tried in the copy, **R** read only.

### Goes on working if he supplies place, speed and facing

| File and line | What it takes | How I know |
|---|---|---|
| `player.js:160`, `184` | the step through walls and bodies | T: wall, contact, whole games |
| `player.js:124` | throw-in limits | T: no violations in the bot games that counted them |
| `player.js` jump and air | speed at take-off | T: 0.82 s in the air, as today |
| `contact.js:41`, `player.js:127` | place and speed; replaces speed on contact | T: five kinds of touch |
| `dribble.js:20`, `handling.js:18`, `392` | place, facing, speed: where the ball is led | T: bot games |
| `shooting.js:72`, `79`; `finishing.js:367`; `oop.js:84` | place, speed, facing; then write their own | T for shot, layup and dunk; R for the lob |
| `passing.js:34` | sets facing to the pass | T: passes go. Today's body turns back to its run too |
| `reach.js:32`, `38`, `fouls.js`, `pdefense.js`, `intercept.js:140` | place, facing, speed | T as part of bot games; not singly |
| `stats.js`, `scoring.js`, `rules.js` clocks and lines | place, on the floor or not | T: games finish, points count |
| `bugstate.js` | copies the whole state | T: restored into a fresh game, he plays on the same to the last bit (`replay.txt`) |

### Needs a small change

| File and line | What is wrong | How I know |
|---|---|---|
| `rules.js:466`, `net.js:203` (body put down elsewhere) | he pulled it back at 9 m/s | T: mended in the patch; now 1 cm from the spot |
| `player.js:68`, `79` | tiredness, dribble moves, the reach after a poke slow today's body, not him | R; his speed setting does move him (part 5) |
| `stance.js:113`, L2 without the ball | today 3.15 m/s, he 5.05 | T (`breaks.txt`) |
| half stick | today 2.25 m/s, he 3.12 | T |
| `fatigue.js:49` | drains by the stance "sprint", which he does not run | T: bar at 0.95 after 2 s of R2, today 0.81 |
| `sbody.js:95`, arms | his hand is not where the game's ball is | T: 0.54 m off. Mended in the drawing: 6 cm |
| `pivot.js:34`, `89` | the pivot foot comes from a step counter, not his foot | R |
| `anim.js:97`, `628` | plant drawn from `plantT`, which stays 0 | R: not drawn while he is |

### Breaks

| File and line | What | How I know |
|---|---|---|
| R2, the sprint | he has no such run: 5.05 m/s against 7.00 | T |
| `finishing.js:133`, `stance.js:182` (dunk from the run in) | needs closing speed | T: 35 dunks begun in six games today, 5 with him |
| `net.js:391` (what the guest is sent) | nothing of him is in it | T: looked for in a real snapshot. The guest would see today's animation on his path |
| `bot.js:143` to `216`, `1154` | bots work out ahead with today's braking and plant, and read `pl.rp`, which is empty | R; effects in part 4 |
| `defender.js:442`, `443` | a defender faces his man while he slides; this man faces where he runs | T, part 4 |
| `teammate.js:160`, `help.js:308` | the teammate and the helpers have movers of their own | R: he is not in them |

## 3. With the ball (`games.js`, `handover.js`, stills)

Two bots, half court, seeds 1 to 6, 3 minutes a game. He is whoever has the ball. The defender moves as today unless stated.

| | Today | He leads | He leads, defender is such a man too (4 games) |
|---|---|---|---|
| shots | 256 | 201 | 168 |
| points of the two sides | 106, 149 | 75, 179 | 113, 129 |
| lost to a poke / off a body | 16 / 27 | 33 / 48 | 13 / 8 |
| layups / dunks begun | 46 / 35 | 39 / 5 | 45 / 9 |
| speed on the dribble, middle, by pair of games, m/s | 2.78, 3.08, 3.29 | 2.85, 2.47, 2.68 | 3.18, 3.13 |

- **He has the body 60 to 63% of live time.** The rest, seconds a live minute: in the air 9 to 9.5, L2 8 to 9, dead ball 3 to 4, gather 1 to 2.
- **About 37 hand-overs a live minute** each way.
- **The arm:** from his shoulder to the ball in his hand 0.49 to 0.51 m in the middle, 0.70 in nine of ten; the arm is 0.86 m. Out of reach 2.8 to 3.1% of the time.
- **How far his pose is from the game's when one takes over** (seed 5, 90 s, from the hips): all joints together 23 to 62 cm; the worse foot 47 to 69 cm.
- **In the fade** a foot near the floor moves 3.9 cm a picture in the middle, against 0.6 while he leads and 0.2 for the game's own. Low swinging feet are in all three.
- **Stills:** dribble, jump shot, layup, dunk (`look-dr`, `look-shot`, `look-layup`, `look-dunk`). In the last he is both men.
- Not measured: catching on the run, the lob, the teammate as him. The pass was tried only for who has the body: he keeps it.

## 4. A second man (`two.js`, `bots.js`)

Two of him, each on his own stick.

| | Touching, s | In each other, cm mid / p90 / most | Over 5 cm |
|---|---|---|---|
| one runs into one who stands | 0.44 | 0 / 0 / 0 | 0% |
| both run at each other | 0.80 | 3 / 11 / 13 | 43% |
| side by side, leaning in | 1.21 | 0 / 0 / 6 | 1% |
| across each other | 1.41 | 2 / 10 / 20 | 33% |
| one on the other's heels | 0.89 | 0 / 0 / 1 | 0% |

Middles never nearer than 0.62 m, as today. Body and man never parted. He does not react to the touch: no brace, no stumble.

What the bots do, one 4-minute game a cell, seeds 11 and 12:

| | Today | He on the ball | Both |
|---|---|---|---|
| defender's hips off his man, middle, degrees | 42, 40 | 50, 51 | 65, 32 |
| defender from his guard spot, middle, m | 0.61, 0.68 | 0.73, 0.71 | 0.84, 0.77 |
| handler past him, % of the dribble | 8, 11 | 10, 8 | 13, 12 |
| handler goes off his stick by, middle, degrees | 1, 0 | 13, 12 | 10, 15 |
| steals | 9, 7 | 8, 18 | 4, 2 |

About half of all dribbling is with R2 asked for (45 to 51% today), which he does not answer.

## 5. Other bodies (`size-*.txt`, way 1, 5 moments a case)

Lengths go by height, times by its root, as in topic 16. "Tempo" plays him quicker than recorded.

| | start 1.5 / 3.5, s | right back 3.5, s | runs on, m | stops in, m |
|---|---|---|---|---|
| 1.75 m | 0.18 / 0.60 | 1.31 | 1.27 | 1.40 |
| 1.90 m | 0.18 / 0.63 | 1.27 | 1.29 | 1.76 |
| 2.15 m | 0.18 / 0.67 | 1.29 | 1.09 | 1.51 |
| tempo 0.85 | 0.28 / 0.75 | 1.74 | 1.86 | 2.25 |
| tempo 1.15 | 0.15 / 0.41 | 0.97 | 1.11 | 1.32 |
| tempo 1.30 | 0.13 / 0.33 | 0.76 | 0.82 | 1.22 |
| top speed set to 3.6 | 0.20 / 0.69 | 1.35 | 0.87 | 1.18 |
| top speed set to 5.4 | 0.18 / 0.47 | 1.37 | 1.80 | 2.30 |
| today, quickness 40 / 75 / 99 (3.5 only) | 0.16 / 0.10 / 0.07 | 1.02 / 0.79 / 0.72 | 1.58 / 1.58 / 1.77 | 1.77 / 1.66 / 1.86 |

- Planted toes slide 0.7 cm or less in every one of his rows (98 of 100).
- Speed ratings 40, 75, 99 are 5.89, 7.00, 7.76 m/s sprinting and 3.78, 4.50, 4.99 jogging. The rows for today at 40 and 99 used jogs of 3.6 and 5.4 instead.
- Nobody has looked at tempo 1.15 or 1.30, and weight and wingspan were not tried.

## 6. Cost and the same game twice

| | One of him | Ten |
|---|---|---|
| browser, ms for a second of game | 6.8 | 55 |
| browser, worst single step (of 8.3 ms) | 2.1 | 4.8 |
| Node, ms for a second of game | 14.7 | 145 |
| Node, worst single step | 5.5 | 14.8 |

- **Start:** unpacking 0.4 s in the browser, 0.56 s in Node, once a page.
- **Memory:** the pool 20 MB in Node, about 60 in the browser (its own rough counter). Ten men share it. Each headless copy of the game unpacks its own.
- **Download:** 3.8 MB, 2.5 packed.
- **Bot games** run at 11 to 14 times real time with him against 18 to 22 without. One 5v5 minute, him on the ball: 3.8 against 4.3.
- **Same seed** (`same.js`, both men, 3 seeds, 60 s of a bot game and 60 s alone each): twice in Node, every number the same to the last bit. Node against Chromium: the same pieces chosen and the same points in all six; places the same to the last bit in five, 3.6e-15 m apart in one. Today's game has such last-bit differences in its speeds too (`manIn` 0).
- **Online:** his 27 joints as whole millimetres are 168 bytes, 5 kB a second, at most 0.6 mm off. The sending is not built, and no guest was tried.

## Not checked

Real pads, other browsers, a phone, full court 1v1 with him, 2v2, long games for the last-bit difference, and whether any of it feels right.
