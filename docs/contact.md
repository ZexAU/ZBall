# Body contact: box-outs, post-ups and drives

`src/contact.js`. Touching players push each other with forces that come from their weight, a strength rating and
their stance. Nothing is scripted: the same rule decides a box-out, a backdown and a drive into a set defender.

## Ratings

| Rating | Where | What it does |
|---|---|---|
| Weight (kg) | Game menu (Player), builds, tuning panel (Player, Defender) | Momentum in a hit, and with strength how hard you push. Changing height in the menu keeps your build (weight scales with height squared). |
| Strength (0 to 99) | Game menu (Player), builds, tuning panel | Your most push force: weight × g × (pushBase + pushStrength × strength / 99). 60 is average. |

The builds: balanced 95 kg / 60, sharpshooter 90 / 45, slasher 98 / 65, big 116 / 85, unicorn 109 / 70. Defender builds: small
guard 86 / 50, average wing 98 / 60, big 113 / 80, elite rim protector 116 / 85. With the rules on, weight and strength
follow the player through the body swap like height does. The teammate uses its own two sliders (Body contact folder).

## The model

For two touching bodies, along the line between them:

1. **Impact.** On first touch the pair takes the momentum-weighted speed. A set body (on its feet, strong stance, barely
   moving) counts `brace` extra body weights, because its feet put part of the hit into the floor.
2. **Push.** After that they move together at one speed. Each body's legs push toward the speed it wants (stick, guard
   spot, bot) with at most its push force times its stance share: 1 when set (square, defending, L2, loading a shot),
   `pushJog` jogging or turned to run, `pushSprint` sprinting, `pushAir` in the air.
3. **Separation.** Contact only pushes. When one body wants to leave faster than the other follows, they part.
4. **Sideways** each body moves freely, so a driver who meets a set shoulder slides off it instead of stopping dead.

## Who takes part (M92, `contactAll`, on)

Every body on the floor, read from the players' list: you, the on-ball defender and the off-ball teammate by role as before, and everyone
else (2v2's help defender, 5v5's other seats) by their id, with their own weight, strength and stance. With it off, anyone but the first three is a wall: a player wedged
against one could not move at all, which froze 1 game in 8 (M85). A bot standing still, pressed by a team-mate who is after the ball (the named taker, or
one running toward a loose ball), steps aside at `giveWaySpeed`, to the side he already stands on; a person is never moved aside. Against you and the defender the
teammate keeps the two sliders above; against a fourth body he has his build's. A fourth body's shoves are never called as push fouls yet (fouls are off).

## In play

- **Box-outs** (rules on). When a shot goes up, the defender finds the nearest opponent within `boxRange` who is a
  rebound threat (within `boxZone` of the rim, or running at it), steps into them at no more than `sealSpeed`, turns
  its back to them facing the rim, and sits into them at `boxSit`. Once the ball hits the rim or board it lets go and
  goes for the ball. It reads a sideways step `defReaction` late, so a quick spin can beat the seal. The bots spin
  off a seal to the side they lean.
- **Post-ups.** With the ball, L2 (protect) within `postRange` of the rim and backed in to within a metre of the
  defender, you are posted up: the defender plays you chest to back and leans in at `postHold`. Keep backing in
  (left stick toward the rim). Heavier and stronger players back defenders down; lighter ones get held or moved.
- **Drives.** A sprint into a set, stronger defender is absorbed (the defender gives a few centimetres); into a lighter
  one, it carries them back.

## Fouls

First touch is still judged by `src/fouls.js` (charge, block, loose ball). A sustained shove is a **push foul**: a body
moved faster than `pushFoulSpeed` against its own wish, for `pushFoulTime`, by a body pushing into it. That is a loose
ball foul when nobody has the ball, a push-off (offensive foul) by the offence, or a pushing or shooting foul by the
defence. Box-outs and gradual backdowns stay under it. Every contact is a `CONTACT` line in the session log, with the
weights, forces and who gave ground.

## Measured (headless sim, 32 half-court bot games, seeds 1 to 32)

| | main before | with contact |
|---|---|---|
| Offensive rebound rate (both teams) | 32.5% | 22.2% |
| Fouls per game (both teams) | 13.9 | 1.8 |
| Possessions per game (both teams) | 131 | 114 |

Box-outs stop most crash-in loose ball fouls (a crasher meets a set back instead of running through), which is most of the drop in fouls. Possessions run a little longer,
mostly because a bot that protects the ball near the rim is now played chest to back.
