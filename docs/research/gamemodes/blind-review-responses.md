# Blind review responses

Replies to `brief-blind-review.md`, each kept as received, with this room's check of it. When several are in, a
comparison table goes at the top.

## Comparison so far (2 reviews)

| # | Claim (short) | Gemini | Opus |
|---|---|---|---|
| 1 | Pickup plus-minus measures own value | Likely false (interaction bias) | Likely true, with limits (lineup context; check benches don't face benches) |
| 2 | Band model squeezes tendencies | Likely true | Likely true of the model; real defences make options near-equal, so tendencies decide |
| 3 | Threat, not a cap, fixes hero ball | Likely true (plus spacing, fatigue) | Partly true (plus pass value, usage fatigue, efficiency falling with usage) |
| 4 | 31% close makes push 70% threes | Likely true | Likely true (a consequence, not a discovery) |
| 5 | Personality small per game | Likely true (gap: clutch and fouls) | First half true; development claims thinly evidenced |
| 6 | IQ as chosen minus best | Likely false (needs an oracle) | Sound in principle, circular in the simulator; normalise by situation |
| 7 | Soft caps balance builds | Likely false | Unknown; a mild cycle is fine |
| 8 | Growth from reps alone | Likely false | Likely false |
| 9 | Drift spreads styles | Likely true | Risk true; cause unproven (may be plain random drift) |
| 10 | 30,000 players enough | Main effects yes, interactions doubtful | Yes |
| 11 | Calibrating to NBA averages | Likely false | Legitimate as calibration only, by zone and contest |
| 12 | Hints, full personality, exact badges | Likely true (personality numbers risky) | Partly true (show quirks, not percentiles) |

**Both agree:** most results restate the rules (growth, ratings dominating, prices of a body-less engine); fix the real
game's measurement first (meter release, 14% missing attempts, free throws); growth needs a practice channel and
diminishing returns; threat is realistic and the right kind of fix; personality as exact percentiles misleads (CJ's
"depth on demand", observation 5, answers this: a label and quirks first, the numbers one level deeper); the sheet
needs free-throw rate, assisted share, clutch splits and fatigue cost.

**They differ on:** whether pickup plus-minus is biased (1), whether calibrating to averages is wrong (11), and whether
a counter cycle must be avoided (7: Opus says a mild one suits "counters, not dice", which tempers CJ's goal in
stat-sheet observation 2).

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
