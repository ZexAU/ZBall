# Fatigue: 2K's stamina system as the foundation, real sprint physiology for the numbers (M70)

CJ, 18 Dec 02:51: "a sprinter uses up his bar, sprinting from one side to the other renders him nearly useless for the next play. we can
use 2k's fatigue system as the foundation". Research only: nothing here is built. Numbers are in `data/reference/fatigue.json`, source ids in
`data/reference/sources.json`. Everything below is paraphrased; a number with no source is marked **proposal** with its reason.

Short version: 2K's structure is public (one stamina bar, drained by sprinting and chained dribble moves, recovered by easing off, a
slider for the rate, and penalties to speed and shooting when low), but **2K's drain and recovery rates are not**: no developer note, guide
or community test read here gives them. Per the task's stop condition, the rates below come from physiology and keep 2K's structure. The
physiology also says something CJ should know: a real player who runs the floor twice is only about half spent and barely slower. "Nearly
useless for the next play" is a game choice, bigger than real life, so it sits on sliders with the real value written beside each.

## (a) How NBA 2K's fatigue works (public sources)

| Part | What the sources say | Source |
|---|---|---|
| The bar | One stamina bar under the player (a battery icon in 2K26); it turns red when he is fatigued. | dotesports-2k23, magicgw-2k26 |
| Adrenaline boosts (2K23 on) | Three boosts under the bar, added to stop over-dribbling. Each hard go or explosive sprint launch (including sprints to get open off the ball) spends one; on defence a steal or block attempt spends one. All three come back on every shot-clock reset. With none left, speed and acceleration drop a lot for the rest of the possession. One guide adds that they come back only on a pass or a shot. | godisageek-2k23, dbltap-2k23, dotesports-2k23 |
| What drains the bar | Sprinting (holding turbo for a whole possession is the main drain), chained dribble moves ("spamming" moves drains much faster than one or two moves), and, per one guide, shooting and hard defence. Dot Esports: about five seconds of sprinting plus a couple of dribble moves can empty a full bar. Contact and jumps are not named as drains in any source read. | dotesports-2k23, dbltap-2k23, magicgw-2k26, ludo-2k24 |
| How fast | Not public. The only figures: a boost lasts about one to two seconds of sprinting (2K23), and the Stamina rating's effect on drain is linear (a community tester, via Dbltap). The Fatigue Rate slider (default 50, 0 to 100) scales it; a separate Stamina slider scales the ratings. | dotesports-2k23, dbltap-2k23, hoopsgamers-2k23-sliders |
| Recovery | The bar comes back when the player is not exerting: standing, walking, breaks in play and timeouts; the bench in a 5v5 game. No source gives a rate or a separate rule for dead balls or free throws. | ludo-2k24, magicgw-2k26 |
| Long-term fatigue | No public source read describes a game-long cap or a second bar. Players on the forums have asked for one (fatigue that grows with minutes played, slower bench recovery) since 2K17, which suggests it is weak or absent. Across games, MyCareer workouts raise the Stamina rating a little at a time. | os-forum-2k17, magicgw-2k26 |
| What a low bar does | Ratings drop when the bar is empty. Jump shots get slower to release as stamina falls, and the meter is harder to time. Movement slows, dribbling works less well, passes are picked off and the ball stripped more, and the player is close to useless on defence. In 2K's shooting rules the penalty starts below half a bar: a badge (Amped) cancels the shooting-accuracy penalty below half but not the slower release. On the PS5 pad, the sprint trigger gets stiffer as the player tires (Mike Wang, Visual Concepts). | dbltap-2k23, magicgw-2k26, ludo-2k24, 2klab-amped, nerdstash-2k21 |
| What players say | Over-dribbling with no cost was the complaint boosts answered. In 2K17 one view was that turbo runs out after a single fast break, while fatigue over a whole game is too gentle. | godisageek-2k23, os-forum-2k17 |

**Where ZBall departs from 2K, and why.**
1. **No adrenaline boosts.** They are a rule, not a body: they refill on a shot-clock reset, which no muscle does, and an empty boost is a
   cliff the player cannot see coming. ZBall's principles ask for outcomes you can predict and physical, visible causes
   (`docs/design-principles.md`). One bar does both jobs: a hard launch costs more than cruising (below), so spamming launches empties it.
2. **Penalties come from the body, not from ratings.** 2K lowers ratings. ZBall scales the body numbers the game already has (top speed,
   acceleration, jump, release time), so a tired dunker drops out of his take-off window by himself (`dunkWindow`) with no separate rule.
3. **Rates from physiology.** 2K's are not public; ours have sources, and a slider like 2K's Fatigue Rate scales them.
4. **A long-term cap.** 2K's is unclear; the physiology has one (below), and in 1v1 or 2v2 with no bench it is what makes a whole game tiring.

## (b) Real physiology: what repeated sprints cost

| Finding | Numbers | Source |
|---|---|---|
| The fuel for a sprint (phosphocreatine) recovers with a half-time of about a minute | After a 30 s all-out sprint, PCr is at 20% of rest; 65% after 1.5 min; 86% after 6 min; half-time 56.6 s. Power recovery tracks it closely (r 0.71 to 0.86). | bogdanis1995 |
| Ten short sprints, 30 s apart, cost about a quarter of peak power, and 6 min of rest does not give it all back | 10 x 6 s cycle sprints, 30 s rest: peak power down 24%, work per sprint down 27%, PCr down to 47% of rest. After 6 min rest power was still 13% down (PCr back to 85%, muscle pH still low). | mendez2012 |
| Sprint time slows only about 5% over a whole repeated-sprint set | Meta-analysis of team-sport repeated-sprint sets: average decrement 5.0%. Each extra 10 s of rest between sprints takes about 1.4 points off; each extra 10 m per sprint adds about 1.7. | rstmeta2023 |
| The same in basketball players | 12 x 20 m, 20 s rest, elite under-19 players: best 3.20 s, mean 3.36 s, decrement 5 to 6%. | marcelino2016 |
| Jump height falls a little and comes back slowly | Basketball players after 10 x 30 m shuttle sprints (30 s rest): countermovement jump 38.1 cm to 35.9 cm at 2 min (-5.8%), still 36.8 cm at 15 min (-3.4%); drop jump -4.9%, back to -2.1% at 15 min. | philipp2023 |
| Shooting suffers more than jumping | After 10 x 30 m shuttles, three-point accuracy 53.1% to 48.1%; with five cuts per sprint, 41.3%. After a game-like circuit (heart rate near 90% of max), three-point makes 47.4% to 39.3% (about a sixth fewer; centres lost most) and the release took about 0.1 s longer (0.7 to 0.8 s). Small groups, wide intervals. | brini2021, bourdas2024 |
| The fastest fatigue most | In repeated sprints the drop is inversely related to the first sprint: the quicker the player, the bigger his decrement. This fits CJ's "a sprinter uses up his bar". | girard2011 |
| How often a real game asks for it | Professional players: 3.5 to 4.2 high-intensity actions per minute of live play (8 to 11% of live time), about a third of live time in recovery-level movement, 0.9 to 1.4 jumps a minute. | ferioli2020 |

**After 1, 2 and 5 full-court sprints (task question).** No source times exactly this. Combining the above: one or two 28 m sprints
cost a fresh player almost nothing in speed (sprint decrement builds to about 5% only over a full 10 to 12 sprint set, and the first
sprints are the best); after five close together, expect speed 2 to 4% down and jump 2 to 4% down (estimate: between the first sprint
and the end-of-set figures above). Recovery half-time about a minute for most of it; a part (about an eighth) lasts more than 6 minutes.

## (c) Proposed model for ZBall

One value per player, **stamina S**, 0 to 1, with a long-term **cap C** (S can never recover above C). All rates are per second of game time.

**Drain** (scaled by the Stamina rating and a Fatigue rate slider like 2K's):

| What | Default | Basis |
|---|---|---|
| Sprinting (R2, at or above jog speed) | 0.085 a second | **proposal** from CJ's words: two court-length sprints in one possession (about 10 s, two launches) take the bar to about 0.07 (worked example). The real-world value is 0.053 a second (derived: the rate at which a full 10 x 6 s, 30 s rest set empties the bar with the recovery below, mendez2012 and bogdanis1995). So the default is 1.6 times real. |
| Jogging | 0.008 a second | **proposal**: real players spend about 10% of live time at moderate intensity and are not spent by it (ferioli2020); small enough that a jogger slowly recovers between bursts in practice. |
| A launch (start or cut from under 2 m/s to a sprint) | 0.03 each | **proposal**, keeps 2K's anti-spam purpose (each hard go costs extra) without boosts. |
| A dribble move | 0.02 each | **proposal**: 2K drains chained moves (dbltap-2k23); no physiology number exists. |
| A maximal jump (dunk, block, rebound) | 0.03 each | **proposal**: a jump is about a sprint second of effort; no source times it. |
| Contact (a push, a box-out held) | 0.01 a second | **proposal**; no source. |
| Stamina rating | drain x (1.5 - rating/99): 0.5 at 99, 1.0 at 50, 1.5 at 0 | **proposal**; linear because 2K's is (dbltap-2k23). |

**Recovery.** When not sprinting, S moves toward C with a half-time of **57 s** standing, walking, at a dead ball, a free throw or a
timeout (bogdanis1995, PCr half-time 56.6 s), and **2x that (113 s) while jogging** (**proposal**: active recovery slows resynthesis; no
number read). The bench (5v5) and half-time count as standing.
**Built (M79 (d), CJ 18 Dec 03:58: "stamina recovery appears to be zero in my test"):** the game refills 2K-like quickly, a half-time of
**4 s** standing or walking and **8 s** jogging or running without R2 (`fatHalf` 4, `fatJogSlow` 2); the real 57 s stays in the slider's note.
**Sprinting (M79, CJ 18 Dec 03:52):** only the sprint choice drains at the sprint rate: R2 for a person, a bot's sprint. Running at full
stick without R2 drains at the jog's rate and refills. Help, off-ball and 5v5 extra bots run at most at their jog unless they choose to sprint
(on in transition or for a loose ball; otherwise when the play is worth it and their bar allows, like the ball handler's rationing).

**Long-term cap.** C starts at 1 and loses **0.13 for each full bar spent** (derived from mendez2012: after a full repeated-sprint set
and 6 min of rest, power was still 13% down). C recovers with a half-time of **10 min** on the bench or at half-time only (**proposal**:
the slow part was not fully back at 6 or 15 min in mendez2012 and philipp2023). In 1v1 and 2v2 this is the only game-long fatigue.

**What a low bar does.** Nothing above half a bar (2K's shooting penalty also starts there, 2klab-amped). Below it, with
f = (0.5 - S) / 0.5 (0 at half a bar, 1 at empty), each body number is scaled by 1 - f x (its loss at empty):

| Body number | Loss at empty, real (source) | Loss at empty, ZBall default | Why the default differs |
|---|---|---|---|
| Top speed | about 10% (derived: a 5 to 6% set decrement, rstmeta2023, marcelino2016, means the last sprints are near 10%) | 25% | **proposal**: CJ's "nearly useless"; at real values a tired player is barely slower |
| Acceleration | 24% (mendez2012, peak power) | 30% | **proposal**, rounded up with speed |
| Vertical (jump height) | 6% (philipp2023, CMJ at 2 min) | 6% | real |
| Jump-shot make chance | 17% (bourdas2024, 47.4% to 39.3%; brini2021 9 to 22%) | 17% | real |
| Jump-shot release | +0.1 s (bourdas2024) | +0.1 s | real |
| Dribble move speed | none measured | 15% | **proposal**: 2K says dribbling works less well (ludo-2k24) |
| Defensive reaction delay | none measured | +0.08 s | **proposal**: 2K's "cone on defence" (magicgw-2k26) |

Dunk choice needs no rule: lower speed and jump shrink the take-off window (`dunkWindow`), so a tired player lays up instead. Note for
CJ's aim to slow the dunks: physiology moves the jump only 6%, so the slowing comes mostly from approach speed and acceleration.

**How bots see it.** Bots read their own S and their man's (S is visible: drawn as a bar, like 2K's). All thresholds are **proposals**:
- A tired man is a target: when the man guarding a bot's ball handler has S under 0.35 and the bot's own S is over 0.6, attacking him
  (drive, isolation, a sprint in transition) scores higher in the bot's weighted choice; the help defender leans toward him.
- A tired bot rests: with S under 0.35 a bot jogs back instead of sprinting unless the ball is loose or it is the last defender, does not
  leak out, walks the ball up, and picks a set play over a drive; in 5v5 it asks to sub at C under 0.6.
- Real players spend about a third of live time in recovery-level movement (ferioli2020): the overnight run can check bots do too.

## Worked example: CJ's case (Pass line 3)

A fresh sprinter (Stamina rating 50, so drain x 1.0) runs the court twice in one possession: about 5 s each way from a standing start
(28 m at 7.0 m/s, `sprintSpeed`, plus about 1 s to get up to speed, `docs/research/movement-realism.md`), with 3 s of jogging between. Both starts count as launches (game default only; the real-world column has no launch cost).

| Moment | S (game default) | S (real-world rates) |
|---|---|---|
| Start | 1.00 | 1.00 |
| After the first length | 0.55 | 0.74 |
| After the second length | 0.07 | 0.45 |
| Next play, 10 s later (made basket, ball inbounded) | 0.17 | 0.51 |
| 30 s later | 0.35 | 0.62 |
| 60 s later | 0.55 | 0.74 |

Long-term cap after this: C = 1 - 0.13 x 0.93 = 0.88 (game default; 0.93 of a bar spent).

On the next play (S 0.17, so f = 0.65), with the game defaults:
- Top speed 7.0 m/s x (1 - 0.25 x 0.65) = **5.9 m/s** (-16%), acceleration -20%.
- Jump -4% (a 0.80 m vertical becomes 0.77 m); jump-shot makes x 0.89 and the release 0.065 s slower.
- If he sprints again at once he is empty within about 2 s: top speed 5.25 m/s, which is barely above a 4.5 m/s jog. That is CJ's
  "nearly useless for the next play".

With real-world rates the same player is at 0.51 on the next play: **no penalty at all**, which is what the physiology predicts for a
real athlete. The difference is the drain slider and the speed loss at empty; both are written so CJ can tune the feel.

## (d) What the overnight hunt should record

Per player, per game, in the stats record (`stats.js` reads only):
1. S and C at every shot, dunk attempt, layup, steal and block attempt (bins: over 0.5, 0.25 to 0.5, under 0.25).
2. Sprint seconds, launches and dribble moves per possession, and the possession's lowest S.
3. Dunk attempts and make rate by S bin (the check that fatigue slows the dunks), and approach speed at take-off by S bin.
4. Jump-shot make rate and release time by S bin (against the 17% and 0.1 s above).
5. Share of live time each player spends recovering (S rising), against about a third in real games (ferioli2020).
6. Bot choices: how often a bot attacks a tired man (S under 0.35) and how often a tired bot rests, with the outcome.
7. Lowest C at the end of each game, and possessions played with C under 0.8.

## Sources

Ids in `data/reference/sources.json`. Game: dotesports-2k23, dbltap-2k23, godisageek-2k23, hoopsgamers-2k23-sliders, ludo-2k24,
magicgw-2k26, 2klab-amped, nerdstash-2k21, os-forum-2k17. Physiology: bogdanis1995, mendez2012, rstmeta2023, marcelino2016,
philipp2023, brini2021, bourdas2024, girard2011, ferioli2020. Proposals: M70-proposal.

Not found: 2K's drain and recovery rates, how dead balls and free throws are treated, any long-term fatigue rule in current 2K, and any
study timing exactly 1, 2 and 5 full-court sprints.
