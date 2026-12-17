# Blind review responses

Replies to `brief-blind-review.md`, each kept as received, with this room's check of it. When several are in, a
comparison table goes at the top.

## Comparison (3 reviews: Gemini, Opus, Duet)

| # | Claim (short) | Gemini | Opus | Duet |
|---|---|---|---|---|
| 1 | Pickup plus-minus measures own value | Likely false | Likely true, with limits | Partly true (value is not additive at 91% usage) |
| 2 | Band model squeezes tendencies | Likely true | Likely true of the model | Likely true (suggests softmax choice) |
| 3 | Threat, not a cap, fixes hero ball | Likely true | Partly true | Partly true (also a usage-efficiency trade-off, fatigue) |
| 4 | 31% close makes push 70% threes | Likely true | Likely true | Likely true (a diagnostic, not a finding) |
| 5 | Personality small per game | Likely true | First half true | Partly true (overall r about .07; second half unknown) |
| 6 | IQ as chosen minus best | Likely false | Sound in principle, circular here | Partly true (needs an independent value model) |
| 7 | Soft caps balance builds | Likely false | Unknown | Unknown (payoffs decide, not costs) |
| 8 | Growth from reps alone | Likely false | Likely false | Likely false |
| 9 | Drift spreads styles | Likely true | Risk true, cause unproven | Likely true |
| 10 | 30,000 players enough | Main effects only | Yes | Partly (model has about 143 fields, not 50) |
| 11 | Calibrating to NBA averages | Likely false | Legitimate as calibration only | Partly true (calibrate cells, use the average as a check) |
| 12 | Hints, full personality, exact badges | Likely true, personality risky | Partly true | Partly true (full personality leaks potential) |

**All three agree:**
1. Most of run 1 is the rules read back: prices, the near-zero tendencies and personality, John A and John B, the style
   spread. None are findings yet.
2. Fix the real game's measurement first (early meter releases, the 14% missing attempts, free throws). The
   three-point league result inherits those bugs.
3. Hero ball must be fixed before any price means anything; threat is the right kind of fix but not the only cause
   (also: efficiency should fall as usage rises, usage should tire a player, passes should be valued for the advantage
   they start).
4. Growth needs a practice channel independent of touches, diminishing returns, damped tendency drift, correlated
   potential; Opus and Duet add exits (cut, injury) and random breakouts and busts.
5. Soft caps alone do not guarantee balance; only a tournament of builds measures it, and a mild counter cycle is
   normal (Opus, Duet).
6. The sheet should show a sample size or range on every measured number, add shot quality against shot making, and
   not show personality as exact percentiles up front (CJ's depth on demand, stat-sheet observation 5, fits).
7. Sizing personality from r = .15 to .2 is the weakest safeguard: a correlation with level, not a per-game growth
   effect (Duet: the overall effect is nearer .07).

**Method additions across the three:** a dummy field (Gemini); null worlds with personality or tendencies shuffled
(Duet); held-out real targets never tuned to; predictions written before each run; joint sensitivity analysis (vary all
rules at once); loop gain and amplification ratio; twin runs to test for chaos (Duet); an input and output ledger
(Duet); a mark on every sheet number saying measured, setting or derived (Duet).

**Decided by CJ on the yardstick question:** CJ (17 Dec 2026, after the three blind reviews): "i believe using the NBA as our baseline and sounding board is the right decision, then we may concious changes that favour fun and build creativity". The NBA is the baseline for every system; changes for fun and build creativity are deliberate departures, written down as such.

**New points only one reviewer raised:**
- Duet: the simulator borrows the real game's base rates and its prices may then tune the real game: a loop across
  engines. Anchor both to an external reference and never tune one only from the other.
- Duet: values learned in 5v5 may not carry to 1v1 and 2v2 (on-ball defence and speed matter more with fewer players).
- Duet: realism and balance pull apart; decide which yardstick each system answers to (a question for CJ).
- Opus: let potential be partly earned (work rate, training), since hidden potential is a large hidden die.

## Review 1: Gemini ("Hydrogen"), 17 Dec 2026

### This room's check

**Did it engage?** Yes. It uses the brief's numbers (31% against 46%, usage 91%, ±0.36, 179 of 188), disagrees with five of
the twelve claims, and marks its own estimates. It also noticed that the claims list was wrapped badly and reassembled it.

**Where it is right, and it changes our view:**
- Claim 11 (calibration): partly right. We solve make rates **per zone**, not to one aggregate, so "calibrate by zone"
  is already done. Its real point stands: the NBA's per-zone averages include the NBA's mix of contests within each zone.
  Our league has far fewer wide-open shots (about 10% against 25%), so matching the zone average bends the make curve
  by contest. The fix is to calibrate by zone **and** contest band.
- Circularity: ratings dominating value, personality near zero, tendency drift spreading styles and John B outgrowing
  John A all follow directly from the rules we wrote. Agreed; observation 4's input/output rule covers this, and these
  are inputs read back.
- Claim 1: random teammates remove the confound of who plays with whom, but not interaction effects (a player's value
  next to a 91%-usage star). Fair: pickup values are value in that engine's pickup soup.
- Claim 6 (IQ as chosen minus best): sound inside a simulator that knows the true values, not in a real game, and it
  mixes in risk preference and anything the value model leaves out. Agreed; in the game it needs the game's own value
  estimates and a caveat.
- Claim 7: soft caps change prices, they do not guarantee balance; only measurement shows it. Agreed (observation 2
  already plans to measure).
- Claim 8 and the career tests: growth needs practice (a floor for unused skills), damping on tendency drift,
  injury and late-bloomer variance. Useful and concrete.
- Additions worth taking: a **dummy trait** (a field that does nothing) in every regression as a negative control;
  out-of-range sanity runs; usage Gini and tendency spread by season as early warnings of runaway loops; build-balance
  measures from competitive games (pick rate against win rate, an entropy or concentration index of builds, a win-rate
  matrix between build types to detect cycles, a check for builds beaten everywhere).
- Its priority matches the Mediator brief: fix the real game's three measured problems first (wide-open shots released
  early, 14% of attempts missing from the box score, twice the free-throw rate).

**Where it conflicts with CJ's decisions** (CJ to judge):
- It would cut IQ to 4 to 6 fields and tendencies to 12 to 16 on the sheet, and hide personality numbers. CJ has said
  "ideally, we see everything. i love stats" and decided personality is shown in full (Q6). A middle way: a short
  player-facing view, with the full numbers one click deeper.

**Where to be careful with it:**
- Some sources look shaky or vague: "Cranjis McBasketball analyses" (not a source we can check), "fivethirtyeight CARMELO"
  and "BBall-Index" named without specific pages. Its "2 to 5% of role players become all-stars" is marked as its own
  estimate. "Average NBA career about 4.5 to 5 years" is a widely repeated figure but needs a primary source before use.
- Claim 4 detail: it says rational bots should abandon 3 to 10 feet almost completely; in our run the remaining twos are
  mostly rim shots (70% in that zone), which it allows for. Consistent.

### As received

### 1. Verdicts on the Twelve Claims

*(Note: Line wrapping in section 8 split the 12 claims into 26 numbered lines; they are reassembled below.)*

| # | Claim | Verdict | Confidence | Reasoning |
| --- | --- | --- | --- | --- |
| 1 | Pickup pool net pts/100 measures a player's own value with little bias | **Likely false** | High | Randomising teammates removes collinearity, **not** interaction bias. In a hero-ball engine where the best player eats 91% usage, a low-usage star's value is suppressed by an even higher-usage teammate, while a bad player with a 91%-usage star gets carried to 0% usage (pure spacing/defence). It measures marginal value *in a pickup soup of random builds*, not in real team contexts. |
| 2 | In the IQ-band model, tendencies matter little for good-IQ players | **Likely true** | High | This is an algebraic consequence of the rule: if high IQ reduces noise and tightens the tolerance band around the argmax expected points, two high-IQ players with opposite tendencies still pick the same option almost every beat. Identity disappears unless the band is wide, tendencies bias the perceived EV directly, or the "best" option varies with context (body, stamina, matchup). |
| 3 | Hero ball is caused by static defence; a threat-and-attention model is the right fix | **Likely true** | Medium | In the real NBA, defences bend toward primary creators (help, blitzes, gap shading, traps); that is why even peak Kobe/Harden/Luka cap around 35–40% usage and why assists exist. A hard usage cap is an ugly hack. However, threat alone won't fix 91% usage unless off-ball spacing, passing, and stamina/fatigue *also* penalise repeated isolation. |
| 4 | At 31% close-range make rate (vs 46% NBA), optimal bots shoot ~70% threes | **Likely true** | High | Arithmetic check (my own estimate): 31% on a 2-pointer is **0.62 points per shot (PPS)**; even a 33% three-pointer is **0.99 PPS**—nearly a 60% premium. Rational EV-maximising bots should actually abandon 3–10 ft almost *completely*, not just down to 30% of shots; the only reason it stopped at 70.5% threes is likely residual noise or a rim/layup option above 3–10 ft. |
| 5 | Personality has little single-game impact; real weight is in development, burnout, fouls, climate | **Likely true** | Medium | In sports psychology, broad traits (e.g., Big Five) predict long-term adherence, training volume, and resilience better than single-game box scores (consistent with the meta-analysis scale of *r* ≈ .15–.20 cited in your brief). The gap is **clutch/composure and foul trouble**: in real basketball, tilt/frustration shows up *within* a game via turnovers, bad fouls, and defensive lapses—not just over a career. |
| 6 | Measuring IQ as "EV(chosen) − EV(best available)" is sound | **Likely false** | Medium | It is a clean *engine* metric if you have true oracle EVs, which real basketball never does—and it systematically confuses **risk preference, fatigue, and model error** with IQ. If the engine's EV model omits body, hot hand, clock/score leverage, or the future value of keeping teammates engaged, a smart pass-first player gets graded as "low IQ" for skipping a marginally better shot. |
| 7 | Soft body caps prevent both a single dominant build and rock-paper-scissors | **Likely false** | High | Soft caps change the *price curve*; they do not guarantee an interior equilibrium. Almost every competitive build-point game (NBA 2K MyPlayer, RPGs, MOBAs) uses soft caps or tiered costs, and still converges to 1–3 meta builds once players solve the highest value-per-point ratio—or oscillates in RPS counters if hard counters (e.g., reach vs jump shooting) aren't tuned delicately. |
| 8 | Growth from reps alone produces believable careers (including John A/B) | **Likely false** | High | John A/B already broke your hypothesis, and for an obvious reason: in the NBA, on-ball reps *do* accelerate overall creation (think James Harden leaving OKC for Houston, or Jalen Brunson leaving Dallas for New York). What reps-alone misses is **efficiency limits, off-ball/defensive growth, and skill atrophy from role specialization**. Real players don't just stall on good teams—they sharpen narrow skills (3&D) while losing self-creation. |
| 9 | Tendency drift measured against the league spreads styles apart (risk worth controlling) | **Likely true** | High | This is classic **positive feedback (Matthew effect)**: if you shoot slightly more than league average, your tendency moves up, so you shoot even more next season, pushing you toward a bimodal extreme (0 or 1). Left unchecked, every player becomes a caricature. Real players regress toward a mix of physical constraints, coaching, and opponent scouting—not unconstrained self-reinforcement. |
| 10 | 30,000 random players × thousands of games suffices to price ~50 fields and interactions | **Likely true** | Medium | For **50 main effects**, yes—more than enough (your SE is already ±0.36 net/100 against a spread of 9.7). For **pairwise interactions** (~1,225 terms) plus higher-order synergies, **not necessarily** if the pool is uniform-random: rare extreme combinations (e.g., 7'2" + 95 speed + 90 3PT) barely occur, and ridge regression shrinks real non-linearities (like height thresholds or badge triggers) straight toward zero. |
| 11 | Calibrating make rates so league average equals NBA average is legitimate | **Likely false** | High | This creates a hidden **Simpson's paradox / circularity bug**. NBA 2024–25 league-average make rates are conditioned on NBA *shot selection and defence*. If your simulator's shot mix is uncalibrated (e.g., 70% threes or 39% assisted), solving zone make rates to match the overall NBA average forces individual zones to absurd values to compensate for the wrong shot mix. Calibrate *by zone and contest distance*, not to the aggregate. |
| 12 | Showing potential as hints, personality in full, and exact badge effects is honest and good for play | **Likely true** | Medium | Good game design split: hiding potential creates scouting tension and replayability; exact badge effects honor your "predictable, counters not dice" rule. The risk is **personality in full**: showing "Burnout Risk: 74%" or "Composure: 18" strips away discovery and makes players feel like spreadsheets instead of people. Hiding or fuzzing derived personality scores usually plays better. |

---

### 2. Circularity: Where You Are Reading Back Your Own Rules

Ordered from most serious to least:

1. **Overall rating *r* = 0.91 and "personality is ±0.05."** In Paper League, ratings literally *are* the make-chance and success-chance inputs, while personality barely enters the decision loop. Finding that ratings dominate and personality does almost nothing is just reading back your code's weights.
2. **Tendency drift causing style divergence.** When a rule says "shift tendency toward what you just did," and what you just did is sampled from your tendency, divergence is mathematically guaranteed (a random walk with positive feedback). It is not an emergent discovery about basketball.
3. **Real-game numbers stage producing 70.5% threes.** That isn't a deep insight about your bots—it is a trivial check that 3 × *p*₃ > 2 × *p*₂ when *p*₂ = 0.31. (Though it *is* genuinely useful as a bug detector for your real game's shot meter!)
4. **Ridge regression pricing `height` at −0.12 and `strength` at 0.06.** Because Paper League has no body, no reach, no contest height, and no post/dunk gating, those fields are essentially dead inputs (height only nudges rebounds slightly). Reporting their "prices" without a body model tells you nothing except what you forgot to implement.
5. **John A vs John B growth.** Because growth is proportional to reps and there is no opportunity cost or coach-directed practice, the player with the ball *must* outgrow the player without it in every field he touches. You didn't discover something about NBA development; you discovered that your simulator has no off-ball learning or diminishing returns.
6. **Fixed-teams residual correlation (`rim protectors -0.07`).** With no block rating, no vertical, and no reach, a "rim protector" in Paper League is likely just a tall/strong player whose offensive ratings are lower—so the negative correlation is an artefact of the missing defensive physics, not evidence that rim protection hurts winning.

---

### 3. The Stat Sheet: Keep, Cut, Add

* **Keep (high signal, measurable, meaningful to players):**
* **Overview:** Condition (energy, heat, injury, morale), key ratings/tendencies, last 5 games, active badges.
* **Ratings & Body:** The 6 body groups + height-relative percentiles, soft-cap hatched zone, and potential *hint words* (very clean UX).
* **Core & Advanced Stats:** Splits, TS%, USG%, Net/100, On/Off, shots by zone, opponent FG% when guarding, deflections/contests, off-ball metres and cuts.
* **Scouting & Threat:** Threat rank, double-team rate, help drawn, hot zones. This directly teaches the player *why* the game behaves the way it does.
* **Badges:** Exact visible effects + progress bars.


* **Cut first (bloated, fake precision, or misleading):**
* **35 IQ fields in 7 groups.** Nobody will read 35 micro-fields, and most of them are indistinguishable to the eye in-game. Collapse to **4–6 readable IQ stats** (e.g., Read Speed, Vision/Passing, Defensive Awareness, Shot Selection, Clock/Situational, Anticipation).
* **54 Tendencies.** Keep ~12–16 high-level, player-facing tendencies (e.g., 3PT rate, Drive vs Shoot, Pass-first, Post-up, Off-ball cut, Help/Gamble) and hide the rest under the hood.
* **Exact "value lost per decision" (EV delta) on the main IQ screen.** Too abstract for players and only accurate relative to your simulator's oracle model. If kept, bury it in a developer/nerd tooltip.
* **Exact numeric Personality percentiles (1–99) and derived "burnout risk" meters.** Keep the *visible quirks* ("heat check," "tilts after misses") and a brief scouting/locker-room label; drop the spreadsheet view of all 10 traits unless this is strictly a hardcore GM mode.


* **Add (currently missing):**
* **Shot-clock distribution / time-to-shoot.** Crucial to tell a healthy offence from hero ball.
* **Assisted vs. unassisted FG% by zone** (right on the main shooting view—it's your biggest diagnostic gap right now).
* **Foul rate & free-throw rate drawn** (especially since your real game currently generates 2× the NBA FT rate).
* **Clutch / high-leverage splits** (last 2 min, within 5 pts)—that's where composure/personality should actually show up.
* **Stamina/fatigue impact** (make rate fresh vs. gassed).



---

### 4. Career Design: Believable vs. Broken, and Tests to Run

**What will look believable:**

* Three staggered ageing clocks (athletic ~24, finishing ~26, touch ~28) match real NBA curves well.
* Hidden potential revealed gradually through play and scouting.
* Tendencies moving faster than IQ, IQ faster than ratings, personality slowest.

**What will break:**

* **Unbounded tendency drift:** Over 6 seasons, styles split apart every season. Without an anchor (coaching, physical ceiling, or league-average reversion), every career ends in extreme one-dimensionalism.
* **Pure reps-only growth:** Bench players on strong teams permanently stall even if they are high-IQ workers, because real players develop in *practice*, G-League/summer work, and off-ball roles—not just live game possessions.
* **Fixed potential per rating with no shock/injury variance:** Careers become deterministic funnels once a player's potential is generated; there are no surprise late bloomers or injury-forced reinventors.

**Tests to run:**

1. **Practice vs. Game-Reps Ablation:** Give John B (strong team) a modest "practice floor" for unused skills and see if his career still flatlines relative to John A.
2. **Damped Tendency Drift:** Add a small reversion term (e.g., pulling tendencies 5–10% back toward coaching/league baseline or player body strengths each season) and track the **variance and kurtosis** of tendencies over 10 seasons. Look for a stable plateau instead of monotonic divergence.
3. **Matched-Pair Personality Test:** Hold ratings, body, and tendencies *identical* across 1,000 cloned careers and vary only personality. Measure variance in peak overall, career length, fouls, and injury/burnout—not just averages.
4. **Era / Meta Perturbation Test:** Drop a rule change into year 5 (e.g., move the 3-point line back or weaken close-range contests) and verify that players' tendencies *adapt* instead of staying frozen on old priors.

---

### 5. Answers to Section 9 Questions

1. **Stat sheet meaningful/cut/missing:** Covered in Section 3 above. The single biggest *game-level* concern in your brief isn't on the stat sheet—it's that your real game's box score drops **14% of FGAs** compared to the shot record, and 179/188 wide-open jumpers are released early. Fix telemetry and bot shot-timing *before* touching balance sliders.
2. **Real career shapes & sources:** *(Estimates marked clearly; NBA norms from Basketball-Reference / fivethirtyeight CARMELO / ESPN BPM studies)*
* **Peak ages:** Physical/athletic traits typically peak around **23–25**, overall impact around **26–28** (per classic ageing-curve analyses on Basketball-Reference and *FiveThirtyEight*'s CARMELO work), and pure shooting/touch often stays flat into the **early 30s**.
* **Role-player to All-Star rate:** Very rare—*(my estimate)* roughly **2–5%** of drafted/established rotation role players ever make an All-Star team, and usually through a leap in usage + 3-point shooting or defensive versatility.
* **Career length:** The average NBA career is about **4.5–5 years** (commonly cited NBPA/Basketball-Reference figure), heavily right-skewed—most players wash out quickly, while top-20% players last 10–14+ years.


3. **Most likely runaway feedback loop & early detection:**
* **Highest risk:** `rating grows → earns more minutes/usage → gets more reps → rating grows faster` stacked on top of `tendency drifts toward actions → takes more of those actions`.
* **Early detection:** Track the **Gini coefficient of usage** and the **standard deviation of each tendency** season by season. If Gini or tendency SD increases monotonically past season 3, a loop is running away. Also compare the slope of a player's 5-year growth against his year-1 rating/usage—any strong positive correlation means the rich are only getting richer.


4. **Weakest safeguard in Section 7 & what to add:**
* **Weakest:** **#3 (sizing inputs from real data using *r* ≈ .15–.20 for personality).** A correlation in a cross-sectional study of 4,101 athletes is not a causal *per-game* rule weight; plugging it straight into your simulator conflates correlation with causation and ignores sport specificity.
* **Add:** (a) **Out-of-distribution sanity checks** (what happens if every player has 99 speed, or 0 IQ?); (b) **Negative controls** (add a completely dummy trait "Astrology Sign" to the regression—if it ever scores > ±0.10 or passes significance in your pipeline, your measuring setup is leaky); (c) **Real-game vs. Paper League ranking correlation** (do the top-5 most valuable fields in Paper League also rank high in headless real-game runs?).


5. **Is "threat" (attention budget) realistic?**
* **Yes.** Real NBA coaching staffs explicitly build game plans around **gravity and help responsibilities** ("tag the roller," "no-help on shooters," "blitz the ball-handler"). Modern tracking data—e.g., NBA Second Spectrum / Optical Tracking metrics like **gravity** (often discussed in BBall-Index and Cranjis McBasketball analyses) and **closeout distance**—shows attention shifting dynamically during games when a role player hits early open shots. Keep the budget finite so doubling one player *always* creates a real, visible 4-on-3 advantage elsewhere.


6. **Balance metrics from competitive games:**
* **Pick rate vs. Win rate scatter** (standard in MOBAs like *League of Legends* / *Dota 2*): plots whether one build is both over-picked and over-winning.
* **Entropy / Herfindahl-Hirschman Index (HHI)** of build archetypes and play types: detects meta collapse directly as a single number.
* **Directed win-rate matrix (rock-paper-scissors check):** cluster builds into 5–8 types, compute the pairwise win-rate matrix, and test for **intransitive cycles** (*A beats B, B beats C, C beats A* by > 52–55%).
* **Pareto frontier audit:** check if any build is strictly dominated across *every* team role.


7. **Anything you haven't thought of:**
* **Real-game bot shot-meter bug:** 179 of 188 wide-open jumpers released early (8% make rate!) is a massive red flag. Until bots time the meter properly (or use an appropriate timing distribution), **no** Paper League or real-game balance measurement of shooting vs. driving means anything.
* **Stamina & fouls as the hidden throttle:** Real hero ball dies when a star gets tired, picks up 3 fouls, or faces a physical defender. Neither is doing real work in Paper League yet.
* **The 14% missing FGAs:** Reconcile your box-score logger with your shot record immediately—silent telemetry bugs poison every downstream regression.



---

### 6. Anything Else

The single healthiest instinct in your brief is refusing to treat Paper League's numbers as truths about ZBall. Keep that discipline—but flip your immediate priority: **before adding more fields, badges, or career layers to the model, fix the three concrete reality checks you already found** (bot shot-meter release timing, the 14% missing FGA log bug, and the 2× free-throw rate) and bring a minimal **body + threat** pass into the simulator. Right now, your measuring pipeline is sharp, and it's mostly telling you what physics are missing.


## Review 2: Claude Opus, 17 Dec 2026 (a claude.ai doc, https://claude.ai/artifact/DDxfTfNXmcoJF79hw3Fz5G)

### This room's check

**Did it engage?** Yes, deeply. It uses the brief's numbers, says plainly it ran no searches and cites from memory with
author and year (to be checked), and marks its estimates. Its sources are mostly real, well-known papers (Sill 2010,
Cervone et al. 2016, Franks et al. 2015, Czarnecki et al. 2020, Macnamara et al. 2016, Bocskocsky et al. 2014); the exact
figures still need opening.

**Its test, run here at once:** "main-effect prices hide what tendencies do; fit tendency x matching rating". On run 1's
pickup data (30,000 players, residual of value after overall, both standardised):

| Tendency x rating | Interaction (net per 100 per sd x sd) | se |
|---|---|---|
| three-point rate x three-point | +0.106 | 0.023 |
| hold time x handle control | -0.124 | 0.024 |
| zone rim x layup | +0.052 | 0.024 |
| offensive crash x rebound securing | +0.044 | 0.023 |
| others tested (mid, pass, contested, steal gamble, cut) | -0.02 to +0.03 | 0.023 |

Real interactions exist (a three-point tendency helps a good shooter more), but they are small against a spread of 9.7:
in this engine the IQ band squeezes them too. So "tendencies barely matter" survives this test **for the Paper League**;
Opus's expectation of large interactions does not hold here, though it may in an engine with an adaptive defence.

**Points worth keeping:**
- Hero ball as a missing equilibrium: against a defence that adapts, good options drift toward equal value, so good
  players face near-ties and tendencies decide. One fault (a defence that never adapts) explains hero ball, the narrow
  IQ band, few assists and cheap tendencies.
- Style spread may be plain random drift (variance growing in a straight line) rather than a feedback loop (growing
  faster and faster). A quick test to run on the crab data before calling it a loop.
- The backstory point: if personality shaped the past, it would correlate with ratings at generation; with independent
  generation (CJ, Q13) it cannot. Personality's ±0.05 is about r = 0.005, far below the .15 to .2 cited.
- Loop gain test (usage change on rating change and back; a product near 1 runs away), a null model, global sensitivity
  analysis (Morris or Sobol), held-out validation targets never tuned to, and writing down the expected result before
  each run.
- The sheet: a sample size and confidence beside every measured rate; expected eFG (shot quality) beside actual eFG
  (shot making); single-player plus-minus only with a confidence band.
- Potential is a large hidden die in a design that dislikes hidden dice: let it be partly earned (work rate, training).

**Corrections to it:**
- "Overall explains r = 0.91 only if weights were set before the run": overall here is the plain mean of the 18 ratings,
  fixed before any run, so the r is informative (about this engine).
- Its "internal puzzle" (wide-open jumpers at 8% yet threes worth 70% of shots) has an answer: the game-numbers stage
  scales make chances by the game's contest pattern, where wide-open jumpers are the worst band; the Paper League's
  shots are rarely wide open (about 10%), so its threes are mostly taken at the game's better tight-contest rates.

### As received (converted from the doc)

# ZBall blind review
 · 

## Summary
The measuring pipeline is sound, and the owner is right not to treat Paper League’s numbers as findings about basketball. Most of what the run “found” restates the rules that were put in, and a few headline numbers are wrong by design or by bookkeeping. The five points that matter most:

Hero ball is a missing equilibrium, not one missing rule. A defence that never adapts makes one option best every time. That one fault explains the 91% usage, the narrow IQ band (claim 2), the low assist share and the near-zero price of tendencies.

Main-effect prices hide what tendencies and personality do. A shooting tendency helps a good shooter and hurts a poor one, so its average price is near zero even when it matters a great deal. Measure tendency × rating interactions before cutting anything.

Growth from game reps alone feeds a rich-get-richer loop. The John A / John B result is that rule read back, and it runs against what is known about how NBA players develop.

The style “spread” may be ordinary random drift, not a runaway. Check whether the variance grows in a straight line (drift) or faster and faster (a feedback loop).

The real-game base rates measure bot shot-meter timing in 24 one-on-one games, not shot difficulty. Fix the box score and the meter release first. Until then, nothing in the real-game stage says anything about 5 against 5.
Sources. I ran no web searches for this review. Studies are cited from memory with author and year, so check the exact figures before relying on them. Figures marked (estimate) are my own judgement.

## Verdicts on the twelve claims
Six claims hold, one is likely false, and five are partly true or unknown. The common thread is that most true claims are true of the model, which is not the same as true of basketball.
 | 
# | 
Claim (short) | 
Verdict | 
Confidence | 
Reasoning
 | 
1 | 
Pickup plus-minus measures a player’s own value | 
Likely true, with limits | 
Medium | 
Random teammates remove the usual teammate confounding, and ±0.36 noise is tiny. Two biases remain. First, it measures value in a random lineup, not in a team built to fit, so a 91%-usage star is priced at hero-ball value. Second, if substitutions follow rating, bench players mostly face benches, which flatters them. Check that minutes and opponents on the floor are independent of rating.
 | 
2 | 
High-IQ players’ tendencies barely matter under the band model | 
Likely true of the model | 
High | 
It is arithmetic: a narrow band holds one option. In real play it is the reverse. Against a defence that adapts, options that are well used drift towards equal value (the mixed-strategy logic of game theory), so good players face several near-ties and tendencies decide. The narrow band is a sign the defence never adapts.
 | 
3 | 
Hero ball comes from a defence that ignores threat; a threat model, not a cap, is the fix | 
Partly true | 
Medium | 
Threat is probably the main cause and the right kind of fix (a counter, not a rule). Other likely causes: a pass is valued only as the receiver’s next shot, not the advantage it starts; heavy use costs no extra fatigue or turnovers; nothing makes efficiency fall as usage rises (Oliver, Basketball on Paper, 2004: skill curves). Test it: add threat alone and see whether peak usage falls under about 40%. The NBA single-season record is about 42% (Westbrook, 2016-17, from memory).
 | 
4 | 
31% close-range makes push about 70% of shots to threes | 
Likely true | 
High | 
At 31%, a 3-to-10-foot shot is worth about 0.62 points against about 1.05 for an average three, so any rational chooser leaves that range. The real NBA reached about 50% threes on one team (Houston 2018-19, from memory) without a mid-range this broken. This is a consequence, not a discovery.
 | 
5 | 
Personality matters little game to game; its weight is in development, burnout and climate | 
First half likely true; second half unknown | 
Medium / low | 
Small personality-performance correlations are consistent with the literature. Pressure effects exist but are small: free-throw percentage falls a few points in the closing seconds of close games (Cao, Price & Stone, 2011). Evidence for the second half is thin, except perfectionistic concerns linked to burnout (Hill & Curran, 2016 meta-analysis) and cohesion linked to performance in both directions (Carron et al., 2002). No good data on coachability.
 | 
6 | 
IQ = value chosen minus best value available | 
Sound in principle; circular in the simulator | 
Medium | 
In the simulator the “true value” is the model’s own, and IQ is defined as noise on it, so the measure reads back the noise setting. It is also confounded with how hard the situation is: hard spots offer bigger gaps. Normalise by the spread of options, or compare players in matched states. The real-world equivalent is expected possession value from tracking data (Cervone et al., 2016).
 | 
7 | 
Soft body caps give many viable builds, no dominant build and no cycle | 
Unknown | 
Low | 
A cost curve only reshapes prices. Whether builds stay diverse depends on value per unit of budget, and the run shows very uneven prices (on-ball defence 2.1 against strength 0.06). A mild cycle of counters is not a failure: real competitive games have both a ladder and cycles (Czarnecki et al., 2020). It also suits “counters, not dice”. This can only be settled by build search once the body exists.
 | 
8 | 
Growth from reps alone gives believable careers | 
Likely false | 
Medium | 
Real development is driven by age, off-season training and practice, not only game touches. Among elite athletes, deliberate practice explains little of the remaining difference (Macnamara et al., 2016). High-usage players on bad teams often post volume with poor efficiency (“empty stats”). Well-learned motor skills fade little over one season of light use. See Career design below.
 | 
9 | 
Drift towards what he did spreads styles; worth controlling | 
Likely true (risk); cause unproven | 
High / medium | 
Worth controlling, yes. But “spread every season” is what plain random drift does even with no feedback, since each season’s noise adds up. Measuring against the league average can add real amplification. Real players are pulled back by defences that take away what they do most; nothing in the rule does that.
 | 
10 | 
30,000 players × thousands of games can price about 50 fields and their interactions | 
Likely true statistically | 
Medium-high | 
50 main effects plus about 1,225 pairwise terms from 30,000 low-noise units is well within ridge regression’s reach, and fields generated independently keep the terms identifiable. The limit is meaning, not sample size: a price per standard deviation depends on how widely the pool varies, and on a random pool unlike a real roster.
 | 
11 | 
Calibrating make rates so the league average matches the NBA | 
Legitimate, as calibration only | 
Medium | 
Per zone × closest-defender distance is the right level, because selection sits mostly in those two. A matched number can never count as validation, though. The leftover eFG gap (61% against 54%) shows the simulator gives more open shots, and that gap is the real finding.
 | 
12 | 
Hints for potential, personality in full, exact badge effects: honest and good for play | 
Partly true | 
Low | 
Exact badge effects: yes, and they fit the visible-counters rule. Potential as hints: fine if each hint carries a stated confidence. Personality as ten exact percentiles is the odd one out: no real team knows it, and showing it precisely suggests it matters more than it does. Show observed quirks instead. Only playtesting can settle “good for play”.

## Circularity
The most serious read-back is growth: the John A / John B result and every career shape are the growth rule restated. Listed from most to least serious:

Growth and careers. “Ratings he used close the gap” guarantees that whoever gets the ball grows at everything. John A / John B is that sentence, and it compounds: more reps, higher ratings, more usage, more reps.

Personality’s near-zero price contradicts its own design. Traits are generated independently of ratings, yet the design says personality is “backstory already in his ratings”. If it shaped the past, it would correlate with ratings at generation. The measured ±0.05 against a spread of 9.7 is roughly r = 0.005, about one-thirtieth of the r = .15 to .2 the brief cites. So either that input was never sized, or the backstory claim does not hold. (Estimate from the brief’s numbers.)

IQ as regret. The decision model injects noise scaled by IQ, and the measure then recovers that noise. That validates the code; it says nothing about decision quality.

Prices of fields. Strength 0.06 and height -0.12 restate “no body yet”, and on-ball defence 2.1 restates whatever the defence rule rewards. Prices are a map of the engine.

“Overall explains r = 0.91.” If overall is a weighted sum of the ratings that decide outcomes, a high r is expected. It only becomes informative if the weights were set before the run and not fitted to it.

Style spread. Possibly no feedback at all, only drift adding up (see claim 9).

Usage and assists. The greedy choice rule plus a defence that never adapts gives hero ball and few assists. Neither is a finding about stars.

Fixed-teams “beyond talent” effects. Shooters +0.12 and rim protectors -0.07 reflect how the openness rule treats spacing and the absent body. Small and real in the engine, nothing more.

Ageing curves and the league average. Peaks at 24, 26 and 28, and the calibrated make rates, come out exactly as put in. Never count them as checks.

## The stat sheet
Keep what the game can measure and the player can act on. Cut what is noisy or falsely precise. The biggest gap is a sample size and a confidence beside every measured rate.
 | 
Item | 
Decision | 
Reason
 | 
Body as percentiles for height | 
Keep | 
Real and measurable (the NBA Draft Combine records the same fields), and it explains what a player can do.
 | 
Ratings with change, potential hint and soft-cap zone | 
Keep | 
This is the core of the sheet, and the hatched zone makes the cost of a build visible.
 | 
Tendencies as measured rate against the league | 
Keep, show the top 8 deviations | 
All 54 on one screen are unreadable. The ones far from the league norm are his identity; tuck the rest away.
 | 
Play-type mix with points per possession | 
Keep | 
The real equivalent is Synergy play types, and it is the most useful thing on the sheet for a coach.
 | 
Shooting splits, true shooting, usage, shots by zone, per 100 | 
Keep | 
Standard, measurable, understood.
 | 
Badges with exact effect and progress | 
Keep | 
Fits “counters, not dice”.
 | 
Quirks with where they come from and how often they showed | 
Keep | 
The best way to show personality: evidence, not a number.
 | 
Threat rank and how defences guard him | 
Keep, once threat exists | 
Turns the scouting screen into a counter the player can read.
 | 
35 IQ fields | 
Cut to 7 group scores | 
Keep the measured judgement line, but normalised for how hard the situation was (claim 6).
 | 
Personality as 10 exact percentiles | 
Cut to a label plus quirks | 
Falsely precise, and it implies a weight the model does not give it.
 | 
Coachability, leadership and burnout risk as numbers | 
Cut to words | 
Derived guesses shown as measurements.
 | 
On/off and net per 100 for a single player | 
Show only with a confidence band | 
Single-player plus-minus is notoriously noisy in real samples; regularised versions exist for that reason (Sill, 2010).
 | 
Opponent FG% when he guards | 
Cut, or show with a sample size | 
Real matchup-defence FG% is mostly noise and depends on who he guards.
 | 
“160 ms to see a defender move” | 
Keep only if the engine really uses it | 
Flavour that is not true to the engine misleads.
Add these:

Sample size and confidence on every measured rate. Possessions, attempts, games.

Shot quality against shot making. Expected eFG from location and defender distance, set beside actual eFG. The game knows both, and it separates choosing shots from making them.

Free-throw rate, fouls drawn and committed, turnovers by type.

Share of baskets assisted against unassisted, rebounding chances and contested rebound rate, screen assists.

Fatigue cost: how his efficiency changes late in his minutes.

Clutch splits with a small-sample warning.

Injury history and minutes load.

## Career design
The ageing clocks and the fast-tendency, slow-personality ordering will look believable. Growth from game reps alone will not: it makes careers depend on team context far more than real careers do.
Will look believable

Three ageing clocks. Athleticism peaking first and shooting touch last matches real curves. NBA overall value peaks around 26 to 28, and free-throw and three-point shooting keep improving into the late 20s (Vaci et al., 2019, from memory; check against Basketball-Reference ageing studies).

Tendencies moving faster than ratings, and personality barely moving.

Hidden potential revealed by scouting, if hints carry stated confidence.
Will not look believable

The strong-team copy stalling. Real bench players on good teams develop through practice and off-season work. Add a practice channel: a training focus that grows chosen ratings regardless of game touches, at a rate set by work rate and age.

The weak-team copy improving at everything. Volume on a bad team usually brings counting stats with poor efficiency. Make growth depend on reps at a fitting difficulty with diminishing returns per game, not on raw touches.

Disuse decay within a season. Well-learned skills fade slowly. Let age, not disuse, drive decline, and keep disuse decay for skills that are rarely used over several seasons.

Potential randomised independently per rating. Real potential is correlated: athleticism and work ethic lift many skills together. Independent draws make careers look like lottery tickets.

Minutes that follow ratings with no lag. In the real NBA, draft position wins minutes regardless of play for a time (Staw & Hoang, 1995, the sunk-cost study). Some inertia in coaching decisions would help believability and dampen the loop.
Tests I would run

Loop gain. For each season, regress next season’s change in usage on this season’s change in ratings, and the reverse. If the product of the two slopes is near or above 1, the loop runs away.

Dispersion against the real league. Track the spread of ratings and of usage by age. Compare with the NBA’s spread of BPM or usage by age. A spread that widens every season with no ceiling is the loop.

Shuffle control. Rerun John A / John B with growth switched off but minutes kept, then with minutes randomised but growth kept. That separates context from rule.

Real-shape checks, kept out of calibration. Share of second-round or low-usage players who become All-Stars, career length, peak age, and how often an All-Star at 25 is still one at 30. Do not tune to these. Hold them back and check.

Practice-only cohort. Players with near-zero minutes but a training focus should still improve, and by a size you can defend.

## Answers to the questions
1. Stat sheet. See The stat sheet above. Cut personality percentiles and single-player plus-minus first. The most valuable addition is shot quality set against shot making, with a sample size beside every rate.
2. Real career outcomes. These are approximate, from memory:

Career length: commonly quoted at about 4.5 to 5 seasons on average, and much longer for first-round picks.

All-Stars: about 24 to 27 a season out of 450 to 500 rostered players, so about 5%.

A role-player specialist becoming an All-Star: rare. (Estimate: under 3%. I know of no published figure.)

Peak ages: athletic measures in the early to mid 20s, overall value about 26 to 28, shooting touch into the late 20s and sometimes beyond.
Where to look: Basketball-Reference and Stathead (careers, All-Star selections, draft), NBA.com stats and the Draft Combine (body, tracking, closest-defender splits), Cleaning the Glass and PBP Stats (lineups, possessions), and Synergy (play types).
3. Where a loop is most likely to run away. In usage, then reps, then growth, then ratings, then usage again. It is already visible in John A / John B. Second most likely is tendency drift, then morale with winning, then threat updating within a game, which can swing back and forth (a hot role player draws attention, goes cold, loses it). Catch them early with the loop-gain and dispersion tests under Career design, run on 1 or 2 seasons before any long run.
4. Weakest safeguard. Number 3, sizing inputs from real data. A between-person correlation of r = .15 to .2 says nothing about which mechanism carries it, and part of it already flows through skill. It cannot be turned into one rule size. Number 1 also has a gap: an “output” is still a finding about the model, not basketball. Add these:

Held-out validation targets. Calibrate on some real statistics (make rates). Validate on others never tuned (assist share, usage spread, lineup effects, ageing spread).

A null model. The same pipeline with the effect set to zero, to see what the pipeline shows when nothing is there.

Global sensitivity analysis. Vary all rule strengths together (Morris or Sobol methods), not one at a time, because the loops interact.

Write down the expected result before each run. Then a surprise is visible as a surprise.
5. Is threat realistic? Yes in spirit. Coaching staffs do rank attackers and write help rules (“stay attached to the shooter”, “help off the non-shooter”, “load to the ball”), and five defenders really are a fixed budget. Two differences: attention is spatial (who is near whom), not just a ranking, and it depends on the coverage scheme (switch, drop, blitz). On in-game updating, there is evidence that after a player makes several shots, defenders guard him more tightly and he takes harder shots (Bocskocsky, Ezekowitz & Stein, 2014). For measuring who guards whom from tracking data, see Franks et al. (2015).
6. Measuring whether a meta has collapsed or cycles. Cluster builds, then:

Diversity: the entropy or effective number of builds in use and among winners.

Win-rate matrix between clusters: split it into a ladder part and a cyclic part (Balduzzi et al., 2018 and 2019; Czarnecki et al., 2020, “spinning tops”).

Build search: run evolution or best-response search on builds under the budget. Ending at one build means one is dominant; going round in circles means a cycle; settling on a broad mix is the goal.
Pick rate against win rate, as MOBA and fighting-game balance teams track, is the cheap everyday version. All of it applies once the body exists.
7. Anything else. See below.

## Anything else
The real-game base rates are the weakest link in the whole chain. Fix the measuring in the real game before collecting more data from it.

The real-game stage measures the shot meter, not shot difficulty. Wide-open jumpers go in 8% of the time because 179 of 188 were released early. Rates from 24 one-on-one games are then applied to 5 against 5, where spacing and help do not exist in the source games. Until bots time the meter properly, the “three-point league” result describes bot timing.

14% of field-goal attempts are missing from the box score. Every rate taken from the real game is biased until that is fixed. Make the box score and the shot record reconcile to zero as an automatic check.

There is an internal puzzle. If wide-open jumpers go in 8%, how do measured threes come out valuable enough to take 70% of shots? Either the zone rates come from a different sample, or threes are not counted as jumpers. Worth tracing.

Offence is too strong overall (1.27 points a possession against 1.145, eFG 61% against 54%). The defence, not the make rates, is where the simulator is generous: open looks are too easy to find.

Prices depend on the pool. A random pool spreads ratings more widely than a real roster, where weak players are filtered out. Re-price on a pool trimmed to look like a real league before drawing balance conclusions.

Main effects hide tendencies (repeated because it matters). Before saying “tendencies don’t matter”, fit tendency × matching rating (three-point tendency × three-point rating, and so on). I would expect large interactions with near-zero averages (estimate).

Avoiding a counter cycle conflicts with “counters, not dice”. A design built on visible counters will have some cycling. Aim for a cycle that stays mild and a ladder that is not too steep, not for no cycle at all.

Hidden potential is a large hidden die roll in a design that dislikes hidden dice. Consider letting potential be partly earned (work rate, training focus), so careers are shaped by choices.

## Sources
All from memory, not opened for this review. Check before quoting.

Balduzzi, Tuyls, Perolat & Graepel (2018). Re-evaluating evaluation. NeurIPS.

Balduzzi et al. (2019). Open-ended learning in symmetric zero-sum games. ICML.

Bocskocsky, Ezekowitz & Stein (2014). The hot hand: a new approach to an old “fallacy”. MIT Sloan Sports Analytics Conference.

Cao, Price & Stone (2011). Performance under pressure in the NBA. Journal of Sports Economics.

Carron, Colman, Wheeler & Stevens (2002). Cohesion and performance in sport: a meta-analysis. Journal of Sport & Exercise Psychology.

Cervone, D’Amour, Bornn & Goldsberry (2016). A multiresolution stochastic process model for predicting basketball possession outcomes. Journal of the American Statistical Association.

Czarnecki et al. (2020). Real world games look like spinning tops. NeurIPS.

Franks, Miller, Bornn & Goldsberry (2015). Characterizing the spatial structure of defensive skill in professional basketball. Annals of Applied Statistics.

Hill & Curran (2016). Multidimensional perfectionism and burnout: a meta-analysis. Personality and Social Psychology Review.

Macnamara, Moreau & Hambrick (2016). The relationship between deliberate practice and performance in sports: a meta-analysis. Perspectives on Psychological Science.

Oliver (2004). Basketball on Paper.

Sill (2010). Improved NBA adjusted +/- using regularization and out-of-sample testing. MIT Sloan Sports Analytics Conference.

Staw & Hoang (1995). Sunk costs in the NBA. Administrative Science Quarterly.

Vaci et al. (2019). Large data and Bayesian modeling: aging curves of NBA players. Behavior Research Methods.

The meta-analysis of 18 studies and 4,101 athletes is cited in the brief; I cannot identify it.


## Review 3: Duet, 17 Dec 2026 (a claude.ai doc, https://claude.ai/artifact/KzwG6GnecqwvmQRQJMWquh)

### This room's check

**Did it engage?** Yes, and it is the best sourced of the three: it opened the personality meta-analysis, Vaci et al.
2019 (ageing curves, 2,845 players), Bocskocsky et al., Franks et al., Czarnecki et al. and Basketball-Reference, and says
which figures are from memory. It corrects the brief: the meta-analysis's overall effect is about .07 with 78 to 97%
heterogeneity, and the model has about 143 fields, not 50 (38 + 54 + 35 + 10 + 6: right).

**Its strongest points:** the loop across engines (simulator borrows the game's rates, then its prices tune the game);
softmax choice so style shows in near-ties and IQ in big gaps (close to the Paper League's `decide: 'score'` switch, which
adds tendency to each option's value and takes the best; a softmax would add choice noise scaled by IQ); a shuffled-
personality null world; John A and John B with touches equalised; twin runs for chaos; the measured / setting / derived
mark on every sheet number; the 2024-25 usage high of 35.9% (LaMelo Ball, per Basketball-Reference) as a check; the
format gap between a 5v5 simulator and a 1v1 and 2v2 game.

**Small corrections:** "overall is a weighted sum you defined": it is the plain mean of the 18 ratings, fixed before the
run (as noted under review 2). Its tests 3 and 4 in the circularity table are already planned in the brief in other words.

### As received (converted from the doc)

# ZBall blind review
 · 

## Summary
Most of what the overnight run seems to say is the simulator’s own rules read back, so none of its prices should be treated as findings yet. Five points matter most.

The ratings are priced through usage, not skill. A 90+ player ends 91% of his team’s possessions (the NBA high in 2024-25 was 35.9%). With that allocation, “value” mostly measures who gets to take every shot. Fix hero ball before reading any price.

The near-zero prices for tendencies and personality are built in. The IQ band leaves tendencies only ties to break, and personality has almost no in-game rule. An effect the engine has no way to express cannot show up, so these zeros say nothing about basketball.

John A / John B and the style spread are the growth rules echoed back. Both are positive-feedback loops (usage, then reps, then growth, then more usage; a tendency, then the action, then a stronger tendency). They are the two most likely career runaways.

The real game’s measurements are not ready to be base rates. Open jumpers going in 8% of the time because 179 of 188 were released early, 14% of field-goal attempts missing from the box score, and free throws at twice the NBA rate are bugs or bot habits. The “three-point league” result inherits them.

The personality input is sized from the wrong number. The meta-analysis the brief cites finds r of about .18 for conscientiousness and .15 for extraversion, about zero for the other three traits, an overall effect near .07, and very high heterogeneity. Those are cross-sectional correlations with performance level, not a per-game growth multiplier; compounded over a career they will overstate personality.
The measuring pipeline itself looks sound, and the plan to move it into the real game’s headless mode is the right one. Sections below follow the brief’s section 10 order. Where a figure is my own estimate or from memory, it says so.

## Verdicts on the twelve claims
Three claims are likely true, one is likely false, one is unknown, and seven hold only in part. The pattern behind most of the “partly” verdicts is the same: the claim is true of the simulator as built, but the simulator is not yet basketball.
 | 
# | 
Claim | 
Verdict | 
Confidence | 
Reasoning
 | 
1 | 
Random-teammate plus-minus measures a player’s own value with little bias | 
Partly true | 
Medium | 
Random teams remove the main flaw of real plus-minus (teammates who always share the floor), so the estimate is unbiased for “value on a random team in this engine”. It is not portable: at 51 to 91% usage, value is not additive (two stars cannot both use 91%), so a star’s number is inflated by usually being the best player on his random team. Check that minutes are not handed out by rating, or on-floor lineups stop being random.
 | 
2 | 
In the band model, tendencies matter little for good-IQ players | 
Likely true | 
High | 
True by construction: a narrow band holds one option, so there is nothing for a tendency to choose. Real high-IQ players still have strong styles because many options are close in value. My suggestion: choose by a softmax over option values plus tendency weights, with IQ setting the noise, so style shows in near-ties and IQ shows in big gaps.
 | 
3 | 
Hero ball comes from a defence that never leans; threat is the right fix | 
Partly true | 
Medium | 
The missing lean is one cause. Others: no usage-efficiency trade-off (efficiency should fall as a player’s share rises), no fatigue cost of usage, and passes judged only by the handler’s noisy read. Hot NBA shooters do face tighter defence and take harder shots (
Bocskocsky, Ezekowitz and Stein). Threat is the right kind of fix, a counter rather than dice, but only if help has a cost the offence can see and punish. A shot cap is a patch.
 | 
4 | 
With close shots at 31%, good choosers shoot threes on about 7 shots in 10 | 
Likely true | 
High | 
High on direction, medium on size. It is arithmetic: 0.62 points per attempt from 3 to 10 feet against roughly 1.05 per three. The exact share depends on rim and free-throw rates and on whether defences adapt. It is a property of the base rates, so it is a diagnostic for the real game, not a finding.
 | 
5 | 
Personality matters little in a single game; its weight is in development, burnout, fouls, coachability and team climate | 
Partly true | 
Medium | 
The first half is likely true: in the 
18-study meta-analysis, only conscientiousness (.18) and extraversion (.15) reach significance, and heterogeneity is 78 to 97%. The second half is unknown: evidence for burnout and team-climate links exists but is mostly self-report and cross-sectional (from memory), and I know of no good causal evidence on coachability or fouls.
 | 
6 | 
IQ as “value chosen minus value of best option” is a sound measure | 
Partly true | 
Medium | 
Sound as a concept: it is chess’s “centipawn loss” applied to an expected-possession-value model. It is only as good as the value model and the list of options. In the simulator the values are the engine’s own truth, so it measures obedience to the engine. Decide whose ratings value each option: the chooser’s or the receiver’s.
 | 
7 | 
Soft body caps give many viable builds and no single dominant build or cycle | 
Unknown | 
Low | 
Soft caps change what a build costs, not what it earns. Dominance comes from payoffs: any stat the engine overpays (on-ball defence priced at 2.1 against strength at 0.06 today) will be stacked whatever the cap. Cycles are not a failure in themselves; real competitive games combine a ranking with cycles (
Czarnecki et al., 2020). This has to be measured, not argued.
 | 
8 | 
Growth from reps alone gives believable careers; John A / John B is realistic | 
Likely false | 
Medium | 
Real growth also comes from practice, the off-season, coaching and physical maturing, none of which depend on touches. The John A / John B result is the reps rule read back. The real link between minutes and better ageing may just be better players getting minutes (
Vaci et al., 2019). Some skills should fade with role, but the bigger fix is a practice budget that does not depend on usage.
 | 
9 | 
Drift toward what he did, against the league, spreads styles apart; worth controlling | 
Likely true | 
High | 
Moving a tendency toward what he did relative to the league is positive feedback: a deviation makes more of the same action, which reads as a bigger deviation. Real players specialise but are pulled back by coaches and by what works. Anchor drift to value gained, add a pull toward his own baseline, and check the loop settles.
 | 
10 | 
30,000 players with thousands of games each can price about 50 fields and their interactions | 
Partly true | 
Medium | 
Main effects: easily, at ±0.36 noise. About 1,200 pairwise interactions: estimable with ridge, but only for this population, where fields are drawn independently and real fields are correlated. Team fit rests on 3,750 teams, thin for many team-level effects. Tendencies are outcomes of play, not inputs, which biases their prices. The model also has about 143 fields, not 50.
 | 
11 | 
Calibrating zone make rates so the league average matches the NBA is legitimate | 
Partly true | 
Medium | 
Fine in principle, failing here. It holds only if the simulator’s mix of shooters and contests matches the NBA’s. At 1.27 points a possession (NBA 1.145) and 61% effective FG (54%), it does not: the engine makes too many open or easy shots. Calibrate cells (zone by defender distance by shooter skill) and use the league average as a check, not a target.
 | 
12 | 
Potential as hints, personality in full and exact badge effects is honest and good for play | 
Partly true | 
Low | 
Exact badges fit “counters, not dice”. Hidden potential with scouting hints is a proven management-game pattern (from my knowledge of Football Manager). Full personality is honest about inputs but leaks potential, because personality drives growth, and invites min-maxing. Whether it is good for play needs a player test.

## Circularity
Nine results read back a rule or a missing rule; the first three are serious enough to change what the run means. Each row names the rule behind the result and the cheapest test that would separate rule from finding.
 | 
Rank | 
Result | 
What it reads back | 
Test
 | 
1 | 
Overall explains r = 0.91 of value; prices for on-ball defence, speed and threes | 
The decision rule that gives the best option to the best player every time, so stars end 51 to 91% of possessions. The prices are mostly “who gets the ball”. If “overall” is a weighted sum you defined, part of the 0.91 is also the definition. | 
Re-run prices with the threat model on, or with usage held to NBA-like shares, and compare. Prices that move a lot were usage, not skill.
 | 
2 | 
The real game becomes a three-point league (70.5% threes) | 
Base rates measured from bots that release early (179 of 188 open jumpers) and a box score missing 14% of attempts. The 31% close-range rate may be the same bot habit. | 
Fix the shot-meter timing and the box-score gap, re-measure, then re-run. Keep a fixed NBA reference set so the two modes can be compared.
 | 
3 | 
John A grows at everything on the weak team; John B stalls | 
The reps-only growth rule: more touches means more growth, in every skill used. | 
Re-run with touches equalised between the two teams. Whatever gap remains is the finding; the rest was the rule.
 | 
4 | 
Styles spread apart every season | 
The drift rule: tendency moves toward what he did, against the league. | 
Run with drift measured against his own baseline, or anchored to value gained. If spread disappears, it was the rule.
 | 
5 | 
Every tendency priced under 0.25; every personality trait within ±0.05 | 
The IQ band (tendencies only break ties) and “personality is backstory” (almost no in-game rule). No mechanism means no effect. | 
Switch to softmax choice and re-price. For personality, read these zeros as “no rule”, never as “no effect”.
 | 
6 | 
IQ measured as value lost per decision | 
The engine’s own true option values. A player is graded on agreeing with the engine. | 
In the real game, grade against a value model learned from outcomes, built without the player being graded.
 | 
7 | 
Height −0.12, strength 0.06, rim protectors −0.07 | 
No body model: no reach, release height, blocks or dunk rule. | 
Already known. Drop these from any summary until the body exists.
 | 
8 | 
Personality effects over a career | 
Inputs sized from a correlation with performance level (r about .07 to .18) and applied as a per-game growth multiplier, which compounds. | 
Calibrate on the career output: the correlation between a trait and peak level across simulated careers should land near the real r, not exceed it.
 | 
9 | 
Tuning the real game from simulator prices | 
A loop: the simulator borrows the real game’s base rates, then its prices tune the real game. Errors can circulate. | 
Anchor both to an external reference (NBA shot data) and never tune one only from the other.

## The stat sheet
The sheet’s biggest problem is that it mixes three kinds of number without saying which is which: measured from play, a model setting, and derived from other settings. Mark each number with its kind, and show a sample size or range on every measured one. Then the cuts below follow naturally.

### Keep

Box score per 100 possessions, true shooting, usage, shots by zone: standard, measurable, and players understand them.

Signature tendencies against league typical: the 5 or 6 that differ most, not all 54. This is what makes a player recognisable.

Badges with exact effects and progress: honest, visible, and they reward doing the thing.

Body table as percentiles for height: cheap, stable, and it explains the soft caps.

Scouting report, threat rank and how he is guarded: directly playable, and it makes the threat model visible.

Potential hints with scout confidence: keeps mystery without lying.

Condition: energy, injury, workload: they change tonight’s decisions.

### Cut or fold away

35 IQ fields: show group averages and the measured judgement figures. Values like “160 ms to see a defender move” are model settings; label them as such or hide them.

All 38 ratings on the front: keep them one tap away, grouped; the overview needs group averages and best and worst.

Morale, form and heat streak as three numbers: they overlap. Keep one visible state, such as heat or tilt, with its trigger.

Derived personality values (coachability, leadership, burnout risk): they are formulas on the traits, so they repeat the traits and look like measurements. Show them only as behaviour (“tilts after misses, seen 6 times”).

Opponent FG% when he guards and single-season on/off: very noisy in the NBA and will be noisier in short game samples. Show them with a range or not at all.

“Value lost per decision”: keep it off the sheet until it is graded against a value model the player did not train.

### Add

Shot quality against shot making: expected effective FG from location and contest, beside actual. It separates good choices from good touch, which is the IQ-against-ratings question in one line.

Sample size or range on every measured stat: without it, a 3-for-4 week reads like a skill.

How he was used: minutes, touches, role on his team. It explains his growth and stops players blaming the rules.

Turnovers and fouls drawn by type: both are central to a physics game where the ball is only lost to another player’s action.

Where he is on each ageing clock: a simple marker, so a decline does not feel random.

A mark on each number for measured, setting or derived.

## Career design
The shape of the design is believable; the engine that drives it is not yet. Ageing clocks and hidden potential will read well, but growth that comes only from game touches will produce careers decided by which team a player lands on.

### What will look believable

Three ageing clocks. Real NBA value rises to about 28 or 29 on average and then falls, fastest just after the peak, with individual peaks anywhere from 24 to 33 (
Vaci et al., 2019, 2,845 players over 50 years). Athletic peaks before touch fits common knowledge; the exact 24, 26 and 28 are reasonable but unsourced.

Tendencies moving faster than ratings, personality barely moving. That order matches how coaches describe change (role first, skill slowly).

Hidden potential revealed by scouting. Players accept uncertainty when it is honest about itself.

### What will not

Growth only from game reps. Real players improve in practice and in the off-season regardless of touches; free-throw and three-point shooting keep rising into the late 20s for many players (my estimate from general knowledge). Without a practice channel, bench players never improve and stars improve at everything.

Usage feeding growth feeding usage. John A / John B shows the loop already. In the NBA, a bad team’s minutes are not clearly good for development; the minutes-ageing link may be better players earning minutes (Vaci et al. say so themselves).

Potential drawn independently per rating. Real development is correlated across skills through athleticism and work habits. Fully independent draws will produce strange mixes, such as a player whose left hand develops but right hand never does.

No exits. Real careers end by being cut, injured or outplayed. Without exits, every simulated career runs long and survivor bias disappears from the curves.

No random breakouts or busts. Real development has jumps that no rep count explains. A small random term keeps careers from looking scripted.

### Tests I would run

John A / John B with touches equalised. The remaining gap is what team context does beyond reps.

Growth rule off. Same players, no growth; the difference is exactly what the rule did.

Amplification ratio. For each input effect, its size per game against its size on peak rating at age 27. A ratio far above 1 marks a runaway.

Twin runs. The same league twice with a tiny change to one player. If careers diverge widely, the system is chaotic and single-career stories mean little.

A shuffled-personality world. Randomly reassign personalities after generation. Any personality “effect” that survives is an artefact.

Career shapes against held-out real data. Distribution of peak age, of year-to-year rating change, of career length, and the share of players who ever reach all-star level. Tune on some, check on the rest.

## Answers to the seven questions

### 1. Which stat-sheet numbers to keep, cut and add
See the stat sheet section above. In short: keep what is measured from play and shown with its sample; cut or hide model settings and formulas on the traits; add shot quality against shot making and a measured-or-setting mark on every number.

### 2. What real careers look like, and where to find the numbers

Peak age: about 28 to 29 on average for overall value, individual peaks 24 to 33, decline fastest right after the peak (
Vaci et al., 2019). Separate curves by skill (athleticism against shooting) exist in public analytics writing, but I have not checked a source for exact ages.

All-star rate: about 24 to 27 all-stars a season among roughly 450 to 530 players who appear, so about 5% a season (my estimate from roster sizes).

Specialist to all-star: rare. Well-known late risers such as Jimmy Butler (30th pick), Pascal Siakam (27th) and Nikola Jokic (41st) stand out because they are exceptions. My estimate is well under 5% of role players; 
Basketball-Reference draft and all-star pages would give the real rate.

Career length: an average of about 4 to 5 seasons is widely quoted, with many players lasting under 3 (from memory, not verified). The full distribution, not the average, is the useful target.

Usage ceiling: the 2024-25 NBA high was 35.9% (LaMelo Ball, per 
Basketball-Reference); the single-season record is about 42% (Russell Westbrook, 2016-17, from memory).

### 3. Where a feedback loop is most likely to run away
The usage loop: more touches, more growth, a higher rating, more touches. It is already visible in John A / John B and in the 91% usage. Second is tendency drift. Detect both early with three numbers tracked every season: the spread (standard deviation) of ratings and of each tendency, the correlation between a season’s usage and next season’s rating change, and the amplification ratio from the career tests. A spread that keeps growing season after season, rather than levelling off, is the warning.

### 4. The weakest safeguard
Number 3, sizing inputs from real data, because the number it uses is the wrong kind: a cross-sectional correlation with performance level, not a causal per-game effect. Applied as a growth multiplier it compounds. Number 2, switching an effect off, is also weaker than it looks: it measures how much a rule did, never whether the rule is right, and it misses rules that only act together. Add:

Held-out real targets: tune on some real shapes, check on others never used for tuning.

Written predictions before each run: what you expect and what result would prove the rule wrong.

Null worlds: shuffle personality or tendencies across players and see what “effects” survive.

Joint sensitivity analysis: vary all rule strengths at once and rank which ones move the outputs.

### 5. Is “threat” realistic?
Yes, as an abstraction. Coaching staffs game-plan exactly this way: whom to help off, whom never to leave, who gets the extra defender (from general coaching knowledge). There is in-game evidence: NBA players who have been shooting well face tighter defence and take harder shots on the next attempts (
Bocskocsky, Ezekowitz and Stein). Tracking research models how defenders position themselves relative to the ball, the basket and their man (
Franks et al.). Real attention is spatial and set by scheme, not a single budget, but a budget is a fair simplification if spending it visibly opens someone else.

### 6. How competitive games measure a collapsed or cyclic meta

Pick rate and win rate by build among top players, plus a diversity index (the effective number of builds in use). A collapsing meta shows one build’s share rising while diversity falls.

A payoff matrix between builds and its equilibrium: how many builds a best mix contains. A large support means many viable builds.

Splitting a game into a ranking part and a cyclic part (
Czarnecki et al., 2020): tells you whether builds form a ladder, a rock-paper-scissors loop, or both.

Restricted play (
Jaffe et al., 2012): ban a build or option and measure how much a strong player loses; a large loss means that option is too central.
All four apply: run a tournament of builds in the simulator, with a search that tries to find the strongest build under the budget, and repeat it in the real game’s headless mode.

### 7. What you may not have thought of
See the last section.

## Anything else
The order of work matters more than any single fix: measurement first, then hero ball, then prices, then careers.

Fix measurement before measuring. The early shot-meter releases, the 14% of attempts missing from the box score and the free-throw rate are each enough to bend every downstream number.

Prices “per standard deviation” depend on how you drew the pool. Fields drawn independently and uniformly give each field a spread no real league has. Report prices per rating point too, and check them on a pool with realistic correlations (tall players stronger, quick players lighter).

The simulator plays 5 on 5; the real game mostly plays 1 on 1 and 2 on 2. Values learned in one format may not carry over. On-ball defence and speed matter far more with fewer players; spacing and passing matter more with more.

Keep an input and output ledger. One table listing every rule (size, source, switch) and every claimed finding (which rules could produce it). It makes the circularity check routine instead of a review.

Realism and balance pull apart. Soft caps are a balance tool, which is fine, but then the career numbers should be judged against what is fun and fair, not against the NBA. Decide which yardstick each system answers to.

## Sources
Pages opened for this review:

Relationship between athletes’ Big Five personality and athletic performance: meta-analysis (2024)

Vaci et al., Large data and Bayesian modeling: aging curves of NBA players (2019)

Bocskocsky, Ezekowitz and Stein, Heat Check: New Evidence on the Hot Hand in Basketball

Franks et al., Characterizing the spatial structure of defensive skill in professional basketball

Measuring Spatial Allocative Efficiency in Basketball

Czarnecki et al., Real World Games Look Like Spinning Tops (2020)

Basketball-Reference, NBA 2025 leaders
Cited from the listing only, not opened: 
Jaffe et al., Evaluating Competitive Game Balance with Restricted Play (2012). NBA league averages (1.145 points a possession, 54% effective FG, 64% assisted, 42% threes) are taken from the brief and not re-checked. Everything marked “from memory” or “my estimate” is unverified.
