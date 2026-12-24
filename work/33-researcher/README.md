# 33-researcher

Results: `results/33-data.md`, `results/33-conclusion.md` (the key to the letters is only there and in `lot.json`).
Needs a checkout of the game at 3d6ba2c (GAME, here /home/user/game) and node packages three, playwright-core, pngjs in NODE_PATH.

**Build**, in this order: `build-pool.js` (pool-players.js, from the recordings, mended by `clean.js`), `make-player.js GAME` (player-man.js, way one; search in `search33.js`), `build-bounce.js` (bounce.js), `make-two.js GAME` (man-two.js, way two), `build-page33.js GAME OUTDIR COMMIT`. `touch.js` is the one owner of upper body and ball; `up33.js` is way two's upper body.
**Men**: `require('./men33.js')('one' | 'two' | 'a6' | 'F')`.
**Measure**: `real-table.js` (players), `ours-table.js`, `seven33.js`, `wild.js`, `runs.js`, `legs.js`, `carry.js`, `tips.js`, `feet.js`, `stand.js`, `go180.js`, `start.js`: all take the man's name. `noball.js` takes none. Outputs: `*-one.txt` and so on.
**Look**: `strip.js`, `film33.js OUTDIR stand|start|run|about`, `films/`.
**Page**: `page-test33.js PAGEDIR OUTDIR`; `replay33.js VISIT.json` plays a kept visit again (check out the commit in its `build` first).
