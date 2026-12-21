# ratings/ (I6 scripts)
Run with node 22 from this folder; pass the unpacked game folder (ZBall at 15955a0, after `npm ci`) as the first argument. Nothing is written into the game folder.
- `rating-scale.js [--md]`: the proposed ratings as body quantities, 50/75/99 and their sources (arithmetic only).
- `price-proxy.js <game> [--games 40] [--minutes 10] [--five 20] [--only pokeReach,pokeTime,react,passSpeed] [--out f.json]`: plays the headless sim (1v1 half court, and 5v5) with one slider moved down and up, on the same seeds. 340 games took 43 min on 4 cores.
- `price-new.js <game> <result.json>`: checks today's price scale and turns the proxy runs into would-be weights.
- `price-proxy-result.json`, `price-new-output.txt`, `price-proxy-progress.txt`: the run used in I6-ratings.md.
