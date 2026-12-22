# R6a: a green shot on the move goes in

1. You were right. If you started a shot in the air while moving, a perfect green missed every time.
2. Going away from the basket it fell about 35 cm short. Going sideways it went about 60 cm wide. Going toward the basket it went about 90 cm long.
3. The game left part of your movement in the ball, and nothing allowed for it.
4. Now the shooter allows for his own movement, as he already does on a pass. A green goes in whichever way you jump.
5. Moving still costs you: the faster you drift, the further a badly timed shot misses, both short and long.

**What to look for on court:** press jump, push the stick away from the basket, hold the shot and green it. It should drop. Turn `shotAllow` to 0 and the same shot falls short.

Branch `r6a-shot-allow`, from `all2` (92d9021). Switch `shotAllow` (on), slider `shotMoveSpread` 0.08. Only shots by physics (`shotPhys` on).

## Cause: `shotPhys`, by its slider `shotPhysDriftCarry` (0.3)
A shot started in the air (Cross, then the right stick) is a "moving" shot. The ball's aim is worked out for a man standing still, and then 30% of his drift was added to the ball. On `start`, and here with `shotPhys` 0, the same shots go in.

`node tools/felt-shot.js`: a person's pad, no defender, released exactly on green, stick 30 ms after Cross.

| He runs | Drift | Before (`shotAllow` 0) | After |
|---|---:|---:|---:|
| away | 1.2 m/s | 34 cm short, miss | 8 cm long, in |
| sideways | 1.8 m/s | 62 cm aside, 5 to 14 cm short, miss | 6 to 7 cm long, in |
| toward | 2.4 to 2.5 m/s | 91 to 95 cm long, miss | 9 cm long, in |
| standing | 0 | 9 cm long, in | 9 cm long, in |

A release 36 ms early (still green) also goes in, 36 ms late (the meter says LATE) misses in every direction, with the stick at 30, 100 and 200 ms.

## The change (`src/shotphys.js`, `physShotAim`)
- With the switch on, none of the drift stays in a jump shot's ball. A layup's run (`shotPhysLayupCarry`) is not touched.
- His timing error counts 1 + `shotMoveSpread` x drift (m/s) times. It acts on early and late alike, so it is a wider spread and not a shortfall. A perfectly timed release has no error to widen. No dice.
- **Where 0.08 comes from.** NBA players make 37.1% of catch-and-shoot threes and 32.9% of pull-up threes (NBA.com player tracking 2025-26, in `research/G1-real-game.md` on `main`). If misses are a normal spread, that is a spread about 14% wider. Reaching 14% at 1.8 m/s, the game's sideways drift limit, is **a choice**: I found no measured drift speeds. Pull-ups are also harder for other reasons, so 0.08 may be too much.
- With it on, `shotPhysDriftCarry` is no longer read.

## Checked
- Switch off: `node tools/regression.js --node --set shotAllow=0` gives `all2`'s output byte for byte.
- Counted, not watched: nobody has looked at these shots on screen.
- All three switches on together: 20 of the 22 `npm run check` tools I ran pass. `dunk-window-check` fails with the same output when the switches are off, and `gather-steps` fails on `all2` too, on the same foot slide.
