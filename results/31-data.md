# 31 data: one against one, third round

For CJ, in five lines:
1. The page is "One against one 3", private to you: https://claude.ai/artifact/CBgc9AQTdgMVWvpSAoWRrR. It has three letters. Steer it before you read on.
2. Backing in on L2: the old guard turned his back 71% of the time and let the man walk to the rim. The new one keeps his chest to him 100% of the time; after 6 s of pushing the man has come 2 m nearer, not 8.
3. A start of 0.2 s, pulled back: he now gives 0.40 m where he gave 0.74. The fake by hand still frees a shot, less often: 79 of 100 before, 23 now, 15 when he also remembers (across him); 85, 46 and 38 when you pull straight back.
4. A chaser 0.6 to 1.5 m behind who jumps 0.1 or 0.2 s after a layup starts now stops 72 of 80, before 19; from 2 m none. In whole rounds a beaten person got to 59 shots of 100, before 35.
5. The price: a guard who faces his man steals far more. The attacker lost the ball at least once in 21 of 100 rounds before, in 38 and 54 now.

Written by the researcher, 24 December 2026. No interpretation here; that is in 31-conclusion.md. The letters stand only at the very end of this file.

## What was used

- Main at 81b8db19b8d95314cc8edbe53689de661c2266de, in a throwaway copy. Main was not touched. `work/31-researcher/mk.sh` puts topic 30's patch and then mine into a copy.
- Everything new is in `work/31-researcher/duel3.js`, each part with its own switch, all off = topic 30's guard. Below: **old** = topic 30's last guard (today's guard, standing rule, ball kept away, slower arms). **most** = old + faces him, chest, running help, reaching block. **all** = most + trust + memory. **no memory** = all without memory.
- With the trial off the copy is today's game: `node tools/regression.js --node`: "same as baseline". With all new switches off, 60 s with a bot guarding and 60 s with a person guarding gave the same rows as topic 30's copy to the last character.
- Everybody who steers here is made up: the sticks of topic 26's checker (they see the other man 0.25 s late), topic 30's pull-back stick, and my own in the files named below. **No real person has played this.** Nothing was compared with film of real players.
- The seeds were 1 to 3; the numbers of rounds stand in the tables. With 200 rounds a share is good to about 7 in 100 either way, with 75 about 11, with 15 it is only a hint.

## What the switches do

- **Faces him** (`square`): as long as he sees the man go slower than 3 m/s (2.4 to turn back), within 3.2 m and not past him, he keeps his chest to him. What turned him round was the place he is sent to: it runs ahead of him, he is asked for a high speed, and above a set speed the game opens him.
- **Chest** (`chest`): a man seen backing in (L2 with the ball, 0.2 s late) is met where the guard stands; the place is no nearer to the rim than he is. The push itself is the game's `contactForce`, with strength and weight. The man's push comes in steps: 0.3 s on, 0.3 s off (both guesses).
- **Trust** (`trust`, 1 m): how far he believes a start goes on. From 0 to full while he sees the man come 1 m in one push. It scales his guess where the man will be and how fast his place goes back. He sees everything 0.2 s late, and it is 0 again once he sees the man slower than 0.4 m/s. His legs and brakes are untouched.
- **Memory** (`mem`): two counts, fakes and drives, each fading by a tenth with every new one. A push that ends farther than 3 m from the rim without passing him is a fake. After fakes he needs up to 1 m / 0.35 = 2.9 m of run to believe fully, and stands up to 0.16 m nearer. No dice. It is forgotten when the letter changes.
- **Running help** (`run`, 0 to 1): a person who runs without L2. His stick is turned toward his place by at most 35 degrees times the setting, less from 45 degrees off, nothing from 90 degrees off, never faster.
- **Reaching block** (`reach`): a guard more than 60 degrees off the line from the man to the rim when he jumps. His hand goes from where it is toward where the ball will be, at the game's hand speed of 6.5 m/s, on his own arm's length, round the body. In the shooter's hand the two arms' strength decides, as at a dunk. He keeps at most 2 m/s of his run in the air (a guess: at 1.5 he missed nearly all from 1.3 m, at 2.5 he got all from 1.8 m). A man in the air is no longer pushed along by the one behind.
- **Not built:** a foul for a hand through the man. The arm stops at the body, and fouls are off on the page.

## 1. How much ground for a small start

Five starts from standing, 1.3 m apart, bot guard, the stick at the rim and then away (`fake.js`). Metres, medians.

| push | guard | man went | guard gave | nearest | 0.45 s after the push | widest | back turned |
|---|---|---|---|---|---|---|---|
| 0.2 s | old | 0.36 | 0.74 | 0.67 | 2.01 | 2.38 | 77% |
| 0.2 s | trust | 0.36 | 0.40 | 0.95 | 1.69 | 1.90 | 0% |
| 0.4 s | old | 1.33 | 1.76 | 0.80 | 1.55 | 2.05 | 71% |
| 0.4 s | trust | 1.18 | 1.49 | 0.64 | 1.29 | 1.79 | 0% |
| 0.8 s | old | 4.28 | 4.71 | 0.76 | 1.15 | 1.73 | 79% |
| 0.8 s | trust | 3.61 | 3.86 | 0.64 | 0.99 | 1.56 | 35% |

Nobody got by him in any of these, 0 of 5 each ("trust" = faces him + trust, no memory).

## 2. The fake by hand, five in a row

Out for half a second, run at him, at 1.7 m L2 with the stick across him or straight back for 0.25 s, the shot 0.4 s after the pull (`five.js`). Five rounds in a row, then his memory is emptied. About 150 rounds a line. Free = he is more than 1.8 m away (middle to middle) at the let-go. Shares are of the shots that got away; "no shot" is the ball lost before.

| stick | guard | free | gap at the let-go | no shot | made |
|---|---|---|---|---|---|
| across | old | 79% | 2.13 m | 2% | 74% |
| across | most | 41% | 1.60 | 6% | 56% |
| across | no memory | 23% | 1.31 | 9% | 50% |
| across | all | 15% | 1.04 | 22% | 40% |
| back | old | 85% | 2.49 | 2% | 86% |
| back | most | 74% | 2.17 | 5% | 74% |
| back | no memory | 46% | 1.78 | 7% | 63% |
| back | all | 38% | 1.37 | 23% | 51% |

Gap at the let-go, fake 1 to 5 (about 25 shots each):

| stick | guard | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| across | no memory | 1.44 | 1.42 | 1.26 | 1.36 | 1.27 |
| across | all | 1.27 | 0.94 | 0.88 | 0.86 | 1.34 |
| back | no memory | 1.78 | 1.64 | 1.78 | 1.68 | 1.81 |
| back | all | 1.36 | 1.48 | 1.25 | 0.95 | 1.82 |

At the fifth he is as far off as at the first. I did not find out why.

## 3. Backing in

L2 with the ball, stick at the rim, bot guard, five places (`back.js`). Man 95 kg, guard 98 kg, both strength 60, unless said.

| guard | back turned | touching | man to rim at 0, 2, 4, 6 s |
|---|---|---|---|
| old | 71% | 33% | 7.8, 4.3, 1.4, 0.0 m |
| faces him only | 4% | 32% | 7.8, 4.3, 1.3, 0.0 |
| faces him + chest | 0% | 77% | 7.8, 6.4, 6.2, 5.8 |
| same, man 80 kg, strength 40 | 0% | 73% | 7.8, 6.5, 6.5, 6.3 |
| same, man 115 kg, strength 90 | 6% | 71% | 7.8, 5.3, 3.8, 0.9 |

What the man does after 2 s of backing in, against the bot (`back2.js`; 10 to 19 rounds each). Metres won in the 2 s: old 3.5, all 0.8.

| then he | old: gap at the shot, from, made | all: gap, from, made, ball lost |
|---|---|---|
| shoots over him | 1.37 m, 3.9 m, 58% | 0.69 m, 6.7 m, 47%, 0% |
| steps away 0.3 s, shoots | 1.27, 4.0, 53% | 1.47, 7.5, 44%, 0% |
| goes round him | 0.68, 2.1, 44% | 0.67, 2.1, 6%, 44% |
| pushes 5 s more | under the rim, 55% | 0.72, 6.2, 40%, 0% |

A made-up person guarding, L2 held, all switches on (11 to 14 rounds each), against the man who keeps pushing for 7 s:

| the person | metres lost in 2 s, in 7 s | passed |
|---|---|---|
| goes back to a place 1 m before the man | 3.5, 7.1 | 9% |
| lets the stick go | 1.0, 3.7 | 55% |
| stick straight at the man | 1.0, 7.2 | 100% |

With the old guard's rules the one who lets go lost 2.9 m in 2 s and 7.3 in 7 s, the one who leans 1.5 and 7.3. In the two rounds I traced step by step, the man slid off sideways: the guard stayed on the line for 2 to 5 s, then the two were beside each other, and he was gone. A bot guard never reached for the ball while the man pushed straight on. A person who presses the reach there was not tried.

## 4. Help for a person who runs without L2

The page's bot attacks. The person runs, never L2 (`run4.js`). near: at a spot 1 m on the rim's side of where the man was. sloppy: the same, the stick wandering by about 25 degrees. cut: guesses 0.35 s ahead, 15 degrees. All other switches on. Passed = the man nearer the rim for a quarter second.

| person | rounds each | passed at 0 | at 0.5 | at 1 | made at 0, 0.5, 1 |
|---|---|---|---|---|---|
| near | 131 to 135 | 67% | 23% | 17% | 50, 31, 43% |
| sloppy | 149 to 153 | 71% | 62% | 48% | 37, 31, 33% |
| cut | 140 to 146 | 34% | 30% | 34% | 44, 41, 44% |
| sloppy, against ten kinds of attack | 74 to 80 | 68% | 53% | 57% | 31, 26, 31% |

At 0 the stick was turned by 0 degrees in every step. At 1 it was turned in 54 to 61% of the steps, 9 to 16 degrees on average, never more than 35. The page uses 1.

## 5. The block from behind or beside

Staged: he runs beside or behind the man till 3.8 m from the rim, then by himself, and jumps so long after the layup begins (`chase.js`, 10 a cell). Blocks by hand or arm of 10, old / new:

| where he was put | 0.3 s before | 0 s | 0.1 s | 0.2 s | 0.3 s |
|---|---|---|---|---|---|
| right beside | 0 / 0 | 8 / 7 | 2 / 3 | 0 / 1 | 0 / 1 |
| 0.3 m behind, to one side | 0 / 0 | 0 / 10 | 0 / 9 | 0 / 4 | 0 / 2 |
| 0.6 m behind, a little to one side | 0 / 0 | 0 / 9 | 0 / 10 | 0 / 10 | 1 / 10 |
| 0.8 m straight behind | 0 / 0 | 0 / 9 | 0 / 8 | 0 / 5 | 0 / 5 |
| 1.1 m | 0 / 0 | 0 / 8 | 5 / 10 | 5 / 10 | 4 / 8 |
| 1.5 m | 0 / 0 | 0 / 0 | 0 / 9 | 9 / 10 | 0 / 9 |
| 2 m | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 4 |
| 1.2 m in front | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

Middle to middle; the bodies touch at about 0.65 m. **Whose ball:** of the new guard's 171 blocks the ball came down nearer the guard 137 times, nearer the shooter 34. From right beside and 0.3 m behind it was 17 and 20. That says who is nearer, not who gets it: the round ends there. Four more places in front of the man, 80 starts for each guard: at 0 s the two are the same in every start but one or two; at 0.2 s the new one has 2 blocks of 40 and the old none, both at the one place where the guard ends up beside the man.

Whole rounds, the sloppy person above who jumps 0.2 s after the shot starts, no running help, 151 and 152 rounds:

| | old block | new block |
|---|---|---|
| passed for a quarter second | 67% | 69% |
| shots with the man nearer the rim | 104 | 107 |
| of those, reached | 37 (35%) | 64 (59%) |
| of all rounds, scored | 21% | 16% |

With the guard nearer the rim at the shot he reached 5 of 12 before and 1 of 11 now: too few to say.

## Whole rounds, both sides

Topic 26's checker's sticks, 420 s a run, three seeds. by: for a quarter second. loose: lost at least once.

| who steers | guard | rounds | by | loose | taken | guard within 1.2 m at the shot | made |
|---|---|---|---|---|---|---|---|
| ten kinds of attack against the bot | old | 201 | 2% | 21% | 10% | 98% | 22% |
| | most | 201 | 2% | 38% | 17% | 98% | 26% |
| | all | 189 | 3% | 54% | 22% | 98% | 16% |
| a person on L2 against the bot | old | 219 | 1% | 7% | 3% | 92% | 58% |
| | most | 217 | 0% | 8% | 3% | 93% | 58% |
| | all | 217 | 0% | 7% | 1% | 91% | 55% |

Switched on one at a time (one seed, 65 to 69 rounds): old 22% loose, faces him 42%, chest 22%, trust alone 16%. Of the losses I listed, pokes went from 12 in 97 rounds to 34 in 96 with "faces him".

## The page

- Built from the same source as the tables. Every button, pad button and key was pressed with WebRTC taken away and read back; each letter sets its own switches. Two saved logs of 14 s (attacking, guarding) played again: "REPLAY MATCHES", largest difference 0.05 cm.
- Looked at in still pictures: the back-in and the chase. The hand goes from his shoulder over the man to the ball.
- Not checked: the page opened on claude.ai itself, a real pad, Firefox, how it feels.

## The letters

N is the old guard (topic 30's L). O is all. M is most: without trust and memory, because I doubt those two. The three were drawn by lot.
