# Reaching for the ball

`src/reach.js` holds one state shared by every player (you, the teammate, the defender) and every reason to put a
hand on the ball: rebounds, loose balls, passes, alley-oops, blocks and pokes.

## What it does in play

- **The arm envelope.** Each shoulder has a sphere as long as the arm. Shoulders sit at 0.82 × height, and the arm
  length comes from the standing reach fit used everywhere (0.5 × height + 0.79 × wingspan), so a straight arm
  overhead ends at standing reach. Below head height the hands can't reach far behind the back (`reachBehind`).
- **Starting a reach.** Each physics step, a free ball's flight is looked ahead `reachLead` seconds (gravity only,
  the body carried by its own speed, a jump included). If it will come into the envelope above `reachLow` (scaled
  to the player's height), the player starts reaching and the hands go toward where it will arrive.
- **Securing it.** Once the hands have been up `reachHandTime`, a ball inside the envelope is caught by the hands.
  The body no longer bounces it off the head or shoulders. A ball coming at the hands faster than
  `reachSecureSpeed` is too hot to hold and bounces off as before.
- **Who may reach.** Nobody touches a shot on its way to the rim (that is a block, decided at release) until it has
  hit the rim or board, or dropped below the rim. Each player waits out their own cooldown after letting go of the
  ball. The defender goes for loose balls only in a game (rules on), as before.
- **Below `reachLow`** nothing changed: the waist-high pickup, the pass catch and the teammate's catch zone take the
  ball as they always did.

Going up for a rebound is just a jump: the envelope rises with you, so the hands meet the ball higher.

## For arm rigs

`handTargets(who)` with `who` = `'you'`, `'mate'` or `'def'` returns:

```
{ L: { x, y, z, w } | null, R: { x, y, z, w } | null, shoulderL, shoulderR, kind }
```

`L` and `R` are palm centres in world metres, already clamped to the arm's length from that shoulder, with a blend
weight `w` from 0 to 1. `null` means the default pose. `kind` is `loose`, `rebound`, `catch`, `oop`, `block`,
`poke` or `null`. The game judges catches from the same reach, so what a rig draws is what was decided.

- Free ball (rebound, loose ball, pass, alley-oop): both palms either side of the ball, ahead of where it is coming in.
- Block or contest (your arm up, the defender's raised arm): the right hand at the raised fingertips.
- Poke (yours): the hand travels to the ball for `stealHandTime`, stays out while you recover, and eases back.
  A defender's poke on a dribble (M155, `pokeHand`): the hand is where the game has it (`pokeDrawn`), on its way or on the ball.
  Off: the near hand goes to the ball as the poke clock runs.

## Who jumps (M127, `jumpAll`, 2v2 and 5v5; `src/help.js`)

Any bot can leave the floor, whatever his job; a person jumps with Cross, as before.

- **A loose ball in the air** (`ballJumpNow`). The ball's flight from where it is now (`jumpFlight`: until it meets the ring or the glass) is read his reaction after the last thing it
  met. He goes when leaving now puts his hands on it sooner than leaving later or staying down, the ball is over his standing reach when he meets it, and he would not land over a line.
  A pass of his own side is its receiver's. A shot still on its way to the rim is nobody's.
- **A shot or a finish** (`shotJumpNow`, defenders). A jump shot started within `defBlockRange`: up, his reaction late, as the man guarding the ball does. A dunk or lay-up: the
  rim man's reading (`rimJumpPlan`): he steps in and goes up if his hand can get onto the ball's path.
- **In the air** he keeps the way he was going until he lands (0.66 s at 0.70 m). His hands take a ball inside the arm envelope, slow enough to hold (`airHands`).
- `node tools/jump-count.js` counts who jumped, for what and what came of it; `staged` drops a ball between two men.

## Rebound jump assist

A jump for a loose ball or a rebound takes off toward where the hands can meet it (`reboundAssist()` in
`src/reach.js`). It is shared: your jumps, a bot's jumps (bots press the same Cross) and a controller-driven defender's
jump all use it, each with their own rebounding rating (`rateRebound`, the defender's `defRebound`).

- At take-off the ball's flight is looked ahead over the jump's own air time. The take-off is pushed toward the point
  where the ball comes into the hands' reach with the least change of speed, aiming well inside the reach.
- Plausible only: at most `reboundAssistMax` (2 m/s) of push, the ball must meet the jump within `reboundRange`
  (2.5 m) of the take-off, and an assisted jump does not steer in the air. With the stick let go it keeps its
  take-off line instead of braking in the air.
- Your input decides: a stick pushed more than `reboundRespect` (90°) away from the ball's direction gets no assist.
- The rating scales it: rebounding 0 gets 25% of the push, 99 all of it, times `reboundAssist`.
- A defender's jump at a loose ball no longer lunges at the shooter; block jumps at shots are unchanged.
- Rebounding is in the game menu under Defence. It is not priced in the build budget yet (`costRebound` 0).

## How pokes reach (unchanged rules)

Right stick left or right off the ball picks the hand on that side. The hand lands `stealHandTime` (0.1 s) later, and
at that moment the poke is judged: the ball has to be on that side of you, within `stealReach` (0.9 m) of a point
0.35 m out to that side and 0.45 m in front of you, and not behind the handler's body. Then the timing decides: it
steals only if it lands inside a window where the ball is loose in their hands (just after a catch, or just before
a pass). The reach state now only supplies where the poking hand is drawn.

## Alley-oops

Alley-oops are finished from the air now (`src/oop.js`, the Alley-oops section of the README): a pass caught in the air
near the rim with R2 held is a dunk, with the shot stick a lay-in. While that finish runs, `handTargets('you')` returns
`kind: 'oop'`: both palms on the ball, then the right hand over the top for the slam. Putbacks off a rebound are still to
come.

**A poke is a hand on the ball (M155, `pokeHand`, on; `stepPokeHand`, `src/defender.js`).** See `docs/rules.md` "A poke is a hand on the ball".
He takes the ball no further behind him than `reachBehind` (M136, `pokeFront`), as before.

**Poking a dribble on a clock (`pokeHand` 0; M136, `pokeFront`, on).** A defender's poke clock (`stepPoke`, `src/defender.js`) also asks the envelope whether the ball is behind him (more than `reachBehind` behind his middle): then it does not run. Only that part is asked, not the arm's length: the envelope belongs to an upright man, and he bends down to a low dribble. `node tools/hands-check.js` stages it.
