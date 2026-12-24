# 26 data: one against one, both men of the new kind

For CJ, in five lines:
1. Main at 81b8db19b8d95314cc8edbe53689de661c2266de. The page: https://claude.ai/artifact/7GScjtpv6G851jttNrdkWo ("One against one 1", private to you). Steer it before you read on.
2. Between bots, 20 minutes each: the attacker gets by 36% of the time in way (a), 33% in way (b), 4% in today's 1v1, 12% in today's with the sprint held.
3. With a made-up person guarding and L2 held, the attacker gets by 96% in way (a) and 8% in way (b).
4. When two run at each other and the search is not told of the touch, they are past each other at 4.9 m/s within 0.3 s. Told, they are down to 0.5 and 1.3 m/s.
5. On main, a ball knocked out of the new man's dribble loses the knock in the same step. It cannot happen in today's visit, because nobody guards there.

Written by the researcher, 24 December 2026. No interpretation here; that is in 26-conclusion.md. Which letter on the page is which way stands only at the very end of this file.

## What was used

- **Game:** a copy of main at the commit above. `work/26-researcher/patch.py GAME` puts in the hooks and `duel.js`. Nothing went to main.
- **Switched off, it is today's game:** `node tools/regression.js --node` says "same as baseline: behaviour unchanged". `tools/newman-check.js hand` and `make` print the same text on the copy and on clean main.
- **Same seed, same rounds:** one minute of way (b) twice, files identical (Node only; browser against Node was not compared).
- **The two men:** same size, same ratings, tiredness off. Both of the new kind, except where it says "today". In way (b) the guard near his man is the game's own body.
- **A round:** 7 to 8 m from the rim, guard about 1.7 m in front. It ends made, missed, taken, out, or after 14 s. Sides change every round.
- **"By him":** the attacker is 0.3 m nearer the rim than the guard, and within 3.5 m of the guard.
- **The simple bot with the ball** (`duelBot`) sees the guard 0.2 s late, goes at one shoulder, and if still blocked changes hands, stops or turns back. It is my own bot, not the game's.
- **The made-up person** (`person.js`) works the pad's own fields, seeing everything 0.25 s late. No real person has steered it yet.
- **Files:** raw rounds in `work/26-researcher/rows/`; `sum.js` and `summeet.js` add them up.

**How the two ways are made** (`duelLead` in `duel.js`)
- **(a)** He is searched all the time. Low, he asks for guarding pieces with his chest to his man. A bot goes low when near its place and its man is slower than about 3 m/s; a person goes low while L2 is held.
- **(b)** Plain running is his. Within 2.2 m of his man and on the rim side, the game's own guard takes over; it lets go past 2.8 m.
- **How far off he plays:** (a) 1.8 m and 1.6 m more at a fast man; (b) the game's own 1.3 and 0.8. Both were tried at both settings, below.

## 1. The guard's feet

**What the recordings hold for a guard** (`pool-look.js`; whole pool 347 s): standing 3.2 s, sideways 12.2 s (up to 4.0 m/s), forwards 3.6 s, **backwards 0.8 s, at most 2.1 m/s**. They come from 102_23 to 102_28 and two others (F1_C24, F1_C25). My listing found no part marked as guarding in 140_06, 140_07 or C9.

**A made-up person attacks, the bot guards.** 6 minutes for each cell. The first number is how often he is by.

| His way past | (a) | (b) | (b) at 1.8 m | Today's 1v1 |
|---|---|---|---|---|
| Plain drive | 22% (20 of 92) | 28% (22 of 78) | 45% (39 of 87) | 5% (4 of 76) |
| Stop and go | 25% (21 of 83) | 22% (17 of 79) | 37% (29 of 79) | 1% (1 of 75) |
| Change of hands | 25% (22 of 88) | 42% (33 of 78) | 36% (31 of 87) | 4% (3 of 80) |
| 180 | 17% (12 of 70) | 33% (21 of 63) | 34% (24 of 71) | 8% (6 of 74) |
| Guard's distance at the shot | 0.95 to 1.74 m | 1.48 to 1.68 m | 1.83 to 2.04 m | 1.59 to 1.66 m |

With about 80 rounds a cell, differences under about 13 points can be chance.

**A made-up person guards, the bot attacks.** 8 minutes each, except the last row, 6.

| Guard | By him | Ball loose | Guard's distance at the shot |
|---|---|---|---|
| (b), L2 held near | 8% (10 of 122) | 82% | 1.84 m |
| Today, L2 held near | 41% (82 of 202) | 59% | 1.00 m |
| (a), L2 held near | 96% (101 of 105) | 53% | 1.79 m |
| (a), L2 held, but he opens up and runs when his man is fast | 95% (104 of 109) | 44% | 2.22 m |
| (a), L2 never held | 59% (53 of 90) | 59% | 0.89 m |
| (a), L2 held, standing 1.9 m off instead of 1.3 | 79% (62 of 78) | 76% | 2.07 m |

In (a) low he reached about 2.2 m/s where 3.6 was asked (`trace.js`, one look at single rounds).

**His feet** (`glide.js`, 2 minutes each): a foot on the floor slides 0.5 cm/s in his own steps in (a) and 1.6 in (b), 3.1 in the game's body, and 1.0 to 1.5 around a change between the two. Way (b) changes over about twice a round and spends 78 of 98 s in the game's body. In (a) the game's body has him only for jumps.

**Where his chest points** (20-minute games, middle value, away from his man): (a) 52 degrees, (b) 141, today 124. A bot guard turns his hips and runs. With the made-up person and L2: (a) 31, (b) 21, today 7.

**Pictures:** four sheets, `film-*.jpg`, a still every 0.1 s, made by the page's own drawing. Looked at: seven sheets in all. In (a) he is deep and wide before the drive. When touched he bends over until his back is nearly level (`film-a-away-stop-5.jpg`, 0.4 to 1.0 s). In (b) he stands higher with arms out, and his legs fold tight under him now and then (`film-b-away-back-4.jpg`, 0.8 to 1.1 s).

## 2. Bodies that meet

`meet.js`: both steered by fixed sticks, five starting distances and offsets, 95, 130 and 80 kg. "Told" means three things: the speed he really has after the touch, the stick into the other body cut to what the two can do together, and a new search at the first touch. How hard they meet is always the game's own sum (`src/contact.js`).

Equal weights, middle of five starts. Speeds are at the touch, 0.3 s later, 1 s later.

| | Way | Ball man, m/s | Guard, m/s | Ball man goes on, m | Guard goes on, m | Touching, s |
|---|---|---|---|---|---|---|
| Into a standing man | (a), told | 3.8, 2.6, 4.3 | 0.2, 1.2, 0.2 | 2.58 | 0.91 | 0.25 |
| | (a), not told | 3.8, 3.5, 4.8 | 0.2, 1.0, 0.1 | 3.76 | 0.24 | 0.42 |
| | (b) | 3.8, 0.6, 0.1 | 0.1, 0.5, 0.1 | 0.32 | 0.27 | 0.73 |
| | today | 3.2, 1.8, 4.0 | 0.1, 0.5, 0.0 | 2.15 | 0.42 | 0.80 |
| Both run at each other | (a), told | 3.6, 0.5, 3.3 | 3.6, 1.3, 3.5 | 1.38 | -1.04 | 0.29 |
| | (a), not told | 3.6, 4.9, 4.7 | 3.6, 4.9, 4.8 | 4.06 | -4.03 | 0.23 |
| | today | 3.0, 2.1, 1.5 | 3.4, 1.1, 5.2 | -0.41 | -1.27 | 0.95 |
| Pushed in the back, standing | (a), told | 0.2, 0.7, 0.1 | 3.8, 1.9, 4.4 | 0.57 | 2.19 | 0.48 |
| | (a), not told | 0.2, 1.0, 0.0 | 3.8, 3.6, 4.9 | 0.25 | 3.80 | 0.43 |
| | today | 0.2, 1.6, 1.1 | 4.2, 2.1, 1.6 | 1.26 | 1.39 | 1.01 |

**Heavy against light, told, way (a)**

| | 130 kg into 80 | 95 into 95 | 80 kg into 130 |
|---|---|---|---|
| Runs into a standing man: how far that man goes in 1 s | 1.39 m | 0.91 m | 0.55 m |
| The same, today | 1.46 m | 0.42 m | 0.11 m |
| Pushed in the back, standing: how far he goes | light one 1.42 m | 0.57 m | heavy one 0.55 m |
| The same, today | light one 2.00 m | 1.26 m | heavy one 0.23 m |

- **Feet at a touch:** they slid 0.4 to 5.2 cm altogether in the second after it; a second of plain running before it, 0 to 2 cm.
- **The spread is wide:** in "both run at each other", today, the ball man ended between 1.67 m back and 4.24 m on, from starts a few centimetres apart.
- **The body's edge:** centres never came nearer than 0.62 m in the runs whose nearest distance I printed (one start each).
- All six meetings, three weight pairs and every spread: `rows/meet-table.txt`.

## 3. The ball against another's hand and body

- **How it is done in the copy** (`duelBall`, `duelGot`):
  - A guard's hand uses the game's own poke (`stepPokeHand`, `knockLoose`). From then on it is the game's free ball.
  - A ball in the air that meets his body bounces off. If the dribbler's own hand cannot meet it within 0.1 s, it goes free too. That touch ends his hidden help.
  - Whoever's hand is on it first has it (`looseHands`).
- **What came loose** (`poke.js`; 6 minutes of (a), 8 of (b)):

| | (a) | (b) |
|---|---|---|
| Loose balls | 50 | 58 |
| Poked / off his body | 48 / 2 | 7 / 51 |
| In the hand / in the air at that moment | 48 / 2 | 5 / 53 |
| Back to the dribbler / to the guard / out | 37 / 13 / 0 | 51 / 5 / 2 |
| Free for, middle value | 0.22 s | 0.52 s |
| Speed as it goes free, middle value | 4.8 to 5.0 m/s | 4.4 m/s |

- **Reaction:** both bots may turn to it after 0.18 s. A person's wait is `P.defReaction`.
- **No leap:** at the moment it goes free the ball moves about 4 cm in one step, which is its own speed (5 m/s at 120 steps a second). At the pick up it is 4 cm in (a), 1.4 in (b).
- **On main as it is** (`mainbug.js`, run on clean main): a knock of 4.85 m/s, given inside the step where a poke is given, is 0.01 m/s at the end of that step with the new man, and 4.83 with today's. `src/loop.js:17` puts the ball back where his dribble had it.
- **Also on main:** `dribbleMeets` (`src/loop.js:20`) moves a ball that his dribble then places anew, and his ball leaves `src/handling.js:272` before the game's own steps. With the rules off, `looseMen` (`src/dribble.js:148`) lets no defender pick up a loose ball. These three were read, not run.

## 4. Is it fair

Twenty minutes each (seeds 11 to 14, 5 minutes a seed), bot against bot, sides changed every round.

| | (a) | (b) | New attacker, today's guard | Today | Today, sprint held |
|---|---|---|---|---|---|
| Rounds | 306 | 244 | 225 | 270 | 304 |
| By him | 36% | 33% | 26% | 4% | 12% |
| Blue attacks / red attacks | 38 / 34% | 33 / 34% | 32 / 21% | 5 / 4% | 10 / 13% |
| Ball came loose | 59% | 49% | 52% | 59% | 54% |
| Guard ended with it | 20% | 2% | 8% | 26% | 28% |
| Points for 100 rounds, a basket as 2 | 61 | 93 | 69 | 74 | 64 |
| Guard's distance at the shot | 1.23 m | 1.72 m | 1.66 m | 1.59 m | 1.33 m |
| Guard on the rim side at the shot | 80% | 63% | 64% | 95% | 85% |

- **At the other distance:** (a) at 1.3 m, 10 minutes: by him 60%, guard at the shot 0.77 m. (b) at 1.8 m, 20 minutes: by him 31%, ball loose 0 of 284, guard at the shot 2.28 m.
- **How sure:** the spread on 250 to 300 rounds is about 3 points either way. (a) against (b) is within it. Both against today are far outside it. "New attacker, today's guard" shows 32 against 21% between the sides, about twice its spread; the rest show no side.
- **The bot is the same but not its moves:** in (a) the ball was lost so early that it tried only 11 moves in 306 rounds. In (b) it tried 300.

## 5. What broke that nobody asked about

- **Drawn arms change length** in fades between his body and the game's: the ball man's upper arm 0.16 to 0.36 m where 0.32 is right, and one guard's forearm once 0.78 m where 0.30 is right. Mended in the copy (`duelBones`), now within 1 cm. The attacker's part comes from main's own fade.
- **The game's plain arm and hand** (a tube and a white ball) stayed drawn beside his own. Hidden in the copy.
- **The hand-change button without the ball** made him jump. Mended in the bot only.
- **Drawn bodies go into each other:** hands, heads and bent trunks, because only the upright body is stopped (seen on the sheets).
- **Cost:** a minute of game takes 26 s of processor time in Node in (a), 33 in (b), 10 today, start-up included.

## Not checked

- **The page inside claude.ai itself:** I cannot sign in there. I opened the built files in Chromium with WebRTC taken away and under rules like claude.ai's for what a page may load. Every button was pressed and what it switches read back. A made-up pad and the W key moved him, L2 made him low, and the right stick shot. claude.ai's own list for the second version, the one up now, shows all 83 files, and the check sums of the two changed ones match mine.
- **Real hands on a pad.** Fouls, tiredness, other sizes and ratings, teammates, online.
- **Seen by accident:** nothing of other topics' findings.

## For the checker only: the letters

CJ, stop here if you have not steered yet.

&nbsp;

G is way (b). H is way (a). Drawn by lot.
