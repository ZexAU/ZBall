# R6a: a green shot on the move goes in

1. You were right. If you started a shot in the air while moving, a perfect green missed every time.
2. Going away from the basket it fell about 35 cm short. Going sideways it went about 60 cm wide. Going toward the basket it went about 90 cm long.
3. The game left part of your movement in the ball, and nothing allowed for it.
4. Now the shooter allows for his own movement, as he already does on a pass. A green goes in whichever way you jump.
5. Moving still costs you. The faster you drift, the further a badly timed shot misses, and a green at the early edge of the window can still miss.

**What to look for on court:** press jump, push the stick away from the basket, hold the shot and green it. It should drop. Turn `shotAllow` to 0 and the same shot falls short.

Branch `r6a-shot-allow`, on `all2` (5602e23), code final at 0d5e4ca. Switch `shotAllow` (on), slider `shotMoveSpread` 0.08. Only shots by physics (`shotPhys` on).

## Cause: `shotPhys`, by its slider `shotPhysDriftCarry` (0.3)
A shot started in the air (Cross, then the right stick) is a "moving" shot. The ball's aim is worked out for a man standing still, and then 30% of his drift was added to the ball. On `start`, and here with `shotPhys` 0, the same shots go in.

`node tools/felt-shot.js`: a person's pad, no defender, on `all2` with `shotPhysTimeSpeed` 0.5, stick 30 ms after Cross, let go at the centre of the green.

| He runs | Drift | Before (`shotAllow` 0) | After |
|---|---:|---:|---:|
| away | 1.2 m/s | 31 to 32 cm short, miss | 12 cm long, in |
| sideways | 1.8 m/s | 62 to 63 cm aside, 2 to 11 cm short, miss | 9 to 10 cm long, in |
| toward | 2.4 to 2.5 m/s | 94 to 98 cm long, miss | 12 cm long, in |

**The early edge of the green.** Shots off a run and shots started in the air, 17 staged cases a row, misses:

| Let go before the centre of the green | `shotMoveSpread` 0 | 0.08 |
|---|---:|---:|
| 36 ms (the meter still says GREEN) | 10 | 15 |
| 24 ms | 0 | 1 |
| 12 ms or on it | 0 | 0 |

Standing still, 36 ms early goes in. Most of these misses come from the harder shooting `all2` now has (`shotPhysTimeSpeed` 0.5; at the old 0.28 they all went in), and moving adds a few. They are 7 to 18 cm short.

## The change (`src/shotphys.js`, `physShotAim`)
- With the switch on, none of the drift stays in a jump shot's ball. A layup's run (`shotPhysLayupCarry`) is not touched.
- His timing error counts 1 + `shotMoveSpread` x drift (m/s) times. It acts on early and late alike, so it is a wider spread and not a shortfall. A perfectly timed release has no error to widen. No dice.
- **Where 0.08 comes from.** NBA players make 37.1% of catch-and-shoot threes and 32.9% of pull-up threes (NBA.com player tracking 2025-26, in `research/G1-real-game.md` on `main`). If misses are a normal spread, that is a spread about 14% wider. Reaching 14% at 1.8 m/s, the game's sideways drift limit, is **a choice**: I found no measured drift speeds. Pull-ups are also harder for other reasons, so 0.08 may be too much.
- With it on, `shotPhysDriftCarry` is no longer read.

## Checked
- Switch off: whole bot games, 2v2 seed 71 and 5v5 seed 72, three minutes each, are identical to `all2`. (`tools/regression.js` is identical too, but the checker showed it never reaches this code, so it proves nothing here.)
- **Fresh checker, who saw none of the building: holds up** (`checks/R6.md` on `claude/project-thread-9zv6vm`, on the older `all2` with 0.28). In its own spots and bodies 152 of 156 greens on the move went in, against 0 of 156 with the switch off. The code has not changed since; only `all2` under it has.
- Alone it changes little for bots, who rarely start a shot in the air.
- Counted, not watched: nobody has looked at these shots on screen.
