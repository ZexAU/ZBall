# Design principles

These are standing decisions from the game's director. Every feature has to keep them true.
If a change would break one, raise it first instead of building it.

## 1. Outcomes are "stupid predictable"

The player should always know what a pass or shot will do before they press the button.

- **Outcome first, physics after.** A pass or shot is solved backwards from where it should
  end up: the teammate's hands, the receiver's waist after a bounce, the rim. The release
  speed and angle are worked out to get there. Once the ball leaves the hand, the physics is
  real: drag, spin, rim, board and floor all behave honestly.
- **Momentum has no say by default.** `passInherit` and `shotInherit` are 0, so a pass or
  shot flies the same however the player is moving. They stay sliders for experiments, but 0
  is the design.
- **Passes lead the receiver's committed plan.** A receiver picks a catch intent (continue,
  ease, set) before the ball arrives, and the pass is aimed at where that plan puts them.
- **Misses come from the shot grade, not from noise in the physics.** The shot meter grade
  sets the aim spread and an early-short or late-long bias. The flight that follows is real.

## 2. The ball is only lost through another player's action

**A pass he never held is no exception:** one that reaches him before his hands are up is fumbled and loose (CJ, 21 Dec: "you never had possession, so you can't "lose" it by fumbling"; to be built: M170).

Solo play never loses the ball. A dribble that drifts too far is logged as a near-miss and
the hand recovers it. The only way the ball comes loose is `knockLoose()`, which is the hook
for defenders' pokes, steals and body contact. The K key calls it for testing.
A man who is only near ends nothing (M153, `dribbleTouch`): a dribble ends when somebody touches the ball, or when its owner picks it up.
A poke is a touch too: a defender's hand has to go to the ball and get there (M155, `pokeHand`).

## 3. Shot drift is hard-capped by direction

During any shot, horizontal drift is capped relative to the basket: least when falling away
(`driftAway`, 1.2 m/s), more sideways (`driftSide`, 1.8 m/s), most toward the basket
(`driftToward`, 2.5 m/s). This keeps shooters blockable and their paths readable. The cap is
applied at take-off with the ball and holds for the whole jump. Dunks and layups are the one exception: they carry
toward the rim at up to `finishDriftMax`, on a path fixed at take-off, so they stay just as readable.

## 4. The meter green depends on hold time only

The shot meter fills while the right stick is held, and the grade depends only on how long
it was held. Jump timing does not move the green: it only changes the release height, which
matters for blocks. The vertical-motion penalty exists as a slider but is 0 by default. Each
shooter can carry their own fill time and green zone (`shooterRelease` in
`src/shooting.js`), which is where player ratings will plug in.

## 5. Controller first, PS-named

Controls are designed for a gamepad and named for a PlayStation pad (Cross, Square, L1, R1,
Select). Help text and docs use those names. The keyboard is for admin and testing only, and
no gameplay feature should need it.

## 6. Your input decides what you attempt

The game never swaps the move you asked for. R2 + the shot stick near the rim is a dunk attempt whatever your reach:
coming up short lowers the make chance and gives a believable miss, it does not turn into a layup.

## 7. Every feel value is a slider

Anything that changes how the game feels lives in `DEFAULTS` in `src/tuning.js` and has a
slider with a plain-language tooltip in the tuning panel. No feel numbers are buried in code.
Only values a person changed are saved in their browser, so better defaults still reach them.

## 8. A session log is kept for troubleshooting

The game writes a session log from the moment the page opens: inputs, state changes, every
pass and shot with its numbers, makes and misses, slider changes, warnings and errors, and a
snapshot every second. It can be copied whole or as the last 30 seconds. New features log
what they decide and why, in plain words, so a pasted log explains what happened.

## 9. Inputs are respected: counters, not dice

From the director (2026-12-14): the thing to avoid is the feeling that you meant to do something and "the maths said
no", so your input was not respected. Each side always has real options, and no tool completely shuts out what the
other side is attempting.

- **Prefer physical, visible counters over hidden odds.** Body position, reach, length, footwork and jump timing should
  decide a play, in ways you can see on screen and learn. A hidden probability override that turns a good input into a
  bad result is the last resort, not the first.
- **Ratings scale what a body can do, they don't replace the input.** A better defender reads a shot sooner or slides a
  step quicker; they don't get a dice roll that ignores where they are.
- **Assists help an input, never take it over.** An aim or movement assist bends what you asked for a little toward
  what you clearly meant. It never moves you somewhere you didn't push, never makes a body faster or higher than it
  physically is, and it is a slider that can be 0.
- **No hard locks.** A defensive tool makes offence harder, not impossible, and the reverse. Check new tools in the
  headless sim (points per possession about 1.0 to 1.1, threes about 35%) so neither side runs away with it.

## 11. Physics first, then small help where nobody sees it

(10 is kept for "the body gates everything", `docs/DECISIONS.md`, 16 Dec.) CJ, 24 Dec 01:23: "slight assists to get the move off are fine, it's just that the steal would have similar assists towards the ball, like our high block rating does. so i think we need to have the goal start as physics, then determine what components can break without ruining the illusion".

- **Begin with the real thing** (ball, hand, body as physics has them) and see what does not work or does not feel good. Only there is something bent, one component at a time.
- **What may be bent is judged by the illusion,** in his hands and at full speed, not by a table: a ball that clips his own calf is fine; a ball that turns in the air is not.
- **Both sides get help of the same kind.** If the dribbler's ball is helped to his hand, the defender's hand is helped to the ball; how much comes from ratings (handling against steal or block), and it is capped, as `reboundAssist` is. **The most there is, only the very best get:** the rating of that very skill at 99 (not the overall; CJ, 01:29) and every badge that has to do with it (CJ, 24 Dec 01:27); everybody else gets a part of it, a poor hand next to nothing.
- **A touch ends it.** From the moment another player's hand or body meets the ball, nothing helps it back. And nobody goes limp: the ball is loose and all ten turn to it as soon as each has seen it: after his own reaction time, with a body's own reach and speed, no arm stretched out behind a back (CJ, 24 Dec 01:29); no animation keeps anybody from it (CJ, 24 Dec 01:27, on what 2K gets wrong there: "it gets knocked off someone elses head and the entire cast turns into dummies").
- **Every help is written down where it is:** what it bends, by how much at most, for whom, and in the log when it was used.
