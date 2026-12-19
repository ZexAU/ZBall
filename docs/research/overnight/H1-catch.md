# H1: What can a man do with a ball he sees coming, and what not?

1. Your eyes are right: our men act the moment they touch the ball (0.00 s in the middle case), and nine times a game a third man has it within one second. Real NBA players let about 0.7 s go by before you see them do anything; only about one in twelve shows something within 0.2 s.
2. Letting a man think while the ball flies to him, and then giving his hands 0.2 s, is how people work. It ends the pinball: nine times a game becomes about two. Making him wait the full 0.4 s every time ends it too, but costs the attack more in 5v5: a third of its points, or a tenth if he also brakes as in line 3.
3. What he does while he waits matters more than how long he waits. If he just keeps running, he runs off the court: balls carried out go up by half (13 to 20 in 100 possessions). If he brakes when he sees the line coming, they halve (to 6) and the attack scores as much as today.
4. The defence gains a little real time: the nearest man is about 0.25 m closer when he acts, and he is poked more than twice as often in the first second. In the drawings you can tell who has the ball. Nobody looks frozen: from the catch, hardly anyone stood still for over half a second.
5. Still wrong after it: every man goes at the first instant he is allowed to, where real players mostly look first; and in 5v5 the ball still goes straight back to the passer as often as now (about 4 passes in 10; in the NBA tracking about 3).

Done 19 Dec, 14:31 to 16:55 Adelaide, on a copy of main at `fc103aa`. 300 whole games (and 8 more for the ruler). Nothing in `src/` was changed.

## Which is nearest to people

- **How it works: C.** Choosing can be done beforehand, hands cannot (part 1). C is the only one of the three built that way.
- **How long it takes: between B and C, and still quick.** On the same ruler (part 1, last table) the NBA's middle case is slower than B, and B slower than C. B is nearer for a pass, C matches the laboratory for a shot.
- So C reads as the **least** time a man needs. Our men take the least time every time; people do that in about one catch in eight.

## 1. People

| What | Number | Who, how many, how measured | How sure |
|---|---|---|---|
| One thing to do, unexpected sign: seeing it to starting | **0.19 to 0.21 s** | 15 handball goalkeepers 0.193, 15 novices 0.213 ([PMC4915076](https://pmc.ncbi.nlm.nih.gov/articles/PMC4915076)) | good; laboratory |
| The same, starting a **basketball pass** | **0.215 s** (SD 0.047) | 10 regional players with over 10 years of play; force plate and video ([SportK](https://revistas.um.es/sportk/article/download/293711/211791/1006941)) | fair: ten men |
| Several things to do | two ways 0.22 to 0.26 s; four ways **0.28 s** (goalkeepers), **0.32 s** (novices) | the handball study | good; laboratory |
| The same, a basketball pass whose target may change | **0.276 s** (SD 0.081) | the pass study | fair |
| **How much goes when it is known beforehand** | about **0.1 s**: the rule shown 0.5 s before the sign against 0.05 s | 525 college American-football players, 40 students, button press ([PMC7739764](https://pmc.ncbi.nlm.nih.gov/articles/PMC7739764)) | good; laboratory |
| | **0.044 s** with the hand at rest, only **0.016 s** with that hand already moving | 24 people, reaching left or right, told seconds before ([eNeuro](https://www.eneuro.org/content/13/11/ENEURO.0255-26.2026.full.pdf)) | good; laboratory |
| | so choosing costs about 0.05 to 0.1 s and can be done beforehand; about 0.2 s of plain reaction is left for anything that still surprises him | my reading of the rows above | a reading, not a measurement |
| Once he has begun a pass, when can he no longer change it | 2/5 into the movement, about 0.13 s | the pass study | fair |
| **Hands, pass:** start of the movement to the ball gone | **0.33 s** (SD 0.086), ball already in hand | the pass study | fair. **From a catch: no study found** |
| **Hands, shot:** catch to the ball gone | **0.86 s** free, **0.78 s** guarded | 12 university and semi-professional players ([PMC6836760](https://pmc.ncbi.nlm.nih.gov/articles/PMC6836760)) | good |
| | **0.7 s** fresh, 0.8 s tired; guards 0.6, centres 0.8 | 38 men of the top three Greek leagues, threes, nobody guarding, sensor ball ([PMC10974731](https://pmc.ncbi.nlm.nih.gov/articles/PMC10974731)) | good |
| Where the eyes are meanwhile | on the ball until about 0.1 s before the catch, then to the rim | the 12 shooters | fair; shooters only |
| Must he watch the ball all the way? | no: most balls were caught with sight cut for 0.25 s of the throw; trouble only when it came back under 0.2 s before the catch | [López-Moliner and others 2010](https://research.vu.nl/en/publications/catching-a-gently-thrown-ball/), gentle throws, abstract only | fair |
| Time on the ball in real games | **2.2 to 2.9 s a touch**, by team | NBA tracking, 2026-27 to 13 Dec ([table](https://fantasyteamadvice.com/nba/stats/team-stats/tracking/team-average-seconds-per-touch-per-game)) | good; copied by a third party |

**Real games, measured here.** Twelve NBA games of 2015-16, raw tracking at 25 pictures a second ([files](https://github.com/sealneaward/nba-movement-data)), 5,414 passes caught; `python3 tools/research/catch/nba.py <folder>`. No hand-offs.

| NBA, seconds from the catch | 5% | 10% | 25% | middle | 75% | under 0.3 s | under 0.5 s |
|---|---|---|---|---|---|---|---|
| ball gone as a pass, no dribble (1,345) | 0.16 | 0.24 | 0.44 | **0.76** | 1.48 | 15% | 30% |
| ball gone as a shot, no dribble (650) | 0.48 | 0.56 | 0.68 | **0.80** | 0.96 | 2% | 6% |
| first bounce (2,808) | 0.00 | 0.20 | 0.40 | **0.68** | 1.12 | 15% | 33% |
| first thing one can see: bounce, or ball gone (4,803) | 0.08 | 0.24 | 0.44 | **0.72** | 1.20 | 13% | 29% |
| how long the pass flew (5,414) | 0.36 | 0.40 | 0.48 | **0.60** | 0.76 | 2% | 27% |

- Straight back to the passer: 807 of 2,985 passes (27%).
- **No sign that a longer flight makes the next pass quicker:** middle case 0.60, 0.84, 0.76, 0.68 s for flights under 0.4, 0.4 to 0.6, 0.6 to 0.9 and over 0.9 s. Real players mostly do not spend the time gained on going sooner. (Not a test: the long passes are different passes.)
- It checks out on one point: the mean hold is 2.44 s, inside the NBA's own 2.2 to 2.9.
- Its weakness: the catch is read off the ball's path. On our own games, where the truth is known, it reads the times **short**, by about 0.05 to 0.25 s. So compare it only with the same ruler on our games:

| The same ruler on our games (2 each, seeds 41 and 42), middle case | NBA | A | B | C | C that brakes |
|---|---|---|---|---|---|
| catch to pass gone, no dribble | 0.76 | 0.04 | 0.28 | 0.17 | 0.20 |
| catch to shot gone, no dribble | 0.80 | 0.24 | 0.60 | 0.48 | 0.44 |
| first thing one can see | 0.72 | 0.16 | 0.33 | 0.24 | 0.36 |
| the pass flew | 0.60 | 0.47 | 0.43 | 0.44 | 0.44 |

**No number found for:** a pass from a catch in a laboratory; how much of a decision is made during a pass's flight; anything measured on 5v5 with defenders except the tracking above.

## 2. Our game, played three ways

**How.** `tools/research/catch/inject.js` goes into a running copy of the game; `run.js` plays it. Everybody on one average build (as the night's games), IQ 100, `explore` 0, the same seeds. In A it only reads: seed 1 for 200 s gives the same log to the byte with and without it.

| | What it does | Games, 5v5 / 2v2 |
|---|---|---|
| **A** | main as it is | 30 / 30 |
| **B** | after every ball he gets: his reaction (0.18 s) plus his decision (0.14 to 0.26 s), then his first choice | 30 / 30 |
| **C** | the same need, counted from when the ball set off (a hand, the rim, the board or another body), but at least 0.2 s of hands. He has watched the others while it flew | 30 / 30 |
| **D** | C, but he settles it 0.2 s before he acts and does not look again (M99's second look is off for that pass) | 10 / 10 |
| **B brakes, C brakes** | the same, but he lets the stick go if his line takes him over a boundary | 20 / 0, 30 / 30 |

During the wait: over 2.5 m/s he keeps his line, with a dribble (M129's Spec); slower, he holds it, and shields it if a man is near.

**From the ball in hand to the first act one can see** (pass, shot, a start or a new direction; running on is not one):

| 5v5, s | A | B | C | D |
|---|---|---|---|---|
| all, middle (5% to 95%) | **0.00** (0.00 to 0.01) | **0.38** (0.33 to 0.44) | **0.20** (0.20 to 0.35) | 0.20 (0.20 to 0.35) |
| pass / throw-in / rebound / steal, middle | 0.00 / 0.00 / 0.00 / 0.00 | 0.38 / 0.38 / 0.38 / 0.39 | 0.20 / 0.20 / 0.20 / 0.20 | the same as C |
| pass that flew under 0.1 s | 0.00 | 0.38 | **0.32** | 0.32 |
| pass that flew over 0.3 s | 0.00 | 0.38 | 0.20 | 0.20 |
| catch to pass gone, no dribble | 0.08 | 0.47 | 0.31 | 0.32 |
| catch to shot gone, no dribble | **0.49** | 0.88 | **0.72** | 0.71 |
| under 0.1 s / 0.3 s / 0.5 s | 96 / 97 / 98% | 0 / 0 / 97% | 0 / 90 / 97% | 0 / 90 / 98% |

The curve by how he got it and how long it flew, all modes: `tools/research/catch/tables.md`. A's catch and shoot, 0.49 s, is faster than any group in part 1.

**What it does to the game.** Bold: the difference from A, seed by seed, is outside its 95% spread (games drawn again 400 times).

| 5v5 | A | B | B brakes | C | C brakes | D |
|---|---|---|---|---|---|---|
| points a possession | 1.17 | **0.78** | **1.06** | **0.97** | 1.21 | **0.91** |
| possession length, s | 7.8 | **6.9** | **8.7** | **7.3** | **9.0** | **6.9** |
| turnovers, per 100 possessions | 33 | **54** | **37** | **44** | 32 | **46** |
| carried out | 13.1 | **27.9** | **8.2** | **20.0** | **6.3** | 15.2 |
| poked away | 8.7 | **14.9** | **18.5** | **13.2** | **15.9** | **13.3** |
| pass taken | 7.2 | 6.5 | 6.4 | 6.7 | **5.4** | **13.5** |
| poked loose within 1 s of getting it, % of catches | 2.4 | **6.8** | **7.5** | **5.9** | **5.6** | **6.1** |
| shots soon after a catch (1.5 s) that are blocked, % | 1.7 | 1.5 | 2.1 | 1.9 | 1.7 | 1.9 |
| nearest defender as he first acts, m | 2.29 | **1.89** | **1.94** | **2.02** | **2.04** | **1.99** |
| dunks, % of shots | 34 | **26** | **25** | **25** | **27** | **31** |
| passes straight back, % | 39 | **43** | **44** | **43** | **44** | 39 |
| third man on the ball within 1 s, a game | 8.8 | **0.3** | **0.2** | **2.3** | **1.5** | **1.4** |

| 2v2 | A | B | C | C brakes | D |
|---|---|---|---|---|---|
| points a possession | 0.96 | **0.83** | 0.98 | **1.04** | 0.92 |
| turnovers, per 100 possessions | 35 | **45** | 35 | **29** | 36 |
| carried out | 7.8 | **21.8** | **13.5** | 6.8 | **15.3** |
| poked away | 11.9 | **20.4** | **17.9** | **18.7** | **15.4** |
| pass taken | 11.1 | **1.4** | **2.0** | **2.3** | **2.4** |
| poked loose within 1 s, % of catches | 5.5 | **12.7** | **9.0** | **8.4** | **7.9** |

- **Who gains: the defence,** by place (0.25 to 0.4 m nearer in 5v5) and by pokes. Not by blocks: no change in any version.
- **Where the points go in B and C: over the line.** Of men who get the ball at over 2.5 m/s, 6.6% carry it out within a second in A, 18.0% in B, 12.2% in C, 2.0% in C that brakes. Of slower men, 0.4 to 1.0% everywhere. The braking rule is mine and crude, with today's brakes; it was added after a first look at the numbers.
- **D is dear:** a settled pass is taken twice as often (13.5 against 6.7). Ten games.
- **Is the flight long enough?** Our passes fly 0.26 s in the middle case, shorter than the need (about 0.38 s). It covers the whole need in 27% of passes, and all but the hands' 0.2 s in 65%.
- **A slower head shows.** IQ 50 in C, ten games: middle case 0.32 s against 0.20, and 47% of first acts under 0.3 s against 90%. After a pass that flew under 0.1 s: 0.61 s. (Points fall to 0.74, but IQ 50 also judges everything else worse, and A was not played at IQ 50.)

## 3. Does it read? The same catch, drawn

**Standing.** 5v5 seed 1, 164.97 s: Blue 1 passes to Blue 3, 0.43 s in the air. One game up to the pass, then A, B, C.
![standing catch](../../../tools/research/catch/pictures/standing.png)
A: gone in 0.08 s; by 0.4 s Blue 2 has it and is letting it go. B: Blue 3 plainly has it, and shoots it himself after 0.9 s. C: he has it for 0.28 s, then passes to Blue 2, who holds it too and shoots.

**Running.** 5v5 seed 1, 451.48 s: Blue 4 catches at 6.9 m/s with a defender 0.8 m away.
![running catch](../../../tools/research/catch/pictures/running.png)
A: in 0.4 s the ball has gone through Blue 4 and Blue 2 and is in the air again. B and C: Blue 4 has it the whole second, running on with a dribble (in C it is poked away at 1.26 s).

- **Can you tell who has it?** In A, no: 26% of holds last under 0.3 s. In B, 4%; in C, 20% (most of them a pass at the first instant allowed).
- **Frozen?** No. Standing still (under 0.5 m/s) from the catch, 2 games each: 95% under 0.04 s in A, 0.44 s in B, 0.32 s in C; over 1 s: none. Counted over all games, 1.2% of men in C show no first act for over a second (1.3% in A); they are moving.
- Floor drawings only. I did not look at the bodies in the real page.

## 4. What would still look wrong

1. Everybody goes at the first instant allowed. C puts 90% of first acts under 0.3 s; the NBA has about 13%.
2. Running on into the line, if the wait is built as written.
3. The ball straight back to the passer: 39% in A, 43% in B and C, 27% in the NBA. A wait does not touch it.
4. Passes are shorter than real ones in time (0.47 against 0.60 s on one ruler), so there is less to see coming.

## 5. What I would change in M129's wording

| Now | Reads better as | Why |
|---|---|---|
| "Till then he keeps the line he was running, with a dribble if he has one" | "...keeps the line he was running, **unless it takes him over a boundary: then he brakes. The line is not news to him.**" | Without it, carried out goes from 13.1 to 20.0: over its own stop condition (a fifth) |
| "if the ball was in the air to him for longer than that time, he chooses [before]" | "**the time the ball was in the air counts towards it; he waits out what is left**" | As written it is all or nothing, and only 27% of passes fly that long |
| "not under 0.2 s, which the hands need" | "not under 0.2 s before he **starts** the throw; the wind-up (`passWindup`, 0.07 s) comes on top. **An estimate: no study of a pass from a catch was found.**" | 0.27 s in all; a pass from the hands takes 0.33 s |
| "on what he could see his reaction time before it came" | "on what he sees his reaction time **before he acts**; he has watched the others while it flew" | D, which settles it early, loses twice the passes. Today his first look is not late at all: `viewAll` starts an empty memory at the catch (`src/bot.js:409`), so he sees the floor as it is that instant |
| (nothing on when the flight begins) | "from the last hand, body, rim or board it came off" | a rebound is seen coming too |
| Pass line 2: "first moves under 0.2 s: 0" by `first-move.py` | "...a dribble that only carries on his run does not count" | that script counts any dribble; in C 48% of catches start one within 0.1 s, so the line would fail for a game that is right |
| "the middle case 0.3 to 0.5 s where he had not seen it coming" | keep; add "**about 0.2 s where he had**" | B 0.38, C 0.20 |

**A fault the wait would hide.** In 2v2 today a pass sent straight back at once is mostly lost: 91% when the first pass flew 0.1 to 0.2 s (107 cases), 61% at 0.2 to 0.3 (167), 34% at 0.3 to 0.4 (236), and 2% from 0.4 s (91). That cliff sits at the passer's own 0.4 s pause before he may catch again (`src/players.js:188`, checked in `src/teammate.js:128`); 5v5 clears the pause for a chosen receiver (`src/five.js:164`). That the pause is the cause is **my reading**, not tested. In 2v2 it is why B and C lose so few passes (11.1 to about 2), so part of what they gain there is not the thinking.

## Not checked

- 1v1. A person's game with or against these bots. The real page and the drawn bodies.
- D and IQ 50 in more than ten games; B that brakes in 2v2.
- Whether learned or re-tuned choices would win back what the wait costs: every weight is today's.
- The NBA files' licence is not stated; none of them is in the repo. The studies were read through a page reader, not line by line.

**Again:** `node tools/research/catch/run.js --game <copy of main after npm ci> --mode C --size 5 --seeds 1-30 --runon 1 --out FILE` (`--runon 2` brakes, `--iq 50`); one game a file named as `sum.py` says, then `python3 tools/research/catch/sum.py <folder>`. About 75 s a 5v5 game, 22 s a 2v2, on one core.
