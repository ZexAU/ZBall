# 26 check: one against one, both men of the new kind

For CJ, in five lines:
1. Most of the data holds up. Its 20-minute numbers come back when run again, and my own attacker gives the same order: today's 1v1 4% by, way (a) 39%.
2. "(a) and (b) are equal" holds only for the researcher's own bot. Against my attacker the guard is passed 39% of the time in (a) and 25% in (b).
3. The missing comparison: the new attacker against today's guard. With a made-up person holding L2 he gets by 4% there, 16% in (b), 62% in (a). So (b) is not shown to be better than today's guard.
4. The "96% against 8%" for a person with L2 holds in its order, not in its size. The 8% becomes 37% when that made-up person's stick is turned the way the game reads it under L2.
5. Two things run through the guard in both ways: a run-up from far out, and running straight into his chest. Nobody with real hands has steered it yet.

Written by the checker, 24 December 2026. Main at 81b8db19b8d95314cc8edbe53689de661c2266de, with the researcher's `patch.py` on a copy. My scripts and rows: `work/26-checker/`.

**Order of work.** I steered the page, wrote my sticks and ran my own numbers. Then I opened the researcher's measuring scripts. To build the page and run anything I had to read `patch.py`, `duel.js`, `page.html` and `build-page.py` first, and the data file gives the letters away at its end, so I was not blind to which letter is which.

## 1. What I saw on the page

I steered through a made-up Xbox pad in Chromium with WebRTC taken away: a still every 0.13 s, the stick either held one way or worked by my script. It is the page built from the repo, not the one inside claude.ai. All seven buttons did what they say. The only load error was a file from outside that I had blocked. Sheets: `work/26-checker/films/`.

- **Guarding, H (a), LT held** (`def-H-l2.jpg`): he bends until his back is nearly level, then goes down almost on all fours when the ball man reaches him. He moves at 0.3 to 2.5 m/s while the ball man goes by at 3 to 4.8. He gets up only once he is beaten. It looks like a man who has fallen, not like one who guards.
- **Guarding, G (b), LT held** (`def-G-l2.jpg`): upright, arms out, chest to his man, in front all the way to the rim at 4 to 5 m/s. This looks like guarding. His legs fold and cross under him in a few stills, and the two bodies overlap in the picture.
- **Attacking, H** (`atk-H-hold.jpg`): the bot guard starts with his back nearly level before anyone has touched him, then stands up, turns and runs beside me about 2.3 m off.
- **Attacking, G:** the guard squares up, turns and runs beside me, 1.0 to 1.7 m off.

## 2. My own numbers

"By him" is the data's rule, counted by my own code. It agrees with the count in the game copy to within three rounds in every cell.

**Bot guards, my attacker for both colours, sides changed** (ten ways past in turn; he shoots only near the rim or late). The first three rows are two batches together, 30 minutes.

| | By him | By him for 0.25 s or more | Blue / red attacks |
|---|---|---|---|
| (a) | 39% (132 of 336) | 40 rounds | 40 / 38% |
| (b) | 25% (83 of 327) | 19 rounds | 22 / 29% |
| New attacker, today's guard | 20% (70 of 342) | 8 rounds | 22 / 19% |
| Today, 20 minutes | 4% (7 of 196) | 3 rounds | 4 / 3% |

(a) against (b) is 14 points, about four times its spread. (b) against today's guard, 5 points, can be chance.

**A made-up person guards, the game copy's bot attacks,** 8 minutes each.

| Guard | L2 held near | L2 never | L2 only against a slow man | L2 held, stick let go |
|---|---|---|---|---|
| (a) | 62% (53 of 85) | 24% (24 of 101) | 49% (43 of 87) | 100% |
| (b) | 16% (13 of 83) | 28% (23 of 82) | 13% (11 of 83) | 100% |
| Today's guard, new attacker | 4% (3 of 84) | 25% (20 of 79) | not run | not run |
| Today's guard, today's attacker | 66% (63 of 96) | 56% (50 of 90) | 40% (37 of 92) | 100% |

- Today's attacker is much harder to hold than the new one, so the last row says little about the guard. The row above it is the fair one to set beside (a) and (b).
- In (a), standing 1.9 m off instead of 1.4 brings 62% down to 38% (30 of 80).
- L2 with the stick let go holds nobody in any way, today's included.

**A made-up person attacks, the bot guards,** 6 minutes a cell.

| His way past | (a) | (b) | Today |
|---|---|---|---|
| Plain | 28% | 18% | 2% |
| Stop | 38% | 47% | 2% |
| Change of hands | 52% | 33% | 0% |
| 180 | 21% | 21% | 15% |
| *Not named by the researcher:* | | | |
| Run-up: back out a second, then full speed | **58%** | **52%** | 22% |
| Walk at him, then burst | 57% | 31% | 3% |
| Straight into his chest | 28% | 45% | 3% |
| Fake to one side with the stick, go the other | 48% | 53% | 10% |
| Side to side every half second | 39% | 11% | 2% |

About 50 to 80 rounds a cell: under about 16 points can be chance. The run-up is the clearest: he was past for a quarter second or more in 56% of the rounds in (a), 40% in (b) and 18% today. All rows: `sums.txt`. A wide run round him told me nothing: my stick took it out of bounds.

**A slip of mine, put right:** in my first batch four tricks were never made in (a), because my stick waited 1.2 s and the round was decided by then. The rows for stop, hands, 180 and the fake above are from the second batch (`soon-*`).

**Meetings** (`meetme.js`, way (a), equal weight, 12 starts, the rounds where the ball was taken left out). Speeds just after the touch, 0.3 s and 1 s later.

| | Met | Ball man, m/s | Guard, m/s |
|---|---|---|---|
| Both run, told | 6 | 0.7, 0.9, 4.4 | 0.7, 1.5, 4.2 |
| Both run, not told | 8 | 3.6, 4.4, 4.7 | 3.6, 4.4, 4.7 |
| Into a standing man, told | 9 | 1.1, 2.4, 4.2 | 1.0, 1.3, 0.2 |
| Into a standing man, not told | 6 | 4.4, 5.1, 4.8 | 0.0, 0.5, 0.1 |

**The knock on clean main:** given 4.85 m/s inside the step, the ball has 0.02 at its end with the new man, 4.85 with today's.

## 3. Table by table

| In 26-data.md | Verdict | Why |
|---|---|---|
| Switched off, it is today's game | **Holds up** | `regression.js --node` on the patched copy: same as baseline. I did not repeat `newman-check.js` |
| What the recordings hold | **Holds up** | `pool-look.js` run again: 3.2, 12.2, 3.6, 0.8 s |
| A person attacks, the bot guards | **Holds up, with a warning** | The sums are right, and both ways far above today is right. Which trick beats which way is not settled: mine come out in another order |
| A person guards, the bot attacks | **Holds up in its order only** | See 4.1 to 4.3 |
| His feet; where his chest points | **Holds up, with a warning** | The printed numbers match the raw lines and rows. One run of 2 minutes a way for the feet; not rebuilt |
| Bodies that meet | **Holds up, with a warning** | Mine agree on told against not told. The three things he is told were only ever switched together, so nobody knows which are needed |
| Heavy against light | **Holds up, with a warning** | Matches the raw table. Five starts a cell, and the ranges overlap |
| What came loose | **Holds up** | Adds up from the four raw lines. A count over 6 and 8 minutes, bot against bot |
| The knock on main | **Holds up** | Rebuilt, and the line in `src/loop.js` is as described |
| Three more places on main, read | **Holds up** | I read `src/loop.js:20`, `src/handling.js:272` and `src/dribble.js:148`: they say that |
| Is it fair | **Holds up, with a warning** | See 4.4 to 4.6 |
| What broke; cost | **Not checked** | I saw the bodies overlap on my stills. Arm lengths and seconds I did not measure |

## 4. The warnings

1. **The made-up person does not steer as he means to.** With L2 held near his man the game re-reads the stick in a frame that turns round the ball man (`defStanceStick`, `src/defender.js`). `person.js` sends plain directions. I turned his stick the way the game offers (`defStanceInput`) and ran the same seeds (`persfix.js`):

   | By him | As in the data | Stick in the L2 frame |
   |---|---|---|
   | (a) | 96% (101 of 105, repeated exactly) | 88% (106 of 121) |
   | (b) | 8% (10 of 122) | 37% (34 of 93) |
   | Today's guard, new attacker (not in the data) | 15% (20 of 132) | 13% (17 of 126) |

   A real person feels the frame turn and corrects for it, so the truth is likely between the columns. That is a guess.
2. **"Today, L2 held near: 41%" is not a guard being beaten 41% of the time.** Half of those 202 rounds last 0.51 s or less, because the guard takes the ball at once (120 of 202). In all 82 other rounds the attacker got by. It also has today's attacker, so it cannot be set beside (a) and (b).
3. **The made-up guard never jumps at a shot.** `person.js` waits for `ctl.state === 'shot'`, a state the game does not have. It is so in every row alike.
4. **(a) equal to (b) is true for one bot.** See part 2. The data says "within the spread" for its bot, which is right, but it is not a finding about the two ways.
5. **"By him" is mostly a moment.** In (a) only 40 of 132 last a quarter second, in (b) 19 of 83, partly because he picks the ball up near the rim just after. Read it as "got level and a bit past", not "left him behind".
6. **The 20 minutes of way (a) were run on an earlier `duel.js`.** The final file gives other rounds on the same seeds, but the same answer: by him 36% (109 of 306), ball loose 52% instead of 59, on the rim side at the shot 90% instead of 80, points 69 instead of 61. I repeated one seed of (b) and one of today, and both files came out identical.
7. **Points for 100 rounds change with the attacker.** The data has (b) at 93 and today at 74. With my first batch it is 48 and 67. Don't choose a way by them.
8. **The new attacker brings most of the change.** Today's guard goes from 4% to 26% (data) or 20% (mine) when only the attacker is new.

## 5. Not checked

The page inside claude.ai, real hands on a pad, fouls, tiredness, other sizes, arm lengths, cost, `glide.js`, `newman-check.js`. No other topic's findings were seen.

## Against the conclusion

Written after the part above was pushed; only then did I open `26-conclusion.md`.

| Its answer | Does the data support it |
|---|---|
| Way (b) before way (a) | **Yes.** With L2 in every version of the made-up person, and with my attacker between bots too |
| (b) is "the only one that stays in front when a person guards with L2" | **No.** Today's guard against the same new attacker was never put beside it. There he is passed 4% (my person) or 13 to 15% (the researcher's), where (b) has 16% and 8 to 37% |
| With L2 the two are far apart, 8 and 96% | **Far apart, yes; those sizes, no.** Mine 16 and 62%; the researcher's own person with his stick read right 37 and 88% |
| Not holding L2 in (a) does better | **Yes.** Mine 24% against 62%. In (a) the button hurts, and without it (a) is as good as (b), 24 against 28% |
| Between bots the two are level | **Only for that bot.** Mine: 39 against 25% |
| In (b) the change of hands gets by most | **Not settled.** With my sticks the run-up, the fake and the stop did better than it |
| (a) starts half a second late and slides at 2 m/s against a man at 4 | **The speed, yes:** I saw the same on the page. The half second is not in the data |
| (a) fails for want of backwards recordings; no setting got round it | **A fair guess, and it says so.** The recordings are that short. But standing further off helped in both our runs |
| Tell the search three things | **Yes, as a set.** Nobody tried them one by one |
| His feet cope with a bump | **In the measured slide, yes.** Not in the look: he goes down nearly on all fours |
| Weight counts, about two and a half times | **Yes** for the run into a standing man, on five starts |
| A hand may take the ball when the game's poke would; no leap | **Yes** |
| It comes back to the dribbler too easily | **The counts, yes.** "Too easily" is taste, and the reason given is a guess |
| The new attacker is the bigger part of the unfairness | **Yes, strongly.** Mine: 4% to 20% from the attacker alone, 20 to 25% from guard (b), which can be chance |
| Red and blue come out alike | **Yes.** The one odd pair, 32 against 21%, is 22 against 19% in mine |
| Mend the lost knock first | **Yes.** Rebuilt on clean main; with the change in place the regression games are unchanged |

**What I would change in the order of steps.** Step 2, today's guard against the new man, is more than a stop on the way. On these numbers it holds him at least as well as (b), with less new code. So let CJ steer that first, and build (b) only if its running looks better to him. Before step 6, put the run-up and the straight run into the chest into the tests: both ways lose to them, and the researcher's bot never does either.
