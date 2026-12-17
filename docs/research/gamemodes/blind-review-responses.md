# Blind review responses

Replies to `brief-blind-review.md`, each kept as received, with this room's check of it. When several are in, a
comparison table goes at the top.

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
