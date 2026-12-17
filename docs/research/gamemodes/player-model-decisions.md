# Player model: CJ's decisions and review

Partner file to [player-model-report.md](player-model-report.md) (the outside research run's report, received 17 Dec 2026).
It holds CJ's answers to the report's 13 questions in one place, his later notes on them, and this room's review of the report.
Like everything in this folder it is research: the Mediator decides what of it moves into `docs/DECISIONS.md` and the specs.

## 1. CJ's answers to the 13 questions (16 Dec 2026)

Copied from the table at the top of the report. "CJ's decision" is the report's wording of CJ's answer; where it had to read a
short answer it marks the reading.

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

## 2. CJ's later notes (17 Dec 2026)

- **Archetypes.** On the older "archetypes are soft bounds that cost fitness" decision (`docs/DECISIONS.md`, Part A, dated 13 Dec,
  from `docs/ai-architecture.md` section 6): "archetypes was a passing mention from a chat that made its way into a decision log no
  doubt, cause i didnt ask for it". So that line was never CJ's decision. His answer to Q4 (per-player tendencies, no presets, no
  set roles once the ranked ladder exists) is the one that stands. `docs/ai-architecture.md` section 6 still describes archetype
  presets with ranges as the plan; correcting it and the decision log is for the Mediator.
- **Where these answers live.** CJ asked for them to be written here, as a partner file in this folder, rather than in the main
  documents.

- **Yardstick: the NBA first, then deliberate departures.** CJ (17 Dec 2026, after the three blind reviews): "i believe using the NBA as our baseline and sounding board is the right decision, then we may concious changes that favour fun and build creativity". So every system starts measured against
  the NBA (the court, bodies, stats, careers), and any departure for fun or build creativity (soft caps on skills, for
  example) is made on purpose, written down as a departure, and judged by play. The blind reviews raised the question
  (`blind-review-responses.md`).

## 3. Review of the report (this room, 17 Dec 2026)

**What it proposes, in short.**
- **Ratings:** 38, each tied to a physical effect in the engine. Four of today's (steal, block, perimeter defence, rebounding) mix
  execution with judgement, so they split. Shooting stays one family (free throws, mid-range and threes share a "touch" factor);
  rim finishing is its own skill. Dunking stays a rating (Q9); shooting on the move is two ratings (Q10).
- **Tendencies:** 54, each a measured frequency at a named decision point, so the game can count it, compare it with real data and
  grow it. Context (shot clock, score, recent makes) is shared functions plus a few per-player sensitivities.
- **IQ:** 35 fields, up from today's 22: perception, anticipation and choice, with speed and quality of decisions as separate
  fields. Measurable from play as the value of the option chosen minus the best option available. IQ sets a band around the best
  option it sees; tendencies choose inside the band.
- **Personality:** 7 traits and 3 career motives, generated independently (Q13). Composure moves out of IQ into personality.
  Sixteen example personalities come from an ordered rule list, so new ones need no new traits.
- **Stats:** a full catalogue. ZBall needs about 14 more event types (passes, touches, screens, contacts, possessions,
  matchups). Record facts, derive credits; keep a reference make chance for every shot; team formulas use N players, not 5.
- **Growth and ageing:** tendencies change fastest, then IQ, then ratings, then personality, which reproduces the John B example
  in `growth.md` (shooting tendencies rise first, passing reads fade next, passing skill barely moves). Three ageing clocks:
  athletic first, finishing mid-20s, touch and knowledge last.
- **Save format:** one versioned record shared by humans and bots, with a key registry that never reuses a key.

**How it fits this folder.**
- `growth.md`: agrees (one record, growth only from play, visible causes, league-level checks).
- `training-diversity.md`: Q4 and Q12 sharpen it (its section 4.7). The best-per-style map is a measurement, never a seed; the
  identity pull anchors to a player's own past play; a slasher's shot map comes from his body and training (the body swap test).
- Design principles: rule 3 of the brief (no hidden dice) stands while Q7 is open, which matches principle 9.

**For the Mediator (outside this folder).**
1. CJ's 13 answers and the archetype note (section 2) are recorded only here and in the report, not in `docs/DECISIONS.md`.
2. The 13 Dec archetype line in `docs/DECISIONS.md` and `docs/ai-architecture.md` section 6 conflicts with Q4 and, per CJ, was
   never his decision.
3. Still to define, from the report: the 99 anchor for each rating (Q1), the push towards high-level stats for a human player
   (Q3), how a new player's tendencies start (Q4; the report proposes personality sets them), the badge list and tiers (Q8),
   scouting costs and hint wording (Q11). Q5 (IQ and personality scales) and Q7 (randomness) stay open until more development.
4. The report's working folders (`A-work/`, `work/`, `C-work/`, `DF-work/`) were not handed over.
