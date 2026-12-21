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

Tendencies belong to **each player, measured from that player alone**: what he actually does
(his shot locations, how often he passes, drives, gambles, crashes). There are **no archetype or
role presets** as fixed settings, and no set roles once the ranked ladder exists (CJ, 16 Dec,
game-mode research Q4; `docs/DECISIONS.md` Part B; `docs/research/gamemodes/player-model-decisions.md`
sections 1 and 2). Labels such as gunner, slasher or rim protector describe what a player turns
out to do; they are never a box he is put in. Archetypes **may act as influences where
applicable**: an optional, adjustable nudge where it helps (for example a starting point for a
brand-new player before he has played, which is still to define), not everywhere and never set
in stone (CJ, 17 Dec). Their main use is as test builds: section 7.

Every tendency is a slider in a bot card (principle 7), and the decision log names the
tendency that tipped a choice, so a person can see a personality, not just feel it.

## 6. Learning from simulated matches (#13)

### What is learned

Only the **weights**: tendency values and factor weights in the utility scores, plus small
things like the hysteresis bonus. Not the factors themselves, not the physics, not the
ratings. A trained bot is the same readable bot with better numbers.

### What limits it

Learning is limited in two ways. Neither is a hard wall, so outliers can happen.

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
There is **no archetype bound** on what a player learns. (An earlier version of this section
made archetypes soft bounds that cost fitness; that was never CJ's decision and was removed on
17 Dec.) A player's personality is his own measured tendencies, and it changes as he plays.
Where an archetype is used as an influence (section 5), it is optional and adjustable, applied
only where it helps, and can be changed or dropped; it never keeps a player in a role. Outliers,
like a big who loves threes and can shoot them, come from his ratings and his own choices.

### How

**Evolutionary search** (CMA-ES or a simple genetic algorithm):

1. Start from the player's own measured tendencies (for a brand-new player, starting weights
   that are still to define; an archetype may be one optional influence there, section 5).
2. Make a population of variations.
3. Each plays a batch of headless matches against an opponent pool: past champions and fixed
   test builds (section 7), so bots don't overfit one opponent.
4. Keep the winners (score by point margin, not just wins, for a smoother signal), mutate
   them, repeat.
5. Save the best set as a versioned weights file in the repo, with a short report: win rate
   against the previous version and which weights moved most.

Why this before deep reinforcement learning:

- **Explainable.** Weights stay named numbers, and every decision still logs its factors.
  That matches the predictability rule.
- **Cheap.** Tens of weights, not millions. It runs on a laptop CPU over a few hours, in
  Node with worker threads, with no GPU.
- **Keeps personality.** A player's tendencies stay his own named numbers; the search refines
  them from his own games rather than pulling him toward a preset, and outliers stay possible.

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

## 7. Build testing, tournaments and randomised builds

Its own section so it is not missed (CJ, 17 Dec: "im VERY excited for that, so ensure it gets
it's own section to not be missed"). From `docs/DECISIONS.md` Part B, "Build testing, tournaments
and randomised builds". Plans only: nothing here is built yet.

- **Archetypes as test instruments, not player presets.** Known builds (the archetypes) are
  pitted against each other to find which are strongest and to show where the game breaks.
- **Reading the results is diagnosis.** A build's result points at a system, not only at the
  build: passing builds scoring extremely low means a **teamwork problem**; three-point builds
  scoring extremely high means a **defence or shooting-rate problem**. (CJ, 17 Dec: "this also
  helps us determine where things are breaking".)
- **Training data.** Training (bots learning, section 6) is a big part, and the data it produces
  is wanted for its own sake.
- **Tournaments.** Tournaments of archetypes to find the best ones, the best **combinations**
  (which builds work together) and the best **team compositions**.
- **Randomised build tests, once the game is stable enough.** Random builds, to find which builds
  are truly the strongest, and which **combinations of stats or tendencies** are strongest.

What these runs need from the sim: each side keeps its own build all game (M20 made this the
headless default), the same seeds for every build, and results read as rates with their spread,
not single games.

## 8. Order of work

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
  works, and a basketball IQ rating limits how refined decisions can be (section 6). (The clause
  "archetypes are soft bounds that cost fitness" was removed on 17 Dec: it was never CJ's.)
- **No archetype or role presets for players** (CJ, 16 and 17 Dec). Tendencies are per player,
  measured from that player alone; no set roles once the ranked ladder exists; archetypes may be
  influences where applicable, not everywhere and never set in stone (section 5). Their place is
  build testing (section 7). Sources: `docs/DECISIONS.md` Part B;
  `docs/research/gamemodes/player-model-decisions.md` sections 1 and 2.

## Open questions for CJ

- **Where does training run?** This doc says Node on a laptop CPU. Running it in a browser
  tab is possible but slower and harder to leave running.

## 5v5: the four defenders off the ball (M97, `fiveDefFree`, `src/offdef.js`)

Every 0.2 s each weighs guard, help, switch, protect the rim, run back and box out, in points, and does the best (a change needs 0.15 more: `odKeep`). Guard: 0.5 plus his man's open shot
times how easily the ball gets there (no shot is left once one is in the air). Help: the handler is past his guard inside `odHelpIn`, worth what he would score, divided down for a team-mate already helping (`odCrowd`) or nearer (`odNearer`).
Rim: the ball coming, nobody between, his reach against the attacker's, or the fast-break score of `rimFirstScore`. Back: `runBackScore`. Switch: the metres two men save by trading, less size, speed, a fixed cost and a recent trade; it changes the pairs
(`odGuard`, read by `guardOf`) for both at once, the man on the ball included. Box: how near his man is to where the shot will land. He sees opponents late (reaction, IQ defensive lag) and his own
team-mates now: seeing those late as well made two men trade back and forth every step. All weights are `od*` sliders. Not here: hands up and a jump for anyone but the `help` role.

### Any point on the floor (M105, `fiveDefOpen`, on; the text above is what is left with it off)

There is no list of things to do. Every `odThink` s each of the four looks at `odPoints` places (a fifth each: anywhere, near him, round his man, between ball and rim, round where he is already going; seeded), plus where he stands and is going, and takes the one with the most expected points (`offDefScore`):
- **What the other side gets next with him there** (`offDefGets`): for each of the five attackers the better of his shot (the ball flies at `passSpeed`, the nearest defender closes out in that time, having to speed up and brake as the game lets him, `odRunIn`) and his run at the rim (each body that can be standing in his way first stops `odStop` of them), times how easily the ball gets to him (distance; each body that reaches the line first stops `odLane` of the passes). The soft best of them, with `odWait` for simply keeping the ball, counts against him. His team-mates are in it where they stand or are going, so what is already covered is worth nothing more, and within `odTwice` m of a team-mate he stops little that the other does not. A team-mate in front of a man who is not his own counts `odTrust`.
- **A shot up:** who gets the rebound by who is nearest to its likely landing, his man held off if his body is between.
- **What it brings** (`offDefBrings`): the chance the ball changes hands next (`odLose`; with a shot up the miss and our share of the rebound) times the open finish at the other rim over an ordinary possession, if he would be a second clear of every opponent on the way there and within a pass (nothing over 18 m); nothing if a team-mate already offers it.
- less the seconds to get there (`odWalk`, double on an empty bar) and his poise's error. Help positioning scales what he sees of other men's runs and passes; he sees opponents late, as above.

Trading men is weighed in the same points (`offDefTrade`): the pairs as they are against the pairs swapped, over `odTrade`. Guard, help, rim, back, box, sag, lane, leak, glass and move in the CHOICE line are names for where the place is (`offDefName`); they decide nothing. `odStop`, `odLane` and `odLose` were measured on games, the other weights are guesses for training.
`node tools/offdef-check.js` counts where they stand and what it costs and brings.

## 5v5: trying another choice than the favourite (M100, `explore`, `botExplore` in `src/bot.js`)

For the overnight run; 0 in CJ's game. Every 5v5 pick from scored options (the handler, the thrower, the defender and the attacker off the ball) asks `botExplore` once for each new decision: with chance `explore`
one of the other options is taken, weight e^(-(its gap to the favourite) / (the others' average gap)), so it works the same on every scale of score. It comes after the scores, so IQ is untouched. A decision is new when he would change
what he does, when a possession starts, or when a drawn choice is done. Drawn choices are carried through: a shot until it starts, a pass is thrown, a spot is reached, a drive until it is stopped, a run to its place, a defender's choice, standing, or a held dead ball for
`exploreHold` s; or until it is no longer on offer. Left out of every draw (M103): a shot he gives 5% or less (his make chance less the block he sees) and a throw-in he reads a defender reaching. Off the ball the list gets, with `explore` on, the best place of each kind (move, cut, come) and two more 3 m apart, and standing and resting together weigh no more than one place. The CHOICE line says `drawn`; `EXPLORED` counts the decisions. At 0 no random number is taken.

## 5v5: the man with the ball sees all five defenders (M104, `laneAll`, `viewAll` in `src/bot.js`)

`view()` is 2v2's (his guard and the helper). In 5v5 `viewAll` reads every defender, each as late as the guard alone was (reaction plus IQ read lag). `near` is how near the rim he can get on the straight line before a defender's body can be on it: for
every 0.25 m of the way, the look-ahead's own arrival time (`icArrive`) for each defender (where he stands, how he moves, his own top speed) against the handler's, dribbling at a sprint. `lane` is the same as 0 to 1: 1 he gets there, 0 he is stopped outside layup range; a poor
`driveRead` thinks he gets nearer. A drive is worth his best shot from the points he can get to (`driveShot`), with the contest the five could make by then, and a shot off the dribble outside layup range at `moveShot` as the shoot option has it; the other drive weights are unchanged. The contest and block reads are
the worst of the five, each with his own build; only the guard is expected to jump. Walking round bodies counts all five and never aims off the floor; a pull-up spot is the best of three looks. Since M126 (`handsAll`) the game counts the same hands he respects: any defender's contest, block and poke (`src/defender.js`). `node tools/lane-read.js` counts what he believes against what is on the floor.
