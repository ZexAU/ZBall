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
  A dribble that came loose is had another way (M158, below). A missed shot it grabs is a defensive rebound; any other loose ball is a steal.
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
- Half court: the half not in play carries faint grey diagonal stripes (M114, `halfStripe`, drawing only).
- Half court: a basket by a team that hasn't cleared the ball after taking it over doesn't count, and the ball goes
  to the other team. A ball in the west basket doesn't count.
- With the rules on, every shot aims at the basket you attack, wherever you stand (free play still aims at the
  basket on your half). The defender guards that basket too.

- **Basket when through the ring (M53, `basketAtCrossing`; on in /test/, off on main).** A goal counts at the step the ball goes down
  through the ring: its centre crosses the ring's plane going down, inside the ring (ring radius less the tube), tested on the straight
  line between the last step's position and this one so a fast ball is not missed (FIBA Art. 16.1.1, NBA Rule 5 I(a);
  `data/reference/basket-rule.json`). From that step the ball is dead in the net: nobody picks it up, catches it, reaches for it or
  secures it (`ballInNet`, src/scoring.js) until it has left the net (below its bottom, out of its side, or back up over the rim); then
  play goes on as after any make. Every kind of shot. Off: the make is counted when the ball is 0.35 m below the rim, and a slow ball
  still in the net can be taken (then it is a miss).
- **Throw-ins without placing (M71, `liveRestarts`, full court, on by default).** After the ball goes out, a violation (shot clock, 5
  seconds, travelling, ...) or a foul with no free throws, nobody is placed and no speed is zeroed. The ball is dead at the throw-in spot
  (`rulesInboundSpot`): where it went out, or for a violation or foul the place nearest to where play stopped, on the nearest line and
  0.35 m outside it, never directly behind the backboard (`data/reference/throw-in-rule.json`). A ball in a player's hands is put down there.
  The team's player nearest the spot goes to it at his own speed and takes it (nobody else may touch it), then has 5 s to pass it in with
  the game's pass (it can be intercepted; he cannot dribble); a bot looks 0.8 to 2 s, then passes to its teammate. The game and shot clocks
  start when it is touched inside. A throw-in out untouched goes to the other team (one that comes off a defender's body, also in the step it leaves the hand, stays the thrower's, M88); holding it 5 s is a violation, a throw-in the other way.
  1v1 has nobody to pass to: the ball is in play when the inbounder steps onto the court with it. Off: the pause and the placed inbound.
  **The thrower's limits (M80, same switch; FIBA 17.3.1, NBA Rule 8 III).** He takes the ball only from outside the line (his centre
  0.15 m past it; a bot heads for a point 0.6 m beyond the ball). Holding it he may move along the line no more than 1 m from the spot
  (`rulesThrowInLimit` stops the velocity along the line there; straight back is free), cannot dribble, shoot or start a finish
  (`rulesNoShot`), and stepping onto the court with the ball is a violation (ball to the other team, a throw-in from the same place).
  The only way in is a pass touched by a player on the court. 1v1: the throw-in ends when he is on the court and has dribbled (also if that dribble has ended, M88), so no
  shot before that. Nothing stands behind the board (M115, `hoopBack`): after a make the thrower walks straight out and may go across behind it; bots read the board, the rim and the arm as in a pass's way (`hoopInWay`). With `hoopBack` off a bot walks round the old base at its real size (base corner plus a body, 1.05 m).
  **Nobody crowds the thrower (M96, `inboundGuard`, on).** While he holds the ball, and until the pass has crossed the line, no opponent may have his body over the boundary line or come within `inboundSpace` (1.0 m, centre to
  centre) of him (`data/reference/throw-in-rule.json` `defender-off-line`). It holds for bots and people alike: the body slows and stops at the limit (`inboundStop`), nobody is moved and nothing is called; a man already
  closer, or outside, may only move away or in. Bots choose it too (`inboundGoal`): they guard from inside the line, off the thrower, and clear the way when he walks out from under the basket. He stops short of a body instead of pressing into
  it, and contact never carries him toward the court. They can still read the pass and steal it. `node tools/inbound-guard-check.js` runs a person at the thrower. 0 m keeps only the line.
  **After his pass the thrower comes straight back in (M101, `throwerIn`, on; 2v2 and 5v5, full court).** A bot without the ball who is out of bounds in live play runs back in first, whatever else he had in mind
  (`comeIn`, src/teammate.js): nobody may be passed to with a foot outside. In 2v2, when no spot round the basket is in a pass's reach, the man off the ball comes to where he can be given it while the handler is
  pressed or stuck, and moves up the court while he is free (`offBotPickNear`); in 5v5 that is M98's own choice. A person off the ball is never moved.
  **How a bot throws it in (M89, `inboundRead`, on; 2v2 and 5v5).** He may use his 5 s. Ten times a second he asks of every team-mate he can throw to, and of a chest, lob and bounce pass, whether it would
  arrive (`icPassSafety`, `src/intercept.js`: the seconds by which the nearest opponent misses the ball, from that opponent's own speed and reach; a body or the basket support in the way stops
  it), and whether the catcher can stop inside the lines. He throws the safest once it is safe by `inboundSafe` (0.12 s, falling to 0 over 4 s); at 4.35 s he throws the best there is. Meanwhile he moves along the line to
  where the pass is safest (after a make freely, else within 1 m). His team-mate moves to get open near him (`offBotPickInbound`). In 2v2 a bot no longer passes to a man still out of bounds. Off: he waits 0.8 to 2 s and passes without looking.
  **Fail-safe (M92, `takerFailsafe`, on).** If the player sent for the ball (a throw-in, or after a make) makes no headway for `takerStuck` (2) s, the next
  nearest of his team takes over (log `FAILSAFE`); nobody is moved. A man turning back toward the ball is making headway; one who goes round without ever getting nearer is
  replaced after 8 s. A person sent for the ball who stands still is replaced the same way. Bots also stop waiting for an opponent who has not moved for 1 s.
  **After a made basket (M81, `liveAfterMake` with `liveRestarts`).** The ball is dead under the basket (and after a last made free throw).
  The team scored on's player nearest it (M51's choice) takes it where it lies (nobody else may touch it), walks out behind the end line
  with it (no pivot: a dead ball) and passes it in: FIBA Art. 17.2.7 and 17.3.1, NBA Rule 8 II.3. Until he is behind the line he cannot pass,
  dribble or shoot ("No pass yet: step behind the end line first"); behind it he may run along the line (no 1 m limit) and back, and
  stepping onto the court with it is a violation. 5 s from when he has it. Nobody is placed; the team that scored defends from the court.
  Game clock as M41 (runs, except the last 2:00 and with clockOnMakes off); shot clock from the touch inside. Not built: a pass to a
  team-mate also behind the end line (the source allows it). With liveRestarts off, M51's free ball under the net as before.
- **Play on after a make (M51, `liveAfterMake`, full court; on in /test/, off on main).** After a made basket (or a last made free
  throw), play never stops. There is no dead ball after the make: nobody is placed and no speed is zeroed. Possession and the roles go at
  once to the team scored on (each player on their own body, from where they are), and its player nearest the ball (M37's inbounder) goes
  for it at his own speed, as for any loose ball: his bot, or a person with their own stick (no bot takes it from them). The team that scored
  may not take or secure the ball until then (reach, secure and chase are gated: `rulesMakeKeepOff`); its bots defend and run back. The shot
  clock starts when the ball is taken. The game clock runs, except in the last 2:00 (`clockOnMakes`, M41); with `clockOnMakes` off it stops
  until the ball is taken. A ball that goes out of bounds before it is taken is a dead ball and an inbound for that team, as today.
  Taking the ball out of bounds and an inbound pass are a later task. Half court, other dead balls and the switch off: as before.
  `node tools/restart-check.js` measures the restarts (placements, bots idle, time to the take).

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

  M56 (inside it, on by default with it): the taker walks round any body standing between it and the ball (src/bot.js
  `botRoundBodies`) instead of pressing into it, and a bot's loose-ball look-ahead counts the help defender and the teammate as
  standing where they are (they take only a ball that comes to them, src/intercept.js `icBodies`), so it no longer lets a ball lie
  because one of them "gets there first"
- **Dead dribble** `deadDribble` (on). A dribble that is picked up is dead: a jump while dribbling (gathered to
  the chest, a jump stop), a gather for a layup or dunk, or, with `dribbleTouch` 0, a forced pick-up (below). The ball can't be dribbled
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
- **A dribble ends on a touch or by choice** `dribbleTouch` (1, M153; `dribbleMeets`, `dribbleSave`, `stepDribbleHit` in `src/dribble.js`). A
  man close to the bounce ends nothing. A dribbled ball that meets a defender's body (the game's collision body, `PR` round and as tall as
  he is, down to the floor) bounces off it as a loose ball does (`bumpBounce`), and nothing steers it from then on. As long as a hand of the
  dribbler's can still be at it before its second bounce (his run as it is, leaning toward the ball as hard as legs can brake or turn,
  `realDecel`; the hand at `dunkHandSpeed` for a 1.9 m body; inside the arm's length, not behind him, not through a man) it is still
  his dribble, and goes on when a hand has it: a defender's touch does not make it dead. A shot or pass pressed meanwhile waits for the catch
  (`inputBuffer`). If no hand can get there it is loose (`knockLoose`), last touched by that defender. In his hand the ball is held off a body, not
  knocked out by it. Bots go for it once they have reacted. `node tools/dribble-touch.js` stages it, `--games` counts it, `tools/dribble-touch-sheet.js` draws it.
- **A loose dribble goes to the first hand on it** `looseHands` (1, M158; `looseMeet`, `stepLooseHands`, `looseTake` in `src/dribble.js`). From the moment a dribble is loose, off a
  body or by a poke, until somebody has it or it is dead, every man on the floor is asked the same each step, the one who lost it too: can a hand of his be at the ball, from where that hand is, at a hand's
  speed (`dunkHandSpeed`, by height), inside his arm's length, not behind him and not through another man? Then it goes, with no button, and when it is at the ball he has it, live. Two in the same step:
  the sooner hand. He sets off once he has seen it: a bot after its own reaction, a person's man after `defReaction` (0.2 s), as a hand does at a dunk (`dunkLag`). He bends for a low ball as far as a
  hand flat on the floor needs; that and the hand are drawn. With the rules off a defender takes no ball, as before. 0: the one who lost it may not touch it for `pickupCooldown` x 1.5, and the others have it by
  being near. Rebounds, passes and blocked shots are as they were. `node tools/loose-hands.js` stages it, `--games` counts it, `tools/loose-hands-sheet.js` draws it.
- **A poke is a hand on the ball** `pokeHand` (1, M155; `stepPokeHand` in `src/defender.js`). A dribble is poked away only when a defender's hand goes to the ball and gets there, a bot's or a
  person's man's, whoever he guards, with no button. The hand starts from where it is, at a hand's speed (`dunkHandSpeed`, by height, up to speed in half of `armRaiseTime`), on his own arm.
  It goes when, from the dribble as he saw it his reaction time ago (`dunkLag`), it can be at the ball: he takes it that the ball goes on down, up and along as it did, so a stop, a turn or a hand
  change he has not seen yet makes it miss. By itself it goes for what he gets to as he stands, shoulders up. Going down and out after a ball is a reach: a bot chooses that (`reachIn`, `botSteal*`,
  what a miss costs included), and then he bends, no faster than a man falls. Not behind him, not through a body, not while the dribbler's body shields the ball (`pokeGuard`, as before). In flight
  a hand that hits the ball knocks it away. In the dribbler's hand the two push against each other as at a dunk (weight, strength, speed): the one with more behind it has his way. The ball leaves
  at `defPokeForce`, away from the hand, and then it is a loose dribble (above). 0: it is knocked loose once it has been within `defPokeReach` of his middle for `defPokeTime`, times `protectPokeTime` in
  the protect stance and by handling in a front crossover; with it on those three are not asked. `node tools/poke-hand.js` stages it, `--games` counts it, `tools/poke-hand-sheet.js` draws it.
- **Forced pick-up** (only with `dribbleTouch` 0) `pickupCrowd` (0.3 m, below 0 = off). A dribble whose bounce lands within the defender's body
  radius plus this (its low hands) has no room to come back up, so the handler picks it up and the dribble is dead.
  The body shield counts: with the handler's body between the defender and the ball (protect, L2, or the off arm)
  it can't happen. Keep the ball on the far side or away from the defender's feet. A defender's poke can still come
  first if the dribble has stayed in its reach long enough.
- **Closely guarded** `closeGuard` (5 s, 0 = off) and `closeGuardDist` (1.8 m). Holding the ball (not dribbling)
  with the defender within that distance, centre to centre, for that long is a violation. Stepping away from the
  defender, or the defender backing off, resets the count. The scoreboard shows the count.
- **Which 5-second count** `holdCount` (Rules folder, "5-second count"; M36). `'close'` (main's default): the closely guarded count
  above. `'held'` (on in /test/; CJ, 17 Dec: "make it if you hold it pivoted for 5 seconds, dead ball", a stopgap until the bots'
  logic is better): while a player holds the ball (the handler's `held`, or the teammate holding it), the count runs whatever the
  distance to any defender, and at `closeGuard` s it is the same violation (other team's ball; the log gives the hold time and the
  defender's distance). A pivot, a fake or the defender moving does not reset it; it goes back to 0 only when the ball leaves the
  hands (dribble, pass, shot, loose ball) or another player or team holds it. In the air or winding up a pass or shot it waits.

The box score counts violations (`tovViol`: travelling and 5 seconds) and forced pick-ups (`forced`).

## Clocks

- **Game clock** `gameMinutes` (10), one period. It runs while the ball is live and stops while it is dead (with `clockOnMakes`, not after a made field goal outside the last 2:00). At zero,
  a shot already in the air still counts; then the game is final and the scoreboard says so.
- **Shot clock** `shotClock` (24 s, 0 = off). It stops once a shot hits the rim. An offensive rebound after that
  puts it back up to `shotClockOreb` (14 s) if it shows less; a change of possession resets it in full. At zero with
  no shot in the air it is a violation; with a shot in the air, the shot has to hit the rim.
- **Dead ball** `deadBall` (1 s): after a make, a turnover or a violation the ball is dead this long, nobody can pick
  it up, and then play restarts.
- **Pause after a make** `makePause` (2 s): after a made basket (or last free throw) the ball stays dead for this long if
  it is more than the dead ball pause, so the moment lands (callouts, crowd). The game and shot clocks are stopped
  while the ball is dead. The sim and the regression use it too, so they stay deterministic. 0 falls back to `deadBall`.
- **Keep play after a make** `keepAfterMake` (Rules folder, 0/1; M37; 0 on main, 1 on /test/): full court only, after a made basket
  or the last made free throw. On: nobody is moved but the inbounder, who is the scored-on team's player nearest the inbound spot when
  the restart comes (of those who can take the ball: the team's first player, and in 2v2 the teammate; 5v5's placeholder seats not
  yet). Everyone else keeps where they ran to during the make pause, their facing and their speed, and the defender is not put back on a
  guard spot. A person whose teammate inbounds is off the ball as in any 2v2 possession (moves, calls for the ball). Off: the team's first
  player inbounds and the teammate, the help defender and the defender are put on fixed spots (as before). Other restarts and half court
  are unchanged either way.
- **Clock runs after makes** `clockOnMakes` (Rules folder, 0/1; M41; 0 on main, 1 on /test/): as in the NBA (Official Rules, Rule 5
  Section V(b); `data/reference/nba-clock-rules.json`, source `nba-rules-5-7-10`), a made field goal does not stop the game clock: it
  keeps running through the pause after the make and the inbound. In the last 2:00 of the game (ZBall's one period is taken as the
  NBA's last 2:00 of the fourth, the stricter of the NBA's two windows; periods 1 to 3 stop only in their last minute) a made field
  goal stops it as before. Decided by the clock when the basket is made; the log says which ("Game clock runs after the made basket
  (9:51 left, more than 2:00)" / "Game clock stops after the made basket (1:55 left, the last 2:00)"). If it runs out during the pause
  the game is final. Not changed: the shot clock (stopped while the ball is dead), made free throws (the NBA's made-basket rule names
  field goals only, and free throws follow a whistle), and every other dead ball (out of bounds, violations, fouls), which stop the
  game clock as before. Half court's check ball is a made basket too and runs the same way. Off: the game clock stops on every dead ball.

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

## Body per player, M8 (16 Dec, measure only)

CJ, 16 Dec, playing 1v1 against a bot: "they were constantly growing/shrinking. i observed already that when i lost the ball i would
shrink to a default build, when i gained it again i would become large again as my build dictated". The rule is one body per player
all game (`CLAUDE.md`; `src/players.js` 183 to 198). Nothing in `src/` was changed for this section.

**Tool.** `node tools/body-per-possession.js` plays a bot game with the rules on and, half a second into every possession, records
each player's body as the game uses it: `bodySize(p)` (the game's own answer, used for drawing and reach), the live physics capsule
(the collider's own half height), the values the bound pair are read from (`P.plHeight`, `P.defHeight`: `dunkWindow`, shots, blocks,
the stick and skinned figures, `skeleton.js` 287 and 316), each player's kit halves, and in the browser the drawn rig's top joint
above its feet (a relative number: it is taken in a crouched stance, so it reads below standing height). `--two` is 2v2, `--browser`
runs the browser game started the way Quick Game starts it (your My Player build through `rosterApply`, then `setupStart`; you stand
still, so possessions change through the bot and the shot clock), `--watch-first away` starts it from the bot game behind the main
menu with the away side on the ball. The sim run repeats exactly (two runs, `diff` empty).

### What was measured

**1. The headless sim, 1v1 and 2v2** (`node tools/body-per-possession.js`, `--two`; you 1.70 m, the opponent 2.20 m):

```
M8 body per possession (headless sim): 1v1 half court, seed 1, you (home) 1.7 m, opponent 2.2 m
time    ball  bound att/dfn   P.plHeight P.defHeight | per player: id role  bodySize h  capsule  kit.off.plHeight kit.def.defHeight
  0.51  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2
  5.11  away  away1/home1           1.7         2.2 | home1 dfn  2.20 1.90 1.7 2.2 | away1 att  1.70 1.70 1.7 2.2
 15.14  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2
 17.33  away  away1/home1           1.7         2.2 | home1 dfn  2.20 1.90 1.7 2.2 | away1 att  1.70 1.70 1.7 2.2
 20.51  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2
 38.37  away  away1/home1           1.7         2.2 | home1 dfn  2.20 1.90 1.7 2.2 | away1 att  1.70 1.70 1.7 2.2
 42.43  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2
 47.12  away  away1/home1           1.7         2.2 | home1 dfn  2.20 1.90 1.7 2.2 | away1 att  1.70 1.70 1.7 2.2
home1: bodySize heights 1.7, 2.2; capsules 1.7, 1.9  <- CHANGES
away1: bodySize heights 2.2, 1.7; capsules 1.9, 1.7  <- CHANGES

  0.51  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2 | home2 off  1.70 1.90 1.7 2.2 | away2 help 2.20 1.90 1.7 2.2
  5.11  away  away1/home1           1.7         2.2 | home1 dfn  2.20 1.90 1.7 2.2 | away1 att  1.70 1.70 1.7 2.2 | home2 help 2.20 1.90 1.7 2.2 | away2 off  1.70 1.90 1.7 2.2
 10.13  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2 | home2 off  1.70 1.90 1.7 2.2 | away2 help 2.20 1.90 1.7 2.2
 21.44  away  away2/home2           1.7         2.2 | home1 help 2.20 1.90 1.7 2.2 | away1 off  1.70 1.90 1.7 2.2 | home2 dfn  2.20 1.90 1.7 2.2 | away2 att  1.70 1.70 1.7 2.2
 23.24  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2 | home2 off  1.70 1.90 1.7 2.2 | away2 help 2.20 1.90 1.7 2.2
 25.97  away  away2/home2           1.7         2.2 | home1 help 2.20 1.90 1.7 2.2 | away1 off  1.70 1.90 1.7 2.2 | home2 dfn  2.20 1.90 1.7 2.2 | away2 att  1.70 1.70 1.7 2.2
 29.47  home  home1/away1           1.7         2.2 | home1 att  1.70 1.70 1.7 2.2 | away1 dfn  2.20 1.90 1.7 2.2 | home2 off  1.70 1.90 1.7 2.2 | away2 help 2.20 1.90 1.7 2.2
 41.44  away  away1/home1           1.7         2.2 | home1 dfn  2.20 1.90 1.7 2.2 | away1 att  1.70 1.70 1.7 2.2 | home2 help 2.20 1.90 1.7 2.2 | away2 off  1.70 1.90 1.7 2.2
home1: bodySize heights 1.7, 2.2; capsules 1.7, 1.9  <- CHANGES
away1: bodySize heights 2.2, 1.7; capsules 1.9, 1.7  <- CHANGES
home2: bodySize heights 1.7, 2.2; capsules 1.9  <- CHANGES
away2: bodySize heights 2.2, 1.7; capsules 1.9, 1.7  <- CHANGES
```

Every size follows the role, not the player: the attacker is 1.70 m and the defender 2.20 m on every possession, whoever they are.

**2. The browser game, 1v1 and 2v2** (`node tools/body-per-possession.js --browser --you 2.20`, `--two`; you 2.20 m, the default bot):

```
M8 body per possession (browser game, Quick Game start): 1v1 half court, seed 1, you (home) 2.2 m, opponent default bot
time    ball  bound att/dfn   P.plHeight P.defHeight | per player: id role  bodySize h  capsule  kit.off.plHeight kit.def.defHeight
  0.58  home  home1/away1           2.2        1.98 | home1 att  2.20 2.20 2.2 2.2 drawn-top 1.72 | away1 dfn  1.98 1.90 1.98 1.98 drawn-top 1.55
  6.54  away  away1/home1          1.98         2.2 | home1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.70 | away1 att  1.98 1.98 1.98 1.98 drawn-top 1.55
 31.57  home  home1/away1           2.2        1.98 | home1 att  2.20 2.20 2.2 2.2 drawn-top 1.68 | away1 dfn  1.98 1.90 1.98 1.98 drawn-top 1.54
  37.7  away  away1/home1          1.98         2.2 | home1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.67 | away1 att  1.98 1.98 1.98 1.98 drawn-top 1.55
 62.72  home  home1/away1           2.2        1.98 | home1 att  2.20 2.20 2.2 2.2 drawn-top 1.66 | away1 dfn  1.98 1.90 1.98 1.98 drawn-top 1.54
 68.83  away  away1/home1          1.98         2.2 | home1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.65 | away1 att  1.98 1.98 1.98 1.98 drawn-top 1.54
home1: bodySize heights 2.2; capsules 2.2, 1.9  <- CHANGES
away1: bodySize heights 1.98; capsules 1.9, 1.98  <- CHANGES

M8 body per possession (browser game, Quick Game start): 2v2 half court, seed 1, you (home) 2.2 m, opponent default bot
time    ball  bound att/dfn   P.plHeight P.defHeight | per player: id role  bodySize h  capsule  kit.off.plHeight kit.def.defHeight
  0.58  home  home1/away1           2.2        1.98 | home1 att  2.20 2.20 2.2 2.2 drawn-top 1.72 | away1 dfn  1.98 1.90 1.98 1.98 drawn-top 1.55 | home2 off  1.98 1.90 1.98 1.98 drawn-top 1.60 | away2 help 1.98 1.90 1.98 1.98 drawn-top 1.54
  6.54  away  away1/home1          1.98         2.2 | home1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.70 | away1 att  1.98 1.98 1.98 1.98 drawn-top 1.55 | home2 help 1.98 1.90 1.98 1.98 drawn-top 1.57 | away2 off  1.98 1.90 1.98 1.98 drawn-top 1.60
 31.57  home  home1/away1           2.2        1.98 | home1 att  2.20 2.20 2.2 2.2 drawn-top 1.68 | away1 dfn  1.98 1.90 1.98 1.98 drawn-top 1.54 | home2 off  1.98 1.90 1.98 1.98 drawn-top 1.60 | away2 help 1.98 1.90 1.98 1.98 drawn-top 1.57
  37.7  away  away1/home1          1.98         2.2 | home1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.67 | away1 att  1.98 1.98 1.98 1.98 drawn-top 1.55 | home2 help 1.98 1.90 1.98 1.98 drawn-top 1.57 | away2 off  1.98 1.90 1.98 1.98 drawn-top 1.60
 62.72  home  home1/away1           2.2        1.98 | home1 att  2.20 2.20 2.2 2.2 drawn-top 1.66 | away1 dfn  1.98 1.90 1.98 1.98 drawn-top 1.54 | home2 off  1.98 1.90 1.98 1.98 drawn-top 1.60 | away2 help 1.98 1.90 1.98 1.98 drawn-top 1.57
 68.83  away  away1/home1          1.98         2.2 | home1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.65 | away1 att  1.98 1.98 1.98 1.98 drawn-top 1.54 | home2 help 1.98 1.90 1.98 1.98 drawn-top 1.57 | away2 off  1.98 1.90 1.98 1.98 drawn-top 1.60
home1: bodySize heights 2.2; capsules 2.2, 1.9  <- CHANGES
away1: bodySize heights 1.98; capsules 1.9, 1.98  <- CHANGES
home2: bodySize heights 1.98; capsules 1.9  (one size)
away2: bodySize heights 1.98; capsules 1.9  (one size)
```

Each player keeps their own size in every value the game reads and in what is drawn (the drawn top stays with the player across
possessions, in the ratio of the two heights). **Only the physics capsule changes**: whoever defends, or is off the ball, has the 1.90 m
reference capsule. The `Animation` branch with the planted gait on (as /test/ deploys it) gave the same table.

**3. The browser game started from the bot game behind the menu with the away side on the ball** (`--watch-first away`):

```
background bot game when Quick Game started: {"pl":"away","att":"away1","P":[1.98,1.9]}
M8 body per possession (browser game, Quick Game start from the bot game behind the menu (away on the ball)): 1v1 half court, seed 1, you (home) 2.2 m, opponent default bot
time    ball  bound att/dfn   P.plHeight P.defHeight | per player: id role  bodySize h  capsule  kit.off.plHeight kit.def.defHeight
  6.62  home  home1/away1           1.9         2.2 | home1 att  1.90 1.90 1.9 1.9 drawn-top 1.46 | away1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.69
 12.56  away  away1/home1           2.2         1.9 | home1 dfn  1.90 1.90 1.9 1.9 drawn-top 1.45 | away1 att  2.20 2.20 2.2 2.2 drawn-top 1.70
 37.57  home  home1/away1           1.9         2.2 | home1 att  1.90 1.90 1.9 1.9 drawn-top 1.44 | away1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.70
 43.58  away  away1/home1           2.2         1.9 | home1 dfn  1.90 1.90 1.9 1.9 drawn-top 1.43 | away1 att  2.20 2.20 2.2 2.2 drawn-top 1.71
 68.58  home  home1/away1           1.9         2.2 | home1 att  1.90 1.90 1.9 1.9 drawn-top 1.42 | away1 dfn  2.20 1.90 2.2 2.2 drawn-top 1.70
 74.58  away  away1/home1           2.2         1.9 | home1 dfn  1.90 1.90 1.9 1.9 drawn-top 1.42 | away1 att  2.20 2.20 2.2 2.2 drawn-top 1.89
home1: bodySize heights 1.9; capsules 1.9  (one size)
away1: bodySize heights 2.2; capsules 1.9, 2.2  <- CHANGES
```

Your 2.20 m build went to the **opponent** for the whole game, and you played at the 1.90 m default. Started with the home side on the
ball (`--watch-first home`), every size was right. Each player keeps one size here too; the bodies are swapped, not flipping with
possession.

### Causes (file and line)

| # | Where | What it does | Where it shows |
|---|---|---|---|
| 1 | `sim/sim.js` 45: `settings: { oppBot: false, oppBuild: 'mirror', ...}` | every headless game starts with mirror builds; `rolesInit` (`src/rules.js` 40) then gives the opponent your attacking half and you the defender's defending half, and `kitSize` (`src/players.js` 191) keeps the halves apart: sizes follow the role. Meant "for fair bot-vs-bot tests" (the `src/rules.js` 39 comment). | Headless sim only (the browser default is `oppBuild: 'balanced'`; `mirror` is never set by the game) |
| 2 | `src/players.js` 125, `roleEnter`: `bodyResize(p, PH)` | "off the ball and on defence the body is the reference capsule (reach comes from the build)": the defender's and every off-ball player's physics capsule is 1.90 m whatever their build | Browser and sim, every mode with a defender; not drawn (the drawn body and reach come from the build) |
| 3 | `src/menuplay.js` 92 (`rosterApply(d.player)`) runs before `setupStart()`, which leaves the background bot game (`src/players.js` 339 to 349, `watchSet(false)`) and starts the new one | `rosterApply` writes your build into `P` (`src/menuplay.js` 25). While the background game's away side has the ball, `P`'s attacking half is the away player's, so your build lands in their kit when the swap back saves it (`ctxBind`, `src/players.js` 215 and 216), and `rolesInit` then builds your kit from the old home values | Browser, Quick Game started from the main menu while the background game's away side has the ball |

**Demonstrations (sim, run once; nothing in `src/` changed).** With `--set oppBuild=balanced` (cause 1 off) every player's `bodySize`
stays the same across possessions, 1v1 and 2v2; the capsule still changes (cause 2). With `--stub-capsule` as well (a run-time
wrapper around `bodyResize` that keeps the player's own height, in the tool only), home1's capsule also stays at 1.70 m on every
possession; the others still read 1.90 m at the first possession, because every capsule is created at the reference size and only
resized at its next role change:

```
M8 body per possession (headless sim): 1v1 half court, seed 1, you (home) 1.7 m, opponent 2.2 m, {"oppBuild":"balanced"}
home1: bodySize heights 1.7; capsules 1.7, 1.9  <- CHANGES
away1: bodySize heights 2.2; capsules 1.9, 2.2  <- CHANGES
M8 body per possession (headless sim): 1v1 half court, seed 1, you (home) 1.7 m, opponent 2.2 m, {"oppBuild":"balanced"}, capsule stub on
home1: bodySize heights 1.7; capsules 1.7  (one size)
away1: bodySize heights 2.2; capsules 1.9, 2.2  <- CHANGES
```

### Since when

Found with `git log -S` on each cause's line over the whole history (the clone reaches the repo's first commit, 13 Dec):

| Cause | Commit | PR | Date |
|---|---|---|---|
| 1, the sim's mirror default | `84ec2ae` "1v1 bots: the defender's team plays its own possessions, bots on offence and defence" | 46 | 14 Dec |
| 2, the reference capsule off the ball and on defence (and the mirror branch in `rolesInit`) | `0d8561f` "Players: every player has their own body, ratings and controller; no body swap" | 87 | 14 Dec |
| 3, your build applied before the background game is left | `c241183` "Menu: Play hub, side-select screen, Watch Bots entry" (`rosterApply(d.player)` in the start) with `9903806` "Menus: background bot game behind the main menu" | 179, 183 | 14 Dec |

Cause 3 needs both: the start order from PR 179 and the background game from PR 183. Not confirmed by running the old commits: the
tool needs the My Player gallery, which those commits do not have (tried at `9903806`: it stops at the gallery call).

**Modes.** Cause 1: every headless sim game (1v1 and 2v2; not the browser). Cause 2: every mode with a defender, 1v1 and 2v2, online
included (the host's game is the real one), Practice with a defender, the bot game behind the menu. Cause 3: Quick Game (1v1 and 2v2)
started from the main menu while the background game runs with the away side on the ball; not checked: Practice, Multiplayer, Play
again.

### What it has skewed

- **M4** (`docs/physical-limits.md` 8.3): the 1v1 headless games at 1.50, 2.40 and 1.20 m (`sim/cli.js`) ran with mirror builds, so
  **both** sides attacked at the set height and both defended at 1.98 m. "A 1.50 m player made 0 of 48 near the rim" is attackers of
  1.50 m against a 1.98 m defender, on both sides; the steals at 2.40 m likewise. The browser checks (pose, gather, crossover) and the
  dunk path check did not go through `Sim.create` and are not affected by cause 1.
- **M7** (`mediator/TASKS-archive.md`): `tools/bot-dunk-count.js` uses `runMatch`: the "away side, the default opponent at 1.98 m" was
  in fact attacking with the home build each run. The home-side counts per build are attacking bodies of that build (right); their
  defenders were 1.98 m (the defender's body), not the opponent's own.
- **Every headless rules game since 14 Dec** with two different bodies: `npm run sim -- --rules ...` (and the games it saved for the
  stats dashboard), `tools/rating-value.js` (the rating prices in `docs/rating-budget.md`), `tools/tune-bots.js` and the bot tendencies
  in `docs/bot-tuning.md`, `tools/iq-study.js`, `block-study.js`, `block-aware-study.js`, `stance-study.js`, `loose-study.js`,
  `tools/diagnose/`. With the default builds (1.90 m against the defender's 1.98 m) the difference is 8 cm per side; with any other
  build it is that build on both sides when attacking. `tools/regression.js`, `npm run sim:test`'s determinism checks and the dunk
  checks do not take the mirror default (they build their context directly) or do not depend on it.
- **Cause 2, everywhere since 14 Dec**: contact, box-outs, post-ups, screens and anything else that touches the defender's or an
  off-ball player's physics body used a 1.90 m capsule (reach, blocks and drawing use the build).

### Re-run list after M20 (17 Dec): the sim no longer mirrors

Since M20 the headless sim (`sim/sim.js` `Sim.create`) plays the game's own default opponent (`oppBuild: 'balanced'` from `DEFAULTS`, as
the browser does), so each side keeps its own build (cause 1 above is gone; `--set oppBuild=mirror` still gives the old even test). No
tool in `tools/` or `sim/` passed `mirror` on purpose, so none was changed to keep it. Callers of `Sim.create` / `runMatch` (directly or
through `sim/pool.js`):

| Caller | Before M20 | Now | Results from before M20 |
|---|---|---|---|
| `sim/cli.js` (`npm run sim`, the dashboard's sim games in `stats/`) | mirror | the new default | **stale** for rules games with two different bodies |
| `sim/match.js`, `sim/pool.js` | mirror (through `Sim.create`) | the new default | (runners only) |
| `sim/test.js` (`npm run sim:test`) | mirror | the new default | passes unchanged; four printed numbers moved (rules game 14 to 4 points; full court 14-5 to 4-16; bot pivots 29 to 15; half-court clear 203 to 174 defensive rebounds): rules games where the away side now attacks with its own build; no expectation edited |
| `tools/snapshot-check.js` | mirror | the new default | a check, passes |
| `tools/tune-bots.js` (the learned tendencies, `docs/bot-tuning.md`) | mirror | the new default | **stale** |
| `tools/block-study.js`, `block-aware-study.js`, `loose-study.js`, `stance-study.js` | mirror | the new default | **stale** (the away side attacked with the home build) |
| `tools/diagnose/collect.js`, `identity.js` | mirror | the new default | `identity.js` compares runs of the same setup (not stale); `collect.js` scenario data **stale** |
| `tools/rating-value.js` (the rating prices, `docs/rating-budget.md`) | `oppBuild: 'balanced'` passed by the tool since it was written (`f6fb357`, 14 Dec) | unchanged | **not stale** from cause 1. Correction: the M8 list above named the rating prices as skewed by the mirror; they were not (cause 2, the reference capsule, still applies to them) |
| `tools/iq-study.js` | `oppBuild: 'balanced'` passed since written (`d773389`, 14 Dec) | unchanged | not stale from cause 1 |
| `tools/bot-dunk-count.js` (M7, M9) | mirror unless `--set oppBuild=balanced` | the new default | M7's counts **stale**; M9's counts were run with `--set oppBuild=balanced` (not stale) |
| `tools/body-per-possession.js` (M8, M12, M13) | mirror in the sim unless `--set` | the new default | M8's sim tables show the mirror on purpose (they are the evidence); M13's comparison used `oppBuild: 'balanced'` (not stale) |
| M4's 1v1 games at 1.50, 2.40, 1.20 m (`docs/physical-limits.md` 8.3, `sim/cli.js`) | mirror | the new default | **stale** |

Not affected at all (they build their own context with `createContext`, never `Sim.create`): `tools/regression.js` (both baselines
unchanged by M20), the dunk checks, `buglog-replay*.js`, `gen-bugroots.js`, `physics-bench.js`, `tune/cmaes.js`.
