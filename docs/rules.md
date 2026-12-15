# Game rules

The rules layer (issue #3) lives in `src/rules.js`. It runs inside the physics step, so the browser game and the
headless sim play by exactly the same rules (`npm run check` plays a rules game in both and compares them).

Pick the rules in the Play flow's Rules step or the pause menu's **Rules** screen (Options) or the **Rules** folder of the tuning panel:

| Mode | What it is |
|---|---|
| Free play (default) | No rules, clocks or possessions: the sandbox the game always was. Nothing below applies. |
| Half court | One basket (east). Check ball at the top of the key after every make, turnover and violation. After a defensive rebound or a steal, the new offence has to take the ball behind the arc before a basket counts. The half-court line is out of bounds. |
| Full court | Both baskets. You attack east. After a make, the other team inbounds under that basket; after a turnover, from where the ball went out. |

**Players** (game menu) picks 1v1, 1v1 with the teammate, or 2v2. In 2v2 home is you and the teammate, away is red and
orange, and every player can carry, pass and shoot; a catch by either player on a team keeps the possession going.

## Teams and possessions

- **Home** is you and the teammate; **away** is the defender. Home has the ball first.
- **A possession** changes on a made basket, a defensive rebound, a steal, out of bounds and a shot clock violation.
  An offensive rebound keeps the possession.
- **Who has the ball** is the ball handling state: you while you hold or dribble it, the teammate while it holds it.
  With the rules on, the defender goes after loose balls (missed shots off the rim or board, pokes, stray passes) and
  grabs one within `defSecureReach` (0.75 m) of its centre, `defSecureDelay` (0.25 s) after it last deflected it.
  A missed shot it grabs is a defensive rebound; any other loose ball is a steal.
- **Every player keeps their own body** (src/players.js, issue #2). The team with the ball runs the ball handler's
  code on its player's body and the other team the defender's, so a defensive rebound or a steal keeps the ball live:
  the player who won it has it and attacks from where they are, and the player who lost it defends. In half court
  the new offence first clears the ball behind the arc.
  Every change of possession on a live ball sets the flag (`rulesGained`). Until the ball is cleared a bot never shoots
  or drives; with a dead ball (picked-up dribble, can't walk out) it passes or holds on the pivot (`bot.js` `decide`).
- **A team that can't attack** (the opponent bot switched off with Opponent's ball: Skipped, or 2v1 with the teammate
  on) has its possessions counted as skipped: the ball goes straight back to you with the restart their possession
  would have ended in, a check at the top in half court, an inbound under the basket you defend in full court.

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
- The ball handler is out when their feet touch a line: the centre of their body within 0.12 m of it. The lines are
  on the floor, not walls in the air: a player in the air is where they last touched the floor (their take-off spot)
  until they land. A jump from inbounds can catch a ball over the line and save it by letting it go (a shot or a
  pass) before landing; coming down out of bounds with it is out. A jump from out of bounds is out.
- It goes against the team that touched the ball last (hands, body, a deflection, a poke). A missed shot that goes
  out is a team rebound for the other side, not a turnover.

## Dribbling and holding the ball

All of these are on with the rules and come from what the bodies and the ball do, never a roll (src/handling.js,
src/player.js, src/rules.js).

- **Dead dribble** `deadDribble` (on). A dribble that is picked up is dead: a jump while dribbling (gathered to
  the chest, a jump stop), a gather for a layup or dunk, or a forced pick-up (below). The ball can't be dribbled
  again, so a double dribble is never possible: moving the stick no longer starts a dribble. The handler passes,
  shoots or pivots. The scoreboard shows `dead ball`. A catch, a rebound or a restart is a live ball again (see the next item).
- **Catching the ball** `catchPivot` (on, needs `deadDribble`). A pass caught, a rebound or a ball given at a restart is a
  live ball with a pivot foot, a triple threat: pass, shoot or dribble. It uses the same footwork as a dead ball (the
  gather and pivot foot below, `src/pivot.js`), so there is no second set of rules. Standing, either foot can be the
  pivot: the first step with the stick picks it. Caught on the move, the gather applies: the stick steers one more step,
  the first foot down is the pivot, the second stops you. **Movement starts the dribble** (CJ, 15 Dec): a push of the left
  stick past `catchDribbleStick` (0.5) starts it at once, in that direction, with the first dribble before the pivot foot lifts
  (legal), and so does R2 held with any move; the dribble starts at the catch on the run and carries on at speed. A lighter
  touch pivots (the free foot steps, the hips turn, the pivot foot stays). No button is needed; Circle (M) still works. A
  stick pushed before the catch dribbles at the catch (the push is read every frame, `inputBuffer` covers Circle). Once the
  dribble starts it frees the feet; a later pick-up is dead and only pivots. Bots drive with the stick, the online friend's
  stick is sent like the rest. Off (or rules off, as in Free play) the stick starts the dribble from a catch, and
  `autoDribble` (off: nothing starts it but Circle) decides whether it does.
- **The gather.** A dribble picked up on the move gets two steps to stop, as in the rules. The stick still steers
  the first step, and the foot it lands on is the pivot foot. The second is the stopping step: the feet brake. The
  footfalls are the sim's own (a step every stride length of floor covered, `stepFootfall` in src/pivot.js), so which
  foot lands first is decided by where the feet are, and the log says which. Picked up standing still, or landed from
  a jump (a jump stop), both feet are down together and either can be the pivot.
- **Pivot foot** (src/pivot.js). Once the feet have stopped, one foot is planted and stays exactly where it is until
  the ball is passed or shot. A white mark on the floor shows it, and the drawn foot stays on the mark.
  - *Which foot.* After a stride stop, the first foot down. With both feet down, `pivotFootPick`: `auto` (the
    default: your first step picks it, the foot you do not step with stays; a step straight ahead or back is taken
    with the ball-side foot), `left` or `right`. Until you step, the body may square up where it stands.
  - *Steps.* The left stick steps with the free foot and the body goes with it, at `pivotStepSpeed` (2.2 m/s). The
    body stays within `pivotRadius` (0.45 m at 1.9 m tall, scaled by height) of the planted foot, which is a full
    stride of the free foot, and no closer than 0.1 m. At full stride the step stops: further would lift the pivot
    foot. Let go of the stick and you stay where the step put you.
  - *Which side.* The pivot foot stays on its own side of the hips. The body can lean across it by `pivotCross`
    (0.2 m, a crossover step) and no more, so guarded and square to the basket, a left pivot foot lets you step out
    to the right, forward and back, and only a short way to the left. Turning the hips changes which way that is.
  - *Turning.* A turn of the body is a turn on the planted foot: the body swings round it by the angle it turned,
    at the speed of a step at most, so a wide stance turns slower than feet together. L2 (protect) is a reverse
    pivot: your back turns to the defender and your body swings round the foot to put itself between them and the
    ball. Unguarded, the body faces where the stick steps. A shot or a pass squares the shoulders as it always
    does and the feet stay put.
  - Bots and the online friend go through the same code, so they are held to the same footwork.
- **Travelling.** The stick can never lift the pivot foot, so stepping never travels: the step just stops at full
  stride. Jumping lifts it: jumping while holding the ball (not dribbling) and coming down still holding it is a
  travelling violation, so a jump off the pivot foot has to end in a shot or a pass. A jump from a dribble that lands
  holding the ball is a legal jump stop (the ball is dead after it, either foot can be the pivot).
- **Forced pick-up** `pickupCrowd` (0.3 m, below 0 = off). A dribble whose bounce lands within the defender's body
  radius plus this (its low hands) has no room to come back up, so the handler picks it up and the dribble is dead.
  The body shield counts: with the handler's body between the defender and the ball (protect, L2, or the off arm)
  it can't happen. Keep the ball on the far side or away from the defender's feet. A defender's poke can still come
  first if the dribble has stayed in its reach long enough.
- **Closely guarded** `closeGuard` (5 s, 0 = off) and `closeGuardDist` (1.8 m). Holding the ball (not dribbling)
  with the defender within that distance, centre to centre, for that long is a violation. Stepping away from the
  defender, or the defender backing off, resets the count. The scoreboard shows the count.

The box score counts violations (`tovViol`: travelling and 5 seconds) and forced pick-ups (`forced`).

## Clocks

- **Game clock** `gameMinutes` (10), one period. It runs while the ball is live and stops while it is dead. At zero,
  a shot already in the air still counts; then the game is final and the scoreboard says so.
- **Shot clock** `shotClock` (24 s, 0 = off). It stops once a shot hits the rim. An offensive rebound after that
  puts it back up to `shotClockOreb` (14 s) if it shows less; a change of possession resets it in full. At zero with
  no shot in the air it is a violation; with a shot in the air, the shot has to hit the rim.
- **Dead ball** `deadBall` (1 s): after a make, a turnover or a violation the ball is dead this long, nobody can pick
  it up, and then play restarts.
- **Pause after a make** `makePause` (2 s): after a made basket (or last free throw) the ball stays dead for this long if
  it is more than the dead ball pause, so the moment lands (callouts, crowd). The game and shot clocks are stopped
  while the ball is dead. The sim and the regression use it too, so they stay deterministic. 0 falls back to `deadBall`.

## Fouls and free throws

Fouls (issue #4) live in `src/fouls.js`. They are called only with the rules on and fouls on (**Fouls** on the Rules screen in the
pause menu, or **Call fouls** in the **Fouls** folder of the tuning panel; with them off, bodies still bump and push but
nothing is called), and they are judged from what the bodies did, never rolled. Every judgement is a `FOUL`
line in the session log; the call is a `RULES` line.

**Body contact.** The moment an offensive body (you, or the teammate) first touches the defender's (centres closer than
two body radii plus `foulTouch`, 0.04 m), the contact is judged on the velocities of the step before they met:

- **How hard:** the closing speed along the line between the two. Under `foulMinClose` (1.5 m/s) it is incidental
  contact and play goes on.
- **A bump, not a foul:** whoever moved in did it at no more than `foulBumpSpeed` (4.6 m/s, just above a jog). The
  bodies push back on each other so nobody walks through anybody, but there is no whistle: a back-down, a box-out, a
  handler leaning into a set defender. Only a sprint into someone is a blocking foul, a charge or a loose ball foul.
  The exception is a shooter: an unset defender moving into a player in the act of shooting still fouls.
- **Who moved into whom:** each body's speed toward the other, both in the log line.
- **Legal guarding position:** the defender on the floor, facing the player within `foulFaceAngle` (90°), moving toward
  them no faster than `foulSetSpeed` (0.5 m/s; sliding sideways or backing off is always fine), outside the restricted
  area (`restrictedArea`, 1.22 m from the rim), held for `foulSetTime` (0.3 s), and, against a player in the air,
  since before they left the floor. A defender in the air keeps its position (verticality) if it carries no faster than
  `foulJumpSpeed` (1.2 m/s, a little over the 1.0 m/s block lunge) toward the player.

A legal defender who is run into draws a **charge** (an offensive foul: a turnover, the ball to the defence, no free
throws). Anything else is a **blocking foul** on the defender, or a **shooting foul** if you were loading a shot (or a
dunk or layup) or were still in the air after letting it go. With nobody holding the ball (a rebound, a poke), nobody is
guarding anybody: whoever moved into the other more commits a **loose ball foul**.

With fouls on, the defender goes round a body in its path (`defAvoidGap`, 0.15 m clear) instead of running through it,
which would otherwise be a blocking foul every time it sprints back on defence. The 1v1 bots (src/bot.js) know the
rules too: within `botFoulRoom` (0.75 m) of the other body, the defending bot never steps toward the handler and the bot
with the ball slides by instead of running into the defender. A bot with low foul discipline (IQ, `iqFoulRoom`) gives that room away and does run into the other body. A driver who runs into the back or side of a defender who
is backing away (turned more than `foulFaceAngle`, not moving in) commits an offensive foul.

**Reach-in.** A defender's poke that lands while the ball is within `reachInHand` (0.15 m) of your dribble hand hits the
hand: a reach-in foul, and you keep the ball. With fouls on the defender reads your dribble as it was `defReaction` ago and
waits while that ball was in your hand, so it mistimes the swipe when your dribble is quicker than its read. Your own poke
that goes through the handler's body is a reach-in too (today the only handler is your teammate, so it is logged, not
called).

**Hand on the shooter.** At the release, a contesting defender whose body is within `foulHandArm` (0.3 m beyond arm's
lean, as the contest model measures it) of the release point, and whose hand misses the ball (no block), came down on the
shooter's arm: a **shooting foul**, unless the defender held a legal guarding position for `foulSetTime` before the
shooter left the floor and went straight up (verticality: walling up is legal however close). A late closeout or a help
defender arriving at the rim fouls; a set one does not. This is where most shooting fouls come from now that walking
contact is only a bump.

**Shooting fouls and and-ones.** The shot goes on after the contact. If it goes in, it counts and you get one free
throw (an and-one). If it misses, it is not a field goal attempt and you get two free throws, or three for a three.

**Team fouls and the bonus.** Every foul counts as a personal foul and a team foul (one period, so for the whole game).
From `bonusFouls` (5) team fouls on, every defensive foul gives two free throws; before that the fouled team keeps the
ball (a check at the top in half court, an inbound where the foul happened in full court).

**Foul-out.** At `foulOut` (6) personal fouls a player fouls out. With no bench yet, a substitute with the same build
comes on (their count starts again) and the box score counts the foul-out.

**Free throws.** After the dead-ball pause the fouled team's shooter stands on the line (4.225 m from the rim centre) with the ball
(in 1v1 the opponent bot shoots its own); the defender and the teammate stand on the lane and the clocks are stopped. Shoot with the right stick as usual: the meter and the shot
stats work as on any shot from there, uncontested. Each free throw is worth 1. Between free throws the ball is dead again.
A made last free throw goes to the other team like a made basket; a missed last free throw that touches the rim or board
is live (a rebound like any miss), and one that misses both goes to the other team. The scoreboard shows team fouls
(you, then the defender, with "bonus" once the defender is in it) and "FT 1/2" at the line.

| Fouls folder | Default | |
|---|---|---|
| Call fouls | on | Off: contact is never judged. |
| Touching gap | 0.04 m | Bodies this much beyond touching still count as touching. |
| Foul contact speed | 1.5 m/s | Slower closing contact is incidental. |
| Defender set time | 0.3 s | How long a legal position must be held to draw a charge. |
| Set defender speed toward you | 0.5 m/s | Faster than this toward you is not a legal position. |
| Verticality: jump toward you | 1.2 m/s | A defender in the air stays legal if it carries no faster than this toward you (the block lunge is 1.0 m/s). |
| Set defender facing | 90° | Chest or shoulder to the player, not the back. |
| Defender runs round you by | 0.15 m | |
| Bump, not a foul, up to | 4.6 m/s | Moving into a player no faster than this only bumps. Shooting fouls excepted. |
| Bots give room within | 0.75 m | Bots never move into the other body once this close: the defender gives ground, the handler slides by. |
| Hand on the arm within | 0.3 m | A contest this close from a defender that wasn't set fouls the shooter. 0 turns hand fouls off. |
| Restricted area | 1.22 m | No charges this close to the rim. |
| Reach-in hand distance | 0.15 m | 0 turns reach-ins off. |
| Bonus from team foul | 5 | 0 = no bonus. |
| Foul-out at | 6 | 0 = never. |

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
RULES  Dribble picked up (forced pick-up: the bounce landed 0.38 m from the defender (crowd 0.72 m)): a dead ball, pass, shoot or pivot
RULES  Both feet down together at 5.17, 0.00: either foot can be the pivot. The foot you do not step with stays
RULES  Pivot foot: the left foot at 5.17, -0.16 (stepped). The stick steps with the right foot, up to 0.45 m
RULES  You: 5 seconds violation (held the ball 5 s closely guarded, the defender within 1.8 m). Ball to defender.
FOUL   Contact, you into the defender: closing 5.35 m/s (you 5.35 in, defender 0.00 in). Defender legal: facing 0°, set 1183 ms: CHARGE
FOUL   Contact, defender and you: closing 3.96 m/s (you 3.96 in, defender 0.00 in). Defender not legal (in the restricted area (0.91 m from the rim)): SHOOTING FOUL on the defender
RULES  You: 1 free throw for an and-one.
```

The game keeps a box score per team (`rules.box`): possessions (and skipped ones), points, field goals and threes
made and attempted, offensive and defensive rebounds, steals, turnovers by kind (steal, out of bounds, shot
clock, violations, offensive foul), forced pick-ups, personal fouls (and offensive ones), free throws made and attempted, and-ones and foul-outs. The final horn logs a summary line; the headless sim prints it summed over many games.

## Not yet

- Arm contact (a hand on the shooter's arm) and lane violations on free throws are not judged yet.
- The backcourt rule and the 8 (or 10) second rule are not in.
- Inbounds are simplified: the ball is given to you on the court at the inbound spot, with no inbound pass.
