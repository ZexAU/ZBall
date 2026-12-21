# ZBall player model: combined research report

*Ratings, tendencies, IQ, personality, stats, growth, and how they connect. Research for CJ's brief "a complete model of a basketball player". Combined on 16 December 2026 from five research parts in this folder, and updated the same day with CJ's answers to the open questions.*

**How to read this report**

- **Order.** CJ's decisions first, then the summary, then sections A to G, then the taxonomy tables (T), the stats catalogue, the schema sketch (S), the decisions and open questions (Q) and one merged list of sources. An appendix (N) keeps each part's notes for the combiner.
- **Numbering.** Sections A to F come from the five research files and keep their own numbering, prefixed by the section letter: "section 4.1" inside A is **A.4.1**. Part C already numbered itself C1 to C8, and D and F use D1 to D6 and F1 to F3. A reference such as "B notes 4" means note 4 in appendix N.B.
- **Labels.** Every real-world number cites a source that was opened. The parts use slightly different labels for the same ideas:
  - **[Design]**, **[design]**, **[design choice]** and **"design proposal (opinion)"** all mark a game-design proposal or opinion, not a finding.
  - **[A]** and **[computed]** mark the research's own calculation from a public dataset, with the method given.
  - **[inferred]** marks reasoning, not a finding; **[secondary]** a number read in a paper that cites the original; **[community]** a rule worked out by a game's players, not its developer.
- **Source tags.** Tags such as [G1], [O5], Sc12 or BR-G are local to the section that uses them. The merged Sources list shows each source once, with "cited as" telling you which section used which tag (for example "A G1" or "C Sc12").
- **What is new in this combined file.** The decisions table, the summary, section G, the master field list (T.1), the schema sketch, the decisions and open questions and the merged sources were written when combining. Everything in A to F is the parts' own text, with the field keys changed where G.4 settles a name, the rows in T.2 that CJ's decisions changed, and boxes marked **CJ decided** where a decision replaces a proposal.
- **Examples** use no real player or team names. No balance numbers are proposed.
- **Working files** with fuller evidence sit beside this report: `A-work/`, `work/` (part B), `C-work/` and `DF-work/`.

## CJ's decisions (16 December 2026) and what they changed

CJ answered the 13 open questions on 16 December 2026. This report has been updated so the answers run through the summary, section G, the taxonomy tables, the schema and the example files. Sections A to F are still the research as written; where they say something a decision has replaced, a box marked **CJ decided** sits at that place. Sourced numbers are unchanged. The decisions are CJ's; where the report had to read a short answer, the reading is marked **[reading]**.

| Q | Topic | CJ's decision | Status | What changed in this report |
|---|---|---|---|---|
| 1 | What 99 means | The meaning of 99 is defined per rating and will vary from stat to stat. Even the best real three-point shooter, who might rate 98 to 99 in some games, is not "video game good". | Decided in principle; the per-rating anchors are still to define | Rule 2's "99 = best human measured" is replaced by a per-rating 99 anchor. The key registry gets an `anchor_99` entry for every rating (to define). Summary, G.1, S.1, S.3, A.6 box |
| 2 | Where a typical pro sits | (b) About 75. All-time greats around 95, franchise players in the 90s, veterans in the 80s. | Decided | Recorded as the scale's design anchors [CJ decision, not a sourced number]. Summary, G.1, T.1 |
| 3 | IQ and tendencies for a player you control | (b) Measured from his own choices and data, with a push towards high-level stats. | Decided; the size and target of the push are to define | G.7 rewritten. They also drive him whenever the AI controls him, as option (b) said. Q3 box in C7 |
| 4 | Tendencies per player or per bot type | Neither preset option. Tendencies are per player, measured from that player alone. There are to be no set roles once the ranked ladder exists. | Decided | Role presets removed: B's 8 archetypes stay as research findings only, not seeds or labels. `archetype_seed` removed from the schema; the archetype label removed from G.4 #20; per-bot-type tendencies added to the retired keys. G.1, G.4, T.1, S.2, S.3, boxes in B.2 and B.3.3 |
| 5 | Scales for IQ and personality | IQ is hard to put a number on; wait for more development. | **Deferred by CJ** | Still open. IQ's 0 to 99 anchored scale and personality's percentile are kept as placeholders, marked provisional. Boxes in C6 and D3 |
| 6 | How much personality the player sees | Ideally everything: a label for a quick view, and a full breakdown in advanced stats. | Decided | Exact trait and motive values are shown in advanced stats, with the causes of every change. G.1, T.1, D5 box |
| 7 | Randomness | Needs more development before an answer. | **Deferred by CJ** | Still open. Rule 3 (no hidden dice) stands as the brief wrote it. A.6 item 2 stays a question |
| 8 | Badges or perks | (b) Discrete perks that change behaviour. | Decided; the badge list and tiers are to define | New **badges** block in the record and registry. G.8 sets out how badges stay visible [Design opinion]. Box in A.1.7 |
| 9 | Dunking | (b) A dunking rating, influenced by reach, vertical and hand size (a). | Decided | `dunking` stays a rating (no longer retired); `contact_finishing` no longer absorbs it. G.4 #18, T.1, T.2, S.2, S.3 |
| 10 | Shooting on the move | Split it into two ratings now. | Decided | `shooting_in_motion` becomes `off_dribble_shooting` and `moving_catch_shooting`. Ratings go from 36 to 38. G.4 #23, T.1, T.2, S.2, S.3 |
| 11 | Potential | Randomised per player. In the draft it is approximate, based on scouting: an advanced career feature where the player spends resources to scout certain players, revealing more over time. In the main career, before the player has any influence, it is randomly assigned, with roughly accurate hints per stat such as "has potential", "seems lacking" or "a real talent". | Decided; scouting costs and hint wording are to define | `growth.potential` is now per rating, with a stored hint per rating. Scouting knowledge lives in the scout's career record. G.9, T.1, S.2, S.4, boxes in F2 and F3 |
| 12 | Shot location by role | No follow-up. Shot location should come only from how the bot chooses to play, based on its AI training. | Decided | The gap and the follow-up are removed. Zone and location tendencies are measured from what the bot does, never seeded from role data **[reading]**. Summary, B.6 box |
| 13 | How personality traits co-vary | Independent. | Decided | Traits are generated independently; the trait-correlation gap is closed. Summary, appendix N.D box |

**Still to define** (from the decisions above): the 99 anchor for each rating (Q1); the size and target of the push towards high-level stats for a human-controlled player (Q3); how a brand-new player's tendencies start before he has played (Q4); the badge list and tiers (Q8); scouting resources and the potential hint wording (Q11). Q5 and Q7 stay open until more development.

---

## Summary

**The model in one paragraph.** A ZBall player is a body plus four layers. **Ratings** (38, 0 to 99, with the meaning of 99 set per rating) say how well his body executes an action when rested and unhurried. **Tendencies** (54 keys: rates and mixes, 0 to 1) say how often he picks each option at a named decision point. **IQ** (35 fields; 0 to 99 provisional) says how quickly and accurately he reads the floor and whether his choice fits the situation. **Personality** (7 traits and 3 career motives; percentile 1 to 99 provisional, shown in full in advanced stats) says how he grows, how his behaviour drifts under pressure, fatigue and attention, and what he wants from a career. On each decision, IQ narrows the options to those close to the best he can see, tendencies choose among them, personality shifts both in visible states, and ratings, body, badges with stated effects and physics decide the outcome. Every choice and outcome goes into an event log; stats are computed from it, and growth reads the stats. Humans and bots share the one record. CJ's answers to the open questions (16 December 2026) are built in; the table before this summary lists them and what they changed.

**Main findings, one line each (details in the sections named)**

1. **Ratings (A).** 36 ratings (38 after CJ's decisions) in six families, each tied to a physical engine parameter and a real-world proxy. Five of today's ratings mix execution with judgement (steal, block, perimeter defence, rebounding) or hide several skills (quickness, close shots); they split. Shooting stays one family because free-throw, mid-range and three-point accuracy share a "touch" factor (corrected r 0.53 to 0.63), while rim finishing is a different skill. The research proposed dunking as derived from body; CJ decided to keep it as a rating influenced by reach, vertical and hand size, and to split shooting on the move into two ratings.
2. **Tendencies (B).** A tendency is a measured frequency at a decision point, so the game can count it, compare it with real data and grow it. Real players differ most in their play-type mix: about 800 NBA player-seasons cluster into 8 stable roles. The research proposed them as presets; CJ decided against role presets, so tendencies are per player and measured from that player alone, and the 8 roles stay as research. Context (shot clock, score, recent makes) shifts everyone in measured ways, so it is modelled as shared functions plus a few per-player sensitivities, not hundreds of situational values.
3. **IQ (C).** Decision skill is the largest expert-novice gap in sport cognition (g = 0.77 across 142 studies), and every real decision instrument scores choice separately from execution. IQ splits into perception, anticipation and choice; decision speed and decision quality are separate fields. Today's 22 components become 35 fields. IQ is measurable from play as "value chosen minus best value available".
4. **Personality (D).** Traits predict a single game weakly but development, practice, burnout, fouls and team climate more strongly. Seven traits and three career motives are proposed; mental toughness, coachability, leadership and burnout risk are derived, not stored. Sixteen example personalities come from an ordered rule list, so new ones can be added without new traits.
5. **Stats (E).** A physics game can measure almost everything the NBA does, and more exactly, if it records about 14 more event types (passes, touches, screens, contacts, possessions, matchups). Record facts, derive credits. Keep a reference make chance for every shot so difficulty, skill and execution can be told apart. Team formulas must use N players, not 5.
6. **Growth and ageing (F).** Skills age on three clocks: athletic first, finishing in the mid-20s, touch and knowledge latest. Individual peak ages vary a lot (SD about 2.8 years), practice matters less at the top, and unused skills decay slowly. Game growth systems fail through grind, league inflation, unrealistic jumps and hidden ceilings; the fixes are growth only from play, visible causes and league-level checks.
7. **How the layers connect (G).** 22 overlaps between the parts are settled so that each field sits in exactly one layer (G.4), and CJ's split of shooting on the move is row 23. Growth changes tendencies fastest, then IQ, then ratings, then personality, which reproduces the brief's rookie example: on a bad team his shooting tendencies rise first, his passing reads fade next, and his passing execution barely moves.

**The biggest decisions made here [Design]**

- Poise and composure leave IQ and become the personality trait Composure; shot discipline splits into IQ (knowing), tendency (wanting) and Discipline (drifting when tired).
- IQ sets a tolerance band around the best option it perceives; tendencies choose inside the band. Low IQ shows a player's tendencies; high IQ hides poor ones.
- All keys use British spelling and never change meaning; a key registry records every retired key and where its value went.
- The personality label, overall rating and whether he can physically reach the rim are derived and shown, never stored as drivers.

**CJ's decisions built in (table at the top).** 99 is defined per rating (anchors to define); a typical pro sits about 75, all-time greats around 95; a human's IQ and tendencies are measured from his own play with a push towards high-level stats; tendencies are per player with no role presets; personality is shown in full; badges are perks that change behaviour, kept visible; dunking is a rating; shooting on the move is two ratings; potential is randomised and revealed by scouting and hints; shot location comes only from how the bot plays; traits are independent.

**Still open.** The scales for IQ and personality (Q5) and randomness (Q7), both deferred by CJ until more development, and the items listed as still to define in the questions section.

**Biggest gaps.** Per-player defensive choice data; touch and passing shares per player; defensive decision science; IQ age curves past age 12; real-world ranges for the moving-catch shooting rating; release time, pass types, screen and box-out force.

**Deliverables in this file.** CJ's decisions (before this section); summary (this section); report sections A to G; taxonomy tables (T); stats catalogue (SC); schema sketch (S); decisions and open questions (Q); merged sources list. The parts' own notes for the combiner are kept as an appendix so references to them still work.

---

## A. Ratings (execution)

*Section A comes from the research file `A-ratings.md` in this folder, unchanged except for heading numbers, the key renames in G.4, and its taxonomy tables, notes for the combiner and source list, which moved to the places named. Its sources are in the merged Sources list at the end, marked "cited as A". CJ's decisions of 16 December 2026 (table at the top) replace some of its proposals; a box marked **CJ decided** sits at each place affected.*

Research for section 4.A of the player-model brief. Written 16 Dec 2026 (UTC). Covers what the body and hands can **execute**; tendencies (B), IQ (C), personality and growth (D, F) and stats (E) are other parts.

**How to read this file**

- Every real-world number carries a source tag in square brackets; the tags are listed in the merged Sources at the end of this report as "A tag". Numbers come from pages or raw data files that were opened, either in this run or in the earlier ZBall briefs (tag **P**, where the earlier brief opened the page and recorded the value).
- **[A]** marks my own calculation from raw data (method given). **[Design]** marks a game-design proposal or opinion, not a finding.
- No real player or team names appear in examples. "Best" means the best measured value in the named source.
- Working files with full percentile tables are in `player-model/A-work/` (survey-games.md, proxies-offence.md, proxies-defence-physical.md). This report is the summary; the work files hold the detail.

### A.0 Summary of section A

1. **Proposed set: 36 ratings in six families** (physical 10, shooting and finishing 9, handling and passing 7, screening and post 2, defence 6, rebounding 2), plus body measurements that cap them. Every rating has a real-world proxy and a physical parameter it changes in the engine. Table in section 3.
2. **The current 14 ratings mostly hold, but five of them mix layers or hide two skills.** "Steal", "block", "perimeter defence" and "rebounding" each mix an execution part (hand speed, jump timing, footwork, securing the ball) with a judgement part that already sits in the IQ list (anticipation, block read, help positioning, flight read, rebound position). "Quickness" hides three physically different abilities (first-step acceleration, lateral slide, change of direction). "Close shots and layups" hides layups, floaters/hooks and finishing through contact.
3. **Real data supports keeping shooting split by range, but as one family.** From pooled 2017-18 to 2025-26 NBA data [A], free-throw % correlates 0.63 with three-point % after correcting for noise, long mid-range 0.53 with three, and at-rim finishing about 0 with three. Free throw, mid and three share a common "touch" factor but are not one skill; rim finishing is a different skill. Catch-and-shoot and pull-up 3P% correlate 0.60-0.67, so off-the-dribble shooting deserves its own rating.
4. **Several things that games call ratings are not execution in ZBall's model**: hustle (effort, a tendency or personality trait), help defence, off-ball movement, shot IQ, pass vision and "contested shooting" (composure). These should not be ratings. Dunking is mostly a consequence of body (reach plus vertical) and should be derived, with a small execution part kept under contact finishing.
5. **Games that tie ratings to visible physics exist and are accepted by players**: EA FC's acceleration types (body-driven speed curves), 2K's rating-widened shot timing window, EA NHL's physics-described balance and strength. Basketball GM is the pure-probability opposite. ZBall's rule 3 is closest to FC and 2K at their most physical.
6. **The biggest open decision is the anchor of the absolute scale.** "99 = best any human measured" works cleanly for basketball skills (the best NBA season is the best measured human), but for speed, strength and aerobic capacity the human record comes from other sports (100 m top speed 12.3 m/s [X2] against about 6-7 m/s measured in basketball games [P4]). That would put every basketball player's speed below 70. Options are in section 6.
7. **Biggest gaps**: no public per-player data for release time, pass types, catching errors, isolation or pick-and-roll defence allowed, screen force, box-out force or sprint distance in the NBA; these ratings get their ranges from lab studies, team-level data or none. Marked in the table.

---

### A.1 Survey: how established models handle ratings

Full tables are in `A-work/survey-games.md`. What matters for ZBall:

#### A.1.1 NBA 2K (2K27, with 2K26 official pages)

- **About 40 attributes** in six builder groups: finishing, shooting, playmaking, defence, rebounding, physicals [G1][G6]. Player cards also show Shot IQ, Pass IQ, Pass Vision, Help Defense IQ, Pass Perception, Offensive and Defensive Consistency, Hustle, Stamina, Durability, Intangibles and a Potential letter grade [G7]. Many of these have no published definition.
- **Layer mixing**: judgement (Shot IQ, Help Defense IQ, Pass Vision) sits inside the attribute list; tendencies are a separate layer that the AI reads alongside attributes and badges [G4].
- **Body caps**: height, weight and wingspan cap each attribute in the builder; badges and animations have height limits (for example a post badge needs at least 6'5", a shooting badge allows at most 6'11") [G2][G11]. No numeric cap tables are published.
- **Badges**: 53 discrete perks in six groups (shooting 9, finishing 11, playmaking 10, defence 12, rebounding 5, physicals 6), tiered Bronze to Hall of Fame (official 2K26 also names Legend), each tier gated by attribute minimums (for example a dunk badge needs Driving Dunk 73 and Vertical 65 at Bronze) [G1][G2][G9][G11].
- **Physical expression**: the shooting rating widens the timing window. A community test measured the core (94%+ make) window at about ±3.1 ms at rating 65 and ±3.6 ms at 99, and the 70%+ "shoulder" at about ±5.8 ms and ±13.9 ms [G10]. Defender ratings set how tightly he must mirror the handler; collisions are system-driven since 2K26 [G3][G4]. No formula for overall is published [G8].

#### A.1.2 Football Manager (FM24/FM26)

- **36 visible attributes on 1-20** in technical, mental and physical groups (plus goalkeeping), and hidden ones: consistency, important matches, injury proneness, versatility, dirtiness, and eight personality traits [G12][G13].
- **Current and potential ability** (0/1 to 200). CA is a **position-weighted sum** of visible attributes; Pace, Acceleration, Agility and Decisions weigh most; **Aggression, Determination, Flair and Natural Fitness cost nothing**, which shows the designers treat them as style, not ability [G14][G15][G16].
- **Layer lesson**: FM's "mental" group mixes judgement (Decisions, Anticipation, Vision), preference (Flair, Work Rate) and personality (Determination, Bravery) on the same scale as execution. The separation ZBall's rule 1 asks for is exactly what FM lacks.

#### A.1.3 EA Sports FC (FC 26)

- **Six face stats from 29 sub-attributes**, 1-99, for example Pace = Acceleration 45% + Sprint Speed 55% (fan-site weights; EA does not publish the overall formula) [G18][G19][G20].
- **Discrete modifiers**: weak foot and skill-move stars (1-5), work rates, PlayStyles and PlayStyles+ [G17][G21][G22].
- **Physical expression (official)**: three acceleration types chosen from height, Agility, Strength and Acceleration (for example Explosive needs Agility ≥ 65, Agility − Strength ≥ 10, Acceleration ≥ 80, height ≤ 182 cm), which change the **shape of the speed curve**; Stand Tackle thresholds unlock tackle animations (below 71 basic only, 85+ all); box-out success depends on the **Strength difference** [G17].

#### A.1.4 Basketball GM (open source; read from source code)

- **15 ratings, 0-100**: height, strength, speed, jumping, endurance, inside, dunk/layup, free throw, field goal (two-point jumper), three, offensive IQ, defensive IQ, dribbling, passing, rebounding. Mean about 50, half the league between 35 and 65 [G24]. Separate block and steal ratings were **removed in 2018**: blocks and steals now come from defensive IQ, size and athleticism [G25].
- **Overall** is a regression: height 0.159, defensive IQ 0.159, offensive IQ 0.133, speed 0.123, …, rebounding 0.010 (height plus the two IQs are about 45% of the weight) [G26].
- **Composites** feed probabilities directly, for example three-point make chance = composite × 0.3 + 0.36, then minus team defence, times fatigue [G28][G29]. This is the "hidden dice" model ZBall's rule 3 rejects.
- **Development by age** is per rating: speed and jumping decline from about 27-28; shooting resists decline; IQ grows fastest when young [G30]. (Real curves are part F's job.)

#### A.1.5 A second management sim: WhatIfSports Hoops Dynasty

- Draft Day Sports: Pro Basketball publishes no rating list on any page opened [G32]-[G35].
- Hoops Dynasty: athleticism, speed, rebounding, defence, shot block, low post, perimeter, passing, ball handling, work ethic, stamina, durability, IQ, free throw [G31]. Notable: a **separate three-point tendency (−2 to +2)** apart from the rating ("ratings limit what he can do"); the defensive rating used depends on the matchup; **height is cosmetic** [G31].

#### A.1.6 Real combines and scouting

- **NBA Draft Combine (2026 list)** [D22]: anthropometrics (height without shoes, weight, wingspan, standing reach, hand length and width, body fat), athletic tests (no-step and max vertical, lane agility, three-quarter court sprint, lane shuttle), shooting drills (off-the-dribble, spot-up, star drill, side-mid-side, free throws), live 2-on-2 to 5-on-5, a biomechanics and an **isometric strength** assessment, medical (including DEXA). Older batteries include the 185 lb bench press; **no aerobic test** [D23].
- **Scouting reports** group players under physical status, skill set (shooting, handling, passing, defence, rebounding), basketball IQ and intangibles (coachability, character, desire) [D25][D26][D27]. The 20-80 scale found in basketball writing grades **overall future value**, not separate skills, and no evidence was found that NBA teams grade skills on it [D24].
- **Lesson [Design]**: scouts already separate body, skill, IQ and character, the same four layers as ZBall's rule 1. Combines measure body and athletic capacity directly; skills are judged from drills and production.

#### A.1.7 Patterns across models (my analysis)

- **Common core everywhere**: speed, acceleration/agility, strength, vertical, stamina, durability; shooting by range plus free throw; handling; passing; perimeter and interior defence; steal; block; rebounding.
- **Everyone mixes layers somewhere**: 2K and FM put judgement into ratings; BBGM makes two IQ ratings its heaviest overall weights; only Hoops Dynasty and 2K keep tendencies separate.
- **Body as cap vs body as rating**: 2K caps by body; FC chooses movement curves from body; BBGM makes height a rating; Hoops Dynasty ignores height. In a physics game the body is real geometry, so ratings should describe what the body **does**, never duplicate its size.
- **Discrete perks** (2K badges, FC PlayStyles) give identity but hide mechanics; BBGM derives labels ("3", "Di", "R") from composites instead, keeping one source of truth.

> **CJ decided (16 December 2026, Q8):** badges are discrete perks that change behaviour. G.8 sets out how they stay visible under rule 3.

---

### A.2 Rules for the rating set [Design]

These follow the brief's eight rules; they are my proposals.

1. **A rating maps to one or more engine parameters** (speed, force, a timing tolerance, an error spread). It never adds a percentage after the physics.
2. **Body is not a rating.** Height, wingspan, standing reach, mass, hand size and body fat are measured inputs. They set **caps** on physical ratings (rule 2) and act through geometry (reach, release height, collision mass).
3. **A rating is the best the player can execute when rested and unhurried.** Fatigue (stamina), contest (the shot model) and pressure (IQ and personality) reduce it in play; they are not separate ratings.
4. **Judgement goes to IQ, preference to tendencies, effort to personality.** If a candidate rating's real proxy is mostly about *choosing* (what to try, where to stand, when to go), it is not a rating.
5. **Keys never change meaning.** Each rating gets a stable snake_case key below; new ratings are added with new keys.

---

### A.3 Rating taxonomy

The full rating table (body inputs, all six families and the candidates considered) is in **T.2** with the other taxonomy tables.

### A.4 Merge and split findings

#### A.4.1 What the data say [A]

Correlations computed by me from public NBA data (method: per-player totals pooled over the 2017-18 to 2025-26 regular seasons from pbpstats zone data [O1], players with FTA ≥ 300, rim FGA ≥ 300, mid FGA ≥ 200, 3PA ≥ 500; reliability from even vs odd seasons with the Spearman-Brown correction; "corrected" = raw r divided by √(reliability × reliability)).

| Pair | Raw r | Corrected r | n | Reading |
|---|---|---|---|---|
| Free throw – three | 0.52 | 0.63 | 325 | Strong shared touch, not one skill |
| Free throw – long mid | 0.46 | 0.56 | 221 | Same family |
| Long mid – three | 0.38 | 0.53 | 222 | Same family, distance matters |
| Short mid – long mid | 0.54 | 0.71 | 228 | Close, but short mid also links to the rim (0.45) |
| At rim – three | −0.03 | −0.04 | 347 | Different skills |
| Free throw – at rim | −0.25 | −0.28 | 407 | Different skills (and size: bigs finish better, shoot FT worse) |
| Catch-and-shoot 3P% – pull-up 3P% (each ≥ 500 3PA, 2014-15 to 2023-24 [O3][O4]) | 0.67 | not corrected | 104 | Related but distinct: keep a motion-shooting rating |
| Catch-and-shoot 3P% – FT% | 0.58 | – | 263 | FT tracks the set jumper |
| Pull-up 3P% – FT% | 0.41 | – | 153 | Weaker: pull-ups add handling and balance |
| OREB% – DREB% (2025-26, n = 279 [D1]) | 0.67 | partial on height 0.42 | 279 | One execution skill plus role |
| Steals – blocks per minute | −0.08 | – | 279 | Separate skills |

Reliability (split-half, Spearman-Brown): FT 0.94, rim 0.88, short mid 0.82, three 0.73, long mid 0.70. Caveats: these are correlations of outcomes, so shot selection, role and size all leak in; they show which skills travel together, not causes.

#### A.4.2 Recommendations [Design]

> **CJ decided (16 December 2026, Q9 and Q10):** dunking stays a rating (`dunking`), influenced by reach, vertical and hand size, so the "Merge" of dunking below no longer applies. `shooting_in_motion` is split into `off_dribble_shooting` and `moving_catch_shooting`. T.2 and G.4 show the result.

| Existing rating | Recommendation | Reason |
|---|---|---|
| close shots and layups | **Split** into `layup`, `short_touch`, `contact_finishing` | Rim and short-mid shooting correlate only 0.45 (corrected); floaters and hooks are jump-shot-like; contact finishing is a strength-and-control skill |
| mid-range, three-pointers, free throws | **Keep** separate, but treat as one **family** for growth spillover | Corrected r 0.53-0.63: shared touch, real differences |
| (none) | **Add** `shooting_in_motion`, `release_quickness`, `shot_range` | Pull-up vs set shooting r 0.67; release time and range are separate physical parameters |
| dunking | **Merge** into body (can he dunk) plus `contact_finishing` (dunk in traffic) | Dunk volume is size and athleticism; dunk FG% .88 leaves little skill to rate |
| ball handling | **Split** into `handle_control`, `handle_moves`, `speed_with_ball` | Control (losing the ball), move speed and speed retention are different physical parameters; 2K already separates Ball Handle and Speed with Ball |
| steal ("hands") | **Split**: `hands_defence` (execution) and pass-lane anticipation (IQ) | Steals track quickness, not reach; reading the lane is judgement |
| block | **Split** into `shot_blocking` and `rim_contest` | r(blocks, rim DFG%) = −0.54: related, not the same |
| perimeter defence | **Keep** as `on_ball_defence` (footwork only); reads stay in IQ | Remove the judgement part |
| rebounding | **Split** into `box_out` and `rebound_securing`; OREB vs DREB goes to tendency | See 4.1 |
| speed, strength, vertical | **Keep** | Clean physical measures |
| quickness | **Split** into `acceleration`, `lateral_quickness`, `change_of_direction` | Three different tests and physics (first step, slide, plant-and-cut) |
| (none) | **Add** `jump_quickness`, `reaction`, `stamina`, `durability` | Needed for 5v5, seasons and visible fatigue |
| (none) | **Add** `pass_accuracy`, `pass_range`, `hands`, `off_hand`, `screening`, `post_moves`, `screen_navigation`, `post_defence` | Required for 5v5 |

**Ratings that are really one skill**: steals and deflections (r = 0.90 [D1]), so one rating; lob, bounce and chest-pass placement, so one `pass_accuracy`. **Ratings that hide two skills**: quickness (three), close shots (three), ball handling (three), block (two), rebounding (two), steal (rating plus IQ).

---

### A.5 Physical effect: how each rating reaches the engine [Design]

The brief's rule 3 asks that every rating change something visible. This table lists the engine parameter and its real-world range so the game can map 0-99 onto it later (the mapping itself is balance work, out of scope).

| Rating | Engine parameter | Real-world span to map onto | Source |
|---|---|---|---|
| top_speed | Max velocity | In-game ≈ 5.9-6.6 m/s max; ¾-court average ≈ 6.8-8.0 m/s (from 2.87-3.35 s over 22.86 m) | [P4: S41][P2][X1] |
| acceleration | Time to 25 cm / 1 m / 5 m | 0.14 s / 0.40 s / 1.0-1.1 s | [P2] |
| lateral_quickness | Slide peak speed; lateral force | 2.45-3.75 m/s; 8.9-9.5 N/kg | [P2] |
| change_of_direction | Braking deceleration; plant time | Crossover plant 0.24-0.25 s; shuttle 2.58-3.7 s | [P2][X1] |
| vertical | Take-off velocity | Max vertical 31.8-48.0 in (0.81-1.22 m) → v₀ ≈ 4.0-4.9 m/s [A: v₀ = √(2gh)] | [P2][X1] |
| jump_quickness | Push-off time | 0.18-0.30 s | [P: motion brief 3][P2] |
| strength | Max push/hold force | 6-10 N/kg body mass; capped by friction μ ≈ 0.85-1.15 × weight | [P2] |
| reaction | Motor latency | 110-250 ms (simple), 280-360 ms (choice) | [P4] |
| stamina | Energy pool, drain and recovery | High-intensity running −8 to −27% Q1→Q4; sprint −2 to −3%; jump 0 to −2% | [P4] |
| durability | Injury hazard per load event | 15.6-19.1 injuries per 1,000 game exposures | [D10][D11] |
| shooting family | Release-speed and angle SD | Lab good shooter 0.086-0.089 m/s and 0.8-1.6°; in-game ≈ 2× lab | [O17][P3] |
| release_quickness | Catch-to-release time | ≈ 0.6-0.9 s | [O18][O19] |
| shot_range | Distance before SD grows | 3-pt release speed 7.8-8.7 m/s | [O17][O21] |
| handle_control | Dribble timing and height error | Hand-on-ball 0.28-0.39 s per bounce | [P2] |
| hands_defence | Hand speed; path error | Up to ≈ 6.3-7.2 m/s (boxing jab, upper bound) | [P2] |
| shot_blocking / rim_contest | Jump timing error vs ball; arm angle | Release window: jump shots released 0.57-0.68 s after movement start, at 1.35-1.47 × height | [P2] |
| box_out / post_defence / screening | Stance stability under contact | Mass × strength × friction (as strength) | [P2] |

Ratings without a measured physical span (handle_moves partly, speed_with_ball, hands, off_hand, pass_range, screen_navigation) are marked as gaps; their engine parameter is a design choice until data exist.

---

### A.6 Conflicts with the brief's rules

1. **Rule 2 (99 = best human measured) vs physical ratings.** For skills, the best NBA season is the best measured human, so 99 is well defined. For top speed, strength and aerobic capacity the human records come from sprinters, lifters and endurance athletes (12.3 m/s top speed [X2]; endurance VO2max far above the 66 ml/kg/min seen in basketball [D15]). Taken literally, every basketball player's speed would sit far below 99. Options for CJ (combiner to finalise): (a) literal human records; (b) **best measured basketball player as 99** for physical ratings, with the human record noted as an off-scale value (recommended [Design]); (c) two scales. Brief 4 already treats one combine outlier (lane agility 9.65 s) as "above 99".

> **CJ decided (16 December 2026, Q1 and Q2):** none of (a) to (c) as written. The meaning of 99 is set per rating and will vary from stat to stat; even the best real shooter is not at a "video game" 99. A typical pro sits about 75, veterans in the 80s, franchise players in the 90s and all-time greats around 95. The per-rating anchors are still to define.

2. **Rule 3 (no hidden dice) vs durability.** An injury is a chance event. It can still respect rule 3 if the hazard attaches to visible load events (a hard landing, a collision, a sprint while exhausted) and the player sees the cause. Flag for the combiner.

> **CJ decided (16 December 2026, Q7):** randomness is deferred until more development; this item stays open.

3. **Rule 1 (four layers) vs inventory.** `steal`, `block`, `perimeter defence` and `rebounding` mix execution with existing IQ components (anticipation, block read, help positioning, flight read, rebound position). The splits in section 4 fix this.
4. **Rule 4 (every number sourced)**: eight proposed ratings have no public real-world distribution (handle_moves, speed_with_ball, hands, off_hand, pass_range, screen_navigation, post_defence at player level, jump_quickness repeat jumps). Their definitions and physics stand; their ranges stay open.

---

### A.7 Notes for the combiner

Moved to appendix N.A.

### A.8 Sources

Merged into the Sources list at the end.

---

## B. Tendencies (preference)

*Section B comes from the research file `B-tendencies.md` in this folder, unchanged except for heading numbers, the key renames in G.4, and its taxonomy tables, notes for the combiner and source list, which moved to the places named. Its sources are in the merged Sources list at the end, marked "cited as B". CJ's decisions of 16 December 2026 (table at the top) replace some of its proposals; a box marked **CJ decided** sits at each place affected.*

Written 16 Dec 2026 for CJ's research brief "a complete model of a basketball player", section 4.B only. Other parts (ratings, IQ,
personality and growth, stats) and the combined sections (G, schema, open questions) are written elsewhere; this file ends with notes
for whoever combines them.

**How to read the labels**

- **[sourced]** is implied for every number that has a link or a named source next to it; those pages were opened and read.
- **[computed]** means I calculated it from a public dataset that I downloaded and opened (method in section 2.2).
- **[design choice]** is my proposal for ZBall, not a fact.
- **[inferred]** is my reading of a source, or a conclusion the source does not state.
- No real player or team names are used. Archetype names are my own.

Working files with the full evidence, including every page opened, sit next to this file in `player-model/work/`:
`B-agent-games.md` (game survey), `B-agent-context.md` (context effects and pace), `B-agent-playtypes.md` and `.csv` (play-type
analysis). They are part of this deliverable.

### B.0 Summary of section B

1. **A tendency should be a measured frequency at a named decision point**: "of the times he caught the ball on the perimeter with
   space, how often did he shoot?" Every tendency in this file has a numerator and a denominator that the game can count from its own
   play, which makes tendencies measurable (rule 8), comparable with real data (rule 4) and able to grow from what the player does
   (section 1 of the brief). [design choice]
2. **Real players differ most in their play-type mix.** NBA tracking (Synergy) splits possessions into 11 play types. Clustering about
   800 player-seasons by their mix gives 8 stable roles, from a primary pick-and-roll handler (36% of his possessions are pick-and-roll)
   to a roll-and-cut big (25% cuts, 21% rolls, 21% putbacks). Each role's mix moved by only 1-3 points across three seasons. [computed]
3. **Volume differs by a factor of three or more.** The median isolation creator finishes 21% of his team's play-type possessions per
   game, the median spot-up specialist or roll-and-cut big about 6%. Volume (usage) is the tendency that the brief's career example
   turns on: a rookie on a bad team gets more possessions, so his scoring tendencies grow. [computed]
4. **2K proves the shape and the failure modes.** NBA 2K has about 98 tendencies on 0-100 scales, many of them situational (spot-up,
   off-screen, contested, transition, isolation by defender tier), checked at nodes of a decision tree and compared against sibling
   options. Its known failures are tendencies that are shown but not wired to the engine, over-strong situational triggers, and values
   that mean different things for different positions. [sourced, section 1.1]
5. **Context changes choices in measured, universal ways**: players accept worse shots as the shot clock runs down, trailing teams
   take more threes late, players who just made shots shoot from about 0.6 ft farther per recent make and are about 5-7 points more
   likely to take the team's next shot, and two-for-one is attempted about 65% of the time. These are best modelled as shared context
   functions plus a few per-player sensitivities, not as hundreds of per-situation tendencies. [sourced, section 4]
6. **The inventory's six decision weights are per bot type and mix layers.** They need to become per-player tendencies; "patience",
   "long-two penalty" and "smother respect" are partly IQ, and "late-clock bonus" is a context function, not a preference (section 3.3).

**Biggest gaps**: real per-archetype shot-location splits (the shot dataset was too big to fetch here), any per-player defensive
tendency data (no public tracking source), and passing tendencies beyond league averages.

---

### B.1 Survey

#### B.1.1 How games model tendencies

Full survey with every page opened: `work/B-agent-games.md`. Key points:

| Game | What carries "preference" | Count and scale | Situational? | Changes over a career? |
|---|---|---|---|---|
| NBA 2K (2K20 and 2K27 roster exports read) | Per-player tendencies plus up to 4 ranked play types per player, plus league sliders | About 98 tendencies, 0-100 (often in steps of 5); 14 shot-zone location tendencies; 14 hot zones rated Hot/Neutral/Cold (ability, not preference [inferred]) | Yes: Spot Up, Off Screen, Contested, Stepback, Transition Pull-Up 3, Drive Pull-Up, Isolation vs Elite/Good/Average/Poor defender, Transition spot-up vs cut, Roll vs Pop | Only through roster updates; no source found on drift inside a franchise |
| Basketball GM (open source) | No per-player tendencies. Who shoots is a weighted draw on a "usage" composite of ratings; shot type is drawn from shooting composites | 0 per player; one league-wide three-point tendency factor | Late-clock and score effects in the sim | Yes, but only because ratings change |
| Draft Day Sports Pro Basketball | Tendencies shown as shares of what a player does with the ball (a review quotes a player who passes or drives-and-passes 87% of the time); archetypes added in the 2026 edition | Not published | Not published | Not published |
| Football Manager (FM27) | 61 binary "player traits" (preferred moves) that make an action more or less likely; can clash with tactics | On or off | By phase only | Yes: learned by training or mentoring, or naturally from how he plays; unlearning is slow (up to a season) |
| EA FC | Attack and defence work rates (High/Medium/Low) to FC 24; replaced in FC 25 by 31 player roles plus role familiarity; PlayStyles are abilities | 2 x 3 levels; 31 roles | Attack vs defend | PlayStyles can be trained in career mode |

**How 2K's AI uses tendencies** (2K's own developer blog for 2K18, the only first-party source found): a tendency is checked at a
node of a tree (catch, then shoot or drive, then pull-up or finish); the shot tendency is *compared with* the drive tendency rather than
rolled alone; 2K split one three-point tendency into situational ones to fix "tendency overlap"; and the isolation check uses the
player's scoring rating against the defender's rating to choose *which* tendency (vs elite, good, average or poor) is consulted. No
formula from value to probability is published. Community testing found shot-location tendencies act as ratios, and in 2K12's sim
"Shot Tendency" mapped to usage as 2 x (Usage% - 20) + 50.

**What the survey says for ZBall** [inferred]:

- Separate the *which action* question (play type, shot zone) from the *how often at this node* question (shoot vs drive on a catch).
  2K does both and needed both.
- Tendencies work best as **relative weights among sibling options at one decision node**, not as independent probabilities.
- Letting ability pick the preference (Basketball GM) cannot represent a bad shooter who shoots a lot, or a gambling defender; its
  developer names both as missing. ZBall's rule 1 already avoids this.
- Football Manager shows the career arc the brief wants: preferences are learned from what a player does and unlearned slowly.
- The known 2K failures are design warnings: a field shown in the UI but not read by the AI (2K26 driving layup tendency), triggers that
  fire too often (2K18 isolation vs weak defenders), and a scale that means different things by position (2K "Touches").

#### B.1.2 Real play-type data: league shares

Synergy (via NBA.com) tags every possession by the play type that ended it: the player who shot, drew a shooting foul or turned the ball
over is credited [inferred: the dataset's README does not define it; this is NBA.com's usual definition]. Passes and screens that lead to
a teammate's shot are not credited, so these are *finishing* shares, not touch shares.

NBA regular season, share of all play-type possessions and points per possession (PPP) [computed from the public scrape
[DomSamangy/NBA_Play_Types_12_25](https://raw.githubusercontent.com/DomSamangy/NBA_Play_Types_12_25/main/README.md), NBA.com via
Synergy; method in `work/B-agent-playtypes.md`]:

| Play type | Share 2022-23 | Share 2023-24 | Share 2024-25 | PPP 2024-25 | Turnover % 2024-25 | Free-throw trip % 2024-25 |
|---|---|---|---|---|---|---|
| Spot-up | 23.8% | 26.6% | 23.2% | 1.05 | 5.0 | 4.4 |
| Transition | 17.2% | 17.4% | 18.5% | 1.13 | 12.0 | 12.2 |
| Pick-and-roll ball handler | 17.4% | 15.7% | 16.7% | 0.90 | 15.4 | 9.9 |
| Isolation | 6.7% | 6.1% | 6.9% | 0.92 | 9.8 | 13.3 |
| Cut | 6.8% | 6.6% | 6.8% | 1.29 | 5.5 | 14.5 |
| Pick-and-roll roll man | 5.2% | 5.5% | 5.7% | 1.10 | 7.1 | 11.2 |
| Putback | 5.1% | 5.2% | 5.2% | 1.10 | 7.8 | 12.0 |
| Hand-off | 4.6% | 4.9% | 5.0% | 0.95 | 10.5 | 8.8 |
| Off-screen | 3.7% | 3.6% | 3.6% | 1.00 | 7.4 | 6.8 |
| Post-up | 4.0% | 3.6% | 3.1% | 1.01 | 11.9 | 16.4 |
| Miscellaneous | 5.5% | 4.8% | 5.2% | 0.48 | 57.6 | 19.2 |

The scrape is incomplete for 2023-24 and 2024-25 (11.8% and 13.2% of possessions missing, concentrated in a few teams); shares above
use only team stints whose missing rows are explained by the dataset's under-10-possession cut. 2022-23 is complete. Team-level figures
from another republisher agree: isolation was 7.2% of play types and 8.1 possessions per team-game in 2025-26
([fantasyteamadvice isolation table](https://fantasyteamadvice.com/nba/stats/team-stats/playtype/team-isolation-points-per-possession?season=2025),
as summed in ZBall Brief 3).

#### B.1.3 Shot-location and shot-creation distributions (league)

NBA 2024-25, share of all field-goal attempts by zone [computed from the zone counts in ZBall Brief 3, which come from
[DomSamangy/NBA_Shots_04_25](https://raw.githubusercontent.com/DomSamangy/NBA_Shots_04_25/main/README.md), 219,527 FGA]:

| Zone | Share of FGA |
|---|---|
| Restricted area (rim) | 27.9% |
| Paint, outside the restricted area | 20.3% |
| Short mid-range, 8-16 ft | 5.0% |
| Long mid-range, 16-24 ft | 4.8% |
| Corner three (left 5.6%, right 5.2%) | 10.7% |
| Above-the-break three | 31.1% |
| Backcourt | 0.2% |
| **Three-point attempt rate (3PA/FGA)** | **42.1%**; corners are 25.5% of threes |

Other league-level shot-choice distributions:

| Measure | Value | Sample | Source |
|---|---|---|---|
| Catch-and-shoot share of threes | 69.9-71.9% (2022-23 to 2025-26) | every NBA 3PA | NBA tracking totals summed in ZBall Brief 3 ([gabriel1200/player_sheets](https://github.com/gabriel1200/player_sheets)) |
| Share of FGA by closest defender: 0-2 / 2-4 / 4-6 / 6+ ft | 6.7 / 38.6 / 29.9 / 24.8% | 219,119 FGA, 2024-25 | [computed] from the tracking table in ZBall Brief 3 |
| Share of 3PA by closest defender: 0-2 / 2-4 / 4-6 / 6+ ft | 0.4 / 9.9 / 38.8 / 50.9% | 2024-25 | ZBall Brief 3, same tracking source |
| Share of 3PA within 3 ft with a hand up (hand-charted definition) | 57.1% | 20,732 3PA, 2011-14 | [computed] from [Csapo & Raab 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/) |
| Shots by dribbles taken before the shot: 0 / 1 / 2 / 3+ | 42 / 17 / 11 / 19% (as printed; does not sum to 100) | hand-charted, about 2005-06 | [82games.com dribbles](https://www.82games.com/dribbles.htm) |
| Attacking touches ending in pass / shot / foul drawn / turnover | 61 / 29 / 6 / 4% | same | same |
| Drives per team-game; drive ends in pass / shot / turnover | 48.0; 37.8 / 45.5 / 6.5% (about 10% neither) | NBA 2025-26 | [fantasyteamadvice drive tables](https://fantasyteamadvice.com/nba/stats/team-stats/tracking/team-drive-passes-per-game?season=2025), summed in ZBall Brief 3 |
| Dribbles per touch; seconds per touch | 2.34; 3.04 s | NBA 2025-26 | NBA tracking via fantasyteamadvice, in ZBall Brief 3 |
| 3PA per 100 possessions by level | NBA 17.2 vs EuroLeague 24.6 (2000-17 averages); FIBA senior men 29.4-32.7; FIBA senior women 21.5-25.9 | 41,050 NBA and 5,032 EuroLeague games; 1,055 FIBA games | [Mandic et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6779240), [Madarame 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8471298) |
| Long-range share of attempts, FIBA 5v5 vs 3x3 | 37.7% vs 44.3% | 2019 men's World Cups, 92 and 48 games | [Boros et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9690679) |
| NCAA D1 men's 3PA rate | team median 44.2% (39.5-56.0% among teams shown) | about 2025-26, 220 teams visible | [TeamRankings](https://www.teamrankings.com/ncaa-basketball/stat/three-point-rate) |

**Not found here: shot location by archetype or position.** The shot-level dataset that has a position column is a 77 MB zip that
the Drive connector refuses (10 MB limit) and direct download hosts are blocked. Section 6 says how to close this gap.

#### B.1.4 Usage, touches and pace

**Volume by archetype** [computed]: play-type possessions a player finished per game, NBA 2022-23 (complete season), players with at
least 200 play-type possessions (n = 356), archetypes as in section 2.2. "Share of team" divides by the league's 109.8 play-type
possessions per team-game (this count includes putbacks and transition as separate possessions, so it exceeds pace). It is per game,
not per minute on court, so it understates usage for players who play fewer minutes.

| Archetype | n | Possessions finished per game: median (10th-90th pct) | Share of team's play-type possessions per game: median (10th-90th pct) |
|---|---|---|---|
| Isolation creator | 25 | 23.3 (17.7-27.7) | 21.2% (16.1-25.2%) |
| Primary pick-and-roll handler | 53 | 17.8 (8.1-24.7) | 16.2% (7.4-22.5%) |
| Post big | 25 | 14.7 (6.4-20.7) | 13.4% (5.8-18.8%) |
| Secondary handler | 55 | 11.0 (6.1-18.3) | 10.0% (5.6-16.7%) |
| Off-ball wing | 59 | 9.4 (6.1-15.4) | 8.5% (5.6-14.0%) |
| Stretch big | 44 | 8.9 (4.9-14.0) | 8.1% (4.5-12.8%) |
| Spot-up specialist | 59 | 7.0 (4.4-10.3) | 6.4% (4.0-9.4%) |
| Roll-and-cut big | 36 | 6.5 (4.2-10.2) | 5.9% (3.8-9.3%) |
| All kept players | 356 | | 8.9% (4.8-19.6%); maximum 27.3% |

Usage and efficiency are linked: in one illustrative skill curve, true shooting falls about 0.6 points per extra point of shot share
([Skinner, "The price of anarchy in basketball"](https://ar5iv.arxiv.org/html/0908.1801)), and the loss is steeper for bigs than for
guards: usage-curve slope PG 5.02, SG 5.73, SF 5.61, PF 6.32, C 6.52 (NBA 2006-10, 1,307 three-man lineup cores;
[Goldman & Rao, SSAC 2011](https://www.readkong.com/page/allocative-and-dynamic-ef-ciency-in-nba-decision-making-8064211)).

**Pace** (possessions per team per game unless stated; full table with bases in `work/B-agent-context.md`):

| League | Possessions | Source |
|---|---|---|
| NBA 2023-24 | 100.3 per 48 min (teams 97.2-104.3) | [ESPN Hollinger team stats](https://www.espn.com/nba/hollinger/teamstats/_/sort/effectiveFGPct/year/2024) |
| NBA average offensive possession | 14.88 s; fastest vs slowest team 13.5 vs 16.3 s | [inpredictable, "Is pace contagious?"](https://inpredictable.com/2016/05/is-pace-contagious.html) |
| WNBA 2026 | team mean 80.1 (75.4-82.6), basis assumed per 40 min | [StatMuse](https://www.statmuse.com/wnba/ask/pace-wnba-stats) |
| NCAA D1 men | 65.9-69.6 (2002-2014) | [KenPom](https://kenpom.com/blog/the-slowest-season/) |
| NCAA D1 women | about 70 | [AOL / USA Today](https://www.aol.com/womens-college-basketball-faster-ever-101027311.html) |
| FIBA men's World Cup 2019 | 76.6 | [Boros et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9690679) |
| FIBA 3x3 World Cup 2019 | 30.3 per team per game (12 s clock) | same |

Pace is set mainly by the offence: offence explains 39.1% of the variance in seconds per possession, defence 7.2%
([inpredictable](https://inpredictable.com/2016/05/is-pace-contagious.html)). So a "push the pace" tendency belongs to the attacking
players. No league average for passes or touches per possession was found (only a team-level correlation of -0.48 between touches per
possession and offensive efficiency, NBA 2013-14, [Deadspin](https://deadspin.com/does-more-ball-movement-help-an-nba-offense-or-just-wa-1481953704/)).
3x3 averages 1.4 passes per possession ([Willberg et al. 2023](https://www.iat.uni-leipzig.de/datenbanken/iks/dbb/Record/4082858), via ZBall Brief 3).

---

### B.2 Archetype distributions

> **CJ decided (16 December 2026, Q4):** tendencies are per player, measured from that player alone, with no role presets and no set roles. The 8 archetypes below stay as research findings about real players; they do not seed or label players in the game.

#### B.2.1 Why archetypes come from data, not positions

The play-type dataset has no position column, so I grouped players by what they actually did. This also fits ZBall better than
positions: the brief wants players defined by their behaviour, and a 2v2 game has no positions. Clustering quality is modest
(silhouette about 0.22 for 6-8 clusters), which means **roles are a continuum** and many players sit between two archetypes
[computed; inferred meaning]. Use the archetypes as anchors for generating bots and as labels for display, not as hard classes.

#### B.2.2 Method in brief

NBA regular seasons 2022-23 to 2024-25; each player's share of his own play-type possessions in each of 11 play types; traded players'
stints combined; players with at least 200 play-type possessions (814 player-seasons). k-means with k = 8 on the raw shares, pooled over
the three seasons; names chosen from each centroid's largest shares. Full method, cluster-choice table and caveats:
`work/B-agent-playtypes.md`.

#### B.2.3 Play-type mix by archetype (the main distribution table)

Possession-weighted mean share of each archetype's possessions, NBA 2024-25 [computed]. Each cell also gives the 10th-90th percentile
of individual players in brackets. Players per archetype in 2024-25 in the header (2022-23 counts in section 1.4).

| Play type | Primary PnR handler (27) | Isolation creator (23) | Secondary handler (40) | Off-ball wing (52) | Spot-up specialist (29) | Stretch big (28) | Post big (15) | Roll-and-cut big (29) |
|---|---|---|---|---|---|---|---|---|
| PnR ball handler | **36.3** (30.5-41.7) | 25.8 (20.2-30.4) | 24.5 (19.0-29.2) | 10.9 (5.7-15.3) | 4.1 (0-8.5) | 3.1 (0-6.2) | 3.3 (0-8.0) | 0.3 (0-0) |
| Isolation | 10.2 (5.4-14.0) | **17.5** (10.7-23.4) | 5.8 (2.4-9.1) | 3.5 (0-6.5) | 1.6 (0-4.4) | 3.5 (0-5.5) | 5.6 (0-10.3) | 0.8 (0-1.7) |
| Transition | 17.2 (13.6-20.7) | 16.7 (12.3-21.7) | 20.8 (14.9-26.4) | **23.0** (19.0-28.5) | 20.2 (15.1-25.1) | 18.5 (14.0-25.8) | 10.7 (5.8-14.7) | 10.3 (6.9-12.9) |
| Spot-up | 14.9 (9.6-21.1) | 13.8 (10.1-18.0) | **26.1** (20.9-34.5) | **31.1** (24.6-38.0) | **44.8** (40.8-55.4) | **27.9** (19.3-36.6) | 12.7 (8.3-20.9) | 4.7 (0-9.4) |
| Hand-off | 7.3 (4.0-9.9) | 5.9 (2.6-9.1) | 6.3 (0-10.4) | 7.3 (3.1-12.7) | 3.5 (0-7.0) | 1.8 (0-3.7) | 0.7 (0-2.0) | 0.0 |
| Off-screen | 3.7 (0-6.1) | 4.3 (0-8.1) | 3.2 (0-5.2) | 6.5 (0-13.5) | 2.8 (0-8.1) | 2.6 (0-5.7) | 2.4 (0-5.0) | 0.0 |
| Cut | 1.2 (0-2.5) | 3.1 (0.3-5.3) | 3.0 (0-5.4) | 5.0 (0-8.6) | 4.7 (0-8.0) | 11.1 (6.8-19.3) | 12.4 (9.5-18.8) | **24.7** (17.2-34.5) |
| PnR roll man | 0.7 (0-2.1) | 1.7 (0-4.1) | 1.0 (0-2.4) | 2.4 (0-5.3) | 4.7 (0-10.1) | 10.3 (4.1-15.9) | **18.9** (13.2-26.4) | **21.3** (15.9-27.5) |
| Post-up | 1.0 (0-2.8) | 4.4 (0-10.8) | 0.3 (0-0) | 0.9 (0-3.9) | 0.3 (0-0) | 4.9 (0-10.0) | **15.6** (5.4-22.4) | 4.7 (0-9.4) |
| Putback | 1.2 (0-2.5) | 2.0 (0.2-3.6) | 1.8 (0-4.2) | 3.5 (0-6.0) | 4.4 (0-10.4) | 7.9 (5.1-12.9) | 10.0 (5.6-14.5) | **20.9** (13.3-30.2) |
| Miscellaneous | 5.0 | 4.2 | 4.2 | 4.0 | 4.5 | 6.0 | 6.8 | 9.9 |

Zeros in the 10th percentile partly reflect the dataset dropping rows under 10 possessions. Each archetype's top three shares changed by
at most 3.0 points between 2022-23 and 2024-25 (`work/B-agent-playtypes.md`, table 3c), so these are stable role signatures.

**How extreme a specialist gets** (all kept players, 2024-25; maximum over 2022-25 in brackets) [computed]:

| Play type | Median player | 90th pct | 99th pct | Maximum |
|---|---|---|---|---|
| PnR ball handler | 9.4% | 31.2% | 42.1% | 54.0% (55.9%) |
| Isolation | 4.1% | 12.2% | 23.1% | 36.1% |
| Spot-up | 24.5% | 41.6% | 55.9% | 57.7% (65.9%) |
| Transition | 18.5% | 25.6% | 30.4% | 33.9% |
| Cut | 5.0% | 20.0% | 35.3% | 39.5% (42.8%) |
| Roll man | 2.4% | 20.9% | 28.6% | 32.0% |
| Putback | 3.5% | 15.3% | 30.7% | 39.7% (45.7%) |
| Post-up | 0.0% | 8.1% | 21.6% | 23.0% (28.5%) |
| Off-screen | 1.9% | 8.7% | 16.3% | 18.8% (33.1%) |
| Hand-off | 4.7% | 9.7% | 14.1% | 15.0% (27.7%) |

Design reading [design choice]: no real player puts more than about two-thirds of his possessions into one play type, and transition
stays between about 10% and 34% for everyone. A generator that lets one tendency approach 100% will produce players that do not exist.

---

### B.3 The tendency set

#### B.3.1 What a tendency is in ZBall [design choice]

- **Definition.** A tendency is the share of *opportunities* at one decision point in which the player chooses one option, when
  he is free to choose. It is stored as a rate from 0 to 1 (shown as 0-100%), not as a 0-99 rating, because it is a frequency
  (rule 2 is about ratings and is unaffected).
- **Measured from play.** Every tendency has a counted numerator and denominator, so the game can recompute it after every game and
  show it as a stat (rule 8). The table's "Measurable proxy" column names both.
- **Used as a weight among siblings.** At a decision point the options' tendencies are compared (as 2K compares shot and drive), then
  adjusted by context (section 4) and filtered by IQ (the IQ part decides how well the choice fits the situation). The *outcome* of the
  chosen action is always decided by ratings and physics (rule 3). Picking an action by weighted chance is a visible decision, not a
  hidden roll that overrides what the player saw, so it fits rule 3 [inferred].
- **Observed versus base.** What a player is seen to do (the observed rate) mixes his base preference with his teammates, opponents,
  coach and IQ. The package should store the **base tendency** and record the **observed rate** in his stats; growth moves the base
  slowly toward what he is made to do (section 5).
- **Generic first, then specific.** Each family has one broad tendency (for example "shoot on the catch") and optional specific ones
  (mid-range or three) that default to the broad value. New specific rows can be added later without renaming (rule 6).

#### B.3.2 Decision points the tendencies attach to [design choice]

1. **Possession role**: who the offence runs through, and which action it starts with (play-type mix, usage, touches).
2. **On the catch** (spot-up, off a screen, off a hand-off, in transition): shoot, drive, pass, or hold.
3. **On a drive**: finish, pull up, kick out, or reset; then which finish.
4. **In isolation / with the ball facing up**: size-up and move mix, drive direction, shot.
5. **In the post**: post up at all, then move mix and shoulder.
6. **Off the ball**: cut, relocate, screen, crash the glass, leak out.
7. **As a screener**: set it, then roll, pop or slip.
8. **On defence**: gamble for steals, help, contest, block, foul, switch, crash or leak on a miss.
9. **Tempo**: push in transition or set up.

#### B.3.3 Status of today's inventory

> **CJ decided (16 December 2026, Q4):** the row "Keep as archetype presets" below no longer applies: there are no presets or named types, and tendencies set per bot type are retired in favour of per-player tendencies (S.3).

| Today (per bot *type*) | Status | Why |
|---|---|---|
| Shoot weight | **Split** | Into shoot-on-catch (by zone and situation) and pull-up rate; a single shoot weight cannot express a catch-and-shoot specialist who never pulls up, the commonest NBA role (spot-up specialist, 45% spot-up). |
| Three weight | **Keep, as three-point rate** | Measured as 3PA/FGA; real league rate 42.1% (NBA 2024-25). Make it a zone preference beside rim and mid-range rates. |
| Drive weight | **Keep** | As drive rate on the catch and in isolation; add drive direction. |
| Pass weight | **Keep** | As pass-first rate on drives and on the catch. |
| Attack weight | **Merge or rename** | Its meaning is not defined in the inventory. If it means "attack the rim rather than settle", it is the rim-versus-jumper finish preference on a drive; merge it there. |
| Patience weight | **Split across layers** | Time and dribbles per touch is a tendency (real average 3.04 s and 2.34 dribbles). Knowing when to stop waiting as the clock runs is IQ (clock awareness). |
| Long-two penalty | **Move** | A dislike of long twos is a zone preference (tendency); the judgement that long twos are poor value is IQ (shot selection). |
| Drive commitment | **Keep as tendency** | As drive-abort rate: how often a started drive is reset without a pass, shot or turnover (real upper bound about 10% of drives). |
| Late-clock bonus | **Move to context** | This is a universal function of the shot clock (section 4.2), not a personal preference. A per-player "late-clock creator" share can sit on top. |
| Smother respect | **Move to IQ** | Reading a tight contest is IQ (contest read); a personal willingness to shoot over a contest is the "contested shot" tendency. |
| Other tuning constants | **Review one by one** | Each should be either a context function, an IQ component, or a per-player tendency with a counted frequency. |
| Named types ("gunner") | **Keep as archetype presets** | Use them to generate a starting package, not as the package itself. |
| One set per bot type | **Conflicts with rule 5** | Every player, human or bot, needs his own tendency values so that growth can change them. |

#### B.3.4 Tendency taxonomy

The full tendency table (families A to H) is in **T.3**, with the keys the combiner gave each tendency in **T.1**.

### B.4 Fixed preferences and situational behaviour

#### B.4.1 Three kinds of value [design choice]

1. **Fixed core preferences** (kind F): play-type mix, zone preferences, drive direction, move mixes, pass-first, crash or leak, gamble
   rates. They change only through growth (section 5), never within a game.
2. **Situational tendencies** (kind S): a separate frequency read only in one context, because real players behave differently there in
   ways that differ between players (2K's reason for splitting them: "tendency overlap"). Keep these few: catch type (spot-up,
   off-screen, transition), drive pull-up, late-clock creator, clutch, heave.
3. **Context modifiers** (kind C): one shared function of the game state that shifts everyone's weights the same way, scaled by at most
   a few per-player sensitivities. Real evidence for each is in 4.2. This keeps the package small: about 50 base tendencies plus a
   handful of sensitivities instead of hundreds of situation-specific values.

#### B.4.2 Context effects with evidence

Full tables with samples: `work/B-agent-context.md`.

| Context | What real players do | Evidence | Suggested form [design choice] |
|---|---|---|---|
| Shot clock | The quality of shot a player accepts falls steadily as the clock runs down; under-shooting early is more common than over-shooting | NBA 2006-10, 4,920 games, 674 players ([Goldman & Rao 2011](https://www.readkong.com/page/allocative-and-dynamic-ef-ciency-in-nba-decision-making-8064211)); optimal threshold model ([Skinner 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3266291/)) | Shared acceptance threshold that falls with time left; per player only "hold time". Reading the clock well is IQ. |
| Late clock | Late shots are less accurate than distance and contest predict; more self-created shots | [Nylon Calculus](https://fansided.com/2015/08/19/late-clock-offense-is-hard-work) (direction only) | Shared; the late-clock creator share picks who shoots |
| Score, late game | Trailing teams take more threes as risk becomes worth more; leading teams take fewer as the lead shrinks; trailing teams shoot more efficiently, about 30% of it through offensive rebounds | NBA, 481,544 shots ([Goldman & Rao 2013](https://cdn.prod.website-files.com/68d6be744d7efccc2207f571/68d6be744d7efccc220807a7_SSAC13%20-%20Live%20by%20the%20Three%2C%20Die%20by%20the%20Three%20The%20Price%20of%20Risk%20in%20the%20NBA.pdf)) | Shared risk multiplier on three-point weight and offensive crash, near neutral in the first half |
| Score, pace | Q1-Q3: trailing teams slightly slower; Q4: trailing teams faster, leaders slower; last minute: quick shots and fouls | NBA, over 12,000 games ([inpredictable](https://inpredictable.com/2016/05/is-pace-contagious.html)); slow possessions rise from 212.6 s per game in Q1 to 292.8 s in Q4 ([PMC12068714](https://pmc.ncbi.nlm.nih.gov/articles/PMC12068714)) | Shared tempo multiplier; foul willingness rises when trailing late |
| End of period | Two-for-one attempted about 65% of the time when the ball is gained with 35-43 s left, worth +0.66 points per chance (NBA); about +0.20 points in college | [arXiv 2412.08840](https://arxiv.org/html/2412.08840v3), [KenPom](https://kenpom.com/blog/investigating-the-value-of-twoforones/) | Shared trigger; recognising it is IQ |
| Recent makes ("heat check") | After a make, shots come from farther (+0.57 ft per make in the last 4; +3.2 ft after 4 straight) and the player is 5-7 points more likely to take the team's next shot; field-goal accuracy does not rise once difficulty is controlled; free throws rise about 2 points | NBA SportVU, 83,000+ shots ([Bocskocsky et al. 2014](https://carolynstein.github.io/files/papers/hot_hand.pdf)); 2.07 million FGA ([Lantis & Nesson, NBER w26510](https://www.nber.org/system/files/working_papers/w26510/w26510.pdf)) | Shared "heat" state raising usage and preferred distance; per-player sensitivity (a confidence trait, see notes); never raise make chance |
| Defender and matchup | Shooting falls about 9 points from wide open to tight on threes; defenders differ in deterring shots vs lowering makes; true mismatches are rarer than offences expect | [Csapo & Raab 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/), [Franks et al.](https://ar5iv.arxiv.org/html/1405.0231), [Cleaning the Glass](https://cleaningtheglass.com/flipping-the-switch/) | Isolation and post-up rates get a matchup modifier from the visible rating gap (as 2K does), kept modest; whether he *sees* the mismatch is IQ |
| Teammates on court | When a high-usage teammate sits, the others' share rises and their efficiency falls about 0.6 TS points per point of share (illustrative), more steeply for bigs | [Skinner 2010](https://ar5iv.arxiv.org/html/0908.1801), [Goldman & Rao 2011](https://www.readkong.com/page/allocative-and-dynamic-ef-ciency-in-nba-decision-making-8064211) | Usage weights renormalised over the players on court; this is what pushes the brief's rookie on a bad team into more shots |
| Fatigue | Only lab evidence: severe fatigue lowers shooting accuracy (standardised effect 1.39), threes most | Meta-analysis, 14 studies ([Frontiers in Physiology 2025](https://www.frontiersin.org/articles/10.3389/fphys.2025.1435810/full)) | Leave tendencies alone; fatigue belongs to ratings and stamina |
| Home or away | No difference in pace or shot mix; only efficiency differs | NBA and EuroLeague 2000-17 ([Mandic et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6779240)) | No tendency modifier |
| Level and format | Three-point rates differ by league and format (section 1.3); 3x3 shoots more from outside | sources in 1.3 | A league or format preset that scales zone weights, not per-player values |

#### B.4.3 Format size: 1v1 and 2v2 now, 5v5 later [design choice]

Some play types cannot happen in small formats: 1v1 has no screens, hand-offs, cuts, off-screens or spot-ups. Keep every tendency in the
package for every format, and at decision time **renormalise over the options that exist** in the current format. A player's 1v1
behaviour then follows his isolation, drive and pull-up tendencies, and nothing needs renaming when 5v5 arrives (rule 6). Observed rates
should be recorded per format, because a player's 1v1 shot rate says little about his 5v5 one.

---

### B.5 Growth of tendencies (input for the growth part)

Evidence that preferences change with role: Football Manager lets players learn traits "because of how they play and the football
around them" and makes unlearning slow (up to a season) (`work/B-agent-games.md`); Basketball GM's preferences change only because
ratings change; 2K's change only by roster updates. No study was found on how a real player's play-type mix shifts when he changes team
or role. The archetype signatures themselves are stable season to season (section 2.3).

Suggested rule [design choice]: after each game, move each base tendency a small step toward the observed rate (an exponential average
with a slow rate), with personality setting the step size and a cap from the real maximums in section 2.3. Because observed rates
depend on teammates, a rookie on a weak team will drift toward scoring tendencies, and his pass-first rate will decay, exactly as the
brief's example wants. Whether a drifted tendency is *good* for him is a separate IQ and ratings question.

---

### B.6 Gaps

> **CJ decided (16 December 2026, Q12):** gap 1 is closed without a follow-up. Shot location should come only from how the bot chooses to play, based on its AI training, so no role data are needed.

1. **Shot location by archetype or position.** The NBA shot dataset with a position column (77 MB zip on Google Drive) exceeds the
   Drive connector's 10 MB limit, and direct download hosts are blocked here. If CJ places the 2022-23 to 2024-25 season files in the
   project folder, the zone shares, rim and three rates, finish-type mix and side preference by archetype can be computed in a few
   minutes (method drafted).
2. **Defensive choice frequencies.** No public source counts steal attempts, help rotations, block attempts or switch choices per
   player; only outcomes are published.
3. **Passing and touch shares per player.** NBA.com tracking (touches, passes, drives per player) is blocked here; only league or
   team values were read.
4. **Move mixes** (dribble moves, finish types, post moves, layup packages) have no public per-player distribution; 2K's values are
   editors' estimates.
5. **Tendency drift in real careers**: no study of how a player's play-type mix changes with a new role was found.
6. **2K value-to-frequency formula**: not published; community testing only.
7. Pace for the WNBA and EuroLeague came from secondary pages, and some papers count both teams' possessions.

---

### B.7 Notes for the combiner

Moved to appendix N.B.

### B.8 Sources

Merged into the Sources list at the end.

---

## C. Basketball IQ (judgement)

*Section C comes from the research file `C-iq.md` in this folder, unchanged except for heading numbers, the key renames in G.4, and its taxonomy tables, notes for the combiner and source list, which moved to the places named. Its sources are in the merged Sources list at the end, marked "cited as C". CJ's decisions of 16 December 2026 (table at the top) replace some of its proposals; a box marked **CJ decided** sits at each place affected.*

Written 16 Dec 2026 for the player-model research brief, section 4.C. Other parts (A ratings, B tendencies, D+F personality and growth, E stats) are separate files; G (how the layers connect), the schema sketch and the owner's open questions are left to the combiner. This file gives the notes the combiner needs at the end.

**How to read it.** Every number cites a page that was opened. Tags point to the sources list at the end: **Sc** = sport science, **C** = coaching and pedagogy, **G** = games, **T** = tracking and analytics. "Abstract only" means only the abstract could be read. Anything marked **[design]** is a game-design proposal, and anything marked **[inferred]** is reasoning rather than a finding. There are no real player or team names. The full working notes, with more rows and every opened page, are in `player-model/C-work/` (1-science.md, 2-coaching-games.md, 3-measured-from-play.md).

### C.0 Summary of section C

1. **Science and coaching agree on the core split ZBall already makes.** Every instrument that scores decisions in real games codes *what was chosen* separately from *whether it was executed*: GPAI, French & Thomas coding, BALPAI and a 3v3 tactical-knowledge test (C1-C5, C8). In youth games, decisions separate experts from novices far more than execution does: 85% vs 51% successful decisions, against 76% vs 63% for execution. Knowledge predicted decisions and motor skill predicted execution (Sc16).
2. **Decision skill is the biggest expert-novice gap in sport cognition.** In a meta-analysis of 142 studies and 8,860 athletes, decision-making skills separate higher- from lower-skilled athletes at g = 0.77. General cognitive functions do so at only about g = 0.4 (Sc25). "IQ" is therefore sport-specific knowledge and perception, not general intelligence.
3. **IQ breaks into perception, anticipation and choice.** These are measured differently and behave differently:
   - **Perception:** where you look, how much of the floor you take in and how many players you track.
   - **Anticipation:** predicting what an opponent's body is about to do.
   - **Choice:** which option, and how fast you commit.
   Within elite youth players, faster deciders had *both* more assists and more turnovers, while accuracy predicted neither (Sc15). So **decision speed and decision quality must be separate fields**.
4. **IQ is measurable from play.** The analytics literature scores a decision as "value of what he chose minus value of what an average player would have got in the same state", for example EPV-Added, Shot Satisfaction and DeepHoops (T1-T5). A physics game can compute this better than real data can, by re-running its own simulation from the decision moment. [inferred]
5. **The 22 components reconcile to 35 fields:**
   - **Keep 16.** Four of them (anticipation, block read, contest read, help positioning) get a pinned-down scope.
   - **Merge 1:** shot discipline goes into shot selection.
   - **Move 2 to personality:** poise and composure.
   - **Split 3:** passing vision, pace and off-ball movement. Five new fields come from these splits.
   - **Add 14 wholly new**, mostly for 3v3 and 5v5: spacing, help rotation, screen reads on both ends, switching, transition defence, crash-or-get-back, communication, team concepts, situation awareness, tracking capacity, pattern recognition, fake resistance and advantage recognition.
6. **Pressure, fatigue and focus are not IQ.** They change decisions *in the moment*:
   - Pressure cut 4-option decision accuracy from .76 to .68 (Sc17).
   - Mental fatigue cut decision accuracy by 6.4% and slowed decisions by 14.6% (Sc12).
   - Anxiety shortened the quiet eye by 34% (Sc10).

   Poise and composure therefore belong in personality as modifiers on IQ. [design]
7. **The biggest gaps:**
   - Defensive decision-making (help, rotation, closeouts) is almost unstudied.
   - There is no published closeout metric with numbers.
   - There is no basketball IQ age curve beyond ages 8-12.
   - There is no measure of a player's knowledge of his own shooting ("self-knowledge").
   - No study measures communication with numbers.
8. **One question for the owner is unavoidable: what IQ does for a human-controlled player** (rule 5). It is set out in the combiner notes.

---

### C1. What sport science says basketball decision-making is made of

#### C1.1 Frameworks

- **Cognitive view.** Decisions draw on declarative knowledge ("what to do"), which becomes procedural ("how and when") with experience. Execution draws on motor skill. French's coding splits each possession into control, decision and execution (Sc16, Sc14).
- **Top-down plus bottom-up (SMART-ER).** Tactical choices combine knowledge-driven option generation with perception-driven cue pickup, and the two merge as expertise grows (Sc21).
- **Ecological view.** In basketball 1v1, the "decision" to drive emerges from the attacker-defender-basket geometry. Successful drives show high angular velocity, and the gap closes from about 1 m to about 0.5 m before the break (Sc31, 4 players, 162 trials).
- [inferred] For a physics game the views do not conflict. The ecological view says *which visible quantities* a decision reads (angles, gaps, closing speeds). The cognitive view says *how well* different players read and weigh them.

#### C1.2 Components with evidence

| Component | What the research shows | Key numbers | Source |
|---|---|---|---|
| **Anticipation** (reading body movement) | Elite players predict free-throw outcome earlier and better than coaches or novices, from body movement before release. In a still-frame replication, the skill gap appeared only late in the shot. | Falling phase: collegiate 71%, recreational 65%, non-athletes 59% (chance 50%). Earlier phases about 52-53%. Group × time ηp² = .12 (n = 88) | Sc1 (abstract only), Sc2 |
| **Fake detection and adaptation** | Experts tell a pass from a fake only when they see motion, not from a still frame. A head fake costs everyone time even when told to ignore it. Experts do not pay a smaller cost; they adapt faster after just seeing one. | Head-fake cost +22 ms (348 vs 326 ms), +42 ms with a degraded view. Basketball players' cost after a non-fake was 17 ms; right after a fake it fell to −0.6 ms (gone). 3-way RT interaction ηp² = .21 | Sc3, Sc4, Sc5 |
| **Visual search** (where you look) | Experts look at *space where play can go*, not at irrelevant space. Time on the key players is the same for both groups. Experts make fewer, longer fixations. | Related space 29% vs 17% of fixation time (d = 1.19); irrelevant 15% vs 30% (d = 1.53); key players 56% vs 53% (n.s.). Decision RT d = 0.96, accuracy d = 0.89 (24 vs 24) | Sc6, Sc26 |
| **Peripheral awareness** | Skilled players stay accurate with central vision masked; less-skilled fall to chance. | Skill ηp² = .69 with central mask; skilled above chance at every blur level, less-skilled at chance (19 vs 19, 4-choice) | Sc7 |
| **Quiet eye** (final aiming fixation; a shooting-execution topic, listed for the boundary) | Longer final fixation in experts. A defender shortens it. | Expert-novice QE d = 1.04 (meta-analysis). Three-pointer QE at catch 407 vs 331 ms undefended vs defended; accuracy 58% vs 50% | Sc11, Sc9, Sc8 (abstract only) |
| **Pattern recognition** | Skilled players recall structured game patterns better than random ones. In dynamic 5v5 clips the advantage is for *attackers*, not defenders, and experts also encode the side they were told to ignore. | Recall skill ηp² = .36; attackers r = .65, defenders r = .05 (17 vs 17). Training pattern perception did not transfer on court (secondary report) | Sc13, Sc14 |
| **Tracking capacity** (multiple-object tracking) | Tracking fast-moving objects separates players from non-athletes and correlates with in-game assists and steals, not points. | No group difference at 5°/s; differences at 10-15°/s. Assists r = .62, steals r = .69 (15°/s); points r ≈ .1-.2 n.s. (24 players, 7 games) | Sc22, Sc23 |
| **Working memory and attention** | When attention is tied to one cue (watching his defender), many players miss a wide-open teammate they would pick with full attention. More options means slower decisions, and a teammate held in memory biases the pass. | Missed the open player: novices 58% vs experts 31%; about 92% name him as best with unlimited time. Set size 2→3 RT ηp² = .47 | Sc18, Sc19, Sc33 (abstract only) |
| **Option generation** | Experts generate a few options, ordered by quality, and usually take the first. (Handball and chess; no basketball study.) | 3-4 options; first option chosen in >60% (handball, second-hand). Experts drop the first option about 40% of the time when asked for more | Sc20, Sc21 |
| **Decision speed vs accuracy** | Youth national-team players were far more accurate on a passing video test. Simple reaction time did not differ. Within elites, decision speed predicted assists *and* turnovers. | 84.0% vs 57.4% (chance 25%); simple RT 547 vs 578 ms n.s.; elite speed → assists R² = .49, turnovers R² = .51 | Sc15 |
| **Decisions in real games** | Coded youth games: decisions separate experts from novices most. Knowledge predicts decisions; skill tests predict execution. | Decision 85 vs 51%, control 96 vs 86%, execution 76 vs 63%. Knowledge test 83 vs 58%. R² for decisions .53 vs execution .25 | Sc16 |
| **Situational probabilities** | Using "what usually happens here" is one of the two best discriminators of elite youth players (soccer only). | No numbers in abstract | Sc32 (abstract only) |

#### C1.3 Expert vs novice: size of the gap

These numbers can calibrate how far apart a low-IQ and a high-IQ player should look. [design]

| Measure | Higher skill | Lower skill | Effect | Sample | Source |
|---|---|---|---|---|---|
| Decision-making skills, all sports | — | — | g = 0.77 (≈71% chance higher-skilled scores better) | 142 studies, 8,860 athletes (11 basketball) | Sc25 |
| General cognitive functions | — | — | g ≈ 0.39-0.44; r = 0.22 in a second meta-analysis | as above; 19 studies | Sc25, Sc36 (abstract only) |
| Perceptual-cognitive expertise, all measures | Faster, more accurate, fewer and longer fixations | — | Larger with realistic displays | 42 studies | Sc24 (abstract only) |
| In-game decision success (youth basketball) | 85% | 51% | F = 37.4 | 56 boys aged 8-12 | Sc16 |
| Video passing decision (U16) | 84% | 57% | +10 points ≈ 3.4× odds of being elite | 17 vs 17 | Sc15 |
| Missed wide-open teammate under load | 31% | 58% | χ² = 4.28 | 5v5 video | Sc18 |
| Simple / choice visual RT (finger) | 242 / 356 ms | 356 / 467 ms | — | 9 national athletes vs 16 controls | Sc34 |
| Simple / 2- / 4-choice RT | 193 / 218 / 281 ms | 213 / 259 / 321 ms | — | 15 vs 15 handball goalkeepers | Sc35 |
| Free-throw outcome prediction (late phase) | 71% | 59% | ηp² = .12 | 30 vs 30 | Sc2 |

**Caveats.**
- Most studies are seated video tests with button presses, small samples (10-40) and male players (Sc26).
- Only French's study and the youth passing test's external check use real games (Sc16, Sc15).
- Defensive decisions are almost never tested (Sc collection gap).

#### C1.4 State modifiers (not IQ itself)

| State | Effect on judgement | Source |
|---|---|---|
| Pressure | Hurts complex decisions only: 4-option accuracy .76 low vs .68 high pressure. 2-option accuracy did not fall. Players who ruminate ("reinvestment") lose most. | Sc17 |
| Anxiety (shooting) | Quiet eye −34%; free throws 68.6% → 50.5%; more, shorter fixations | Sc10 |
| Mental fatigue | Decision accuracy −6.4%, decision time +14.6%, fixations −9% | Sc12 |
| Physical fatigue | QE 1,459 → 808 ms; free-throw score 32 → 26 of 50 | Sc12 |

[design] These belong in the personality layer (how a player reacts to pressure) and in the game state (fatigue, score, time), applied as modifiers on IQ components: more read lag, narrower scan and fewer options considered. They are not stored IQ values. This is why poise and composure move out of IQ (section C3).

#### C1.5 Trainability (for the growth thread)

| Finding | Numbers | Source |
|---|---|---|
| Perceptual-cognitive training in team sports | Lab accuracy g = 1.51 but on-court g = 0.65; on-court RT g = −0.44; VR/3D training transfers far better than screens (0.96 vs 0.19) | Sc27 |
| Youth decision training | Tactical behaviour g = 1.12, technique g = 0.74 (n.s.); 3-12 weeks | Sc28 |
| U13 basketball video plus questioning, 11 weeks | In-game decisions 76.8 → 87.9% (control 76.9 → 73.3%); gains **did not persist** at retention | Sc29 |
| Novice gaze-contingent training, 3 days | Decision accuracy d ≈ 1.0; peripheral-blur training retained best (d = 1.39 at 2 weeks) | Sc30 |
| One youth season of playing | Decisions and control improved, execution did not; knowledge rose in players and not in non-playing controls | Sc16 |
| Elite U19 360° video, 3 weeks | Mixed; trend d ≈ 0.7-0.8, controls sometimes gained as much | Sc38 |

---

### C2. What coaches mean by "basketball IQ"

#### C2.1 Components named across 29 coaching and pedagogy sources

| Component | Sources naming it (of 29) | Typical definition |
|---|---|---|
| On-ball decision (pass, shoot, drive, hold; to whom) | 12 | "Making appropriate choices about what to do with the ball" (C1) |
| Off-ball offence: support, cutting, occupying space | 8 | "Off-the-ball movement to a position to receive a pass" (C1); "never stand still for more than two seconds" (C26) |
| Decision kept separate from execution | 7 | GPAI, French & Thomas, BALPAI (C1-C5) |
| Perception, scanning, reading cues | 6 | "See it, recognize it, react to it" (C20); scan before the catch (C19) |
| Spacing | 6 | "Spacing is simply the distance between players" (C11) |
| Help, cover, rotation | 6 | "Providing defensive help for a player making a play on the ball" (C1); "help the helper" (C22) |
| Advantage recognition (mismatch, weak link) | 5 | "Create and sustain an advantage until a great shot develops" (C28); attack a slower defender or a player in foul trouble (C12) |
| Clock, score, game situation | 5 | "The clock is the enemy of a team that is behind" (C12); 2-for-1, foul up three (C21, C25) |
| Guard / mark | 5 | "Defending against an opponent who may or may not have the ball" (C1) |
| Tactical knowledge (principles, not plays) | 5 | "Basketball IQ isn't memorizing more plays" (C20) |
| Shot selection | 4 | Graded "independent of whether the shot actually goes in" (C29) |
| Reading screens and coverages | 4 | Name the coverage: drop, hedge, switch, blitz (C27) |
| Communication / talk | 4 | "Communicate vocally using established terminology"; "mine" decides rotate vs recover (C22) |
| Transition (both ways) | 4 | Stop the ball, sprint back, match up from the ball outward (C23) |
| Decision speed / timing | 3 | Decide before the catch (C19) |
| Switching | 3 | Off-ball screen switching (C8) |
| Emotional reset ("next play") | 3 | "Move their emotions to the next moment" (C24) |
| Closeouts | 2 | Closeout read (offence) and closeout with urgency (defence) (C20, C22) |
| Base / recovery position | 2 | "Return... to a home or recovery position" (C1) |
| Rebound positioning | 2 | Box out (C4, C8) |
| Anticipation | 1 (+2 implied) | "Pick up on small cues ... to anticipate what's going to happen next" (C21) |

#### C2.2 How coaches and researchers assess it

- **From play:** each action is coded appropriate or inappropriate from video, separately from execution, then turned into ratios:
  - Decision Making Index **DMI = appropriate ÷ inappropriate decisions**.
  - Support Index **SI** and Skill Execution Index **SEI** are built the same way.
  - Game Performance **GP = (DMI + SEI + SI) ÷ 3**.

  Inter-rater reliability is high for support (ρ 0.93) and lowest for cover/help (ρ 0.39), so help defence is the hardest thing for humans to judge (C1-C3). BALPAI scores each of 11 actions 1-3 on decision, execution and final efficacy (C4).
- **In the lab:** accuracy and time on video decision tests (Sc15).
- **In practice:** coaches ask "what did you see?", use constraint games and stop play only on a missed read (C17-C20, C27).
- [inferred] A simulation can do the GPAI coding automatically and more consistently. It knows the true state and can score every option.

#### C2.3 How games model IQ (short cross-walk; details in C-work/2)

| Idea | Football Manager | NBA 2K (fan sources only) | Basketball GM (source code) | EA NHL (official) |
|---|---|---|---|---|
| Sees options | **Vision**: "how well a player is able to see available options" (G10) | Pass Vision: size of passing cone (G2, forum) | — | — |
| Picks among options | **Decisions**: "how well and how quickly... evaluate the available options" (G10) | Pass IQ, Shot IQ (G1, G2, G5) | **oiq**: weight −1 on turnovers, −0.5 on mid-range shot composite (shot selection), +0.5 on usage and passing (G18) | — |
| Predicts | **Anticipation** (G10) | Pass Perception (unclear) | — | Off/Def Awareness: "reflexes when reacting to" teammates or opponents (G21) |
| Off-ball | **Off the Ball**, **Positioning** (G10) | Help Defense IQ (no definition) | **diq**: weight 2 in team defence, 2 in steals, −1 in fouling (G18) | — |
| Team play | **Teamwork** (G10) | — | — | — |
| Pressure | Composure, hidden Consistency, Important Matches (G10, G11) | Offensive/Defensive Consistency, Intangibles (G2, G9) | — | Poise, Discipline (G21) |

[inferred] Football Manager's Vision / Decisions / Anticipation split matches the science's perception / choice / anticipation split. Basketball GM shows the risk of folding IQ into outcome odds: there oiq directly lowers turnovers and diq raises steals, which is exactly the hidden-dice pattern rule 3 forbids. NBA 2K has no official IQ definitions on any page opened (its badge glossary now shows a retirement notice, G8).

---

### C3. Reconciling the 22 existing components

Status words: **keep** (same meaning), **keep, scope** (same field, meaning pinned down), **merge**, **split**, **move** (to another layer). [design] throughout. Evidence is in sections C1-C2.

| Existing component | Status | Becomes | Why |
|---|---|---|---|
| Self-knowledge | keep | `self_knowledge` | Knowing your own make chance is a judgement input to shot choice. No real-world measure found (gap), but the game can measure calibration directly. |
| Shot selection | keep | `shot_selection` | Core coaching component; measurable as Shot Satisfaction (T3). |
| Shot discipline | **merge** into shot selection | `shot_selection` | Two names for "takes good shots, passes up bad ones". The leftover part, *wanting* to shoot, is a tendency (shoot weight). Keeping both mixes layers (rule 1). |
| Poise | **move** to personality | personality: pressure response | Pressure effects are state modifiers, and reinvestment is a trait (Sc17, Sc10). Poise and composure duplicate each other. |
| Composure | **move** to personality | as above | as above |
| Block read | keep, scope | `block_read` = timing read of the shooter's release (when to jump) | Fake susceptibility splits out to `fake_resistance`, which also covers steals and closeouts (Sc4, Sc5). |
| Contest read | keep, scope | `contest_read` = shooter's read of how contested the shot will be at release | Feeds shoot / pump-fake / pass. If ZBall's field is actually the defender's contest timing, merge it into `block_read` instead (open point for the combiner). |
| Drive read | keep | `drive_read` | Reading the gap and the defender's hips and help (Sc31). |
| Passing vision | **split** | `scan_breadth` (what you take in) + `pass_choice` (which target) | Science and Football Manager separate seeing options from choosing among them (Sc6, Sc7, Sc15; G10). |
| Offensive read lag | keep | `offensive_read_lag` | Perceptual update delay; fitted attacker reaction 0.157 s (T32). |
| Defensive read lag | keep | `defensive_read_lag` | Fitted defender reaction 0.495 s (T32). |
| Decision speed | keep | `decision_speed` | Separate from accuracy (Sc15). Boundary with the patience tendency noted below. |
| Clock awareness | keep | `clock_awareness` | Shoot-or-wait against time left (T40). Score/fouls/timeouts added as new `situation_awareness`. |
| Pace | **split** | tendency: tempo preference + IQ `transition_read` | "Likes to run" is a preference. "Knows when a push has an advantage" is judgement. |
| Flight read | keep | `flight_read` | Rebound landing prediction (T47). |
| Rebound position | keep | `rebound_position` | Positioning dimension of rebounding (T45). New `crash_or_get_back` for 2v2+. |
| Anticipation | keep, scope; regroup | `anticipation` = predicting an opponent's next action from body movement | The general skill in the science (Sc1-Sc3). It moves from the rebounding group to the anticipation group; ball-flight prediction stays in `flight_read`. |
| Scouting | keep | `scouting` | Using knowledge of an opponent's habits (Sc32; T11, "leave the less damaging shooter"). |
| Closeout discipline | keep | `closeout_discipline` | Coaching component (C22). No published metric with numbers (gap). |
| Help positioning | keep | `help_positioning` | Where to stand off the ball (T7 matchup weights). New `help_rotation` for 3v3+. |
| Foul discipline | keep | `foul_discipline` | Separate from the aggression or gamble tendency. |
| Off-ball movement | **split** | `off_ball_defence` + `off_ball_offence` | It sits under defence today, but coaching treats off-ball offence (support, cutting) as a top-3 component (C2.1). |

**Added** (19 fields). From splits (5): `scan_breadth`, `pass_choice`, `transition_read`, `off_ball_defence`, `off_ball_offence`. Wholly new (14): `tracking_capacity`, `pattern_recognition`, `fake_resistance`, `advantage_recognition`, `situation_awareness`, `crash_or_get_back`, `help_rotation`, `screen_coverage_read`, `switch_judgement`, `transition_defence`, `spacing`, `screen_read_offence`, `team_concepts`, `communication`. Total: 16 kept + 19 added = 35.

[design] Old field IDs that are split or merged (`passing_vision`, `pace`, `off_ball_movement`, `shot_discipline`, `poise`, `composure`) should be **retired, never reused**. Existing saves migrate by seeding the new fields from the old value. This keeps rule 6, because no ID changes meaning.

---

### C4. The IQ taxonomy

The full IQ table (35 fields in seven groups, plus the fields moved out of IQ) is in **T.4**.

### C5. How IQ acts in a physics game [design]

All of this section is a design proposal, not a finding.

1. **Pipeline.** Each decision runs in five steps:
   - **Scan:** `scan_breadth` decides what is in view.
   - **Perceive:** `read_lag`, `tracking_capacity` and `pattern_recognition` decide how stale or noisy the positions are.
   - **Anticipate:** `anticipation`, `flight_read` and the reads project the positions forward.
   - **Generate and rank 2-4 options:** the decision fields set the ranking quality. This follows option-generation research (Sc20, Sc21).
   - **Commit:** after a delay set by `decision_speed`.

   Ratings and physics then decide what happens. Tendencies bias the choice among options of near-equal value, so a high-IQ player with a strong shooting tendency still passes out of a clearly bad shot.
2. **Rule 3.** IQ never touches a make chance, pass flight or body speed. Everything it changes is visible: where he looks, how late he steps, which teammate he picks and when. The randomness IQ adds sits on *perception* (noisy positions) and never on outcomes. Flagged in "Conflicts", because some may still call it a dice roll.
3. **Measurement in the simulation.** Unlike real-world analysts, ZBall can value any moment by re-running its own engine forward with a league-average policy (Monte Carlo), instead of fitting a model like EPV (T1). Every decision then gets a score: chosen option's value minus best (or average) option's value. That is the GPAI coding done automatically (C1). For a browser game this is likely an offline or post-game job, or a learned value table. [inferred]
4. **Record per decision** (for the stats thread):
   - tick
   - decider
   - trigger (catch, screen, help commit, miss)
   - perceived set and perceived positions vs true positions
   - options generated with estimated values
   - chosen option
   - trigger-to-commit time
   - closest defender at release
   - screen coverage label
   - calls made

---

### C6. Scale and ranges [design]

> **CJ decided (16 December 2026, Q5):** the IQ scale is deferred until more development ("IQ is a hard one to quantize"). The scale below stays a placeholder.

- **Scale:** 0-99, like ratings, so one package format serves all layers. Rule 2's "absolute" meaning carries over. Anchor each field to a measured behaviour where one exists:
  - Read lag: in ms.
  - Missed-open-teammate rate: in %.
  - Shot Satisfaction: in points per shot.

  Low values map to novice figures, high values to elite figures from the studies above.
- **Body does not cap IQ.** Reaction time shows no link with height (ZBall Brief 4, §1c).
- **Most fields have no population distribution.** The literature gives expert-vs-novice pairs, not league-wide spreads. A few fields do have elite spreads: Shot Satisfaction, EPV-Added, rebound positioning, entropy. Fields with "none found" need a game-design choice, labelled as such.

---

### C7. Conflicts with the brief's rules

1. **Rule 2 (99 = best any human has measured).** Most judgement fields have no measured human maximum. Read lag has a physiological floor; shot and pass choice have only elite-vs-novice pairs. A 99 anchor for these is a design choice. Recommendation: anchor 99 to the best value in the cited data and say so.
2. **Rule 3 (no hidden dice).** Perception noise is randomness, but it acts on what the player *sees*, and its effect is visible: a late step, a wrong look. I judge this consistent with the rule. The owner should confirm.
3. **Rule 1 (no mixed layers).** Three fields sit on a border:
   - `decision_speed` touches impulsivity (personality) and patience (tendency) (Sc15).
   - `communication` partly depends on talkativeness (personality).
   - `team_concepts` depends on which team he plays for.

   Each is defined above as the judgement part only.
4. **Rule 5 (humans and bots share one model).** For a human-controlled player, the human makes the decisions, so perception and choice fields cannot act on his own choices. See combiner note 1.

> **CJ decided (16 December 2026, Q3):** a human-controlled player's IQ and tendencies are measured from his own choices and data, with a push towards high-level stats (G.7).

5. **Rule 4 (every number sourced).** These fields have no real-world range: `self_knowledge`, `situation_awareness`, `help_rotation`, `closeout_discipline`, `communication`, `advantage_recognition`, and `block_read` (expert-novice timing).

---

### C8. Gaps

- **Defensive decisions:** help, rotation and closeout decisions have almost no science and no tracking metric with numbers. Help is the least reliably judged GPAI component (C3).
- **Unread full texts:** these papers could only be read as abstracts or second-hand, so their key numbers are missing: Aglioti 2008, Mann 2007, Allard 1980, Johnson & Raab 2003, Vickers 1996 and Ward & Williams 2003.
- **Option generation and situational probabilities:** the evidence comes from handball, chess and soccer, not basketball.
- **Age:** there is no basketball IQ curve beyond ages 8-12 (Sc16), and no professional ageing data for judgement.
- **Uncovered fields:** no study of self-knowledge (shooting calibration) and no quantitative communication study.
- **NBA 2K:** no official IQ definitions anywhere opened, so all rows are from fan sources.
- **NBA hustle and tracking tables:** these did not load, so they have definitions but no league values.
- **Data quality:** samples are small and mostly male, and no study measures several components in the same basketball players, so how the components correlate is unknown.

---

---

## D. Personality (who he is)

*Section D comes from the research file `DF-personality-growth.md` in this folder, unchanged except for heading numbers, the key renames in G.4, and its taxonomy tables, notes for the combiner and source list, which moved to the places named. Its sources are in the merged Sources list at the end, marked "cited as D/F". CJ's decisions of 16 December 2026 (table at the top) replace some of its proposals; a box marked **CJ decided** sits at each place affected.*

Written 17 Dec 2026 for the ZBall "complete model of a basketball player" brief, sections 4.D and 4.F only. Sections A (ratings), B (tendencies), C (IQ) and E (stats) are being written separately; G (how the layers connect), the schema and the open questions belong to the combined report. This file ends with notes for whoever combines them.

**How to read this file**

- Every real-world number cites a page that was opened and read. The full evidence notes, with more findings than fit here, are in `DF-work/` next to this file: `D1-psychology.md`, `D2-games.md`, `F1-curves.md`, `F2-practice-games.md`.
- **[computed]** marks numbers the research thread computed itself from FiveThirtyEight's public NBA table (1977 to 2020, Basketball-Reference rate stats, 10,263 pairs of consecutive seasons with 500+ minutes each, "delta method"). Method and per-age values are in `DF-work/F1-curves.md`. This method only sees players who stay in the league, so it overstates late-career decline; one hobby replication puts the overstatement at about 45% for an all-in-one metric at age 34.
- **[secondary]** marks a number read inside another paper that cites the original, not in the original.
- **[community]** marks rules or tests worked out by players of a game, not by its developer.
- **Design proposal (opinion)** marks game-design choices. They are not findings.
- No real player or team names appear in examples.

### D.0 Summary of section D
**Personality (D)**

1. In athletes, the Big Five traits predict performance only weakly. In the newest meta-analysis (18 studies, 4,101 athletes) only conscientiousness (r = .18) and extraversion (r = .15) predict performance; neuroticism, openness and agreeableness are near zero, with very high heterogeneity (Yang et al. 2024). Personality matters more for *development over years*, *practice volume*, *burnout*, *fouls*, *coachability* and *team climate* than for a single game.
2. The strongest athlete-relevant constructs are motivational: **passion** (harmonious passion goes with practice r = .39 and *less* burnout r = -.53; obsessive passion goes with practice r = .33, rumination r = .40 and life conflict r = .32; Curran et al. 2015), **perfectionism** (strivings help performance a little, r = .21; concerns bring anxiety and burnout, r of about .4), **narcissism** (better with an audience and when individually identifiable, worse when anonymous), and **task vs ego goal orientation** (two independent axes).
3. "Grit" is mostly conscientiousness (r of about .66, almost no added prediction; Credé et al. 2017, read via secondary sources), so it should not be its own trait. Mental toughness and coachability are best treated as **derived, trainable values**: mental toughness is about 50% heritable but training raises it (SMD 0.80).
4. Personality is fairly stable through a playing career but matures: conscientiousness and emotional stability rise, mostly between 20 and 40; year-to-year rank-order consistency is about .54 at college age, .64 at 30 and .74 at 50 to 70 [secondary].
5. Team effects are real and come from the *weakest member and the spread*, not only the average (work-team meta-analyses [secondary]); antisocial teammates lower task cohesion (r = -.36) and raise burnout (r of .31 to .37); task cohesion predicts performance (r = .45 in one meta-analysis, .12 in another).
6. Games converge on the same structure: a **small hidden numeric core with readable labels on top**. Football Manager computes about 35 labels from 8 attributes on 1 to 20, but the community rule tables disagree and have no precedence; OOTP has 6 to 11 personality ratings and labels with a precedence rule; Basketball GM uses 4 all-or-nothing mood traits that only affect contracts; Crusader Kings III maps 3 visible traits onto 9 hidden AI axes. Hidden systems get reverse-engineered and read as unfair unless their causes are shown.
7. **Design proposal (opinion):** seven core traits (Discipline, Composure, Drive, Harmony, Team-first, Spotlight, Curiosity) plus three career motives (Winning, Money, Belonging). Sixteen example personalities are described from them in section D4, and labels are picked by an ordered rule list so the count stays open.

### D1. What sports psychology says

#### Athletes against everyone else

| Finding | Numbers | Study | Source |
|---|---|---|---|
| Physical inactivity goes with every Big Five trait | Odds ratio of inactivity per 1 SD: neuroticism 1.18, extraversion 0.79, openness 0.81, agreeableness 0.90, conscientiousness 0.82; 16 samples, N = 126,731 | Meta-analysis, cross-sectional | Sutin et al. 2016 |
| Athletes are more extraverted; elite athletes are less neurotic and more conscientious | No pooled effect sizes | Narrative review | Allen, Greenlees & Jones 2013 |
| Most successful athletes score above non-athletes on every trait but openness | N = 881 men | Structural equation model | Steca et al. 2018 (abstract) |
| Champions are far less neurotic than other team-sport players | Neuroticism 5.69 vs 15.12, d = 1.69; extraversion d = 0.66; agreeableness d = 0.07; but only 13 champions among N = 300 | Cross-sectional | Piepiora 2021 |
| Basketball players' mean scores (NEO-FFI raw, 0 to 48) | N 15.0, E 32.6, O 25.9, A 29.9, C 35.6 (n about 30) | Cross-sectional | Piepiora 2021 |
| Team vs individual sport | Direction differs between studies | Reviews | Steca et al. 2018; Allen et al. 2013 |

#### What predicts performance, practice and development

| Construct | Finding | Numbers | Source |
|---|---|---|---|
| Big Five vs performance | Only conscientiousness and extraversion are significant | C r = .179 (k = 53), E r = .146 (k = 34); N r = -.083, O .035, A -.003 (n.s.); I² 78 to 97%; 18 studies, 4,101 athletes | Yang et al. 2024 (checked on the page) |
| Time horizon | Personality predicts long-run progression better than single games | Youth personality predicted professional progression 7 years later [secondary] | Allen et al. 2013 |
| Deliberate practice | Explains 18% of variance overall; 1% among elites | r = .43, 34 studies, N = 2,765; sub-elite 19%, elite r = .11 (n.s.) | Macnamara, Moreau & Hambrick 2016 |
| Grit | Unrelated to IQ, "highly correlated" with conscientiousness, explains about 4% of success | West Point, Spelling Bee samples | Duckworth et al. 2007 |
| Grit vs conscientiousness | Grit adds almost nothing beyond conscientiousness | r = .66; added ΔR = .004 (via citing meta-analysis); 88 samples, N = 66,807 | Credé et al. 2017, read via Hou et al. 2021 and summaries |
| Grit and practice in youth | Grit tracks training hours | r = .32 with training hours, .15 with decision-making; N = 385 youth soccer | Larkin, O'Connor & Williams 2015 |
| Self-control | Selected youth players higher in trait self-control and trained more | 3.75 vs 3.33; 263 vs 197 training minutes a week; N = 52 | Wolff et al. 2019 |
| Harmonious passion | More practice, much less burnout | Practice r = .39; burnout r = -.53; flow .51; objective performance .10 | Curran et al. 2015 (checked on the page) |
| Obsessive passion | More practice, more rumination and life conflict, a little more burnout | Practice r = .33; burnout r = .13 (CI crosses zero; partial r = .15 significant); rumination .40; life conflict .32 | Curran et al. 2015 |
| Perfectionistic strivings | Help performance a little, mostly when concerns are low | r = .21 (31 studies, N = 6,102) | Kim, Madigan & Hill 2025 |
| Perfectionistic concerns | No help to performance; anxiety and burnout | Performance r = .03; burnout r of .37 to .46 (43 studies, N = 9,838) | Kim et al. 2025; Hill & Curran 2016 |
| Mental toughness | Moderately related to performance, much less in team sports | r = .36 overall; team sports .21 vs individual .73; objective .33 vs subjective .62 | 2023 IJSEP meta-analysis |
| Mental toughness, origin | About half heritable, yet trainable | Heritability .52; training SMD 0.80 (10 studies, mostly high risk of bias) | Lin et al. 2017; Stamatis et al. 2020 |
| Task vs ego orientation | Independent axes; task goes with effort beliefs, ego with ability and "illegal advantage" beliefs | Correlation .09 to .18 between them; performance d = 0.28 task vs 0.06 ego; task climate d = 0.49 vs ego climate -0.16 | Duda & White 1992; Lochbaum et al. 2016, 2022 |
| Competitiveness | Strongest separator of athletes from non-athletes on the Sport Orientation Questionnaire | Discriminant coefficient 1.07 | Gill & Dzewaltowski 1988 |
| Narcissism | Better with audience, recognition or identifiability; slacks when anonymous; responds to individual, not collective, appeals | Narrative review of lab and field studies (no pooled sizes) | Roberts, Woodman & Sedikides 2017 |
| Coachability | "Willingness and ability to seek, receive and act upon constructive feedback"; six components; neuroticism negative, conscientiousness positive; coach-rated coachability predicted 2 to 3-year survival [secondary] | Systematic review of 53 sources | MacGabhann et al. 2025 |
| Developing excellence (PCDEs) | A questionnaire of trainable psychological skills sorted good and poor developers | 67 to 75% correct, N = 285 | MacNamara & Collins 2013 (abstract) |
| Choking | Linked to low conscientiousness and high private self-consciousness, not neuroticism | Partial eta² .07 and .09; N = 155 golfers and archers | Clarke et al. 2020 |
| Anxiety vs confidence | Cognitive anxiety near zero; confidence helps | Anxiety d = 0.02 to -0.20; self-confidence d of about 0.5 | Lochbaum et al. 2022 |
| Injury | Neuroticism linked to injury frequency (small sample); stress history most consistent predictor | Rate ratio 1.15 per unit, N = 50; stressors positive in 75% of 8 studies | Mogedano-Cruz et al. 2025; Slimani et al. c. 2018 |
| Rehab | Negative emotional response slows return; adherence speeds it | r = -.32 and r = .54 (small k) | Ivarsson et al. 2017 |
| Aggression | Dark-triad traits go with aggression | Psychopathy .36, Machiavellianism .37, narcissism .30; anger .50; N = 224 | Bryan et al. 2022 |
| Cheating | Narcissism alone predicted actual cheating in a rigged task | N = 164 (no coefficients in abstract) | Madigan et al. 2020 |
| Career length | Thin direct evidence; coachability and psychological skills predicted survival in pro baseball [secondary] | N = 104 | MacGabhann et al. 2025 |

#### Basketball-specific

| Finding | Numbers | Source |
|---|---|---|
| Youth (semi-)pro players lowest in conscientiousness committed about 30% more fouls, in official league records | 1.24 vs 0.95 fouls per 10 minutes (bottom vs top quartile); N = 242, prospective; prudence was the active facet | Schild et al. c. 2020 |
| International pro players: openness, conscientiousness and extraversion correlate with an efficiency index | r = .27, .23, .19; guards less agreeable than forwards and centres (eta² .11); N = 116 | Abbas 2026 |
| Perimeter players more conscientious than post players; seniors less neurotic than juniors; juniors more outcome-oriented | N = 168 (qualitative results) | Trninić 2015 (thesis) |

#### Stability and change over a career

- Mean-level change: social dominance, conscientiousness and emotional stability rise, mostly between ages 20 and 40 (Roberts, Walton & Viechtbauer 2006, 92 samples).
- Rank-order stability: about .54 at college age, .64 at 30 and .74 at 50 to 70 [secondary: Roberts & DelVecchio 2000, in Allen et al. 2013]; the 2022 update (189 samples, N = 178,503) finds little further gain after about 25 (Bleidorn et al. 2022, record page).
- Cross-sectional basketball data agree: more experienced players were less neurotic and more conscientious (Abbas 2026; Trninić 2015), though selection may explain part of it.

#### Team-level

| Finding | Numbers | Source |
|---|---|---|
| Four athlete-leader roles: task, motivational, social, external | In 44% of cases the captain was not the best leader in any role; only 2% of teams had one athlete in all four; at most about 3 leaders per role; N = 4,451 | Fransen et al. 2014; Cotterill & Fransen 2016 |
| Leader quality raises team belief | β = .57 to collective efficacy; N = 2,867 | Fransen et al. 2014 |
| Cohesion and performance | Task cohesion r = .45 vs social .11 (one meta-analysis); .12 vs .16 (another) | Lochbaum et al. 2022 |
| Team composition | Team mean agreeableness and conscientiousness help (ρ = .24, .20); spread hurts (ρ = -.24, -.12); minimum member matters [secondary, work teams] | Allen et al. 2013 citing Peeters et al. 2006 |
| Antisocial teammates | Task cohesion r = -.36; exhaustion .31; devaluation .37; prosocial teammates the mirror image; N = 272 | Al-Yaaribi & Kavussanu 2017 |
| "Bad apples" | One slacker, unstable or bullying member can start group-wide decline; good members do not offset it (work teams) | Felps, Mitchell & Byington, via University of Washington news |

### D2. How games model personality

| Game | Core | Scale | Labels | What personality changes | Source type |
|---|---|---|---|---|---|
| Football Manager | 8 label inputs: Determination and Leadership (visible); Ambition, Loyalty, Pressure, Professionalism, Sportsmanship, Temperament (hidden); plus Controversy (media) and other hidden attributes (Adaptability, Consistency, Important Matches, Injury Proneness, Versatility, Dirtiness) | 1 to 20 | About 35 labels, each a box over 2 or 3 attributes; "Balanced" when nothing is above 14; 9 media-handling styles from Controversy and Temperament | Development speed (official: personality is "one of the biggest factors"), mentoring transfer, squad hierarchy and social groups, transfers and loyalty | Official (Dugout, manual) for effects; community for label rules |
| Basketball GM | 4 mood traits: Fame, Loyalty, Money, Winning | All-or-nothing, never change | None | Weights of 8 visible mood components; contract talks only; no chemistry, no on-court effect, nothing in progression | Official (blog, manual) |
| NBA 2K | Older "personality badges" (Alpha Dog, Keep It Real, Pat My Back, Reserved, Legendary Work Ethic and others); 2K27 MyNBA friendships, rivalries, personality clashes | Discrete | Badge names | Mostly emotional reactions; Alpha Dog gives attribute boosts; clashes slow chemistry; "Dynamic Duo" buffs at Friendship 50+; free-agent demands | Fan guides; official 2K27 page |
| Out of the Park Baseball | Leadership, Loyalty, Desire for Winner, Greed, Work Ethic, Intelligence (manual); wiki adds Adaptability, Controversy and three "Handle" ratings | Same scale as other ratings, shown as 3 or 5 bands | Captain, Sparkplug, Hustler, Prankster, Humble, Outspoken, Selfish, Slacker, Disruptive | Development, contracts, clubhouse, morale and trade or role demands; can be switched off | Official manual and wiki; community label thresholds |
| Dwarf Fortress | 50 facets | 0 to 100, 7 bands (78% neutral) | Text descriptions | Thoughts, stress, breakdowns, grudges | Community wiki |
| RimWorld | 1 to 3 discrete traits, some on spectrums | Discrete | Trait names | Mood, work speed (for example Industrious +35% to Slothful -35%), learning | Community wiki |
| Crusader Kings III | Up to 3 visible personality traits, each mapped onto 9 hidden AI axes (Boldness, Compassion, Energy, Greed, Honor, Rationality, Sociability, Vengefulness, Zeal) | Discrete visible, numeric hidden | Trait names with opposites | AI behaviour, stress when acting against traits, opinions | Community wiki |

**Football Manager label rules are community research, and two tables disagree.** Examples, from fmscout (checked on the page) against sortitoutsi FM24/FM26:

| Label | fmscout | sortitoutsi | Disagreement |
|---|---|---|---|
| Model Citizen | Amb 12+, Det 14+, Loy 15+, Pres 14+, Prof 15+, Sport 15+, Temp 15+ | All 15+, Amb 10+, plus Leadership 15+ | Leadership condition |
| Model Professional | Prof 20, Temp 10+ | Age 23+, Prof 18+, Temp 10+ | Threshold and age gate |
| Driven | Amb 12+, Det 17+ | Det 18+, Amb 14 or less | Opposite Ambition conditions |
| Mercenary | Amb 16+, Det 17 or less, Loy 1 to 3 | Amb 15+, Loy 1 to 6 | Loyalty band |
| Balanced | Amb, Det, Loy, Prof, Sport all 14 or less | Same | Agree (fallback) |

Neither table gives a precedence order, several label pairs share identical rules, and most negative labels are only given to generated players (community observation; no stated reason).

**Mentoring.** FM passes personality from mentor to mentee and from the Head of Youth Development to generated youth (official), with community reports of Determination rising 4 points over 2 years and of bad mentors making mentees worse. Squad personality shapes young players until about 24 (fmscout).

**Design lessons from these games**

- Hidden numeric cores drive reverse-engineering, and the community tables then disagree (FM, OOTP). A Game Developer article argues "causality is key to understanding the meaning of a simulation" and that extremes and actions are easier to see than subtleties (Short 2017).
- Basketball GM rebuilt mood in 2020 because the old logic "wasn't displayed to the user" and stars refused to negotiate without warning; the redesign shows each component and avoids mandatory micromanagement.
- An FM developer said NPCs have about 250 attributes behind the scenes, and that a 1 to 20 display is a presentation choice (Game Informer 2017).
- OOTP ships toggles for personality, morale and chemistry, and players asked for a strength setting.
- OOTP's community found a precedence rule (Captain beats the rest); FM's tables have none, which is why identical rules give different labels.

### D3. Proposed trait set

> **CJ decided (16 December 2026, Q5 and Q13):** the percentile scale is deferred with the IQ scale and stays a placeholder. Traits are generated independently of each other.

**Design proposal (opinion).** Seven core traits and three career motives. Traits describe *how he behaves*; motives describe *what he wants from a career*. The split follows Dwarf Fortress (facets vs beliefs) and the psychology split between personality and goal orientation. Each trait maps to one research construct, so its effects can be sourced.

**Scale (design proposal).** Unlike ratings (rule 2: absolute, physical), personality has no physical unit: psychology measures it against population norms. Store each trait as a **percentile from 1 to 99 within the pro player population** (50 = median pro), generated from a normal distribution. Show it in five bands. This keeps rule 2 for ratings untouched; it is an open question whether the owner wants a different scale.

**Status against the inventory:** personality is "none" today, so every trait is **new**. Two IQ components in the inventory overlap (see the notes for the combiner): IQ "composure" and "poise" overlap Composure, and IQ "shot discipline" and "foul discipline" overlap Discipline.

The trait, motive and derived-value tables are in **T.5**.

### D4. How each trait reaches growth, the court and off-court life

**Rule fit.** Personality never rolls hidden dice on execution (rule 3). It acts through four visible channels (design proposal):

1. **Growth inputs:** how many practice reps he does, how good they are, and where they go (rule 5: a bot's personality chooses where growth goes; a human chooses for himself, and his personality only sets the volume and quality multipliers).
2. **Tendency weights by situation:** shifts in the decision weights the tendencies layer already has (shoot, drive, three, pass, patience), triggered by visible states (score, clock, crowd, rival, his last few plays).
3. **Effort:** sprint speed actually used, whether he contests, whether he boxes out, all visible as body motion.
4. **Off-court choices:** what he does with free time between games, which feeds growth, recovery and chemistry.

| Trait | Growth (rate and direction) | On-court tendencies (situational) | Off-court behaviour |
|---|---|---|---|
| Discipline | Practice volume and quality up; extra upkeep slows athletic decline; rehab faster | Fewer gambles and reaches when tired; keeps to his IQ's shot choice late in games | Extra gym and recovery sessions; on time; avoids late nights |
| Composure | Shorter slumps; learns from losses rather than rumination | After a miss, bad call or run: little change if high; hero shots and retaliation fouls if low | Takes criticism in stride; low end argues with coaches and media |
| Drive | Main volume multiplier on all practice; aims at weaknesses (deliberate practice) | Effort in low-value moments; contests and sprints back late in blowouts | Extra work after losses; watches rivals |
| Harmony | Low Harmony with high Drive: faster early growth, then burnout seasons with lost growth | Low Harmony: effort and focus swing with results | High: family and friends, rest; low: no life outside the game, rumination |
| Team-first | Growth goes where the team lacks something (passing, screening, defence) | Passes to the more open teammate, sets screens, helps | Team dinners, mentors rookies, defuses conflict; low end feuds |
| Spotlight | Growth goes to visible scoring skills; resists losing usage | Shot share up in close late games, on big nights and against rivals; less effort on unseen plays | Media and brand; plays for recognition; rival nights matter |
| Curiosity | Gains faster in new skills; wider spread; faster role change | More move variety; adapts quicker to new teammates and schemes | Film study, new training methods; settles quickly after a trade |

**Reactions to losing and to a rival (design proposal, built on the cited findings).**

| Event | High Drive + high Harmony | High Drive + low Harmony | Low Composure | High Spotlight | High Team-first |
|---|---|---|---|---|---|
| A bad loss | Extra practice next day (mastery response) | Extra practice plus rumination (lower practice quality), burnout risk up | Snaps at teammates; tilt carries into next game | Blames context; wants more shots | Rallies teammates; cohesion holds |
| Facing a rival | Raises effort | Raises effort; more fouls | Retaliation fouls and technicals | Rises for the big stage; takes more shots | No change |

### D5. Example personalities described from the traits

> **CJ decided (16 December 2026, Q6):** the player sees everything: the label for a quick view, and every trait and motive value, with the causes of each change, in advanced stats.

Bands: H = top quarter of pros, L = bottom quarter, M = middle, "-" = any. Motives in brackets. **Design proposal (opinion):** labels are chosen by an **ordered rule list, first match wins**, with "Balanced" as the fallback, so labels never conflict (the problem in FM's tables) and new labels are added by inserting rows (rule 7). The traits, not the label, drive behaviour.

| # | Label | Discipline | Composure | Drive | Harmony | Team-first | Spotlight | Curiosity | What it looks like |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Model Pro | H | H | M+ | H | H | - | - | Steady growth, mentors, plays any role |
| 2 | Gym Rat | H | - | H | H | - | - | - | Highest practice volume, low burnout |
| 3 | Perfectionist | H | L-M | H | L | - | - | - | Fast early growth; burnout and slump seasons; replays losses |
| 4 | Closer | - | H | H | - | - | H | - | Wants the last shot and is steady when he takes it |
| 5 | Showman | M | - | - | - | L-M | H | M+ | Grows scoring; rises on big nights; coasts off the ball |
| 6 | Floor General | M+ | H | - | - | H | - | H | Grows passing and IQ; task leader |
| 7 | Glue Guy | H | - | M+ | - | H | L | - | Screens, box-outs, defence; social leader |
| 8 | Student of the Game | H | - | - | - | - | - | H | Adds new skills mid-career; film study |
| 9 | Hothead | - | L | H | - | L | M+ | - | Fouls, technicals, rival feuds |
| 10 | Natural | L | H | L | H | - | - | - | Early plateau; good under pressure; declines faster from weak upkeep |
| 11 | Specialist | H | - | M | - | - | L | L | Masters one role, resists change |
| 12 | Sparkplug | M | M | H | H | M+ | M+ | - | Motivational leader, energy off the bench |
| 13 | Fragile Talent | M | L | H | L | - | - | - | Burnout and slow rehab |
| 14 | Locker-room Problem | L | L | - | - | L | H | - | Lowers team cohesion ("bad apple") |
| 15 | Hired Gun | - | - | - | - | L-M | - | - | [Money H, Belonging L]: leaves for pay |
| 16 | Loyal Vet | - | H | - | H | H | - | - | [Belonging H]: hometown discount, social leader |

### D6. How personality changes over a career

**Design proposal (opinion), from the stability evidence above:**

- **Maturity drift:** each season, Discipline and Composure drift slightly up between ages 20 and about 35 (Roberts et al. 2006). Keep the drift small, because rank-order stability is about .64 at 30 [secondary].
- **Events:** a mentor, a coach, a championship, a serious injury or a trade can move one trait a few percentile points, with the cause shown to the player (FM mentoring is the game precedent; the psychology evidence is that training raises mental toughness, SMD 0.80).
- **Environment:** a teammate at the low end of Team-first or Composure pulls team cohesion down more than a good teammate pushes it up (bad-apple and weakest-link evidence).
- **Humans:** the human's traits can be set at creation and drift the same way; his choices off court (not a menu of trait points) move them, so humans and bots share one model (rule 5).

---

---

## E. Stats (recording and showing)

*Section E comes from the research file `E-stats.md` in this folder, unchanged except for heading numbers, the key renames in G.4, and its taxonomy tables, notes for the combiner and source list, which moved to the places named. Its sources are in the merged Sources list at the end, marked "cited as E". CJ's decisions of 16 December 2026 (table at the top) replace some of its proposals; a box marked **CJ decided** sits at each place affected.*

Written 16 Dec 2026 for the "complete model of a basketball player" brief, section 4.E and deliverable 3 (the stats catalogue).
Every formula and definition below comes from a page I opened (list at the end). Anything marked **[Design]** is my
proposal for ZBall, not a sourced fact. Real player and team names that appear in sources are left out.

### E.1 Summary of section E

- **A physics game can measure almost everything the NBA measures, and more exactly.** Real leagues estimate possessions
  (the 0.44 × FTA factor), rely on human scorers for assists and blocks, and use cameras at 25 to 60 frames per second.
  ZBall knows every position, contact and ball state on every tick. Of the about 130 catalogue rows here, only a handful
  are not measurable (team-ratio stats in 1v1, opinion grades), and nearly all of the rest need only better *event recording*,
  not new physics.
- **The game records too little today.** Section 3 of the brief lists points, shooting, rebounds, steals, turnovers, fouls,
  decisions and shot records. The missing pieces are not stats but *events*: passes, touches, ball contacts, screens,
  body contacts, possessions, matchups and on-court time. With about 14 event types (section 5) the whole catalogue follows.
- **Record facts, derive credits.** [Design] Store what happened (pass at t, caught at t, 2 dribbles, shot at t, defender hand
  0.4 m from ball) and compute "assist", "block", "contested" at read time. Real definitions differ (FIBA allows an assist after
  dribbles if the shooter "does not need to beat their defender"; NBA potential assists allow one dribble), and the game will
  want to tune them. Storing facts lets a definition change without rewriting history, which is what rule 6 asks for.
- **ZBall already has the hardest advanced stat: expected make chance per shot.** The NBA's xFG% is a machine-learning model
  over tracking features; ZBall's shot model produces the chance directly. Two cautions: record a *reference* chance (the same
  shot by an average-rated shooter) as well as the shooter's own chance, and keep the human meter timing separate, so the
  stats can tell shot *difficulty*, shot *skill* and *execution* apart.
- **Small samples are the main statistical risk.** Three-point percentage needs about 750 attempts to reach a reliability of
  0.7 (Nylon Calculus). A ZBall season will rarely reach that, so shooting should be shown with expected values, attempt counts
  and minimum-sample cut-offs, as FBref and Cleaning the Glass do.
- **Team-share stats change meaning by format.** Real formulas assume five players (the "Tm MP / 5" term). They must use N
  players per side. In 1v1 there are no assists, no teammates and plus-minus equals the score margin; in 2v2 with a fixed pair
  both players have the same plus-minus. The plus-minus family only becomes informative when lineups vary.
- **Presentation that works:** percentile bars against position peers (Baseball Savant, FBref, Cleaning the Glass), shot charts
  with frequency as size and efficiency as colour (Goldsberry style), word-sized trend lines (Tufte's sparklines), side-by-side
  comparison (Football Manager, HoopInSight), and a single game grade, used with care (NBA 2K's teammate grade is criticised
  for punishing more than it rewards).

### E.2 How to read the catalogue

**Measurable column**
- **Now**: computable from what section 3 says is recorded today.
- **Rec**: measurable once the named event or field is recorded (section 5).
- **Rule**: measurable, but the game must first fix a crediting rule (a design choice), usually with a sourced real-world rule to copy.
- **No**: cannot be measured from play, or has no meaning in that format.

**Format notes.** "1v1" and "2v2" flag where a stat is meaningless or degenerate. Everything is meaningful in 5v5.

**Units.** Real sources use feet. Metric equivalents: 3.5 ft = 1.07 m, 4 ft = 1.22 m, 5 ft = 1.52 m, 10 ft = 3.05 m,
13.75 ft = 4.19 m; defender-distance bands 2 / 4 / 6 ft = 0.61 / 1.22 / 1.83 m.

**N.** Number of players per side on court (1, 2, 3 or 5). Wherever a source writes "Tm MP / 5", ZBall must use "Tm MP / N".

**Source codes** are listed in section 10.

### E.3 What is recorded today, and what is missing

| Today (brief section 3) | Status |
|---|---|
| Points, FG/FGA, 3P/3PA, FT/FTA | Recorded. Enough for FG%, 3P%, FT%, eFG%, TS%, PPS |
| Offensive and defensive rebounds | Recorded. Rebound *rates* also need opponent rebounds and on-court time |
| Steals, turnovers, fouls | Recorded. Turnover *type* and live/dead ball are not stated |
| Decisions taken | Recorded. Options not taken, and their values, are not (needed for decision-quality stats, see notes for the combiner) |
| Shot records: zone, contest, meter timing, make chance | Recorded. This is the base for expected-shooting stats |
| Assists, blocks | **Missing**. Need pass and ball-contact events |
| Potential assists, deflections, screens | **Missing**. Need pass, ball-contact and screen events |
| Plus-minus | **Missing**. Needs on-court intervals (and is degenerate in 1v1, see 4.4) |
| Possessions, minutes | Not stated. Needed for every rate stat |

### E.4 Catalogue

The full catalogue (about 130 rows in twelve groups) is the **Stats catalogue** section after the taxonomy tables.

### E.5 New events the game needs to record

[Design] One timestamped event log per game. Each event carries game clock, shot clock, period, score, and possession id.
Store facts; compute credits from them. Per-tick positions are summarised (distance, speed, pressure) rather than stored.

| Event | Key fields | Unlocks |
|---|---|---|
| possession_start / possession_end | team, start type (defensive rebound, steal, dead-ball turnover, made basket, period start, jump), end cause (FGA, FT trip, TOV, end of period), points | Possessions, pace, ratings, per-100 stats, second-chance and off-turnover points, fast break, play types |
| on_court interval (substitution) | player, team, start, end | MP, +/-, on/off, lineups, RAPM stints, usage and rebound rates |
| touch | player, start/end time, start/end (x, y), how gained (pass, rebound, steal, loose ball, inbound), dribbles, ended by (pass, shot, TOV, foul) | Touches, time of possession, elbow/post/paint touches, catch-and-shoot vs pull-up, drives, touch splits |
| pass | passer, intended receiver, type, release and catch time and location, air time, outcome (caught, deflected, intercepted, out) | Passes, potential/secondary assists, assist rule, pass completion, bad-pass TOV |
| shot (extend today's) | add: (x, y), distance, shot type, dribbles and seconds before, linked pass id, nearest defender hand distance and relative height, defenders within 1.07 m and rim protector within 1.52 m, reference chance, own chance, meter error, ball entry angle/depth/offset at rim, result (make, miss, blocked, goaltend), fouled flag, tip flag | Zones, contests, assist, block, xFG and shot-making, rim defence, RB-FG% |
| ball_contact | player, team, body part, ball state (dribble, pass flight, shot flight, loose, held), resulting change of possession | Block, deflection, steal, tip, loose-ball recovery |
| rebound_window | shot id, time ball drops below rim, nearest player track, who secured and when, nearest opponent at secure, deferred-to | Rebound chances, contested and deferred rebounds, positioning, team rebounds |
| body_contact | players, type (screen, box-out, post, collision), duration, who moved | Box outs, screens, foul context, charges |
| screen | screener, ball handler or user, screener's defender and user's defender, location, contact, defender response (over, under, switch, stuck), linked shot | Screen assists, P&R play types, screen-defence stats |
| foul | committed by, drawn by, type (shooting, personal, offensive/charge, blocking, loose ball), FTs awarded, and-one | PF, FD, charges, FT trips, exact TS% |
| turnover | player, type, live or dead, stolen by | TOV by type, steals, points off turnovers |
| matchup sample | per possession (or per second): defender of each attacker and pressure score | Points against, opponent FG%, matchup difficulty, versatility, gravity |
| movement summary | per player per possession: distance, mean and peak speed, sprints | Distance, speed, workload for stamina/growth |
| decision (extend today's) | options considered with their values, choice, time to decide | Decision quality and speed (IQ measures) |

### E.6 Crediting rules ZBall must choose [Design, informed by sources]

| Credit | Real rule to start from | Suggested physics rule |
|---|---|---|
| Assist | Last pass; receiver scores; dribbles allowed if the shooter "does not need to beat their defender"; FT trip with ≥1 make counts (FIBA 6.1). NBA potential assist: shot within one dribble (NBA-G). | Pass → same player's shot or FT trip in the same touch, no defender beaten (receiver's nearest defender did not lose position between catch and shot) and within a time window. Store dribbles and seconds so the window can be tuned. |
| Block | Appreciable contact altering a FGA that misses (FIBA 8.1) | Defender ball contact during shot flight that changes ball velocity by more than a threshold, and the shot misses. Goaltending handled by the rules engine. |
| Steal | Defender action causes a turnover, touching the ball (FIBA 7.1) | Defender ball contact followed by possession change with no intermediate offensive control. |
| Deflection | Hand on the ball on a non-shot attempt (NBA-G) | Any defender ball contact while ball state ≠ shot flight. |
| Contest | Hustle: closes out and raises a hand; tracking: within 3.5 ft (NBA-G) | Record both: distance at release, and hand-up-and-closing flag. |
| Box out | Contact that prevents the opponent securing the rebound (NBA-G) | Body contact during the rebound window where the opponent was the nearer player to the landing point before contact and does not secure the ball. |
| Screen assist | Screen that directly leads to a made FG (NBA-G) | Screen with contact on the user's defender, then the user (or receiver of his next pass) scores within the same touch. |
| Fast break | No FIBA definition (FIBA 2.4) | Shot within a set time after possession gain with fewer than N defenders set behind the ball. |
| Clutch, garbage time | Fixed minutes and margins (NBA-CLUTCH, CTG-GT) | Scale by game length and points per minute; the shape stays the same. |

A useful side effect: real assist and block counts carry scorekeeper bias. One study found home scorekeepers' assist effects
ranging over 5.76 assists per game between arenas, against a team average of 22.05 (VB-BIAS). ZBall's counts will be
cleaner than the real data it is compared with.

### E.7 Samples, stability and format

- **Stability.** 3P% needs about 750 attempts for a split-half reliability of 0.7 (NC-3P, KR-21 method). A study of an Italian
  league (different method) put 3P% within 5% of its final value after about 300 attempts, and team efficiency after about 360
  possessions (BAL). FT% is guessed at about 100 attempts (an estimate on the page, not a result).
- **What this means for ZBall [Design].** A single season of 1v1 will rarely reach these samples. Show expected stats beside
  actual ones (4.11), show attempt counts next to every percentage, and set a minimum before a percentile appears (FBref uses
  450 minutes to show a report and 1,350 at the position to be in the comparison pool; CTG drops players under 100 minutes).
- **Format.** In 1v1: no assists, screens, team rebounds, on/off or lineups; usage is 100%; +/- equals the margin. In 2v2 with
  a fixed pair: on/off and RAPM have no information. From 3v3 with rotations, all of section 4 applies. Per-100-possession
  stats compare best across formats and game lengths.

### E.8 How good sites and games present stats

| Example | What it does | What ZBall could borrow [Design] | Source |
|---|---|---|---|
| Baseball Savant player page | Works like "the back of a Statcast baseball card": a snapshot of key metrics with percentile slider bars against the league, red for strong and blue for weak | A player card with percentile bars per skill family, colour by percentile | SAV |
| FBref scouting reports | Percentiles against players at the same position over the last 365 days; minimums of 450 minutes for a report and 1,350 to join the comparison pool; up to 10 "similar players" by smallest percentile differences; lower-is-better stats reversed | Position-peer percentiles, minimum samples, "plays like" list (in invented names) | FBREF |
| Opta pizza charts | Slice length = percentile (1–100) against a benchmark; usually nine slices in three themes; only seasons over 1,350 minutes in the benchmark; simple stats preferred for readability | A nine-slice profile with three themes (scoring, creating, defending) | OPTA |
| StatsBomb radars | Each spoke a stat per 90; spoke ends at the top and bottom 5% for that position; warns that output depends on role, system and age | Fixed per-position axis ranges so one star does not flatten everyone; a short "what this does not show" note | SB-RADAR |
| Goldsberry-style shot charts | Bin size shows how often shots come from a spot, colour shows efficiency (points per shot) | Hex shot chart; option to colour against the reference chance (difficulty-adjusted) | FD-GOLD |
| HoopInSight | Compares two scenarios (two players, two seasons, with/without a teammate); found separate "increase" and "decrease" views clearer than combined glyphs; plain dots overplot with many shots | "Before vs after" comparison of a player's own seasons, with gains and losses split | HOOP |
| Cleaning the Glass | Percentiles by position, colour coding, garbage time and heaves removed, on/off shown as a difference with its own percentile | Clean filters on by default; explain each filter in one line | CTG-SHOT, CTG-ONOFF, CTG-GT |
| Tufte sparklines | "A small intense, simple, word-sized graphic"; a season of results fits at about 20:1 width to height | A sparkline next to each headline stat for the last 20 games | TUFTE |
| Football Manager comparison | Radar of attribute groups, every attribute as side-by-side bars, per-90 stats "for a fair comparison even if one player plays fewer minutes" | Side-by-side comparison of ratings and stats, normalised per 100 possessions | FM-CMP |
| NBA 2K teammate grade | A live grade for the user's play; criticised because one mistake triggers several penalties, good play earns less than mistakes cost, and it ignores matchup context | If ZBall shows a game grade, make it symmetric, context-aware (use expected values) and explain each change | 2K-GRADE |
| BBall Index | Tracking metrics shown as z-scores, percentiles and letter grades | Letter grade plus percentile for casual and expert readers | BBI |
| Sofascore | One-decimal match rating on a 10-point scale, with streaks and averages over games | A per-game rating with a running trend | SOFA |
| Basketball GM | Player pages and stats pages show offensive and defensive ratings and win shares | A management-sim precedent for advanced stats in a game UI | ZENGM |

[Design] Suggested screens: a player card (headline stats with sparklines and percentile bars), a shot chart, a season log,
a career page with trend lines per skill family, a comparison view, and a game recap with a grade and "biggest plays" by
EPV or win-probability change.

### E.9 Notes for the combiner

Moved to appendix N.E.

### E.10 Gaps

- NBA bucket edges for touch time, dribbles and shot clock, and drive distance thresholds: the NBA stats pages load by script and the glossary gives no numbers.
- BPM and VORP method: the Basketball-Reference BPM page body could not be read.
- Who records NBA hustle stats and how (human observers or automated): none of the pages opened said.
- FIBA 3x3 statisticians manual (key assist, highlights, drive definitions): the PDF could not be fetched; only the P-VAL article was read.
- PIE full formula: only a summary was read.
- NBA 2K's own stats screens: no official page describing them was found; only the teammate grade critique.
- Real-world *distributions* of each stat by archetype are not included here; part B covers tendency distributions, and earlier ZBall briefs hold shooting and possession benchmarks.

### E.11 Sources

Merged into the Sources list at the end.

---

## F. Growth and ageing

*CJ's decisions of 16 December 2026 (table at the top) replace some of this section's proposals; a box marked **CJ decided** sits at each place affected.*

### F.0 Summary of section F

*Section F comes from the same research file as D (`DF-personality-growth.md`) and uses the same labels.*

**Growth and ageing (F)**

8. Skills age on different clocks. **Athletic box stats peak earliest** (offensive rebounding and blocks fall from the moment players enter the league; getting to the free-throw line peaks at 23 [computed]). **Finishing and overall value peak in the mid-20s** (two-point % at 25, overall value 26 to 29 depending on source). **Touch and knowledge skills peak latest and stay flat longest** (free-throw % peaks at 27 and loses only about 1 point by 33; assist rate peaks at 28; three-point % is a plateau from 22 to 28 [computed]; three-point attempt rate keeps rising every year).
9. Physical capacities in trained adults decline slowly and steadily from the late 20s: sprint about 0.6 to 1.4% a year, jumps about 0.7 to 1.1% a year, VO2max about 10% a decade after 25 to 30 (sedentary adults), trained strength only about 0.2 to 0.35% a year. Power falls faster than strength.
10. Individual variation is large: the age of a player's best season has a standard deviation of about 2.8 years [computed], and Vaci et al. (2019) found individual turning points from 24 to 33. A per-player ageing speed is justified.
11. Practice matters, but less at the top: deliberate practice explains 18% of sport performance differences overall, 19% among sub-elite athletes and about 1% among elite athletes (Macnamara et al. 2016). Returns diminish (power law of practice). Practice is specific: set shots at the free-throw line beat the accuracy predicted from nearby distances by 6.5 to 9.8 points, jump shots did not (Keetch et al. 2005).
12. Unused skills decay, but slowly, unevenly and recoverably: about 1 SD over long gaps on average, physical less than cognitive (-0.75 vs -1.15), speed far less than accuracy (-0.32 vs -1.00) (Arthur et al. 1998). Endurance detrains in weeks; strength over months.
13. Playing time is a small, confounded factor in pro development (about +0.3 of a box plus-minus point per 1,000 minutes [community]); heavy load raises injury odds (2.9% per 96 accumulated minutes, -16% per extra rest day; Lewis 2018).
14. Game growth systems fail in recognisable ways: paid progression and grind (NBA 2K MyCareer), league-wide rating inflation (2K MyLeague, Madden), unrealistic transformations (early Basketball GM), regression after good seasons (Madden, NHL), and opaque hidden ceilings read as "potential drops" (Football Manager, EA FC). The fixes that worked: growth only from play, per-rating growth rates, potential shown as a forecast rather than a hidden cap, league-level counterweights, and visible causes.

### F1. Development and ageing curves per skill family

The best basketball per-stat evidence is box-score rates, which mix skill with role. Brahme & Franks (2026), a 17-metric Bayesian model of about 2,300 players, gives the ordering ("blocks and offensive rebounds peak earliest; the shooting metrics FG3%, FT%, and FG3A sit at the late end"; "the vast majority of metrics peak between the ages of 20 and 25") but its peak ages are only in figures. The per-age numbers below are therefore mostly [computed]. Physical families use sports-science ageing studies of trained adults.

| ZBall family (inventory rating) | Real proxy | Fastest growth | Peak | Decline after peak | Source |
|---|---|---|---|---|---|
| Three-pointers | 3P% of volume shooters | About +0.4 points a year at 21 to 23 | Plateau 22 to 28 | About -0.2 to -0.3 points a year at 29 to 32; -0.6 to -1.1 a year at 33 to 35 | [computed]; Brahme & Franks 2026 (late peak) |
| Three-point volume (tendency, not rating) | 3-point attempt rate | Rises every year | No peak found; still rising in early 30s | n/a | Brahme & Franks 2026; [computed] |
| Free throws | FT% | +1.5 points a year at 20 to 21; about +0.9 at 22 to 25 | 27 (about +5.5 points from 20) | Only about -1 point in total from 27 to 33 | [computed]; Brahme & Franks 2026 |
| Mid-range | No direct series found | - | Between finishing and three-point (interpretation) | - | Gap |
| Close shots, layups, dunking | 2P%; free-throw rate; dunks per minute | 2P% +0.8 to +1.2 a year at 20 to 23 | 2P% 25; true shooting 26; free-throw rate 23 | 2P%: -0.4 to -0.5 a year at 30 to 33; dunks per minute fall from league entry (qualitative) | [computed]; Pelton 2018; Lailvaux 2014 [secondary: inside scoring declines 3 to 4 years before three-point scoring] |
| Passing | Assist rate | +1.3 to +1.5 points a year at 20 to 22 | 28 (about +5 points from 20); point guards' best per-minute season at 29 vs 26 for all positions | About -0.3 to -0.5 a year at 29 to 34 | [computed]; Pelton 2018; Shen 2025 thesis |
| Ball handling and security | Turnover rate | Improves slightly at 20 to 21 | Lowest at about 21 to 25 | Worsens about +0.2 to +0.45 points a year from 26 | [computed] (no published rate found) |
| Offensive rebounding | Offensive rebound rate | None in the league | At or before league entry | About -0.2 points a year, roughly 3 to 4% of the level | [computed]; Brahme & Franks 2026 |
| Defensive rebounding | Defensive rebound rate | +1.0 at 20 | Plateau 22 to 31 | -0.25 to -0.45 a year at 32 to 36 | [computed] |
| Block | Block rate | None in the league | Before league entry | About 2% of the level a year | [computed]; Brahme & Franks 2026; Pelton 2018 |
| Steal (hands) | Steal rate | Flat 20 to 25 | 20 to 25 | About 2 to 3% of the level a year from 26 | [computed] |
| Perimeter defence (overall defence) | On/off plus box defensive metric | +0.2 to +0.4 a year at 20 to 23 | 24 | Small: about -0.1 a year at 28 to 31, -0.2 later. Another box metric peaks later (disagreement) | [computed]; Brahme & Franks 2026 |
| Speed | Sprint times | Fastest at peak height velocity (about 13.8 years in boys) | Elite 100 m and 200 m median age 25 | Men 100 m 0.58% a year, 200 m 0.68%, 400 m 1.07% (ages 30 to 69, cross-sectional); longitudinal 0.66 to 1.36% | Philippaerts 2006; CEPAR; Ganse 2018 (checked on the page); Ganse 2020 |
| Quickness | No adult change-of-direction ageing study found | Fastest at peak height velocity | - | Choice reaction time slows throughout adulthood; simple reaction time little until about 50 | Philippaerts 2006; Der & Deary 2006 |
| Vertical | Jump height | Surges at peak height velocity | Early adulthood | General adults about 0.7% a year before 60; masters high jump 0.88%, long jump 1.14% a year (men) | Retzepis 2025; Meulemans 2025; Ganse 2020 |
| Strength | Maximal strength | Peaks about 0.5 to 1.2 years after peak height velocity | Trained strength can keep rising for 10+ years | Trained powerlifters about 0.2 to 0.35% a year; general adults 0.7 to 1.0% a year at 40 to 60 [secondary]; power falls faster (1.1 to 1.4% a year) [secondary] | Wilf & Dunsky 2025; Meulemans 2025 |
| Stamina | VO2max, endurance performance | Fastest at peak height velocity | Endurance performance held to about 35 | VO2max about 10% a decade after 25 to 30 (sedentary adults) | Tanaka & Seals 2008 (checked on the page) |
| Body: weight | Lean and fat mass | Lean mass +1.5 kg from first to second college year | Pro lean and bone mass higher at 26+ than younger | General men gain about 0.3 kg a year | Fields 2018; Baker 2023 (abstract); Zheng 2017 |
| IQ, speed parts (read lag, decision speed) | Processing speed | - | Late teens | About 0.02 to 0.03 SD a year before 60 | Hartshorne & Germine 2015; Salthouse 2009 |
| IQ, knowledge parts (reads, scouting, vision) | Working memory, knowledge, expertise | - | Working memory about 30; knowledge 50+; chess experts about 38 | Slow | Hartshorne & Germine 2015; Vaci, Gula & Bilalić 2015 (disputed in a reanalysis) |
| Overall value | All-in-one metrics | +1.2 to +1.7 Win Shares per 3,000 minutes a year at 21 to 23 | 26 to 29 by source (Vaci 28 to 29; Paine about 27; Wakim & Jin 26.3) | About -0.2 to -0.45 a year at 28 to 33; about -1 a year from 34 | Vaci 2019 (checked on the page); Paine 2009; Wakim & Jin 2014 |
| Durability | Injury rate; games played | - | Games played best 20 to 26 | Injury rate shows no clear age link in two studies; injury odds +3% per year of experience; share of games played falls from 0.83 to about 0.76 by 33 to 36 [computed] | Drakos 2010; Tummala 2022; Lewis 2018 |
| Career length | Seasons played | - | Minutes per game peak 26 [computed] | Chance of no next season: 4 to 7% a year before 30, 9.6% at 30, 23% at 35, 33% at 38; median completed career 3 seasons (all players) [computed], 9 years (drafted college players) | [computed]; Foutzopoulos 2024 |

**Individual variation.** The age of a player's best season (players with 8+ seasons of 1,000+ minutes, n = 555) has mean 26.7, standard deviation 2.8 and 10th to 90th percentile 23 to 30 [computed]. Year-to-year noise exceeds the mean age effect at every age: for free-throw % the year-to-year standard deviation is about 6 points against a mean change under 1 point [computed], partly from sampling noise. Players who improve faster early decline more slowly, and position did not change ageing slopes (Vaci et al. 2019). Good shooters age better: point guards with above-average shooting lost about 4% of per-minute productivity from 29 to 32 against about 10% for point guards overall (Pelton 2018).

**What the curves mean for a game model (interpretation).**

- Three ageing clocks: **athletic** skills (offensive rebounding, blocking, rim pressure, speed, vertical) peak earliest and decline from the early or mid 20s; **finishing and overall** peak about 24 to 27; **touch and knowledge** (free throws, three-point accuracy, passing, defensive rebounding, IQ knowledge parts) peak 26 to 30 and plateau.
- Box-stat curves mix skill and role (a veteran's offensive rebound rate falls partly because his job changes), so ratings should age more gently than the box stats suggest.
- Growth at 19 to 23 is 3 to 5 times the size of the yearly decline at 30 to 33; decline roughly doubles from the 28 to 30 band to the 33 to 35 band.
- IQ splits cleanly into a speed part that peaks young and a knowledge part that keeps rising. The late peaks for assists and point guards fit knowledge making up for lost speed.

### F2. How usage, practice and playing time change skills

> **CJ decided (16 December 2026, Q11):** the aptitude ceiling below is the potential of each player, randomised per player and per rating. It is shown through hints such as "has potential" and, in the draft, through scouting (G.9).

| Finding | Numbers | Study | Source |
|---|---|---|---|
| Deliberate practice explains a fifth of sport performance, almost nothing among elites | r = .43 (18%); sub-elite 19%; elite 1% (r = .11, n.s.); 34 studies, N = 2,765; earlier starters were not better | Meta-analysis | Macnamara, Moreau & Hambrick 2016 |
| Across domains | Games 26%, music 21%, sports 18%, education 4%, professions under 1% | Meta-analysis | Macnamara, Hambrick & Oswald 2014 |
| The famous violinist result did not replicate between best and good | Best 8,224 h vs good 9,844 h by 18 (n.s.); N = 39 | Preregistered replication | Macnamara & Maitra 2019 |
| Specialising early helps juniors, not world-class seniors | Main-sport practice: juniors d = 0.46; world-class vs national-class seniors d = -0.27; other-sport practice d = 0.52 for world-class seniors; 6,096 athletes | Meta-analysis | Güllich, Macnamara & Hambrick 2021 (read via a PDF copy; PubMed showed a robot check) |
| Returns diminish with practice | Performance time is a power (or, per learner, exponential) function of trials | Theory and review | Newell & Rosenbloom 1981, via encyclopedia summary |
| Practice is specific | Free-throw-line set shots 6.5 to 9.8 points above the accuracy predicted from nearby distances; jump shots showed no such bump | Experiments, small samples | Keetch et al. 2005 |
| Shooting practice volume works | 10 weeks, 150 free throws a session: +14.6 makes per 150 (standard rim), +22.7 (smaller rim); N = 18 | Controlled training study | J Sports Sci 2013 (PubMed 23113531) |
| Varied practice helps retention, less in the field | Effect .38 overall; lab .57 vs field .19; adults .50 vs children .09 | Meta-analysis, 63 studies | Brady 2004 |
| Unused skills decay unevenly | About 1 SD over long gaps; physical -0.75 vs cognitive -1.15; speed -0.32 vs accuracy -1.00; 53 articles, N = 8,719 | Meta-analysis | Arthur et al. 1998 (fetched table was garbled; per-interval values need checking) |
| Physical detraining | VO2max -4 to -14% in under 4 weeks off; strength barely changes in 2 weeks; -7 to -12% over 8 to 12 weeks; adaptations kept with volume cut 60 to 90% if intensity holds | Narrative review | Mujika & Padilla 2000 |
| Draft position inflates minutes (sunk cost) | About 23 minutes per draft slot in year 2; replication about half that | Observational | Staw & Hoang 1995; Camerer & Weber 1998 |
| Minutes and development | About +0.3 box plus-minus per 1,000 minutes for players 24 and under; confounded | Observational [community] | Harvard Sports Analysis 2015 |
| Rookies who lost a season to injury mostly met projections | 7 of 8; mean just under +1 above projection (n.s.) | Natural experiment [community] | Nylon Calculus 2018 |
| Usage vs efficiency | Skill curves exist in theory, but no measured slope found; circulating per-usage penalties are assumed values | Book chapter; blog | Skinner & Goldman 2015; Basketball-Reference blog |
| Adding a skill mid-career | Whole cohorts of big men took up the three over a few seasons when roles changed; no study of accuracy after a player raises attempts | Descriptive | FanSided 2019; Kenyon College summary |
| Load and injury | +2.87% injury odds per 96 accumulated minutes; -15.96% per extra rest day; 73,209 player-games | Multilevel regression | Lewis 2018 |
| Condensed schedule | Injury rate ratio 1.42; 1.67 for 30+ minutes a game | Descriptive | Morikawa et al. 2022 |
| League's own study | No lower injury rate when players rested | League-commissioned, news summary | NBA.com |
| Mental skills are trainable | Mental toughness training SMD 0.80 | Meta-analysis | Stamatis et al. 2020 |

**What this means for the career example in the brief (interpretation).** The brief's rookie passer on a team without a facilitator gets better at passing, and the scoring rookie's "passing tendencies decay until he is a liability". The evidence supports this best if the layers move at different speeds:

- **Tendencies move fastest.** They are preferences; a role change shifts them within a season, as whole cohorts changed their shot mix when roles changed.
- **IQ for the unused domain moves next.** Cognitive skills decay faster than physical ones (-1.15 vs -0.75).
- **Ratings move slowest.** Execution skills decay slowly and come back quickly; speed skills decay far less than accuracy skills.

So the scorer becomes a liability as a passer mainly because he *chooses* not to pass and *reads* passes later, not because his hands forget how to pass.

**Growth model sketch (design proposal, opinion).** For each rating, per season or per block of games:

- **Age term:** the family's curve from F1, shifted by a per-player peak-age offset (standard deviation about 2.8 years) and scaled by a per-player ageing speed.
- **Practice and play term:** reps in that skill (game reps weighted above practice reps), times a learning rate, with returns falling as the rating nears his body cap and his aptitude ceiling. Personality multiplies volume (Drive, Discipline) and quality (Composure, Harmony). Free throws get their own skill with little transfer; shot zones share some credit.
- **Disuse term:** slow, capped decay of unused skills, faster for accuracy and IQ-knowledge than for physical and speed skills, with fast relearning.
- **Load term:** heavy minutes and short rest raise injury hazard; injury layoffs detrain stamina fast and strength slowly.
- **Small, explained variance:** "breakouts" and "slumps" exist but always show their cause (a summer of work, an injury, a role change).
- Keep minutes a modest multiplier, not the main engine, so a benched young player still develops through practice.
- Make the narrow-usage trade-off real: concentrating all reps in one skill grows it fastest now, with a small long-run ceiling cost (Güllich 2021).

### F3. How game growth systems fail, and how to avoid it

> **CJ decided (16 December 2026, Q11):** potential is not shown as numbers, which this section lists as a risk ("hidden ceilings"). G.9 sets out how hints and scouting keep it visible.

| Failure mode | Where seen | Evidence | Fix used or proposed |
|---|---|---|---|
| Paid progression | NBA 2K MyCareer, 2K18 to 2K24 | Upgrades bought with VC, the paid currency; "pay-to-win, basically" (Kotaku 2018); about 460k VC to max in 2K23, up from about 250k (RealSport101, Reddit estimate); premium-edition VC buys about 75 OVR in 2K24 vs 84 before (GameSpot) | 2K: more VC per game; performance-only progress above 95 OVR (2K20). ZBall: growth only from play and practice, never from a currency |
| Grind | NBA 2K badges and VC; general | Late points take "days or even weeks" (Kotaku); about 154 hours to max (RealSport101); grind defined as repeated tasks with no other path to progress (Bycer 2017) | Category-wide badge meters and respecs (2K20); several linked progression paths (Bycer) |
| League rating inflation, runaway stars | 2K MyLeague and MyNBA; Madden and College Football | 80 to 89 OVR players grew from 60 to 233 over about 10 seasons; 17 teams far over the cap (Operation Sports, 2K19); every team has a 90 within 5 to 6 seasons (2K20); CPU training inflated open shooting (2K17 forum tests [community]) | Sliders; Madden caps dev-trait counts league-wide. ZBall: league-level checks on the rating distribution against real-world spreads; per-rating body caps |
| Unrealistic transformations | Basketball GM before 2014 and 2018; FIFA 20 | Scrub to MVP; post players turning into shooters; non-shooters becoming elite (ZenGM blog); big one-year physical gains (Operation Sports) | Gradual age-based growth; different growth rates per rating; physical ratings mostly fixed; IQ as a main growth channel (Basketball GM 2014, 2018) |
| Regression after a good season | Madden 25 and 26; NHL 21 | Under-26 players losing ratings after starting all season (EA forums); a Madden 26 fix reported by a third-party blog | Tie regression to age, load and disuse, never to a good season |
| Opaque hidden ceiling ("potential drops") | Football Manager; EA FC dynamic potential | FM star ratings are relative to your squad and staff, so they move without the player changing [community]; EA FC 25 users say prospects need about 95% of matches, with the threshold never shown [community] | Basketball GM shows potential as a forecast (75th percentile of simulated careers) that does not drive growth; EA's FC 25 role-based plans show growth stage. ZBall: no hidden cap; show the forecast and its inputs |
| Random swings that feel unfair | OOTP high talent-change randomness; general | "Whenever something random happens to the player, paranoia sets in" (Sid Meier, GDC 2010); OOTP users run randomness from 110 to 200 and see large swings [community] | A setting for randomness (OOTP); show the cause of every swing |
| Scaling without meaning | General | Bigger numbers for the same actions lose interest; "hard upgrades" change how one plays (Bycer 2017) | Make each rating's growth visibly change the body (rule 3) |
| Negative feedback loop | General | Losing makes the game harder until the player cannot recover (Bycer 2017) | Bounded decay, fast relearning, practice as a route back |
| Determinism setting that does nothing past a point | Basketball GM | Values above about 30% gave near-identical results; rescaled (ZenGM blog tag page) | Test settings across their whole range |

**Principles for ZBall (design proposal, opinion).**

1. Growth comes only from what the player does (games, practice, rest), never from a purchasable currency.
2. Every change shows its cause: "+2 three-point: 4,100 practice reps and 310 game attempts" and "-1 speed: age 31".
3. Potential, if shown, is a forecast with a range, not a hidden cap that can "drop".
4. Use per-family growth rates and ageing clocks from F1, so a non-shooter never becomes elite in one season.
5. Check the league's rating distribution each season against real spreads, so inflation cannot build up over a long career.
6. Keep randomness small and explained, with an owner-facing setting.
7. Decline comes from age, load and disuse only; a good season never costs ratings.

---

---

## G. How the layers connect

*Written by the combiner from the five parts' notes for the combiner. Everything in this section is a **[Design]** proposal unless it cites a finding from sections A to F. It adds no new real-world numbers. It was updated on 16 December 2026 with CJ's decisions (table at the top of the report); those are marked **[CJ]**.*

### G.1 What each layer answers

Each field in the package answers exactly one of these questions. If a candidate field answers two, it is split (rule 1).

| Layer | The question it answers | Stored as | Scale | Who sets it | Grows from |
|---|---|---|---|---|---|
| **Body** (not a layer of skill) | How big is he, and how long are his arms and hands? | Measurements | Real units (cm, kg) | Creation; slow change in mass and body fat | Age, training load |
| **Ratings** (execution) | If he chooses this action and is rested and unhurried, how well can his body do it? | One value per rating | 0 to 99, same meaning at every height; the meaning of 99 is set per rating, and a typical pro sits about 75 **[CJ, Q1 and Q2]** | Creation (potential randomised per rating, G.9), then growth | Reps in games and practice, age, disuse, load (F2) |
| **Tendencies** (preference) | At this decision point, how often does he pick this option when he is free to choose? | A rate at a named decision point, plus the observed rate and its sample | 0 to 1 (shown as %) | Per player, measured from that player alone; no role presets **[CJ, Q4]**. A new player's starting values are still to define (G.4 #17 proposes personality) | Drifts toward what he is made to do (B.5) |
| **IQ** (judgement) | Does his choice fit the situation, and how quickly and accurately does he read it? | One value per field | 0 to 99, anchored to measured expert and novice behaviour (C6); provisional, scale deferred by CJ **[CJ, Q5]** | Creation, then growth | The decisions he actually faces (C notes, F1) |
| **Personality** (who he is) | How does he grow, how does his behaviour drift under pressure, fatigue and attention, and what does he do off court? | 7 traits and 3 career motives | Percentile 1 to 99 among pros (D3); provisional, deferred by CJ **[CJ, Q5]**. Shown in full: a label for a quick view and every value in advanced stats **[CJ, Q6]** | Creation; small drift and events | Age (maturity drift) and shown events (D6) |
| **State** (not stored in the package) | How tired, how hot, how pressured is he right now? | Per game, per tick | Engine units | The game | Resets each game; stamina and recovery ratings set its speed |
| **Context functions** (not stored per player) | How does the game situation shift everyone's choices the same way? | Shared functions of clock, score, format, league | n/a | The game, tuned once (B.4.2) | Not per player |
| **Stats** (measurement) | What did he actually do? | Event log plus derived stats with versioned definitions (E.5, E notes 5) | Counts and rates | Recorded from play | n/a: stats are the evidence every growth rule reads |

**One-line tests** for placing a new field:

- *Could a player with perfect judgement and no preference still do it badly?* Then the doing is a rating.
- *Can it be written as "of these chances, how often did he choose X"?* Then it is a tendency.
- *Does it need the true value of the options to score it ("was that the best choice")?* Then it is IQ.
- *Does it describe how his behaviour changes with pressure, attention, fatigue or time, or what he wants, or how fast he grows?* Then it is personality.
- *Does it change for everyone the same way with the clock or score?* Then it is a context function, not a player field.

### G.2 The decision and execution pipeline

Parts B and C each proposed a pipeline (B notes 1; C5). They agree; this is the merged version. Every step is visible on screen (rule 3): where he looks, how late he steps, which option he takes, then the physics.

```
 game state (positions, ball, clock, score)        player state (energy, heat, pressure)
            |                                                  |
            v                                                  v
 1. SCAN        IQ: scan_breadth decides who is in view; head turns are visible
 2. PERCEIVE    rating: reaction (motor delay) | IQ: read lags, tracking_capacity, pattern_recognition
                -> what he sees is late and noisy, never wrong about physics
 3. ANTICIPATE  IQ: anticipation, fake_resistance, flight_read, block/contest/drive reads
 4. OPTIONS     the decision node (catch, drive, post, screen, miss, defence...) lists the options
                that exist in this format (B.4.3: renormalise over what exists in 1v1, 2v2, 5v5)
 5. WEIGHT      tendencies (base preference)
                x context functions (clock, score, end of period, teammates on court)
                x personality shifts triggered by visible states (Spotlight on a big night,
                  low Composure after a bad call) and the player's own context sensitivities
 6. JUDGE       IQ estimates each option's value from what he perceived (self_knowledge biases his own
                shot estimate), drops options worse than the best by more than his tolerance band,
                and pressure or mental fatigue (state x Composure) widens the band and adds read lag
 7. CHOOSE      a weighted choice among the options left in the band
 8. COMMIT      IQ: decision_speed sets the delay
 9. EXECUTE     ratings + body + physics + current energy decide the outcome
                (release noise, speed, force, reach); IQ, tendencies and personality never touch it.
                A badge acts at the step its card names, as a shown change to a named parameter (G.8)
10. RECORD      event log (E.5): options and values, choice, time to decide, the action and its outcome
11. MEASURE     stats from the log: observed tendency rates, decision quality, skill vs expected
12. GROW        between games and seasons, in the order in G.5
```

**How steps 5 to 7 settle the B and C wording [Design].** Part C says "IQ chooses; tendencies break near-ties". Part B says "tendencies weight, then IQ removes or down-weights poor options". Merged: IQ sets a **tolerance band** around the best option it perceives. A high-IQ player's band is narrow and his value estimates are accurate, so his tendencies only choose among options that are nearly as good. A low-IQ player's band is wide and his estimates are noisy, so his tendencies show through even when they are poor choices. A gunner with high IQ still passes out of a clearly bad shot; a gunner with low IQ takes it. This keeps every layer's job separate and makes IQ measurable as "value chosen minus best value available" (C5, E notes 3).

### G.3 Who affects whom

Rows act on columns. An empty cell means no direct link, by design.

| | Body | Ratings | Tendencies | IQ | Personality | Stats |
|---|---|---|---|---|---|---|
| **Body** | | Caps each rating by height band (A.3.0, Brief 4); geometry (reach, release height, mass in collisions) | | Never (reaction time has no link to height, C6) | | Size shows in rebounds, blocks, dunks |
| **Ratings** | | Shooting family shares a touch factor, so growth spills over within it (A.4.1) | Only the matchup modifier: a visible rating gap shifts isolation and post-up rates (B notes 4) | Never | | Execution outcomes: makes, turnovers, blocks |
| **Tendencies** | | Never caps a rating | | IQ filters tendencies (G.2) but tendencies never change IQ | | Observed rates are stats; tendency *is* a frequency |
| **IQ** | | Never touches execution (rule 3, C5) | Filters options (G.2) | | | Decision quality, read lag, missed open teammates |
| **Personality** | | Effort used (sprint speed actually run, contests, box-outs) is state set by Drive; never the rating itself | Seeds starting tendencies; shifts weights in visible states (D4 channel 2) | Pressure and attention modify IQ in the moment (C1.4; D/F notes 1) | Derived values (coachability, leadership, burnout risk) | Situational splits (late close games, rival nights, after a miss) make it visible |
| **Stats** | | Growth reads reps and expected-vs-actual (E notes 1) | Growth reads observed rates (B.5) | Growth reads decision exposure and quality | Events (injury, trade, title) can move a trait a little (D6) | |
| **Context functions** | | | Shift weights for everyone (B.4.2) | Recognising the situation is IQ (`clock_awareness`, `situation_awareness`) | | Situational filters (E.4.12) |

### G.4 Overlaps between the parts, and where each field ends up

The parts were written separately, so a few fields were claimed by two layers or had two names. These are the decisions. Each field now lives in exactly one layer.

| # | Overlap | Raised by | Decision [Design] |
|---|---|---|---|
| 1 | **Poise, composure** (IQ today) vs the **Composure** trait | C3, D/F notes 1 | IQ `poise` and `composure` are retired. Pressure response is the personality trait `composure`, which acts on IQ in the moment (wider tolerance band, more read lag, narrower scan) when pressure is high. Saves migrate by seeding the trait from the old IQ value. The key `composure` now exists only under personality. |
| 2 | **Shot discipline** (IQ) vs **Discipline** trait vs "wanting to shoot" | C3, D/F notes 1, B.3.3 | Knowing which shots are good: IQ `shot_selection` (absorbs shot discipline). Wanting to shoot: tendencies (`shoot_on_catch`, `pull_up_rate`, `contested_shot_willingness`). Sticking to the good choice when tired or late: personality `discipline`, acting as a modifier. |
| 3 | **Foul discipline** (IQ) vs **Discipline** trait vs **foul willingness** (tendency) | C4.6, D3, B.3.4 G | IQ `foul_discipline` = whether the fouls he commits are worth their cost. Tendency `foul_willingness` = how often he fouls rather than gives up the shot when beaten. Trait `discipline` = more reach-ins when tired (Schild, D1). |
| 4 | **Steal** (rating today) | A.4.2, C4.2 | Rating `hands_defence` (hand speed and precision). IQ `anticipation` (reading the lane). Tendency `steal_gamble_rate` (how often he lunges). |
| 5 | **Block** (rating today) | A.4.2, C4.2 | Ratings `shot_blocking` and `rim_contest`. IQ `block_read` (release timing) and `fake_resistance` (biting on pump fakes). Tendency `block_attempt_rate`. |
| 6 | **Perimeter defence** (rating today) | A.4.2 | Rating `on_ball_defence` (stance and footwork only). IQ `scouting`, `closeout_discipline`, `defensive_read_lag`. Tendency `contest_rate`. |
| 7 | **Rebounding** (rating today) | A.4.2, B.3.4, C4.5 | Ratings `box_out` and `rebound_securing`. IQ `flight_read`, `rebound_position`, `crash_or_get_back` (crashing when it is worth it). Tendencies `offensive_crash` and `defensive_crash_or_leak` (how often). |
| 8 | **Screen navigation** named twice: a rating in A and an IQ field in C | A.3.5, C3 | Rating keeps `screen_navigation` (getting over or around the screen physically). The IQ field (choosing over, under, switch, trap) is renamed **`screen_coverage_read`**, to sit beside `screen_read_offence`. |
| 9 | **Off-ball movement** (IQ today, also claimed as a candidate rating) | A.3.4, C3 | Not a rating. IQ splits into `off_ball_offence` and `off_ball_defence`. How often he cuts or relocates: tendencies `cut_rate`, `relocate_rate`. |
| 10 | **Pace** (IQ today) vs **transition push** (tendency) | C3, B.3.4 A | Tendency `transition_push` (C calls it "tempo preference"; same field). IQ `transition_read` (knowing when a push has an advantage). IQ `pace` is retired. |
| 11 | **Patience** (tendency weight) vs `decision_speed` (IQ) | B.3.3, C4.3 | Tendency `hold_time` (seconds and dribbles per touch he prefers). IQ `decision_speed` (how fast he commits once the moment comes) and `clock_awareness` (when to stop waiting). No personality "impulsivity" field. |
| 12 | **Long-two penalty, late-clock bonus, smother respect, attack weight, drive commitment** (tuning constants) | B.3.3 | Long-two penalty: tendency `zone_mid` plus IQ `shot_selection`. Late-clock bonus: a context function, plus tendency `late_clock_creator_share` and IQ `clock_awareness`. Smother respect: IQ `contest_read` plus tendency `contested_shot_willingness`. Attack weight: merged into `drive_outcome_mix`. Drive commitment: tendency `drive_abort`. |
| 13 | **Contest read**: shooter's read, or defender's contest timing? | C3 | It is the shooter's read (C's definition). If today's code uses the name for the defender's timing, that value migrates to `block_read` and `closeout_discipline`. |
| 14 | **Hustle, motor, effort** | A.3.7 | Not a rating and not a stored tendency. Effort is the personality trait `drive`, acting through the effort channel (D4 channel 3): sprint speed actually used, contests, box-outs. Loose balls and deflections measure it (E.4.7). |
| 15 | **Consistency, focus, lapses** | A.3.7, C4.8 | Personality. Pressure lapses come from `composure`, everyday lapses from the derived value `focus` (from `discipline` and `composure`), and mental fatigue is state (C1.4: decisions −6.4% accuracy, +14.6% time). |
| 16 | **Talkativeness** (feeds IQ `communication`) | C notes 5 | IQ `communication` = calling the right thing in time. How often he talks at all = derived personality value `vocal` (from `team_first` and `spotlight`), not a stored trait. |
| 17 | **Heat check, clutch, heave, contested shots, pass-first** | B notes 2 | Stay **tendencies** (stored frequencies, measured from play). Personality sets their starting values when a player is generated and shifts them in visible states: `spotlight` raises clutch shot share and heat sensitivity, `composure` damps the heat swing, `team_first` raises pass-first. Heat sensitivity is stored with the tendencies as a context sensitivity. |
| 18 | **Dunking** (rating today) | A.3.2 | **[CJ, Q9]** Stays a rating, `dunking`: how well he executes dunks, in space and through traffic. It is influenced by standing reach, vertical and hand size, which decide whether he can get to the rim and how high his ceiling is. `contact_finishing` covers the other finishes through contact. (The research proposed retiring it as a rating.) |
| 19 | **Durability** (rating) vs injury proneness and rehab | A.3.1, D3 | Rating `durability` = injury hazard per visible load event. Rehab speed = derived personality value `rehab_adherence`. Injuries and days missed = history. |
| 20 | **Archetype** ("gunner") vs **personality label** ("Closer") | B.3.3, D5 | **[CJ, Q4]** No archetypes or set roles in the game: B's 8 play-type clusters stay as research findings, not seeds or labels. The personality label stays a derived label, never a stored driver: first match in D5's ordered rule list. |
| 21 | **Denial, freelancing** named by C as tendencies that B's table lacks | C4.6, C4.7 | Added as tendencies `deny_rate` and `freelance_rate` (no real-world range; 5v5). Pump fakes are already in B's `triple_threat_mix`. |
| 22 | **Key spelling**: A used `on_ball_defense`, `hands_defense`, `post_defense`; C used `off_ball_defence`, `transition_defence` | A, C | All keys use the brief's British spelling: `on_ball_defence`, `hands_defence`, `post_defence`. Changed throughout this report. |
| 23 | **Shooting in motion**: one rating in A (`shooting_in_motion`), with no public data that separate its two halves | A.3.2, A notes | **[CJ, Q10]** Split now into `off_dribble_shooting` (jumpers off the dribble) and `moving_catch_shooting` (jumpers after moving to the catch, such as coming off a screen). A's pull-up and dribble-count figures apply to the first; the second has no real-world range yet. |

**Old rating names used in parts C and D/F.** Some tables in C ("R:" boundary column) and F (ageing table) still use the inventory's names. They map as follows:

| Inventory name | New rating keys |
|---|---|
| close shots and layups | `layup`, `short_touch`, `contact_finishing` |
| dunking | `dunking` (kept, influenced by reach, vertical and hand size) |
| ball handling | `handle_control`, `handle_moves`, `speed_with_ball` |
| quickness | `acceleration`, `lateral_quickness`, `change_of_direction` |
| steal ("hands") | `hands_defence` |
| block | `shot_blocking`, `rim_contest` |
| perimeter defence | `on_ball_defence` |
| rebounding | `box_out`, `rebound_securing` |
| speed, strength, vertical, free throws, mid-range, three-pointers | `top_speed`, `strength`, `vertical`, `free_throw`, `mid_range`, `three_point` |

### G.5 Growth: which layers it touches, in what order, how fast

Part F's evidence gives an order of speed (F2: tendencies change within a season when roles change; unused cognitive skills decay faster than physical ones, −1.15 vs −0.75 SD; speed skills far less than accuracy, −0.32 vs −1.00; personality rank-order stability about .64 at 30). The growth step runs in this order after each game (tendencies) and after each block of games or season (the rest):

| Order | Layer | Cadence | What drives it | Speed | Evidence |
|---|---|---|---|---|---|
| 1 | Stats | Every game | The event log | n/a | E.5 |
| 2 | **Tendencies** | After every game | Small step of each base tendency toward his observed rate at that decision point; step size set by personality (`curiosity` faster, low-Curiosity "Specialist" slower); capped by B.2.3's real 99th percentiles | **Fastest** | B.5; F2 (cohorts changed shot mix within seasons) |
| 3 | **IQ** | Per block of games | Exposure: the decisions he actually faced, and their quality. Speed fields (read lags, `decision_speed`, `tracking_capacity`) on the early clock; knowledge fields (reads, `scouting`, `pass_choice`, team play) on the late clock. Unused fields decay faster than ratings | Next | C1.5 (on-court g ≈ 0.65; gains fade without practice); F1 |
| 4 | **Ratings** | Per block or season | Age term per family (three clocks: athletic, finishing, touch and knowledge), practice and game reps with diminishing returns toward body cap and potential (G.9), slow capped disuse decay, load and injury | Slow | F1, F2; growth model sketch in F2 |
| 5 | **Body** | Per season | Lean mass with age and training | Slow | F1 |
| 6 | **Personality** | Per season, plus shown events | Maturity drift of `discipline` and `composure` (mostly between ages 20 and 40, D1); a mentor, coach, title, injury or trade moves one trait a few points with the cause shown | **Slowest** | D1 stability; D6 |
| 7 | League check | Per season | Compare the league's rating spread with real spreads, so inflation cannot build | n/a | F3 |

**Who chooses where growth goes (rule 5).** One rule for humans and bots: practice reps are a budget, and the budget's *size and quality* come from personality (`drive`, `discipline`, `composure`, `harmony`). A human spends it where he chooses. A bot spends it where its personality points: `team_first` toward what the team lacks, `spotlight` toward visible scoring, `curiosity` toward skills new to him, low `curiosity` toward existing strengths (D4). Game reps are not chosen: they follow what he did on court, which is how the brief's two rookies diverge.

**The brief's career example, run through the layers.** A rookie scorer on a bad team gets more possessions because usage weights are renormalised over the players on court (B.4.2, teammates row). His observed shot rates rise, so his shooting tendencies drift up within the season (fastest layer). He faces many scoring decisions and few passing reads, so his `shot_selection` and `self_knowledge` grow while his `pass_choice` and `scan_breadth` slowly decay (next layer). His shooting ratings grow from game reps; his `pass_accuracy` barely moves, because execution decays slowest (F2). So he becomes a liability on a good team mainly because he *chooses* not to pass and *reads* passes late, not because his hands forget how to pass. A trade to a good team reverses the tendency drift first.

### G.6 Formats, seasons and careers

- **1v1 and 2v2 now, 5v5 later.** Every field exists in every format. At each decision node the options that exist in the current format are renormalised (B.4.3); IQ fields marked 3v3 or 2v2 in C4 simply have no decisions to act on in 1v1. Observed tendency rates and stats are stored per format, because a 1v1 shot rate says little about 5v5 (B.4.3, E.7).
- **Team formulas use N, not 5,** and rate stats are per 100 possessions (E.4.3, E notes 6).
- **The plus-minus family carries no information until lineups vary** (E.7). No growth or personality rule reads it before 3v3 with substitutions.
- **Careers** add history rows (seasons, injuries, events, familiarity by team and opponent for `scouting` and `team_concepts`), never new meanings for existing keys.

### G.7 What a human-controlled player's layers do

Under rule 5 the human and the bot share one package, but the human makes his own choices on the ball. **[CJ, Q3]** His **ratings, body and personality** act exactly as for a bot. His **tendencies and IQ are measured** from his own choices and data, with a push towards high-level stats, and they **drive the AI** whenever the AI controls him (off-ball when the camera is elsewhere, auto-play, a teammate's view in career mode). How strong the push is, and what "high-level" is measured against, are still to define. IQ-based aids for humans are not part of the decision.

### G.8 Badges: perks that stay visible [Design opinion]

**[CJ, Q8]** Badges are discrete perks that change behaviour. Rule 3 forbids hidden effects, so this report proposes four conditions that keep badges inside it:

- **Named effect.** Each badge's card says which parameter it changes and in which step of the pipeline (G.2): a decision weight, a read, or an execution parameter such as release noise or contact tolerance. It never adds a dice roll on an outcome.
- **Earned from measured play.** A badge and its tier are earned from stats and ratings the player can see (E), with the rule shown, so a player knows why he has it and what keeps it.
- **Shown when it acts.** When a badge changes something in a game, the game marks it, and the event log records it so its effect can be measured like any other.
- **Keys only grow.** Each badge is a key in the registry; a badge is never redefined, only retired and replaced (rule 6).

The badge list and tiers are still to define. Section A.1.1 records 2K's 53 badges in six groups, tiered and gated by attribute minimums [A G1][A G2][A G9][A G11].

### G.9 Potential and scouting

**[CJ, Q11]** Potential is randomised per player when he is created: a ceiling for each rating, stored in `growth.potential`, with the IQ ceilings per clock kept from F's model. The player never sees the numbers directly.

- **Main career, before the player has any influence:** each rating shows a rough, mostly accurate hint, such as "has potential", "seems lacking" or "a real talent". The hint is chosen once when the player is created and stored, so it does not change from one look to the next.
- **Draft, as an advanced career feature:** the player spends resources to scout chosen prospects, and each scouting step reveals a closer estimate. What he has learned is stored in his own career record, not in the prospect's.
- **Fit with F3.** F3 lists hidden ceilings as a common failure of growth systems. The hints and scouting give the player a visible, improving picture of each ceiling, which is this report's answer to that failure [Design opinion].

Scouting costs and the hint wording are still to define.

---

## Taxonomy tables

This section holds every field of the player package in one place. **T.1** is the master list: every key, the one layer it belongs to, a one-line meaning and where its evidence is. **T.2 to T.5** are the parts' full taxonomy tables (definitions, measurable proxies, real ranges with sources, effects, status), moved here unchanged apart from the key renames in G.4. Keys are final proposals [Design]; spellings follow the brief (British). Updated on 16 December 2026 with CJ's decisions, marked **[CJ]**.

### T.1 Master field list

#### Body (caps, not ratings) — detail in T.2 (A.3.0)

| Key | Meaning |
|---|---|
| `height` | Barefoot height |
| `wingspan` | Fingertip to fingertip |
| `standing_reach` | Derived from height and wingspan; stored for speed, never edited |
| `mass` | Body mass |
| `hand_size` | Hand length and span |
| `body_fat` | Body-fat percentage |

#### Ratings (execution), 38 keys, 0 to 99 — detail in T.2 (A.3.1 to A.3.6)

**[CJ, Q1 and Q2]** The meaning of 99 is set per rating (each rating's `anchor_99` in the key registry, still to define). A typical pro sits about 75, veterans in the 80s, franchise players in the 90s and all-time greats around 95. A solid college or semi-pro player is about 50 (A notes).

| Family | Keys |
|---|---|
| Physical (10) | `top_speed`, `acceleration`, `lateral_quickness`, `change_of_direction`, `vertical`, `jump_quickness`, `strength`, `reaction`, `stamina`, `durability` |
| Shooting and finishing (11) | `free_throw`, `three_point`, `mid_range`, `short_touch`, `layup`, `contact_finishing`, `dunking` **[CJ, Q9]**, `off_dribble_shooting` and `moving_catch_shooting` (split from A's `shooting_in_motion`) **[CJ, Q10]**, `release_quickness`, `shot_range` |
| Handling and passing (7) | `handle_control`, `handle_moves`, `speed_with_ball`, `hands`, `off_hand`, `pass_accuracy`, `pass_range` |
| Screening and post (2) | `screening`, `post_moves` |
| Defence (6) | `on_ball_defence`, `hands_defence`, `screen_navigation`, `post_defence`, `shot_blocking`, `rim_contest` |
| Rebounding (2) | `box_out`, `rebound_securing` |

#### Tendencies (preference), rates 0 to 1 at a named decision point — detail in T.3 (B.3.4)

**[CJ, Q4]** Per player and measured from that player alone; no role presets or set roles. **[CJ, Q12]** Shot-location keys (`zone_rim`, `zone_mid`, `three_point_rate`, `corner_pref`, `side_pref`) are measured from how the bot actually plays, never seeded from role data.

Keys are new: part B named the tendencies in words, and these keys are the combiner's [Design]. A key ending `_mix` holds a set of shares that add up to 1.

| Family | Key | B.3.4 name |
|---|---|---|
| A. Volume and role | `usage` | Usage |
| | `ball_dominance` | Ball dominance (touches) |
| | `play_type_mix` (11 shares: `pnr_handler`, `isolation`, `transition`, `spot_up`, `hand_off`, `off_screen`, `cut`, `roll_man`, `post_up`, `putback`, `other`) | Play-type mix |
| | `transition_push` | Transition push (also "tempo preference" in part C) |
| | `leak_out` | Leak out |
| B. Shot selection | `shoot_on_catch` | Shoot on the catch |
| | `pull_up_rate` | Pull-up rate |
| | `zone_rim` | Zone preference: rim |
| | `zone_mid` | Zone preference: mid-range |
| | `three_point_rate` | Three-point rate |
| | `corner_pref` | Corner preference |
| | `side_pref` | Side preference |
| | `contested_shot_willingness` | Contested shot willingness |
| | `stepback_fade_mix` | Step-back and fade mix |
| | `bank_pref` | Bank shot preference |
| | `heave_willingness` | Heave willingness |
| C. Handling, driving, finishing | `drive_on_catch` | Drive on the catch |
| | `isolation_rate` | Isolation rate |
| | `pnr_handler_rate` | Pick-and-roll handler rate |
| | `drive_direction` | Drive direction (share to his right) |
| | `drive_outcome_mix` | Drive outcome mix (absorbs "attack weight") |
| | `drive_abort` | Drive abort (was "drive commitment") |
| | `finish_type_mix` | Finish type mix |
| | `layup_package_mix` | Layup package mix |
| | `dribble_move_mix` | Dribble-move mix |
| | `hold_time` | Hold time (was "patience"); stored as seconds and dribbles per touch |
| | `triple_threat_mix` | Triple-threat mix (includes pump fakes) |
| D. Passing | `pass_first` | Pass first |
| | `risky_pass_rate` | Risky pass rate |
| | `lob_rate` | Lob rate |
| | `post_entry_rate` | Post entry rate |
| E. Post play | `post_up_rate` | Post-up rate |
| | `post_move_mix` | Post move mix |
| | `post_shoulder` | Post shoulder (share over his left) |
| F. Off the ball and screens | `cut_rate` | Cut rate |
| | `relocate_rate` | Relocate rate |
| | `screen_set_rate` | Screen setting rate |
| | `roll_pop_slip_mix` | Roll, pop or slip |
| | `off_ball_screen_rate` | Off-ball screen rate |
| | `offensive_crash` | Offensive crash |
| | `transition_lane_mix` | Transition lane |
| G. Defence | `steal_gamble_rate` | Steal gamble rate |
| | `help_leave_rate` | Help leave rate |
| | `contest_rate` | Contest rate |
| | `block_attempt_rate` | Block attempt rate |
| | `charge_rate` | Charge rate |
| | `foul_willingness` | Foul willingness |
| | `switch_pref` | Switch preference |
| | `defensive_crash_or_leak` | Defensive crash or leak |
| | `deny_rate` | **Added by the combiner** (G.4 #21): share of possessions he denies his man the catch. No real range |
| | `freelance_rate` | **Added by the combiner** (G.4 #21): share of possessions he leaves the scheme on his own. No real range |
| H. Tempo and late game | `early_offence_shot_rate` | Early-offence shot rate |
| | `late_clock_creator_share` | Late-clock creator share |
| | `clutch_shot_share` | Clutch shot share |
| Context sensitivities (B.4.1 kind C) | `heat_sensitivity`, `matchup_sensitivity`, `score_risk_sensitivity` | **Combiner's names** [Design] for B.4.1's "a few per-player sensitivities": how strongly he follows the shared heat-check, matchup and late-score functions in B.4.2 |

#### IQ (judgement), 35 keys, 0 to 99 provisional (scale deferred by CJ, Q5) — detail in T.4 (C4)

| Group | Keys |
|---|---|
| Perception | `scan_breadth`, `offensive_read_lag`, `defensive_read_lag`, `tracking_capacity`, `pattern_recognition` |
| Anticipation | `anticipation`, `fake_resistance`, `block_read`, `contest_read`, `drive_read`, `flight_read` |
| Decision | `shot_selection`, `self_knowledge`, `pass_choice`, `decision_speed`, `advantage_recognition` |
| Clock and situation | `clock_awareness`, `situation_awareness`, `transition_read` |
| Rebounding | `rebound_position`, `crash_or_get_back` (and `flight_read` above) |
| Defence | `scouting`, `off_ball_defence`, `help_positioning`, `help_rotation`, `closeout_discipline`, `screen_coverage_read` (renamed from C's `screen_navigation`, G.4 #8), `switch_judgement`, `transition_defence`, `foul_discipline` |
| Team play | `spacing`, `off_ball_offence`, `screen_read_offence`, `team_concepts`, `communication` |

Retired IQ keys, never to be reused: `poise`, `composure` (moved to personality), `shot_discipline` (into `shot_selection`), `passing_vision`, `pace`, `off_ball_movement` (split).

#### Personality (who he is), percentile 1 to 99 among pros, provisional (scale deferred by CJ, Q5) — detail in T.5 (D3)

**[CJ, Q6]** Shown in full: the label for a quick view, and every trait and motive value, with the causes of each change, in advanced stats. **[CJ, Q13]** Traits are generated independently of each other.

| Kind | Keys |
|---|---|
| Traits (7, stored) | `discipline`, `composure`, `drive`, `harmony`, `team_first`, `spotlight`, `curiosity` |
| Career motives (3, stored) | `winning`, `money`, `belonging` |
| Derived (computed, never stored as drivers) | `coachability`, `mental_toughness`, `leadership` (task, motivational, social, external), `burnout_risk`, `rehab_adherence`; combiner's additions [Design]: `focus` (from `discipline`, `composure`), `vocal` (from `team_first`, `spotlight`) |
| Derived label | One of D5's example personalities, first match in its ordered rule list |

#### State (per game, never stored in the package) [Design]

`energy` (physical fatigue, speed of loss and recovery set by `stamina`), `mental_fatigue` (C1.4), `heat` (recent makes, read by the heat-check function), `pressure` (clock, score, crowd, rivalry), `fouls`, `minutes`, `injury_status`.

#### Badges (perks), stored per player — detail in G.8

**[CJ, Q8]** Discrete perks that change behaviour, each with a key, a tier, the rule that earned it and a stated effect. The list and tiers are still to define.

#### Growth (per player, stored) — detail in F, G.9 and the schema

`potential` (one randomised ceiling per rating **[CJ, Q11]**), `potential_hints` (one stored hint per rating, such as "has potential"), IQ ceilings per clock (speed and knowledge, from F), `peak_age_offset`, `ageing_speed`, training load, practice log, injury history (D/F notes for the combiner). What a scout has learned lives in the scout's career record, not here.

### T.2 Rating taxonomy (from section A)

Columns follow the brief's deliverable 2. **Status** is against the section 3 inventory: keep, split (from an existing rating), merge, new, or move (to another layer). **Range** gives the real-world distribution: p10 / p50 / p90 / best unless stated, with sample and season. "Cap" notes how body limits the rating.

#### A.3.0 Body inputs (not ratings; listed because they cap ratings)

| Key | Definition | Proxy | Real-world range | Source | Effect | Status |
|---|---|---|---|---|---|---|
| height | Barefoot stature | Combine height without shoes | NBA qualified 2025-26 listed height p10 75 in, p50 79, p90 83, max 88 | [D1] | Body geometry; caps quickness, raises reach | keep |
| wingspan | Fingertip to fingertip | Combine wingspan | Wingspan ≈ height + 10.8 cm, SD 5.8 cm; extremes z ≈ −2.6 to +4.2 | [P4: S16 and others] | Arm length for reach, contests, steals | keep |
| standing_reach | Fingertip height, standing | Combine standing reach | R ≈ 0.656·h + 0.590·W + 8.47 cm (± 3 cm) | [P4: S18] | Block, rebound, release and dunk geometry | new (derived) |
| mass | Body mass | Combine weight | NBA qualified p10 190 lb, p50 214, p90 250, max 290 | [D1] | Collision momentum; resists displacement | keep |
| hand_size | Hand length and width | Combine hand measurements | Hand length ≈ 0.112-0.114 × height in combine players | [P: motion brief 6] | Grip on ball (one-hand control, palming, catching) | new |
| body_fat | % body fat | Combine / DEXA | Pro male means 7-20% across studies | [D14] | Power-to-mass; growth state, not a rating | new (optional) |

#### A.3.1 Physical ratings

| Key | Definition | Measurable proxy | Real-world range | Source | Physical effect in engine | Status |
|---|---|---|---|---|---|---|
| top_speed | Maximum running speed | ¾-court sprint (22.86 m); max in-game speed | ¾ sprint: backcourt 3.23 ± 0.10 s, frontcourt 3.35 ± 0.13 s; best 2.87 s (2024). In-game max: guards 6.6, forwards 6.2, centres 5.9 m/s (semi-pro, 1 game). Human max 12.32-12.33 m/s (100 m world record) | [P2: García-Rubio 2020][X1][P4: S41][X2] | Max velocity of the movement controller | keep (`speed`) |
| acceleration | How fast he reaches speed from a stop | 5 m and 10 m sprint; first-step tests | 5 m ≈ 1.0-1.1 s, 10 m ≈ 1.83 s in many basketball studies; jab step moves the centre of mass 25 cm in 0.14 s and 1 m in 0.40 s | [P2: Morrison 2022; J Hum Kinet study] | Force-velocity profile: time to top speed, first-step displacement | split from `quickness` |
| lateral_quickness | Speed and force of the defensive slide | 5-5 shuffle; lane agility; relative lateral force | Shuffle (10 m, one reversal) fast group 2.67 ± 0.07 s, slow 2.87 ± 0.08 s; lateral force 9.51 vs 8.93 N/kg; single sidestep peak 2.45-2.55 m/s; lane agility 11.1 ± 0.4 s (range 10.3-12.2), best 9.65 s (modern best 9.97) | [P2: lateral jump study; Wakatsuki & Yamada 2020; Morrison 2022][X1][P4] | Slide peak speed (≈ 2.5-3.75 m/s), lateral push force, slide stride 0.8-1.0 m | split from `quickness` |
| change_of_direction | Braking and re-accelerating on a cut or reversal | Lane shuttle; 505-type tests | Reactive shuttle 3.0 ± 0.2 s (range 2.3-3.7); best 2.58 s (2025) | [P2: Morrison 2022][X1] | Deceleration rate, plant contact time, max cut angle at a given speed | split from `quickness` |
| vertical | Jump height | Max (approach) and no-step vertical | Combine position means: no-step 27.8-30.4 in, max 31.8-36.3 in (C lowest, SG highest); best max 48.0 in (2021), best no-step 41.5 in (2021). Pro CMJ means 34.4 cm (C) to 39.0 cm (F) | [P2: DraftExpress database; Cabarkapa 2023][X1] | Take-off velocity v₀ = √(2gh); hang time | keep |
| jump_quickness | Time to leave the floor, and to jump again | Push-off time; time between jumps (reactive strength) | Push-off 0.26-0.30 s in lab CMJs; jump-shot take-off phase 0.18 ± 0.03 s (juniors). No basketball distribution for repeat jumps found (gap) | [P: motion brief 3; P2: JSSM jump shot study] | Dip depth and push-off time; delay before a second jump (tip-ins, block recoveries) | new (2K "Pogo Stick" idea) |
| strength | Force he can apply and resist in contact | Bench press 185 lb reps; isometric mid-thigh pull (IMTP); push force | Bench reps typical 9 (guards) to about 12.5 (2.05 m); best 27 (≈ 160 kg 1RM by Epley). IMTP (NCAA D1 mixed sports) p10 42.0, p50 50.8, p90 63.8 N/kg. Trained push ≈ 10 N/kg, untrained ≈ 6 N/kg | [P4: S3, S10][X1][D21][P2] | Max push and hold force in body contact (box-out, post, screen, drive); with mass and floor friction (μ ≈ 0.85-1.15) sets who moves whom | keep |
| reaction | Motor delay from a seen cue to the first movement | Simple reaction time (light/visual) | Trained players: simple RT 190-250 ms, choice RT 280-360 ms; visual floor ≈ 110-130 ms; hand response to a light 279-287 ms ± 57-68 (agility-sport athletes) | [P4: S20, S24, S25][P2: Pojskic 2019] | Fixed latency added before any reactive movement. **Recognition** delay (reading the play) stays in IQ "read lag" | new |
| stamina | How long he sustains high-intensity effort | VO2max; Yo-Yo IR1; minutes carried | VO2max (cycle test) pros: perimeter 52.2 ± 8.7 ml/kg/min (35.6-66.3), post 46.2 ± 5.6 (36.2-53.3). Yo-Yo IR1 Italian D2/D3: 1,610-2,390 m. NBA qualified MPG p10 18.9, p50 26.4, p90 33.3, max 38.0 | [D15][D16][D1] | Energy pool and recovery rate. Fatigue mostly cuts **how often** he can sprint (high-intensity running −8 to −27% Q1 to Q4), little of the single best effort (sprint −2 to −3%, jump 0 to −2%) | new |
| durability | Resistance to injury under load | Injuries per 1,000 game exposures; games missed | NBA 15.6-19.1 injuries per 1,000 game exposures; median 3 games missed per injury (IQR 0-6); starters median 67 of 82 games played (p10 40). Risk rises with minutes and compressed schedules; no link to age, height or weight in the 1988-2005 data | [D10][D11][D12][D1] | Injury hazard per high-load event (hard landings, collisions, sprints while fatigued) | new |

**Notes.** Height caps for lateral_quickness, change_of_direction and strength by height band, with sourced best values, are in ZBall Brief 4 (for example, lane agility best ≈ 9.97 s up to about 2.08 m, rising about 0.08 s per cm above) [P4]. Top speed correlates weakly with height in combine data (frontcourt 0.12 s slower over ¾ court) [P2].

#### A.3.2 Shooting and finishing

Shooting ratings change the **noise** of the release, not a make chance. Lab data for good shooters: within-shooter release-speed SD about 0.086-0.089 m/s and release-angle SD 0.8-1.6°; speed consistency matters far more than angle (r = −0.96 vs −0.41 with accuracy) [O17]. Brief 3 found game shots behave like about twice the lab spread [P3].

| Key | Definition | Measurable proxy | Real-world range | Source | Physical effect in engine | Status |
|---|---|---|---|---|---|---|
| free_throw | Consistency of a set, unguarded shot | FT% | NBA 2025-26, FTA ≥ 100 (n = 208): .666 / .795 / .880 / .940; league .783 | [O1][O14] | Release-speed and angle SD on set shots (lab good shooter: 0.086 m/s, 1.3°) | keep |
| three_point | Jump-shot consistency at 22-24 ft, feet set | Catch-and-shoot 3P% at volume; wide-open 3P% | C&S 3PA ≥ 150 (2023-24, n = 177): .335 / .385 / .431 / .496. Wide-open 3PA ≥ 150 (2025-26, n = 110): .342 / .396 / .470 / .495. Corner .387-.390 vs above-break .350-.353 league | [O3][O2][O13] | Release-speed SD at long range (3-pt release 7.8-8.7 m/s) | keep |
| mid_range | Jump-shot consistency from 14 ft to the arc | Long mid-range FG% | FGA ≥ 50 (2025-26, n = 104): .345 / .426 / .486 / .581 | [O1] | Release SD at mid range | keep |
| short_touch | Soft shots 4-14 ft: floaters, runners, hooks, short jumpers | Short mid-range FG%; floater and hook FG% | Short mid FGA ≥ 50 (n = 289): .341 / .439 / .519 / .620. Floater FGA ≥ 50 (2024-25, n = 140): .372 / .449 / .539 / .696. Hook (n = 28): .417 / .504 / .601 / .635 | [O1][O13] | Release SD and arc control on high-arc short shots | split from `close shots and layups` |
| layup | Touch at the rim: off glass, reverse, scoop, either side | Layup FG%; unblocked at-rim FG% | Layups ≥ 100 (2024-25, n = 222): .486 / .566 / .643 / .740. Unblocked at-rim FG% (2023-24, n = 164): .666 / .748 / .815 / .864 | [O13][O11] | Placement error of the ball against the glass or rim at close range | split from `close shots and layups` |
| contact_finishing | Keeping the shot on line through body contact (finishes other than dunks) | And-ones per 100 at-rim FGA; shooting fouls drawn per 100 FGA | And-ones per 100 at-rim FGA (2023-24, n = 164): 4.8 / 8.6 / 14.2 / 29.4. Shooting fouls drawn per 100 FGA (n = 261): 4.8 / 10.1 / 17.3 / 27.5 | [O11] | How much release error grows per newton of contact impulse; body control in the air | new |
| dunking | **[CJ, Q9]** Executing dunks, in space and through traffic; whether he can get to the rim comes from standing reach, vertical and hand size, which also limit how high the rating can grow | Dunks per 100 FGA; dunk FG% | Dunks per 100 FGA p50 3.6, p90 16.7; dunk FG% .88 league-wide (A.3.2 text) | [O13] | Control and placement of the ball at the rim during a dunk, and how much contact it tolerates | keep (CJ decision; the research proposed merging it into body and `contact_finishing`) |
| off_dribble_shooting | **[CJ, Q10]** Jumpers off the dribble (split from `shooting_in_motion`) | Pull-up 3P%; eFG% by dribble count | Pull-up 3PA ≥ 100 (2023-24, n = 74): .303 / .349 / .393 / .457; league pull-up .337 vs C&S .377. eFG% 0 dribbles .572, 1 dribble .516, 2 dribbles .475 (2013-14 league) | [O4][O12] | Extra release noise and gather time when the body is moving or just stopped after a dribble | new |
| moving_catch_shooting | **[CJ, Q10]** Jumpers after moving to the catch, such as coming off a screen (split from `shooting_in_motion`) | Catch-and-shoot FG% on the move | No public data separate it from set catch-and-shoot shooting (A notes): range not found | none | Extra release noise and gather time when the body is still moving at the catch | new |
| release_quickness | Time from catch (or gather) to release | Catch-to-release time | 0.6-0.9 s in lab studies: 861 ms open, 781 ms defended (elite university 3-pt C&S); 0.8 ± 0.4 s two-point jumper (U18); arm extension alone ≈ 148 ms. No NBA distribution published (gap) | [O18][O19] | Duration of the shot motion; shorter = less time for a contest | new |
| shot_range | How far out he keeps his consistency | Comfortable release speed; deep-three FG% | League FG% by distance (2024-25): 24-26 ft .361, 27-29 ft .345, 30-32 ft .221; 3-pt release speed 7.8-8.7 m/s vs FT 7.0 | [O13][O17][O21] | Distance beyond which release SD starts to grow (strength-limited release speed) | new |

**Not ratings (moved).** "Dunking" as a separate rating becomes body-derived: whether he can dunk follows from standing reach, vertical and hand size; dunk volume is an athleticism-and-size outcome (dunks per 100 FGA p50 3.6, p90 16.7) [O13]. Dunk FG% is .88 league-wide, so the execution part is small and lives in `contact_finishing`. **Contested shooting** is not a rating: the contest acts through the shot model (defender hand position raises depth SD about 1.25× and sideways SD 1.17× within 4 ft [P3]), and a shooter's calm under contest is IQ (poise, composure) or personality. **Release height** is body plus style (1.24-1.47 × height across studies [O16][O21]), not a rating.

> **CJ decided (16 December 2026, Q9 and Q10):** dunking is kept as a rating influenced by reach, vertical and hand size, not derived; the table above now shows `dunking` and the two halves of shooting on the move. The dunk figures in this paragraph are the proxies for `dunking`.

#### A.3.3 Ball handling and passing

| Key | Definition | Measurable proxy | Real-world range | Source | Physical effect in engine | Status |
|---|---|---|---|---|---|---|
| handle_control | Keeping the dribble under control under speed and pressure | Turnover rate on drives; lost-ball share of turnovers | Drive TO rate (drives ≥ 300, 2023-24, n = 143): .043 / .062 / .084 (lower is better; best .028). Lost-ball share of TOs (n = 226): .188 / .275 / .376 | [O5][O11] | Dribble height and timing error; hand-on-ball time per bounce (skilled 0.39 ± 0.02 s vs unskilled 0.28 ± 0.07 s) | split from `ball handling` |
| handle_moves | Speed of dribble moves (crossover, between-legs, spin, hesitation) | No direct public stat; lab move timing | Crossover plant 0.24-0.25 s at a 45-50° cut (lab) | [P2: Fujii 2014; Wang 2024] | Duration of each move animation; how fast the ball switches hands | split from `ball handling` |
| speed_with_ball | How much top speed and acceleration he keeps while dribbling | Drive speed vs sprint speed (no public per-player data) | Gap: no public measure. Brief 1 gives bounce rates by speed | [P: Brief 1] | Multiplier on top_speed and acceleration while dribbling | split from `ball handling` |
| hands | Catching and gathering cleanly | Fumbled-catch turnovers (not public) | Gap: no public per-player data | none | Catch radius and error on hard or off-target passes; gather time | new |
| off_hand | Skill with the weaker hand | Weak-hand finishing and dribble share (not public) | Gap: no public data. FC uses a 1-5 weak-foot scale [G17] | [G17] | Multiplier on noise for any action with the weak hand | new |
| pass_accuracy | Placing short and medium passes where the target can catch them | AST/TOV at volume; bad-pass turnovers | AST/TOV, AST ≥ 150 (2025-26, n = 143): 1.54 / 2.08 / 3.09 / 4.30. Bad-pass share of TOs (n = 237): .234 / .361 / .483 | [O8][O1] | Target error (placement SD) of a pass, all types including lob and bounce | keep (from `passing`, not in inventory) |
| pass_range | Accuracy and speed on long passes (skip, outlet, cross-court) | No per-player public stat | Gap. Assist targets: share of assists to threes p10 .32, p50 .42, p90 .53 (role-heavy) | [O8] | Placement SD growth with distance; max pass speed | new |

**Notes.** Passing **vision** (seeing the pass) is IQ; how often he looks for the pass is a tendency. Potential assists per 100 passes (p50 15, p90 23 [O8]) measure aggression and creativity more than placement, so they belong to B and C as validation stats. Pass types (lob, bounce, skip) have **no public data** at all [O8]; I fold lob and bounce placement into `pass_accuracy` and keep long passes separate because their physics (speed, flight time) differ.

#### A.3.4 Screening, post play and off-ball

| Key | Definition | Measurable proxy | Real-world range | Source | Physical effect in engine | Status |
|---|---|---|---|---|---|---|
| screening | Setting a legal, well-angled screen and holding it through contact | Screen assists per 36; offensive-foul share of TOs | Screen assists per 36 (2025-26, n = 279): 0.22 / 0.52 / 3.34 / 5.88 (role-driven). Offensive-foul share of TOs: .024 / .062 / .213 | [O9][O11] | Set time and stance (planted, wide base) so mass and strength stop the defender; lower chance of a moving screen | new |
| post_moves | Footwork in the post: seal, drop step, spin, up-and-under | Post-up points per possession | Post-up PPP, ≥ 50 poss (2025-26, n = 58): 0.881 / 1.029 / 1.205 / 1.273. Post TO% p50 11.2 | [O10] | Pivot speed and step length with the ball; seal force with strength | new |

**Not ratings (moved).** **Off-ball movement** (cuts, relocation) is judgement plus speed: cut PPP p50 1.32 depends heavily on passers [O10], and miles run on offence per 36 have a narrow spread (1.31-1.52 p10-p90) set by role and pace [O9]. Keep it in IQ (off-ball movement already exists there) and tendencies (cut frequency).

#### A.3.5 Defence

| Key | Definition | Measurable proxy | Real-world range | Source | Physical effect in engine | Status |
|---|---|---|---|---|---|---|
| on_ball_defence | Stance and footwork in front of a ball-handler: staying balanced, turning hips, sliding without crossing over | Overall DFG% minus expected; isolation PPP allowed (team only) | DFG% minus expected (2025-26, n = 279): −3.5 / +0.2 / +3.7 pts; best −8.6. Year-to-year r = 0.50. Team iso PPP allowed 0.834-0.999 | [D1][D3] | How loaded his stance is when the attacker moves (in lab 1-on-1, whether the defender had more than 1.2 body weight on one foot in the 400 ms before moving swung attacker success between about 30-39% and 68-79% [P2: Fujii 2015]); hip-turn time | keep (from `perimeter defence`, renamed) |
| hands_defence | Speed and precision of steal attempts and deflections | Deflections per 36; STL% | Deflections per 36 (n = 279): 1.52 / 2.41 / 4.06 / 6.18. STL% (MP ≥ 2000): 1.1 / 1.7 / 2.3; all-time best 5.78. r(steals, deflections) = 0.90 | [D1][D4][D6] | Hand speed (upper bound ≈ 6-7 m/s from boxing jab data) and hand path error on a reach | split from `steal` |
| screen_navigation | Getting over or around a screen without losing the man | Team pick-and-roll ball-handler PPP allowed | Team PPP allowed 0.809-0.952 (league 0.878); no player data | [D3] | Contact loss and slow-down when meeting a screener; ability to "get skinny" | new |
| post_defence | Holding position against a post player and contesting without fouling | Team post-up PPP allowed | Team PPP allowed 0.850-1.124 (league 1.004); no player data | [D3] | Stance width and lean that, with strength and mass, resist displacement | new |
| shot_blocking | Timing the jump and hand to the ball cleanly (no goaltend, no foul) | BLK%; blocks per 100 defensive possessions | BLK% (MP ≥ 2000): 0.6 / 1.3 / 3.2; best qualified 2025-26 9.4; all-time 10.4-10.8 (11.35 in a season still in progress). Blocks per 36 r = 0.63 with height; year-to-year r = 0.91 | [D4][D5][D1] | Jump-timing error against the ball's path and hand control on contact | split from `block` |
| rim_contest | Contesting at the rim with arms vertical and body square | Rim DFG% (< 6 ft) minus expected | Rim DFG% (≥ 200 FGA defended, n = 195): 55.7 / 61.9 / 67.5%; minus expected −8.3 / −1.9 / +3.7 pts, best −15.2. Year-to-year r = 0.53; r with blocks −0.54 | [D1] | Arm verticality and timing of a contest; foul risk from forward momentum | split from `block` |

**Not ratings (moved).** **Help defence** has no direct public stat [D1] and is a positioning judgement: keep it in IQ (help positioning, closeout discipline exist). **Pass-lane anticipation** (the reading part of steals) is IQ; data back this: the strongest predictor of steals in combine data is quickness (lane agility vs STL% r = −0.59), not wingspan (r ≈ 0) [P2: Huyvaert; García-Rubio]. **Three-point defence** must not anchor anything: opponent 3P% has no individual signal year to year (r = 0.02) [D1].

#### A.3.6 Rebounding

| Key | Definition | Measurable proxy | Real-world range | Source | Physical effect in engine | Status |
|---|---|---|---|---|---|---|
| box_out | Getting and holding position against a rebounder | Box-outs per 36; % of box-outs where the team got the rebound | Box-outs per 36 (n = 279): 0.24 / 0.54 / 2.20 / 4.84 (role-driven; year-to-year r = 0.94). Team rebound when he boxed out: 31.5 / 56.3 / 77.8% | [D1] | Stance and hip contact that, with strength and mass, hold the rebounder off the ball's landing zone | split from `rebounding` |
| rebound_securing | Catching or tipping a contested ball at the highest point | Rebound-chance conversion; contested share | Conversion of rebound chances (n = 279): 49.6 / 55.4 / 61.9%, best 68.9. DRB% (MP ≥ 2000): 9.5 / 13.5 / 23.0, all-time ≈ 38. ORB%: 1.6 / 3.6 / 7.8, all-time ≈ 21 | [D1][D4][D7][D8] | Hand control on a contested ball at max reach; jump timing to the ball | split from `rebounding` |

**Not separate ratings.** Offensive vs defensive rebounding: across 2025-26 qualified players OREB% and DREB% correlate 0.67, falling to 0.42 once height is held constant [A]. The difference is real but is mostly **role** (who crashes, who leaks out), so it belongs in tendencies (crash rate) and IQ (flight read, rebound position), with one pair of execution ratings above.

#### A.3.7 Other candidates considered

| Candidate | Where it goes | Why |
|---|---|---|
| Hustle (2K "Hustle", "motor") | Personality and tendency (effort) | Loose balls per 36 (0.42 / 0.63 / 0.91) are noisy year to year (r = 0.53); the execution part is speed and reaction [D1] |
| Balance (FM, EA NHL) | Absorbed by strength and mass for now | No basketball proxy found; physics produces knock-backs from mass, strength and stance. Add later if collisions feel wrong |
| Consistency (FM hidden, 2K) | Personality or IQ (composure) | It describes how often he plays to his ratings, not what he can execute |
| Draw foul (2K) | Tendency plus contact_finishing | Free-throw rate (p50 .245, p90 .41) is a style statistic [O1] |
| Recovery (FM "Natural Fitness") | Inside `stamina` for now, as a second parameter | Repeated-sprint recovery (−5.8% at 2 min, −3.4% at 15 min) is the same system [P4]; split later if seasons need it |

---

### T.3 Tendency taxonomy (from section B)

Columns: **Name**; **Definition** (the frequency, with its opportunity); **Measurable proxy** (what the game counts; real-world stat);
**Real range or distribution** (with source; "by archetype" points to section 2.3 or 1.4); **Effect** (what it changes in behaviour);
**Kind** (F = fixed core preference that changes only through growth; S = situational, read only in one context; C = has a context
modifier from section 4); **Status** against the inventory (keep, split, merge, new). Sources are abbreviated: *PT* = play-type
analysis in section 2.3 [computed]; *B3* = ZBall Brief 3; *2K* = NBA 2K tendency with the same meaning (`work/B-agent-games.md`).

#### A. Volume and role

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Usage | Share of his team's possessions, while he is on the court, that end with his shot, foul drawn or turnover | His finishing possessions / team possessions while on court | By archetype: median 5.9% (roll-and-cut big) to 21.2% (isolation creator) of team play-type possessions per game, maximum 27.3% (section 1.4, *PT*); usage-efficiency slope steeper for bigs (Goldman & Rao 2011) | Weight for who the offence looks to; how readily he calls for the ball | F, C (teammates) | **New** |
| Ball dominance (touches) | Share of half-court possessions he initiates (brings up or receives first) | Possessions where he has the first half-court touch / team half-court possessions | No public per-player average found; 2K's "Touches" plays this role but is not comparable across positions (2K community) | Who brings the ball up and starts the set; default end-of-quarter option | F | **New** |
| Play-type mix (11 rows) | For each Synergy play type: share of the possessions he finishes that come from it (pick-and-roll handler, isolation, transition, spot-up, hand-off, off-screen, cut, roll man, post-up, putback, other) | Count by play type of his finishing possessions | Section 2.3 by archetype (*PT*); league shares section 1.2 | Which actions the team runs for him and which he looks for in freelance; 2K's ranked play types play this role | F | **New** (replaces part of the six weights) |
| Transition push | Share of his team's defensive rebounds or steals after which he, as handler, attacks before the defence is set | Transition possessions he starts / chances | Team transition 5-15% of possessions in EuroLeague ([EuroLeague stats review](https://www.euroleaguebasketball.net/news/stats-review-what-pace-of-play-tells-us)); transition 10-23% of each archetype's finishing possessions (*PT*) | Speed of the outlet and the attack; team pace | F, C (score, clock) | **New** |
| Leak out | Share of opponent shots on which he leaves for the other end before the rebound is secured | Leak-outs / opponent shot attempts while he is on court | Not found (no public data) | Earlier transition, fewer defensive rebounds | F | **New** |

#### B. Shot selection

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Shoot on the catch | Share of perimeter catches with space (no defender within about 4 ft) on which he shoots without a dribble | Catch-and-shoot attempts / open perimeter catches | Not found per player; catch-and-shoot is 70-72% of NBA threes (*B3*); spot-up is 4.7-44.8% of an archetype's possessions (*PT*) | Spot-up behaviour; in 2K compared against drive-on-catch | F, S by zone (2K "Spot Up Mid/3PT", "Off Screen Mid/3PT") | **Split** from shoot weight |
| Pull-up rate | Share of his jump shots taken after one or more dribbles | Pull-up FGA / jump-shot FGA | League: about 27-29% of threes are pull-ups (NBA 2024-25 and 2025-26, *B3* tracking totals); 0 / 1 / 2 / 3+ dribbles before a shot 42 / 17 / 11 / 19% of all shots ([82games](https://www.82games.com/dribbles.htm)) | Off-the-dribble shooting; drive pull-up branch | F, S (drive, transition: 2K "Drive Pull-Up", "Transition Pull-Up 3") | **Split** from shoot weight |
| Zone preference: rim | Share of his FGA in the restricted area | FGA within about 4 ft / FGA | League 27.9% of FGA (NBA 2024-25, *B3* computed); by archetype not found | Where he tries to end up; finishing route | F | **New** |
| Zone preference: mid-range | Share of his FGA from 8 ft to the arc | Mid-range FGA / FGA | League 9.8% (short 5.0%, long 4.8%) | Willingness to stop short of the rim | F | **Merge** with long-two penalty |
| Three-point rate | Share of his FGA from three | 3PA / FGA | League 42.1% (NBA 2024-25); NCAA D1 men team median 44.2%; FIBA 5v5 37.7%, 3x3 44.3% (section 1.3) | Spacing and shot choice | F, C (score, level) | **Keep** (three weight) |
| Corner preference | Share of his threes from the corners | Corner 3PA / 3PA | League 25.5% of threes (NBA 2024-25) | Where he spots up | F | **New** |
| Side preference | Share of his non-central shots and catches on his left side of the court | Left-side FGA / (left + right) | League corner threes 51.7% left vs 48.3% right (which side is "left" is not defined in the source) | Where he relocates and posts up | F | **New** (2K shot-zone tendencies) |
| Contested shot willingness | Share of his jump-shot chances with a defender within about 4 ft on which he still shoots | Contested jump shots / contested jump-shot chances | Context only: 6.7% of NBA FGA are within 0-2 ft and 38.6% within 2-4 ft (mostly at the rim); 10.3% of 3PA within 4 ft (2024-25, *B3*) | Shooting over a hand; difference between "gunner" and "careful" | F, C (clock) | **New** (2K "Contested Mid/3PT"; the reading of the contest stays IQ) |
| Step-back and fade mix | Among his pull-ups, share that are step-backs, fadeaways or spin jumpers | Labelled pull-up types / pull-ups | Not found as distributions; 2K has Stepback Mid/3, Spin Jumper | Animation and spacing choice on pull-ups | F (mix) | **New** |
| Bank shot preference | Share of his shots from the side angles that he banks | Bank attempts / angle attempts | Not found | Shot aim | F (mix) | **New** (2K "Use Glass") |
| Heave willingness | Share of end-of-period chances (last 3 s, beyond about 36 ft) on which he shoots | Heaves / chances | 640 heaves in the NBA 2024-25 season, 3.9% made; before 2025-26 players avoided them to protect their percentage ([CBS](https://www.cbssports.com/nba/news/nba-to-count-missed-end-of-quarter-heaves-as-team-field-goals-to-encourage-buzzer-beating-attempts-per-report)) | Whether he throws it up at the buzzer | S | **New**; a personality link (see notes) |

#### C. Ball handling, driving and finishing

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Drive on the catch | Share of perimeter catches on which he drives | Drives / perimeter catches | League 48.0 drives per team-game (NBA 2025-26, *B3*) | Attacks closeouts; compared against shoot on the catch | F, S (spot-up, off-screen) | **Keep** (drive weight) |
| Isolation rate | Share of his half-court possessions with the ball in which he attacks one-on-one without a screen | Isolation possessions / his half-court ball possessions | Isolation share by archetype 0.8% (roll-and-cut big) to 17.5% (isolation creator), 99th pct 23.1% (*PT*); league 6.9% | Whether he waves off the screen and goes alone | F, C (matchup: 2K "Iso vs Elite/Good/Average/Poor") | **New** |
| Pick-and-roll handler rate | Share of his ball possessions in which he uses a ball screen | PnR handler possessions / ball possessions | 0.3% to 36.3% by archetype (*PT*) | Calls for screens | F | **New** |
| Drive direction | Share of his drives toward his right hand | Right drives / drives | Not found (2K "Drive Right") | Which way he attacks; scoutable | F | **New** |
| Drive outcome mix | On a drive: share ending in a pass, a shot, or a reset | Drives by outcome / drives | League: pass 37.8%, shot 45.5%, turnover 6.5%, neither about 10% (NBA 2025-26, *B3*) | Kick-out vs finish on a drive (2K "Dish to Open Man" vs "Attack Strong") | F, C (help defence) | **Split** from pass and attack weights |
| Drive abort (commitment) | Share of started drives that he stops and resets without a pass, shot or turnover | Reset drives / drives | At most about 10% of NBA drives (*B3*) | Picks up or resets; too high means dead dribbles | F | **Keep** (drive commitment) |
| Finish type mix | Among his finishes at the rim: share of dunks, layups, floaters, hooks | Finish attempts by type | Not found per player or archetype | Which finish he goes for; ratings decide success | F (mix), C (contact, length of defender) | **New** (2K finish tendencies) |
| Layup package mix | Among layups: share of euro step, hop step, spin, reverse, step-through | Labelled layups | Not found | Animation choice | F (mix) | **New** |
| Dribble-move mix | Among his dribble moves: share of crossover, between-legs, behind-back, hesitation, spin, in-and-out | Labelled moves | Not found | Move choice; scoutable | F (mix) | **New** (2K "Driving crossover" etc.) |
| Hold time (patience) | Average seconds and dribbles per touch | Seconds and dribbles per touch | League 3.04 s and 2.34 dribbles per touch (NBA 2025-26, *B3*) | How long he keeps the ball before acting | F, C (clock) | **Split** (patience) |
| Triple-threat mix | On a face-up catch: share of jab, pump fake, immediate shot, immediate drive | Labelled actions | Not found (2K "TT Jab Step", "TT Pump Fake") | Feel of perimeter play | F (mix) | **New** |

#### D. Passing

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Pass first | Share of his touches that end in a pass | Touches ending in a pass / touches | League: 61% of attacking touches end in a pass (about 2005-06, [82games](https://www.82games.com/dribbles.htm)); 37.8% of drives (*B3*) | Pass vs keep; with usage, separates a facilitator from a scorer | F, C (teammate quality) | **Keep** (pass weight) |
| Risky pass rate | Share of his passes that are into traffic: skip, lob, pocket or across the defence | Risky passes / passes | Not found | Turnover risk and assists; whether the pass is *wise* is IQ | F | **New** (2K "Flashy Pass") |
| Lob rate | Share of his passes to a cutter or roller that are lobs | Lobs / passes to rollers and cutters | Not found | Alley-oops | F | **New** (2K "Alley-Oop Pass") |
| Post entry rate | Share of his passes from the wing that go into the post | Post entries / wing passes | Not found | Feeds a post big | F | **New** |

#### E. Post play

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Post-up rate | Share of his half-court possessions in which he posts up | Post-up possessions / his possessions | 0.3% to 15.6% by archetype; 99th pct 21.6% (*PT*); league 3.1% and falling | Seeks deep position | F, C (mismatch) | **New** |
| Post move mix | Among post possessions: back down, face up, hook, fade, drop step, up-and-under, spin, shimmy | Labelled moves | Not found (2K lists 12 post moves) | Post animation and shot | F (mix) | **New** |
| Post shoulder | Share of his post moves over his left shoulder | Left-shoulder moves / moves | Not found (2K changed hooks and fades to shoulder, not hand, after a mix-up) | Which way he turns | F | **New** |

#### F. Off the ball and screens

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Cut rate | Share of his off-ball half-court possessions in which he cuts to the basket | Cuts / off-ball possessions | Cut finishes 1.2% (primary handler) to 24.7% (roll-and-cut big) of possessions (*PT*) | Moves to the rim; feeds passers | F, C (defender ball-watching) | **New** |
| Relocate rate | Share of teammate drives on which he moves to a new open spot | Relocations / teammate drives | Not found | Spacing | F | **New** |
| Screen setting rate | Share of half-court possessions in which he sets a ball screen | Ball screens set / possessions | Not found per player; roll man finishes 0.3-21.3% of possessions by archetype (*PT*) | Starts pick-and-roll | F | **New** |
| Roll, pop or slip | After a ball screen: share he rolls, pops or slips | Screens by follow-up | Not found as a distribution; community 2K rosters set "Roll vs Pop" from two years of PnR/pop data | Pick-and-roll shape | F (mix) | **New** (2K "Roll vs Pop") |
| Off-ball screen rate | Share of possessions he screens for a teammate away from the ball | Off-ball screens / possessions | Not found | Frees shooters | F | **New** |
| Offensive crash | Share of his team's missed shots on which he goes to the glass instead of back | Crashes / team misses while on court | Putbacks 1.2% to 20.9% of possessions by archetype (*PT*); offensive rebound rate 35.7% (3x3 men) | Second chances vs transition defence | F, C (score, clock) | **New** (2K "Crash") |
| Transition lane | In transition, share he runs to the corner versus to the rim | Lane chosen / transition runs | Not found (2K "Transition Spot Up" vs cut) | Spacing in transition | F (mix) | **New** |

#### G. Defence

No public per-player source gives defensive *choice* frequencies (only outcomes such as steals, blocks and deflections, which are
part E's stats). The rows below are defined so the game can measure them; real ranges are mostly not available.

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Steal gamble rate | Share of dribbles or passes within his reach at which he lunges for the ball | Steal attempts / chances | Not found; NBA deflections are a related outcome (see part E) | More steals and more blow-bys | F | **New** (2K "On-Ball Steal", "Pass Interception") |
| Help leave rate | Share of drives by another attacker on which he leaves his man to help | Help rotations / drives he could help on | Not found | Help defence vs staying home; whether the help is *right* is IQ | F, C (score) | **New** |
| Contest rate | Share of shots by his man on which he contests (hand up within about 4 ft) | Contests / his man's shots | Context: 57% of threes are hand-up contests in hand-charted NBA data ([Csapo & Raab 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/)) | Closes out vs stays back | F | **New** (2K "Contest Shot") |
| Block attempt rate | Share of shots within his reach that he jumps to block | Block jumps / chances | Not found | Blocks, goaltends and fouls | F | **New** (2K "Block Shot") |
| Charge rate | Share of drives at him on which he plants to take the charge | Charge attempts / drives at him | Not found | Draws charges or concedes layups | F | **New** (2K "Take Charge") |
| Foul willingness | Share of beaten-on-the-drive moments on which he fouls rather than lets go | Fouls / beaten moments | Not found | Fouls vs open layups; intentional fouls are context | F, C (score, clock) | **New** (2K "Foul", "Hard Foul") |
| Switch preference | Share of screens on which he switches when the scheme allows a choice | Switches / screens defended | Not found | Pick-and-roll defence; scheme sets the default | F, C (team scheme) | **New** (5v5) |
| Defensive crash or leak | On an opponent miss: share he boxes out and rebounds vs leaks out | Box-outs / chances | Not found | Rebounds vs transition | F | **New** |

#### H. Tempo and late-game

| Name | Definition | Measurable proxy | Real range or distribution | Effect | Kind | Status |
|---|---|---|---|---|---|---|
| Early-offence shot rate | Share of his shots taken in the first 8 s of the shot clock | Early FGA / FGA | NBA possessions: 0-8 s cluster about 21% of possessions (mean 4.99 s; [PMC12068714](https://pmc.ncbi.nlm.nih.gov/articles/PMC12068714)) | Quick shots vs working the clock | F, C (clock) | **New** |
| Late-clock creator share | Share of his team's possessions reaching the last 4 s of the shot clock that he finishes | His late-clock finishes / team late-clock possessions | About 20% of EuroLeague possessions reach the last 4 s (team range 15-30%) ([EuroLeague](https://www.euroleaguebasketball.net/news/stats-review-what-pace-of-play-tells-us)) | Who takes the bailout shot | F, S | **New**; replaces the per-type late-clock bonus |
| Clutch shot share | Share of his team's shots in the last 5 min of a game within 5 points that he takes | His clutch FGA / team clutch FGA | NBA clutch base rates 2P 45.1%, 3P 31.9% over 227,061 shots; picking the shooter by pre-game skill beats picking the "hot" one ([Eppel et al. 2023](https://journals.sagepub.com/doi/10.3233/JSA-220682)) | Who wants the last shot | S | **New**; a personality link |

---

### T.4 IQ taxonomy (from section C)

Columns:
- **Definition:** what judgement the field stands for.
- **Measured from play:** the metric a ZBall replay can compute; "needs" lists what must be recorded.
- **Real-world range:** a sourced value, or "none found".
- **Effect in game:** what the field changes in visible behaviour. [design] IQ never changes a make chance, a pass's flight or a body's speed; those belong to ratings and physics (rule 3).
- **Boundary:** "T:" is the matching tendency (what he *prefers*) and "R:" the matching rating (what he can *execute*).
- **Modes:** the smallest game mode where the field matters.

#### C4.1 Perception (seeing the floor)

| Field (status) | Definition | Measured from play | Real-world range (source) | Effect in game | Boundary | Modes |
|---|---|---|---|---|---|---|
| `scan_breadth` (new; split from passing vision) | How much of the floor he takes in without looking straight at it, and how often he scans away from the ball. | Share of decision moments where the best option (highest value) was inside his perceived set; "missed open teammate" rate (best pass worth ≥ chosen option + margin but not perceived). Needs: perceived set logged per decision. | Missed wide-open teammate 31% experts vs 58% novices under load (Sc18); gaze on space where play can go 29% vs 17% (Sc6); skilled stay accurate with central vision masked (Sc7) | Width of the awareness cone and how often the head turns (visible head scans). Players outside the cone enter the decision only when seen. | T: how often he passes. R: passing (accuracy, velocity). | 2v2 |
| `offensive_read_lag` (keep) | Delay between a change on the floor (defender shifts weight, help leaves) and the attacker's picture updating. | Time from a defender's commit (velocity change past a threshold) to the attacker's response (direction change, pass or shot start). Needs: per-tick velocities, action start times. | Fitted attacker reaction 0.157 s (T32, NBA tracking model); trained simple / choice RT 242 / 356 ms vs 356 / 467 ms controls (Sc34) | Perceived positions trail true positions by this delay. | T: patience (wanting to wait). R: quickness (how fast the body moves once decided). | 1v1 |
| `defensive_read_lag` (keep) | Same, for a defender reacting to the ball handler or ball. | Time from attacker's move start (first step, pass release) to defender's first responsive step. | Fitted defender reaction 0.495 s (T32); head fake adds 17-22 ms, 42 ms with a degraded view (Sc4, Sc5) | Same as above, on defence. | T: gamble rate. R: quickness, lateral speed. | 1v1 |
| `tracking_capacity` (new) | How many moving players he keeps accurate positions for at once. | Error between perceived and true positions of players outside his focus, as a function of how many are moving. Needs: perceived-position log. | Tracking speed correlates with assists r = .62 and steals r = .69 (not points); no difference at slow speeds (Sc22); professionals learn tracking faster (Sc23) | Players beyond capacity go stale (last-seen position) or noisy. | No tendency. R: none. | 2v2 (strong in 5v5) |
| `pattern_recognition` (new) | Recognising a structured action (a screen forming, a set play, a coverage) early from partial cues. | Lead time between action start (screener arrives, cutter plants) and his first appropriate response, versus action completion. | Recall skill ηp² = .36; attackers r = .65, defenders r = .05 (Sc13); structured > random recall in skilled players (Sc14) | Shortens read lag *for recognised patterns only*; feeds screen reads and scouting. | No tendency. R: none. | 2v2 |

#### C4.2 Anticipation (predicting)

| Field (status) | Definition | Measured from play | Real-world range (source) | Effect in game | Boundary | Modes |
|---|---|---|---|---|---|---|
| `anticipation` (keep, scope) | Predicting an opponent's next action (pass direction, drive direction, release) from body movement before the ball moves. | Lead time of correct early moves (defender steps toward the eventual pass or drive before it starts) and the false-commit rate. | Free-throw outcome prediction 71% vs 59% late in the shot (Sc2); earlier prediction from kinematics in elite players (Sc1, abstract only); pass vs fake told apart only from motion (Sc3) | How far ahead his projected positions run, and how much noise they carry. Visible as earlier steps. | T: gamble rate (jumping lanes). R: steal/hands (hand speed). | 1v1 |
| `fake_resistance` (new; split from block read) | How much a head, pass or pump fake costs him, and how quickly he adapts after being faked. | Bite rate per fake faced (leaves floor on a pump fake, shifts weight to the fake side); repeat-bite rate within the same game. | Head-fake cost +22 ms (Sc4); experts' cost is not smaller but disappears right after seeing a fake (17 → −0.6 ms) (Sc5); pump fakes and hang time in ZBall Brief 2 | A fake adds delay and a wrong projection. The penalty shrinks for a while after he has just been faked. | T: gamble rate. R: vertical (cost of biting). | 1v1 |
| `block_read` (keep, scope) | Timing of the shooter's release, to time the jump or hand. | Offset between his hand reaching peak height and ball release; early-leave rate. | No expert-novice block-timing study found (gap); release timing in ZBall Brief 2 §2.1 | Jump start time relative to his projected release. | T: block-attempt rate. R: block, vertical, reach. | 1v1 |
| `contest_read` (keep, scope) | Shooter's read of how contested the shot will be at release (distance and closing speed). | Calibration: predicted vs actual closest-defender distance at release for shots taken; share of "open at decision, tight at release" shots. | 3PT about 40% open (6+ ft) vs about 32% contested; defender within 6 ft 0.6 s before release 26.6% (T25); official bands 0-2 / 2-4 / 4-6 / 6+ ft (T21) | Defender position at release used in his shot evaluation. | T: pump-fake rate. R: release speed. | 1v1 |
| `drive_read` (keep) | Reading whether a driving lane is open or closing (defender's hips, cushion, help). | Drive start vs gap and angle; drive value vs expected for that gap. | Successful 1v1 drives show high attacker angular velocity; gap about 1 m → 0.5 m before the break; 44.4% success (Sc31, 162 trials) | When and where he commits to a drive. | T: drive weight. R: ball handling, first step. | 1v1 |
| `flight_read` (keep) | Predicting where a miss or loose ball will land. | Distance between his first heading target and the actual landing; time to commit. | Rebound side predictable 77% at release, 87.5% when the ball falls to 8 ft; 97.5% of rebounds within 14.2 ft; direction essentially uniform; release to rebound 2.22 s (T47, T36) | Noise and delay on his predicted landing point. | T: crash rate. R: rebounding, vertical. | 1v1 |

#### C4.3 Decision (choosing)

| Field (status) | Definition | Measured from play | Real-world range (source) | Effect in game | Boundary | Modes |
|---|---|---|---|---|---|---|
| `shot_selection` (keep; absorbs shot discipline) | Taking shots worth more than the best alternative, and passing up shots worth less. | Shot Satisfaction: value of the shot minus value of the best non-shot continuation at the moment of decision, per attempt. | −0.10 to +0.36 points per shot (NBA top/bottom 10) (T3); moving contested mid-range shots to threes: 1.038 → 1.089 points per shot (T42); graded independent of make (C29) | Shoot threshold against his perceived alternatives. | T: shoot / three weights (wanting to shoot). R: shooting ratings (making it). | 1v1 |
| `self_knowledge` (keep) | How accurately he knows his own make chance and finishing ability. | Calibration error between the make chance he used when deciding and the shot model's true chance (both loggable in a simulation). | None found (gap). Related: individual players tend to shoot too early (T41) | Bias and noise on his own shot evaluation only. | T: confidence-like preference. R: the shooting ratings being estimated. | 1v1 |
| `pass_choice` (new; split from passing vision) | Choosing the best target among those he perceives, at the right moment. | Pass value added: value after the pass minus the best alternative; passes into a defended lane (turnover-prone). | Elite youth video passing 84% vs 57% (Sc15); in-game decisions 85% vs 51% (Sc16); EPV-Added −3.33 to +3.48 points per game (T3) | Ranking of perceived targets. | T: pass weight. R: passing accuracy and velocity. | 2v2 |
| `decision_speed` (keep) | Time from a decision moment (catch, help commit) to committing to an action. | Catch-to-action and trigger-to-commit times, per situation. | Team averages 2.2-2.8 s per touch and 1.8-2.6 dribbles per touch (T52, T53); experts decide faster, d = 0.96 (Sc6); 3 options slower than 2, ηp² = .47 (Sc19); within elites faster → more assists **and** turnovers (Sc15) | Commit delay. | T: patience (holding the ball by choice). Personality: impulsivity. R: none. | 1v1 |
| `advantage_recognition` (new) | Seeing and attacking a mismatch or weak link, and extending an advantage with one more pass. | Rate of targeting a size or skill mismatch when one exists vs base rate; extra-pass rate when it adds value. | No tracking number found; 5 coaching sources (C12, C15, C20, C21, C28); "attention drawn" by the most-guarded players 1.18-1.21 (T7) | Weight on the matchup's weakness when ranking options. | T: isolation rate. R: none. | 2v2 |

#### C4.4 Clock and situation

| Field (status) | Definition | Measured from play | Real-world range (source) | Effect in game | Boundary | Modes |
|---|---|---|---|---|---|---|
| `clock_awareness` (keep) | Lowering the bar for a shot as the shot and game clock run, at the right rate. | Shooting rate by official shot-clock band (24-22, 22-18, 18-15, 15-7, 7-4, 4-0) vs the optimal threshold; violations; forced late shots. | Teams shoot about 4%/s at 15 s left vs about 12%/s optimal; optimal policy ≈ +4.5 points per game; a shot opportunity about every 2.8 s (T40); bands (T22) | Shoot threshold falls with time left. | T: late-clock bonus (a tuning constant today). R: none. | 1v1 |
| `situation_awareness` (new) | Score, possessions, fouls and bonus, timeouts: 2-for-1, hold for the last shot, foul when up three, foul to stop the clock. | Share of correct calls when each situation arises (a checklist the game can detect). | No rates found (gap); rules from coaching (C12, C21, C25) | Switches the decision goal late in games. | T: none. Personality: risk taking. | 1v1 (full in 5v5) |
| `transition_read` (new; split from pace) | Judging when pushing the ball has an advantage and when to pull it out. | Push rate when numbers favour him vs when they don't; transition points per push. | eFG about 60% in the first 6 s vs about 50% after (T37) | Push or set-up decision after a change of possession. | T: tempo preference (moved from pace). R: speed. | 2v2 |

#### C4.5 Rebounding and loose balls

| Field (status) | Definition | Measured from play | Real-world range (source) | Effect in game | Boundary | Modes |
|---|---|---|---|---|---|---|
| `flight_read` | (see C4.2) | | | | | |
| `rebound_position` (keep) | Picking the spot and the box-out target that maximise his rebound chance. | Positioning: rebound probability of his area at the shot; crash gain from release to rim. | Best defensive positioning >30% at the shot, best offensive about 15.8% (T45); offensive rebound rate 36% for shots inside 6 ft, 21.5% mid-range, 25.5% threes (T47) | Target spot and box-out target. | T: crash rate. R: rebounding, strength (winning the spot). | 1v1 |
| `crash_or_get_back` (new) | Deciding, at each miss, whether to crash the glass or retreat. | Crash and retreat indices; offensive rebounds vs opponent transition points. | One extra crasher: +0.17 points per missed-jumper possession; offensive rebound rate 0.09-0.46 across crash/retreat mixes (T36) | Crash or retreat at release. | T: crash weight (team strategy may set it). R: none. | 2v2 |

#### C4.6 Defence

| Field (status) | Definition | Measured from play | Real-world range (source) | Effect in game | Boundary | Modes |
|---|---|---|---|---|---|---|
| `scouting` (keep) | Using what he knows about this opponent (sag off a weak shooter, force the weak hand) and updating it during the game. | Cushion vs the opponent's shooting threat; shot mix he forces vs the opponent's usual mix. | On-ball defender sits about 0.73 of the way from carrier to basket (T7); perimeter defenders held opponents to 80-114% of expected attempts (T8); "leave the less damaging shooter" (T11) | Cushion and shading per opponent. Needs a per-opponent memory in history. | T: none. R: perimeter defence. | 1v1 |
| `off_ball_defence` (new; split from off-ball movement) | Staying attached to his man off the ball: denial, tracking cutters, seeing man and ball. | Distance from the matchup reference position (man/ball/hoop weights); cuts allowed. | Matchup weights 0.62 man, 0.11 ball, 0.27 hoop, stable after about 30 possessions (T7); "see both the man and the ball" (C11) | Off-ball spot and denial. | T: denial preference. R: speed. | 2v2 |
| `help_positioning` (keep) | Where to stand to help without losing his man. | Deviation from the matchup reference or from a "ghost" average defender. | Corner defender 12.3 ft from the corner shooter on average, and the best spot is either full help or full stay (T27); ghost deviations about 3-4 m (soccer, T10) | Help spot. | T: help eagerness. R: speed. | 2v2 |
| `help_rotation` (new; split from help positioning) | When to leave his man, who rotates to whom, recover, and "help the helper". | Rotation delay (help commits → the vacated man is covered); open shots conceded after help. | No tracking number found (gap); doubles on 4.8% of possessions, doubled handlers shot only 6.2% of the time (T28); help is the least reliably judged GPAI part (C3) | Rotation timing and target. | T: none. R: speed. | 3v3 |
| `closeout_discipline` (keep) | Arriving under control at the right distance and time, and choosing contest vs run-off. | Speed at arrival; distance at release; blow-by rate after closeouts; fouls on jump shooters. | No closeout metric with numbers found (gap); 40% open vs 32% contested three-pointers (T25); tight contests add 56% depth variance to threes (T26) | Approach speed profile and stop point. | T: contest aggression. R: speed, stopping. | 1v1 |
| `screen_coverage_read` (new; named `screen_coverage_read` in the research file, renamed in G.4 #8) | Choosing over, under, switch, trap or ice against a screen, and doing it when the scheme says "read it". | Chosen coverage vs the scouting-appropriate one; points per possession by coverage. | 270,823 screens: over 54%, under 26%, switch 14%, trap 6% (T13); trap rate 7.5% in one season (T13) | Path around the screen. | T: team scheme. R: speed, strength (fighting over). | 2v2 |
| `switch_judgement` (new) | When to switch vs stay on screens and cross-matches, and recognising the mismatch it makes. | Switches vs value change after the switch; defender entropy. | Team defensive entropy 0.395-0.574 (T7) | Switch call. | T: switch preference. R: none. | 2v2 |
| `transition_defence` (new) | Getting back, stopping the ball, matching up from the ball outward. | Largest distance from an early threat to his nearest defender in the first 5 s; time to get behind the ball. | 9.05 ft (no score) vs 9.63 ft (score); 6 → 12 ft ≈ +0.06 points allowed per possession (T36) | Retreat target and who to pick up. | T: crash weight. R: speed. | 2v2 |
| `foul_discipline` (keep) | Avoiding fouls whose cost beats their benefit (reach-ins, shooting fouls on jumpers). | Fouls per defensive action (contest, steal attempt). | About 21.8 fouls per 100 possessions in the NBA (arithmetic from T49 [inferred]); doubling lowers FG% but raises foul chance (T28) | Whether he reaches when the ball is protected. | T: gamble rate. Personality: temper. R: hands. | 1v1 |

#### C4.7 Team play (mostly 3v3 and 5v5)

| Field (status) | Definition | Measured from play | Real-world range (source) | Effect in game | Boundary | Modes |
|---|---|---|---|---|---|---|
| `spacing` (new) | Choosing a spot that keeps driving lanes open and threats spread. | Team hull area and mean distance between players; spacing breaks (two players too close). | Offence hull 42.6 m² vs defence 28.6 m², mean distance 7.25 m vs 5.68 m (T33, one amateur game); NBA example offence 452-516 ft² (T34) | Spot selection off the ball. | T: spot preferences (corner, wing). R: none. | 2v2 |
| `off_ball_offence` (new; split from off-ball movement) | When and where to cut, lift, relocate or go backdoor. | Value gained by off-ball movement (off-ball scoring-opportunity models, T32); cuts leading to shots. | Movement segments last about 2.25 s on average (T31); 8 of 29 coaching sources (C2.1) | Cut timing and route. | T: cut rate. R: speed. | 2v2 |
| `screen_read_offence` (new) | As handler: reading the coverage and using, rejecting or splitting the screen. As screener: roll, pop or slip. | Choice vs coverage; points per possession by choice. | Points per possession by scheme for top pairs: over 0-0.33, under 0.20-0.50, switch 0.38-0.91 (T13); drills (C27) | Choice after the screen. | T: pick-and-roll role weights. R: none. | 2v2 |
| `team_concepts` (new) | Knowing and following the team's principles and plays. | Share of possessions whose path matches the assigned action; deviations that lower value. | A possession loads on about 8 of 100 learned strategies (T31); tactical knowledge test 83% vs 58% (Sc16) | Adherence to the called action. | T: freelancing. R: none. | 3v3 |
| `communication` (new) | Calling screens, switches and "mine/help" in time. | Calls made before screen contact; reduction in teammates' read lag after a call. | No numbers found; touch and dyad-coupling studies are abstracts only (T38, T39); 4 coaching sources | [design] A teammate's call removes part of *your* read lag for the called event. Shown as a visible call. | T: talkativeness (personality). R: none. | 2v2 |

#### C4.8 Moved out of IQ

| Was | Goes to | How it acts | Evidence |
|---|---|---|---|
| Poise, composure | Personality: pressure response | Modifier on read lag, scan breadth and options considered when pressure is high (score, clock, crowd, a rival) | Sc17, Sc10; FM Composure, NHL Poise (G10, G21) |
| (focus, not in inventory) | Personality / state | Lapse rate; mental fatigue cuts accuracy about 6% and slows decisions about 15% | Sc12; FM Concentration (G10) |
| Shot discipline's "wants to shoot" part | Tendencies | Shoot weight | French: knowledge drives decisions (Sc16) |
| Pace's "likes to run" part | Tendencies | Tempo preference | — |

---

### T.5 Personality traits, motives and derived values (from section D)

#### Trait taxonomy

| Trait | Definition | Research construct | Measurable proxy (real world; and in ZBall play) | Real-world distribution | Source | Behavioural effect (growth; on court; off court) | Status |
|---|---|---|---|---|---|---|---|
| **Discipline** | Does the work and follows the plan when no one makes him | Conscientiousness, self-control; perseverance facet of grit | Real: NEO conscientiousness, trait self-control, coach ratings. In play: practice sessions attended and extra sessions, foul rate, adherence to his own IQ's shot choice when tired | Normal in the population; athletes higher (inactivity OR 0.82 per SD); basketball mean C 35.6/48 (n about 30) | Sutin 2016; Yang 2024 (r = .18 with performance); Larkin 2015 (grit and hours r = .32); Wolff 2019; Schild c. 2020 (about 30% more fouls in the bottom quartile) | Growth: more and better practice reps, rehab adherence, slower physical decline through upkeep. On court: fewer reach-in fouls, sticks to good shots late in games. Off court: gym, sleep, diet, punctuality | New (overlaps IQ shot and foul discipline) |
| **Composure** | Emotional steadiness when things go wrong | Emotional stability (inverse neuroticism) | Real: NEO neuroticism (reversed). In play: change in shot selection and fouls after misses, bad calls and runs; technical fouls; performance in late close games relative to his own baseline | Normal; athletes less neurotic (inactivity OR 1.18 per SD of neuroticism); champions d = 1.69 lower in one small sample; rises with age 20 to 40 | Piepiora 2021; Roberts et al. 2006; Clarke 2020 (choking tied more to self-consciousness and low C); MacGabhann 2025 (coachability) | Growth: shorter slumps, better coachability, faster rehab, less burnout. On court: less tilt after mistakes (hero shots, retaliation fouls). Off court: reaction to losing, criticism and media | New (overlaps IQ composure and poise) |
| **Drive** | How much of himself he puts into getting better and winning | Passion intensity; competitiveness; perfectionistic strivings; task orientation | Real: passion scale (both types), Sport Orientation Questionnaire competitiveness. In play: voluntary practice volume, effort plays (sprinting back, loose balls, contesting) late in blowouts | Athletes score above non-athletes on competitiveness (discriminant 1.07); task orientation sample mean 4.15/5 | Curran 2015 (practice r = .33 to .39); Kim 2025 (strivings r = .21); Gill & Dzewaltowski 1988 | Growth: the main multiplier on practice volume. On court: effort in low-value moments, hustle. Off court: extra work after losses | New |
| **Harmony** | Whether the game fits into his life or takes it over | Harmonious vs obsessive passion; low perfectionistic concerns | Real: harmonious and obsessive passion subscales; perfectionistic concerns (reversed). In play: burnout events, effort variance over a season, rumination after losses (practice quality dips) | Distinct but correlated subscales; no pro-basketball norms found | Curran 2015 (burnout r = -.53 harmonious vs +.13 obsessive; rumination .40); Hill & Curran 2016 (concerns and burnout r of .37 to .46) | Growth: protects against burnout and long slumps; low Harmony with high Drive gives fast early growth and burnout risk. On court: low Harmony means swings after losses. Off court: balance of free time (family, friends) vs nothing but the game | New |
| **Team-first** | Puts the team's result ahead of his own numbers and treats teammates well | Agreeableness and prosocial behaviour (low end: antisocial and dark-triad behaviour) | Real: agreeableness; teammate prosocial and antisocial behaviour scale. In play: pass when a teammate is more open than his own shot by his IQ's estimate, screens set, help rotations, box-outs that free a teammate | Weak individual-performance link (r = -.003); guards less agreeable than bigs (eta² .11) | Yang 2024; Abbas 2026; Al-Yaaribi & Kavussanu 2017 (cohesion r = .41 prosocial, -.36 antisocial); Bryan 2022 (aggression) | Growth: lets growth go to role skills (passing, screening, defence) when the team needs them. On court: shares the ball, does unseen work. Off court: team events, mentoring, raises cohesion; the low end lowers it | New |
| **Spotlight** | Wants to be seen and credited; rises when watched | Narcissism (grandiose), ego orientation, extraversion-dominance | Real: narcissism and ego-orientation scales. In play: shot share in close late games and on national or rival nights vs ordinary nights; effort on low-visibility plays (screens, box-outs) vs high-visibility plays | Ego orientation sample mean 3.04/5; extraverts do better with an audience [secondary] | Roberts, Woodman & Sedikides 2017; Duda & White 1992; Madigan 2020 (cheating); Bryan 2022 (narcissism and aggression r = .30) | Growth: aims growth at visible scoring skills; resists a smaller role. On court: takes big shots, rises for crowds and rivals, coasts when anonymous. Off court: media, brand, fame-led career choices | New |
| **Curiosity** | Open to new ways of playing and to learning new skills | Openness to experience; adaptability | Real: openness. In play: how fast tendencies shift after a role change; number of skill families he practises; time to settle after a trade | Openness r = .035 with performance overall but r = .27 in one basketball sample; experience goes with higher openness | Yang 2024; Abbas 2026; FM and OOTP Adaptability (game precedent) | Growth: faster gains in skills new to him, wider practice spread, quicker position change; low Curiosity specialises in strengths. On court: tries new moves (more variety). Off court: film study, travel, settling in new cities | New |

#### Career motives (what he wants)

| Motive | Definition | Real-world basis | Effect | Status |
|---|---|---|---|---|
| **Winning** | Weight on team success | SOQ win orientation; Basketball GM "W"; OOTP Desire for Winner | Takes less money or minutes for a contender; morale falls with losing (OOTP manual) | New |
| **Money** | Weight on pay | OOTP Greed (morale tied to own stats [community]); Basketball GM "$" | Contract demands; leaves for pay | New |
| **Belonging** | Weight on staying with his team, city or people | FM and OOTP Loyalty; Basketball GM "L" | Hometown discounts; upset when friends are traded | New |

Fame is left out on purpose: it is Spotlight's career face, and a separate Fame motive would mix two layers (design proposal).

#### Values derived from traits (computed, not stored as base traits)

| Derived value | Built from (design proposal) | Why derived | Source |
|---|---|---|---|
| Coachability | Discipline +, Composure +, Curiosity +, Spotlight - | Research defines it as willingness plus ability to act on feedback, correlated with C and N | MacGabhann 2025 |
| Mental toughness | Composure +, Drive +, Discipline +, plus experience and a trainable component | About 50% heritable but trainable (SMD 0.80) | Lin 2017; Stamatis 2020 |
| Leadership (per role: task, motivational, social, external) | Task: Discipline + Team-first + IQ + tenure. Motivational: Drive + Spotlight (extraversion side). Social: Team-first + Harmony. External: Spotlight + Composure | Four separate roles; leaders are not always captains; FM bases influence on leadership, tenure and personality | Fransen 2014; FM manual |
| Burnout risk | Drive + low Harmony + low Composure + load | Strongest predictors are obsessive passion and perfectionistic concerns | Curran 2015; Hill & Curran 2016 |
| Rehab adherence | Discipline + Composure | Adherence r = .54 with return to play | Ivarsson 2017 |

---

## Stats catalogue (from section E)

Moved here from E.4 unchanged. Tags point to the merged Sources as "E tag".

### E.4.1 Box score (counting stats)

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| MP | Minutes played | sum of on-court time | Rec | On-court intervals (substitution events) | BR-G, FIBA 3.1 |
| PTS | Points | 2·2PM + 3·3PM + FTM | Now | | BR-G |
| FGM / FGA | Field goals made / attempted. A FGA is a live ball shot, thrown or tipped toward the basket "in an attempt to score". A controlled tip-in counts as FGA and offensive rebound. A player fouled while shooting gets no FGA unless the shot goes in. | count | Now (tip rule: Rule) | Shot event with "fouled in act" and "tip" flags | FIBA 2.1 |
| 2PM / 2PA, 3PM / 3PA | Two- and three-point field goals | count | Now | | BR-G |
| FTM / FTA | Free throws | count | Now | | BR-G |
| ORB / DRB / TRB | Controlled recovery of a live ball after a missed FGA or last FTA. Offensive if the shooting team keeps it, defensive if the other team gains it. | count | Now | | FIBA 4.1 |
| Team rebound | Rebound credited to the team, e.g. ball goes out of bounds after a miss before anyone controls it | count | Rec | Rebound window outcome "out of bounds" | FIBA 4.1 |
| AST | "A pass that leads directly to a team-mate scoring." Only the last pass counts. Counts if the receiver is fouled shooting and makes at least one FT. After dribbles it counts only if the shooter "does not need to beat their defender". | count | Rule | Pass → touch → shot/FT link; dribbles; seconds; "beat defender" flag | FIBA 6.1 |
| STL | Awarded when a defender's actions "cause an opposing player to commit a turnover". Must involve touching the ball, not necessarily controlling it. | count | Now (contact rule: Rec) | Ball-contact event linked to the turnover | FIBA 7.1 |
| BLK | Defender contacts the ball "appreciably" to alter the flight of a FGA, and the shot is missed | count | Rec | Ball-contact event during shot flight | FIBA 8.1 |
| TOV | "A mistake by an offensive player or team that results in the defensive team gaining possession" | count | Now | Add type (bad pass, lost ball, offensive foul, travel, out of bounds, clock violation) | FIBA 5.1 |
| Live / dead-ball TOV | Live-ball turnovers (steals) let play continue; dead-ball turnovers stop it. Live-ball ones are "considered much more valuable" to the defence. | count by type | Rec | Turnover type | NC-BOX |
| PF | Personal fouls committed | count | Now | Foul type | BR-G |
| FD (fouls drawn) | "Whenever a player is fouled, a foul drawn is credited to that player" | count | Rec | Foul event with fouled player | FIBA 9.1 |
| +/- | "The team's net points during the time the player was on the court" | Σ(team pts − opp pts) while on court | Rec; 1v1: equals game margin | On-court intervals | FIBA 3.12, BR-G |
| GS, G | Games started, games played | count | Rec | Lineup at tip | BR-G |
| Double-double etc. | Ten or more in two (three) of PTS, TRB, AST, STL, BLK | derived | Rec | | common usage (no source opened; label as convention) |

### E.4.2 Shooting splits and shot-level stats

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| FG%, 2P%, 3P%, FT% | | made / attempted | Now | | BR-G |
| eFG% | Credits threes for the extra point | (FG + 0.5·3P) / FGA | Now | | BR-G |
| TS% | Includes free throws | PTS / (2·TSA), TSA = FGA + 0.44·FTA | Now | | BR-G |
| Exact TS% [Design] | Same idea, but the game counts real shooting trips instead of the 0.44 estimate | PTS / (2·(FGA + FT trips that were not and-ones)) | Rec | FT trip id and cause | adapted from BR-G |
| PPS / PSA | Points per shot attempt, counting free-throw points (unlike eFG%) | PTS / FGA (CTG's exact trip handling not stated) | Now | | CTG-SHOT |
| FTr | Free throws per field-goal attempt (also a Four Factor) | FT / FGA (Four Factors); FTA / FGA is the common "rate" form, not on the pages I read | Now | | BR-4F |
| 3PAr | Share of attempts from three | 3PA / FGA | Now | | not in BR-G glossary; convention |
| Shot zones (CTG) | Rim: within 4 ft. Short mid: 4 to 13.75 ft. Long mid: twos beyond 13.75 ft. Corner three. Non-corner three, with heaves removed. | FGA, FG% and share by zone | Now (zones may need remapping) | Shot (x, y), distance | CTG-LOC |
| Heaves | Long shots near the end of the shot or game clock, removed from player shooting | rule on distance and clock | Rule | Shot clock and game clock at release | CTG-SHOT |
| Catch-and-shoot / pull-up | Catch-and-shoot: jump shot beyond 10 ft with no dribble before it. Pull-up: beyond 10 ft after one or more dribbles. | FGA, FG%, PTS by type | Rec | Dribbles in the touch before the shot | NBA-G (names), definitions as quoted in ZBall brief 3 from NBA tracking |
| Closest-defender bands | Very tight 0–2 ft, tight 2–4 ft, open 4–6 ft, wide open 6+ ft | FGA, FG% by band | Now (contest recorded) / Rec (distance in metres) | Nearest defender hand-to-ball distance at release | MINT (third-party restatement of NBA bands) |
| Contested shot (tracking) | Closest defender within 3.5 ft | count, FG% | Now | | NBA-G |
| %UAST / %AST | Share of made field goals that were not (were) assisted | FGM unassisted / FGM | Rec | Assist link | GL-G |
| %PTS by source | Share of a player's points from threes, free throws, fast breaks, off turnovers, in the paint | part / PTS | Rec | Possession start type; shot zone | GL-G |
| Points in the paint | Points from a FGM that "originates inside the restricted area" (FIBA wording) | Σ | Now | | FIBA 3.2 |
| Shot clock / touch time / dribble splits | Shooting split by time left on shot clock, seconds held, dribbles taken | FG% by bucket | Rec | Shot clock; touch start; dribbles | NBA tracking splits exist; bucket edges not read (gap) |
| Make-entry stats (arc, entry angle, depth, left-right) | Where the ball enters the rim | mean, spread | Rec (physics knows exactly) | Ball state at rim plane | RB-FG |

### E.4.3 Rate and efficiency stats (player)

All "Tm MP / 5" terms become "Tm MP / N". [Design] In ZBall, "Poss" can be counted exactly (section 4.4), so use counted
possessions where the formula estimates them.

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| USG% | Share of team plays a player uses while on court | 100·((FGA + 0.44·FTA + TOV)·(Tm MP / 5)) / (MP·(Tm FGA + 0.44·Tm FTA + Tm TOV)) | Rec; 1v1: always 100% | MP, team totals | BR-G |
| USG% (NBA form) | | (FGA + possession-ending FTA + TO) / POSS | Rec (exact) | Possession end cause | NBA-G |
| AST% | Share of teammate field goals assisted while on court | 100·AST / (((MP / (Tm MP / 5))·Tm FG) − FG) | Rule; 1v1: none | Assist rule; MP | BR-G |
| AST ratio | Assists per 100 possessions used | AST·100 / POSS | Rule | | GL-G |
| AST/TO | | AST / TOV | Rule | | GL-G |
| TOV% | Turnovers per 100 plays | 100·TOV / (FGA + 0.44·FTA + TOV) | Now | | BR-G |
| ORB% | Share of available offensive rebounds grabbed while on court | 100·(ORB·(Tm MP / 5)) / (MP·(Tm ORB + Opp DRB)) | Rec | MP | BR-G |
| DRB% | | 100·(DRB·(Tm MP / 5)) / (MP·(Tm DRB + Opp ORB)) | Rec | MP | BR-G |
| TRB% | | 100·(TRB·(Tm MP / 5)) / (MP·(Tm TRB + Opp TRB)) | Rec | MP | BR-G |
| STL% | Share of opponent possessions ending in a steal while on court | 100·(STL·(Tm MP / 5)) / (MP·Opp Poss) | Rec | MP, possessions | BR-G |
| BLK% | Share of opponent two-point attempts blocked while on court | 100·(BLK·(Tm MP / 5)) / (MP·(Opp FGA − Opp 3PA)) | Rec | Block rule | BR-G |
| Per 36 / per game | | stat / MP·36; stat / G | Rec | | BR-G |
| Per 100 possessions [Design: preferred unit] | Comparable across 1v1, 2v2 and 5v5 and across game lengths | stat / Poss·100 | Rec | Possessions | GL-G (AST ratio uses it) |
| Floor% | Share of possessions used that end in a score | ScPoss / TotPoss | Rec | | BR-RTG |
| ORtg (individual) | Points produced per 100 possessions used (Dean Oliver) | 100·PProd / TotPoss, TotPoss = ScPoss + FGxPoss + FTxPoss + TOV (full parts on the page) | Rec | | BR-RTG |
| DRtg (individual) | Points allowed per 100 possessions, built from team DRtg and the player's estimated stops | Team_DRtg + 0.2·(100·D_Pts_per_ScPoss·(1 − Stop%) − Team_DRtg) | Rec, but [Design] ZBall can replace it with matchup-based defence (4.7) | | BR-RTG (page warns it tracks team defence and favours bigs) |

### E.4.4 Possessions, team and on-court stats

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| Possessions (estimated) | Average of team and opponent estimates | 0.5·[(Tm FGA + 0.4·Tm FTA − 1.07·(Tm ORB/(Tm ORB + Opp DRB))·(Tm FGA − Tm FG) + Tm TOV) + same for Opp] | Now | | BR-G |
| Possessions (counted) [Design] | One possession per change of team control. "An Offensive Rebound does not create another possession." | count possession_start events | Rec | Possession events | GL-G |
| Pace | Possessions per 48 minutes | 48·((Tm Poss + Opp Poss) / (2·(Tm MP / 5))) | Rec | | BR-G |
| ORtg / DRtg / NetRtg (team or on-court) | Points scored / allowed per 100 possessions; net = ORtg − DRtg | 100·PTS / Poss | Rec | On-court possessions | NBA-G |
| Points per possession | | PTS / Poss | Rec | | FIBA 3.13 |
| Four Factors | Shooting eFG% (weight ~40%), TOV% (~25%), ORB% / DRB% (~20%), FT/FGA (~15%), each for offence and defence | eFG% = (FG + 0.5·3P)/FGA; TOV% = TOV/(FGA + 0.44·FTA + TOV); ORB% = ORB/(ORB + Opp DRB); FT/FGA | Now | | BR-4F |
| On/off | Team performance per 100 possessions with the player on, minus with him off. CTG excludes players under 100 minutes from percentiles. | On − Off per 100 | Rec; 1v1 and fixed 2v2: no meaning (never off) | On-court intervals, bench | CTG-ONOFF |
| Second-chance points | Points after an offensive rebound, before the opponent regains possession | Σ | Rec | Possession event chain | FIBA 3.5 |
| Points off turnovers | Points in the possession after an opponent turnover | Σ | Rec | Possession start type | FIBA 3.3 |
| Fast-break points | FIBA lists the heading without a definition; NBA: points "while on a fast break" | Σ | Rule ([Design] e.g. shot within a set time of gaining possession, before the defence has N players behind the ball) | Possession start time; defender positions | FIBA 2.4, GL-G |
| Bench points | Points by non-starters | Σ | Rec (5v5) | | FIBA 3.6 |
| Lead changes, ties, largest lead, largest run | | count / max | Now | Score timeline | FIBA 3.7–3.10 |
| Lineup stats | Any of the above for a set of N players together | per 100 | Rec (meaningful from 3v3) | On-court intervals | NBA lineup pages (not opened; convention) |
| APM / RAPM | Regress stint point margins on +1 / −1 / 0 player indicators; ridge penalty shrinks coefficients toward 0. Results depend on the penalty λ, which must be reported. | β̂ = argmin ‖Y − α − Xβ‖² + λ‖β‖² | Rec; useless with fixed lineups | Stints (lineup intervals) and their margins | STAN-RAPM, TERNER |

### E.4.5 All-in-one and composite stats

These are weightings of box-score stats. All are computable once 4.1 is complete. [Design] Show one simple composite to
players and keep the others for a "deep stats" view; label all of them as estimates.

| Stat | Definition | Formula | Measurable | Source |
|---|---|---|---|---|
| Game Score | Single-game score on a points-like scale | PTS + 0.4·FG − 0.7·FGA − 0.4·(FTA − FT) + 0.7·ORB + 0.3·DRB + STL + 0.7·AST + 0.7·BLK − 0.4·PF − TOV | Rule (needs AST, BLK) | BR-G |
| EFF (FIBA) | FIBA's recommended efficiency | PTS − (FGA − FGM) − (FTA − FTM) + REB + AST − TO + ST + BS | Rule | FIBA 3.11 |
| P-VAL (FIBA 3x3) | 3x3 player value | P-VAL = S-VAL + BS + KAS + BZR − TO + REB/2; S-VAL ("shooting efficiency") = points × (points / shots attempted) | Rule (needs key assists, buzzer beaters) | FIBA3 |
| PER | Hollinger's per-minute rating, pace-adjusted and scaled so league average = 15 | uPER = (1/MP)·[3P + (2/3)·AST + (2 − factor·(tmAST/tmFG))·FG + FT·0.5·(1 + (1 − tmAST/tmFG) + (2/3)·tmAST/tmFG) − VOP·TOV − VOP·DRB%·(FGA − FG) − VOP·0.44·(0.44 + 0.56·DRB%)·(FTA − FT) + VOP·(1 − DRB%)·(TRB − ORB) + VOP·DRB%·ORB + VOP·STL + VOP·DRB%·BLK − PF·((lgFT/lgPF) − 0.44·(lgFTA/lgPF)·VOP)]; factor = 2/3 − (0.5·lgAST/lgFG)/(2·lgFG/lgFT); VOP = lgPTS/(lgFGA − lgORB + lgTOV + 0.44·lgFTA); DRB% = (lgTRB − lgORB)/lgTRB; aPER = (lgPace/tmPace)·uPER; PER = aPER·15/lg_aPER | Rule; needs a league (bots) for the lg_ terms | BR-PER |
| PIE | Player's positive minus negative box stats as a share of all players' totals in the games he played | long formula on page (only summary read) | Rule | GL-G |
| Win Shares | OWS = marginal offence / marginal points per win; marginal offence = PProd − 0.92·lgPPP·offensive possessions; marginal points per win = 0.32·lgPPG·(tmPace/lgPace); DWS from DRtg | | Rule; needs a league and a season | BR-WS |
| BPM / VORP | Box Plus/Minus: points per 100 possessions above league average; VORP: value over replacement | method page could not be read (gap) | Rule | BR-G |
| Hustle points (2015 pilot) | Contested 2 = 0.1, contested 3 = 0.15, deflection = 0.25, loose ball = 0.5, charge = 1.75 points | weighted sum | Rec | GRANT |

### E.4.6 Passing and playmaking (tracking)

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| Passes made | Total passes per game | count | Rec | Pass event | NBA-G |
| Potential assists | "A pass by a player to a teammate who attempts a shot within one dribble of receiving the ball" | count | Rec | Pass → shot link, dribbles | NBA-G, SI-PA |
| Assist conversion [Design name] | Share of potential assists that become assists | AST / potential AST | Rec | | derived from NBA-G |
| Secondary (hockey) assist | Pass to a teammate who records an assist within one second, without dribbling | count | Rec | Pass chain | NBA-G |
| Assist points created | Points created by a player's assists | Σ points of assisted makes | Rec | | NBA-G |
| FT assist | Pass to a player fouled shooting who makes at least one FT | count | Rec | | FIBA 6.1 (NC-BOX notes the NBA box score does not record these) |
| Key assist (3x3) | Used in P-VAL; definition not on the page read | | Rule | | FIBA3 (gap) |
| Pass types and completion [Design] | Chest, bounce, overhead, lob, skip, kick-out, entry; completed, deflected, intercepted, out of bounds | count, % | Rec | Pass type and outcome | Design (supports the passing ratings in section A) |
| Passing creation quality | Quality of chances created by passing, whether or not the teammate scores | mean reference make chance × shot value of shots from his passes | Rec | Pass → shot link and shot chance | BBI (concept); formula is [Design] |
| Box creation | Estimated open shots created for teammates by drawing attention, from box score only | proprietary | No need: ZBall can measure gravity directly (4.9) | | BBI |
| Bad-pass turnovers | Turnovers by pass | count | Rec | Turnover type | NC-BOX (types) |

### E.4.7 Defence and hustle

The NBA hustle stats were first piloted at the 2015 Summer League and first published for the 2016 playoffs (GRANT, NBC).
None of the pages I opened say how they are collected; their definitions imply a judgement by an observer, which a physics
game can replace with an exact rule.

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| Deflections | Defender gets a hand on the ball on a non-shot attempt | count | Rec | Ball-contact event with ball state ≠ shot | NBA-G |
| Loose balls recovered | Gains sole possession of a live ball neither team controls | count | Rec | Loose-ball state and who secures it | NBA-G |
| Charges drawn | Defender draws an offensive (charging) foul | count | Rec | Foul type | NBA-G |
| Contested shots (hustle) | Defender "closes out and raises a hand" before release | count (2s and 3s) | Rule ([Design] hand height above shoulder and moving toward shooter within 1.07 m at release) | Defender hand height, velocity | NBA-G |
| Contested shot (tracking) | Closest defender within 3.5 ft | count | Now | | NBA-G |
| Opponent FG% / DIFF% | Opponents' FG% when defended by the player, minus their normal FG% ("a good defensive number will be negative") | DIFF% = FG% − DFG% | Rec | Matchup (who guards whom) | GL-G |
| Defended at rim (DFGM, DFGA, DFG%) | Shots where a defender is within 5 ft of the basket and 5 ft of the shooter | count, FG% | Rec | Defender positions at release | WIKI-PT, NBA-G |
| Rim deterrence | How a player's presence changes opponents' rate of attacking the rim | role-adjusted rim FGA rate on vs off | Rec (5v5) | Shot zones, on-court | BBI |
| Points against / matchup points | Points scored by players while guarded by a given defender | Σ | Rec | Matchup per possession | TERNER (Franks et al. 2015) |
| Matchup difficulty | How hard a defender's assignments are, from the usage and impact of players guarded | weighted mean of opponents' usage/impact | Rec | Matchup | BBI |
| Defensive versatility | How evenly defensive time is spread across positions (most versatile: 20% each of five) | spread of matchup time | Rec (5v5) | Matchup, opponent role | BBI |
| Defensive pressure | Per frame, a 0–1 score for every defender–attacker pair from distance, distance relative to basket, passing lane, basket line, players between, speed difference and movement direction; matchups chosen to maximise team pressure | weighted, smoothed subscores | Rec (and [Design] bots already know their assignment) | Positions and velocities per tick (aggregate, do not store raw) | NBA-DPS |
| Screens navigated / screen defence outcome [Design] | Over, under, switch, stuck, caught | count by outcome | Rec | Screen event with defender response | Design; on-ball screens can be detected from tracking at 82% sensitivity / 80% PPV (MCQ) |
| Fouls by type | Shooting, blocking, reach, loose-ball | count | Rec | Foul type | Design |

### E.4.8 Rebounding (tracking)

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| Rebound chances | Player is closest to the ball from when it crosses below the rim until it is rebounded | count (offensive, defensive) | Rec | Rebound window with nearest player track | NBA-G |
| Deferred rebound chances | Chances where the player lets (or passes) the rebound to a teammate | count | Rec | | GL-G |
| Adjusted rebound chance % | | REB / (REB Chances − Deferred Chances) | Rec | | GL-G |
| Contested rebounds | Opponent within 3.5 ft of the rebounder; uncontested otherwise | count, % | Rec | Nearest opponent at secure | NBA-G |
| Box outs | Contact with an opponent chasing a rebound that "successfully prevented that opponent from securing the rebound" | count (off/def) | Rule | Body-contact event during rebound window | NBA-G |
| Rebounding positioning [Design] | Distance from predicted landing point when the ball comes off the rim | mean | Rec | Ball state at rim; player positions | Design; concept from BBI positioning grades |
| Putbacks | Tip-ins and quick shots after offensive rebounds | count, PPP | Rec | | NC-SYN |

### E.4.9 Movement, touches and ball handling (tracking)

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| Touches | Times a player touches and possesses the ball | count | Rec | Touch event | NBA-G |
| Front-court / elbow / post / paint touches | Touches in the front court, near the free-throw line, in the post, or inside the lane; each with FG% and points | count, FG%, PTS | Rec | Touch location | NBA-G, GL-G |
| Time of possession | Minutes holding the ball | Σ | Rec | Touch start/end | NBA-G |
| Seconds and dribbles per touch | | mean | Rec | | derived (NBA splits) |
| Drives | Attacks on the basket off the dribble in the half court; excludes plays that start near the basket, catches on the move, or drives cut off on the perimeter | count, FG%, PTS, passes, TOV | Rule (distance thresholds not on the page read) | Touch path, dribbles, half-court flag | NBA-G |
| Distance and average speed | Distance run (offence/defence split) and average speed while on court | Σ‖Δpos‖; mean speed | Rec (exact) | Per-tick position aggregates | NBA-G |
| Sprints, peak speed, accelerations [Design] | High-speed efforts | count above threshold | Rec | | Design (useful for stamina and growth) |
| Gravity | Defensive pressure a player draws above expected, on-ball and off-ball, perimeter (beyond 20 ft) and interior | mean pressure − expected | Rec (needs a pressure model and its expectation) | Pressure per pair per tick (aggregate) | NBA-ITG |
| Ball security under pressure [Design] | Turnovers and lost dribbles per touch at given pressure | rate by pressure band | Rec | Pressure at time of touch | Design |

### E.4.10 Play types (Synergy style)

Play-type *frequencies* are also tendencies (section B). Listed here only as stats.

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| Possessions by play type | Isolation, P&R ball handler, P&R roll man, spot-up, off-screen, hand-off, cut, post-up, transition, putback, miscellaneous. A possession is logged "only if it ends with a shot, turnover, or shooting foul"; it is credited to the action that finished it (a post-up kicked out to a shooter is a spot-up). | count, frequency | Rule (classify from the event chain) | Screen, hand-off, cut and post events; possession start type | NC-SYN |
| PPP by play type | Points per possession, including turnovers and made fouled shots | PTS / possessions of that type | Rule | | NC-SYN |
| P&R handler TOV rate | | TOs / (possessions + passing possessions) | Rule | | NC-SYN |
| Movement attack rate | Share of first-chance half-court scoring possessions from cuts and off-screen actions | share | Rule | | BBI |
| Isolation impact | Points above or below average for the same isolation volume | (PPP − avg PPP)·possessions | Rule | | BBI |
| Screen assists | Screens that directly lead to a teammate's made field goal | count; screen assist points | Rec | Screen event linked to shot | NBA-G, NBC |

### E.4.11 Shot quality and expected stats

| Stat | Definition | Formula | Measurable | Must record | Source |
|---|---|---|---|---|---|
| xFG% | FG% an average player would be expected to shoot on these shots. NBA inputs: shot distance, closest defender's hand-to-ball distance, relative contest height, shooter speed, velocity toward basket, rotation, hang time, tilt, head angle, share of time seeing the basket, defender pressure; separate models for jumpers and rim finishes; no shot clock, identity or score. | mean expected chance | Now (make chance recorded) — but see next row | Reference chance | NBA-XFG |
| Reference vs own chance [Design] | Reference chance = the shot model's chance for the same shot by a league-average-rated shooter with perfect (or average) timing. Own chance = with this player's ratings. | Shot difficulty = 1 − reference; skill edge = own − reference; execution = result vs own (and meter timing error) | Rec | Second chance value per shot; meter error | Design |
| FG%+ (shot-making) | FG% above expected | FG% − xFG% (NBA states 3PT FG%+ in the reverse order; fix one sign) | Now | | NBA-ITG |
| Made / missed xFG%, hardest make | Mean expected chance on makes and on misses; lowest-chance make | | Now | | NBA-ITG |
| Rao-Blackwellized FG% | Average the per-shot make probabilities (from ball entry angle, depth and left-right at the rim) instead of counting makes; it predicted second-half 3P% better (MAE 0.0572 shrunk vs 0.0790 raw) and helps most at small samples | mean P(make | entry) | Rec (ball state at rim plane) | Ball at rim | RB-FG |
| Effective shot quality / expected points per shot | League-average expected value by location and defender distance | Σ chance × value / FGA | Now | | TERNER (Chang et al. 2014; Shortridge et al. 2014) |
| Expected possession value (EPV) and EPV added | Expected points of a possession given the full state; a player's value is the EPV change of his actions vs a replacement | model | Rec (heavy; later) | State snapshots at decision points | TERNER (Cervone et al. 2016) |
| Shot satisfaction / decision value | Possession value after a shot minus the expected value had the player passed or dribbled | EPV(chosen) − EPV(alternatives) | Rec | Decision options and values | TERNER (Cervone et al.) |

### E.4.12 Situational filters

| Filter | Definition | Measurable | Source |
|---|---|---|---|
| Clutch | "The final five minutes of the fourth quarter or overtime when the score is within five points" | Now; [Design] scale minutes and margin to ZBall game length | NBA-CLUTCH |
| Garbage time | 4th quarter; margin ≥ 25 with 12–9 min left, ≥ 20 with 9–6 left, ≥ 10 after that; and two or fewer starters on court combined | Now (scale); starters rule only in 5v5 | CTG-GT |
| Heaves | Long end-of-clock shots, removed from shooting | Rule | CTG-SHOT |
| Home / away, opponent, rival, teammate | Splits | Rec | Design |
| By defender (matchup) and by opponent rating band [Design] | Splits that let a player see "how I do against strong defenders" | Rec | Design |

---

## Schema sketch (versioned JSON)

*[Design] throughout. The shape is the proposal; every number in the example is a placeholder that shows the type, not a balance value. Values of 50, 0.25, equal mix shares and the potential hints are filler. Updated on 16 December 2026 with CJ's decisions, marked **[CJ]**.*

### S.1 Rules the schema follows

1. **One record per player, the same for humans and bots** (rule 5). `identity.controller` says who controls him; nothing else changes.
2. **Every layer has its own block and its own `version`.** A layer can add keys and bump its version without touching the others. `schema_version` on the record is the version of the whole file format.
3. **Keys only grow** (rule 6). A new field is a new key with a default, filled by a migration. A key is never renamed in place or given a new meaning: it is retired in the key registry (S.3) with where its value went, and its name is never used again.
4. **Ratings and IQ are integers 0 to 99; tendencies are rates 0 to 1; personality is a percentile 1 to 99; body is in real units.** What each value means, its decision point and its numerator live once in the key registry, not in every record. **[CJ, Q1]** Each rating's registry entry carries its own `anchor_99`, still to define. **[CJ, Q5]** The IQ and personality scales are provisional until CJ decides them.
5. **Derived values are never stored as drivers**: standing reach, whether he can physically reach the rim, overall rating, personality label, coachability, leadership, burnout risk and the like are computed when needed, so their formulas can be retuned without a migration (D/F notes 3). Standing reach may be cached under `body.derived`.
6. **Observed tendencies are stored per format, with their sample size** (B notes 5; B.4.3), so the game can show "his tendency vs what he did" and growth can weigh by sample.
7. **Stats are an append-only event log plus versioned aggregates** (E notes 5). The record holds references to the logs and season aggregates per format; when a stat definition changes, aggregates are recomputed from the logs and `definitions_version` moves on.
8. **Badges are stored per player with the rule that earned them** **[CJ, Q8]**. Each badge key is in the registry with its tiers and its stated effect (the pipeline step and the parameter it changes), so nothing a badge does is hidden (G.8).
9. **Potential is stored, hints are stored, scouting knowledge is not in the prospect's record** **[CJ, Q11]**. `growth.potential` holds one randomised ceiling per rating and `growth.potential_hints` the hint the player sees for each; what a scout has learned lives in the scout's career record (G.9).
10. **State is not in the record.** Energy, mental fatigue, heat, pressure and fouls live in the game, not the player file.
11. **History holds what a career needs**: seasons, trades and other shown events, personality drift with causes, injuries with the event that caused them, and familiarity by opponent and team for `scouting` and `team_concepts` (C notes 7).

### S.2 Example player record

```json
{
  "schema_version": "1.0.0",
  "id": "plr_000042",
  "created_at": "2026-12-16",
  "identity": {"name": "Example Guard", "birth_date": "2005-03-01", "handedness": "right", "controller": "bot"},
  "body": {
    "version": 1,
    "height_cm": 200.7,
    "wingspan_cm": 211.5,
    "mass_kg": 97.1,
    "hand_length_cm": 22.6,
    "hand_width_cm": 24.1,
    "body_fat_pct": 10.0,
    "derived": {"standing_reach_cm": null}
  },
  "ratings": {
    "version": 1,
    "values": {
      "top_speed": 50, "acceleration": 50, "lateral_quickness": 50, "change_of_direction": 50, "vertical": 50,
      "jump_quickness": 50, "strength": 50, "reaction": 50, "stamina": 50, "durability": 50, "free_throw": 50,
      "three_point": 50, "mid_range": 50, "short_touch": 50, "layup": 50, "contact_finishing": 50,
      "dunking": 50, "off_dribble_shooting": 50, "moving_catch_shooting": 50, "release_quickness": 50,
      "shot_range": 50, "handle_control": 50, "handle_moves": 50, "speed_with_ball": 50, "hands": 50,
      "off_hand": 50, "pass_accuracy": 50, "pass_range": 50, "screening": 50, "post_moves": 50,
      "on_ball_defence": 50, "hands_defence": 50, "screen_navigation": 50, "post_defence": 50,
      "shot_blocking": 50, "rim_contest": 50, "box_out": 50, "rebound_securing": 50
    }
  },
  "tendencies": {
    "version": 1,
    "base": {
      "usage": 0.25, "ball_dominance": 0.25, "transition_push": 0.25, "leak_out": 0.25, "shoot_on_catch": 0.25,
      "pull_up_rate": 0.25, "zone_rim": 0.25, "zone_mid": 0.25, "three_point_rate": 0.25, "corner_pref": 0.25,
      "side_pref": 0.25, "contested_shot_willingness": 0.25, "bank_pref": 0.25, "heave_willingness": 0.25,
      "drive_on_catch": 0.25, "isolation_rate": 0.25, "pnr_handler_rate": 0.25, "drive_direction": 0.25,
      "drive_abort": 0.25, "pass_first": 0.25, "risky_pass_rate": 0.25, "lob_rate": 0.25,
      "post_entry_rate": 0.25, "post_up_rate": 0.25, "post_shoulder": 0.25, "cut_rate": 0.25,
      "relocate_rate": 0.25, "screen_set_rate": 0.25, "off_ball_screen_rate": 0.25, "offensive_crash": 0.25,
      "steal_gamble_rate": 0.25, "help_leave_rate": 0.25, "contest_rate": 0.25, "block_attempt_rate": 0.25,
      "charge_rate": 0.25, "foul_willingness": 0.25, "switch_pref": 0.25, "defensive_crash_or_leak": 0.25,
      "deny_rate": 0.25, "freelance_rate": 0.25, "early_offence_shot_rate": 0.25,
      "late_clock_creator_share": 0.25, "clutch_shot_share": 0.25
    },
    "hold_time": {"seconds_per_touch": 3.0, "dribbles_per_touch": 2.3},
    "mixes": {
      "play_type_mix": {
        "pnr_handler": 0.091, "isolation": 0.091, "transition": 0.091, "spot_up": 0.091, "hand_off": 0.091,
        "off_screen": 0.091, "cut": 0.091, "roll_man": 0.091, "post_up": 0.091, "putback": 0.091,
        "other": 0.091
      },
      "stepback_fade_mix": {"step_back": 0.25, "fadeaway": 0.25, "spin_jumper": 0.25, "none": 0.25},
      "drive_outcome_mix": {"pass": 0.333, "shot": 0.333, "reset": 0.333},
      "finish_type_mix": {"dunk": 0.25, "layup": 0.25, "floater": 0.25, "hook": 0.25},
      "layup_package_mix": {
        "standard": 0.167, "euro_step": 0.167, "hop_step": 0.167, "spin": 0.167, "reverse": 0.167,
        "step_through": 0.167
      },
      "dribble_move_mix": {
        "crossover": 0.167, "between_legs": 0.167, "behind_back": 0.167, "hesitation": 0.167, "spin": 0.167,
        "in_and_out": 0.167
      },
      "triple_threat_mix": {"jab": 0.25, "pump_fake": 0.25, "shoot": 0.25, "drive": 0.25},
      "post_move_mix": {
        "back_down": 0.125, "face_up": 0.125, "hook": 0.125, "fade": 0.125, "drop_step": 0.125,
        "up_and_under": 0.125, "spin": 0.125, "shimmy": 0.125
      },
      "roll_pop_slip_mix": {"roll": 0.333, "pop": 0.333, "slip": 0.333},
      "transition_lane_mix": {"corner": 0.5, "rim": 0.5}
    },
    "sensitivities": {"heat_sensitivity": 50, "matchup_sensitivity": 50, "score_risk_sensitivity": 50},
    "observed": {
      "1v1": {
        "isolation_rate": {"rate": 0.61, "n": 412},
        "pull_up_rate": {"rate": 0.48, "n": 233}
      },
      "2v2": {
        "pnr_handler_rate": {"rate": 0.37, "n": 198}
      }
    }
  },
  "iq": {
    "version": 1,
    "values": {
      "scan_breadth": 50, "offensive_read_lag": 50, "defensive_read_lag": 50, "tracking_capacity": 50,
      "pattern_recognition": 50, "anticipation": 50, "fake_resistance": 50, "block_read": 50,
      "contest_read": 50, "drive_read": 50, "flight_read": 50, "shot_selection": 50, "self_knowledge": 50,
      "pass_choice": 50, "decision_speed": 50, "advantage_recognition": 50, "clock_awareness": 50,
      "situation_awareness": 50, "transition_read": 50, "rebound_position": 50, "crash_or_get_back": 50,
      "scouting": 50, "off_ball_defence": 50, "help_positioning": 50, "help_rotation": 50,
      "closeout_discipline": 50, "screen_coverage_read": 50, "switch_judgement": 50, "transition_defence": 50,
      "foul_discipline": 50, "spacing": 50, "off_ball_offence": 50, "screen_read_offence": 50,
      "team_concepts": 50, "communication": 50
    }
  },
  "personality": {
    "version": 1,
    "traits": {
      "discipline": 50, "composure": 50, "drive": 50, "harmony": 50, "team_first": 50, "spotlight": 50,
      "curiosity": 50
    },
    "motives": {"winning": 50, "money": 50, "belonging": 50},
    "history": [
      {
        "season": "2026-27",
        "day": 41,
        "key": "composure",
        "delta": 2,
        "cause": {"type": "mentor", "ref": "plr_000007"}
      }
    ]
  },
  "badges": {
    "version": 1,
    "earned": [
      {
        "key": "example_badge",
        "tier": 1,
        "earned_on": {"season": "2026-27", "day": 20},
        "rule_ref": "registry: badges.example_badge"
      }
    ]
  },
  "growth": {
    "version": 1,
    "potential": {
      "top_speed": 50, "acceleration": 50, "lateral_quickness": 50, "change_of_direction": 50, "vertical": 50,
      "jump_quickness": 50, "strength": 50, "reaction": 50, "stamina": 50, "durability": 50, "free_throw": 50,
      "three_point": 50, "mid_range": 50, "short_touch": 50, "layup": 50, "contact_finishing": 50,
      "dunking": 50, "off_dribble_shooting": 50, "moving_catch_shooting": 50, "release_quickness": 50,
      "shot_range": 50, "handle_control": 50, "handle_moves": 50, "speed_with_ball": 50, "hands": 50,
      "off_hand": 50, "pass_accuracy": 50, "pass_range": 50, "screening": 50, "post_moves": 50,
      "on_ball_defence": 50, "hands_defence": 50, "screen_navigation": 50, "post_defence": 50,
      "shot_blocking": 50, "rim_contest": 50, "box_out": 50, "rebound_securing": 50
    },
    "potential_hints": {
      "top_speed": "has_potential", "acceleration": "has_potential", "lateral_quickness": "has_potential",
      "change_of_direction": "has_potential", "vertical": "has_potential", "jump_quickness": "has_potential",
      "strength": "has_potential", "reaction": "has_potential", "stamina": "has_potential",
      "durability": "has_potential", "free_throw": "has_potential", "three_point": "has_potential",
      "mid_range": "has_potential", "short_touch": "has_potential", "layup": "has_potential",
      "contact_finishing": "has_potential", "dunking": "has_potential",
      "off_dribble_shooting": "has_potential", "moving_catch_shooting": "has_potential",
      "release_quickness": "has_potential", "shot_range": "has_potential", "handle_control": "has_potential",
      "handle_moves": "has_potential", "speed_with_ball": "has_potential", "hands": "has_potential",
      "off_hand": "has_potential", "pass_accuracy": "has_potential", "pass_range": "has_potential",
      "screening": "has_potential", "post_moves": "has_potential", "on_ball_defence": "has_potential",
      "hands_defence": "has_potential", "screen_navigation": "has_potential", "post_defence": "has_potential",
      "shot_blocking": "has_potential", "rim_contest": "has_potential", "box_out": "has_potential",
      "rebound_securing": "has_potential"
    },
    "iq_potential": {"speed": 50, "knowledge": 50},
    "peak_age_offset_years": 0.0,
    "ageing_speed": 1.0,
    "load": {"acute": 0.0, "chronic": 0.0, "rest_days_since_last_game": 2},
    "practice_log_ref": "log/practice/plr_000042",
    "injury_history": [
      {"season": "2026-27", "day": 12, "part": "ankle", "days_missed": 9, "cause_event": "evt_000913"}
    ]
  },
  "stats": {
    "definitions_version": "stats-1.0.0",
    "event_log_refs": ["log/games/g_000311", "log/games/g_000318"],
    "aggregates": {
      "2026-27": {
        "2v2": {"games": 24, "possessions": 1290, "minutes": 410.5, "pts": 312, "fga": 251, "fgm": 118}
      }
    }
  },
  "history": {
    "seasons": [
      {"season": "2026-27", "team": "team_003", "format": "2v2", "age": 21}
    ],
    "familiarity": {
      "opponents": {
        "plr_000017": {"games": 6, "possessions": 140}
      },
      "teams": {
        "team_003": {"games": 24, "possessions": 1290}
      }
    },
    "events": [
      {"season": "2026-27", "day": 30, "type": "trade", "from": "team_001", "to": "team_003"}
    ]
  }
}
```

### S.3 Key registry (one file for the whole game)

The registry is what makes rule 6 checkable. Every key a player record can hold is listed with the version it was added in and its meaning; retired keys are listed with where their values went. The `retired` list below covers every change this report makes to today's inventory. `dunking` is not retired: CJ kept it as a rating (Q9). Tendencies set per bot type are retired in favour of per-player tendencies (Q4).

```json
{
  "schema_version": "1.0.0",
  "fields": {
    "ratings.three_point": {"added_in": "1.0.0", "scale": "0-99", "anchor_99": "to define (CJ, Q1)", "meaning": "see report T.2"},
    "ratings.dunking": {
      "added_in": "1.0.0", "scale": "0-99", "anchor_99": "to define (CJ, Q1)",
      "meaning": "dunk execution in space and through traffic; reach, vertical and hand size set whether he gets to the rim (CJ, Q9)"
    },
    "ratings.off_dribble_shooting": {
      "added_in": "1.0.0", "scale": "0-99", "anchor_99": "to define (CJ, Q1)",
      "previous_name_in_research": "shooting_in_motion (part A), split (CJ, Q10)"
    },
    "ratings.moving_catch_shooting": {
      "added_in": "1.0.0", "scale": "0-99", "anchor_99": "to define (CJ, Q1)",
      "previous_name_in_research": "shooting_in_motion (part A), split (CJ, Q10)"
    },
    "badges.example_badge": {
      "added_in": "1.0.0",
      "tiers": "to define (CJ, Q8)",
      "earned_by": "a stated rule on visible stats or ratings",
      "effect": {"step": "execute", "parameter": "a named engine parameter", "change": "stated on the badge card"}
    },
    "growth.potential_hints": {
      "added_in": "1.0.0",
      "values": ["a_real_talent", "has_potential", "seems_lacking"],
      "wording": "to define (CJ, Q11)"
    },
    "tendencies.base.shoot_on_catch": {
      "added_in": "1.0.0", "scale": "rate 0-1",
      "decision_point": "perimeter catch with no defender within about 4 ft",
      "numerator": "shots without a dribble"
    },
    "iq.screen_coverage_read": {"added_in": "1.0.0", "scale": "0-99 anchored", "previous_name_in_research": "screen_navigation (part C)"}
  },
  "retired": {
    "iq.poise": {
      "retired_in": "1.0.0", "migrate_to": "personality.traits.composure",
      "rule": "seed the trait from the old value"
    },
    "iq.composure": {
      "retired_in": "1.0.0", "migrate_to": "personality.traits.composure",
      "rule": "seed the trait from the old value"
    },
    "iq.shot_discipline": {"retired_in": "1.0.0", "migrate_to": "iq.shot_selection"},
    "iq.passing_vision": {
      "retired_in": "1.0.0",
      "migrate_to": ["iq.scan_breadth", "iq.pass_choice"]
    },
    "iq.pace": {
      "retired_in": "1.0.0",
      "migrate_to": ["tendencies.base.transition_push", "iq.transition_read"]
    },
    "iq.off_ball_movement": {
      "retired_in": "1.0.0",
      "migrate_to": ["iq.off_ball_offence", "iq.off_ball_defence"]
    },
    "ratings.steal": {
      "retired_in": "1.0.0",
      "migrate_to": ["ratings.hands_defence", "iq.anticipation", "tendencies.base.steal_gamble_rate"]
    },
    "ratings.block": {
      "retired_in": "1.0.0",
      "migrate_to": ["ratings.shot_blocking", "ratings.rim_contest", "iq.block_read", "tendencies.base.block_attempt_rate"]
    },
    "ratings.perimeter_defence": {
      "retired_in": "1.0.0",
      "migrate_to": ["ratings.on_ball_defence", "iq.closeout_discipline"]
    },
    "ratings.rebounding": {
      "retired_in": "1.0.0",
      "migrate_to": ["ratings.box_out", "ratings.rebound_securing", "iq.rebound_position"]
    },
    "ratings.close_shots": {
      "retired_in": "1.0.0",
      "migrate_to": ["ratings.layup", "ratings.short_touch", "ratings.contact_finishing"]
    },
    "ratings.ball_handling": {
      "retired_in": "1.0.0",
      "migrate_to": ["ratings.handle_control", "ratings.handle_moves", "ratings.speed_with_ball"]
    },
    "ratings.quickness": {
      "retired_in": "1.0.0",
      "migrate_to": ["ratings.acceleration", "ratings.lateral_quickness", "ratings.change_of_direction"]
    },
    "bot_type.tendencies": {
      "retired_in": "1.0.0", "migrate_to": "tendencies (per player)",
      "rule": "each existing bot keeps its bot type's current values as his own starting values; after that only his own play moves them"
    },
    "tendencies.patience": {"retired_in": "1.0.0", "migrate_to": "tendencies.base.hold_time"},
    "tuning.long_two_penalty": {
      "retired_in": "1.0.0",
      "migrate_to": ["tendencies.base.zone_mid", "iq.shot_selection"]
    },
    "tuning.late_clock_bonus": {"retired_in": "1.0.0", "migrate_to": "shared context function"},
    "tuning.smother_respect": {
      "retired_in": "1.0.0",
      "migrate_to": ["iq.contest_read", "tendencies.base.contested_shot_willingness"]
    },
    "tuning.attack_weight": {"retired_in": "1.0.0", "migrate_to": "tendencies.mixes.drive_outcome_mix"},
    "tuning.drive_commitment": {"retired_in": "1.0.0", "migrate_to": "tendencies.base.drive_abort"}
  }
}
```

### S.4 How 5v5 and careers fit without repurposing anything

| Later need | What is added | What stays untouched |
|---|---|---|
| 5v5 | Nothing in the player record: every 5v5 field (screens, help, switches, team play) already exists. New `observed["5v5"]` and `aggregates[...]["5v5"]` blocks appear as games are played | All existing keys |
| 3v3 lineups and substitutions | Lineup and on-court stints in the event log; plus-minus family in aggregates (E.7) | Player blocks |
| Team chemistry | A team record reading players' `team_first`, `discipline` and leadership roles (D/F notes 8) | Personality keys |
| Coaching and schemes | A team scheme record; `switch_pref` and `team_concepts` read it | Tendency and IQ keys |
| A new skill, trait or tendency | A new key in the right block, a registry entry, a migration that sets its default, a version bump for that block | Every other key |
| Draft scouting **[CJ, Q11]** | A scouting record in the scouting player's career save: per prospect, what has been revealed so far and what it cost | Prospect records |
| New badges **[CJ, Q8]** | A new badge key in the registry with its tiers, earning rule and stated effect | Existing badge keys |
| A new stat | A new event type or field in the log, a new stat definition, a `definitions_version` bump and a recompute | Old event types |

---

## Decisions and open questions

CJ answered all 13 questions on 16 December 2026. Each question keeps the options the research found and its recommendation, then CJ's decision and its status. Two questions stay open (Q5 and Q7, deferred by CJ). The research recommendations are opinions [Design]; CJ's decisions are what the rest of this report now follows.

**Still to define:** the 99 anchor for each rating (Q1); the size and target of the push towards high-level stats for a human-controlled player (Q3); how a brand-new player's tendencies start before he has played (Q4); the badge list and tiers (Q8); scouting resources and the potential hint wording (Q11).

### Q1. What does 99 mean for speed, strength and the other physical ratings?

Rule 2 says 99 is the best human ever measured, but for sprint speed and strength the best humans measured are track athletes and lifters, not basketball players (A.6).

- **(a) Human record = 99.** Pure rule 2. Nearly all basketball players then sit in a narrow band well below 99, and differences between pros are hard to see.
- **(b) Best basketball player measured = 99**, with the human records written down as off-scale reference points.
- **(c) Two scales**: human record for physical, basketball best for skills.

**Research recommendation: (b).** It keeps one meaning across all ratings ("the best basketball player measured"), spreads pros across the scale, and still lets amateurs and pros share it. It is a change to the wording of rule 2, so it is your call.

**CJ decided (16 December 2026):** The meaning of 99 is defined per rating and will vary from stat to stat. Even the best real three-point shooter, who might rate 98 to 99 in some games, is not "video game good". So none of (a) to (c) as written: each rating gets its own 99 anchor in the key registry (`anchor_99`), still to define.

**Status:** Decided in principle; anchors to define.

### Q2. Where should a typical professional rotation player sit?

- **(a) About 50**, so the scale feels relative to pros.
- **(b) About 75 for skills**, with 50 a solid college or semi-pro player, so amateurs and pros share one absolute scale (A notes).

**Research recommendation: (b).**

**CJ decided (16 December 2026):** (b) About 75, with all-time greats around 95, franchise players in the 90s and veterans in the 80s.

**Status:** Decided.

### Q3. What do IQ and tendencies do for a player you control?

Rule 5 says humans and bots share one model, but a human makes his own choices (C notes 1).

- **(a) Measured only**: his IQ and tendencies are measured from his choices and grow from them.
- **(b) (a), and they drive the AI** whenever the AI controls him: off the ball, auto-play, teammates in career mode.
- **(c) (a) and (b), plus aids**, such as pass-target highlights from `scan_breadth` or shot feedback from `self_knowledge`.

**Research recommendation: (b)**, with (c) only as an optional assist, because aids give humans unequal help (G.7).

**CJ decided (16 December 2026):** (b) Measured from his own choices and data, with a push towards high-level stats (G.7). How strong the push is and what it is measured against are still to define.

**Status:** Decided; the push is to define.

### Q4. Tendencies per player, or per bot type?

Today tendencies are set per bot type, which breaks rule 5 (B notes 7; B.3.3).

- **(a) Per player**, with B's 8 data-driven archetypes as presets that seed a new player and then drift with play.
- **(b) Per bot type**, as now.
- **(c) Per player, but locked to the preset** (no drift).

**Research recommendation: (a).** It is the only option that lets two players with the same preset diverge, which the brief's rookie example needs.

**CJ decided (16 December 2026):** None of the options: tendencies are per player, measured from that player alone, with no presets. There will be no set roles once the true ranked ladder exists. B's 8 archetypes stay as research findings only. How a brand-new player's tendencies start before he has played is still to define; G.4 #17 proposes that personality sets them.

**Status:** Decided.

### Q5. Which scale for IQ and personality?

- **IQ**: 0 to 99 anchored to measured behaviour (read lag in ms, missed-open-teammate rate, shot value), like ratings (C6). Alternative: a percentile among pros.
- **Personality**: percentile 1 to 99 among pros, because psychology has no physical units (D3). Alternative: absolute 0 to 99 like ratings.

**Research recommendation:** IQ anchored 0 to 99; personality as a percentile. Rule 2's "absolute" wording then applies to ratings and IQ only. Please confirm.

**CJ decided (16 December 2026):** IQ is hard to put a number on; wait for more development. Both scales stay as placeholders, marked provisional, until CJ decides.

**Status:** Deferred by CJ.

### Q6. How much of personality does the player see?

- **(a) Hidden**, shown only through behaviour.
- **(b) The label** (for example "Closer") and **five bands per trait** (very low to very high), plus the cause each time a trait moves.
- **(c) Exact numbers.**

**Research recommendation: (b).** Rule 3 wants every effect visible; bands and causes make personality testable without turning it into a number to optimise (D5, D6).

**CJ decided (16 December 2026):** Ideally everything: a label for a quick view, and a full breakdown in advanced stats. So exact trait and motive values are shown in advanced stats, with the cause of each change.

**Status:** Decided.

### Q7. Is there any randomness, and where?

Rule 3 bans hidden dice on outcomes. Some noise is real and visible: perception noise (late or wrong reads, C5), release noise in the physics (A.5), injury hazard per load event (A.6 on durability).

- **(a) None at all**: injuries only from collisions the physics shows.
- **(b) Visible noise only**: perception and release noise in the physics, injury hazard tied to a shown load event, never a dice roll on a make or a steal.
- **(c) A setting** you can turn between (a) and (b).

**Research recommendation: (b)**, with (c) as an owner setting if testers ask.

**CJ decided (16 December 2026):** Needs more development before an answer. Rule 3 stands as the brief wrote it until then.

**Status:** Deferred by CJ.

### Q8. Badges or perks?

- **(a) None.**
- **(b) Discrete perks** that change behaviour, like NBA 2K badges.
- **(c) Labels derived from ratings**, like Basketball GM, that change nothing themselves (A notes).

**Research recommendation: (c).** A perk that changes physics would be a hidden effect.

**CJ decided (16 December 2026):** (b) Discrete perks that change behaviour. G.8 sets out how they stay visible under rule 3 [Design opinion].

**Status:** Decided; list and tiers to define.

### Q9. Dunking: derived or a rating?

- **(a) Derived** from standing reach, vertical and hand size, with dunks through traffic using `contact_finishing`.
- **(b) A visible dunking rating** players can grow.

**Research recommendation: (a)**, so a short player's dunk depends on his jump and reach as in reality (A.3.2).

**CJ decided (16 December 2026):** (b) A dunking rating, influenced by (a): reach, vertical and hand size. `dunking` stays a rating.

**Status:** Decided.

### Q10. Shooting in motion: one rating or two?

No public data separate off-the-dribble from on-the-move catch shooting (A notes).

**Research recommendation:** one rating now (`shooting_in_motion`); add a second key later if play shows the need, without changing the first.

**CJ decided (16 December 2026):** Split now: `off_dribble_shooting` and `moving_catch_shooting`.

**Status:** Decided.

### Q11. How is a player's potential shown?

F's growth model gives each player per-family aptitude ceilings, a peak-age offset and an ageing speed. These are stored, but showing them as numbers would reveal the future.

- **(a) Hidden.**
- **(b) A forecast range** from scouts that narrows as he plays.
- **(c) Exact ceilings.**

**Research recommendation: (b)** [Design]; it is visible and honest about uncertainty.

**CJ decided (16 December 2026):** Randomised per player. In the draft, an approximate picture based on scouting: an advanced career feature where the player spends resources to scout chosen prospects and learns more each time. In the main career, before the player has any influence, potential is randomly assigned, with roughly accurate hints for each stat such as "has potential", "seems lacking" or "a real talent" (G.9).

**Status:** Decided; scouting costs and hint wording to define.

### Q12. Shot location by role: how to fill the gap?

Part B could not compute where each archetype shoots from (rim, mid-range, corner, side, finish type), because the shot dataset with a position column is a 77 MB file that the Drive connector could not download (10 MB limit) and the direct download hosts are blocked here (B.6 gap 1). The league-wide shares are in B.1.3.

- **(a) You add the shot files** for the 2022-23 to 2024-25 seasons to the project folder; part B's method then runs in minutes.
- **(b) Accept league-wide shares** for now, with archetype presets differing only in play-type mix.
- **(c) Use what is already here**: the 2024-25 shot file in part A's work folder has player IDs but no position, and part A's play-type file has the same player IDs, so the two can be joined and each player assigned to his nearest archetype. One season only.

**Research recommendation: (c) as a quick follow-up** (no download needed), with (a) later if you want three seasons.

**CJ decided (16 December 2026):** None. Shot location should come only from how the bot chooses to play, based on its AI training, not from role data. The gap and the follow-up are removed.

**Status:** Decided: no follow-up.

### Q13. How do personality traits co-vary when a player is generated?

No trait intercorrelation values were read (D/F notes 9).

- **(a) Independent traits.**
- **(b) A small correlation table** from published Big Five intercorrelations, found in a follow-up.

**Research recommendation: (b)**, as a follow-up; use (a) until then.

**CJ decided (16 December 2026):** (a) Independent.

**Status:** Decided.

---

## Sources

One merged list of every source the five parts cite, with duplicates removed (the same page cited by two parts appears once). "Cited as" gives the part and the tag that part used, so a tag in the text can be looked up here: **A G1** is tag [G1] in section A, **C Sc2** is tag Sc2 in section C. Parts B and D/F cite by name or inline link rather than tag. Every source was opened by the part that cites it, except where the entry says otherwise (for example "abstract only" or "secondary"). Grouping is by kind of source and was done by the combiner.

### Earlier ZBall research (7)

- Earlier ZBall research (catch-and-shoot and pull-up definitions as quoted from NBA tracking): /mnt/project-files/zball-research/zball-research-all-briefs.md, brief 3. *(cited as E)*
- Hand and ball positions during dribble moves (in zball-research/zball-research-all-briefs.md). *(cited as A P: Brief 1)*
- Jumping and landing; body proportions (in zball-research/zball-research-all-briefs.md). *(cited as A P: motion briefs 3 and 6)*
- ZBall Brief 2, contested actions. Sources named there and cited here: García-Rubio et al. 2020, Morrison et al. 2022, Huyvaert et al., Pojskic et al. 2019, a boxing jab kinematics study, Fujii et al. 2014-2015, Wakatsuki & Yamada 2020, Wang et al. 2024, the DraftExpress combine database, Cabarkapa et al. 2023, a JSSM jump-shot study and the Journal of Human Kinetics first-step study. Brief 2 recorded these by name without links; those without a link here were not reopened in this run. <https://claude.ai/artifact/V5sRJtyuGPER2pUzZDTr9R> <https://pmc.ncbi.nlm.nih.gov/articles/PMC7601684> <https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321> *(cited as A P2)*
- ZBall Brief 3, in `zball-research/zball-research-all-briefs.md`. *(cited as B)*
- ZBall Brief 3, shooting and possession benchmarks; contest-noise factors from Daly-Grafstein & Bornn 2019. <https://claude.ai/artifact/RXpvDRSbFgRMQbxVN5TFUK> <https://arxiv.org/abs/1808.04871> *(cited as A P3)*
- ZBall Brief 4, athletic limits by height; its source IDs S1-S48 are listed there, for example S20 reaction time, S41 activity demands review. <https://claude.ai/artifact/AjR4yfhbdcxivTVnJYc9jN> <https://pmc.ncbi.nlm.nih.gov/articles/PMC11207928> <https://pmc.ncbi.nlm.nih.gov/articles/PMC7058381> *(cited as A P4)*

### Games and game design (95)

- 1v1Me blog, Madden 26 progression fix. <https://www.1v1me.com/blog/madden-nfl-26-franchise-mode-progression-fix> *(cited as D/F)*
- 2K attributes (fan site). <https://nba2klab.com/nba2k-attributes> *(cited as A G6)*
- 2K18 developer blog on offensive tendencies. <https://www.operationsports.com/nba-2k18-offensive-tendencies-ai-execution-motion-blog-da_czar> *(cited as B)*
- 2K26 attribute descriptions (fan site). <https://myplayer-hq.pages.dev/games/nba-2k26/attribute-descriptions> *(cited as A G5)*
- 2K26 driving layup tendency not reaching the AI. <https://www.operationsports.com/nba-2k26s-ai-refuses-to-attack-the-basket-can-it-be-fixed> *(cited as B)*
- 2K27 badge descriptions (fan site). <https://www.nba2klab.com/badge-descriptions> *(cited as A G9)*
- 2K27 badge requirements. <https://www.destructoid.com/all-nba-2k27-badge-requirements-for-every-build/> *(cited as A G11)*
- 2K27 player card (fan database). <https://www.2kratings.com/stephen-curry> *(cited as A G7)*
- 2kauction.com roster export pages for 2K20 and 2K27, the 2K24-2K26 ATD changelogs, the NLSC sim guide, Basketball GM source files and blog, Draft Day Sports reviews and Steam pages, Football Manager trait guides (FM Scout, Passion4FM), EA FC pages: links in `work/B-agent-games.md`. *(cited as B)*
- Basketball GM manual. <https://basketball-gm.com/manual/> *(cited as D/F)*
- Basketball GM manual, Player mood. <https://basketball-gm.com/manual/player-mood/> *(cited as D/F)*
- Basketball GM manual, players. <https://basketball-gm.com/manual/customization/players/> *(cited as A G24)*
- BBGM constants (composite weights). <https://raw.githubusercontent.com/zengm-games/zengm/master/src/common/constants.basketball.ts> *(cited as A G28)*
- BBGM development. <https://raw.githubusercontent.com/zengm-games/zengm/master/src/worker/core/player/developSeason.basketball.ts> *(cited as A G30)*
- BBGM game simulation. <https://raw.githubusercontent.com/zengm-games/zengm/master/src/worker/core/GameSim.basketball/index.ts> *(cited as A G29)*
- BBGM overall formula. <https://raw.githubusercontent.com/zengm-games/zengm/master/src/worker/core/player/ovr.basketball.ts> *(cited as A G26)*
- BBGM player core files (compositeRating.ts and others). <https://raw.githubusercontent.com/zengm-games/zengm/master/src/worker/core/player/> *(cited as A G27)*
- Bycer 2017, 2 red flags of problematic progression models. <https://gamedeveloper.com/design/2-red-flags-of-problematic-progression-models> *(cited as D/F)*
- Bycer 2017, How power curves impact progression. <https://gamedeveloper.com/design/the-3-ways-power-curves-impact-progression> *(cited as D/F)*
- Bycer 2017, The philosophy of grinding (Game Developer). <https://www.gamedeveloper.com/design/the-philosophy-of-grinding-and-how-to-reduce-it> *(cited as D/F)*
- CK3 wiki, Traits. <https://ck3.paradoxwikis.com/Traits> *(cited as D/F)*
- Diamond Lobby, Madden 24 dev traits. <https://diamondlobby.com/madden-24/madden-24-player-dev-trait-guide/> *(cited as D/F)*
- Draft Day Sports pages (no rating list found). <https://wolverinestudios.com/post/how-dds-pro-basketball-26-brings-players-to-life> <https://wolverinestudios.com/post/draft-day-sports-pro-basketball-26-feature-spotlight---player-archetypes> <https://www.wolverinestudios.com/post/whats-new-for-pro-basketball-22> <https://gmgames.org/draft-day-sports-pro-basketball-2022/review/> *(cited as A G32 to G35)*
- Dwarf Fortress wiki, Personality facet. <https://dwarffortresswiki.org/index.php/DF2014:Personality_facet> *(cited as D/F)*
- EA FC 26 gameplay deep dive (official). <https://www.ea.com/games/ea-sports-fc/fc-26/news/pitch-notes-fc26-gameplay-deep-dive> *(cited as A G17)*
- EA Forums, FC 25 dynamic potential. <https://forums.ea.com/discussions/fc-25-game-modes-en/dynamic-potential-completely-broken/7868238/replies/7868241> *(cited as D/F)*
- EA Forums, Madden 25 young players regressing. <https://forums.ea.com/discussions/madden-nfl-25-game-modes-en/young-dbs-regressing-at-the-end-of-season/8868967> *(cited as D/F)*
- EA Forums, NHL players regressing after good seasons. <https://forums.ea.com/discussions/nhl-franchise-discussion-en/franchise-mode---players-who-have-a-great-season-do-much-worse-next-year/9589635/replies/9589758> *(cited as D/F)*
- EA NHL attributes guide (official). <https://help.ea.com/en/articles/nhl/nhl-attributes-guide/> *(cited as A G23; C G21)*
- EA Pitch Notes, FC 25 career mode. <https://www.ea.com/en/games/ea-sports-fc/fc-25/news/pitch-notes-fc-25-career-mode-deep-dive> *(cited as D/F)*
- EA Pitch Notes, FIFA 20 career mode. <https://ea.com/news/pitch-notes-fifa-20-career-mode-deep-dive> *(cited as D/F)*
- ExpertBeacon, What is Pass IQ in NBA 2K (fan). <https://expertbeacon.com/what-is-pass-iq-in-2k/> *(cited as C G1)*
- FC 25 work rates (fan site). <https://fifauteam.com/fc-25-work-rates/> *(cited as A G22)*
- FC 26 attribute weights (fan site). <https://fifauteam.com/fc-26-attributes/> *(cited as A G18)*
- FC 26 PlayStyles (fan site). <https://www.fifplay.com/fc-26-playstyles/> *(cited as A G21)*
- FC attributes glossary (fan site). <https://www.fifplay.com/glossary/attributes/> *(cited as A G19)*
- FC player attributes / OVR (fan site). <https://www.fifplay.com/glossary/player-attributes/> *(cited as A G20)*
- FM CA weights page 2. <https://www.fmscout.com/a-guide-to-current-ability-in-football-manager.html?pg=1> *(cited as A G16)*
- FM current ability guide. <https://www.fmscout.com/a-guide-to-current-ability-in-football-manager.html> *(cited as A G14)*
- FM Scout, Understanding player attributes. <https://www.fmscout.com/a-understanding-player-attributes-fm-guide.html> *(cited as C G11)*
- FM24 attributes (fan site). <https://sortitoutsi.net/content/67538/fm24-guide-players-attributes-explained> *(cited as A G12)*
- FMInside, Football Manager player attributes. <https://fminside.net/football-manager-player-attributes> *(cited as C G10)*
- fmscout, A guide to player personalities. <https://www.fmscout.com/a-guide-to-player-personalities-football-manager.html> *(cited as D/F)*
- fmscout, Current and potential ability guide. <https://www.fmscout.com/a-football-manager-current-and-potential-ability-guide.html> *(cited as D/F)*
- Football Manager Dugout, Developing and maximising your youth intakes (FM26). <https://www.footballmanager.com/the-dugout/developing-and-maximising-your-youth-intakes-fm26> *(cited as D/F)*
- Game Developer, Sid Meier's lessons on gamer psychology (GDC 2010). <https://www.gamedeveloper.com/game-platforms/gdc-sid-meier-s-lessons-on-gamer-psychology> *(cited as D/F)*
- Game Informer 2017, Inside the dynamics of Football Manager 2018. <https://gameinformer.com/b/features/archive/2017/11/06/the-sports-desk-inside-the-dynamics-of-football-manager-2018> *(cited as D/F)*
- Game Informer 2019, Easing the grind in MyCareer. <https://gameinformer.com/preview/2019/08/21/visual-concepts-promises-to-ease-the-grind-in-mycareer> *(cited as D/F)*
- GameSpot 2023, NBA 2K24 review. <https://Www.Gamespot.com/reviews/nba-2k24-review-breaking-ankles-breaking-banks/1900-6418117/> *(cited as D/F)*
- Hoops Dynasty developer chat. <https://www.whatifsports.com/devchat/devchat.asp?chatid=61> *(cited as A G31)*
- HoopsGamers, NBA 2K19 badges guide. <https://hoopsgamers.com/nba-2k19-badges-guide-all-complete-hof-badges-skill-badges-list-badge-analysis/2> *(cited as D/F)*
- Kotaku 2018, NBA 2K19 microtransactions. <https://kotaku.com/nba-2k19-is-a-nightmarish-vision-of-our-microtransactio-1828954456> *(cited as D/F)*
- NBA 2K24 badges glossary (retirement notice). <https://nba.2k.com/2k24/myteam/badges-glossary> *(cited as C G8)*
- NBA 2K26 gameplay (official). <https://nba.2k.com/2k26/courtside-report/gameplay/> *(cited as A G3)*
- NBA 2K26 MyPLAYER builder (official). <https://nba.2k.com/2k26/courtside-report/myplayer-builder/> *(cited as A G2)*
- NBA 2K26 ratings page (official). <https://nba.2k.com/2k26/ratings/> *(cited as A G8)*
- NBA 2K27 gameplay (official). <https://nba.2k.com/2k27/features/gameplay/> *(cited as A G4)*
- NBA 2K27 MyNBA features (official). <https://nba.2k.com/2k27/features/mynba/> *(cited as D/F)*
- NBA 2K27 MyPLAYER builder (official). <https://nba.2k.com/2k27/features/myplayer-builder/> *(cited as A G1)*
- NBA-Live forums, 2K15 attributes (fan). <https://www.forums.nba-live.com/viewtopic.php?p=1758160> *(cited as C G2)*
- NBA-Live.com, fixing NBA 2K grading logic. <https://www.nba-live.com/monday-tip-off-fixing-nba-2k-grading-logic/> *(cited as E 2K-GRADE)*
- OOTP 16 manual, Player personalities. <https://manuals.ootpdevelopments.com/index.php?man=ootp16&page=player_personalities> *(cited as D/F)*
- OOTP 24 manual, Player morale. <https://manuals.ootpdevelopments.com/index.php?man=ootp24&page=player_morale> *(cited as D/F)*
- OOTP forum, Development Lab and focus (staff post). <https://forums.ootpdevelopments.com/showthread.php?p=5085213> *(cited as D/F)*
- OOTP forum, personality class thresholds. <https://forums.ootpdevelopments.com/showthread.php?p=4032461> *(cited as D/F)*
- OOTP forum, talent change randomness. <https://forums.ootpdevelopments.com/showthread.php?p=3708645> *(cited as D/F)*
- OOTP wiki, Personality ratings. <https://wiki.ootpdevelopments.com/index.php?title=OOTP_Baseball%3AImportant_Game_Concepts%2FThe_Player_Model%2FPersonality_Ratings%2FPlayer_Personalities> *(cited as D/F)*
- Operation Sports 2020, FIFA 20 progression grade. <https://operationsports.com/fifa-20-grading-the-player-progression-system> *(cited as D/F)*
- Operation Sports 2020, NBA 2K20 progression grade. <https://operationsports.com/grading-the-player-progression-system-in-nba-2k20> *(cited as D/F)*
- Operation Sports forum, individual tendencies. <https://forums.operationsports.com/forums/forum/basketball/nba-2k-basketball/884202-individual-tendencies> *(cited as B)*
- Operation Sports forum, NBA 2K17 MyLeague after 5 years. <https://forums.operationsports.com/forums/forum/basketball/nba-2k-basketball/815902-nba-2k17-myleague-after-5-years-data-showing-problems?p=21804525> *(cited as D/F)*
- Operation Sports, Intangibles thread (fan). <https://forums.operationsports.com/forums/nba-2k-basketball-sliders/1018211-can-someone-explain-intangibles-slider.html> *(cited as C G9)*
- Operation Sports, NBA 2K19 MyLeague and sliders. <https://www.operationsports.com/taking-a-look-at-nba-2k19-myleague-and-why-sliders-are-necessary> *(cited as D/F)*
- Operation Sports, Shot IQ thread (fan). <https://forums.operationsports.com/forums/nba-2k-basketball/772587-shot-iq-rating.html> *(cited as C G5)*
- RealSport101 2022, NBA 2K23 cost to max MyPlayer. <https://realsport101.com/article/nba-2k23-mycareer-doubled-cost-max-myplayer-99-ovr-vc-virtual-currency-microtransactions> *(cited as D/F)*
- RimWorld wiki, Traits. <https://rimworldwiki.com/wiki/Traits> *(cited as D/F)*
- Shooting-window test (community). <https://www.nba2klab.com/shooting-ratings-test> *(cited as A G10)*
- Short 2017, Maximizing the impact of procedural personalities (Game Developer). <https://gamedeveloper.com/design/maximizing-the-impact-of-procedural-personalities> *(cited as D/F)*
- SI forum, Effect of ambition, professionalism, determination and work rate on CA growth. <https://community.sports-interactive.com/forums/topic/314326-effect-of-ambition-professionalism-determination-and-workrate-on-ca-growth> *(cited as D/F)*
- SI forum, Unofficially official training and mentoring guide. <https://community.sports-interactive.com/forums/topic/452839-the-unofficially-official-training-and-mentoring-guide/page/13> *(cited as D/F)*
- SI manual FM23, Squad and team report and dynamics. <https://community.sports-interactive.com/sigames-manual/football-manager-2023/your-squad-team-report-and-dynamics-r4727> *(cited as D/F)*
- Sofascore news index (match ratings). <https://www.sofascore.com/news/?p=71912> *(cited as E SOFA)*
- sortitoutsi, FM24 player personalities. <https://sortitoutsi.net/content/67996/fm24-guide-player-personalities> *(cited as D/F)*
- sortitoutsi, FM26 CA, PA and star ratings. <https://sortitoutsi.net/content/75752/fm26-current-ability-potential-ability-and-star-ratings> *(cited as A G15; D/F)*
- sortitoutsi, FM26 hidden attributes explained. <https://sortitoutsi.net/content/74854/fm26-hidden-attributes-explained> *(cited as A G13; D/F)*
- sortitoutsi, FM26 how to compare two players. <https://sortitoutsi.net/content/75612/fm26-how-to-compare-two-players> *(cited as E FM-CMP)*
- sortitoutsi, FM26 player personality guide. <https://sortitoutsi.net/content/75646/fm26-player-personality-guide> *(cited as D/F)*
- SportsGamersOnline, NBA 2K18 badges guide. <https://www.sportsgamersonline.com/sports/nba-2k18-badges-guide-how-to-unlock-every-badge-in-the-game/2/> *(cited as D/F)*
- The other game sources (G3-G4, G6-G7, G12-G15, G17, G19-G20, G22-G26) are listed in C-work/2-coaching-games.md, section 6. *(cited as C)*
- ZenGM blog 2014, Revamped player development. <https://zengm.com/blog/2014/09/revamped-player-development-algorithm/> *(cited as D/F)*
- ZenGM blog 2020, Player mood. <https://zengm.com/blog/2020/09/player-mood/> *(cited as D/F)*
- ZenGM blog, even more advanced stats. <https://zengm.com/blog/2017/10/even-more-advanced-stats/> *(cited as E ZENGM)*
- ZenGM blog, player development tag. <https://zengm.com/blog/tag/player-development/> *(cited as D/F)*
- zengm blog, Player ratings and development (2018). <https://zengm.com/blog/2018/02/player-ratings-and-development-beta/> *(cited as A G25; C G16; D/F)*
- zengm source (Basketball GM). <https://github.com/zengm-games/zengm> *(cited as C G18)*

### Research papers and reviews (181)

- "Inner pace", PMC12068714. <https://pmc.ncbi.nlm.nih.gov/articles/PMC12068714> *(cited as B)*
- "Modeling Player and Team Performance in Basketball" (survey). <https://arxiv.org/pdf/2007.10550> *(cited as E TERNER)*
- 100 m world-record velocity analysis (peak 12.32-12.33 m/s at about 52 m). <https://pmc.ncbi.nlm.nih.gov/articles/PMC10669785/> *(cited as A X2)*
- Abbas 2026, Five-factor personality and basketball performance. <https://www.aaup.edu/sites/default/files/2026-03/The%20impact%20of%20the%20five-factor%20model%20of%20personality%20on%20the%20performance%20of%20basketball%20players.pdf> *(cited as D/F)*
- Aglioti et al. 2008, Action anticipation and motor resonance in elite basketball players (abstract only). <https://agliotilab.org/publications/2008/action-anticipation-and-motor-resonance-in-elite-basketball-players> <https://iris.uniroma1.it/handle/11573/79008> *(cited as C Sc1)*
- Al-Yaaribi & Kavussanu 2017, Teammate prosocial and antisocial behaviour. <https://research.birmingham.ac.uk/files/43378215/JSEP_Teammate_Behaviour_burnout_and_cohesion_ACCEPTED.pdf> *(cited as D/F)*
- Allen, Greenlees & Jones 2013, Personality in sport: a comprehensive review. <https://eprints.staffs.ac.uk/2109/1/Allen%2C%20Greenlees%20%26%20Jones%20%282013%29.pdf> *(cited as D/F)*
- APS Observer, What makes a champion?. <https://www.psychologicalscience.org/observer/making-champions> *(cited as D/F)*
- Arthur, Bennett, Stanush & McNelly 1998, Skill decay and retention. <https://Www.Gwern.net/doc/psychology/spaced-repetition/1998-arthur.pdf> *(cited as D/F)*
- Attali 2013 abstract. <https://www.psychologicalscience.org/journals/psychological-science/0956797612468452/> *(cited as B)*
- Automatically recognizing on-ball screens (Sloan abstract). <https://www.sloansportsconference.com/research-papers/automatically-recognizing-on-ball-screens> *(cited as E MCQ)*
- Baker et al. 2023, Body composition in NBA players by DXA (abstract). <https://digitalcommons.wku.edu/ijesab/vol11/iss10/4> *(cited as D/F)*
- Bleidorn et al. 2022, Personality stability and change: meta-analysis. <https://experts.illinois.edu/en/publications/personality-stability-and-change-a-meta-analysis-of-longitudinal-/> *(cited as D/F)*
- Bocskocsky, Ezekowitz & Stein 2014, "Heat Check". <https://carolynstein.github.io/files/papers/hot_hand.pdf> *(cited as B)*
- Boros et al. 2022, 5v5 vs 3x3. <https://pmc.ncbi.nlm.nih.gov/articles/PMC9690679> *(cited as B)*
- Brady 2004, Contextual interference meta-analysis. <https://www.gwern.net/docs/spaced-repetition/2004-brady.pdf> *(cited as D/F)*
- Brahme & Franks 2026, Concave processes for multi-task career trajectories (preprint). <https://arxiv.org/pdf/2609.33752> *(cited as D/F)*
- Bryan et al. 2022, The Dark Triad, anger and aggression in athletes. <https://ray.yorksj.ac.uk/id/eprint/6841/1/1-s2.0-S146902922200173X-main.pdf> *(cited as D/F)*
- Bullock et al. 2021, NBA injury and illness. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8207289> *(cited as A D11)*
- Cabarkapa et al. 2021. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8822900> *(cited as A O16)*
- Camerer & Weber 1998, Escalation of commitment re-examined. <https://www.gwern.net/docs/www/authors.library.caltech.edu/60ce0ef882794926478eb4baf17cdaed25cb1fb2.pdf> *(cited as D/F)*
- CEPAR, Peak performance age in sport. <https://cepar.edu.au/sites/default/files/peak-performance-age-sport.pdf> *(cited as D/F)*
- Cervone et al., Multiresolution model of possession outcomes (EPV). <https://ar5iv.arxiv.org/html/1408.0777> *(cited as C T1)*
- Clarke, Sheffield & Akehurst 2020, Personality predictors of yips and choking. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6985575> *(cited as D/F)*
- CMSAC 2020, NBA tracking data poster. <https://www.stat.cmu.edu/cmsac/conference/2020/assets/pdf/nba_tracking_data.pdf> *(cited as C T34)*
- Collins & Macnamara 2017, Making champs and super-champs. <https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2017.00823/pdf> *(cited as D/F)*
- Cotterill & Fransen 2016, Athlete leadership in sport teams. <https://lirias.kuleuven.be/bitstream/123456789/514923/1/Athlete%20Leadership%20in%20Sport%20Teams%3b%20Current%20Understanding%20and%20Future%20Directions.pdf> *(cited as D/F)*
- Csapo & Raab 2014, PLoS ONE. <https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/> *(cited as B)*
- Curran, Hill, Appleton, Vallerand & Standage 2015, The psychology of passion: a meta-analysis. <https://selfdeterminationtheory.org/wp-content/uploads/2019/08/2015_CurranHillAppletonVallerandStandage_MotivEmo.pdf> *(cited as D/F)*
- Côté & Vierimaa 2014, The developmental model of sport participation. <https://cdn1.sportngin.com/attachments/document/edfa-2708468/DMSP_Model.pdf> *(cited as D/F)*
- Daly-Grafstein and Bornn, Rao-Blackwellizing Field Goal Percentage. <https://arxiv.org/pdf/1808.04871> *(cited as E RB-FG)*
- Der & Deary 2006, Age and sex differences in reaction time. <https://www.research.ed.ac.uk/en/publications/age-and-sex-differences-in-reaction-time-in-adulthood-results-fro/> *(cited as D/F)*
- Drakos et al. 2010, Injury in the NBA: a 17-year overview. <https://pmc.ncbi.nlm.nih.gov/articles/PMC3445097> *(cited as A D10; D/F)*
- Duckworth et al. 2007, Grit. <https://pubmed.ncbi.nlm.nih.gov/17547490/> *(cited as D/F)*
- Duda & White 1992, Goal orientations among elite skiers. <https://research.birmingham.ac.uk/files/10895905/1992_Duda_White._Goal_Orientations_and_Beliefs_About_the_Causes_of_Sport_Success_Among_Elite_Skiers.pdf> *(cited as D/F)*
- Dynamic visual attention and match performance in skilled basketball players (PeerJ 2020). <https://pmc.ncbi.nlm.nih.gov/articles/PMC7443082> *(cited as C Sc22)*
- Eppel, Kaspi & Painsky 2023, clutch shooter choice. <https://journals.sagepub.com/doi/10.3233/JSA-220682> *(cited as B)*
- Esteves et al. 2015, Angular relationships in attacker-defender dyads. <https://core.ac.uk/download/42540078.pdf> *(cited as C Sc31)*
- Fatigue meta-analysis, Frontiers in Physiology 2025. <https://www.frontiersin.org/articles/10.3389/fphys.2025.1435810/full> *(cited as B)*
- Faubert 2013, Professional athletes and 3D multiple-object tracking. <https://pmc.ncbi.nlm.nih.gov/articles/PMC3560394> *(cited as C Sc23)*
- Ferioli et al. 2020, Yo-Yo IR1. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7082009> *(cited as A D16)*
- Fields et al. 2018, Body composition in NCAA Division I basketball. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6162457> *(cited as D/F)*
- Foutzopoulos, Pandis & Tsagris 2024, Predicting full retirement attainment of NBA players. <https://mpra.ub.uni-muenchen.de/121540/1/MPRA_paper_121540.pdf> *(cited as D/F)*
- Franks et al., Spatial structure of defensive skill. <https://ar5iv.arxiv.org/html/1405.0231> *(cited as B; C T7)*
- Fransen et al. 2014, Athlete leaders and team outcome confidence. <https://www.storre.stir.ac.uk/bitstream/1893/20593/1/Sport%20Psychologist%202014.pdf> *(cited as D/F)*
- Fransen et al. 2014, The myth of the team captain. <https://lida.sport-iat.de/twm/Record/4032834?lng=en> *(cited as D/F)*
- Free-throw training with a smaller rim, J Sports Sci 2013. <https://pubmed.ncbi.nlm.nih.gov/23113531/> *(cited as D/F)*
- French 1985, Knowledge development and children's basketball performance (dissertation; basis of French & Thomas 1987). <https://scispace.com/pdf/the-relation-of-knowledge-development-to-children-s-1rgatvj5zo.pdf> *(cited as C Sc16)*
- Furley & Memmert 2012, Working memory capacity in tactical decisions (abstract only). <https://www.bisp-surf.de/Record/PU201401000104> *(cited as C Sc33)*
- Furley & Memmert 2013, "Whom should I pass to?". <https://www.dshs-koeln.de/fileadmin/redaktion/Institute/Kognitions-_und_Sportspielforschung/Publikationen/Paper/Furley_2013_Whom-should-i-pass-to.pdf> *(cited as C Sc19)*
- Furley, Memmert & Heller 2010, Inattentional blindness in basketball. <https://link.springer.com/content/pdf/10.3758/APP.72.5.1327.pdf> *(cited as C Sc18)*
- Ganse et al. 2018, Linear decrease in athletic performance during the human life span. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6110907> *(cited as D/F)*
- Ganse et al. 2020, Longitudinal trends in master track and field performance. <https://e-space.mmu.ac.uk/626864/7/Ganse2020_Article_LongitudinalTrendsInMasterTrac.pdf> *(cited as D/F)*
- García et al. 2020, physical demands. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7196749/> *(cited as A D19)*
- García et al. 2022, peak demands. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8919871> *(cited as A D20)*
- Gil-Arias et al. 2019, Decision training program in basketball. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6697037> *(cited as C Sc29)*
- Gill & Dzewaltowski 1988, Competitive orientations among intercollegiate athletes. <https://core.ac.uk/download/357384163.pdf> *(cited as D/F)*
- Gocentas et al. 2011, VO2max by position. <https://pmc.ncbi.nlm.nih.gov/articles/PMC3588632> *(cited as A D15)*
- Goldman & Rao 2011, SSAC. <https://www.readkong.com/page/allocative-and-dynamic-ef-ciency-in-nba-decision-making-8064211> *(cited as B)*
- Goldman & Rao 2013, SSAC, "Live by the Three, Die by the Three". <https://cdn.prod.website-files.com/68d6be744d7efccc2207f571/68d6be744d7efccc220807a7_SSAC13%20-%20Live%20by%20the%20Three%2C%20Die%20by%20the%20Three%20The%20Price%20of%20Risk%20in%20the%20NBA.pdf> *(cited as B)*
- Gorman, Abernethy & Farrow 2013, Basketball pattern recall. <https://link.springer.com/content/pdf/10.3758/s13414-013-0423-3.pdf> *(cited as C Sc13)*
- Gucciardi et al. 2015, The concept of mental toughness. <https://espace.curtin.edu.au/handle/20.500.11937/40563?show=full> *(cited as D/F)*
- Güllich, Macnamara & Hambrick 2021, What makes a champion? (PDF copy). <https://Www.Gwern.net/doc/psychology/2021-gullich.pdf> *(cited as D/F)*
- Handball goalkeeper reaction time (opened for ZBall Brief 4). <https://pmc.ncbi.nlm.nih.gov/articles/PMC4915076> *(cited as C Sc35)*
- Hartshorne & Germine 2015, When does cognitive functioning peak?. <https://pmc.ncbi.nlm.nih.gov/articles/PMC4441622/> *(cited as D/F)*
- Hill & Curran 2016, Perfectionism and burnout: meta-analysis. ).pdf. <https://ray.yorksj.ac.uk/id/eprint/701/1/Hill%20&%20Curran%20(in%20press> *(cited as D/F)*
- Hill, Mallinson-Howard & Jowett 2018, Perfectionism in sport: meta-analysis. <https://ray.yorksj.ac.uk/id/eprint/3034/1/Hill%2C%20Mallinson-Howard%20%26%20Jowett%20%282018%29%20SEPP.pdf> *(cited as D/F)*
- Hodges et al., Expert performance in sport: a cognitive perspective (review chapter). <https://msl.kin.educ.ubc.ca/sites/default/files/publication-files/Expert%20performance%20in%20sport-%20A%20cognitive%20perspective%20%28revised%29.pdf> *(cited as C Sc14)*
- Hou et al. 2021 (citing Credé et al. 2017). <https://core.ac.uk/download/491172667.pdf> *(cited as D/F)*
- Huebner et al. 2019, Age-associated decline in Olympic weightlifting. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7028478> *(cited as D/F)*
- In-game shot trajectories and defensive impact. <https://pdf.arxiv.org/pdf/1905.00822> *(cited as C T26)*
- Ivarsson et al. 2017, Injury responses, rehab adherence and return to play. <https://pmc.ncbi.nlm.nih.gov/articles/PMC5352244> *(cited as D/F)*
- Kalén et al. 2021, Domain-specific and domain-general cognition meta-analysis. <https://openresearch.lsbu.ac.uk/download/3ee43d4a53182ea63320506e8bab5e22171af4fc04bc99b7c31be3bad6ef5323/2793521/Kalen_Etal_Raab2022_domain_specific_skils_PsychBull.pdf> *(cited as C Sc25)*
- Kaufman, summary of Credé et al. 2017. <https://scottbarrykaufman.com/study-alert-much-ado-grit-meta-analytic-synthesis-grit-literature/> *(cited as D/F)*
- Keetch, Schmidt, Lee & Young 2005, Especial skills. <https://www.Gwern.net/doc/psychology/spaced-repetition/2005-keetch.pdf> *(cited as D/F)*
- Kim, Madigan & Hill 2025, Perfectionism and sport performance: meta-analysis. <https://ray.yorksj.ac.uk/id/eprint/13178/1/Multidimensional%20perfectionism%20and%20sport%20performance%20%20a%20systematic%20review%20and%20meta-analysis.pdf> *(cited as D/F)*
- Kinrade, Jackson & Ashford 2015, Reinvestment, complexity and pressure. <https://core.ac.uk/download/228124783.pdf> *(cited as C Sc17)*
- Kredel et al. 2017, 40 years of gaze research in sport. <https://pmc.ncbi.nlm.nih.gov/articles/PMC5651090> *(cited as C Sc26)*
- Kunde, Skirde & Weigelt 2011, Trust my face (head fakes). <https://psychologie.uni-wuerzburg.de/fileadmin/06020300/Publications/Kunde_Skirde_Weigelt_2011_JEP_Applied_.pdf> *(cited as C Sc4)*
- Lailvaux et al. 2014, as cited in a bioRxiv paper. <https://www.biorxiv.org/content/10.1101/2020.05.24.113191v1.full.pdf> *(cited as D/F)*
- Larkin, O'Connor & Williams 2015, Grit in elite youth soccer. <https://core.ac.uk/download/77982832.pdf> *(cited as D/F)*
- Laureys et al. 2021, PCDEs in younger age groups. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8601555/> *(cited as D/F)*
- Lebeau et al. 2016, Quiet eye meta-analysis. <https://www.pubmed.gov/27633956/> <https://core.ac.uk/download/80296211.pdf> *(cited as C Sc11)*
- Lewis 2018, Game load, fatigue and injury risk in the NBA. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6107769> *(cited as D/F)*
- Lin, Mutz, Clough & Papageorgiou 2017, Mental toughness systematic review. <https://pmc.ncbi.nlm.nih.gov/articles/PMC5554528> *(cited as D/F)*
- Lochbaum et al. 2016, Task and ego goal orientations: quantitative review. <https://hrcak.srce.hr/en/160738> *(cited as D/F)*
- Lochbaum et al. 2022, Sport psychology and performance meta-analyses: systematic review. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8849618/> *(cited as D/F)*
- MacGabhann et al. 2025, Coachability systematic review. <https://pmc.ncbi.nlm.nih.gov/articles/PMC12476389/> *(cited as D/F)*
- Macnamara & Maitra 2019, Revisiting Ericsson, Krampe & Tesch-Römer (1993). <https://pmc.ncbi.nlm.nih.gov/articles/PMC6731745> *(cited as D/F)*
- Macnamara, Hambrick & Oswald 2014, Deliberate practice across domains (abstract). <https://pubmed.ncbi.nlm.nih.gov/24986855/> *(cited as D/F)*
- Macnamara, Moreau & Hambrick 2016, Deliberate practice and performance in sports: a meta-analysis. <https://hhs.purdue.edu/skill-learning-and-performance-lab/wp-content/uploads/sites/43/2024/08/macnamara-et-al-2016-the-relationship-between-deliberate-practice-and-performance-in-sports-a-meta-analysis.pdf> *(cited as D/F)*
- Madarame 2021, FIBA. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8471298> *(cited as B)*
- Madigan et al. 2020, Dark triad and cheating. <https://hull-repository.worktribe.com/output/3135670> *(cited as D/F)*
- Maheswaran et al., Deconstructing the rebound. <https://cdn.prod.website-files.com/68d6be744d7efccc2207f571/68d6be744d7efccc220807a4_SSAC12%20-%20108-sloan-sports-2012-maheswaran-chang_updated.pdf> *(cited as C T47)*
- Maheswaran et al., The three dimensions of rebounding. <https://cdn.prod.website-files.com/68d6be744d7efccc2207f571/68d6be744d7efccc22080625_2014_SSAC_The-Three-Dimensions-Of-Rebounding.pdf> *(cited as C T45)*
- Mandic et al. 2019, NBA vs EuroLeague. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6779240> *(cited as B)*
- Mann et al. 2007, Perceptual-cognitive expertise meta-analysis (abstract only). <https://pubmed.ncbi.nlm.nih.gov/17968048/> *(cited as C Sc24)*
- Mathematical models for off-ball scoring prediction. <https://arxiv.org/html/2406.08749v2> *(cited as C T32)*
- McIntyre et al. 2016, Recognizing and analyzing ball screen defense. <https://cdn.prod.website-files.com/68d6be744d7efccc2207f571/68d6be744d7efccc2208063d_Recognizing%20and%20Analyzing%20Ball%20Screen%20Defense%20in%20the%20NBA.pdf> *(cited as C T13)*
- MDPs with dynamic transition probabilities: shooting strategies. <https://arxiv.org/pdf/1812.05170> *(cited as C T42)*
- Mental toughness and athletic performance meta-analysis, IJSEP 2023. <https://informahealthcare.com/doi/full/10.1080/1612197X.2023.2204312> *(cited as D/F)*
- Meulemans et al. 2025, Age-related differences across the adult lifespan. <https://pmc.ncbi.nlm.nih.gov/articles/PMC11889021/> *(cited as D/F)*
- Mogedano-Cruz et al. 2025, Psychological predictors of injuries in elite skiers. <https://pmc.ncbi.nlm.nih.gov/articles/PMC12621139/> *(cited as D/F)*
- Morikawa et al. 2022, Condensed NBA season and injury. <https://pmc.ncbi.nlm.nih.gov/articles/PMC9445480> *(cited as A D12; D/F)*
- Morrison et al. 2022, fitness testing review. <https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321> *(cited as A D14)*
- Mujika & Padilla 2000, Detraining, part I. <https://runpanel.co.il/wp-content/uploads/2023/08/Detraining-Loss-of-Training-Induced-Physiological-and-Performance-Adaptations.-Part-I.pdf> *(cited as D/F)*
- Mujika & Padilla 2000, Detraining, part II. <https://paulogentil.com/pdf/Detraining%20-%20Loss%20of%20Training-Induced%20Physiological%20and%20Performance%20Adaptations.%20Part%20II.pdf> *(cited as D/F)*
- NBA free-throw trajectory curvature. <https://arxiv.org/pdf/2506.13779> *(cited as A O22)*
- Offensive lineup analysis with clustered roles, arXiv 2403.13821. <https://arxiv.org/html/2403.13821v1> *(cited as B)*
- Panchuk, Klusemann & Hadlow 2018, Immersive video training in elite youth basketball. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6277468> *(cited as C Sc38)*
- PCDEQ discriminant study (MacNamara & Collins 2013), PubMed 23194087. <https://www.pubmed.gov/23194087/> *(cited as D/F)*
- Pelechrinis & Goldsberry, Anatomy of corner 3s. <https://www.arxiv.org/pdf/2105.12785> *(cited as C T27)*
- Pelton 2018 (ESPN), on breaking the aging curve. <https://africa.espn.com/nba/story/_/id/21735830/kevin-pelton-lebron-james-breaking-aging-curve-nba> *(cited as D/F)*
- Pelton 2018 (ESPN), on how long a guard can keep it up. <https://africa.espn.com/nba/story/_/id/25016708/stephen-curry-30-how-long-mvp-guard-keep-up> *(cited as D/F)*
- Philippaerts et al. 2006, Peak height velocity and physical performance in youth soccer (abstract). <https://sponet.de/sponet/Record/4010626> *(cited as D/F)*
- Piepiora 2021, Personality traits and performance of men in team sports. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8175891> *(cited as D/F)*
- Power law of practice (encyclopedia summary). <https://en.wikipedia.org/wiki/Power_Law_of_Practice> *(cited as D/F)*
- Prediction of free-throw outcome by collegiate, recreational and non-athletes. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6944359> *(cited as C Sc2)*
- Raab 2015, SMART-ER model. <https://pmc.ncbi.nlm.nih.gov/articles/PMC4285051> *(cited as C Sc21)*
- Rees et al. 2016, The Great British Medalists Project. <https://eprints.glos.ac.uk/8852/1/8852-Cote-%282016%29-The-Great-British-Medalists-Project.pdf> *(cited as D/F)*
- Retzepis et al. 2025, Peak height velocity and strength and power development. <https://pmc.ncbi.nlm.nih.gov/articles/PMC12101259/> *(cited as D/F)*
- Roberts, Walton & Viechtbauer 2006, Mean-level personality change. <https://experts.illinois.edu/en/publications/patterns-of-mean-level-change-in-personality-traits-across-the-li/> *(cited as D/F)*
- Roberts, Woodman & Sedikides 2017, Narcissism in performance settings. <https://core.ac.uk/download/186465346.pdf> *(cited as D/F)*
- Romeas, Guldner & Faubert 2016, 3D-MOT training and soccer passing (abstract only). <https://www.iat.uni-leipzig.de/datenbanken/iks/dfb/Record/4045423> *(cited as C Sc37)*
- rustin-khaz, nba-aging (hobby project). <https://github.com/rustin-khaz/nba-aging> *(cited as D/F)*
- Ryu et al., central and peripheral vision in basketball decisions (accepted manuscript). <https://eprints.leedsbeckett.ac.uk/id/eprint/1646/1/Ryu%20et%20al_JEP_HPP_Revision_20140925%20ARCHIVE.pdf> *(cited as C Sc7)*
- Ryu et al., Gaze-contingent training. <https://eprints.leedsbeckett.ac.uk/id/eprint/2441/1/GazeContingentTrainingEnhancesPerceptualSkillAcquisitionPV-RYU.pdf> *(cited as C Sc30)*
- Rösch, Schultz & Höner 2021, Video-based decision test in youth basketball. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7967709> *(cited as C Sc15)*
- Salthouse 2009, When does age-related cognitive decline begin?. <https://pmc.ncbi.nlm.nih.gov/articles/2683339/> *(cited as D/F)*
- Scharfen & Memmert 2019, Cognitive functions in experts meta-analysis (abstract only). <https://fis.dshs-koeln.de/en/publications/measurement-of-cognitive-functions-in-experts-and-eliteathletes-a/> *(cited as C Sc36)*
- Schild et al. c. 2020, Personality and foul records in youth basketball. <https://ore.exeter.ac.uk/rest/bitstreams/165056/retrieve> *(cited as D/F)*
- Sebanz & Shiffrar 2009, Detecting deception in a bluffing body. <https://scispace.com/pdf/detecting-deception-in-a-bluffing-body-the-role-of-expertise-3lnfv6omsg.pdf> *(cited as C Sc3)*
- Sensor analytics in basketball. <https://arxiv.org/pdf/1707.01430> *(cited as C T33)*
- Shen 2025, Measuring NBA player efficiency (thesis). <https://escholarship.org/content/qt337911d7/qt337911d7.pdf> *(cited as D/F)*
- Sicilia et al., DeepHoops. <https://ar5iv.arxiv.org/html/1902.08081> *(cited as C T5)*
- Silva et al. 2021, Decision training in youth team sports meta-analysis. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8200496/> *(cited as C Sc28)*
- Simple and choice reaction time in athletes (opened for ZBall Brief 4). <https://pmc.ncbi.nlm.nih.gov/articles/PMC11207928> *(cited as C Sc34)*
- Skinner & Goldman 2015, Optimal strategy in basketball. <https://arxiv.org/pdf/1512.05652> *(cited as C T41; D/F)*
- Skinner & Goldman, "Optimal strategy in basketball". <https://ar5iv.arxiv.org/html/1512.05652> *(cited as B)*
- Skinner 2010, "The price of anarchy in basketball". <https://ar5iv.arxiv.org/html/0908.1801> *(cited as B)*
- Skinner 2012, "The problem of shot selection in basketball". <https://pmc.ncbi.nlm.nih.gov/articles/PMC3266291/> *(cited as B)*
- Slawinski et al. 2018. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6006537> *(cited as A O21)*
- Slegers et al. 2021. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8256521/> *(cited as A O17)*
- Slimani et al. c. 2018, Psychosocial predictors of soccer injuries. <https://researchonline.ljmu.ac.uk/id/eprint/8642/3/Psychosocial%20predictors%20and%20psychological%20prevention%20of%20soccer%20injurie%20a%20systematic%20review%20and%20meta-analysis%20of%20the%20literature.pdf> *(cited as D/F)*
- Song et al. 2023, Yo-Yo IR1. <https://pmc.ncbi.nlm.nih.gov/articles/PMC10690500/> *(cited as A D17)*
- Stamatis et al. 2020, Mental toughness training meta-analysis. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7299040> *(cited as D/F)*
- Stanford STATS 50 notes, Regularized Adjusted Plus-Minus. <https://web.stanford.edu/class/stats50/files/STATS_50_Regularized_Adjusted_Plus_Minus.pdf> *(cited as E STAN-RAPM)*
- Staw & Hoang 1995, Sunk costs in the NBA. <https://Www.Gwern.net/doc/psychology/cognitive-bias/sunk-cost/1995-hoang.pdf> *(cited as D/F)*
- Steca et al. 2018, Associations between personality, sports participation and athletic success. <https://air.unimi.it/handle/2434/553208> *(cited as D/F)*
- Suchomel et al. 2020, IMTP norms. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7706654> *(cited as A D21)*
- Sutin et al. 2016, The Five-Factor Model of Personality and Physical Inactivity: a meta-analysis. <https://pmc.ncbi.nlm.nih.gov/articles/PMC5650243> *(cited as D/F)*
- Tactile communication, cooperation and performance (abstract only). <https://pubmed.ncbi.nlm.nih.gov/21038960/> *(cited as C T39)*
- Tanaka & Seals 2008, Endurance exercise performance in Masters athletes. <https://pmc.ncbi.nlm.nih.gov/articles/PMC2375571> *(cited as D/F)*
- The advantage of doubling (SSAC 2018). <https://public.websites.umich.edu/~wiensj/papers/SSAC2018.pdf> *(cited as C T28)*
- The problem of shot selection in basketball. <https://arxiv.org/pdf/1107.5793> *(cited as C T40)*
- Trninić 2015, Personality and motivation in basketball players (thesis). <https://repozitorij.kifst.unist.hr/islandora/object/kifst:13/datastream/PDF/view> *(cited as D/F)*
- Tummala et al. 2022, Knee injuries and risk factors in NBA athletes. <https://pmc.ncbi.nlm.nih.gov/articles/PMC9596890> *(cited as A D13; D/F)*
- Two-for-one causal effect, arXiv 2412.08840. <https://arxiv.org/html/2412.08840v3> *(cited as B)*
- U18 release time and entry angle (2024). <https://pmc.ncbi.nlm.nih.gov/articles/PMC11677033/> *(cited as A O19)*
- University of Washington news on Felps, Mitchell & Byington, bad apples. <https://www.washington.edu/news/2007/02/12/rotten-to-the-core-how-workplace-bad-apples-spoil-barrels-of-good-employees/> *(cited as D/F)*
- Vaci, Cocić, Gula & Bilalić 2019, Aging curves of NBA players. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6690864> *(cited as D/F)*
- Vaci, Gula & Bilalić 2015, Is age really cruel to experts?. <https://nrl.northumbria.ac.uk/id/eprint/36592> *(cited as D/F)*
- van Bommel and Bornn, Adjusting for Scorekeeper Bias in NBA Box Scores. <https://arxiv.org/pdf/1602.08754> *(cited as E VB-BIAS)*
- Vencurik et al. 2021. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7908352> *(cited as A O20)*
- Vickers 1996, Visual control when aiming at a far target (abstract only). <https://pubmed.ncbi.nlm.nih.gov/8934848/> *(cited as C Sc8)*
- Vickers et al. 2019. <https://pmc.ncbi.nlm.nih.gov/articles/PMC6836760> *(cited as A O18)*
- Vickers, Causer & Vanhooren 2019, Quiet eye in three-point shooting. <https://researchonline.ljmu.ac.uk/id/eprint/11672/1/Vickers%20et%20al.%2C%202019.pdf> *(cited as C Sc9)*
- Visual search behaviours of basketball players at different expertise levels. <https://pmc.ncbi.nlm.nih.gov/articles/PMC9876905/> *(cited as C Sc6)*
- Wakim & Jin 2014, Functional data analysis of aging curves in sports. <https://arxiv.org/pdf/1403.7548> *(cited as D/F)*
- Ward & Williams 2003, Perceptual and cognitive skill development in soccer (abstract only). <https://stars.library.ucf.edu/scopus2000/2149> *(cited as C Sc32)*
- Weigelt et al. 2017, Head-fake effect and expertise. <https://link.springer.com/article/10.3758/s13423-016-1140-4> *(cited as C Sc5)*
- Wiens et al., To crash or not to crash. <https://cdn.prod.website-files.com/68d6be744d7efccc2207f571/68d6be744d7efccc220807a3_SSAC13%20-%20To%20Crash%20or%20Not%20To%20Crash.pdf> *(cited as C T36)*
- Wiesend 2020, The age-related decline in chess (ChessBase). <https://en.chessbase.com/post/the-age-related-decline-in-chess> *(cited as D/F)*
- Wilf & Dunsky 2025, Age and maximal strength in powerlifters. <https://hrcak.srce.hr/file/492578> *(cited as D/F)*
- Wilson, Vine & Wood 2009, Anxiety and free-throw gaze. <https://ore.exeter.ac.uk/repository/bitstream/handle/10871/9606/Vine%20S%20-%20Wilson%2C%20Vine%20%26%20Wood%20%282009%29.The%20Influence%20of%20Anxiety.pdf?sequence=2> *(cited as C Sc10)*
- Wolff, Bertrams & Schüler 2019, Trait self-control in youth football. <https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.02203/full> *(cited as D/F)*
- Yang, Yang, Choi & Bum 2024, Big Five and athletic performance: meta-analysis. <https://www.mdpi.com/2076-328X/14/1/71> *(cited as D/F)*
- Zheng et al. 2017, Weight gain from early to middle adulthood. <https://pmc.ncbi.nlm.nih.gov/articles/PMC5817436> *(cited as D/F)*
- Zhu et al. 2024, Perceptual-cognitive training meta-analysis. <https://pmc.ncbi.nlm.nih.gov/articles/PMC11505547/> *(cited as C Sc27)*
- Zhu, Li & Liu 2026, Fatigue, attention, gaze and basketball performance review. <https://pmc.ncbi.nlm.nih.gov/articles/PMC12869718> *(cited as C Sc12)*
- Zoltán & Raab 2022 (take-the-first summary). <https://openresearch.lsbu.ac.uk/download/0d91aa983c6889630fd9dfd3e81d652fd22897e287870e66d00a5505565d4e9f/336258/Zoltan_Raab_2022_ACP_When%20do%20expert%20decision%20makers_accepted.pdf> *(cited as C Sc20)*

### Coaching and pedagogy (23)

- BALPAI basketball assessment instrument. <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6635796/> *(cited as C C4)*
- Basketball For Coaches, High basketball IQ. <https://www.basketballforcoaches.com/basketball-iq/> *(cited as C C21)*
- basketballscotland framework of principles. <https://basketballscotland.co.uk/wp-content/uploads/2023/08/ICK-basketball-framework-of-principles.pdf> *(cited as C C15)*
- Breakthrough Basketball, Building basketball IQ. <https://www.breakthroughbasketball.com/coaching/building-basketball-iq> *(cited as C C17)*
- Breakthrough Basketball, Moving without the ball. <https://www.breakthroughbasketball.com/offense/cutting-moving-without-ball> *(cited as C C26)*
- Breakthrough Basketball, Scanning. <https://www.breakthroughbasketball.com/training/elite-iq-athletes-scanning> *(cited as C C19)*
- Breakthrough Basketball, Smart basketball players. <https://www.breakthroughbasketball.com/coaching/smart-basketball-players> *(cited as C C18)*
- Coach's Clipboard, Basketball IQ. <https://www.coachesclipboard.net/youth/basketball-IQ.html> *(cited as C C20)*
- Coach's Clipboard, Late-game strategy. <https://www.coachesclipboard.net/basketball-late-game-strategy.html> *(cited as C C25)*
- Coaching Idaho, Conceptual offense: advantage. <https://coachingidaho.substack.com/p/conceptual-offense-focus-advantage> *(cited as C C28)*
- FIBA WABC Coaches Manual. <https://assets.fiba.basketball/image/upload/documents-corporate-wabc-coaches-manual-eng.pdf> *(cited as C C11)*
- FIBA WABC, Catching up (time and score). <https://wabc.fiba.com/?p=1356> *(cited as C C12)*
- French 1985 (same as Sc16). *(cited as C C5)*
- GPAI formulas (University of Victoria). <https://web.uvic.ca/~thopper/tactic/Units/EllenGaylene/assessment.html> *(cited as C C2)*
- GPAI information (University of Victoria). <https://web.uvic.ca/~thopper/Unitplan452/netwall2000/Sandy&carlie9tennis/TEMPLATE/Assessment/GPAI%20Info.html> *(cited as C C1)*
- GPAI reliability table (IJERPH 2022). <https://pmc.ncbi.nlm.nih.gov/articles/PMC8834799/table/ijerph-19-01138-t0A2> *(cited as C C3)*
- Jr. NBA, The next play. <https://jr.nba.com/the-next-play> *(cited as C C24)*
- Let It Fly Basketball, Help defense. <https://letitflybasketball.squarespace.com/blog/help-defense-mastery-drills-for-rotations-closeouts-and-team-defense> *(cited as C C22)*
- NFHS, Keys to transition defense. <https://nfhs.org/stories/the-keys-to-transition-defense> *(cited as C C23)*
- Procedural Tactical Knowledge Test for Basketball. <https://www.redalyc.org/journal/710/71059023006/71059023006.pdf> *(cited as C C8)*
- ShotTracker, Shot IQ metric. <https://shottracker.com/blog-shotiq-basketball-shot-selection-metric/> *(cited as C C29)*
- Sportplan, Reading the ball screen. <https://www.sportplan.net/drills/Basketball/trends/reading-ball-screen-decision-making-2025-06.jsp> *(cited as C C27)*
- The other coaching sources counted in C2.1 (C6, C7, C9, C10, C13, C14, C16) are listed with links in C-work/2-coaching-games.md, section 6. *(cited as C)*

### Basketball data, stat definitions and analytics (104)

- (body unreadable). <https://www.basketball-reference.com/about/bpm.html> *(cited as E BR-BPM)*
- 20-80 scale for basketball prospects. <https://www.theixsports.com/wnba/20-80-scouting-scale-wnba-draft-prospects/> *(cited as A D24)*
- 2011 combine shooting results. <https://www.draftexpress.com/article/2011-NBA-Draft-Combine-Shooting-Drills-Results-3726/> *(cited as A O25)*
- 2025 combine drill context. <https://www.si.com/college/alabama/basketball/where-alabama-players-ranked-2025-nba-draft-combine-drills> *(cited as A O26)*
- 82games.com dribbles. <https://www.82games.com/dribbles.htm> *(cited as B)*
- All-time BLK%. <https://www.basketball-reference.com/leaders/blk_pct_season.html> *(cited as A D5)*
- All-time DRB%. <https://www.basketball-reference.com/leaders/drb_pct_season.html> *(cited as A D8)*
- All-time MPG. <https://www.basketball-reference.com/leaders/mp_per_g_season.html> *(cited as A D9)*
- All-time ORB%. <https://www.basketball-reference.com/leaders/orb_pct_season.html> *(cited as A D7)*
- All-time STL%. <https://www.basketball-reference.com/leaders/stl_pct_season.html> *(cited as A D6)*
- AOL / USA Today, women's college pace. <https://www.aol.com/womens-college-basketball-faster-ever-101027311.html> *(cited as B)*
- Basketball Analytics Lab, early-season stability (Italian LEGA data). <https://basketballanalyticslab.substack.com/p/finding-stability-when-early-season> *(cited as E BAL)*
- Basketball-Reference 2025-26 advanced. <https://www.basketball-reference.com/leagues/NBA_2026_advanced.html> *(cited as A O15; A D4)*
- Basketball-Reference 2025-26 leaders. <https://www.basketball-reference.com/leagues/NBA_2026_leaders.html> *(cited as A O14)*
- Basketball-Reference blog, Allocating possessions efficiently. <https://www.basketball-reference.com/blog/indexb433.html?p=8522> *(cited as D/F)*
- Basketball-Reference glossary. <https://www.basketball-reference.com/about/glossary.html> *(cited as E BR-G)*
- Basketball-Reference, 2026-27 NBA season summary. <https://www.basketball-reference.com/leagues/NBA_2027.html> *(cited as C T49)*
- BBall Index glossary. <https://www.bball-index.com/?p=29458> *(cited as E BBI)*
- Bourbousson, Sève & McGarry, Space-time coordination in basketball (abstract only). <https://lida.sport-iat.de/ta/Record/4017482?lng=en> *(cited as C T38)*
- Calculating individual offensive and defensive ratings. <https://www.basketball-reference.com/about/ratings.html> *(cited as E BR-RTG)*
- Calculating PER. <https://www.basketball-reference.com/about/per.html> *(cited as E BR-PER)*
- Castagna et al. 2008 (abstract). <https://read.qxmd.com/read/17574917/the-yo-yo-intermittent-recovery-test-in-basketball-players> *(cited as A D18)*
- CBS on end-of-quarter heaves. <https://www.cbssports.com/nba/news/nba-to-count-missed-end-of-quarter-heaves-as-team-field-goals-to-encourage-buzzer-beating-attempts-per-report> *(cited as B)*
- Cervone et al. 2014, POINTWISE (EPV-Added, Shot Satisfaction). <https://code.garrettmills.dev/Archives/papers-we-love_papers-we-love/raw/branch/main/sports_analytics/2014-ssac-pointwise-predicting-points-and-valuing-decisions-in-real-time.pdf> *(cited as C T3)*
- Cleaning the Glass stats guide, shooting locations. <https://cleaningtheglass.com/stats/guide/player_shooting_loc> *(cited as E CTG-LOC)*
- Cleaning the Glass, garbage time. <https://cleaningtheglass.com/stats/guide/garbage_time> *(cited as E CTG-GT)*
- Cleaning the Glass, player on/off. <https://cleaningtheglass.com/stats/guide/player_onoff> *(cited as E CTG-ONOFF)*
- Cleaning the Glass, player shooting overall. <https://cleaningtheglass.com/stats/guide/player_shooting_overall> *(cited as E CTG-SHOT)*
- Cleaning the Glass, switching. <https://cleaningtheglass.com/flipping-the-switch/> *(cited as B)*
- Clustering NBA players into offensive roles (Medium). <https://medium.com/@xulianrenzoku/clustering-nba-players-into-offensive-roles-based-on-what-they-did-rather-than-how-they-did-1d4d371b7881> *(cited as B)*
- Combine drill formats. <https://www.topendsports.com/sport/basketball/testing-skills.htm> *(cited as A O24)*
- Deadspin, touches per possession. <https://deadspin.com/does-more-ball-movement-help-an-nba-offense-or-just-wa-1481953704/> *(cited as B)*
- Draft-scouting framework. <https://theboxandone.substack.com/p/the-ten-commandments-of-nba-draft> *(cited as A D27)*
- ESPN Hollinger team stats 2023-24. <https://www.espn.com/nba/hollinger/teamstats/_/sort/effectiveFGPct/year/2024> *(cited as B)*
- EuroLeague stats review, pace. <https://www.euroleaguebasketball.net/news/stats-review-what-pace-of-play-tells-us> *(cited as B)*
- FanSided 2019, Big men and the 3-point revolution. <https://sircharlesincharge.com/2019/08/22/nba-3-point-line-centers-change> *(cited as D/F)*
- fantasyteamadvice play-type and drive tables. <https://fantasyteamadvice.com/nba/stats/team-stats/playtype/team-isolation-points-per-possession?season=2025> *(cited as B)*
- FIBA Statisticians' Manual 2024. <https://assets.fiba.basketball/image/upload/documents-corporate-fiba-statisticians-manual-2024.pdf> *(cited as E FIBA)*
- FIBA, "Who's the best FIBA 3x3 World Tour player? A statistical analysis". <https://www.fiba.basketball/en/news/who’s-the-best-fiba-3x3-world-tour-player-a-statistical-analysis> *(cited as E FIBA3)*
- FiveThirtyEight NBA player advanced metrics data (used for every [computed] figure). <https://raw.githubusercontent.com/fivethirtyeight/nba-player-advanced-metrics/master/nba-data-historical.csv> *(cited as D/F)*
- Four Factors. <https://basketball-reference.com/about/factors.html> *(cited as E BR-4F)*
- gabriel1200/player_sheets. <https://github.com/gabriel1200/player_sheets> *(cited as B)*
- Grantland, Department of Defense. <https://grantland.com/features/department-of-defense/?print=1> *(cited as C T8)*
- Grantland, measuring hustle. <https://grantland.com/the-triangle/how-do-you-measure-hustle-in-the-nba-theres-a-stat-for-that/> *(cited as E GRANT)*
- Grantland, SportVU cameras and ghost defenders: (address contains a team name). <https://grantland.com/features/the-toronto-raptors-sportvu-cameras-nba-analytical-revolution/?print=1> *(cited as C T11)*
- Harvard Sports Analysis 2015, Player progression in the NBA. <https://harvardsportsanalysis.org/2015/05/player-progression-in-the-nba/> *(cited as D/F)*
- How to get an open shot (Disney Research). <https://la.disneyresearch.com/wp-content/uploads/How-to-Get-an-Open-Shot-Analyzing-Team-Movement-in-Basketball-using-Tracking-Data-Paper.pdf> *(cited as C T25)*
- Hustle, speed and distance. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/hustle.csv> *(cited as A O9)*
- inpredictable, "Is pace contagious?". <https://inpredictable.com/2016/05/is-pace-contagious.html> *(cited as B)*
- KenPom on two-for-ones. <https://kenpom.com/blog/investigating-the-value-of-twoforones/> *(cited as B)*
- KenPom, slowest season. <https://kenpom.com/blog/the-slowest-season/> *(cited as B)*
- Lantis & Nesson, NBER w26510. <https://www.nber.org/system/files/working_papers/w26510/w26510.pdf> *(cited as B)*
- Le, Carr, Yue, Lucey, Data-driven ghosting (PDF). <https://studios.disneyresearch.com/wp-content/uploads/2019/04/Data-Driven-Ghosting-using-Deep-Imitation-Learning.pdf> *(cited as C T10)*
- Miller & Bornn, Possession sketches. <https://andymiller.github.io/docs/acm-possession-sketches-final.pdf> *(cited as C T31)*
- NBA "Inside the Game" stat glossary. <https://api-hub.nba.com/news/inside-the-game-stat-glossary> *(cited as E NBA-ITG)*
- NBA Draft Combine overview 2026. <https://api-hub.nba.com/news/nba-draft-combine-overview-2026> *(cited as A D22)*
- NBA G League stats glossary. <https://stats.gleague.nba.com/help/glossary> *(cited as E GL-G)*
- NBA player season totals 2025-26 (tracking, hustle, defence, rebounding, height, weight). <https://raw.githubusercontent.com/gabriel1200/player_sheets/master/year_totals/2026.csv> *(cited as A D1)*
- NBA shot log 2024-25. <https://raw.githubusercontent.com/DomSamangy/NBA_Shots_04_25/main/NBA_2025_Shots.csv.zip> *(cited as A O13)*
- NBA Stats, shots by closest defender. <https://www.nba.com/stats/players/shots-closest-defender?mm-view=app> *(cited as C T21)*
- NBA Stats, shots by shot clock. <https://www.nba.com/stats/players/shots-shotclock/> *(cited as C T22)*
- NBA tracking catch-and-shoot. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/catchshoot.csv> *(cited as A O3)*
- NBA tracking drives. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/drives.csv> *(cited as A O5)*
- NBA tracking post touches. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/post.csv> *(cited as A O6)*
- NBA tracking pull-up. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/pullup.csv> *(cited as A O4)*
- NBA, intro to expected field goal percentage. <https://www.nba.com/news/intro-to-expected-field-goal-percentage> *(cited as E NBA-XFG)*
- NBA, understanding Defensive Pressure Score. <https://api-hub.nba.com/news/understanding-defensive-pressure-score> *(cited as E NBA-DPS)*
- NBA.com closest-defender shooting. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/player_shooting.csv> *(cited as A O2)*
- NBA.com clutch definition. <https://www.nba.com/news/stats-breakdown-coming-through-in-the-clutch> *(cited as E NBA-CLUTCH)*
- NBA.com stats glossary. <https://www.nba.com/stats/help/glossary> *(cited as E NBA-G)*
- NBA.com, Load management study. <https://www.nba.com/news/nba-sends-data-load-management-study> *(cited as D/F)*
- NBA.com, transition article (2016-17): (address contains a team name). <https://nba.com/news/one-team-one-stat-lakers-rough-transition> *(cited as C T37)*
- NBC Sports, NBA to track hustle stats in playoffs. <https://www.nbcsports.com/nba/news/nba-to-track-publish-hustle-stats-during-playoffs> *(cited as E NBC)*
- Noah Basketball, 45/11 arc. <https://noahbasketball.com/blog/the-art-and-science-of-45/11> *(cited as A O23)*
- Nylon Calculus 101, the basic box score. <https://fansided.com/2014/07/23/glossary-basic-box-score> *(cited as E NC-BOX)*
- Nylon Calculus 2018, Missing a rookie season. <https://fansided.com/2018/01/25/nylon-calculus-missing-rookie-season-affect-development> *(cited as D/F)*
- Nylon Calculus, how long three-point shooting takes to stabilise. <https://fansided.com/2014/08/29/long-take-three-point-shooting-stabilize> *(cited as E NC-3P)*
- Nylon Calculus, late-clock offence. <https://fansided.com/2015/08/19/late-clock-offense-is-hard-work> *(cited as B)*
- Nylon Calculus, understanding Synergy play-type data. <https://fansided.com/2017/09/08/nylon-calculus-understanding-synergy-play-type-data/> *(cited as E NC-SYN)*
- Paine 2009, Win Shares and aging (Basketball-Reference blog). <https://aws.basketball-reference.com/blog/index5ed6.html?p=2953> *(cited as D/F)*
- Passing. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/passing.csv> *(cited as A O8)*
- pbpstats totals (top 500 players). <https://raw.githubusercontent.com/gabriel1200/site_Data/master/pbp_totals.csv> *(cited as A O11)*
- pbpstats zone shooting, FT, TS%. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/shotzone.csv> *(cited as A O1)*
- README. <https://raw.githubusercontent.com/DomSamangy/NBA_Play_Types_12_25/main/README.md> *(cited as B)*
- README. <https://raw.githubusercontent.com/DomSamangy/NBA_Shots_04_25/main/README.md> *(cited as B)*
- Revisiting stats stabilization (FT% estimate). <https://sportstribution.blogspot.com/2015/01/revisiting-stats-stabilization.html> *(cited as E)*
- Same, 2024-25. <https://raw.githubusercontent.com/gabriel1200/player_sheets/master/year_totals/2025.csv> *(cited as A D2)*
- Scouting template. <https://lastwordonsports.com/basketball/?p=76321> *(cited as A D26)*
- Shooting by dribble count (2013-14). <https://raw.githubusercontent.com/gabriel1200/site_Data/master/dribbleshots.csv> *(cited as A O12)*
- Sports Illustrated, potential assists explained. <https://www.si.com/nba/nba-potential-assists-explaining-the-advanced-stat-what-it-means> *(cited as E SI-PA)*
- StatMuse WNBA pace. <https://www.statmuse.com/wnba/ask/pace-wnba-stats> *(cited as B)*
- Synergy play types. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/playtype.csv> *(cited as A O10)*
- Team defensive play types. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/teamplayd.csv> *(cited as A D3)*
- Team dribbles per touch (aggregator). <https://fantasyteamadvice.com/nba/stats/team-stats/tracking/team-average-dribbles-per-touch-per-game> *(cited as C T53)*
- Team seconds per touch (aggregator). <https://fantasyteamadvice.com/nba/stats/team-stats/tracking/team-average-seconds-per-touch-per-game> *(cited as C T52)*
- TeamRankings NCAA three-point rate. <https://www.teamrankings.com/ncaa-basketball/stat/three-point-rate> *(cited as B)*
- Third-party NBA data docs restating closest-defender bands. <https://www.mintlify.com/gabriel1200/site_Data/api/player-shooting> *(cited as E MINT)*
- Topend Sports, all-time combine bests (max vertical 48.0 in, no-step 41.5 in, ¾ sprint 2.87 s, lane agility 9.65 s, shuttle 2.58 s, bench 27 reps). <https://topendsports.com/sport/basketball/testing-draft-results.htm> *(cited as A X1)*
- Topend Sports, NBA draft testing. <https://www.topendsports.com/sport/basketball/testing-nba-draft.htm> *(cited as A D23)*
- Touches and time of possession. <https://raw.githubusercontent.com/gabriel1200/site_Data/master/possessions.csv> *(cited as A O7)*
- Wikipedia, NBA scout. <https://en.wikipedia.org/wiki/NBA_scout> *(cited as A D25)*
- Wikipedia, Player tracking (NBA): ). <https://en.wikipedia.org/wiki/Player_tracking_(NBA> *(cited as E WIKI-PT)*
- Willberg et al. 2023, 3x3. <https://www.iat.uni-leipzig.de/datenbanken/iks/dbb/Record/4082858> *(cited as B)*
- Win Shares. <https://Basketball-Reference.com/about/ws.html> *(cited as E BR-WS)*

### Stat presentation and visualisation (7)

- Edward Tufte, sparkline theory and practice. <https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/> *(cited as E TUFTE)*
- FBref scouting reports explained. <https://fbref.com/en/about/scouting-reports-explained> *(cited as E FBREF)*
- FlowingData, geography of the basketball court. <https://flowingdata.com/2012/06/12/geography-of-the-basketball-court-interactive-edition/> *(cited as E FD-GOLD)*
- HoopInSight (Georgia Tech, VIS 2023). <https://faculty.cc.gatech.edu/~john.stasko/papers/vis23-hoopinsight.pdf> *(cited as E HOOP)*
- MLB.com, new-look Statcast player pages. <https://www.mlb.com/news/baseball-savant-statcast-player-pages-new-look> *(cited as E SAV)*
- StatsBomb, understanding football radars. <https://blogarchive.statsbomb.com/articles/soccer/understand-football-radars-for-mugs-and-muggles/> *(cited as E SB-RADAR)*
- The Analyst, introducing Opta radars. <https://theanalyst.com/articles/introducing-opta-radars-compare-players> *(cited as E OPTA)*

---

## Appendix N. The parts' notes for the combiner

Each research part ended with notes for whoever combined them. They are kept here so references such as "B notes 4" (note 4 in N.B) can be checked. Where a note differs from section G, G decides.

> **CJ decided (16 December 2026):** several of these notes ask questions CJ has now answered, such as presets for bots (N.B), IQ for a human-controlled player (N.C) and how traits co-vary (N.D: independent). The decisions table at the top and the questions section give the answers.

### N.A Notes from section A

**Links to other layers**

- **IQ (part C)**: the judgement halves of the splits live there: pass-lane anticipation (steals), block read, help positioning, flight read and rebound position, off-ball movement, passing vision, shot selection. **Reaction** (motor latency) is a rating; **read lag** (recognising the play) is IQ. Lab evidence: skilled defenders pick up cues at the same time as novices but move sooner, so the advantage is motor [P2: Fujii 2014].
- **Tendencies (part B)**: offensive vs defensive rebounding rate, cut frequency, draw-foul style, pull-up vs catch-and-shoot share, post-up frequency, screen-setting frequency, passing aggression (potential assists per 100 passes).
- **Personality (part D)**: hustle/motor, consistency, composure under contest (if not IQ), work ethic for growth.
- **Growth (part F)**: the shooting family shares a factor (corrected r 0.53-0.63), so practice on one can spill over to the others [Design]. Basketball GM's ageing rules (athleticism declines from 27-28, shooting resists decline, IQ grows fastest young) are a game example only [G30]; real curves are part F.
- **Stats (part E)**: to validate these ratings the game needs to record deflections, box-outs (and whether the team got the ball), contests with defender distance, blocked at-rim shots, rebound chances, potential assists, screen assists, lost-ball vs bad-pass turnovers, offensive fouls, dribbles per touch and catch-to-release time.
- **Overall rating**: FM's free-cost style attributes and BBGM's regression weights suggest an overall that counts only execution ratings and is position-weighted [Design].
- **Height caps**: Brief 4 has ceilings by height band for agility, shuttle, bench and mass, and formulas for wingspan and reach [P4].

**Open questions for CJ (draft, for the combiner to finalise)**

1. **Where is 99 for physical ratings?** Options: human record, basketball best, or two scales. Recommendation: basketball best = 99, records noted off-scale.
2. **Where does a typical NBA rotation player sit?** Options: about 50 (relative feel), about 70-75 (absolute feel). Recommendation: about 75 for skills, with 50 = solid college or semi-pro, so amateurs and pros share one scale.
3. **Badges or perks?** Options: none; discrete perks like 2K; labels derived from ratings like Basketball GM. Recommendation: derived labels only, so nothing hidden changes the physics.
4. **Motion shooting as one rating or two (off-dribble and on-the-move catch)?** No public data separate them. Recommendation: one now, split later if play shows a need.
5. **Dunking**: derived from body, or a visible rating for players to grow? Recommendation: derived, so a short player's dunk depends on vertical and reach as in reality.

### N.B Notes from section B

1. **Layer boundaries for section G.** Tendency = how often he picks an option; IQ = whether the pick fits the situation (measured as the
   value gap between his choice and the best visible option); rating = how well the action is executed. Several inventory items cross
   these lines (table 3.3). Suggested decision pipeline [design choice]: options at a node, weighted by base tendencies, shifted by
   context modifiers, then IQ removes or down-weights poor options and adds read delay; physics and ratings decide the outcome.
2. **Personality links.** Heave willingness, clutch shot share, heat-check sensitivity, contested shot willingness, foul willingness and
   pass-first look like expressions of personality traits (confidence, selfishness or team-first, aggression). Part D should say which
   traits set these defaults and how fast each tendency drifts.
3. **Stats links (part E).** Every tendency's numerator and denominator must be recorded: opportunities (catches with space, drives,
   screens, teammate drives, opponent shots, end-of-period chances) are not in today's stats and need event logging. Play-type tagging
   of every possession is the single most useful addition.
4. **Ratings links (part A).** Tendencies should not cap ratings or the reverse. The one sanctioned coupling is the matchup modifier
   (rating gap shifts isolation and post-up rates), which 2K also uses.
5. **Storage.** Store base tendencies as rates 0-1 with the opportunity definition in the schema, a per-format observed rate, and the
   sample size behind it; display as percentages or percentiles. Keep the 8 archetypes as presets for generating bots.
6. **Real maximums.** Use section 2.3's 99th percentiles as caps when generating or growing players.
7. **Rule conflicts found.** Today's tendencies are per bot type (conflicts with rule 5); four tuning constants mix layers (rule 1).
   No proposal here needs a hidden dice roll on outcomes (rule 3).

### N.C Notes from section C

1. **IQ for a human-controlled player (rule 5).** Options:
   - (a) His IQ is only *measured* from his choices, using the same metrics as for bots, and grows from them.
   - (b) It also drives every moment the AI controls him: off-ball defence when he isn't switched to him, teammates in career mode.
   - (c) It also drives aids, such as pass-target highlights from `scan_breadth` and shot feedback from `self_knowledge`.

   Recommendation: (a) + (b). Offer (c) only as an optional assist, since it gives humans unequal help.
2. **Layer links for section G.**
   - IQ chooses; ratings execute; tendencies break near-ties.
   - Personality modifies IQ under pressure and fatigue (C1.4) and sets how fast IQ grows.
   - Stats are computed from the decision log (C5.4).
3. **For growth (D+F).**
   - IQ trains fast in the short term: on-court g about 0.65 (Sc27), youth tactical g about 1.1 (Sc28).
   - Gains can fade without continued practice (Sc29).
   - Knowledge rises with playing time, not without it (Sc16).
   - Basketball GM starts rookies low on IQ and lets it rise with experience (G16).
   - No basketball IQ age curve beyond ages 8-12 was found. This fits "growth from what he does": IQ components should grow from the decisions a player actually faces (a passer facing many passing reads grows `pass_choice`). [design]
4. **For tendencies (B).** These preferences belong there:
   - shot discipline's "wanting to shoot" part
   - pace's tempo preference
   - gamble rate (jumping passing lanes)
   - pump-fake rate, crash weight, help eagerness and denial
   - freelancing vs following the play
5. **For personality (D).**
   - Pressure response (replaces poise and composure).
   - Reinvestment, a tendency to overthink under pressure (Sc17).
   - Focus and lapse rate.
   - Talkativeness (feeds `communication`).
   - Emotional reset, the coaches' "next play" (C24).
6. **For stats (E).** Decision metrics a replay can produce:
   - Shot Satisfaction and pass value added (EPV-Added style)
   - missed-open-teammate rate
   - DMI-style appropriate/inappropriate ratios per action type (C1)
   - read lag and rotation delay
   - closest defender at release (bands)
   - screen coverage mix
   - crash/retreat indices
   - spacing (hull area)
7. **Per-opponent and per-team memory** (`scouting`, `team_concepts`) needs history fields: familiarity by opponent and by team. This is a schema point.
8. **Retired IDs** (C3) must stay reserved, never reused.

### N.D Notes from sections D and F

1. **Layer overlaps to settle (rule 1).** IQ's "composure" and "poise" overlap the Composure trait; IQ's "shot discipline" and "foul discipline" overlap Discipline. Suggested split: IQ is *knowing* the right action (learned, grows with experience); personality is *how the player's choice drifts from it* under visible states (tired, losing, rival, crowd). The effective behaviour comes from both. Tendency "patience" and the tuning constant "smother respect" may also carry personality; check against B.
2. **Scale.** Personality is proposed as a percentile within pros (1 to 99), not an absolute 0 to 99 rating, because psychology has no physical units. Rule 2 applies to ratings only; confirm with the owner.
3. **Derived values** (coachability, mental toughness, four leadership roles, burnout risk, rehab adherence) should be computed, not stored, so they can be retuned without data migration (rule 6).
4. **IQ ageing splits into speed and knowledge parts.** If C keeps "decision speed", "offensive and defensive read lag" as components, they should age on the early clock; reads, vision and scouting on the late clock.
5. **Tendencies change fastest, IQ next, ratings slowest** with role change. That order fits the brief's career example and the decay evidence; it is a candidate for section G's "which layers growth touches, in what order".
6. **Stats the growth model needs E to record:** reps per skill (shots by zone, type and contest; free throws; passes by type; screens; box-outs; post touches), practice sessions and their focus, minutes, rest days between games, accumulated load, injuries and days missed, and per-player situational splits (late close games, rival games, after a miss) to make personality visible and testable.
7. **Schema fields this part needs** (for the schema sketch): `personality { version, traits{7}, motives{3}, label (derived), history[] of drift and events with causes }` and `growth { per-family aptitude ceiling, peak_age_offset, ageing_speed, load, practice_log, injury_history }`. New traits or motives should be added as new keys, never by repurposing.
8. **Team chemistry for 5v5:** use team mean *and minimum* of Team-first and Discipline, plus the leadership roles (no more than about 3 leaders per role), because composition research points to the weakest member and spread.
9. **Gaps:** no adult agility ageing study; no mid-range ageing series; no measured usage-efficiency slope; per-stat ageing numbers are mostly the research thread's own computation from one public dataset; career-length evidence for personality is thin; no trait intercorrelation values were read, so how traits co-vary at generation is an open design choice; the original PCDE 2010 paper, the Credé 2017 abstract and the Allen & Hopkins 2015 peak-age review could not be opened.

### N.E Notes from section E

1. **Stats are the evidence for growth.** The brief wants ratings and tendencies to grow "from what the player actually does".
   Usage-type stats (touches, attempts by type, passes, play-type frequency, minutes, distance) measure *practice volume*;
   expected-vs-actual stats measure *skill*. Growth should read both, and only from the recorded event log.
2. **Tendencies and stats share fields.** Play-type frequency, shot-zone distribution, catch-and-shoot vs pull-up share, pass
   rate per touch are the measured form of the tendencies in part B. Define each tendency as one of these frequencies so the
   game can show "tendency vs what he actually did".
3. **IQ can be measured from decisions.** If the decision record keeps the options considered and their values (EPV style),
   decision quality = value chosen − best value available, and decision speed = time to decide. This answers part C's
   "measured from play".
4. **Keep the reference chance per shot.** Without it, the game cannot separate shot difficulty (IQ, tendency) from shot skill
   (rating) and from human execution (meter).
5. **Schema:** an append-only event log per game, versioned event types, and derived stats computed by versioned definitions.
   Store season aggregates per player so history survives definition changes; recompute when a definition version changes.
6. **Normalise per 100 possessions and use N, not 5,** in every team-share formula.
7. **Plus-minus family is empty until lineups vary** (rotations, substitutions). Do not build personality or growth effects on it in 1v1/2v2.
