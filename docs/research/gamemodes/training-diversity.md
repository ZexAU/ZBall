# Keeping bots different when the training is free: avoiding "everything evolves into crab"

Written 17 Dec 2026 by the game-mode research chat (Agent project), for CJ. Research note, no task, no game change. Code
references are to `main` on 17 Dec 2026.

## CJ's concern (17 Dec 2026, his words)

"one concern i have is we have a training platform set up to run games headless to make the bots better. how will we assign stats
to bots and allow the training to still freely run. ie. the training learns that team based 3 point play is ideal, so the bots learn
heavily how to do that, and nothing else. how do we ensure that when we build a slasher, we have an AI that slashes because it's
the ideal outcome for that player, and not just let them slide back into the "crab build" of 3&D (everything evolves into crab)"

CJ's reaction (17 Dec 2026): "i like the idea, and it proves there's a lot more concepts that i didn't consider. ensure it makes its
way into a note"

## Short answer

Bots collapse into one style when **every bot is trained on the same body against the same opponents**: then there is one best
answer, and the search finds it. They stay different when three things are true:

1. **The training plays each bot with its own body and ratings.** A slasher with a 40 three-point rating and a 92 dunk rating misses
   threes and finishes at the rim, so the search itself pushes him to drive. He slashes because it is his best option, not because a
   rule says so.
2. **The opponents learn back.** If every bot shoots threes, defenders that learn to run shooters off the line make the drive worth
   more again. Strategies that can be countered stop being "the answer".
3. **The search keeps the best of each style**, not just the single best overall, so a great slasher survives even when the league's
   overall best is a shooter.

On top of that, a small **identity pull** (personality) can keep a player near his style when the numbers are close, and the season
growth loop (`growth.md`) can move him away from it when his situation really changes.

## 1. What the tuner does today

From `docs/bot-tuning.md` and `tools/tune-bots.js`:

- It searches about 40 named decision values per **profile** (balanced, gunner, slasher) with CMA-ES, playing 1v1 games against the
  three hand-tuned bots and the profile's own last three bests.
- The score is net rating minus a **realism penalty** for any offensive number outside a band around the real league average
  (shots at the rim, threes as a share of shots, three-point percentage and so on).
- **The slasher is a slasher because its shot-mix targets say so** ("most shots at the rim, few threes"), not because of its body.
  As far as the code shows, every profile is tuned with the game's default builds, so a slasher profile and a gunner profile are
  the same body with different targets.
- The design already plans **archetypes as soft bounds** (`docs/ai-architecture.md` section 6): drifting outside a style's range
  costs fitness, so outliers are possible but rare (CJ, 13 Dec).

That works for three profiles. It does not scale to a league where every player is his own package: hand-writing shot-mix targets
for each player is exactly the "assigned style" CJ wants to avoid, and dropping the targets lets everyone drift to the same answer.

## 2. Why collapse happens (and why some of it is real)

- **One body, one answer.** With identical bodies and a payoff where threes are worth 1.5 times a two, the best policy is the same for
  everyone. That is the crab.
- **Fixed opponents.** Against opponents that never adapt, the first strategy that beats them is kept forever.
- **Part of it is real basketball.** The NBA's three-point share of shots jumped to 42.2% in 2024-25 from 39.5% the season before
  ([The Ringer](https://www.theringer.com/2025/10/10/nba/seven-charts-that-explain-the-21st-century-nba)), and 2-point jumpers are
  now under 12% of shots. But even in that league, taking more threes does not guarantee winning; efficiency matters more
  ([Berkeley Sports Analytics](https://sportsanalytics.studentorg.berkeley.edu/articles/three-point-revolution.html)). The game's
  realism bands already hold the league to real averages; the job is to let **individual** players sit far from the average when
  their bodies justify it.

## 3. What works elsewhere

| Method | What it does | Source |
|---|---|---|
| **League training** | DeepMind's AlphaStar trained main agents against a league that included **exploiters**, agents whose only job is to find and beat the main agents' weaknesses, so dominant strategies are overcome inside the training. Main exploiters train against the current main agents; league exploiters look for blind spots of the whole league. | [Game Developer](https://gamedeveloper.com/design/how-alphastar-became-a-starcraft-grandmaster); [summary](https://xlnwel.github.io/blog/reinforcement%20learning/AlphaStar) |
| **Mixing in past versions** | AlphaStar's main agents also played frozen past versions, about a fifth of the time, to avoid "strategy collapse". | [CMU lecture slides](https://www.cs.cmu.edu/~sandholm/cs15-888F26/Lecture13-Slides.pdf) |
| **Anchoring to human play** | AlphaStar used imitation of human replays so it did not forget strategies during training. | [DeepMind](https://deepmind.google/discover/blog/alphastar-grandmaster-level-in-starcraft-ii-using-multi-agent-reinforcement-learning/) |
| **Quality diversity (MAP-Elites)** | Instead of one best answer, keep the best answer for each cell of a map of styles (for example "share of shots at the rim" by "share from three"). It returns many high-performing but different solutions, and tends to find a better overall one too. | [Mouret and Clune 2015](https://arxiv.org/abs/1504.04909) |

The tuner already does the second one in a small way (it plays the profile's own past bests).

## 4. A proposal for ZBall

### 4.1 Train judgement, not style

Split what is learned from what is given:

- **Learned (shared):** how a smart player *values* options: how much a contest, the clock, a lane, a teammate's position is worth.
  This is basketball IQ's job (`docs/iq-spec.md`).
- **Given (per player):** his body and ratings, which decide what each option is actually worth for him. The bot's self-knowledge
  already reads its own ratings when it judges a shot (`shotIQ`, self-knowledge).
- **Per player, slow:** tendencies and personality, which tilt choices when options are close, and which move with the season
  growth loop (`growth.md`), not with the overnight tuner.

With this split, one well-trained judgement produces a slasher from a slasher's body and a shooter from a shooter's body, without
writing a target for either.

### 4.2 Train on many bodies

Every generation plays each candidate on a spread of builds (the presets and gallery builds: balanced, sharpshooter, slasher, big),
and scores it on all of them. A value set that only works for shooters loses on the slasher and big builds.

### 4.3 A league that fights back

Add exploiter opponents to the pool: defensive bots tuned only to beat the current best offence (for example running shooters off
the line, `iqScout` and closeout values), and offensive bots tuned to beat the current best defence. Keep frozen past bests in the
pool too, as now.

### 4.4 Keep the best of each style

Replace "keep the single best" with a style map: two axes measured from play (share of shots at the rim, share from three), each
cell keeps its own best. A cell is a style; its elite is the best bot of that style. New players can be seeded from the cell that
matches their body.

### 4.5 Identity as a visible, tunable pull

Keep the soft archetype bound, but tie its strength to personality (for example a stubborn or high-ego player keeps his habits
longer, an adaptable one drifts faster). It is a slider and can be 0 (principle 7, principle 9: it tilts close choices, never overrides
a clearly better one).

### 4.6 Checks that prove it works

| Check | Passes when |
|---|---|
| **Body swap** | The same learned judgement, given a slasher build, takes most shots at the rim; given a shooter build, most from three. |
| **Exploit test** | Each style's elite still scores within the principle 9 band (1.0 to 1.1 points per possession) against the exploiters. |
| **League realism** | The league as a whole stays inside the existing realism bands. |
| **Spread** | The spread of shot mixes across players stays wide over many generations instead of shrinking to one point. |
| **The two Johns** | Same judgement, different team contexts, and the season loop makes them diverge (`growth.md`). |

## 4.7 Update after the player-model report (17 Dec 2026)

CJ's answers in `player-model-report.md` (16 Dec) change two parts of the proposal above:

- **Q4:** "tendencies are per player, measured from that player alone, with no presets. There will be no set roles once the true
  ranked ladder exists." So 4.4's style map is a **measurement** (where players end up), never a seed or a label, and 4.5's identity
  pull anchors to the player's **own past tendencies** (his history), not to an archetype. How a brand-new player's tendencies start
  is still to define; the report proposes that personality sets them (its G.4 #17).
- **Q12:** "Shot location should come only from how the bot chooses to play, based on its AI training, not from role data." This is
  the body-swap idea of 4.1 and 4.2: a slasher's shot map comes from his body and his training, not from a target.

Both replace the "archetypes as soft bounds" design in `docs/ai-architecture.md` section 6. That line is logged as CJ's
(13 Dec), but CJ says he never asked for it (17 Dec; see `player-model-decisions.md` section 2). Recording the newer answers
in `docs/DECISIONS.md` is outside this folder, so it is left to the Mediator.

## 5. Suggested order

1. Body swap test on today's tuner: tune once on several builds and see whether the slasher build drives without a slasher target.
   This measures how much of the problem the bodies already solve.
2. Exploiter defenders in the opponent pool.
3. The style map (keep the best per cell).
4. Personality-based identity pull, once personality exists.

Step 1 is small and answers the main question with numbers before anything is built.

## Sources

- [The Ringer: seven charts that explain the 21st-century NBA](https://www.theringer.com/2025/10/10/nba/seven-charts-that-explain-the-21st-century-nba)
- [Berkeley Sports Analytics: the three-point revolution](https://sportsanalytics.studentorg.berkeley.edu/articles/three-point-revolution.html)
- [Game Developer: how AlphaStar became a StarCraft grandmaster](https://gamedeveloper.com/design/how-alphastar-became-a-starcraft-grandmaster)
- [AlphaStar summary (league roles)](https://xlnwel.github.io/blog/reinforcement%20learning/AlphaStar)
- [CMU: AlphaStar lecture slides](https://www.cs.cmu.edu/~sandholm/cs15-888F26/Lecture13-Slides.pdf)
- [DeepMind: AlphaStar](https://deepmind.google/discover/blog/alphastar-grandmaster-level-in-starcraft-ii-using-multi-agent-reinforcement-learning/)
- [Mouret and Clune (2015): Illuminating search spaces by mapping elites](https://arxiv.org/abs/1504.04909)
- ZBall: `docs/bot-tuning.md`, `docs/ai-architecture.md` section 6, `tools/tune-bots.js`, `tools/tune/specs.js`, `docs/iq-spec.md`, `growth.md`
