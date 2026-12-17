

## M40: Every dunk: where the defenders were and what they could have done (measure only)
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation (tools; report on main)        Size: 20 minutes (a per-dunk log over seeded games, three groups, the reach test)        For: the Agent project's main chat
Why: CJ, 17 Dec 14:53: "dunks are OP cause we have no systems in place to help defenders block it". M39 (archive): 73 to 81% of attempts
are dunks, 97% made, nearest defender 1.8 to 2.8 m away; a dunk is decided by one chance roll (`dunkOpen` 0.97, `dunkContest`,
`src/shotmodel.js` 142 to 165). The approved design (`docs/dunk-design.md` section 4, CJ 15 Dec, T24 and T25 drafts, not built): "a block
happens only when the defender's hand and the ball are in the same place at the same time"; Part B: "A dunk is blocked only by contact".
CJ, 17 Dec: the NBA is the baseline. Before choosing between blocks by contact (T24), defenders who get back and protect the rim (help,
M31 step 3), or both, count which one the dunks need.
Spec: measure and report; no change in `src/`. On /test/ settings, full court, 2v2 and 5v5, seeds 1 to 5: for every dunk, at the gather,
the take-off and the slam: each defender's distance to the ball and to the rim, whether they are between the ball and the rim, whether any
defender jumped or reached (and when, against the slam), the contest value and the roll. Then, with the defenders' own reach and vertical
(`limits.js`, their builds), whether any defender could have put a hand where the ball was at the slam if they had jumped at the right
time from where they stood (a reach test, no new block code). Sort the dunks into: (a) no defender within reach of the ball's path (not
back, or beaten); (b) a defender who could have reached it but did not try; (c) a defender who tried. Also the NBA's dunk share of attempts
and dunk make rate, from a source into `data/reference/` with its id, or "no source".
Must not change: anything in `src/`, `sim/`; the regression run.
Pass lines:
1. The table per game size: dunks, the three groups (count and share), make rate per group; two runs identical.
2. For group (b): what the defender was doing instead (from the bot's state and log), with file and line for the most common.
3. For group (a): how the attacker got there first (fast break after a make or a rebound, a pass ahead, beaten off the dribble), shares.
4. The NBA dunk share and make rate with a source, or "no source".
5. Files: a script under `tools/`, `docs/dunk-design.md` ("Measured, M40"), `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic; groups under 30 dunks are listed, not concluded on. Stop condition: if the slam's ball position or a
defender's reach cannot be read per dunk, name the field to add and stop.
Expected in CJ's game: nothing changes; CJ gets which it is: defenders not there, defenders there but doing nothing, or defenders trying
and the dice letting the dunk through, with the share of each; the fix (blocks by contact, rim protection, or both) is chosen from it.
Results (Agent):
- Files: `tools/dunk-check.js` (new), `data/reference/nba-dunks.json` (new), `data/reference/sources.json` (id `bbr-nba-2025`): Animation 975e89b.
  `docs/dunk-design.md` section 7 "Measured, M40": main PR #396 (e64596c). No file in `src/` changed (`git show --stat 975e89b`), so no switch and
  no regression run was needed; `node tools/ref.js` passes with the new file.
- Run: `node tools/dunk-check.js --sizes 2 --seeds 1-5 --out r1.json` and `--sizes 5`, twice each (/test/ settings: keepAfterMake 1, holdCount
  held, ownCapsule 1; Watch bots, full court, 10-minute games). `cmp` run 1 vs run 2: identical for 2v2 and for 5v5.
- Pass 1, table (reach test at the ball's position at the slam; 8 dunks with no slam line use the roll):

  | | 2v2 | 5v5 |
  |---|---|---|
  | Dunks / made | 511 / 97.3% | 395 / 97.0% |
  | (a) no defender could reach the ball | 456, 89.2%, made 98.2% | 313, 79.2%, made 97.4% |
  | (b) could have, nobody tried | 0 | 0 |
  | (c) a defender jumped or reached | 55, 10.8%, made 89.1%, mean contest 0.14 | 82, 20.8%, made 95.1%, mean contest 0.08 |
  | Nearest defender to the ball at the slam, median / p10 | 3.22 / 2.28 m | 3.26 / 1.72 m |

- Pass 2, (b): empty in both sizes (0 dunks), so nothing to conclude. Code fact for later: a bot help defender never jumps (`src/help.js:56`,
  `hopStep` gets a jump only from a person's input); only the on-ball defender has a jump read. All (c) tries were the on-ball defender jumping
  (57 in 55 dunks, 84 in 82); only 5 of 55 / 3 of 82 had any defender within reach at the slam; the jumpers stood a median of about 2.5 m away.
- Pass 3, (a), how the attacker got there: 2v2: after the other team's make, no pass 88.2%; after a make with a pass 7.2%; rebound, steal,
  turnover and other 4.6%. 5v5: 71.2% / 19.5% / 9.3%. Ball closer to the rim than every defender at the gather: 99.8% / 99.4%; the on-ball
  defender was between the ball and the rim in none. Gather a median 3.29 / 3.32 s after the possession starts (quartiles 3.28-3.32 /
  3.28-3.72 s): a full-court sprint after the inbound, not a man beaten off the dribble. The speeds behind it: ball handler sprint 7.0 m/s
  (`src/tuning.js:26`), on-ball defender cap `P.defSpeed` 5.5 m/s (`src/tuning.js:402`, `src/defender.js:183`), bot help 5.06 m/s
  (`src/help.js:53`).
- Pass 4, NBA: Basketball-Reference 2024-25 League Average (saved as `data/reference/nba-dunks.json`, source id `bbr-nba-2025`): dunks 6.1%
  of all FGA (about 27% of attempts at 0-3 ft); 393 made per team-season of 0.061 x 7318 FGA = 446 attempts, a derived make rate of about
  88% (87.3 to 88.8% from the share's rounding). Ours: dunks about 80% / 73% of attempts (M39) at 97% made.
- Not done / limits: the reach test is a straight-up jump from where the defender stood at the slam, no time to move; "tried" counts any
  jump in the window, even one that started for something else. Groups under 30: only (b), which is 0.
- Proposed follow-up (for the Mediator): the transition race. Defenders cannot catch a sprinting ball handler (5.5 and 5.06 vs 7.0 m/s), so
  after a make the inbounder outruns everyone; a measure of where each defender heads in the first 3 s after the inbound would show whether
  this is speed or the defenders' target.
- What CJ would see: most dunks are one player sprinting the length of the floor right after the other team scores, with the defenders
  2 to 4 m behind.
Verdict (Mediator, 17 Dec 2026, 15:30): **Done.** Size 20 minutes; actual 9 (15:03 to 15:12).
1. Done. Mediator re-ran `node tools/dunk-check.js --sizes 2 --seeds 1-5`: 511 dunks, 97.3% made, group (a) 456 (89.2%), the Agent's table.
2. Done: (b) is empty in both sizes; the code fact (a bot help defender never jumps, `src/help.js` 56) is recorded.
3. Done. 88% (2v2) and 71% (5v5) of the unreachable dunks are a sprint straight after the other team's make, gather 3.3 s after the inbound,
   the ball closer to the rim than every defender at the gather in 99.8% and 99.4%. Speeds: ball handler 7.0 m/s (`sprintSpeed`,
   `src/tuning.js` 26), every defender 5.5 (`defSpeed`, 402), the help defender 5.06 (`src/help.js` 53), whatever their bodies.
4. Done. Basketball-Reference 2024-25: dunks 6.1% of FGA, about 88% made (`data/reference/nba-dunks.json`, `bbr-nba-2025`); ours 73 to 81%
   of attempts, 97% made.
In a sentence for CJ: the defenders are not losing the dunk, they never get there; the ball handler is faster than every defender by a
fixed setting, so after a basket he outruns the whole team to the other rim.
Outside review (after two misses): -
CJ's game: -
