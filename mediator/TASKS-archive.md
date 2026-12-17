

## M29: Why the box score and the shot record disagree on field-goal attempts (measure only)
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: main (tools only)        Size: 20 minutes (two runs of 24 headless games, a matching script, one sourced rule)        For: the Agent project's second chat
Why: CJ, 17 Dec (in `docs/research/gamemodes/paperleague/bridge-to-game.md`): "i really wnat the data to matter for our game"; "im worried
that the things we draw from the simulator though wont be able to be matched in game, so we'll be chasing data we can't achieve". The
research room measured the game (`paperleague/README.md`, Results 1): 24 headless games, 3,325 shots in the shot record (`src/stats.js`)
but 2,844 field-goal attempts in the rules box score; box score 3P% 37.3% against 31.6% from the shot record; the extra shots' ends
include "ball caught" 402, "stuffed" 84, "blocked" 71 (not traced). Every number taken from the game (the simulator's `measure.js`, a
rating price list, the build tests) rests on these two records, so which one is right comes first (plan phase 0).
Spec: measure and report; no change in `src/`. Run on the head of `Animation` (the build CJ plays; main merged in), the brief's command twice: `node sim/cli.js --rules half --matches 24 --seed 1
--minutes 10 --threads 2`. Write a reading script under `tools/stats/` that matches every shot in the shot record to the rules box score
(by game, shooter and time, or whatever both records share) and puts every unmatched shot into a named kind by how it ended and by the
code that records it (file and line, both records). Beside each kind, what the official stat rules say: does it count as a field-goal
attempt (for example a blocked shot counts; a shooter fouled on a miss does not)? The rule text goes into `data/reference/` with its
source id (the NBA or FIBA statisticians' definitions), or "no source found". Then say, per kind, which record is wrong.
Must not change: anything in `src/` or `sim/`; the game; the regression run.
Switch: none (measure only).
Pass lines:
1. Determinism: the two runs give identical shot and box-score counts; if not, both tables and the spread are under Results.
2. A table under Results: every shot in the record is matched to a box-score attempt or counted in a named kind; unaccounted shots: 0.
   Also every box-score attempt with no shot in the record (if any), by kind.
3. Per kind: counts as an attempt or not, with the source id, and which record is wrong (shot record, box score, or both right).
4. The 3P% gap reproduced from the table: the box score's 3P% recomputed from the shot record with the kinds removed equals 37.3%
   (within 0.1 point), or the difference left is named.
5. The command for the Mediator to re-run is under Results; the Mediator's run gives the same table.
6. Files: a script under `tools/stats/`, `data/reference/` (with a source id only), `mediator/TASKS.md` (Results). Nothing else.
Reading rule: the runs are seeded; a difference between two identical runs is reported, not averaged away. Stop condition: if the two
records share nothing to match a shot by, stop and name the field one of them needs (the bug-log rule: add a column rather than guess);
adding it is the next task.
Expected in CJ's game: nothing changes. CJ gets one sentence: which count of shots is right, and what the fix will be.
Results (Agent):
- Answer: the rules box score is right in every kind but one small one; the shot record is wrong. On the build the research room used
  all 481 extra shots are shooting fouls on misses, which the box score correctly takes back and the saved shot record keeps,
  because the `fouled` flag (set at `src/rules.js` 144 through `statsShotFlag`) is not one of the saved columns (`STATS_SHOT_COLS`,
  `src/stats.js` 28). The in-game player box (`statsPlayerBox`, `src/stats.js` 87) already skips them; only the saved file loses it, so
  `measure.js`'s `how === 'fouled'` filter never matches. On today's build two more kinds appear (below). Fix (next task, not built):
  save `fouled` and `noBasket` as shot columns, and end the shot in the record when a foul drops a shot in the air.
- Commit: PR #395 (2164818) on main: `tools/stats/fga-match.js` (new), `data/reference/stat-rules-fga.json` (new, the rules with source
  ids; `node tools/ref.js` passes), `data/reference/sources.json` (3 ids: `fiba-stats2024`, `fiba-stats2018`, `ncaa-stats`). No `src/`
  or `sim/` change. Stop condition: the saved records share only game and shooter (the box score has no per-shot entries, only totals),
  so the script replays each saved game in-process with the box hooks `rulesShotStart` and `rulesShotEnd` (and the two places that drop
  a shot in the air, `rulesPlaceYou` and `placeBall`) wrapped to note each shot; it first proves the replay is the saved game (every
  shot's time, shooter, kind and end, and every team and player box equal), or it stops. The field the saved record would need for a
  direct match: a per-attempt box flag on each shot (`fga`: counted or not), or the `fouled` and `noBasket` columns.
- Line 1: the command twice on Animation 3b5e0e0 + main (merge 501989a): both runs 3,731 shots, box FGA 3,563, FGM 2,078, 3PA 1,880,
  3PM 840; all 24 games identical by seed (shots and both boxes). The two tables are identical.
- Line 2, table (`node tools/stats/fga-match.js STATS_FILE.jsonl --threads 2`; today's Animation build):
  | Kind | Shots | Threes | Records it (file:line) | FGA by the rules? | Wrong record |
  |---|---|---|---|---|---|
  | Matched: in both | 3,260 | | box `src/rules.js` 134; record `src/stats.js` 66 | yes | none |
  | Shooting foul on a miss: box takes it back, record keeps it | 470 | 318 | box `src/rules.js` 144; record `src/stats.js` 66 (flag not saved, col list line 28) | no (`fouled-miss`: fiba-stats2024, fiba-stats2018, ncaa-stats) | shot record |
  | Shot released in a dead ball (restart), "ball caught" | 1 | 0 | box skips it (`src/rules.js` 130, phase not live); record keeps it | no (`dead-ball`, fiba-stats2024: a live ball only) | shot record |
  | Box only: a loose-ball foul while the shot is still in the air; `rulesPlaceYou` (`src/rules.js` 230) drops the track, so `endShot` never runs and the record never gets the shot (then free throws, bonus) | 271 | 271 | box `src/rules.js` 134 | yes (`foul-after-release`, ncaa-stats: fouled after the ball is in flight is an FGA) | shot record |
  | Same, no free throws (side ball) | 32 | 32 | as above | yes | shot record |
  | Of the matched: made in the record, no basket in the box (half court, not cleared, `src/rules.js` 157) | 5 | 4 | box FGA, no FGM; record a make | no statistician's rule for the clear-the-ball rule (no source found); nearest, `nullified-basket` (fiba-stats2018, ncaa-stats): no FGA | both, a little: the box counts a miss, the record a make |
  Unaccounted shots: 0 (3,731 of 3,731). Box attempts with no shot in the record: 303 (the two box-only rows). 3,731 - 471 + 303 = 3,563.
- The research room's build: its numbers come from main 099a203 (16 Dec, the run file's UTC time); on it the command gives exactly
  3,325 shots, 2,844 FGA, 3P% 37.3%. Its table: matched 2,844; shooting foul on a miss 481 (218 threes); nothing else, box-only 0.
- Line 4: 3P% on 099a203: box 453/1,216 = 37.3%; record 453/1,434 = 31.6%; record without the fouled misses 453/1,216 = 37.3% (exact).
  Today's build: box 840/1,880 = 44.7%; record 844/1,895 = 44.5%; record minus the kinds, plus the 303 box-only misses, no-basket makes
  as misses: 840/1,880 = 44.7% (exact). The 37.3 against 44.7 is the build (what changed since 16 Dec), not the matching.
- Line 5, for the Mediator: on the head of Animation with main merged: `node sim/cli.js --rules half --matches 24 --seed 1 --minutes 10
  --threads 2 --stats-dir /tmp/m29` then `node tools/stats/fga-match.js /tmp/m29/*.jsonl --threads 2` (about 4 minutes each).
- Seen, not this task: 303 loose-ball fouls while a three is still in the air (16% of threes) look like a gameplay bug (both players
  chase the rebound before it lands); and 470 shooting fouls on misses in 24 games. Proposed follow-ups for the Mediator, not filed.
- Not done: no `src/` change (spec); no NBA statisticians' text found to cite (FIBA and NCAA only).
- Expected in CJ's game: nothing changes.
Verdict (Mediator, 17 Dec 2026, 15:20): **Done.** Size 20 minutes; actual 33 (14:29 to 15:02).
1. Done. Mediator: the command on Animation 3b5e0e0 with main merged (a184eb3), then `tools/stats/fga-match.js`: 3,731 shots, box FGA
   3,563, 3PA 1,880, every number the Agent's. The script proves its replay is the saved game first ("Replay check: 24 games ... equal").
2. Done. Unaccounted 0 of 3,731; box-only attempts 303, by kind.
3. Done. Per kind: the rules' answer with source ids (`data/reference/stat-rules-fga.json`), and which record is wrong: the shot record
   (fouled misses kept, because `fouled` is not a saved column, `src/stats.js` 28; shots in the air dropped by `rulesPlaceYou`, never ended).
4. Done. 3P% reconciled exactly on both builds (37.3% on the research room's 099a203, 44.7% today).
5. Done (re-run above). 6. Done: `tools/stats/fga-match.js`, `data/reference/` (with ids), this file.
In a sentence for CJ: the scoreboard's count is right; the saved shot list keeps missed shots that were fouled and loses shots that were in
the air when a foul was called, so anything read from the saved list (the research room's numbers, the stats dashboard) was off. M42 fixes
the saved list.
Outside review (after two misses): -
CJ's game: -
