# 200 games of the night of 18 December 2026 (seeds 1 to 200)

Data only, for M118, M119 and M108 (`mediator/TASKS.md` on main). Never merged into main; deleted when those are done. Fetch only this branch when you need it:
`git fetch --depth 1 origin night-1218 && git show FETCH_HEAD:track-200.tar.xz > track-200.tar.xz`

- `track-200.tar.xz`: `game-5v5-<seed>.tsv`, where everybody and the ball was, five times a second, the possessions and their points. The columns: search for "Track files (M106" in `tools/stall-find.js` on main, which writes their README.
- `logs-200.tar.xz`: `game-5v5-<seed>.txt`, each game's whole text log: every SHOT line with its chance, contest and roll, passes, steals, rebounds, fouls off.

Played by commit 95f5c18 (main): 5v5, ten identical 75-overall bots, 10 minutes, seeds in turn at explore 0, 0.2, 0.5, 0.5 (seed 1 is 0). The whole night is 5,295 games, on CJ's PC in `stall-runs/2026-12-18/` (and `stall-runs/_pack/`: the positions of seeds 1 to 1600).
