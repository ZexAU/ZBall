# R6c: a rebound jump at pace no longer flies past the baseline

1. You were right. A sprint into the glass carried you past the ring until the wall stopped you, over 3 m beyond it.
2. The game kept all your speed when you jumped, and added a little more in the air. No swarm switch causes it; the game was like that before.
3. Now he plants before he jumps, as any two-foot jump does, and about half his speed goes.
4. If he needs more speed to reach the ball, he keeps just enough. He still got the ball in every staged case.
5. Bots follow the same rule. They never flew past the line, because they refused those jumps.

**What to look for on court:** sprint at the basket for a rebound and jump. You should come down near the ring with the ball, not past the line. Turn `reboundPlant` to 0 to see the old jump.

Branch `r6c-rebound-plant`, from `all2` (92d9021). Switch `reboundPlant` (on, Realistic movement), slider `reboundPlantKeep` 0.54.

## Cause
Three things add up, all in `start` too: the take-off keeps the whole run (`airKeep`, M63), the rebound assist adds up to 2 m/s toward the ball, and holding the stick adds speed in the air (`airControl`).

`node tools/felt-rebound.js`, a person's pad. "Past the ring" is where he stops; the baseline is about 1.6 m past it and a wall stops him at 3.26 m.

| Run and ball | Speed in | In the air, before | after | Past the ring, before | after | Ball |
|---|---:|---:|---:|---:|---:|---|
| Run, ball 1.2 m in front of the ring | 4.5 m/s | 5.3 | 2.4 | 2.23 m | 0.38 m short of it | got it |
| Sprint, same ball | 6.4 | 7.0 | 3.5 | 3.26 m (wall) | 0.06 m | got it |
| Run, ball over the ring | 4.5 | 5.4 | 2.4 | 3.26 m (wall) | 0.79 m | got it |
| Sprint, ball over the ring | 6.4 | 7.0 | 3.5 | 3.26 m (wall) | 1.23 m | got it |

## The change
- `reboundPlant` (`src/reach.js`): he leaves the floor with the least of his run that still gets his hands to the ball, no less than `reboundPlantKeep` of it. There is no plant under 2 m/s, or for a ball that is not ahead of him.
- The assist may still bend his line but not give the speed back, and the stick in the air can't either.
- You, the defender, the team-mate, the helper and bots all use it. Bots also count on it when they judge whether they would land out (`ballJumpNow`).
- **Source for 0.54:** in two-foot jumps off a short run, players went from 2.91 to 1.73 m/s with a hop, and from 3.11 to 1.53 m/s with a step-close: 59% and 49% kept ([Gutiérrez-Dávila, Campos and Navarro, "A Comparison of Two Landing Styles in a Two-foot Vertical Jump"](https://core.ac.uk/download/148655606.pdf)). 0.54 is the middle. **Above about 3 m/s nobody measured it.** The dunk's take-off in this game keeps about the same share, roughly 7 to 3.7 m/s (M131).
- **Not done:** you said the plant turns speed into height. The jump's height is unchanged here; I only take the speed.

## Checked
- Switch off: `node tools/regression.js --node --set reboundPlant=0` gives `all2`'s output byte for byte.
- Counted, not watched: nobody has looked at these jumps on screen.
- All three switches on together: 20 of the 22 `npm run check` tools I ran pass. `dunk-window-check` fails with the same output when the switches are off, and `gather-steps` fails on `all2` too, on the same foot slide.
