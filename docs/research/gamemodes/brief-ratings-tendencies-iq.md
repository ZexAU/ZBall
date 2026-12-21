# Research brief: a complete model of a basketball player (ratings, tendencies, IQ, personality, stats)

Written 17 Dec 2026 by the game-mode research chat (Agent project) for CJ to hand to an outside research run. Self-contained: the
researcher does not need access to the ZBall repo.

## 1. Context

ZBall is a basketball video game in development: a **realistic feel** (real ball, rim, body and reach numbers, real physics) shown
in an arcade style. It runs in the browser. Today it plays 1v1 and 2v2; full 5v5 is planned. Bots play by weighted decisions with
a "basketball IQ", and every game is recorded as stats.

The long-term goal is a career mode in which **every player, human or bot, is their own package**: body, ratings, tendencies, IQ,
personality and history, all of which **grow from what the player actually does** over a season. Example: a rookie passer on a team
that lacks a facilitator gets better at passing and never develops scoring; a rookie on a terrible team has to score everything,
develops scoring and scoring IQ, and his passing tendencies decay until he is a liability on a good team.

The game has very little of this model today (inventory in section 3). This brief asks for the research that would let it be
built properly, once, so it does not need redesigning when 5v5, seasons and careers arrive.

## 2. The rules the model must fit

These are fixed design decisions. Proposals must respect them, or say clearly where they conflict.

1. **Four separate layers.** Ratings are what the body and hands can *execute*. Tendencies are what the player *prefers* to do.
   IQ is how *well he judges* what to do. Personality is *who he is*: how he grows and how he behaves off the court. A value that
   mixes two layers is a design smell.
2. **Ratings are absolute, 0 to 99**, and mean the same at every height. 99 is the best any human body has measured (sourced).
   Height and body only cap how high a rating can go.
3. **Every effect is physical and visible.** A rating changes what the body does (speed, reach, release, timing window), never a
   hidden dice roll that overrides what the player saw. Make chances come from a shot model with visible inputs.
4. **Every number has a source.** Real-world values (ranges, distributions, averages, development curves) cite a source.
   Opinions and game-design choices are labelled as such.
5. **Humans and bots share one model.** The same package and the same growth rules; the human chooses where his growth goes, a
   bot's personality chooses for it.
6. **Built to grow.** It must work for 1v1 and 2v2 now and 3v3 and 5v5 later, for one season now and multi-season careers later,
   without renaming or reshuffling what exists. New fields are added, old ones are never repurposed.
7. **Personality is open-ended.** The owner expects room for about 20 distinct personalities; do not fix a count. Propose a small
   set of underlying traits from which many personalities can be described.
8. **Stats are a feature.** The owner wants to see everything, presented well. Every stat should be measurable from the game's
   own play.

## 3. What exists today (inventory)

**Ratings (0 to 99 each):** close shots and layups, mid-range, three-pointers, free throws, dunking, ball handling, block,
perimeter defence, rebounding, strength, speed, quickness, vertical, steal ("hands"). Body: height, wingspan, weight. A build's
overall is the sum of rating prices against a soft cap.

**Tendencies:** one set per bot *type*, not per player. Six decision weights (shoot, drive, three, attack, patience, pass) and about
twenty tuning constants (for example long-two penalty, drive commitment, late-clock bonus, smother respect), learned from simulated
games. Named types exist (for example "gunner").

**IQ:** 22 components in five groups, set together by one difficulty level today:
- Shooting judgement: self-knowledge, shot selection, shot discipline, poise, composure.
- Reading the floor: block read, contest read, drive read, passing vision, offensive read lag, defensive read lag, decision speed.
- Clock and tempo: clock awareness, pace.
- Rebounding and loose balls: flight read, rebound position, anticipation.
- Defence: scouting, closeout discipline, help positioning, foul discipline, off-ball movement.

**Personality:** none.

**Stats recorded per player per game:** points, field goals and attempts, threes, free throws, offensive and defensive rebounds,
steals, turnovers, fouls, and the decisions taken. Shot-level records include zone, contest, meter timing and make chance.
**Not recorded:** assists, blocks, potential assists, deflections, screens, plus-minus.

## 4. Research questions

### A. Ratings (execution)

1. What do established models use? Survey at least: NBA 2K attributes and badges, Football Manager (technical, mental, physical
   and hidden attributes), EA FC, a basketball management sim (for example Basketball GM or Draft Day Sports), and what real
   scouting reports and combines measure.
2. Propose a **complete set of 5v5 ratings**: for each, a one-line definition, the **real-world measurable proxy** (combine test,
   tracking stat, play-type efficiency), the **real-world range** with its source, and the **physical effect** it would have in a
   physics game (what it changes in the body or the ball). Cover at least: shooting by range and situation (catch, off the dribble,
   moving, contested), finishing types, post play, passing types, ball security, screening, off-ball movement, on-ball and help
   defence, pick-and-roll defence, post defence, rim protection, rebounding (offensive, defensive, box-out), stamina, durability,
   and hustle.
3. Which ratings are really one skill (should be merged), and which hide two (should be split)?

### B. Tendencies (preference)

1. Survey NBA 2K's tendency list and real-world play-type data (for example isolation, pick-and-roll ball handler and roll man,
   spot-up, post-up, hand-off, cut, off-screen, transition, putbacks), shot-location distributions, usage, touches and pace.
2. Propose a **complete tendency set**, each defined by a measurable frequency, with **real distributions by archetype** (how often
   a typical point guard, wing, big and so on does each thing), sourced.
3. How do tendencies relate to context (score, clock, teammates, defender)? Which should be fixed preferences and which situational?

### C. Basketball IQ (judgement)

1. What does sport science say basketball decision-making is made of? (For example anticipation, visual search, pattern
   recognition, decision time, option evaluation.) Cite studies, including expert-versus-novice research.
2. What do coaches mean by "basketball IQ"? Collect the components coaching literature names.
3. Reconcile both with the 22 components above: keep, split, merge, add. Add what 5v5 needs: spacing, screen navigation, help
   rotations, switching, communication, transition defence, team concepts.
4. For each component: a definition, how it could be **measured from play**, and how it differs from the matching tendency and
   rating.

### D. Personality (who he is)

1. What does sports psychology say about personality in athletes? (For example the Big Five, grit, coachability, competitiveness,
   mental toughness.) What predicts development and longevity?
2. How do games model it? (Football Manager's hidden attributes and personality labels; others.)
3. Propose a **small set of underlying traits** from which about 20 recognisable personalities can be described, with how each
   trait would affect growth, tendencies on court and behaviour off court (training habits, where he spends his free time,
   how he reacts to losing or to a rival). Do not fix the number of personalities.

### E. Stats (recording and showing)

1. List the full box score, advanced stats (for example true shooting, usage, assist rate, rebound rates, on/off, plus-minus) and
   tracking or hustle stats (for example potential assists, deflections, contested shots, screen assists, rim protection), each
   with its definition and formula.
2. For each, say whether a physics game can measure it directly from play, and what it needs to record.
3. How do good stats sites and games present player stats? Examples of presentation that make stats readable and enjoyable
   (cards, shot charts, percentiles, trend lines, comparisons).

### F. Growth and ageing

1. Development and ageing curves **per skill family** (shooting, athleticism, IQ and so on): when each grows, peaks and declines,
   sourced.
2. Evidence on how usage, practice and playing time change skills (deliberate practice, role effects).
3. How growth systems in games fail (opaque potential drops, runaway stars, grind) and how to avoid it.

### G. How the layers connect

A diagram or table of how ratings, tendencies, IQ and personality affect one another and the stats, and which of them growth
should touch, in what order.

## 5. Deliverables

1. A **report** (markdown) with a short summary, then one section per question area A to G.
2. **Taxonomy tables** for ratings, tendencies, IQ and personality traits: name, definition, measurable proxy, real-world range or
   distribution, source, physical or behavioural effect, and status against the inventory in section 3 (keep, split, merge, new).
3. A **stats catalogue**: name, formula, measurable in a physics game (yes, with this recording, or no).
4. A **schema sketch** of the player package (for example JSON) that shows how all layers, history and growth state fit, with
   versioning and room for new fields.
5. **Open questions** for the owner, in plain language, each with options and a recommendation.
6. A **sources list**: every source opened, with links. Numbers come from pages actually read, not from search snippets.

## 6. Out of scope

- Writing game code.
- Choosing balance numbers for the game (the report gives real-world numbers; the game tunes later).
- Real player names, team names or licensed data in examples (use invented or anonymised examples).

## 7. What good looks like

A designer could take the tables and build the player package without coming back with questions about what a field means, how
it is measured, or where its range came from; and adding 5v5 or careers later would mean adding rows, not redesigning.
