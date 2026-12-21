# CI12: does what I12 says about nerve hold up?

**For CJ, in five lines**
1. I12 holds up: what it says about the hot hand and about choking matches what I found on my own, from the same and from other papers, and every game file and line it names says what it says.
2. The hot hand is real but small in real games: about 2 points on a free throw after a make, about nothing on NBA jump shots once shot difficulty is counted. It is bigger, about 5 to 13 points, only in drills and the 3-point contest, where every shot is the same. I12 gives the low end of that last range, so read "small" as "small in games".
3. Choking holds up as I12 says: about 3 points off NBA free throws in the last 30 seconds of a close game, 5 to 10 in the very last seconds, none when the game is tied. Nobody has shown a "clutch" player who gets better.
4. One thing to know: when I re-tested I12's 120 bot games another way, the bots do lean slightly "hot" when you count layups (about 3 points, unlikely to be pure chance), not just "faintly". Jump shots show no streak, as I12 says. Nobody has tested why.
5. Its advice, a bot "heat check" and wider bot release spread under pressure, with no make-chance bonus, still fits your rules. But the second idea widens a random draw, and I12 says so itself. It is your call.

## Part 1: found again, before opening I12 (written 21 Dec, before reading I12-nerve.md or nerve.zip)

### Hot hand after the bias correction
| Setting | Size | Who, how many | How sure | Source |
|---|---|---|---|---|
| Controlled shooting, same spot, no defence (GVT's own Cornell data, re-analysed) | +13 percentage points after 3 makes vs after 3 misses (raw GVT figure was +3) | 26 Cornell players, 100 shots each | SE 4.7 pp, p < .01 | Miller & Sanjurjo, "Surprised by the hot hand fallacy?", arXiv 1902.01265 (summary of the Econometrica 2018 paper) |
| NBA Three-Point Contest | about +8 pp, bias corrected | 33 players, 28 years | p < .01 | same paper, its account of Miller & Sanjurjo's 3-point contest study |
| Same 3-point contest, by location | effect is at the same rack only; moving spot removes it | contest 1986 to 2019 | no number on the page I read | Lantis & Nesson, J Sports Econ (WFU news, 6 Nov 2023) |
| Same controlled data, stricter tests | only one shooter is clearly non-random; much bigger data sets needed to say how big | four shooting experiments | strong caution | Ritzwoller & Romano, Rev Econ Stud 2022 (abstract) |
| NBA games, field goals, after shot difficulty (SportVU) | +0.53 pp per extra make in the last four shots; 2.1 pp per unit of their "heat" index | 43,475 shots, 2012-13, 15 arenas | SE 0.95 pp on the index, p < .05 | Bocskocsky, Ezekowitz & Stein 2014 |
| NBA games, field goals, all controls | about 0 (bounded between -0.05 and +0.3 pp); 3 in a row is -0.6 pp | 2.07 million shots, 12 seasons | SE 0.1 to 0.2 pp | Lantis & Nesson, NBER w26510 |
| NBA free throws | +2.1 pp after making the last one; +4.5 pp after four in a row | 516,699 free throws | SE 0.1 pp; 1.2 pp for the streak | Lantis & Nesson, NBER w26510 |

**My reading:** the hot hand is real where the shot is the same every time (practice, free throws, the contest rack): a few points in games at the line, up to about 8 to 13 points in uncontrolled practice estimates that carry wide error. In live field goals, once shot difficulty is held, it is near zero to half a point a make. Players and defences react to it (harder shots, tighter defence), which eats it in game data.

### Free throws late in close games
| Window | Fall | Who, how many | How sure | Source |
|---|---|---|---|---|
| Final 30 s of a tight game | NBA -3.1 pp; WNBA -5.8 pp; NCAA men -2.1 pp (NCAA women not significant) | >2 million free throws, 2002 to 2013 | significant except NCAA women | Toma, J Sports Econ 18(6) 2017, abstract |
| Final seconds of very close games | -5 to -10 pp; none when tied in the final 15 s; worse for weak shooters and on the second shot after a miss | NBA 2002-03 to 2009-10 | journal abstract | Cao, Price & Stone, J Sports Econ 12(3) 2011 |
| Final minute, margin 2 or less, Spanish ACB | guards 81.6 to 73.9 (-8); centres 69.4 to 54.5 (-15); forwards about 0 | 234 shots, 104 games | small sample (centres 58 shots) | Gómez-Ruano et al., J Hum Kinet 2018 |
| Crowd size rather than the clock | about -0.8 pp per point of attendance share when the home team trails by 1 to 6 | 504,657 NBA free throws | SE 0.34 pp; IV on weather | Böheim, Grübl & Lackner, IZA DP 11761 |

**My reading:** about 2 to 3 points on average in the last 30 seconds of a close NBA game, 5 to 10 points in the tightest last seconds, more for poor shooters, none when the game is tied.

Not checked: the full text of Cao, Price & Stone (its PDF link now redirects to an unrelated gambling site, so I did not open it), consistency between games, and clutch field goals.

## Part 2: I12 against my own findings

| I12 says | I found | Verdict |
|---|---|---|
| Cornell data corrected from +3 to +13 points (SE 4.7) | same, same source | **Holds up** |
| The per-shooter method is biased by about 8 points for 100 shots, k=3, p=0.5 (its simulation -7.89) | my own simulation, 100,000 shooters: **-7.93** (`nerve-check/ms-bias-check.py`) | **Holds up** |
| NBA free throws +2.1 after a make; field goals about 0 | same paper, same numbers | **Holds up** |
| Free throws "+4.5 after 3 or 4 makes"; field goals "-0.5 to -0.6 after 3 or 4 makes" | the paper's +4.5 is for four in a row; its field-goal streak terms run -0.6 to -1.1 by table (Tables 9, 12, A4) | **Holds up with a warning** (wording loose, sizes right) |
| 3-point contest +3.0 to +4.0 (dynamic panel), 5.2 to 5.9 plain | the same paper gives those, and also 6.5 after three hits; Miller and Sanjurjo's own contest estimate is 6.5 there and about +8 in their summary. Ritzwoller and Romano (GVT data) find only one shooter clearly non-random | **Holds up with a warning:** I12's line "+2 to +4 where the shot is the same each time" picks the low end; 3 to 8 is fairer for the contest, and the +13 rests largely on few shooters |
| Bocskocsky et al.: +0.5 points per extra make in four | same (0.53) | **Holds up**. Its "+0.57 ft further" and "+1.4 points more likely to take the next shot" I did not check |
| Choking: NBA -3.11 in last 30 s (Toma); -5 to -10 in final seconds (Cao, Price, Stone); none when tied | same | **Holds up**. "Mostly when trailing by 1 or 2" is not in the abstract I read; I could not open Cao's full text (its PDF link now goes to a gambling site) |
| Böheim et al. crowd effect, about 5 points per 10 points of capacity, figures inconsistent | same, same inconsistency | **Holds up with a warning** (I12 gives the warning itself) |
| Gómez et al.: centres 69.4 to 54.5, guards 81.6 to 73.9 | same | **Holds up with a warning** (234 shots; I12 says weak) |
| A clutch player who gets better: none found | I found none either | **Holds up** (absence; I searched less widely than I12) |

## Part 3: five of I12's sources, picked at random
Picked with `nerve-check/pick5.py`, seed 20261221, from the 24 entries of I12's source list (output `pick5.out.txt`): 2, 3, 15, 18, 22.

| # | Source | What I12 says it says | What it says | Verdict |
|---|---|---|---|---|
| 2 | Ritzwoller and Romano, arXiv 1908.01406 | GVT-size data lack power against small streak effects; much bigger data needed | Yes: the experiments "do not have sufficient power to detect what would be realistic alternatives"; "substantially larger data sets are required". Also: in GVT's data only one shooter (no. 109) is clearly non-random, which I12 does not say. Published Rev. Econ. Studies 89(2) 2022; I12 dates it 2021 (the arXiv version) | **Holds up with a warning** (leaves out the one-shooter finding) |
| 3 | Lantis and Nesson, NBER w26510 | FT +2.1 (2.4 without first FTs); about +4.5 after 3 or 4; FG about 0; 516,699 FTs, 2,074,501 FGs; J Sports Econ 22(6) | all yes; the published version is J Sports Econ 22(6) 639-677 (2021); +4.5 is for four in a row; the paper's own season range differs between abstract and tables | **Holds up** (small wording warning above) |
| 15 | Wilson, Vine and Wood 2009 | Quiet eye 34% shorter under threat, about half a second; FTs 68.6% to 50.5%; lift 869 vs 829 ms, no difference | yes, all, from the full text: 10 male university players; lift and extension did not differ by threat (p .33, .39) | **Holds up** (small lab study, as I12 says) |
| 18 | Harris et al., elite tennis | 658,068 points, 2016-19 Grand Slams; highest pressure 1.75x unforced errors; error after error OR 1.20, worse under pressure | abstract: "more than 650,000 points", 12 Grand Slams 2016-19, OR 1.2 (1.17 to 1.23), pressure and prior errors multiply. The 1.75x I could not see (the PDF would not load; the abstract gives no ratio) | **Holds up with a warning** (1.75x unchecked) |
| 22 | Push Square, MLB The Show attributes | Batter Clutch is weighed against the pitcher's clutch with runners on; no detail published | yes, word for word in meaning, nothing more | **Holds up** |

## Part 4: the game claims, re-read in the unpacked 15955a0
All checked at the file and line I12 gives, and all **hold up**: the jump-shot roll (`src/shooting.js:270`), `makeChance` with no clock, score, crowd or streak term (`src/shotmodel.js:111-126`), the layup roll (`src/finishing.js:541`), the streak counter that only feeds a call-out (`src/scoring.js:26`, `src/fx.js:498`), bot composure in `execSd` (`src/botiq.js:105`, `P.iqTiming` 1.8 at `src/tuning.js:381`), the Gaussian (`src/bot.js:184`), fouls off by default (`src/tuning.js:430`), and the two doc lines. A search of `src/*.js` for clutch, nerve, streak, scoreDiff and pressure finds only the call-out.

## Part 5: I12's bot games, re-tested another way (counted, nothing watched)
I did not re-play the 120 games; I re-used I12's shot log (`nerve/shots.jsonl`, 5,981 shots, no free throws). Instead of I12's after-make vs after-miss hit rates, I compared "made minus the game's own chance" on the next shot after a make and after a miss, same player and game. Because the chance is known, this test has no Miller-Sanjurjo bias. Null: every shot redrawn from its own chance 2,000 times (`nerve-check/retest.py`, output at its foot).
- **Jump shots, blocks out: +1.1 points, inside chance (32% of redraws as high).** Agrees with I12: **holds up.**
- **All chance-carrying shots: +3.3 points without blocks (3.7% of redraws as high), +3.6 with them (2.7%).** Layups alone: +6.5, not significant on 238 pairs (12%).
- I12 called this "a faint lean hot" (its tests: 3.5% and 8%). My test puts it a little firmer. **Holds up with a warning:** it is a real-looking lean of a few points in the bot games, from layups and their finish, of unknown cause. I12's guess (the same defender beating the same finisher all game) is untested, as it says. It does not touch the game's rules: no code reads earlier makes, so whatever it is, it comes out of the play, not a streak term.
- Late and close: I12 found no choking, and the code has no term that could make it. **Holds up** (I did not re-count it).

## Part 6: the proposals, against the rules
- **A, the heat check (a bot belief, no dice):** stands on behaviour, the best-supported part of the hot hand. Fits "bots get abilities, never numbers to reach". **Holds up.**
- **B, wider bot release spread under pressure:** sized from Toma and Cao, which hold. I12 says itself it widens an existing random draw. I agree with that warning. Also note: the jump shot is already decided by a roll (`src/shooting.js:270`), so a wider timing spread changes the chance that roll uses, not a body. **Holds up with a warning.** Your choice.
- **C to E** are marked by I12 as guesses or not recommended; nothing to check.
- The "dice in disguise" list matches the rules and what I found; nothing on it holds up in the research as a body effect.

## What I did not check
- Lonsdale and Tam, Kostrna, Pelechrinis et al., Eppel et al., Goldman and Rao, the clutch blog, Tian et al., and the game pages other than MLB The Show: not opened.
- Bocskocsky's behaviour numbers (+0.57 ft, +1.4 points).
- Cao, Price and Stone beyond the abstract.
- I did not re-play any game or look at anything on screen.

## My sources (part 1 and checks)
- Miller and Sanjurjo: https://pdf.arxiv.org/pdf/1902.01265
- Lantis and Nesson, w26510: https://www.nber.org/system/files/working_papers/w26510/w26510.pdf ; published: https://econpapers.repec.org/RePEc:sae:jospec:v:22:y:2021:i:6:p:639-677
- Lantis and Nesson, w29468: https://www.nber.org/system/files/working_papers/w29468/w29468.pdf ; WFU news: https://news.wfu.edu/2023/11/06/hot-hand-is-real-but-theres-catch/
- Ritzwoller and Romano: https://arxiv.org/pdf/1908.01406 ; https://ideas.repec.org/a/oup/restud/v89y2022i2p976-1007..html
- Bocskocsky, Ezekowitz, Stein: https://carolynstein.github.io/files/papers/hot_hand.pdf
- Cao, Price, Stone: https://ideas.repec.org/a/sae/jospec/v12y2011i3p231-252.html
- Toma: https://econpapers.repec.org/RePEc:sae:jospec:v:18:y:2017:i:6:p:539-559
- Gómez-Ruano et al.: https://pmc.ncbi.nlm.nih.gov/articles/PMC6006545
- Böheim, Grübl, Lackner: https://docs.iza.org/dp11761.pdf
- Wilson, Vine, Wood (full text): https://ore.exeter.ac.uk/repository/bitstream/handle/10871/9606/
- Harris et al.: https://ore.exeter.ac.uk/repository/handle/10871/125808
- Push Square: https://www.pushsquare.com/guides/mlb-the-show-25-all-player-attributes-and-terminology-explained

## Scripts (`nerve-check/`)
- `pick5.py` and `pick5.out.txt`: the random pick of five sources (`python3 -I pick5.py`).
- `ms-bias-check.py`: the Miller-Sanjurjo bias, re-derived (-7.93 points).
- `retest.py`: the bias-free residual re-test of I12's bot shot log (`python3 -I retest.py <I12 nerve/shots.jsonl>`), its output at the foot.
