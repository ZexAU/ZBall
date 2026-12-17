

## M36: Holding the ball 5 seconds without dribbling is a violation, wherever the defender is
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation        Size: 10 minutes (one count, a setting, a seeded check; the calibration test, CJ 12:46)        For: the Agent project's second chat
Why: CJ, 17 Dec 12:44 (watching Watch 5v5 and full-court games): "the deadball needs fixing to keep things moving. because th egame state resets,
it always resets to the same spot, where the defender has no team mate to pass to, cause they all ran back. so he's stuck without a dribble
in a 1v1, and he just pivots away from the attacker, but this resets the dead ball 5 second. so we need to maintain game state after a
bucket, as well as fix the dead ball and make it if you hold it pivoted for 5 seconds, dead ball. we can fix this eventually when our logic
gets better"
Today (Animation 40721b2): the 5-second count runs only while the defender is within `closeGuardDist` 1.8 m (`src/rules.js` 376 to 384),
and any step past 1.8 m sets it back to 0, so a player who pivots away from the defender is never called.
Spec: a second way to count, CJ's stopgap ("we can fix this eventually when our logic gets better"): while a player holds the ball
(`held`, pivoting or not, dribble used or not, on the floor), the count runs whatever the distance to any defender; at `closeGuard` seconds
(5) it is the same violation as today (other team's ball). It goes back to 0 only when the ball leaves the hands (dribble, pass, shot, a
loose ball) or possession changes; a pivot, a fake or the defender moving does not reset it. It applies to every holder (5v5 seats too).
The real closely-guarded count stays as the other choice of the setting.
Must not change: anything with the setting on today's count; free throws; the dribble rules.
Switch: `holdCount` ('close' = today, default on main; 'held' = CJ's, on in /test/); with 'close' the regression equals the baseline.
Pass lines:
1. Setting 'close': `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. Setting 'held', full-court Watch bots, 2v2 and 5v5, seeds 1 to 10 each (`sim/cli.js --rules full`): from the rules log, no player holds
   the ball longer than `closeGuard` + one physics step; every 5-second call lists the hold time and the defender's distance; count of calls
   per game size. Two runs identical.
3. 2v2 full court seed 10 (it never ended before: M33) reaches the final horn with 'held'.
4. A pivot reset is gone: a seeded or scripted hold where the holder pivots away past 1.8 m is called at 5 s (log lines shown).
5. Files: `src/rules.js`, `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` (settings line only), `.github/workflows/pages.yml` on main
   (/test/ turns it on), `docs/rules.md`, `mediator/TASKS.md` (Results).
Reading rule: deterministic (seeded). Stop condition: if a holder in some state cannot dribble, pass or shoot at all (stuck through no
choice), report that state: it is the next problem, not a reason to bend the count.
Expected in CJ's game: at /test/, a player who holds the ball and only pivots loses it after 5 seconds, however far he pivots from the
defender ("5 seconds" in the log and the callout, ball to the other team). In Watch 5v5 and full-court games, the long backcourt freezes
end at 5 seconds instead of running until the shot clock.
Results (Agent):
- Commits: 71cfa3e on `Animation` (merged with Animation e02763a as 3d771b7; the merge brought docs and tools only, no `src/` or
  `sim/`), pushed, /test/ redeployed. On main: PR #373 (228b9b5), the `.github/workflows/pages.yml` line that sets `holdCount` to
  `'held'` in /test/. Files: `src/rules.js` (the 'held' count beside the closely guarded one; `rules.holdWho`), `src/tuning.js`
  (`holdCount: 'close'`), `src/panel.js` (Rules folder, "5-second count", two choices), `tools/baseline.txt` (settings line only: the
  one new key `{"holdCount":"close"}`, no value changed, checked by parsing both lines), `docs/rules.md`. Evidence on main:
  `mediator/evidence/2026-12-17-m36-hold-check.js`, `-pivot-away.js` (the two scripts), `-hold-runs.json` (all 60 runs).
- How it counts ('held'): the handler holding (`ctl.state 'held'`) or the teammate holding (`'mate'`); the count is kept per holder
  (holder and team), set to 0 when the ball is not held (dribble, pass, shot, loose) or a different holder has it; while in the air
  or winding up (`ctl.pending`) it waits. Free throws are untouched (`stepRules` returns to `stepFreeThrows` before the count). The
  bots' own clock reading (`src/bot.js` 398, `P.closeGuard - rules.closeT`) works unchanged with either count.
- Line 1 ('close'): `node tools/regression.js` "Browser: same as baseline", "Headless sim: same as baseline" (after the settings-line
  update only); `npm run check` exit 0; bug roots current.
- Line 2 (`node mediator/evidence/2026-12-17-m36-hold-check.js SIZE SEED held|close`: full-court Watch bots in the game's own context,
  `__demo.play` one step at a time, 10-minute clock, 2400 s cap; longest unbroken hold by one holder, from `ctl.state`, not from the
  count). 'held': 2v2 seeds 1-10 finished 10/10, longest holds 3.575 to 3.625 s; 5v5 seeds 1-10 finished 10/10, 3.542 to 3.642 s;
  5-second calls 0 in both (the bots act before the count runs out: they read it). Second run of all 20: 20/20 identical files.
  For comparison 'close' (today): 2v2 9/10 finished (seed 10 not over at the cap, clock 342 s), longest holds 21.96 to 22.16 s in every
  game; 5v5 10/10, 21.78 to 22.13 s; 0 calls. So with 'held' no hold passes 5 s plus a step; the call lines (hold time and distance)
  are shown under line 4, because no game reached a call. (Not by `sim/cli.js --rules full`: its 2v2 has the away side off; Watch bots
  is the game's own loop, as M33's `playFive`.)
- Line 3: 2v2 full court seed 10 with 'held': final horn, 600 s of clock in 723.7 s of sim time, 38 to 43.
- Line 4 (`node mediator/evidence/2026-12-17-m36-pivot-away.js held|close`: half court 1v1, the defender put 1.5 m away when the hold
  starts and then standing, the holder only pivoting with a light stick away): 'held': "0.02s RULES Holding the ball: 5 s count
  starts, the defender 1.50 m away" ... "5.01s RULES You: 5 seconds violation (held the ball 5.000 s without dribbling, passing or
  shooting, the defender 1.96 m away). Ball to defender."; the distance went 1.50, 1.80, 1.95 m in the first second and stayed 1.93
  to 1.96. 'close': "Closely guarded ... count starts" at 1.50 m, the count back to 0 from 0.5 s on, no call in 14 s.
- Stop condition: not met; no holder in these 40 'held' games held longer than 3.64 s, so none was stuck.
- Not done or not checked: the browser by eye (the scoreboard's "held" count reads the same `rules.closeT`); online (the count runs on the
  host, like every rule). A 5-second call never happened in a bot game, only in the scripted hold.
- Expected in CJ's game (for the Mediator to confirm): at /test/, holding the ball and only pivoting loses it at 5 s however far from the
  defender; full-court Watch games no longer sit for 22 s on a held ball.
Verdict (Mediator, 17 Dec 2026, 13:30): **Done.** Size 10 minutes; actual 24 (12:47 to 13:11).
1. Done. `node tools/regression.js` on Animation 3d771b7 (Mediator): browser and headless "same as baseline"; the baseline change is the
   one new key `holdCount: 'close'`.
2. Done, by the game's own Watch-bots loop instead of `sim/cli.js --rules full` (whose 2v2 plays one side only), stated in Results:
   'held' 20 of 20 games finished, longest hold 3.64 s, two runs identical. The Mediator's own runs with M35's finder agree: held-ball
   stalls 0 in 2v2 and 5v5 (seeds 1 to 3), stalled time 54% to 0.7% (2v2) and 59% to 1.8% (5v5); scores now 83-73, 64-64, 80-63, 83-66.
3. Done. 2v2 seed 10 reaches the horn (38 to 43).
4. Done. Scripted pivot away: called at 5.01 s with the defender 1.96 m away; 'close' never calls it.
5. Done. Files as listed, `pages.yml` on main sets 'held' on /test/.
Expected in CJ's game: at /test/, holding the ball (pivoting or not) loses it at 5 seconds however far the defender is; in bot games the
holder passes, shoots or dribbles before then, so full-court Watch games and Watch 5v5 keep moving, with scores in the 60s to 80s in 10
minutes instead of the 20s to 40s. The rare freeze left is a loose ball nobody chases (about 1 to 2% of the time).
Outside review (after two misses): -
CJ's game: -
