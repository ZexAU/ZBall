# AI architecture

How ZBall's bots perceive, decide, run plays, carry personalities and learn from simulated
matches. This is the design the AI issues (#5 to #14) build toward. It changes no code today.

Read [design-principles.md](design-principles.md) first. The bot design follows from two of
them in particular: outcomes are "stupid predictable" (1), and every feature logs what it
decides and why (7).

## The short version

- Bots play **through the same controls a person uses**. A bot's brain produces the same
  intents a pad produces: move, jump, hold the shot for this long, pass this kind of pass to
  that player with this catch intent. Bots get no shortcuts, and passes and shots stay
  outcome-first for them too.
- Bots decide with **utility scoring**. Every few ticks a bot lists what it could do now,
  scores each option as a weighted sum of named factors, and does the best one.
- **Personality is the weights.** A gunner shoots more because the "shoot" factors are
  weighted up for them. Nothing is hidden: the log shows the winning option, its score and the
  factor that decided it.
- **Plays are data.** A play gives a bonus to its next action instead of forcing it, so a bot
  can still take the wide-open shot, and how often depends on its discipline tendency.
- **Learning tunes the weights**, nothing else, by running thousands of headless matches and
  keeping the weight sets that win. A learned bot is still a readable bot.
- None of this works without a **headless, deterministic sim** that runs 50 to 100 times
  faster than real time. That is the first engine task (#1).

## Layers

```
 Sim (headless, deterministic, 120 Hz)          #1, #2, #3, #4
   rules  ·  players  ·  ball handling  ·  passes and shots  ·  Rapier
        ▲ intents                         │ state
        │                                 ▼
 Controller (one per player)     HumanController (pad)  |  BotController
        ▲                                 │
        │ chosen option                   ▼
 Brain:  Perception → Options → Utility scores → Choice → Execution     #5
        ▲             ▲              ▲
        │             │              └── Tendencies & ratings (personality)  #10
        │             └── Play / scheme bonuses                              #9, #12
        └── Team context (role in the play, matchup)
 Learning (offline): runs many sims, tunes tendency weights             #13
```

## 1. The sim the AI runs on

### What exists today

The game is one browser page. Physics runs at a fixed 120 Hz in `stepPhysics`
(`src/loop.js`): player, ball handling, teammate, mouse, air forces, Rapier step, hoop, body
contact, floor. There is one controlled player (`pl`, `playerBody`) and one scripted
teammate (`mate`, with no collider). Randomness comes from `Math.random` (the shot grade
spread in `gauss()`, the teammate's wander spots), and a few places read
`performance.now()` for UI timing. `npm run check` already drives the page headless with a
seeded `Math.random`, which is a good sign: the step is close to deterministic already.

### What training needs (#1, #2)

- **A `Sim` object** that owns the world and steps it, with no Three.js, DOM or panel
  inside. The browser game becomes `Sim` plus a renderer and a `HumanController`.
- **Determinism.** An explicit seeded RNG passed into the sim, and no wall-clock reads
  inside a step. Rapier is deterministic on the same build and platform, which is enough:
  training and replays run on one machine.
- **Speed.** Without drawing, a 120 Hz step of a few capsules and one ball is cheap. Target:
  a 10 minute 1v1 in under 10 s on one core, and many matches in parallel with worker threads.
  Bot brains decide at about 10 Hz, not every physics step, which keeps the AI cost small.
- **Every player the same kind of thing (#2).** Body, team, ratings, shooter release values
  and a controller. Ball handling (`ctl`) becomes per-player. The teammate's special cases
  (`mate`, `mateThrow`, `passTarget`) become the general case.
- **A match runner:** `runMatch({ seed, teams, rules, maxTime })` returns the result, box
  score, decision log and session log. A seed plus the bots' weights replays a match exactly,
  so any odd decision can be watched again in the browser.

### Where today's code plugs in

| Today | Becomes |
|---|---|
| `handleInput`, `frameInput`, `stickShot` | Per-player intents, filled by a controller |
| `requestShot`, `requestPass`, `passTo` | Unchanged entry points, called with the player and its intents |
| `shooterRelease(who)` | Where a bot's shot timing ratings plug in |
| `CATCH_INTENTS`, `mateChooseIntent()` | The receiver bot chooses the intent; the comment there already marks it as the AI hook |
| `mateCommit`, `matePlanAt` | The committed motion plan any receiver follows, so passes lead it exactly |
| `knockLoose(impulse, reason)` | The only way a bot defender takes the ball (pokes, steals, contact) |
| `capShotDrift` and the drift caps | Unchanged; also what a bot defender reads to time a contest |
| `log(...)` | Bot decisions log here with the tag `BOT` |

## 2. The controller boundary

A bot never moves a body or the ball directly. Each step, every player's controller fills
the same intent shape a person's pad fills:

```js
{ move: { x, z }, sprint, jump,
  shot: { hold: 0.53 } | null,           // seconds the shot is held: the meter grades it
  pass: { kind: 'chest' | 'bounce' | 'lob', to: playerId } | null,
  catchIntent: 'continue' | 'ease' | 'set',
  call: false }
```

This one rule does a lot of work:

- **Same physics, same outcomes.** A bot's shot is graded by the same meter and flies by the
  same solver as a person's. A bot misses because its hold time was off, which its ratings
  decide, not because of a dice roll. That keeps principle 1 true for bots.
- **Swap freely.** Any player can be a person or a bot, mid-game if we want (a "bot takes
  over" button, or a person joining a sim match).
- **Shot skill is timing skill.** A bot aims for the green window and lands with an error
  drawn from its rating (for example a normal spread of 25 ms for a shooter, 70 ms for a big),
  using the sim's seeded RNG. Pressure from a close defender can widen the spread.

## 3. The decision loop (#5)

Each bot thinks about 10 times a second, after a reaction delay from its ratings (a quick
guard reacts in 120 ms, a slow big in 250 ms). It does not think on every physics step.

### Perception: a `View`

The bot builds a `View` from the sim state, as it saw it one reaction delay ago:

- positions and velocities of every player and the ball, ball state (held, dribble, in air,
  loose) and who has it
- for each teammate: how open they are (nearest defender distance, defender between them and
  the ball, passing lane clear), and the shot quality from where they will be on the catch
- for itself: shot quality here (distance, contest, the shooter's own range), a driving lane,
  whether it is in a play and what the play asks of it
- clocks and score

All of it comes from the sim state with no peeking at hidden values a person couldn't see on
screen. That keeps bots readable: if a bot did something, a person could have seen why.

### Options

From the `View`, the bot lists what it could do now. On the ball: shoot, drive left or
right, pull up, pass to each teammate (one option per teammate and pass kind), hold,
reset. Off the ball: hold spot, space to a spot, cut (back, basket, flare, curl), set a
screen, call for the ball, crash the glass, get back. On defence: guard my player, help,
recover, contest, poke, switch.

### Scoring

Each option's score is a weighted sum of named factors, each in 0 to 1:

```
score(shoot) =  w.open      · open
              + w.range     · inRange
              + w.shotTaste · shotTypeLiking       (three, mid, rim)
              + w.clock     · shotClockUrgency
              + w.play      · playBonus
              - w.contest   · contest
```

The weights `w` come from the bot's tendencies (section 5) and play or scheme bonuses
(section 4). The highest score wins. A small hysteresis bonus for the current choice
stops bots flickering between two close options.

Utility scoring was chosen over a behaviour tree or a neural network because:

- it gives playable bots fast: a few factors per option is already a decent 1v1 bot
- personality falls straight out of it: change weights, not code
- every choice is explainable in one log line
- learning has a clear, small target: the weights

### Execution

The chosen option turns into intents over the next few steps: a move target the bot
steers to, a shot with a hold time, a pass with a kind, target and the receiver's chosen
catch intent, a screen spot. The receiver bot commits its catch intent before the ball
arrives through `mateCommit`, so the passer's outcome-first pass leads it exactly, the same
as it does for the teammate today.

### The decision log

Following principle 8, each decision is logged in plain words with the runner-up:

```
BOT  Guard A (gunner): shoot 0.72 over drive 0.55. Open 0.9, in range 0.8, likes threes ×1.3
BOT  Wing B: back cut 0.61 over hold spot 0.40. Defender overplaying the pass, 1.1 m off
```

Logging only when the choice changes keeps it readable. The same lines appear in headless
runs, so a strange training result can be read, not guessed at.

## 4. Plays and schemes as data (#9, #12)

A play is a JSON file, not code:

```json
{ "name": "High pick and roll",
  "slots": { "1": "top", "5": "elbow-left", "2": "corner-right", "3": "wing-left", "4": "corner-left" },
  "phases": [
    { "actions": [ { "who": "5", "do": "screen", "for": "1", "side": "right" } ],
      "next": { "when": "screenSet" } },
    { "actions": [ { "who": "1", "do": "drive", "dir": "right" },
                   { "who": "5", "do": "roll" } ],
      "options": [ "shoot", "pass:5", "pass:2" ] }
  ] }
```

- **Bonus, not orders.** When a play asks a bot to screen, the "screen" option gets a play
  bonus in its score. A disciplined bot nearly always follows the play; a gunner with low
  discipline will take an open three in the middle of it. Both show in the log.
- **Readable by defenders.** Because a play is data, defenders can recognise its shape and,
  later, scouting can teach a defence to sit on a team's favourite set.
- **Defensive schemes** are data the same way: man, zone shapes (2-3, 3-2) and rules for
  screens (switch, hedge, drop, over, under).
- **Who calls the play.** A point guard bot or a team-level "coach" brain picks plays by
  their own utility score: what has worked this game, matchups, clock.

## 5. Personality: ratings and tendencies (#10)

Two kinds of numbers, kept apart:

- **Ratings: how well they do it.** Shot timing spread, speed, acceleration, handle, pass
  accuracy, reaction time, vertical. Ratings plug into the existing systems (for example
  `shooterRelease` already takes a per-shooter fill time and green zone).
- **Basketball IQ: how well they read the game.** A rating of its own, separate from both.
  It limits how refined a bot's decisions can be (section 6 has the details). Built: [bot-iq.md](bot-iq.md)
  has the traits, the difficulty levels and the sim study.
- **Tendencies: what they like to do.** Shoot vs pass vs drive, three vs mid vs rim, iso
  vs play discipline, risk on passes, gambling for steals, crashing the glass. Tendencies are
  the weights in section 3's scores.

An **archetype** is a preset of tendencies with a range around each one: gunner, pass-first
guard, slasher, stretch big, rim protector, 3-and-D wing. Each bot is an archetype plus its
own variation, so two gunners are not clones.

Every tendency is a slider in a bot card (principle 7), and the decision log names the
tendency that tipped a choice, so a person can see a personality, not just feel it.

## 6. Learning from simulated matches (#13)

### What is learned

Only the **weights**: tendency values and factor weights in the utility scores, plus small
things like the hysteresis bonus. Not the factors themselves, not the physics, not the
ratings. A trained bot is the same readable bot with better numbers.

### What limits it

Learning is limited in three ways. None of them are hard walls, so outliers can happen.

1. **Ratings limit what works.** Learning never changes ratings. A poor shooter that learns
   to gun keeps missing, loses matches, and is pushed back by the search itself. The bot's
   own numbers do most of the restricting without any rule.
2. **Basketball IQ limits how refined decisions can be.** It is a rating, so learning cannot
   raise it. Low IQ means:
   - more noise added to option scores, so close calls are sometimes wrong
   - a longer read delay before it reacts to what the defence or offence did
   - fewer options weighed: a low-IQ bot only considers its top few obvious options (shoot,
     drive, pass to the nearest teammate) and never sees the skip pass or the back cut
   - factors it can't see at all, such as a play's later phases or a defender's lean

   A smart bot with poor shooting learns to make the right pass. A dumb bot with great
   shooting stays streaky and predictable. Both are real player types.
3. **Archetypes are soft bounds.** Each archetype has a centre and a spread for each
   tendency. Drifting outside the spread costs fitness, growing with the distance, so a
   gunner can become a pickier gunner without the search sliding it into a pass-first guard.
   Rare, large mutations still let a candidate jump outside; it survives only if it wins
   enough to pay the cost. That is how a genuine outlier, like a big who loves threes and
   can shoot them, comes about. The report flags any bot that ended up outside its
   archetype, so a person can keep it or reset it.

### How

**Evolutionary search** (CMA-ES or a simple genetic algorithm):

1. Start from hand-set weights for an archetype.
2. Make a population of variations.
3. Each plays a batch of headless matches against an opponent pool: past champions and fixed
   archetypes, so bots don't overfit one opponent.
4. Keep the winners (score by point margin, not just wins, for a smoother signal), mutate
   them, repeat.
5. Save the best set as a versioned weights file in the repo, with a short report: win rate
   against the previous version and which weights moved most.

Why this before deep reinforcement learning:

- **Explainable.** Weights stay named numbers, and every decision still logs its factors.
  That matches the predictability rule.
- **Cheap.** Tens of weights, not millions. It runs on a laptop CPU over a few hours, in
  Node with worker threads, with no GPU.
- **Keeps personality.** The soft archetype bounds above mean a gunner usually becomes a
  smarter gunner, not a pass-first guard, while outliers stay possible.

Deep reinforcement learning stays a later option (#14). If it comes, it fits best as one
learned factor inside the utility score (still logged as a number) rather than as a black
box that replaces the brain.

### What it needs from the sim

- Determinism, so a result can be replayed and a weight change can be judged fairly (the
  same seeds for every candidate).
- Speed: a generation might be 30 candidates × 20 matches. At 60× real time with 8 workers,
  that is about 12 minutes per generation for 1v1.
- Plausibility checks after training: box scores that look like basketball (shot mix,
  pace, assist rate). These come from the stats work.

## 7. Order of work

1. #1 Headless sim core and #2 generalised players (engine; starts after the defender lands)
2. #3 Rules: possessions, out of bounds, clocks
3. #5 Bot framework, then #6 1v1 bots
4. #10 Personalities, then #13 learning on 1v1
5. #7 2v2, #8 off-ball movement, #9 plays
6. #4 Travelling and fouls, #11 5v5, #12 defensive schemes
7. #14 Deep RL only if weight tuning hits a ceiling

## Decided

- **Bots go through the shot meter** (CJ, 2026-12-13). A bot's shot is graded from a hold
  time with an error drawn from its rating, the same as a person's. No direct make chance.
- **Learning is limited, but outliers are possible** (CJ, 2026-12-13). Ratings limit what
  works, a basketball IQ rating limits how refined decisions can be, and archetypes are
  soft bounds that cost fitness rather than hard walls (section 6).

## Open questions for CJ

- **Where does training run?** This doc says Node on a laptop CPU. Running it in a browser
  tab is possible but slower and harder to leave running.
