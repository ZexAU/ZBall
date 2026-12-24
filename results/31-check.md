# 31 check: one against one, third round

For CJ, in five lines:
1. Backing in on L2 is mended against the bot, as the data says. But not if you let L2 go for a moment every second: then you still get from 7.4 m to about 2 m in 6 seconds.
2. The help for a person who runs without L2 does not hold up as a gain for everyone. It helps one who comes late (passed 44 times in 100, with help 23). One who already runs ahead of his man gets passed more with it: 3 in 100 without, 34 with.
3. The memory does work. The data says the guard is as far off at the fifth fake as at the first, but the rounds were numbered one off. In the right order he comes nearer from fake to fake.
4. The block from behind is real: with the old guard my chaser got nothing, with the new one he does. But you must jump at the right moment, and it is a narrower one than the table shows.
5. The guard gives less ground for a short start, 0.56 m where he gave 1.15. For a start of 0.4 s there is hardly a gain.

Written by the checker, 24 December 2026. Main at 81b8db19b8d95314cc8edbe53689de661c2266de with the researcher's `patch.py` on a copy. My scripts, rows and films: `work/31-checker/`; the sums are in `sums31.txt`.

**Order of work.** I steered the page and wrote my own tests, then opened the researcher's measuring scripts while my long runs were still going. To build the page I had to read `patch.py`, `duel3.js` and `page.html` first, and the data gives the letters away, so I was not blind. All men who steer here are made up. No real person played.

Names as in the data: **old**, **most** (no trust, no memory), **no memory**, **all**. On the page: N is old, M is most, O is all.

## 1. The page

Built from the repo and opened in Chromium with WebRTC taken away and a made-up Xbox pad. I read the published page's list of files: the sums of `index.html` and of the new and changed files I compared are those of my build. 18 films, six for each letter, up to 16 stills each (`films/`), lower view. Each letter really has its own switches on.

**What I saw**
- **N, backing in:** he turns round and walks ahead of me to the rim, exactly what CJ described.
- **M and O, backing in:** chest to my back, his arms at my sides, and he stays there. In this film I came from 7.3 to 6.1 m (M) and to 6.4 m (O) in 4.8 s. It looks like a post-up.
- **M, L2 let go for 0.3 s in every second:** he keeps his chest to me but goes back each time. From 7.3 to 2.1 m in 4.8 s.
- **Running straight past him:** M and N look alike. Both turn and run. With O I lost the ball in that film.
- **Guarding on L2:** the three letters look the same.
- **Guarding by running, jumping at his shot:** in all three films I got no block. With N and O I was too far away by the time I jumped, with M I stood at his side and the shot was only contested. The new hand went out only with O, too late.

`node tools/regression.js --node` on the patched copy: same as baseline.

## 2. My own numbers

**Backing in, a bot guards** (16 rounds a line, seeds 901 and 902, 6 s; metres from the rim, middle values)

| How | old: from, to | most | all | back turned, old / most / all |
|---|---|---|---|---|
| Straight | 7.6, 0.1 | 5.9 | 6.4 | 68 / 0 / 0% |
| 40 degrees to one side | 7.7, 1.2 | 5.3 | 5.6 | 59 / 0 / 0% |
| Side to side every 0.8 s | 7.4, 1.1 | 4.2 | 4.3 | 69 / 0 / 0% |
| **L2 let go 0.3 s in every second** | 7.4, 0.2 | **1.9** | **2.3** | 60 / 1 / 1% |

- The switch "faces him" alone stops the turning (1%) but not the walk: 0.1 m from the rim after 6 s. The chest does that. Same as the data.
- Walking at him without L2, half stick: the old guard turns his back to that man too (68%), the new one does not. All lose the ball there nearly every time.

**Backing in, a made-up person guards** (16 rounds a line). By him = 0.3 m nearer the rim for a quarter second.

| The person | old: to the rim after 6 s, by him | most | all |
|---|---|---|---|
| L2, goes back to his place | 0.2 m, 16 | 0.4 m, 0 | 0.4 m, 0 |
| L2, lets the stick go | 0.5 m, 16 | **0.5 m, 15** | **5.3 m, 1** |
| L2, leans on him | 0.2 m, 16 | 2.0 m, 16 | 1.9 m, 16 |
| Runs, no L2 | 0.4 m, 13 | 0.6 m, 9 | 0.7 m, 10 |

**A small start** (16 rounds a line, 1.3 m apart, bot guards; middle values)

| Push, then | old: guard gave, widest gap | faces him + trust | all |
|---|---|---|---|
| 0.2 s, stick back out | 1.15, 2.88 m | 0.56, 2.06 | 0.56, 1.96 |
| 0.2 s, stick let go | 0.81, 1.73 | 0.45, 1.37 | 0.43, 1.34 |
| 0.4 s, stick back out | 1.81, 2.53 | 1.6, **2.68** | 1.7, **2.68** |
| 0.4 s, stick let go | 1.76, 1.75 | 1.7, 1.73 | 1.65, 1.70 |

- Believing less did not cost him a drive. I also tried: start, stop, go again past him; start, back, go; and going at once. Nobody was by him for a quarter second in any of these, 64 rounds a guard. The man did lose the ball more often when he stopped and went again.

**The fake by hand, five in a row** (60 shots a line, seeds 921 and 922; I run at him for at least half a second, so I am nearer at the pull than the researcher's man)

| Stick | Guard | Free | Gap at the let-go | Gap by try, 1 to 5 |
|---|---|---|---|---|
| across | old | 27% | 1.69 m | 1.63 1.65 1.67 1.80 1.70 |
| across | most | 3% | 1.24 | 1.15 1.08 1.32 1.03 1.39 |
| across | no memory | 0% | 0.99 | 1.16 0.91 0.95 1.06 0.82 |
| across | all | 0% | 0.91 | 1.11 0.77 0.91 0.91 0.72 |
| back | old | 100% | 2.47 | 2.45 2.49 2.51 2.52 2.51 |
| back | most | 80% | 2.58 | 2.78 1.84 2.58 2.25 2.62 |
| back | no memory | 62% | 2.13 | 1.91 1.66 2.20 1.98 2.21 |
| back | all | 10% | 1.31 | **1.62 1.45 1.33 1.30 1.26** |

**A person who runs without L2** (three seeds of 240 s, 115 to 167 rounds a cell; everything else as in O). Passed for a quarter second, at help 0, 0.5 and 1:

| The person | page's bot attacks | my mixed attackers |
|---|---|---|
| Good: guesses 0.35 s ahead, 1.4 m before the man | **3, 17, 34%** | 30, 34, 37% |
| Late: the same, sees all 0.45 s late | 44, not run, **23%** | 48, not run, 42% |
| Lazy: moves his stick three times a second | 63, 66, 54% | 67, 64, 63% |
| Runs straight at the man | 48, not run, 47% | 60, not run, 63% |

- A cell is good to about 9 in 100 either way. The good person's 3 to 34 is far outside that and came out in all three seeds (3 5 3 against 33 30 40).
- Goals of all rounds, page's bot, help 0 and 1: good 58 and 61%, late 51 and 51, lazy 37 and 52. **In no line did the help lower the goals.**

**The block from behind** (10 rounds a cell; I keep my place behind the man until I jump; delay after the game has begun the shot). Old guard: **0 in all 300 rounds.** With the new block (most):

| Place behind him | 0.2 s before | 0 s | 0.1 s | 0.2 s | 0.3 s |
|---|---|---|---|---|---|
| Beside him | 0 | 4 | 2 | 0 | 3 |
| 0.7 m, a little to one side | 0 | 9 | 5 | 3 | 0 |
| 1.0 m | 0 | 10 | 0 | 0 | 0 |
| 1.4 m | 0 | 0 | 0 | 6 | 9 |
| 2 m | 0 | 0 | 0 | 0 | 0 |

**Whole rounds, my mixed attackers, a bot guards** (seeds 911 to 913, 135 to 146 rounds): lost the ball at least once: old 21%, most 28%, all 56%. Passed for a quarter second: 1, 1 and 0%. Goals: 22, 20 and 21%.

## 3. Table by table

| In 31-data.md | Verdict | Why |
|---|---|---|
| Switched off, it is today's game | **Holds up** | Same as baseline |
| What the switches do | **Holds up** | Read in `duel3.js`, the numbers are the ones in the code |
| 1. Small start | **Holds up, with a warning** | See 4.4 |
| 2. The fake, first table | **Holds up in its order, with a warning** | See 4.3 |
| 2. The fake, 1 to 5 | **Does not hold up** | The rounds are numbered one off. See 4.1 |
| 3. Backing in, the bot | **Holds up, with a warning** | His script gave me the same numbers again, and mine agree. See 4.2 |
| 3. What the man does after 2 s | **Holds up as far as I looked** | Read against his output only |
| 3. Backing in, a person guards | **Holds up, with a warning** | See 4.5 |
| 4. Help for a person who runs | **Holds up with a warning, as a table. Not as a gain in general** | See 4.6 |
| 5. The block, staged | **Holds up, with a warning** | See 4.7 |
| 5. The block, whole rounds | **Holds up as far as I looked** | Counted again from his printed sums, not rebuilt |
| Whole rounds, both sides | **Holds up, with a warning** | "All" the same (56, his 54). "Most" 28 in mine, 38 in his: the ball is lost more, but how much more is open |
| The page | **Holds up for what I tried** | Letters, sides, view and new round. I did not try the log or the camera again |

## 4. The warnings

1. **The fifth fake is really the first of the next five.** `five.js` writes the number on a round before it counts on, so every round carries the number of the one before. I ran his script with one more line that reads the count at the pull: rounds marked 5 were round 1, with an empty memory. His own rows, put in order (`relabel.py`):

| Stick, guard | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| across, all | 1.32 | 1.20 | 0.93 | 0.87 | 0.86 |
| back, all | 1.82 | 1.36 | 1.48 | 1.25 | 0.95 |
| across, no memory | 1.24 | 1.44 | 1.39 | 1.25 | 1.30 |
| back, no memory | 1.80 | 1.78 | 1.64 | 1.78 | 1.68 |

   So "at the fifth he is as far off as at the first, I did not find out why" is wrong. He learns, and it goes on to the fifth. 19 to 28 shots a cell, but mine for "back, all" shows the same fall. The totals in the first table are not touched by this.

2. **The free ride is not quite gone.** The chest works only while L2 is down (seen 0.2 s late). In the 0.3 s without L2 he gives ground as to any man who comes. Nobody tested that.
3. **"79 before, 23 now" is on no letter.** 23 is the guard with trust and without memory. The page has M (41%, straight back 74%) and O (15 and 38%). And how often a fake frees the shot hangs on how near the man is when he pulls: 79% in his test, 27% in mine, for the same old guard.
4. **Trust helps for a very short start only.** At 0.4 s he gives nearly as much as before, and if the man keeps going back out the gap gets as wide as before.
5. **For a person the chest depends on what he does.** The one who goes back to his place loses 7 m, as before. The one who leans is passed 16 of 16 times. The best thing is to let the stick go, and in my rounds that held only with O. With M, the same person was at the rim after 6 s and passed 15 of 16 times. The data gives only the "all switches" number. I did not find out why trust or memory matters there.
   Also in the researcher's output but not in the data: when the man backs in for 2 s, steps away and shoots over a person on L2, 14 of 14 went in with the old rules, and with the new 14, 13 and 14 of 14. That made-up person never jumps.
6. **The help pulls to its own place, not to the person's.** Whoever is behind is helped, whoever is already right is pulled off it. That reading is mine; the numbers are above. The data's own "cut" man shows no gain either (34, 30, 34%). The page has the help at 1 in M and O and no slider, so CJ cannot turn it off by itself. The brief asked for one at 0 in the test; that exists only in the scripts.
7. **"0.6 to 1.5 m behind" is where the chaser was put, not where he jumped.** From 3.8 m on he runs in at 7 to 8 m/s, so he is nearer when it counts: 0.63 to 1.3 m in his output. For one who jumps from 1.4 m, 0 and 0.1 s are too early; from 1.0 m, 0.1 s is already too late. 72 of 80 is a good case, not the usual one. And the hand through the man is still no foul; the data says so.

## 5. Not checked

Real hands on either side, the page played inside claude.ai, a real pad, Firefox, the camera and the saved log on this page, whose the ball is after a block, other weights and strengths, fouls, a man who sprints at 7 m/s (the brief asks for it; the data has no numbers on it).

## Against the conclusion

Written after the part above was pushed; only then did I open `31-conclusion.md`. (After opening it I put right one line about what I saw in the block films.)

| Its answer | Does the data support it |
|---|---|
| Take the chest turned to a slow man, and the ground held when you back in | **Yes, for the bot.** But "no longer gives way in the post" is not true for a man who lets L2 go for 0.3 s in every second: he is at about 2 m after 6 s. That wants mending before it goes into the game |
| Take the block from behind | **Yes.** The old guard got 0 of 300 in mine |
| "It may be too good": from 1.5 m, a full step, he gets nearly all | **Half of it.** 1.5 m is where he was put. At the jump he was nearer, and in mine the moment is narrow. I would not weaken it (the 2 m/s) before CJ has tried it |
| Believing a start only as far as seen gives half the ground | **Yes for 0.2 s, hardly for 0.4 s** |
| It makes the fake by hand work far less often; decide by feel | **Yes.** But no letter shows trust without memory, so CJ cannot feel that one by itself: M has neither, O has both |
| Straight back, most of it comes from trust and memory | **Yes.** Mine: 100, 80, 62 and 10% free for old, most, no memory, all |
| Across, about half comes from facing him | **In the data, yes.** In mine nearly all of it does (27 to 3%) |
| At the fifth fake he is as far off as at the first | **No.** The numbering was one off (4.1). In the right order he is nearest at the fifth |
| So the memory is not ready, leave it out | **One of its two reasons falls away.** The other stands in the data: 22 and 23% of the fakes ended with the ball lost, 9 and 7% without memory. In my own fakes nobody lost the ball, so that is open too. The memory deserves another look, not a no |
| A person: let the stick go is best, leaning is worst, going back gives the ground away | **Letting go is best only with all switches on.** With M he is passed 15 of 16 times |
| The man slides off to one side because nobody corrects sideways for the person | **A likely reason,** from two rounds he traced. Not measured. It does not say why M and O differ so much |
| The running help helps the late one and not the one who guesses ahead | **The first, yes. The second is too kind:** my good person was passed 3 times in 100 without and 34 with it |
| Start with it at half | **Not supported.** At half my good person was still passed more, 17 against 3, the lazy one was not helped, and goals fell for nobody in mine. I would keep it out of the first step, or at 0 with a slider, until CJ has felt it by itself |
| The price is steals, "nearly three times as often"; mend the poke, not the facing | **More steals, yes.** The three times is from one seed (12 in 97 rounds against 34 in 96). In mine the ball was lost in 28 of 100 rounds against 21 with M, and 56 with O. So most of the price may come with trust and memory together, not with facing. Which of the two, nobody has measured over enough rounds |
| How sure | **Fair, but for the running help** ("fairly sure" for a late person holds; for others it can hurt) |

**What I would change in the next steps.** Facing, chest and block first, as it says, with the chest kept for a moment after L2 is let go. Then the short start on a letter of its own. The running help last, by itself, with a slider. And count the steals again with trust alone and memory alone.
