# Research briefs for ZBall

Context for the researcher: ZBall is a physics-based basketball game (1v1 and 2v2, half and full court). Players have ratings 25-99 that map to real physical quantities (sprint speed, vertical, reach, strength, etc.). A rating of 99 equals the best real measured value for the best-suited body; height caps how high each rating can go. Animations are driven by procedural motion fitted to real motion-capture data. We need real-world numbers, with sources, to make the game behave like real basketball.

For every brief:
- Give numbers in tables, with units, sample sizes, and a source for every row (paper, dataset, NBA tracking page, combine database, or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side. Don't average them silently.
- End each brief with a short "what this means for a game model" section: the formulas or ranges you'd use.

You can do the briefs in any order. Brief 1 is the most urgent.

---

## Brief 1: Hand and ball positions during dribble moves (most urgent)

We need the real position of the hands relative to the ball during dribble moves, especially the crossover.

1. **Crossover:** for the receiving hand, where it is (relative to the shoulder and to the ball) at the push, at the bounce, at the top of the rise, and at contact. How early does the receiving hand get into position before contact? Is the palm on top of, beside or under the ball at contact?
2. The same for the between-the-legs, behind-the-back, hesitation and spin moves, where data exists.
3. **Dribble timing:** bounce frequency (dribbles per second) when stationary, jogging and sprinting, and the time from push to bounce to contact.
4. **Ball height at contact,** as a fraction of player height, in a normal dribble, a speed dribble and a protect dribble.

Sources we already know of: CMU motion capture (subjects 86 and 15 have no ball marker), and Liu and Hodgins 2018 (doesn't capture the ball). We need something that tracks the ball and the hand together: biomechanics papers, ball-marker mocap datasets, or frame-by-frame measurement of high-frame-rate video (at least 3 different players).

---

## Brief 2: Contested actions, or what decides who wins when two moves meet

We want contests decided by physics and ratings, not dice. We need real data on what decides each outcome.

1. **Steal attempts on the dribble:** the success rate of reach-in steals, and how it depends on ball exposure (ball on the far side vs near side), dribble height, defender reach and hand speed, and the handler's protect stance. Real steal and foul rates per attempt where tracked.
2. **Shot blocks:** the block rate as a function of the defender's standing reach and vertical against the shooter's release height, release time and the distance between them. Typical release heights and times for jump shots, layups and floaters. How much a hand in the face changes make percentage (closeout distance against FG%).
3. **Post-ups and box-outs:** how body mass and strength translate into displacement. Rebounding position won against size and strength. Any measured push forces.
4. **First step against lateral slide:** how much quicker an offensive first step must be to beat a defender. Real combine lane agility and shuttle times, and how they relate to blow-by rates.
5. **Animation against animation:** in which real situations does one move cancel or beat another? Examples: a spin move against a defender who has already cut it off, a hesitation against a closing defender, a jump-stop gather against a charge. Describe each as "move A beats move B when X" with the measurable X.

---

## Brief 3: Real shooting and possession stats to calibrate against

Our bots hit 13-19% from three and get stuck "forced to pick up the ball" in 30-40% of possessions. We need real benchmarks.

1. **Three-point percentage by defender distance:** wide open (6+ ft), open (4-6 ft), tight (2-4 ft) and very tight (0-2 ft), and catch-and-shoot against pull-up. NBA tracking numbers plus a few college or pickup-level numbers if they exist.
2. **FG% by shot zone and contest level:** rim, short mid, long mid, corner three and above-the-break three.
3. **Possession outcomes in half-court 1v1 and 2v2 / 3x3:** shots per possession, turnover rate, how often a ball-handler picks up the dribble without passing or shooting, and shot clock use. FIBA 3x3 stats are a good source.
4. **Shot release mechanics:** release angle, release speed, entry angle and backspin for made threes against misses, plus the left/right and depth error spread for a good shooter.

---

## Brief 4: Athletic limits by height (finishing the rating ceilings)

We already have sprint speed and vertical by height from the NBA combine. We still need:

1. **Quickness:** lane agility, shuttle run and reaction time by height. The record values.
2. **Strength:** bench press reps (185 lb) and body mass by height at the combine, plus any measured force or power values. The record values.
3. **Wingspan and standing reach** against height: the spread, not just the mean (for example, the 5th to 95th percentile at each height).
4. **Endurance or stamina:** any measured drop in sprint speed or vertical across a game.

For each, give the best ever measured at each height band (1.65, 1.75, 1.85, 1.95, 2.05, 2.15, 2.25 m) and the typical value.

---

## Files in this folder

- `research-briefs.md`: this file, the brief texts.
- `brief-1-result.md`: Brief 1 result (hand and ball positions in dribble moves).
- `brief-2-result.md`: CJ's "Brief 2: Starting, stopping, turning and cutting" (Claude Doc, 15 Dec 2026, exported as markdown
  unedited on 16 Dec for M1). It is a different brief from "Brief 2: Contested actions" above, which has no result yet.
- `brief-3-result.md`: Brief 3 result (real shooting and possession stats).
- `brief-4-result.md`: Brief 4 result (athletic limits by height).
- `brief-5-rig-sandbox.md`: Brief 5 (the rig sandbox).
- `motion-brief-9-result.md`: motion brief 9 result, "stops, plants and small adjustments" (Claude Doc, exported as markdown
  unedited on 16 Dec for M2). Motion briefs 9 to 11 are written in `mediator/TASKS.md` ("Research brief texts"); motion briefs
  1 to 8 are the sandbox's, in `tools/anim-sandbox/zball-research-all-briefs.md` on `Animation`.
- `motion-brief-10-result.md`: motion brief 10 result, "reading intent from the stick" (Claude Doc, exported unedited, M2).
- `motion-brief-11-result.md`: motion brief 11 result, "mocap clip catalogue" (Claude Doc, exported unedited, M2).
