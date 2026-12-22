# Switches on `all3`: what each one does, so you can turn them on and off while you play

Every piece of this run sits behind its own switch in the tuning panel (the gear menu). Turn a switch to 0 and that piece is gone: with every switch below at 0, the game is `start` (the game as you play it today) to the digit (`node tools/regression.js --node`, and whole bot games, `reports/round3.md`). The sliders under a switch are only read while it is on.

## New in round 3: four switches, and the one thing to look for

`all3` is `all2` plus these. Each is on. Turn one to 0 and only that fix is gone.

| Switch (panel name) | What it does | The one thing to look for on court | Checker |
|---|---|---|---|
| `shotAllow` (Shot stats > 6a: allows for his own movement) | A shot on the move is aimed with your own movement in it. Before, 30% of your drift stayed in the ball and a green missed. Moving now costs precision instead: a badly timed shot goes further wrong the faster you drift. | Jump away from the basket, hold the shot and green it. It should drop. | **Holds up** |
| `reboundPlant` (Reaching for the ball > 6c: plant before the jump) | Anybody who jumps for a loose ball at pace plants first, and leaves the floor with only as much of his run as he needs to reach it. | Sprint at the rim for a rebound and jump. You should come down near the ring, not past the baseline. | Holds up with a warning: you can still fly out at a ball beside or behind you that you miss, and you lose a few far balls you used to get |
| `planBody` (Defender > Bots plan with real bodies) | When a bot works out who gets where first, he uses the start, top speed and braking those bodies really have. | 5v5: **open dunks**. Alone it takes dunks from 29% to 48% of shots, because bots now see the free ways to the rim and helpers still don't come. If they spoil a game, turn this one off. | Holds up with a warning: a 5v5 step costs 25 to 42% more computing, so watch for stutter |
| `placeSee` (Bot IQ > Bots look up at a check ball) | A bot handed the ball at a check ball sees the men as they now stand, a reaction late, before he acts. | 2v2 half court: after a check the bot looks for a moment. He no longer throws up a three with your hand in his face. | Holds up with a warning: he now sometimes drives into a blocked dunk instead |

Sliders: `shotMoveSpread` 0.08 (how much wider a timing error goes per m/s of drift; the NBA's gap between pull-up and catch-and-shoot threes, tied to our drift limit by choice) and `reboundPlantKeep` 0.54 (the least share of his run a plant leaves; measured at 0.49 to 0.59 in two-foot jumps up to about 3 m/s, used above that by choice). The other two have no slider.

`shotAllow` does nothing with `shotPhys` off. With it on, `shotPhysDriftCarry` is not read. With `planBody` on, `defAccel` (30) is no longer what bots use to guess where a body can get to.

Built but **not in `all3`:** `defShotSee` (helpers leave the shooters to guard the rim, `r3-3-rim`; it did not hold up) and `shotLoadBody` (the dead stop before a running shot, `r6b-shot-load`; not needed, `all2` already keeps your drift while the legs load).

## Rounds 1 and 2

Every switch is on by default except the two marked **off**. The "checker" column is the word of the fresh checker who measured each branch on seeds 11 to 14 (`checks/` on `main`).

| Switch (panel name) | Piece | Default | What it does | Checker |
|---|---|---|---|---|
| `defOwnBody` (Defender > P1: own body) | P1 | on | Every defender, bot or person, starts, brakes and slides by his own Quickness, Speed and Perimeter defence instead of one 30 m/s² for all. | Holds up with a warning |
| `offOwnBody` (Defender > P1: attackers off the ball too) | P1, sub-switch | on | With `defOwnBody` on: attackers off the ball get the same body. | (part of P1) |
| `passRead` (Bot IQ > Read the pass) | P2 | on | A bot defender goes for a pass from the passer's wind-up, a reaction time late, and only if his own legs get there first. | **Holds up** |
| `passReadAir` (Bot IQ > Helper chases a pass in the air) | P2, sub-switch | on | With `passRead` on, 2v2 only: the help defender also chases a pass he has seen leave the hands. | (part of P2) |
| `turnRateOn` (Movement > Facing turns at a body's rate) | P3 | on | Every body turns its facing at a body's rate, by Quickness; a pass or shot turns you instead of snapping you round. | **Holds up** |
| `contestHand` (Defender > Contest is the hand) | P4 | on | A shot's contest is where the defender's fingertips really are at the release; his rating only sets how soon he reads the shot. | Holds up with a warning |
| `shotHopBody` (Shot stats > Jump shot hops his own vertical) | P4, sub-switch | **off** | With `contestHand` on: a jump shot leaves the floor at the shooter's own standing vertical (0.70 m) instead of 1.08 m. Off because the jump-shot drawing is timed for the old hop. | Keep it off (checker) |
| `shotPhys` (Shot stats > Shots by physics) | P5 | on | No make roll for jump shots, set shots, free throws and layups: your release flies, the rim decides. | Holds up with a warning |
| `shotPhysBotGuess` (Shot stats > Physics: bots judge by the ball) | P5, sub-switch | **off** | With `shotPhys` on: bots choose shots by what the ball would do instead of the old make chance. Off because its guess over-rates jump shots and bots stop passing. | Keep it off (checker) |
| `shotNoWait` (Stance and dribble moves > Shot starts on the tilt) | P6 shot-wait | on | A right-stick jump shot starts the step you tilt, not 108 to 117 ms later (the wait was for flick moves, which are off). | Holds up with a warning |
| `shotLoadTime` (Stance and dribble moves > Shot leg load) | R1, slider | 0.083 s | With `shotNoWait` on: the legs load this long before the hop, and he keeps his drift while they do. 0: the hop at the tilt, as on `all`. | Holds up with a warning, after a mend |
| `ballOwnBody` (Defender > R3: ball handler on P1 body) | R3 | on | The man with the ball starts, brakes and sprints by his own Quickness and Speed, as defenders do. | Holds up with a warning |
| `goaltend` (Defender > Goaltending rule) | P6 goaltend | on | A defender who touches a shot on its way down above the ring (or after the glass) gives the basket away; a team-mate who does is basket interference. | **Holds up** |
| `crashRead` (Bot IQ > Crash or get back by the read) | P6 crash-read | on | After his shot a bot follows it in only if he would beat every opponent to the rebound spot, instead of a random draw. | Holds up with a warning |

## Each piece, its sliders and the checker's warning

### P1: a defender's body from his own ratings (`defOwnBody`, `offOwnBody`)
- **What you'll feel:** defenders start slower (about 7 m/s² from standing, where it was 30) and run faster at the top (8.5 m/s, where it was 7.0). A quick defender is quicker than a slow one.
- **Sliders (Defender folder):** `defStartAccel` 7.0 m/s² (first push at Quickness 75; force-velocity studies, Jiménez-Reyes 2018, CI7), `defStartQuick` 0.1 (6.3 / 7.0 / 7.7 at 51 / 75 / 99), `defBrake` 8.5 m/s² (Harper 2022), `bodyTop` 8.5 m/s (your choice of 21 Dec: 8.0 / 8.5 / 9.0), `bodyTopSpeed` 0.5, and the old `defSide` 0.65 and `defStancePerim` 0.1, now read for everyone. `defAccel` (30) no longer moves a defender's body while this is on; bots use it to guess where a defender can get to only with `planBody` at 0.
- **Checker's warning:** the man with the ball keeps the old body (38 m/s², braking 6, top 7.0), so he is far quicker off the mark than everyone else. On the checker's seeds 5v5 steals fell from 35.5 to 15.8 per 100 trips and points rose from 94 to 136; the ball took 21% longer to cross half way.

### P2: defenders read a pass from what they can see (`passRead`, `passReadAir`)
- **What you'll feel:** a bot defender jumps a passing lane when he has seen the wind-up, a reaction late, and only if his legs can win. A pump of a pass that you keep can fool him.
- **Sliders (Bot IQ folder):** `passReadCone` 30° (a choice, no source: the read goes to the team-mate within this angle of the passer's facing). The lag is the game's own `react` and IQ lag.
- **Join with P1:** with `defOwnBody` on, the read uses P1's own first push (`defStartOf`); that is how P2 was built to merge.
- **Checker:** holds up (third check). Two points that are not P2's alone: with `botCatchSee` off the read falls back to where players are now; and once a pass is in the air, the other defenders still chase it at the old 30 m/s². The fall in 5v5 stolen passes is small and not on every seed.

### P3: facing turns at a body's rate (`turnRateOn`)
- **What you'll feel:** a standing about-face takes 0.45 s (it took 0.18 s). A pass leaves once the man is within 45° of your facing; a shot once you face the rim.
- **Sliders (Movement folder):** `turnTop` 400 °/s (a choice: 180° in a 180° turn's plant time, 0.45 s; Quickness scales it, 348 / 400 / 467 at 50 / 75 / 99), `passTurnArms` 45° (a choice, no measured number).
- **Checker:** holds up. Steals up about 3 per 100 trips and passes down about a tenth, partly explained.

### P4: the contest is the hand (`contestHand`, `shotHopBody`)
- **What you'll feel:** a defender's hand counts where it is at the release; a tall, long defender who reads the shot early gets a hand up, a late one doesn't.
- **Sliders:** `contestHandGreen` −3.38 and `contestHandOff` −1.73 (log-odds a full contest takes off a green / off-green jump shot, from Daly-Grafstein and Bornn 2019's measured spread), `blockReadSlow` / `blockReadFast` (the read time by rating, existing sliders), `shotHopBody` (off).
- **With `shotPhys` on (the default), the two log-odds sliders do not decide whether your jump shot goes in:** the ball flies and the hand's contest widens its error instead (P5). They still set the make chance the bots use to choose their shots (with `shotPhysBotGuess` off), and every shot when you turn `shotPhys` off.
- **Checker's warning (final check, 1d3a7fa):** holds up with a warning. The weight is about −3 give or take 0.6: −3.38 pools only two of the four measuring passes, but it was not picked to reach a count. On the checker's seeds 5v5 is close to `start` (100 points per 100 trips against 94) but threes halve (26.8% to 12.9% of shots), because bots now weigh every jumper with the defender's hand and drive instead. The open green (95%) still makes a contest all-or-nothing.

### P5: a jump shot and layup with no roll (`shotPhys`, `shotPhysBotGuess`)
- **What you'll feel:** a late release goes long, an early one short, and the rim decides. A hand in your face lifts your arc, widens a mistimed release and pushes the ball aside.
- **Sliders (Shot stats folder):** `shotPhysTimeSpeed` 0.5 (how much timing error goes into the ball's speed: how hard shooting is; 0.28 in rounds 1 and 2; set in round 3 to the size nearest the NBA's make rates, `reports/before3.md`), `shotPhysContestArc` 2°, `shotPhysContestSpread` 0.25 (+25% spread under a full hand, measured), `shotPhysContestSide` 1°, `shotPhysDriftCarry` 0.3, `shotPhysLayupCarry` 0.06, `shotPhysLayupRush` 0.079 s, `shotPhysFormSpeed` 9.0 m/s and `shotPhysFormFall` 10 (deep heaves lose precision), and for the bots' guess (only with it on) `shotPhysFeelPrior` 5, `shotPhysBotHope` 0.1, `shotPhysBotTol` 0.22 m, `shotPhysBotTolLong` 0.15 m.
- **Checker's warning:** a well-timed shot barely feels a hand (a green goes in about 88 to 91% open or contested in 2v2). Keep `shotPhysBotGuess` off.

### P6 shot-wait (`shotNoWait`)
- A right-stick jump shot leaves the floor 8 ms after the tilt instead of 108 to 117 ms. Turn flick moves on and the wait comes back by itself. No new sliders. Bots now press a dunk so they take off at the near edge of their own take-off window.
- **Checker's warning:** 5v5 bot dunks are nearly back to `start`'s (77% made against 83%), but on the checker's seeds 2v2 dunks got worse (25% made against 42%).

### P6 goaltend (`goaltend`)
- A rule read from the ball at the touch (above the ring, coming down or off the glass, before the ring, a path that can still reach it), FIBA Art. 31.2.1. No new sliders. Bots don't yet know the rule when they choose to jump.
- **Checker:** holds up; it fired twice in 8 games, both rightly.

### P6 crash-read (`crashRead`)
- A bot follows his shot in only when he would reach the rebound spot before any opponent: each man turns, then runs with a real body's push and top speed. The profile's `crashRate` draw is not read while this is on.
- **Sliders (Bot IQ folder):** `crashPush` 7.0 m/s², `crashPushPer` 0.0286, `crashTop` 8.5 m/s, `crashTopPer` 0.0204, `crashFaceTol` 10° (fit so the game's own about-face is 0.18 s).
- **Checker's warning:** the race is very close: on threes the shooter loses by 0.14 s (median), so moving the opponent's time by 0.1 s gives anywhere from 8 to 170 crashes in 475 shots. The race's turn uses the game's old `turnRate`, not P3's `turnTop`, so with P3 on a man's real turn is slower than the race reckons (see `reports/STATUS.md`).

## To get back to the game as you play it today
Set to 0: `planBody`, `placeSee`, `shotAllow`, `reboundPlant`, `ballOwnBody`, `defOwnBody`, `passRead`, `turnRateOn`, `contestHand`, `shotPhys`, `shotNoWait`, `goaltend`, `crashRead`. (The sub-switches are not read with their piece off.)
