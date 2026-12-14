# Game rules

The rules layer (issue #3) lives in `src/rules.js`. It runs inside the physics step, so the browser game and the
headless sim play by exactly the same rules (`npm run check` plays a rules game in both and compares them).

Pick the rules in the game menu (Options, then **Game**) or the **Rules** folder of the tuning panel:

| Mode | What it is |
|---|---|
| Free play (default) | No rules, clocks or possessions: the sandbox the game always was. Nothing below applies. |
| Half court | One basket (east). Check ball at the top of the key after every make, turnover and violation. After a defensive rebound or a steal, the new offence has to take the ball behind the arc before a basket counts. The half-court line is out of bounds. |
| Full court | Both baskets. You attack east. After a make, the other team inbounds under that basket; after a turnover, from where the ball went out. |

**Teammate** (menu or panel) puts the teammate on the floor or takes it off for 1v1.

## Teams and possessions

- **Home** is you and the teammate; **away** is the defender. Home has the ball first.
- **A possession** changes on a made basket, a defensive rebound, a steal, out of bounds and a shot clock violation.
  An offensive rebound keeps the possession.
- **Who has the ball** is the ball handling state: you while you hold or dribble it, the teammate while it holds it.
  With the rules on, the defender goes after loose balls (missed shots off the rim or board, pokes, stray passes) and
  grabs one within `defSecureReach` (0.75 m) of its centre, `defSecureDelay` (0.25 s) after it last deflected it.
  A missed shot it grabs is a defensive rebound; any other loose ball is a steal.
- **The defender can't carry the ball yet** (that is issue #2). When the away team gets the ball, the rules log it,
  count it as a skipped possession, and give the ball straight back to you with the restart their possession would
  have ended in: a check at the top in half court, an inbound under the basket you defend in full court. Bots
  only have to set `TEAM_CAN_PLAY.away` once a defender can play offence; everything else is written for either team.

## Scoring

- A made basket counts for the team attacking that basket. A jump shot is worth 3 if the shooter's feet (the
  take-off spot for a jump shot) were behind the arc, and 2 otherwise. A loose ball that drops in (a tip, a pass
  that falls through) is worth 2.
- Half court: a basket by a team that hasn't cleared the ball after taking it over doesn't count, and the ball goes
  to the other team. A ball in the west basket doesn't count.
- With the rules on, every shot aims at the basket you attack, wherever you stand (free play still aims at the
  basket on your half). The defender guards that basket too.

## Out of bounds

- The ball is out when it touches the floor on or past a line (the lines are out), or hits a wall.
- The ball handler is out when their feet touch a line: the centre of their body within 0.12 m of it.
- It goes against the team that touched the ball last (hands, body, a deflection, a poke). A missed shot that goes
  out is a team rebound for the other side, not a turnover.

## Clocks

- **Game clock** `gameMinutes` (10), one period. It runs while the ball is live and stops while it is dead. At zero,
  a shot already in the air still counts; then the game is final and the scoreboard says so.
- **Shot clock** `shotClock` (24 s, 0 = off). It stops once a shot hits the rim. An offensive rebound after that
  puts it back up to `shotClockOreb` (14 s) if it shows less; a change of possession resets it in full. At zero with
  no shot in the air it is a violation; with a shot in the air, the shot has to hit the rim.
- **Dead ball** `deadBall` (1 s): after a make, a turnover or a violation the ball is dead this long, nobody can pick
  it up, and then play restarts.

## What is logged

Every decision is a `RULES` line in the session log, in plain words, for example:

```
RULES  Three-pointer for you: +3. You 3, Defender 0
RULES  The defender secured the loose ball 2.03 m high
RULES  Defensive rebound, defender.
RULES  Defender ball after a defensive rebound: skipped, the defender can't carry the ball yet (issue #2). Back to you.
RULES  Check ball at the top for you after their skipped possession at 4.8, 0.0. Shot clock 24, game clock 1:53. You 3, Defender 0
RULES  You stepped out of bounds with the ball at 0.11, 0.00 (the half-court line). Ball to defender.
RULES  You: shot clock violation (24 s without a shot that hit the rim). Ball to defender.
```

The game keeps a box score per team (`rules.box`): possessions (and skipped ones), points, field goals and threes
made and attempted, offensive and defensive rebounds, steals, and turnovers by kind (steal, out of bounds, shot
clock). The final horn logs a summary line; the headless sim prints it summed over many games.

## Not yet

- Travelling and fouls are issue #4.
- The backcourt rule and the 8 (or 10) second rule are not in.
- Inbounds are simplified: the ball is given to you on the court at the inbound spot, with no inbound pass.
