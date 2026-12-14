# Dribble moves tech demo (demo/dribble/)

A standalone prototype, outside the game engine, of fluid dribble moves: control dribble, speed dribble, crossover, between the
legs, behind the back, hesitation, spin, and a chained combo. Open `demo/dribble/index.html` (GitHub Pages:
`https://zexau.github.io/ZBall/demo/dribble/`). It is not wired into player controls; CJ decides how it goes into gameplay.

## How it works (so it can be worked back into the engine)

- **The ball is the master** (`demo/dribble/dribble.js`). A move is a list of *touches* (hand, catch time, release time, catch and
  release point in the body frame). Between touches the ball flies on a solved trajectory (gravity, one floor bounce with
  restitution 0.775, 0.9 of the horizontal speed kept) that arrives at the next hand at the next touch time. During a touch the
  hand carries the ball on a Hermite path that matches the ball's velocity in and out, with the palm on the ball. So hand,
  bounce and release timing agree by construction; the check measures it (hand-ball gap, every touch).
- **Body**: root path, feet planted in the world, two-bone IK for legs and arms. Feet step reactively (a foot that falls behind its home under the hips steps), plus explicit steps in a move. Above 1.2 m/s the steps keep a metronome (the older foot goes once a step time has passed), so left-right and right-left gaps are equal. The PD layer feeds the target velocity forward, otherwise the pelvis trails its target by 2*zeta*v/wn (15 cm at 3.4 m/s) and the stride looks lopsided (this was the limp CJ saw: steps 0.12 s apart, then 0.28 s).
- **Momentum (the Toribash feel, honestly scoped)**: on top of the IK pose a PD layer tracks the targets with spring-dampers:
  pelvis position and heading, trunk lean / roll / twist (with inertial coupling to pelvis acceleration so the upper body lags
  and overshoots), head, elbows, knees. A hand is pinned to the ball while it is in the hand; a pelvis that would run out of leg
  reach sinks, and a hand out of reach pulls the spine toward it. This is **PD tracking of a kinematic target, not a free-balance
  ragdoll**: the feet are planted and the root is tracked, so nothing falls over. A full ragdoll that balances through a crossover
  is a control-research problem (DeepMimic class); this layer is the step that is useful now and a base for it. The "Momentum"
  checkbox in the page turns it off to compare.
- Moves are functions in `demo/dribble/moves.js` (`crossover(plan, t, hand)` etc.) that add touches and body keys at a time and
  return when and in which hand the next touch starts, so they chain; the combo is the list in order.

## Numbers: what is sourced and what is authored

Targets live in `data/reference/dribble-<move>.json` (scalars: unit, min, max, source, kind measured / derived / authored) with
the sources in `data/reference/sources.json (ids hirata2011, fiba-ball, COACH for authored)`. Be clear about how thin the literature is:

- **Measured**: Hirata et al. 2011 (ISBS, 10 skilled and 30 unskilled men, VICON 250 Hz, 10 m speed dribble): hand contact time
  0.39 +- 0.02 s skilled, 0.28 +- 0.07 s unskilled, and catch / release height 40.3 / 32.5 % (skilled), 56.0 / 42.3 % (unskilled).
  The page does not say what the percentages are of, so only the ratio (1.24 and 1.32) is used. FIBA's drop test fixes the bounce.
- **Not reachable**: CMU's basketball mocap (the server is not on the sandbox allowlist and other repositories are out of scope).
  The mocap thread owns retargeting; `npm run export:dribble` writes every clip as plain JSON joint positions for its per-joint
  comparison. When real dribble mocap arrives, replace the *authored* scalars first.
- **Authored** (coaching convention and judgement, flagged `authored`): ball heights, tempo, crossover width, hesitation speed
  dip, spin duration and so on. These guard regressions, not realism.

## Checks and tools

- `npm run check:dribble` (part of `npm run check`): every move baked and gated on: every flight solved, every catch on the way up,
  hand on the ball within 2 mm in every touch, arm always reaches, legs never over-stretched, bone lengths kept, planted feet do not
  slide, ball above the floor, even gait (left-right vs right-left step gap and left vs right step length within 15% while running), then the reference scalars. `--kin` runs without the momentum layer, `--verbose` lists touches.
- `npm run sheet:dribble`: contact sheets (12 frames, side and three-quarter) to look at.
- `npm run export:dribble`: JSON joint positions at 60 Hz.

## Known limits / follow-ups

- The combo skims a thigh with the ball by up to 5.5 cm (the check tolerance is 6 cm); the ball path should be re-planned round
  the leg, ideally by the solver rather than by hand-placing points.
- Stick figure only; the wrist has no articulation, the ball has no spin, and the hand never grips.
- Each move is authored for a right-hand start and mirrored; footwork is reactive with a few explicit steps, not mocap.
- Not in the game: wiring into `ctl.move` / `src/stance.js` MOVES, reach limits against a defender, rules (travel, carry).
