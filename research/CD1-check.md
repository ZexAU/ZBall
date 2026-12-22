1. D1's main point holds: in the studies, better players are not quicker to react, they read and choose better. The game is built the same way. D1's numbers for the game are counted right: I recomputed the reaction, read and decision times for all five levels, and every one matches.
2. D1 says better players also decide faster. That holds only with a warning. Two studies I found myself saw no difference in speed between levels, only in how often the choice was right: German under-16 national team against a school class (84% against 57% right), and pro players against non-players judging which way a pass goes.
3. How early a defender reads a pass, level by level: neither D1 nor I found a number. A head fake slows a watcher by only 7 to 17 thousandths of a second. The game's bots do not read passes ahead at all yet.
4. Of five D1 sources picked at random: two hold up, two hold up with a warning, and one does not. The AlphaStar critique D1 cites looked at an earlier version of AlphaStar, not the final one D1 describes.
5. D1 missed one random draw: at every level, Hall of Fame included, whether a bot crashes the boards or gets back after a shot is decided by a random draw. Also, the random ±30% on decision time makes neighbouring levels overlap: a Rookie's fastest decision is quicker than a Pro's slowest.

# CD1: Check of D1 ("What separates a beginner from a pro, in a body and a head")

Status: finished 21 Dec 2026, about 1 hour. I played no games. The game values come from the code and from my script `levels-check/recompute.js`, which loads the game's own `src/tuning.js` and `src/botiq.js` and calls the `BotIQ` methods. I only counted; I did not watch anything.

## 1. The three values, found again from my own sources before opening D1's scripts

I picked the three values that shape the ladder most:
- (a) plain reaction time by level;
- (b) decision time by level;
- (c) how early a defender reads a pass.

What the game sets (`src/tuning.js`): `botDecide` 0.2 s (line 372, ±30% at random), `iqReadLag` 0.3 s (line 387), `iqDecideLag` 0.25 s (line 388), `iqDefLag` 0.2 s (line 389), `defReaction` 0.2 s (line 546). A bot's own reaction time is `react` 0.18 s (`src/bot.js` line 255), the same at every level. IQ does not make a bot read a pass ahead: anticipation covers loose balls only (`docs/iq-spec.md` component 15; `src/tuning.js` lines 396 to 399).

### (a) Plain reaction time by level
- **Rösch, Schultz & Höner 2021**, IJERPH, PMC7967709 (full text, Table 1 and the control test). Groups: German U16 national team (17 boys) against a school sports class (17, only 2 with club experience). On a general visual response-time test, elite 546.5 ± 53.8 ms against non-elite 578.0 ± 67.9 ms; t(32) = −1.50, p = 0.14, not significant. The paper does not say whether this is simple or choice reaction; at about 550 ms it is not simple reaction.
- **Nakamoto & Mori 2008**, Percept Mot Skills 106:163, doi 10.2466/pms.106.1.163-170 (PubMed abstract only). 20 basketball players, 24 baseball players and 13 non-athletes, all male university students. Both kinds of athlete were faster than non-athletes on simple and Go/NoGo reaction. Among basketball players, experience made no difference to Go/NoGo reaction. The ms values are in the paper; I did not read them.
- **Lin 2013**, Springer chapter, doi 10.1007/978-1-4471-4805-0_96 (snippet only, through web search). 10 high-performance against 10 ordinary basketball players: no significant difference on simple reaction; choice reaction differed, and more so as the task got harder. I have no numbers. Weak.
- **Result:** reaction time is about the same across players' levels, and non-players are slower than players. This agrees with D1. The warning: if Rookie stands for a person who does not play, a slower plain reaction would be real (Nakamoto & Mori), but I found no number for how much slower.

### (b) Decision time by level
- **Rösch 2021** (as above). Passing choice in 4-on-4 video seen from the point guard: right answers 83.99 ± 9.19% (elite) against 57.35 ± 18.16% (non-elite). Response time did not tell the levels apart (logistic regression b = −0.02, p = 0.99). It mattered only within the elite group.
- **Weigelt, Güldenpenning et al. 2017**, Psychon Bull Rev 24:828 (full text read, PDF from uni-wuerzburg.de). 16 basketball players (6 of them first-division Bundesliga, 14.1 years of play) against 24 soccer players and 24 non-athletes. Task: say which way a pictured player passes. Athletic expertise had no significant main effect on response time (p > .08). Errors were 1.1% overall.
- **Ryu et al. 2015**, JEP:HPP (author's archive PDF from Leeds Beckett, gaze-contingent video). Skilled players responded faster than less-skilled ones, the less-skilled being recreational with about 1.9 years of play: F(1,36) = 9.39 and 10.85. The ms values are in the figures; I did not read them.
- **Result:** studies disagree on whether better players decide faster. They agree that better players choose right more often. D1's first line ("quicker, about 0.1 to 0.27 s") rests on one study of 8 against 8 players (Vater 2024). D1 does report Rösch's null result in its body, but the five lines read more certain than the evidence. **Holds up with a warning.**

### (c) How early a defender reads a pass
- **Weigelt 2017** (as above). A head fake slowed the pass-direction call by 7 ms in non-athletes, 4 to 7 ms in soccer players, and 17 ms in basketball players, but only when the previous trial had no fake. Straight after a fake, the basketball players' effect was gone (−0.6 ms).
- **Wickemeyer, Güldenpenning & Weigelt 2024**, Psychol Res 88:2121, doi 10.1007/s00426-024-02010-2 (PubMed abstract). 25 non-basketball players watching a jump shot on video. The point of no return, after which they could no longer hold back their response, was 187 ms before release for the shot and 177 ms for a pump fake. This is a shot, not a pass.
- **Aglioti et al. 2008**, Nat Neurosci, doi 10.1038/nn.2182 (lab page and summaries). Elite players called a free throw in or out better than non-players from clips that ended before the ball left the hand. I did not find a clean ms-before-release figure.
- **Result:** I found no level-by-level number for how early a defender reads a pass. D1 says the same ("none found"). Agrees.

## 2. Five of D1's sources, picked at random

**Method.** I numbered D1's 47 distinct sources in the order they first appear in D1 (`levels-check/sources.txt`), shuffled them with mulberry32 seeded 20261221 (Fisher-Yates), and took the first five (`levels-check/draw.js`; result in `draw.out.txt`). The draw: #25, #22, #38, #41, #12.

| # | Source | What D1 says | What I found | Verdict |
|---|---|---|---|---|
| 25 | Lockie et al. 2014, IJSPP, doi 10.1123/ijspp.2013-0324 (PubMed abstract) | 10 semi-pro against 10 amateur; no difference when the cut direction is known, semi-pros 6% faster when reacting to a light; "fair evidence the difference is in reading and choosing, not in legs" | Abstract matches: 10 against 10, reactive cuts 6% faster (p = .036, .029), planned cuts did not tell the groups apart | **Holds up with a warning.** The cue was a lit gate, not a player's body. It shows faster choice reaction plus scanning, not reading basketball. "6%" is of the whole 10 m run, not a reaction time in ms. Very small sample. |
| 22 | Khoo, Dunham, Trienens & Sood 2002, AAAI SS-02-01 (full text, qrg.northwestern.edu) | "Add noise to what a bot senses, not to the result of its action" | The paper says this once, in passing: bots usually have perfect information, so you vary aiming skill by adding noise to their sensors. It does not argue for sensing noise over action noise. The paper is about cheap behaviour-based bots. It also cites Laird & Duchi 2000: decision time and aim drive how human a bot seems. | **Holds up with a warning.** The idea is in the paper, but D1 presents a passing remark as guidance. Under ZBall's rules that remark is itself dice. |
| 38 | Meyer et al. 2022, JSEP 44:127, doi 10.1123/jsep.2021-0149 (PubMed abstract) | 16 expert and 16 novice defenders in 1-on-1; experts look at the head, novices at the ball while the attacker catches and dribbles; both look at the ball at the shot; coaches teach "torso", neither group does it | Abstract matches on every point. It adds 4 national-level coaches interviewed, and that coaches value peripheral vision. | **Holds up.** |
| 41 | Gorman, Abernethy & Farrow 2011, Mem Cogn 39:894, doi 10.3758/s13421-010-0067-7 (PubMed abstract) | Experts and recreational players remember patterns "a step ahead"; experts also from bare diagrams, recreational players only from video | Abstract matches | **Holds up.** One caution about how D1 uses it: D1's table puts this under the game's "Anticipation", which in the code is loose-ball look-ahead only. Remembering where a pattern goes is a different task. |
| 12 | AI Impacts 2019, "The unexpected difficulty of comparing AlphaStar to humans" (page read) | After describing the final AlphaStar (camera view, 22 actions per 5 s): "Critics still found its burst speed superhuman (AI Impacts 2019)" | The article, dated 17 Sep 2019, studies the January 2019 matches against TLO and MaNa, before the final Battle.net/Nature version of 30 Oct 2019. It does not say "superhuman". It finds a speed edge big enough to matter in combat: AlphaStar topped 400 actions per minute in combat for 5 s 14 times, while pros it measured rarely passed 400 to 450 actions per minute in combat. | **Does not hold up.** The critique is about an earlier, less limited version, so "still" is wrong. The wording is also stronger than the source. |

## 3. The game numbers in D1

- **They match.** `levels-check/recompute.js` builds a `BotIQ` at each level and calls its own methods. Every timing value matches D1's `iq-values.out.json` (output: `levels-check/recompute.out.json`):

  | Level | See the defender (offence), s | See the handler (defence), s | Decide (mean), s |
  |---|---|---|---|
  | Rookie | 0.405 | 0.33 | 0.388 |
  | Pro | 0.33 | 0.28 | 0.325 |
  | All-Star | 0.27 | 0.24 | 0.275 |
  | Superstar | 0.225 | 0.21 | 0.238 |
  | Hall of Fame | 0.18 | 0.18 | 0.20 |

  Contest seen, clock and poise noise match as well. D1's line references hold where I checked them: `botiq.js` lines 99, 128, 138 and 147, `bot.js` lines 255, 344, 419 and 782, `DECISIONS.md` line 80.
- **Neighbouring levels overlap.** Decision time is `botDecide × (0.7 to 1.3)` plus the IQ lag (`src/bot.js` lines 344, 419, 782, 1286). That gives Rookie 0.328 to 0.448 s, Pro 0.265 to 0.385 s, All-Star 0.215 to 0.335 s, Superstar 0.177 to 0.297 s, and Hall of Fame 0.14 to 0.26 s. The ±0.06 s of jitter is larger than the 0.04 to 0.06 s step between neighbouring levels. I counted this; I did not watch it in play.
- **A random draw D1 missed.** Whether a bot crashes the boards or gets back after a shot is `this.crashing = Math.random() < rate` (`src/bot.js` line 418), at every IQ level. Flight read only shifts the odds (line 416). D1's list of where the IQ uses dice (its C5) leaves this out. Under "no dice where a body can decide" it belongs on that list.
- **A small format problem.** D1's `iq-values.out.json` starts with a text line, so it is not valid JSON; my script skips that line.
- **Size of the ladder against people.** I am comparing unlike measures, so this is weak. From Hall of Fame to Rookie the game adds 0.41 s to see-and-decide (0.38 s up to 0.79 s). The gaps I found between levels in people are smaller: Vater 2024 (in D1) 0.11 to 0.27 s; Rösch 2021 and Weigelt 2017 no significant gap. The one larger gap is Yu 2025 (in D1): 0.45 s, on busy scenes only. Whether Rookie stands for a non-player is still undefined, as D1 says.

## 4. What I did not check
- I played no games and watched nothing. Every game value is counted from code.
- Of D1's 47 sources I opened only the five drawn. Vater 2024, which carries D1's first line, was not drawn and not re-read.
- My own sources: Nakamoto & Mori 2008, Lin 2013, Aglioti 2008 and Wickemeyer 2024 from abstracts or snippets only. Ryu 2015's ms values sit in figures I did not read.
- I did not check DeepMind's "22 actions per 5 s" figure, or any other section B page except AI Impacts.

Scripts: `C:\Games\Claude\ZBallSwarm2\work\CD1\out\levels-check\` (`sources.txt`, `draw.js`, `draw.out.txt`, `recompute.js`, `recompute.out.json`).
