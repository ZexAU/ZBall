# I2: Passing and catching: what decides it in the world, and in ours

Brief I2 of the I briefs (21 Dec 2026). Game read and run from a fresh unpack of `ZBall-code-15955a0.zip`. Scripts in `passing/`.

## The five lines for CJ

1. In our game a long pass is today the *safest* pass: in 8 games, 1 of 149 passes over 7 m was stolen, against 19 of 403 under 5 m. Mostly because bots only throw a long pass when it's open, and our lane defender is too quick.
2. Our defender gets going about four times faster than a real body, so he covers about twice as much ground to a passing lane as a person could. A real defender standing more than about a metre off the line of a 10 m pass can't get a hand on it unless he read it early.
3. What decides a pass in the world, biggest first: how far the nearest defender is from the line, and how early he reads it; how fast the ball goes; how early the passer lets it go. Catching gets worse as the ball gets faster. Disguise (no-look, head fake) costs the reader about 20 to 60 ms, which is real but small.
4. All of these fit our rules with no dice: a pass's speed, how far off its aim it goes, how long the wind-up takes, how soon a defender starts and how far his hand reaches. Each is a number on a body or a ball.
5. The real world has hardly any good numbers on pass speed or pass accuracy. Pass speeds by kind, aim error against distance, and steal rates by pass length all have no source I could find. Those are the gaps to fill by measuring or by CJ's choice.

---

Detail for the Mediator below. Tags: **[S#]** is a source (list at the end). **[game]** is our code, with its place. **[run]** is a count from my scripts. **[mine]** is my own working from a sourced number. **[guess]** is a guess.

## 1. Ours, as it is (read in `src/`, counted in games)

### How a pass is decided today
- **Speed.** Every chest pass leaves at `P.passSpeed` = 13 m/s (`src/tuning.js:146`). The exceptions are a pass out of a shot, which is 0.62 of that (`passArms`, `src/tuning.js:149`), and a long pass to a person, which may go up to 1.3 × the least speed that reaches (`mateFlat`, `:303`). A bounce pass's speed is solved between 6 and 16 m/s so it arrives at waist height (`solveBounce`, `src/passing.js:79-95`). A lob is always 4.0 m/s forward and 6.5 m/s up (`lobSpeed`, `lobLift`, `:159-160`). No rating touches any of these.
- **Aim.** The ball goes exactly where it is aimed. That point is the receiver's committed plan point (`passTo`, `src/passing.js:98-125`). For bots that plan is `meetPlan` (`src/teammate.js:55`), which weighs run, meet and set by "safe", the seconds by which the nearest defender misses the ball (`icArrive`, `src/intercept.js`). There is no aim error anywhere and no `Math.random` in the pass.
- **Wind-up.** `passWindup` is 0.07 s (`src/tuning.js:153`). A bot's pass straight off a catch waits until `botPassHands` = 0.25 s after the catch (`:377`; `passWait`, `src/bot.js`). Both values are marked as estimates in the file.
- **Who may take it.** Nobody on defence may take a pass in its first 0.25 s (`defPassGrace`, `src/tuning.js:357`; `passLeaving`, `src/handling.js:50`). After that a defender takes it if the ball comes within his grab radius: 0.75 m for the man on the ball (`defSecureReach`), 0.55 m for the others (`HELP.grab`, `src/help.js:8`). The ball must also be under his standing reach plus 0.8 of his jump (`fivePassRead`, `src/five.js:118-150`). A body in the path bounces it (`fiveBounce`).
- **How a defender goes for a pass in flight.** A ball in the air counts as loose for the 5v5 chaser as soon as it leaves the hand (`fiveLoose`, `src/five.js:251`). He reads it for 0.6 × his `react` (about 0.11 s), then runs at `P.defAccel` = 30 m/s² up to his own top speed (`icChase`, `icArrive`, `src/intercept.js`; `fiveChase`, `src/five.js:271`). He does not read the passer's eyes or shoulders before the release. Before the pass, `offdef.js` scores "shutting a lane" as a place to stand (`odLane` 0.35, `src/tuning.js:488`).
- **Catch.** The receiver catches any ball that passes within `mateCatch` = 0.65 m (`src/tuning.js:300`) under 2.3 m. Pass speed doesn't matter and nothing about him does. His reaction is `meetReact` = 0.2 s from the passer's start (`:298`). M169 (hands out) and M170 (a pass there before his hands are up is fumbled: 0.15, 0.20, 0.25 s at handles 99, 75, 50) are written but not built (`mediator/TASKS.md:666`, `:745`). Their rule is in `docs/DECISIONS.md:81-82`.
- **Bot's read before throwing.** `fivePassRead` (`src/five.js:118`) flies the chest pass, then the lob, against every defender as an `icActor` and keeps the first that gets through. IQ blurs it through `laneMargin` (defenders seen slower and shorter). `fiveKeepsPass` reads it again at the release (M99). `passClear` (`src/bot.js:227`) scores room as metres short of being alone for the T seconds until he acts, using each opponent's own top speed (`botCover`).
- **Ratings that touch passing today:** none. `src/ratings.js` has no passing, steal, hands or vision rating. Only body size touches it, through reach and grab height (`bodySize`), and top speed through `ownTop`. Bot IQ (`laneMargin`, anticipation) touches only the bots' reads.

### What the games show [run]
`passing/pass-log.js`, IQ 100, 10-minute games, seeds 1 to 4 each. Live passes only (throw-ins left out). Distance is from the release to the receiver's place at the release.

| pass length | 5v5 passes | stolen | 2v2 passes | stolen | median flight (5v5) | passer's start to catch (5v5) |
|---|---|---|---|---|---|---|
| 0 to 3 m | 195 | 7 (3.6%) | 142 | 5 (3.5%) | 0.14 s | 0.23 s |
| 3 to 5 m | 208 | 12 (5.8%) | 182 | 4 (2.2%) | 0.28 s | 0.37 s |
| 5 to 7 m | 88 | 2 | 73 | 5 | 0.42 s | 0.50 s |
| 7 to 10 m | 72 | 1 | 3 | 0 | 0.57 s | 0.64 s |
| 10 to 14 m | 59 | 0 | 0 | 0 | 0.84 s | 0.92 s |
| over 14 m | 18 | 0 | 0 | 0 | 1.16 s | 1.23 s |
| all | 640 | 22 (3.4%) | 400 | 14 (3.5%) | | |

- **Every live pass bots threw was a chest pass.** Bounce passes showed up only at throw-ins, and no lobs were thrown in the 8 games. (Release speeds ranged from 3.5 to 14.4 m/s, from passes out of shots and throw-ins.)
- **Stolen passes are mostly thrown into a man who is already there.** In 5v5, passes with a defender within 0.5 m of the line at the release: 7 stolen of 63. 0.5 to 1 m: 8 of 217. 1 to 2 m: 7 of 287. Over 2 m: 0 of 73. In 2v2: 8 of 31, 2 of 72, 2 of 218, 2 of 79. Five 5v5 steals and six 2v2 steals came more than 1 s after the release, after the ball had come loose off a body. True lane jumps are rare.
- **Caught under 0.2 s from the passer's start** (M170 would fumble these): 54 of 618 in 5v5, 18 of 385 in 2v2. That's the same order as M170's own count (20 of 156 and 5 of 101).
- Not checked: whether the long passes are safe because bots throw them only when open (`fivePassRead` filters them) or because of the defender model. Both push the same way. Untangling them needs staged long passes into covered men, which I did not run.

### CJ's case, staged: a defender at the side of the lane [run, mine]
`passing/lane-race.js`. A chest pass of length D, with a defender standing `off` metres to the side of its middle. Seconds by which the ball beats his hand (positive means the pass gets by).
- **GAME** uses the game's own `icArrive` with its values: 0.1 s lag, `defAccel` 30, `defSpeed` 5.5, grab 0.75 m, plus the 0.25 s grace.
- **BODY** is a person as the sources have it. He starts 0.2 s after the passer begins, or 0.1 s if he reads the passer. He speeds up as v = 7 (1 − e^(−t/τ)) with 8 m/s² at the start (the game's own `docs/research/movement-realism.md`, its [S3]). His hand reaches 0.95 m sideways and takes 0.12 s to get there. **[guess]** for the arm: half a 2.0 m wingspan, and a fast hand at about the speed of a jab [S16].

Furthest a defender can stand from the line of the pass and still get a hand there first:

| pass length | GAME today | BODY, plain reaction 0.2 s | BODY, reads the passer (0.1 s) | BODY, ball at 10 m/s |
|---|---|---|---|---|
| 5 m | 0 m | 0 m | 0.96 m | 0.95 m |
| 7 m | 1.24 m | 0.95 m | 1.01 m | 1.00 m |
| 10 m | 1.90 m | 1.03 m | 1.18 m | 1.21 m |
| 14 m | 2.78 m | 1.29 m | 1.53 m | 1.72 m |
| 20 m | 4.10 m | 1.94 m | 2.29 m | 2.84 m |

- **Our defender covers about twice the ground of a body on a 10 to 20 m pass.** The cause is `defAccel` 30 m/s² against a body's 8 m/s² at the start. The game's own docs already call it "five times a human's" (`docs/physical-limits.md:312`). The 0.25 s grace hides this on short passes.
- **So does a long pass have worse odds by physics alone? Yes, but less than it feels.** The ball's flight grows with distance, so a man further off the line gets there. With a body's acceleration that's about 1 m off the line at 10 m and 2 m at 20 m. With our defender it's twice that. Reading the passer 0.1 s early gains the defender only about 0.15 to 0.35 m. A 10 m/s ball instead of 13 m/s gains him about 0.2 to 0.9 m. The full table, every case, is in `passing/lane-race.txt`.
- This is a closed-form race. It doesn't include a jump, a lunge step, bending, or a ball over his hands. Those are I9's and I3's.

## 2. The world, sourced

### Pass speed and release
- **No measured basketball pass speeds by kind were found.** I searched for radar and video studies of chest, bounce, overhead, one-hand and skip passes and found none with usable numbers. One paper gives 1.62 m/s for a chest pass (Ecuador, 7 guards). I rejected it: a ball that slow could not carry a pass.
- **Arms only, from distance throws [S9, S10; mine].** Elite young women, seated with trunk and legs strapped: 8.2 to 8.7 m (43 players, national high-school and college level) [S9]. Adult male seated basketball throw norms: average 5 to 5.9 m, elite over 8 m [S10] (the source of the cutoffs is unclear: low confidence). Backed out as a projectile from 0.9 to 1.2 m with no drag, that's about 6.8 to 8.6 m/s from the arms alone **[mine]**. The game's own note says arms alone give 62% of a whole-body overarm throw (`passArms`, after Toyoshima 1974). If that held for a chest pass, a stepping chest pass would be about 11 to 14 m/s **[mine, an extrapolation across throw kinds]**. Our 13 m/s sits inside that range.
- **Wheelchair basketball chest pass, 12 women:** 5.3 ± 0.5 m/s experienced against 4.4 ± 0.3 m/s inexperienced [S11]. That's seated with no legs, and probably not at maximum effort. The skill gap is about 20%.
- **Overarm ceiling:** elite male handball players throw a smaller ball (about 0.45 kg) at 22.7 to 26.3 m/s [S12]. A basketball pass is well under that.
- **Pass kinds in games:** two-hand chest 39.9% and one-hand bounce 11.2% of passes (U18 men, 150 games, Izzo and Russo 2011, via the review [S14]). The review also calls the one-hand bounce pass the faster pass [S14]. No numbers were given for that.
- **Release (execution) time:** experienced 16-year-olds' chest pass execution, from the catch to the release, was 19.3% shorter than novices' (8 against 8, IMU) [S13]. Raw seconds are not in the text. **No source was found for the absolute wind-up time of a pass.** The game's 0.07 s and 0.25 s remain estimates.

### Accuracy against distance, speed and pressure
- **Speed against accuracy [S18].** For throwing at a target: a slower throw is generally more accurate, the most accurate throw is a little faster than the least speed that reaches, and error grows with speed. This is a physics model of the arm with no human error sizes.
- **Pressure and fatigue [S14].** Passing accuracy fell with upper-body fatigue (Ahmed 2013, 24 U18 players), and choking raised turnovers in close games (Gómez 2015, 147 games). The review gives no sizes.
- **No source was found for aim error in metres against pass length.**

### The catch
- **Catching gets worse as the ball gets faster [S7].** 12 skilled catchers, a real ball: 97.5% caught at 40 km/h (11 m/s), 74.2% at 60 km/h (16.7 m/s). The hand began to move 39 to 71 ms *before* the ball was released, from watching the thrower. (That's one study, of hand catching, and not basketball-specific in its ball or two hands.)
- **The grasp window:** the hand has to close within about ±15 ms of the right moment at about 10 m/s (Alderson, Sully and Sheppard 1974, as cited in [S7]).
- **What the catcher needs to see:** the ball's growth in the eye 300 to 200 ms before contact is what times the hand's closing. Cutting the last 300 ms of view delays the close [S8] (Savelsbergh et al. 1993).
- **Our 0.2 s.** M169 and M170 use 0.2 s from the passer's start. [S7] shows catchers start their hands *before* the release when they can see the thrower. That fits a clock started at the passer's start. **No source gives a fumble rate against arrival time.** The 0.15 to 0.25 s spread by handles is the Mediator's number, not a measurement.
- **What makes a fumble in the world [mine, from S7 and S8]:** a ball faster than the hands can time (S7's drop from 97.5% to 74%), a ball seen late (screened, from behind), and hands not yet up. All three are times and speeds, so none needs a die.

### The defender going for the lane
- **When he starts.** Plain visual reaction for a whole-body response is about 0.2 s (the game's own `docs/physical-limits.md` and DECISIONS row 81 use 200 ms). In choice tests, players from agility sports were 160 to 190 ms faster than other athletes [S21]. Experts guess a throw's direction above chance about 400 ms before the release: 50% against 25% chance, handball, 10 experts [S15]. **Disguise:** a head turned the other way slowed people judging a basketball pass's direction by about 20 to 30 ms, and by up to 63 ms with a poorer view. Errors went from 1.1% to 4.7%. The effect did not fade with 450 trials of practice (16 students per experiment) [S1]. Experts were less fooled (early results only).
- **How fast he gets there.** A body's first push is about 8 m/s² and falls with speed (the game's own `docs/research/movement-realism.md`, its [S3]). That makes about 0.8 s to a 4.5 m/s jog. Closeout speed in the NBA fits distance to cover well (R² 0.81, SportVU), but the slope isn't given in the text [S6].
- **How fast the hand reaches.** **No study of a defender's hand into a passing lane was found.** The nearest is boxing: a lead straight punch takes about 45 ms, with the fist peaking at 6.3 to 7.2 m/s (16 men) [S16]. That's a hand at full speed with no ball to judge, so it's an upper bound.
- **A hand on it against a deflection.** **No source was found** for catching against tipping a pass by hand speed or contact.

### How often passes are lost in the NBA
- **About 279 passes a team a game** (Houston, 2024-25, tracking [S4]). Steals are 8.2 a team a game and turnovers 14.3 (league average 2024-25, pace 98.8 [S5]). **[mine]** If most steals come off passes, that's roughly 2 to 3% of passes stolen. Our 3.4% is in the same range, but the split of steals between passes and dribbles isn't sourced.
- **Deflections:** the league leader is 4.1 a game and a team 18.7 a game (2021-22, mid-season [S2]). The middle team was 14.2. In 2024-25 the leader was 6.1 and the top team 21.7 [S3]. A deflection is a touch on a pass or dribble that the offence may still recover.
- **Passes into a shot (SportVU, 2015-16, 15,479 assisted shots [S6]):** 1.3% turned over. That's 0.6% with an empty lane and 2.3% in a crowded one, almost 4 times the odds. The study measures crowding as the defenders near the line weighted by their nearness to the receiver. The average pass was 5.9 m. **This is the one sourced number for "traffic near the lane".**
- **No source was found for steal or deflection rates by pass length or by pass kind.**

### What separates good passers
- **Eyes:** expert players spend more of their looking on the free space by the defenders (29% against 17% of fixation time) and less on things that don't matter (15% against 30%). They choose more accurately and faster (24 experts against 24 novices, still pictures) [S17].
- **Faster release:** a 19.3% shorter chest pass execution [S13], and a 20% faster seated chest pass [S11], in the experienced.
- **Disguise:** head fakes cost the reader 20 to 60 ms [S1].
- **Leading the man:** no measurement found. Our `meetPlan` already leads every pass exactly.

## 3. Each variable: what it is in a body, its size, and what it could change in ours without dice

| Variable | In a body or rating | Size in the world (source) | What it could change in ours, no dice | Worth |
|---|---|---|---|---|
| Nearest defender's distance to the line, and his speed toward it | place and speed (exists) | lane crowding: 4× turnover odds (0.6% to 2.3%) [S6] | already in `icArrive`; fix his acceleration (next row) | **highest** |
| Defender acceleration and top speed into a lane | body: first push about 8 m/s² | our 30 m/s² is 4× [game docs]; covers 2× the ground [run] | `defAccel` (and `icFoes` P.defAccel) toward a body's curve, so long passes have a cost by physics | **highest** |
| When the defender starts: reaction, and reading the passer | a time: about 0.2 s plain; earlier from cues (above chance 400 ms before release [S15]) | each 0.1 s earlier: about 0.15 to 0.35 m more reach on a 10 to 20 m pass [run] | his start clock, set by a read rating or badge ("interceptor" starts sooner); starting from the passer's start, not the release | high |
| Pass speed | passer's strength and skill | arms only 7 to 9 m/s; whole body maybe 11 to 14 [mine]; 20% skill gap [S11] | `passSpeed` per passer (rating); a soft pass by choice | high |
| Release (wind-up) time | passer's skill | experienced 19% faster [S13]; absolute: none found | `passWindup` and `botPassHands` per passer; the defender's read starts at the wind-up | high |
| Catching against ball speed | receiver's hands | 97.5% caught at 11 m/s, 74% at 16.7 m/s [S7] | the hands' time (M170) also grows with ball speed; or the catch radius shrinks with speed | medium |
| Receiver's hands up in time | reaction about 0.2 s (DECISIONS), hands start before the release [S7] | grasp window ±15 ms [S7, citing Alderson 1974] | M169 and M170 as written | medium (already planned) |
| Disguise (eyes, head fake, no-look) | passer's skill | 20 to 60 ms on the reader [S1] | delays the defender's start clock by that much; costs the passer's own accuracy (none found) | low to medium |
| Aim error against distance, speed and pressure | passer's precision | none found; slower is more accurate [S18] | a fixed error by rating, aimed off the same way every time, and growing with distance, speed and a hand in his face. Predictable, no draw. **Needs CJ's choice: a fixed bias, not a spread** | medium, unsourced |
| Defender's hand reach and speed into the lane | wingspan (exists), hand speed | wingspan sets the reach; a hand at a punch's speed, about 7 m/s at most [S16] | grab radius from wingspan instead of the fixed 0.75 and 0.55 m; hand time from a hand speed | medium |
| Catch it or tip it | defender's hands | none found | whether a hand at the ball holds it or deflects it, by how square the hand is to the ball and the ball's speed (physics already has bodies and hands) | unsourced |
| Pass kind (bounce, lob, overhead, skip) | choice | chest 40%, one-hand bounce 11% of passes [S14]; speeds none found | bots throw only chest passes today [run]: let `fivePassRead` weigh the bounce and lob | medium (a bot gap, not a rating) |
| Grace after release (0.25 s) | none: a game rule | none | a body rule (his hands start where they are, at a hand's speed) instead of a flat window | low |

**Worth most, in order:** (1) the defender's acceleration into a lane, which today makes long passes nearly free. That's a body fix, not a rating. (2) When the defender starts: from the passer's start, sooner with a read. That's where an "interceptor" lives, as a time, not a percentage. (3) Pass speed and release time per passer: the passer's own say in how reachable his ball is. (4) Catching against ball speed, on top of M170.

**Pulls against the rules, for CJ:** aim error is the one place a die tempts. Every source treats it as a spread. A rule-keeping version is a fixed bias by rating and situation, the same every time. That is predictable, but a person could learn to "aim off". Whether that is wanted is CJ's call.

## 4. What I did not check
- How a person's pass (controller) differs from a bot's in these counts. Only bot games were run.
- Staged long passes into covered men in the real game, rather than the closed-form race.
- Whether a defender ever jumps for a pass in flight (jump reach) in the counts. The race leaves it out.
- The split of NBA steals between passes and dribbles. Play-by-play "bad pass" counts were not reachable.

## 5. Sources
- [S1] Kunde, Skirde and Weigelt (2011), "Trust my face: cognitive factors of head fakes in sports", *J Exp Psychol: Applied*. https://psychologie.uni-wuerzburg.de/fileadmin/06020300/Publications/Kunde_Skirde_Weigelt_2011_JEP_Applied_.pdf
- [S2] NBA.com, deflection leaders, 2021-22 to 11 Jan 2022. https://www.nba.com/news/dejounte-murray-fred-vanvleet-and-10-players-leading-nba-in-deflections
- [S3] Boydell and Pichardo (2025), "NBA Hustle: A Deep Dive", Bruin Sports Analytics. https://www.bruinsportsanalytics.com/post/nba-hustle
- [S4] PerThirtySix, Houston Rockets team passing 2024-25 (NBA tracking). https://perthirtysix.com/nba/team-passing/hou/2025
- [S5] Basketball-Reference, 2024-25 NBA season summary, league average row. https://www.basketball-reference.com/leagues/NBA_2025.html
- [S6] Supola, Hoch and Baca (2023), "Modeling the extra pass in basketball", *Int J Computer Science in Sport* 22(1); SportVU 2015-16. https://www.researchgate.net/publication/369087445
- [S7] Stone et al. (2015), *Experimental Brain Research*, catching a real ball against a video of the thrower. https://research.stmarys.ac.uk/1090/1/Stone%20et%20al%20%282015%29%20Experiemntal%20Brain%20Research.pdf
- [S8] Savelsbergh, Whiting, Pijpers et al. (1993), "The visual guidance of catching", *Exp Brain Res* 93. https://link.springer.com/doi/10.1007/BF00227789
- [S9] Maximum-speed warm-up and chest pass distance in female basketball players (43 players). https://pmc.ncbi.nlm.nih.gov/articles/PMC13075564/
- [S10] Topend Sports, seated basketball throw norms (cutoffs' origin unclear). https://www.topendsports.com/testing/tests/basketball-throw.htm
- [S11] Chest pass motion in wheelchair basketball by experience (congress abstract, 12 women). https://world.physio/congress-proceeding/differences-chest-pass-motion-wheelchair-basketball-depending-experience
- [S12] Wagner et al. (2011), *J Sports Sci Med* 10, citing Bayios and Boudolos 1998 for elite throw speeds. https://jssm.org/jssm-10-73.xml-Fulltext
- [S13] The Q-Pass Index (2021), *Sensors* 21(13):4601, 16 young men. https://www.mdpi.com/1424-8220/21/13/4601
- [S14] "The Basketball Pass: A Systematic Review" (2020), PMC7052720. https://pmc.ncbi.nlm.nih.gov/articles/PMC7052720/
- [S15] "Reading the future from body movements: anticipation in handball". https://eprints.whiterose.ac.uk/163995/
- [S16] Biomechanics of the lead straight punch of boxers of different levels (2022). https://pmc.ncbi.nlm.nih.gov/articles/PMC9798280/
- [S17] Visual search of basketball players by expertise (2023). https://pmc.ncbi.nlm.nih.gov/articles/PMC9876905/
- [S18] Venkadesan and Mahadevan, "Optimal strategies for throwing accurately" (2017). https://pmc.ncbi.nlm.nih.gov/articles/PMC5414278
- [S21] New reaction-time tests in agility and non-agility athletes, *J Sports Sci Med* 18:623. https://jssm.org/jssm-18-623.xml-Fulltext
- Rejected: a chest pass speed of 1.62 m/s (revistas.ug.edu.ec, 7 guards). It is impossible for a pass.

## 6. The scripts (`passing/`)
- `pass-log.js`: every pass in headless games, with its length, wind-up, flight, nearest defender to the line, and fate. `ZBALL=<unpacked folder> node pass-log.js --size 5 --seeds 1-4 --min 10 --out p5.jsonl`. About 100 s for a 5v5 game and 40 s for a 2v2 game.
- `lane-race.js`: CJ's case as a race between the ball and a hand, the game's defender against a body. `ZBALL=<folder> node lane-race.js`.
- `p5.*`, `p2.*`, `lane-race.txt`, `lane-race.json`: the outputs quoted above.
