

## M39: Why full-court games score four to five times the NBA's rate (measure only)
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation (tools; report on main)        Size: 25 minutes (a pace table over seeded games, the causes ranked)        For: the Agent project's main chat
Why: CJ, 17 Dec 14:30: "a hilarious points per minute". CJ, 17 Dec: "using the NBA as our baseline and sounding board is the right
decision". M37 (archive): with M36 and M37 on (/test/), both teams score about 210 points in a 10-minute game (2v2 and 5v5); the Mediator's
runs: 107-124, 113-114, 105-96 and 91-104. The NBA scores about 4.7 points a minute for both teams together (about 225 in 48 minutes:
`paperleague/real.js` has 2024-25 pace and points per possession); this is 20 to 23. Before M36 and M37 the stalls hid it.
Spec: measure and report; no change in `src/`. On /test/ settings, full court, 2v2 and 5v5, seeds 1 to 5 (Watch bots, `stall-find.js`'s
loop or `sim/cli.js`): per game, possessions per game minute, seconds per possession (from gaining the ball to losing it, and the game
clock's running share), points per possession, shots per possession, shot mix by zone and make rate by zone and openness, turnovers and
offensive rebounds per possession, and how possessions end (make, miss and defensive rebound, turnover, violation). Beside each, the NBA
value from `paperleague/real.js` (its source ids), or "no source". Then rank the causes of the gap by how much of it each explains
(pace against efficiency), and name the code behind the biggest (file and line).
Must not change: anything in `src/`, `sim/`; the regression run.
Pass lines:
1. The table per game size, game against NBA, with sources; two runs identical.
2. The gap split: points per minute = possessions per minute x points per possession, each factor against the NBA, and its share of the
   gap.
3. The biggest cause named with file and line, with one replayed possession showing it (log lines).
4. Files: a script under `tools/`, `docs/headless-sim.md` ("Pace"), `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic; groups under 30 events are listed, not concluded on. Stop condition: if the game clock does not
run as a real clock does (stopped on makes in the last minutes only, as the NBA), say how it runs and measure in sim time as well.
Expected in CJ's game: nothing changes; CJ gets why the scores are so high, in a sentence or two, and the fix is the next task.
Results (Agent, 17 Dec 2026):
- Files and commits: `tools/pace-check.js` (Animation 068dda8; needs the 5v5 code); `docs/headless-sim.md` "Pace (M39)" (main dc53a39,
  PR #392) with both full tables; this Results. Nothing in `src/` or `sim/` changed.
- Command: `node tools/pace-check.js --sizes 2 --seeds 1-5 --out A.json` and `--sizes 5 ...`: full court, Watch bots, /test/ settings
  (`keepAfterMake` 1, `holdCount` 'held', `ownCapsule` 1), 10-minute clock. Two runs identical (md5 7e78112a… 2v2, e9dc70db… 5v5).
- Stop condition, said and handled: the game clock stops whenever the ball is dead, after every made basket included (the NBA's runs on
  makes except in the last two minutes); so pace is given per game-clock minute and per sim-time minute.
- Line 1 (game against NBA, real.js; full tables with zones, defender bands, shot types and possession ends in the doc):
  | Measure | 2v2 | 5v5 | NBA 2024-25 (real.js source) |
  |---|---|---|---|
  | Points a minute, both teams | 23.62 | 20.28 | 4.62 (derived: secs_per_poss, pts_per_poss) |
  | Possessions per team per game minute / per sim minute | 6.63 / 4.58 | 6.31 / 4.40 | 2.02 (secs_per_poss 14.88, report B.1.4) |
  | Seconds per possession, median, sim / game clock | 6.2 / 4.2 | 6.3 / 4.3 | 14.88 |
  | Points per possession | 1.781 | 1.607 | 1.145 (ORtg, BBR) |
  | FGA per possession; FG% | 0.95; 90.5% | 0.86; 85.5% | no source; (eFG .543) |
  | FTA per FGA | 0.051 | 0.125 | 0.243 (BBR) |
  | Turnovers per possession | 0.068 | 0.146 | 0.126 (TOV%, BBR) |
  | Offensive rebound rate | 0.604 | 0.525 | 0.252 (ORB%, BBR) |
  | Dunks, share of FGA, made | 80.5%, 97.6% | 72.7%, 97.0% | no source in real.js (0-3 ft FG% .696) |
  | Jump shots, share, made | 19.0%, 63.3% | 25.0%, 58.1% | |
  | Possession ends: make / miss and defensive rebound / turnover | 88.9% / 2.9% / 7.5% | 77.8% / 4.6% / 14.7% | no source |
  Groups under 30 attempts (rim, short mid, corner threes, layups, set shots) are listed in the doc, not concluded on.
- Line 2, the gap split (log shares): 2v2 5.12x the NBA = the clock stopping on dead balls 1.45x (23%) x possessions quicker in real time
  2.27x (50%) x points per possession 1.56x (27%); 5v5 4.39x = 1.43x (24%) x 2.18x (53%) x 1.40x (23%). Pace (the first two) is about
  three quarters of the gap, efficiency a quarter.
- Line 3, the biggest cause: nearly every possession is a dunk about 4 s after it starts (median 4.2 s of sim time from the start of the
  possession to the shot), made 97% of the time with the nearest defender 1.8 to 2.8 m away. Code: the bot's drive value is `fin.ep` x
  (driveBase + driveLane x lane) (`src/bot.js` 365 to 370), and `fin.ep` comes from `finishChance` (`src/shotmodel.js` 142 to 165:
  `dunkOpen` 0.97; a contest moves a dunk only `dunkContest` 0.8 of a jump shot's); at about 1.9 points a drive beats every other
  option from the inbound on. Both the pace and the efficiency come from that one choice. Replayed possession
  (`node sim/cli.js --rules full --team-size 5 --set keepAfterMake=1 --set holdCount=held --set ownCapsule=1 --replay 1`):
  40.47 s "Inbound for red after the made basket at 11.5, 1.2"; 41.28 "Opponent: pass 1.70 ... at 19.6 m", the pass ahead; 41.57
  "defender 2 caught it at 12.21 m/s"; 42.26 "Away bot 2: drive 1.42 (finish 1.90 ...)"; 44.10 "drive 2.11 (finish 1.91, lane 1.00 ...)";
  44.52 "Away bot 2: dunk"; 45.48 "Dunk chance: open dunk 97%, contest 0.44 -1.58 = 87% | roll 0.83: MAKE"; 45.61 "Two-pointer for red".
  Five seconds, inbound to basket.
- Not done: no fix (measure only). The NBA's pace is derived from real.js's average possession and ORtg; real.js has no direct pace,
  dunk share or possession-end figures ("no source" in the tables).
- Proposed follow-ups (for the Mediator): (a) finishes: a dunk's chance against real rim finishing (NBA 0 to 3 ft .696) and what a
  defender near the rim takes off it; (b) the clock: run on made baskets as the NBA does (stopping only in the last two minutes); (c)
  then measure again with this tool.
- What CJ should expect: nothing changes. In a sentence: the bots run the floor and dunk on almost every possession, and a dunk almost
  never misses; and the clock stops after every basket, which the NBA does not do.
Verdict (Mediator, 17 Dec 2026, 15:05): **Done.** Size 25 minutes; actual 14 (14:37 to 14:51).
1. Done. The Mediator re-ran `node tools/pace-check.js --sizes 2 --seeds 1-5` on Animation: output md5 7e78112a, the Agent's exactly.
   NBA values carry real.js's source ids; missing ones say "no source".
2. Done. 2v2 5.12x the NBA: pace 73% of the gap (clock stopped on every make 1.45x, quicker possessions 2.27x), points per possession
   27% (1.56x); 5v5 4.39x, the same shape.
3. Done. Nearly every possession is a dunk about 4 s in (2v2: 80.5% of attempts, 97.6% made; 5v5: 72.7%, 97.0%), nearest defender 1.8
   to 2.8 m away; `src/bot.js` 365 to 370 (drive value) and `src/shotmodel.js` 142 to 165 (`dunkOpen` 0.97, `dunkContest`); replayed
   possession: inbound to dunk in five seconds.
4. Done.
CJ, 17 Dec 14:53, on reading it: "dunks are OP cause we have no systems in place to help defenders block it". M40 and M41 follow.
Outside review (after two misses): -
CJ's game: -
