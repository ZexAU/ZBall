// tuning.js: Every feel value (DEFAULTS), the live values P that the tuning panel edits, and saving them per browser.
'use strict';

/* ============================================================
   TUNING VALUES (everything the panel can change)
   Units: metres, seconds, kilograms. Real basketball: r 0.12 m, 0.62 kg.
   ============================================================ */
const DEFAULTS = {
  gravity: 9.81,        // m/s²
  hz: 120,              // physics steps per second (fixed, independent of frame rate)
  inputPerStep: 1,      // M124: 1 = everybody (pad, keys, online friend, bots) is asked before each physics step, so the game plays the same on every screen; 0 = once a drawn picture
  timeScale: 1,         // slow motion
  ballRadius: 0.12,
  ballMass: 0.62,
  restitution: 0.80,    // bounciness vs floor/walls (FIBA: a 1.80 m drop bounces 1.035-1.085 m; this gives 1.064 with drag)
  ballFriction: 0.6,    // grip vs floor: turns sliding into rolling and spin
  airDrag: 0.0147,      // quadratic drag coefficient (kg/m): ½ρ·Cd·A with Cd 0.54 (Okubo & Hubbard)
  magnus: 0.003,        // spin curve in the air: ½ρ·A·r with lift CL ≈ spin parameter rω/v
  spinDamping: 0.05,    // angular damping in the air
  rollResistance: 0.25, // m/s² slowdown while rolling on the floor
  floorSpinFriction: 1.5,// how fast sideways (top-like) spin dies on the floor
  plHeight: 1.9,        // m your height: scales your body, hand heights and reach (anchors are written for 1.9 m)
  plWingspan: 1.98,     // m your wingspan: with height it sets your release point and catch reach
  plWeight: 95,         // kg your body weight: momentum in a collision, and (with strength) how hard you push (src/contact.js)
  rateStrength: 60,     // strength rating 0..99: the most force your legs put into a body you are leaning on (src/contact.js)
  jogSpeed: 4.5,        // m/s full stick without R2: a game-pace jog (real guards cruise about 3.5 to 5 m/s)
  sprintSpeed: 7.0,     // m/s full stick with R2 held (NBA top speeds reach about 8 to 9 m/s in the open court)
  sprintAccel: 9,       // m/s² speeding up above jog speed: the top end builds instead of snapping
  sprintDecel: 0.7,     // share of decel kept while moving faster than a jog: stopping from a sprint takes longer
  sprintTurn: 0.5,      // share of turn rate kept while sprinting: the body swings round more slowly
  sprintDribbleFwd: 0.2,// m the dribble hand moves out in front while sprinting (a speed dribble pushes the ball ahead)
  sprintDribbleUp: 0.1, // m higher the dribble hand rides while sprinting
  sprintMinStick: 0.5,  // stick tilt needed for R2 to count as a sprint
  protectSpeed: 2.0,    // m/s top speed in the L2 protect stance (backing in, shielding)
  protectAccel: 20,     // m/s² speeding up and stopping in the protect stance
  protectAngle: 140,    // ° the body turns away from the defender: 90 = shoulder to them, 180 = back fully to them
  protectTurn: 10,      // how fast the body swings into the protect stance (same units as turn rate)
  protectSide: 0.55,    // m the ball hand sits to the side, away from the defender, while protecting
  protectForward: 0.05, // m the ball hand sits in front of the body while protecting
  protectHeight: 0.9,   // m dribble hand height while protecting (lower and tighter)
  protectShield: 0.1,   // m: the body shields the ball when the line from the defender to the ball passes within body radius plus this
  protectPokeTime: 2.5, // poke time is multiplied by this while protecting and the ball is not shielded
  // STANCE (src/stance.js, docs/stance-and-movement.md): facing separate from movement
  stanceOn: true,       // with the ball, guarded (defender on you within stanceRange) and not sprinting: face the basket and slide
  stanceRange: 4,       // m: a defender this close puts you in the square stance
  stanceOpenAngle: 110, // °: square, holding the stick further than this from the basket ...
  stanceOpenTime: 0.3,  // s ... for this long opens the hips to run without R2
  moveSide: 0.65,       // share of top speed moving sideways to your facing (a slide: shuffle tests put it near half of a sprint)
  moveBack: 0.7,        // share of top speed moving away from your facing (a backpedal: about 70% of forward running)
  hipTurnRate: 540,     // °/s the hips turn while square (and the defender's)
  hipTurnSpeedLoss: 0.6,// share of that turn rate lost at sprint speed: fast bodies turn wide
  plantAngle: 100,      // °: a change of direction sharper than this at speed must stop first
  plantSpeed: 2,        // m/s: below this, changes of direction need no plant
  plantTime: 0.08,      // s the feet are down braking before going the new way
  // REALISTIC MOVEMENT (T36, src/movereal.js, docs/research/movement-realism.md). 'real': braking, curves and plants within what a
  // body can do; 'arcade': the movement above as it always was (none of the real* values apply). Values are for a 75-quickness body.
  moveModel: 'real',
  realDecel: 6.0,       // m/s² the hardest a body brakes (maximal stops average -4.4 and reach -6 late in the stop, peaks -8.5; Harper 2022)
  realGrip: 10.0,       // m/s² the sideways push in a curve (court shoes grip about 1 g): faster means a wider curve
  realCutMin: 40,       // ° a change of direction sharper than this at speed is a plant
  realRevAngle: 120,    // ° sharper than this is a reversal: brake to realTurnSpeed, plant, start again
  realPlantSpeed: 2.0,  // m/s below this no plant is needed
  realCut45: 0.20,      // s plant foot down in a 45° cut (measured 0.16 to 0.26)
  realCut90: 0.27,      // s in a 90° cut (0.25 to 0.31)
  realTurn180: 0.45,    // s in a 180° turn (0.42 to 0.52)
  realKeep45: 0.8,      // share of speed kept out of a 45° cut (it redirects the run)
  realKeep90: 0.5,      // ... a 90° cut (it absorbs it)
  realKeep180: 0.1,     // ... a 180° turn (a fresh start)
  realEntry90: 5.0,     // m/s the fastest approach into a 90° cut: faster takes braking steps first (45°: 2.5x this)
  realTurnSpeed: 3.0,   // m/s a reversal brakes down to before its plant
  realQuickPer: 0.012,  // share better per quickness point over 75 (braking harder, plants shorter, entries faster)
  turnRateOn: 1,        // P3 (switch): Realistic movement only. The facing of every body (you, the defender, the teammate, help, the 5v5 men) turns no faster
                        // than turnTop, by the man's own quickness, and a pass or a shot turns the body instead of snapping it round in one step. 0: as before
  passTurnArms: 45,     // P3: ° a pass can go off the facing without the body turning further (the arms throw across or to the side). A CHOICE: no source
                        // gives a number; side and push passes go well off the facing, so not 0. The body still turns on to the pass after the ball goes
  turnTop: 400,         // °/s the fastest a 75-quickness body turns its facing. A CHOICE: nobody has measured an athlete's fastest about-face (B1, CB1).
                        // 400 °/s is 180° in 0.45 s, the plant foot's contact time in a 180° turn (realTurn180; 0.42 to 0.52 s measured: Dos'Santos 2021,
                        // Santoro 2021): the body faces the new way over that one foot. Elite dancers' pelvis in a pirouette, 360 to 375 °/s (Cullen, abstract), agrees.
                        // Quickness scales it as it scales a plant's contact time (realQuickPer): 348 °/s at 50, 467 °/s at 99
  controlDribbleHeight: 0.9, // m hand height of the low control dribble while square
  controlDribbleForward: 0.25,// m in front of the body for the control dribble
  offArmShield: 0.05,   // m: the ball is shielded from a poke when the line from the defender to it passes this close to your body edge (-1 = off)
  // DRIBBLE MOVES: right stick flicks
  flickWindow: 0.1,     // s a right-stick shot waits before it starts (the meter counts from the tilt); with flick moves on, a tilt back within this is a move
  flickMoves: false,    // parked: right stick flicks as dribble moves (off: the right stick only shoots)
  shotNoWait: 1,        // P6 (F1): 1 = with flick moves off there is nothing to wait for, so a right-stick tilt with the ball in hand starts the shot at once (the body answers the stick the step it moves, as a pass or a jump does); 0 = it waits flickWindow first
  shotLoadTime: 0.083,  // R1 (with shotNoWait): s the legs load between a right-stick shot starting on the tilt and the hop. 0.083 = the capture's own dip to take-off (src/shotref.js marks: dip 3.0333, off 3.1167)
  autoHand: true,       // the ball goes to the hand on the side you move to, crossing over when you change sides
  handSwitchAngle: 35,  // ° the stick must point past your facing (square) or turn from your line (jogging) toward the other side
  handSwitchTime: 0.1,  // s it must stay there before the crossover starts: small wobbles never switch hands
  moveLow: 0.75,         // m hand height through a crossover, between the legs and in-and-out
  crossCost: 0.1,       // share of top speed lost during a crossover or in-and-out
  legsCost: 0.25,       // ... between the legs
  behindCost: 0.15,     // ... behind the back
  pivotCost: 0.2,       // ... the body-turn hand change (turning around with the defender close)
  autoMoves: true,      // the way you move picks the hand change (front cross, through the legs, behind the back, body turn); off: always a front crossover
  autoLegsAngle: 100,   // ° square: changing sides with the stick further than this from your facing goes through the legs
  autoPivotAngle: 150,  // ° square: changing sides with the stick this far round (turning your back) near the defender is a body turn
  autoTurnAround: 110,  // ° jogging or sprinting: a turn this sharp is a turn-around (through the legs, or a body turn near the defender)
  autoPivotRange: 1.6,  // m: turning around with the defender this close turns your back to them (body-turn hand change)
  rateHandle: 75,       // your ball handling, 0-99 (75 = competent: the speed losses and poke times exactly as set)
  handleCostPerPoint: 0.02,  // share of a move's speed loss taken off per point over 75 (added under it)
  handleExposePerPoint: 0.01,// share of the poke time a front crossover gives a defender, per point over 75 (taken away under it)
  hesiSpeed: 0.35,      // share of top speed kept during a hesitation
  hesiHold: 0.2,        // s the hand holds the ball on a hesitation before pushing it
  accel: 38,            // m/s² speeding up
  decel: 50,            // m/s² stopping / reversing
  airControl: 0.3,      // fraction of accel available in the air
  matePlanCap: 1,       // M72: 1 = a teammate on a catch run never moves faster than his own top speed; held up, he re-plans the catch from where he is; 0 = he follows the committed plan exactly (a held-up teammate jumped to it in one step)
  jumpBallKeep: 1,      // M67: 1 = a jump with the ball keeps its run (M63's air rule) until a shot is started in the air, whose drift cap applies from then; 0 = the jump shot's drift cap at take-off of any jump with the ball
  airKeep: 1,           // M63: 1 = in the air nothing brakes the body (a plain jump keeps the speed it left the floor with; the stick may bend or add at airControl); 0 = the air steers toward the stick's target at airControl, so letting go of the stick stops you mid-air
  roleSpeedKeep: 1,     // M107: 1 = a man who gets the ball, or loses it, moves on as he was moving (speed, facing, height, plant); 0 = with the speed and facing he had the last time he played that role
  turnRate: 16,         // how fast the body turns to face movement
  jumpSpeed: 4.6,       // m/s take-off
  fallMultiplier: 1.6,  // extra gravity on the player when falling (snappier jumps)
  coyoteTime: 0.1,      // s you can still jump after leaving the ground
  bumpBounce: 0.35,     // how much the ball bounces off the player body
  bumpPush: 1.0,        // how much of the player's velocity transfers to the ball
  bumpGrip: 0.3,        // how much a glancing bump spins the ball
  dribbleHeight: 0.95,  // hand height while dribbling (ball centre, m)
  dribbleSide: 0.42,    // hand distance to the side of the body
  dribbleForward: 0.35, // hand distance in front of the body
  dribbleRelease: 0.33, // share of your height: ball centre height where the hand lets go and the hand stops following the ball down (animation only)
  dribbleArmMax: 0.85,  // share of full arm length the dribble hand may reach out while following the ball down (the arm stays bent; animation only)
  dribbleHandSpeed: 11, // m/s for a 1.9 m player: the fastest the drawn dribble hand moves (a hand change sweeps across instead of jumping; 0 = off, animation only)
  dribbleReturn: 1.08,  // how high the push makes the ball come back (1 = exactly to the hand)
  dribbleSteer: 1.0,    // how precisely each push aims the bounce at where the hand will be
  dribbleReach: 1.0,
  airSteer: 8,          // mid-flight assist pulling the ball toward the moving hand (0 = pure physics)    // how far the ball can stray from the hand before it's lost
  handContact: 0.07,    // s the hand rides the ball before pushing it back down
  dribbleSpeedMult: 0.9,// top speed while dribbling or holding
  autoDribble: true,    // start dribbling automatically when you move while holding
  pickupRange: 0.5,     // m from the body that a loose ball is picked up automatically
  pickupHeight: 1.5,    // m: balls higher than this aren't auto-grabbed (lets lobs fly over you)
  pickupCooldown: 0.6,  // s after a shot, pass or poke before auto pickup works again
  shotRange: 6.0,       // m ahead the shot aims (stand-in for a hoop until there is one)
  shotAngleNear: 58,    // ° release angle for close shots (at 1.5 m)
  shotAngleFar: 49,     // ° release angle from 7 m and beyond (near the optimum for long shots)
  shotMinEntry: 42,     // ° steepest-needed drop into the rim: guarantees the ball clears the front rim
  shotMaxApex: 5.6,     // m: arc never peaks higher than this
  shotSpin: 19,         // rad/s backspin (about 3 turns a second)
  followThrough: 0.35,  // s your hand stays up after a shot (the follow-through), then goes back to its normal spot
  followReach: 0.3,     // m the hand pushes out along the ball's launch line as it lets go (for a 1.9 m player)
  followPush: 0.1,      // s that push takes
  followSnap: 0.1,      // m the hand drops at the end of the push: the wrist snapping over
  shotLandRecover: 0.3, // s a full-height jump shot's landing takes before you move freely (scaled by how high you went)
  shotLandDrift: 0.08,  // extra s of landing recovery per m/s of drift at landing (a fade or a moving shot lands off balance)
  shotLandSpeed: 0.25,  // share of top speed at the moment of landing, easing back to full over the recovery
  shootHand: 1,         // the shooting hand (+1 right, -1 left): every jump shot is shot from it, whichever hand was dribbling
  shotGatherTime: 0.18, // s the hands take to bring the ball from the hold up to the shooting pocket (a jump shot's gather)
  armRaiseTime: 0.18,   // s a raised arm (a block or a contest) takes to come up to full reach: drawn only, contact is unchanged
  shotJumpScale: 1,     // jump shot hop as a share of the regular jump (1 = same height as Cross, 0 = set shot)
  shotReleaseAt: 0.85,  // release point as a share of the way up to the top of the hop
  shotCarry: 1,         // extra share of running speed kept on a gathered jumper, on top of the drift caps (1 = caps alone decide)
  shotInherit: 0,       // share of the player's velocity the shot keeps
  passSpeed: 13,        // m/s chest pass release speed
  passRange: 7,         // m ahead the pass aims at (stand-in for a teammate until targets exist)
  passFromShot: 1,      // M130 (every mode, bots and people): 1 = between the gather and the release, on the floor or in the air, Square (or a bot's second look) throws the ball to the team-mate instead; 0 = a shot or finish once begun goes on
  passArms: 0.62,       // M130: share of passSpeed a pass out of a shot has, the arms alone throwing. Measured on throwers strapped to a seat, arm and hand only: 62% of their whole throw (Bird and Steinhauser, after Toyoshima 1974); an overarm throw, not a chest pass
  passArc: 0.05,        // m extra height in the aim point (0 = flattest line that reaches it)
  passSpin: 14,         // rad/s backspin on a chest pass
  passInherit: 0,       // share of the player's velocity the ball keeps
  passWindup: 0.07,     // s to bring the ball to the chest before release
  bounceSpeed: 9,       // m/s starting guess; the real speed is solved so the pass arrives at bounceArrive
  bounceAt: 0.62,       // where the bounce lands, as a share of pass range (coaches teach about 2/3)
  bounceArrive: 0.75,   // m: ball height when it reaches the receiver (waist)
  bounceSpin: -20,      // rad/s: + backspin (checks up, slows), - topspin (skips through)
  bounceGrip: 0.5,      // floor grip on the pass's bounce, as a share of normal (1 = full real friction)
  lobSpeed: 4.0,        // m/s forward on a lob
  lobLift: 6.5,         // m/s upward on a lob
  lobBackspin: 18,      // rad/s backspin on a lob
  shotMode: 'stick',    // stick: right stick jumps and shoots | split: Cross jumps, right stick shoots (ground = set shot, air = jump shot)
  meterFill: 0.6,       // s for the shot meter to fill while the right stick is held
  meterGreenAt: 0.8,    // centre of the green zone, as a share of the meter (0.8 of 0.6 s is about the top of the jump)
  meterGreenSize: 0.12, // width of the green zone, as a share of the meter
  meterFalloff: 0.3,    // how far outside the green (share of the meter) before a release is as bad as it gets
  meterMiss: 0.35,
  vertPenalty: 0,
  inputBuffer: 0.25,    // s before a catch that a shot/pass press still counts (held right stick = catch and shoot)
  driftAway: 1.2,       // m/s max drift falling away from the basket on any shot
  driftSide: 1.8,       // m/s max sideways drift on any shot
  driftToward: 2.5,     // m/s max drift toward the basket on any shot
  gatherWindow: 0.12,   // s after take-off a shot can start and still count as a gathered jumper (split mode)
  driftPenalty: 0.06,   // quality lost per m/s of drift on a moving shot (started after the gather window)       // extra aim error for releasing while moving fast up or down (0 = off)      // m of extra short/long error at the worst release (early = short, late = long)
  shotQuality: 0.7,     // 1 = every shot goes exactly where aimed; lower spreads the aim for real misses (shot stats off, test shots)
  // SHOT STATS (src/shotmodel.js, docs/shooting-stats.md): roll the make chance first, then aim to deliver it
  shotStats: true,      // off = the older system: meter quality spreads the aim and a contest takes quality off
  // P5 SHOTS BY PHYSICS (src/shotphys.js): no make roll for a jump shot, set shot, free throw or layup. The release's own errors fly, the rim decides.
  shotPhys: 1,          // P5: 1 = no roll: the meter's timing error is a real error in the release speed, a hand in the way lifts and pushes the ball, a moving body's speed stays in it, and the rim decides; 0 = the make chance is rolled and the aim picked to match (shotStats), as before
  shotPhysTimeSpeed: 0.5, // share of release speed per second the release is off the green's centre (late = harder, long; early = softer, short), for a competent (75) rating. Set from a count, the one size that may be (CJ 22 Dec 00:27: real make rates come out): of 0.28, 0.4 and 0.5 the one whose jump shots lie nearest the NBA's by range (reports/before3.md). At 0.28 (rounds 1 and 2) the edge of a competent green (36 ms) is one standard deviation of a real shooter's own release speed (1.0% on threes: Slegers, Lee & Wong 2021, J Sports Sci Med 20:508); at 0.5 it is 1.8 of them
  shotPhysContestArc: 2,   // degrees steeper a full contest makes the release, still aimed at the rim (the shooter goes over the hand; a steeper arc is not shorter). Direction measured (Rojas et al. 2000: a defender makes the release steeper), size a choice
  shotPhysContestSpread: 0.25, // how much further a mistimed release goes wrong at a full contest: x(1 + this). Sourced: tight threes (defender under 4 ft) have 56% more variance in depth than open ones (over 6 ft), Daly-Grafstein & Bornn 2019, 50,916 tracked NBA threes; 56% more variance is about 25% more spread (sqrt 1.56 = 1.25: CI7 fix 4)
  shotPhysContestSide: 1,  // degrees a full contest pushes the ball away from the contesting man's side; a choice (tight threes spread 38% more side to side, Daly-Grafstein & Bornn 2019)
  shotPhysDriftCarry: 0.3,  // share of a moving shot's drift (split mode, after the gather window) that stays in the ball; a choice
  shotAllow: 1,         // Round 3, 6a (switch, with shotPhys): 1 = a shooter allows for his own movement: none of his drift stays in the ball, and it widens his timing error instead (shotMoveSpread); 0 = shotPhysDriftCarry of it stays in the ball of a shot started in the air
  shotMoveSpread: 0.08, // 6a: how much wider a timing error goes per m/s of drift. NBA pull-up threes go in 32.9% against 37.1% off the catch (research/G1-real-game.md on main): if a miss is a normal spread, that is a spread 14% wider. That it is reached at the sideways drift cap (1.8 m/s) is a choice: nobody measured the drift
  shotPhysLayupCarry: 0.06, // share of a layup's whole run (and of a fall at the catch) that stays in the ball, at a competent close rating; the rating's precision divides it. A choice
  shotPhysLayupRush: 0.079, // s sooner a layup is let go under a full contest: an early release, soft and short. Contested shots are let go 79 ms faster (van Maarseveen & Oudejans 2018, Frontiers in Psychology 9:706, jump shots by talented youth): carried to the layup, a choice
  shotPhysFormSpeed: 9.0,  // m/s: the fastest release a jump shot keeps its form (and its precision) to. Measured three: 8.71 m/s, players' SD 0.14 (Slegers, Lee & Wong 2021); this is that plus two SDs. A shot from 7.5 m needs about 9.1, 8.5 m 9.7, 10 m 10.6, 19 m 16.1 (the game's solver)
  shotPhysFormFall: 10,     // past that speed a mistimed release goes x(1 + this x the share over) wrong: 10% over doubles it. A choice: the direction is measured (Okazaki & Rodacki 2012: 20% more speed, 24% more spread, accuracy 62% -> 37%), the size past the three is not
  shotPhysBotGuess: 0,     // P5: 1 = a bot judges its shot by what the ball will do (physShotGuess: its felt timing spread, the hand, the form limit, the rim window); 0 = by the old make chance. Off: with it on bots all but stop passing (2v2 0.06 a possession, 5v5 about 135 points per 100 trips), even with the guess matched to the real make rate (reports/P5.md, second check)
  shotPhysFeelPrior: 5,    // P5: how many shots' worth of weight a bot's aimed-for timing spread has against the releases it has felt (shotFeltSd). A choice
  shotPhysBotHope: 0.1,    // P5: a shooter believes his timing spread this share smaller than it is (players lean to "it's going in", D1). The direction is the brief's; the size is a choice
  shotPhysBotTolLong: 0.15, // m: the same on the long side: a corner three at rating 75 goes in to +40 ms late (1.1% fast, 0.15 m long), measured from the game's own rim (tools/shot-phys.js section 1)
  shotPhysBotTol: 0.22,    // m: how far long or short of the aim a ball can land and still go in, as a bot judges its shot with shotPhys on. Measured from the game's own rim: the short edge of the make window, 4.5 to 8.5 m, rating 75 (tools/shot-phys.js section 1)
  rateClose: 75,        // your shooting ratings, 0-99, per range (75 = competent)
  rateMid: 75,
  rateThree: 75,
  rateDunk: 75,         // your dunk rating, 0-99 (75 = competent: a clean, open dunk goes in 97%)
  rateFree: 75,         // your free-throw rating, 0-99: free throws use it in place of the mid-range rating
  rateBlock: 50,        // your block rating when you defend, 0-99 (as the defender's: hand size and contest strength)
  rateRebound: 75,      // your rebounding rating, 0-99 (75 competent): how much a jump for a loose ball or rebound leans toward it (src/reach.js)
  ratePerim: 50,        // your perimeter defence rating when you defend, 0-99 (as the defender's defPerim)
  // BUILD BUDGET (src/ratings.js): a build's overall is what its ratings cost; the game menu keeps it under the cap
  buildCap: 99,         // the most overall a build may cost in the game menu (0 = no cap)
  // BODY RANGE AND RATING CEILINGS (M3, CJ 16 Dec: thin real-world values are approximations shaped for game feel)
  heightMin: 1.50,      // m the shortest player a build can be (gallery, game menu and tuning panel all read this)
  heightMax: 2.40,      // m the tallest
  // how strongly height limits each capped rating (src/ratings.js ratingCeiling): 1 = the real data; the gap between 99 and the
  // ceiling at a height is multiplied by this, so 0 = no height limit (99 at every height) and 2 = twice as far below 99.
  // The best-suited body still reaches 99 at any value.
  ceilScaleSpeed: 1, ceilScaleQuick: 1, ceilScaleVertical: 1, ceilScaleStrength: 1,
  costFreeBelow: 25,    // rating points under this cost nothing
  costCurve: 1.5,       // how steeply each point costs more than the last (1 = every point the same)
  costBodyTrade: 0.5,   // athleticism costs this much more per 30 cm over 1.90 m (and less under it)
  // what each rating costs at 99, before the height tax: set so the cost of one more point at Balanced matches the points per
  // possession it is worth (tools/rating-value.js), with Balanced at 75 overall
  costThree: 30, costMid: 9.5, costFree: 6, costClose: 11, costDunk: 12.5, costHandle: 6.5, costBlock: 14, costPerim: 12.5, costRebound: 0,   // rebounding: not priced yet (measure it with tools/rating-value.js)
  costHeight: 16.5, costWingspan: 11.5, costWeight: 5.5, costSpeed: 8, costQuick: 12.5, costVertical: 12.5, costStrength: 5,
  // FINISHES (src/finishing.js): near the rim, R2 + the shot stick dunks, the shot stick while driving lays it up
  finishOn: true,       // off = the shot stick is always a jump shot
  dunkRange: 3.0,       // m from the rim: an alley-oop caught in the air inside this can be dunked (ground dunks use the take-off window, finishing.js)
  layupRange: 2.8,      // m from the rim: the shot stick inside this, without R2, is a layup if you are driving
  layupMinClosing: 1.0, // m/s toward the rim that counts as driving (slower = a jump shot as before)
  dunkJumpScale: 0.65,  // dunk jump height as a share of your regular jump (the regular jump is arcade high)
  layupJumpScale: 0.55, // layup jump height as a share of your regular jump
  dunkJumpMax: 1,       // M66: 1 = a bot's dunk goes up as high as it can, as long as the dunk still works from there (finishing.js dunkJumpHigh); 0 = only as high as the dunk needs, as a person's does
  dunkJumpShare: 1,     // M66: how much of the way from the jump a dunk needs (0) to the bot's full one (1) it asks for
  dunkJumpLeeway: 0.1,  // M66: how far under that (share of the full jump's rise) it may go to make the dunk work; past it, the jump the dunk needs
  dunkRunLift: 0.2,     // m extra jump from a full-speed run at the rim (half of it on layups); only speed toward the rim counts
  finishDriftMax: 5.5,  // m/s most a finish carries toward the rim in the air (shots stay under the drift caps)
  finishStandCarry: 2.0,// m/s a finish can carry from a standstill or a slow approach (one step)
  finGather: 1,         // 1 = a finish starts with a gather (two steps: ball in both hands, the centre of mass sinks, the plant brakes), 0 = the old straight run-and-jump
  finGatherRun: 0.42,   // s the gather lasts from a full sprint (authored from the two-step approach, data/reference/dunk-approach.json)
  finGatherStand: 0.22, // s the gather lasts from a standstill (a gather step and a plant)
  finGatherBrake: 0.3,  // share of the run's speed the plant step takes off before the take-off (a 5.5 m/s sprint arrives at about the 3.8 m/s of a real running jump)
  finStride: 1,         // M147: 1 = the gather is two running strides, as long as his legs and his run make them, and he leaves the floor where the second brings him; 0 = finGatherRun s whatever the body
  finStrideLen: 1,      // M147: the strides against the measured ones (1 = 1.66 m at 6.7 m/s for a 1.80 m man)
  finStrideFit: 0.15,   // M147: share the strides stretch at most to reach the take-off window
  finRunIn: 0.3,        // s most a finish runs on at the run's speed before its gather (a dunk runs in to the far edge of its take-off window); also how early R2 + the shot stick reads as a dunk
  finGatherDrop: 0.05,  // how far the hips sink in the gather from a run, as a share of height (a standing start sinks half as much again); 0.05 of 1.9 m is the 9 cm the pelvis lowers in a running plant (Kipp 2021)
  dunkStandoff: 0.45,   // m from the rim centre your body stops at the top of a dunk: chest to the front of the rim, so the hand gets over it (finishHandOverRim)
  layupStandoff: 0.9,   // m from the rim centre your body stops at the top of a layup
  layupReachFwd: 0.3,   // m in front of your body the layup leaves your hand
  dunkClear: 0.18,      // m above the rim your fingertips must reach for a clean dunk. A ball under the palm needs 0.21 to sit over the front of the rim; the slam (dunkSlamSpeed) forces it over from a little lower (CJ, 14 Dec: about 18)
  dunkLayupBand: 0,     // m: a dunk short by less than this becomes a layup (0 = never: a short dunk stays a dunk)
  dunkOpen: 0.97,       // make chance of a clean, open dunk by a competent dunker
  dunkShortLogit: -18,  // log-odds lost per metre short of a clean dunk (5 cm: 93%, 15 cm: 68%, 30 cm: 13%)
  dunkContest: 0.8,     // share of the jump-shot contest effect a dunk feels
  dunkStuffAt: 0.45,    // a missed dunk with a contest this high or more is stuffed; lower ones rim out
  dunkSlamSpeed: 7,     // m/s the ball is thrown down through the rim
  dunkSlamTime: 0.07,   // s the shortest slam: the ball goes from the top of your reach down into the rim, arriving at dunkSlamSpeed
  dunkRimFlex: 1.5,     // how hard a made dunk shakes the rim
  dunkAfterCarry: 0.35, // share of your speed toward the rim kept after the dunk's hand reaches the rim (you come down in front of it)
  dunkHang: 0.3,        // s your hand stays on the rim after a dunk
  hoopBack: 1,          // M115: 1 = the hoop's base stands behind the wall and an arm over the floor carries the board; 0 = the old pole and padded base over the end line
  brickByShot: 1,       // M76: 1 = the rim clanks once a shot, by the shot: in full from brickLong m or further, brickMid of it from brickShort, none nearer, for a dunk or lay-up, or with no shot behind the ball; 0 = on every rim touch, by the ball's speed. Sound only
  brickMissOnly: 1,     // M112, with brickByShot: 1 = only a miss clanks, and only off the outside or the top of the rim (the ball's centre at or beyond the ring as it touches, or 5 cm or more above it, M121); 0 = a shot that drops in off the rim clanks too. Sound only
  dunkCueTouch: 1,      // M133: 1 = a dunk's slam (the rim's clang, the glass, the shake, the crowd) sounds when the ball or the gripping hand meets the ring, the glass alone only thuds, and a dunk that meets neither is silent; 0 = at the release, whatever was touched, and again when a man who dunked earlier gets the ball back. Sound and shake only
  brickLong: 6,         // m from the rim (every three is further: the corner is 6.6 m)
  brickShort: 3,        // m from the rim
  brickMid: 0.5,        // share of the full level for a mid-range shot (a feel value)
  basketAtCrossing: 1,  // M53: 1 = a ball that goes down through the ring (the swept path between steps crosses the ring's plane inside it) is a basket at that step, and it is dead in the net (nobody takes it) until it has left the net; 0 = the make is counted when the ball is 0.35 m below the rim, and a ball in the net can be taken
  boardSolid: 1,        // M131: 1 = the backboard stops the ball in the hand and the arm in a dunk or layup, and the take-off keeps the way he is going: turned and slowed by no more than one plant foot can, no dunk if the hand cannot be up in time; 0 = the hand passes through the board and the take-off goes straight at the rim from any run
  dunkBlock: 1,         // M128: 1 = a defender's hand that meets the ball in the dunker's hand stops the dunk if it has more behind it (speed and strength), from the gather to the rim; 0 = nothing stops a dunk once he gathers
  dunkWall: 1,          // M139: 1 = a defender whose place at the ball of a dunk is in front of him and within both arms goes up with both hands, and each on the ball adds what is behind it; 0 = always one hand
  dunkHandSpeed: 6.5,   // m/s a defender's hand moves to the ball of a dunk: the poke's own (0.65 m in stealHandTime); an estimate, not measured
  dunkHandPush: 0.025,  // s of a body's most push (pushBase, pushStrength) that its strength puts behind a hand on the ball; an estimate: 0 = only the hands' weight and speed count
  dunkPhysics: 1,       // M50: 1 = no make roll for a dunk: the ball stays on the hand on the arm's own length, leaves where the hand is with its velocity, and the rim decides; 0 = today's roll at the top
  airDunk: 1,           // 1: in the air with the ball and R2 held, the shot stick dunks when the flight it is in brings the palm over the rim before landing (M45); 0 = a jump shot, as before
  airDunkHandSpeed: 4,  // m/s the hand carries the ball on average from the hold up over the rim in an air dunk: it needs that long (M45). The carry's fastest moment is about 3x this
  layupOpen: 0.92,      // make chance of an open layup by a competent finisher (your close rating)
  layupContest: 1.0,    // share of the jump-shot contest effect a layup feels
  layupSpeedFree: 5,    // m/s: layups at or under this take-off speed carry no speed penalty
  layupSpeedLogit: -0.3,// log-odds lost per m/s over that
  // ALLEY-OOPS (src/oop.js): off the ball, R1 calls for the lob; R2 at the catch dunks it, the shot stick lays it in
  oopOn: true,          // off = R1 off the ball does nothing and a catch in the air is only a catch
  oopCallRange: 8,      // m from the rim you can call for a lob
  oopLobUnder: 0.1,     // m under the top of your reach the lob is aimed (a good passer puts it in your hand)
  oopLobLow: -0.1,      // m from the rim height: the lowest a lob is thrown, whatever your reach
  oopLobHigh: 0.6,      // m above the rim: the highest a lob is thrown
  oopCatchFwd: 0.25,    // m in front of the body spot (toward the rim) the lob is aimed: where the hands catch it
  oopMinFlight: 0.9,    // s the shortest lob (a lob, not a line drive)
  oopMaxFlight: 2.2,    // s the longest lob
  oopJumpRange: 3.5,    // m from the body spot a jump with a lob in the air is the oop take-off (further: an ordinary jump)
  oopMinCarry: 0.12,    // s the hands take to bring a lob caught at or past the top of the jump to the rim
  oopFallLogit: -0.25,  // alley-oop lay-in: log-odds lost per m/s you were falling at the catch (a late jump)
  layupSpin: 8,         // rad/s backspin off the fingers on a layup
  greenOpen: 0.95,      // make chance of a wide-open green from a range you are competent in
  competentRating: 75,  // rating at which a range counts as competent
  greenRatingDrop: 0.05,// log-odds lost per rating point below competent
  closeRange: 3.0,      // m: under this the close rating applies
  rangeEnd: 7.5,        // m: threes past this are deep and fall off
  deepScale: 3,         // how fast deep shots fall off, times the real-life curve
  twoDistScale: 2,      // how much easier twos are than threes, by distance, times the real-life gap (2 lands the sim on real league averages), 0 = none
  contestLogitMax: -4.1,// log-odds a full contest (1.0) takes off a finish by a 99 finisher (jump shots: the two below)
  contestGreenLogit: -5.0, // log-odds a full contest takes off a 99 shooter's green jump shot (a strong 0.65 contest: 95% -> 41%, a 75 shooter 35%)
  contestOffGreen: 0.6, // share of contestLogitMax a contest takes off a jump shot released outside the green
  contestRatingGrow: 0.004, // a contest hits this much harder per rating point under 99
  meterEdgeLogit: -2.2, // log-odds lost just outside the green (95% -> 68%)
  meterWorstLogit: -5.5,// log-odds lost at the worst release (95% -> 7%)
  driftLogitPerMs: -0.4,// log-odds lost per m/s of drift on a moving shot
  greenSizePerPoint: 0.015, // green width change per rating point from competent (99 -> 1.36x, 45 -> 0.55x)
  callHigh: 0.6,        // shot call-out: a chance at or above this shows green
  callLow: 0.35,        // shot call-out: a chance under this shows red (amber between)
  greenSizeContest: 0.5,// share of the green a full contest takes away
  shotAimDepth: 0.03,   // m past the rim centre the shot aims (a hair long is the classic ideal)
  rimBounce: 0.76,      // rim bounciness, multiplied with the ball's (0.80 x 0.76 = 0.61: the ring keeps 58% of the energy, FIBA 50-65%)
  rimGrip: 1.0,         // rim friction, steel on the ball's rubber (about 1, Alaways & Krumenacker); never below the ball's own grip
  boardBounce: 0.92,    // backboard bounciness, multiplied with the ball's (FIBA: at least 50% rebound; this gives 53%)
  boardGrip: 0.35,      // backboard friction
  netDrag: 5,           // how strongly the net slows a ball dropping through
  rimFlex: 1,           // how much the rim visibly dips when hit
  mateIntent: 'auto',  // teammate catch intent: auto | continue | ease | set
  meetPass: 1,         // M146: 1 = a bot a pass is coming to runs on, steps to meet it or sets his feet for a shot, whichever is worth most; 0 = he goes on as he was (who stood, stands)
  meetReact: 0.2,      // s: ... from this long after the passer begins his wind-up (his reaction time)
  mateSpeed: 2.2,       // m/s teammate walking speed
  mateCatch: 0.65,      // m: how close the ball must pass to the teammate to be caught
  mateReaction: 0.25,   // s between you calling and the teammate passing
  mateLead: 1.0,        // how much the teammate's pass leads you when you're moving (0 = to where you are now)
  mateFlat: 1.3,        // a long pass to you may be thrown harder than passSpeed, up to this times the least speed that reaches that far
  passAssist: 70,       // °: passes within this angle of the teammate go to the teammate
  // YOUR DEFENCE (src/pdefense.js): right stick off the ball. Up: arm up. Left / right: poke with that hand.
  stealRating: 70,      // your hands rating, 0-99
  mateSecurity: 60,     // the teammate's ball security, 0-99 (the handler you can poke today)
  stealReach: 0.9,      // m from your poking hand to the ball: further is a whiff
  stealCentre: 0.12,    // m: a ball this close to your middle counts as on either side
  stealHandTime: 0.1,   // s from the stick to the hand landing: the poke is judged at that moment
  stealCatchWindow: 0.2,// s after a catch the ball is still loose in the hands
  stealPassWindow: 0.15,// s before a pass the ball is being brought up and out
  stealWindowPerPoint: 0.002,// s each window grows per point of your hands over their ball security (shrinks under)
  stealProtectCut: 0.5, // share of each window taken away while the handler protects (L2)
  stealCooldown: 0.6,   // s between pokes
  stealRecover: 0.3,    // s after a poke your arm is out and you are slowed
  stealRecoverSpeed: 0.5,// share of top speed while recovering from a poke
  // REACHING FOR THE BALL (src/reach.js): one state for rebounds, loose balls, catches, alley-oops, blocks and pokes
  reachOn: true,        // hands go to a ball in reach and secure it, instead of it bouncing off the body or head
  reachLead: 0.3,       // s ahead a ball coming into reach is seen: the hands start for it this early
  reachHandTime: 0.1,   // s for the hands to get up to the ball; a ball that arrives sooner hits the body
  reachSecureSpeed: 14, // m/s: a ball faster than this against the hands is too hot to hold
  reachLow: 1.5,        // m: the hands go up for balls above this (for a 1.9 m player; scales with height). Lower balls: the waist-high pickup
  reachBehind: 0.2,
  reboundAssist: 1,     // share of the rebound jump correction a 99 rebounder gets (0 = off): the take-off leans toward where the hands meet the ball
  reboundAssistMax: 2.0,// m/s: the most a take-off can be pushed toward the ball
  reboundRange: 2.5,    // m: a ball meeting the jump further than this from the take-off gets no assist
  reboundPlant: 1,      // Round 3, 6c (switch): 1 = a jump for a loose ball plants first, as any two-foot jump does: he leaves the floor with the least of his run that still gets his hands to the ball, no less than reboundPlantKeep of it. Realistic movement only. 0 = he keeps all of his run
  reboundPlantKeep: 0.54, // 6c: share of the run the plant of a jump leaves. Two-foot jumps off three steps: 2.91 to 1.73 m/s (hop) and 3.11 to 1.53 (step-close), 0.59 and 0.49 (Gutierrez-Davila, Campos & Navarro); used above 3 m/s too, which nobody measured
  reboundRespect: 90,   // °: a stick pushed further than this from the ball's direction turns the assist off (your input decides)     // m behind the body (below the head) the hands can still reach
  rulesMode: 'off',     // off: free play (no rules) | half: half court, check ball at the top | full: full court, inbounds
  gameMinutes: 10,      // game clock (one period), minutes
  oppBot: true,         // rules on, 1v1: the opponent plays its own possessions as a bot (src/bot.js), and you defend them
  oppProfile: 'hand',   // the opponent bot's decisions: 'hand' (hand-tuned defaults) or a BOT_PROFILES key (src/botprofiles.js, learned by tools/tune-bots.js)
  oppBuild: 'balanced', // the opponent's player build when it attacks (a PLAYER_PRESETS key), at the defender's height and wingspan; 'mirror': both teams identical
  shotClock: 24,        // s to get a shot off that hits the rim (0 = no shot clock)
  shotClockOreb: 14,    // s the shot clock resets to after an offensive rebound off the rim (if it shows less)
  deadBall: 1.0,        // s the ball is dead after a make, a turnover or a violation before play restarts
  makePause: 2.0,       // s the ball is dead after a made basket or last free throw (at least deadBall): the moment lands before the next possession; clocks stay stopped
  catchDribbleStick: 0.5, // a caught ball: a stick push this far (0 to 1) starts the dribble; lighter only pivots (src/handling.js)
  catchPivot: true,     // rules on: a caught ball has a pivot foot too; the stick only steps, Circle starts the dribble (src/handling.js)
  catchArms: 1,         // M160 (every mode, bots and people; drawn only): 1 = when the ball changes hands every man's hands start from where they are and go to the ball at a hand's speed (src/skeleton.js skelCarry). 0 = they jump there in one picture, some from where they were the last time he had it
  deadDribble: true,    // rules on: a picked-up dribble is dead (no dribbling again: pass, shoot or pivot; src/handling.js)
  pivotRadius: 0.45,    // m: with a dead ball the body stays within this of its planted pivot foot, a full stride of the free foot (scaled by height; more would lift the pivot foot, a travel)
  pivotCross: 0.2,      // m: how far the body can lean across its own pivot foot (a crossover step) before the hips have to turn; at pivotRadius or more the side never limits the step
  pivotStepSpeed: 2.2,  // m/s: how fast a step of the free foot moves the body round the pivot foot
  pivotFootPick: 'auto',// the pivot foot when both feet are down together (standing, or a jump stop): 'auto' (the foot you don't step with), 'left' or 'right'. A stride stop is always the first foot down
  pickupCrowd: 0.3,     // m past the defender's body (its low hands): a dribble that bounces this close to it is picked up (forced pick-up; -0.01 = off)
  dribbleTouch: 1,      // M153 (every mode, bots and people): 1 = a man near the bounce ends no dribble; a dribbled ball that meets a defender's body bounces off it, and he dribbles on if a hand of his can get there, else it is loose. 0 = the forced pick-up (pickupCrowd), and the ball goes through bodies
  looseHands: 1,        // M158 (every mode, bots and people): 1 = a dribble that came loose off a body or a poke is had by whoever's hand gets to it first, the dribbler's too (src/dribble.js). 0 = the dribbler may not touch it for pickupCooldown x 1.5, and it is anybody's who is near enough
  closeGuard: 5,        // s holding the ball closely guarded before it is a violation (0 = off)
  closeGuardDist: 1.8,  // m: the defender this close (centre to centre) is guarding closely
  liveRestarts: 1,      // M71: 1 = full court, a restart other than a make is unbroken: nobody placed, the ball dead at the throw-in spot outside the line, the nearest player goes and passes it in (5 s), clocks start on the touch inside; 0 = the pause and the placed inbound as before
  liveAfterMake: 1,     // M51: 1 = full court, play never stops after a made basket: the ball is free under the net for the team scored on, its nearest player goes for it; 0 = the make pause and the placed inbound
  clockOnMakes: 1,      // 1: the game clock keeps running after a made field goal (the pause and the inbound), except in the last 2:00 of the game, as in the NBA (Rule 5 V(b), M41); 0: it stops on every dead ball as before. The shot clock and free throws as before
  keepAfterMake: 1,     // 1: full court, after a made basket or last made free throw nobody is moved but the inbounder, the scored-on team's player nearest the spot (M37); 0: as before, the team's first player inbounds and the others are put on their spots
  holdCount: 'held',   // the 5-second count: 'close' = only while the defender is within closeGuardDist (FIBA, as before); 'held' = while the ball is held at all, any distance (M36, CJ's stopgap)
  defSecureReach: 0.75, // m from the defender's centre it can grab a loose ball (rules on: rebounds and steals)
  defPassGrace: 0.25,   // s after a pass leaves the passer's hands before the defender can take it (no snatching it at the release)
  botTiming: 0.03,      // s: the bots' shot timing spread around the green's centre (smaller = better shooters)
  botSteal: 1,          // 1: a bot defender steps in for a swipe at a dribble that is out on its side (0 = it only guards, as before)
  botStealRange: 1.3,   // m: a dribble this close to the bot defender, and not shielded by the handler's body, is worth a reach
  botStealStrike: 0.12, // s from the ball being in a reaching bot defender's reach to its swipe landing (the automatic poke takes defPokeTime)
  botStealTime: 0.5,    // s a bot defender goes for the ball when it reaches
  botStealCooldown: 3,  // s between a bot defender's reaches
  botStealRecover: 0.4, // s a reach that got nothing leaves the bot defender slowed
  botStealRecoverSpeed: 0.5, // share of top speed while it recovers
  botStealMaxSpeed: 3.5,// m/s: a handler faster than this is driving past: no reach
  touchControls: 'auto', // 'auto': on-screen touch controls on a touch screen (joystick, Shoot, Jump, Pass, Menu; M28); 'off': none
  touchSprintAt: 0.95,  // the touch joystick holds sprint (R2) at this share of its reach or more; 1 = never
  ownCapsule: 1,       // 1: every player keeps a collision body of their own size on defence and off the ball (M13); 0 = the 1.90 m reference body there, as before
  botDunkAsk: 0,        // 1: a bot goes for a dunk only if its body could dunk from there (the human R2 test, M7); 0 = from its dunk rating and distance, as before
  botFinishAsk: 1,      // 1: a bot taps for a layup or dunk only when the game's own finish check (finishFor) would give one for a press now, and asks again until the press (M44); 0 = from its own range test, as before
  botDecide: 0.2,       // s: a bot's decision time: how long it keeps doing what it was doing once something else is better (±30%, a person's 150-300 ms)
  botCatchSee: 1,       // M129: 1 = a bot who gets the ball does nothing new with it until his reaction plus his decision time has gone by since the ball set off to him (the last hand, body, rim or glass); till then he runs on, brakes before a line, or holds it; 0 = he acts the moment he touches it
  botFlightThink: 1,    // M145: 1 = he decides while the ball is on its way: the clock starts with the passer's wind-up (a loose ball: when it last changed its way), there is no wait for his hands, and the catch is the start of what he does; 0 = M129 as it was, never sooner than botCatchHands after the catch
  placeSee: 1,          // round 3, job 5: 1 = a check ball (any restart that puts the men in new places) is news to a bot: he sees the floor as it is set up, a reaction late, and decides on that; 0 = he acts at once on where everybody stood before the whistle
  dribbleRoom: 1,       // M102: 1 = a bot with a live ball asks whether the first bounce would land at the feet of the man guarding him (the game's own forced pick-up, pickupCrowd) before he starts a dribble: he starts with his body between or away from him, or passes, shoots or holds it; 0 = he starts at once
  dribbleAway: 1,       // M159: 1 = a bot who dribbles looks at each push whether the next bounce would meet a man, any man near, and weighs his ways (another way, the hand that goes with it, his body between, slower, a pass) by what each leaves him; 0 = he bounces it where his run takes it
  botPassHands: 0.25,   // s: with botFlightThink a bot's pass leaves his hands no sooner than this after he got the ball, the wind-up in it: he turns to the throw meanwhile (an estimate)
  botCatchHands: 0.2,   // s: only with botFlightThink 0: never sooner than this after it is in his hands (an estimate: no study of a pass from a catch was found, brief H1)
  // BASKETBALL IQ (src/botiq.js): how well bots judge, separate from their ratings. 100 judges everything exactly.
  oppIQ: 100,           // the opponent bot's IQ, 0-100: the game's difficulty (Rookie 25, Pro 50, All-Star 70, Superstar 85, Hall of Fame 100)
  iqTiming: 1.8,        // a composure-0 bot's shot timing spread is (1 + this) times its rating's (Rookie, IQ 25: 2.35x, about 70 ms against 30)
  iqEgo: 20,            // rating points a shot-IQ-0 bot overrates its own shooting by (scales down with shot IQ)
  iqSelfSpread: 10,     // rating points of random error in a shot-IQ-0 bot's belief about each of its ratings (drawn once per bot)
  iqForce: 1,           // how much a shot-IQ-100 bot drops the bonus for the shot it planned as the contest rises (0: forces it like a shot-IQ-0 bot)
  iqBlock: 1,           // how much a block-read-100 bot reads of the defender's block (0: never looks, the old bot): it asks the block model whether the ball would meet the hand and shoots less into a sure block
  iqNoise: 0.35,        // spread of the random error a poise-0 bot adds to each option's score (expected points)
  iqReadLag: 0.3,       // s a reads-0 bot sees the defender later than its reaction time
  iqDecideLag: 0.25,    // s of extra decision time for a reads-0 bot
  iqDefLag: 0.2,        // s a defensive-IQ-0 bot sees the handler later than its reaction time
  iqCrashRead: 1,       // how much a reads-100 bot reads a shot in the air: crashes short shots and gets back after long ones, and crashes to the likely rebound spot (0: every bot crashes at its usual rate, at the rim)
  crashRead: 1,         // P6 (CD1): 1 = after his shot a bot crashes the glass if he would get to the likely rebound spot before any opponent, each starting when he could read the flight (reaction, decision, IQ flight read) and running with a real body's first push and top speed by his ratings: no draw, no margin; 0 = a random draw at his crash rate
  crashPush: 7.0,       // m/s² a quickness-75 body's first push from standing, for the crash-or-get-back race (CI7 "The first push": about 7, from force-velocity studies)
  crashPushPer: 0.0286, // m/s² per quickness point either side of 75 (CI7: 6.3 at 50, 7.7 at 99)
  crashTop: 8.5,        // m/s a speed-75 body's top speed in the crash race (CI7, CJ 21 Dec 13:32: 8.0 / 8.5 / 9.0 at 50 / 75 / 99)
  crashTopPer: 0.0204,  // m/s per speed point either side of 75
  crashFaceTol: 10,     // ° off the line that counts as facing the rebound spot in the crash race: with turnRate 16 it gives the game's own measured about-face, 0.18 s (B1, CB1)
  iqOffBall: 1,         // spread of the random error an off-ball-movement-0 bot adds to each spot's score (a good spot scores about 2 to 3): it picks worse spots and cuts at the wrong time
  iqHelp: 1,            // how late a help-positioning-0 off-ball defender helps in 2v2: its help radius shrinks by half this and the handler must be this x 0.7 m past their defender
  iqCloseout: 0.6,      // m closer to a shooter than its guard spot a closeout-discipline-0 defender lunges when the handler is not driving
  iqPace: 0.4,          // spread (expected points) of the tempo error a pace-0 bot draws each possession: it rushes some possessions and stalls others, whatever the defence does
  iqFoulRoom: 1,        // how much of botFoulRoom a foul-discipline-0 bot gives away (1: none left, it walks into the other body; 0: every bot keeps full room)
  passRead: 1,          // P2 (src/passread.js): 1: a bot defender sees a pass from the first frame of the passer's wind-up, his own reaction later (looseLag), and goes for the lane then if his body can get there first; a pass in the air is seen no sooner either. 0: as before (he goes only once it has left the hands, at once)
  passReadCone: 30,     // P2: degrees: from the wind-up a defender reads the pass as going to the team-mate nearest the passer's facing, and to nobody when none is within this much of it. A choice, no source: the game squares a passer to his man at once (src/passing.js requestPass), so the cone only has to hold that man
  passReadAir: 1,       // P2 (src/passread.js), with passRead on: 1: 2v2's helper also goes for a pass in the air he has seen (before, nothing sent him after a pass: he took only a ball that flew into his hands); 0: he reads the wind-up only
  interceptOn: 1,       // bots look ahead before chasing a loose ball: predict it and run only if they can get there before it is dead and before an opponent (src/intercept.js; 0: they chase every loose ball)
  interceptNoise: 0.4,  // how far a look-ahead-0 bot misjudges its own speed and the opponents' (a share of it, random each chase; 0 at look-ahead 100)
  interceptMargin: 0.35, // s: it still goes for a ball an opponent reaches this much sooner (a contest, not a lost cause)
  interceptHorizon: 4,  // s of the ball's future it predicts
  iqScout: 1.0,         // m of extra cushion a defensive-IQ-100 bot gives a poor three-point shooter (rating 35) out past 6 m
  defSecureDelay: 0.25, // s after the defender deflects the ball before it can grab it
  // BODY CONTACT (src/contact.js): bodies that touch push each other with forces from weight, strength and stance
  contactOn: true,      // bodies push each other (off: they only block each other, as before)
  contactAll: 1,        // M92: 1 = every body on the floor pushes and is pushed (the help defender and 5v5's other seats too), each with their own weight, strength and stance, and a bot standing still lets a team-mate after the ball through; 0 = only you, the defender and the off-ball teammate, the rest are walls
  giveWaySpeed: 1.5,    // M92: m/s a standing bot steps aside at for a team-mate after the ball (a walk)
  inboundGuard: 1,      // M96: 1 = while a throw-in is held, and until the pass has crossed the line, no opponent (bot or person) is over the line or within inboundSpace of the thrower; 0 = they may crowd him, as before
  inboundSpace: 1.0,    // M96: m an opponent keeps from the thrower, centre to centre (FIBA Art. 17: 1 m where the place outside has under 2 m free); 0 = the line only
  throwerIn: 1,         // M101 (2v2 and 5v5): 1 = a bot without the ball who is out of bounds in live play runs back in at once (the man who threw the ball in), and 2v2's man off the ball comes to where he can be passed to when no spot round the basket is in a pass's reach; 0 = as before
  inboundRead: 1,       // M89: 1 = a bot throwing the ball in asks whether the pass would arrive and throws when it would (he may use the 5 s, and moves along the line), and the team-mate moves to get open; 0 = he waits 0.8 to 2 s and passes without looking
  inboundSafe: 0.12,    // M89: s by which the nearest defender has to miss the pass for the thrower to take it, falling to 0 as his 5 s run out (for training: npm run tune)
  takerFailsafe: 1,     // M92: 1 = a throw-in's or after-make ball's named taker who has got no nearer for takerStuck s is replaced by the next nearest of his team (log FAILSAFE), and a foe who has not moved for 1 s no longer counts as there sooner; 0 = as before
  takerStuck: 2,        // M92: s with no progress before the next nearest takes over (CJ's fail-safe)
  mateWeight: 95,       // kg the teammate's body weight
  mateStrength: 60,     // the teammate's strength rating 0..99
  pushBase: 0.55,       // most push force at strength 0, in body weights (friction-limited legs)
  pushStrength: 0.65,   // extra push force at strength 99, in body weights
  pushTau: 0.02,        // s a body takes to bring a pushed pair to the speed it wants (lower: stiffer legs)
  brace: 3,             // a set body's feet absorb a hit like this many extra body weights (0: pure momentum)
  pushSprint: 0.4,      // share of push force while sprinting (upright, all momentum)
  pushJog: 0.75,        // share of push force while jogging or open
  pushAir: 0,           // share of push force in the air (nothing to push off)
  boxOut: true,         // rules on: on a shot, the defender finds the nearest opponent and seals them off the glass
  boxRange: 3,          // m: the defender boxes out an opponent this close when the shot goes up
  boxZone: 3.5,         // m from the rim: an opponent this close (or running at the rim) is boxed out; farther and still, left alone
  sealSpeed: 0.5,       // m/s the most a defender steps into an opponent to box them out or front a post-up (more is running into them)
  boxSit: 0.5,          // m/s a box-out sits back into the opponent (more strength holds it, less gives ground)
  postRange: 4.5,       // m from the rim: a handler backing in (L2) this close is posted up, and the defender plays them chest to back
  postHold: 0.3,        // m/s the post defender leans into a handler backing in (holds its ground)
  // FOULS (src/fouls.js, rules on only): judged from the bodies, no dice
  foulsOn: false,        // call fouls with the rules on
  foulTouch: 0.04,      // m: bodies closer than two body radii plus this are touching
  foulMinClose: 1.5,    // m/s closing speed at the touch that makes it a foul; slower is incidental contact
  foulBumpSpeed: 4.6,   // m/s: whoever moves into the other at no more than this (a jog) only bumps: bodies push back, no call (shooting fouls excepted)
  foulHandArm: 0.3,     // m: a contest hand this close to the release that misses the ball hit the shooter's arm: a shooting foul
  foulSetTime: 0.3,     // s the defender must hold a legal guarding position before contact for it to count (a charge)
  foulSetSpeed: 0.5,    // m/s the most a set defender may be moving toward the player (sideways and back are always fine)
  foulJumpSpeed: 1.2,   // m/s a defender in the air may carry toward the player and keep verticality (a little over the 1.0 m/s block lunge, defLunge)
  foulFaceAngle: 90,    // ° a set defender must face the player within this (90: chest or shoulder to them, not the back)
  defAvoidGap: 0.15,    // m the defender keeps clear of a body it runs round (fouls on): it never runs through you
  pushFoulSpeed: 1.0,   // m/s: a body in contact moved faster than this by the other's push, against its own wish, is being shoved
  pushFoulTime: 0.15,   // s the shove has to last to be a push foul (src/contact.js)
  botLineRoom: 0.45,    // m: a bot chasing a loose ball stops this far inside the lines (rules on; the half-court line too in half court)
  botFoulRoom: 0.75,    // m: with fouls on, bots never move into the other body once this close (centre to centre): the defender gives ground, the handler slides by
  restrictedArea: 1.22, // m from the rim: a defender inside this arc can't draw a charge
  reachInHand: 0.15,    // m: a poke landing with the ball this close to your dribble hand hits the hand: a reach-in (0 = no reach-ins)
  bonusFouls: 5,        // team fouls from which every defensive foul gives two free throws (0 = no bonus)
  foulOut: 6,           // personal fouls that foul a player out (a substitute comes on; 0 = never)
  mateOn: true,         // the teammate is on the floor (off: 1v1)
  teamSize: 1,          // 2: 2v2, the teammate a full player and a second red player (src/players.js); 5: 5v5 (only with fiveOn, src/five.js)
  fiveFree: 1,          // M90 (5v5 only): 1: which seat fills the off-ball and help roles is re-bound as play moves, so any of the ten can be passed to, handle and guard the ball; 0: only the first four play the ball. Read when a game starts (CTX.free)
  fiveOffFree: 1,       // M98 (5v5 only, inside fiveFree): 1: every attacker without the ball goes where he wants (src/offball.js: points anywhere on the floor, scored from facts); 0: three set spots and 2v2's list. The off* weights below are its score, in expected points
  laneAll: 1,           // M104 (5v5 only, inside fiveFree): 1: the man with the ball reads all five defenders: how near the rim he can get before one is there, what his shot there is worth, who contests and blocks it, whom he walks round; 0: only his guard and the helper, as in 2v2
  jumpAll: 1,           // M127 (2v2 and 5v5): 1: every bot jumps for a loose ball he can reach sooner that way, and any defender near it goes up at a shot or a finish (src/help.js); 0: only the man on the ball, his guard and the help man at the rim
  offEvery: 0.4,         // M98: Off the ball: thinks every (s)
  offPoints: 24,         // M98: Off the ball: places looked at
  offShot: 1,            // M98: Off the ball: his shot
  offShut: 0.35,         // M98: Off the ball: shot with no pass there
  offNeed: 1.5,          // M98: Off the ball: the handler needs him
  offNeedDead: 0.7,      // M98: Trouble: dead dribble
  offNeedPress: 0.3,     // M98: Trouble: pressed
  offNeedClock: 0.3,     // M98: Trouble: the 5 seconds
  offRoom: 0.4,          // M98: Off the ball: room
  offSpace: 1.5,         // M98: Off the ball: team-mates too near
  offSpaceDist: 4.5,     // M98: Off the ball: spacing (m)
  offWalk: 0.15,         // M98: Off the ball: the way there
  offKeep: 0.2,          // M98: Off the ball: keeps his mind
  offRest: 0.15,         // M98: Off the ball: rest
  offCall: 0.5,          // M98: Off the ball: call for it
  offCrash: 1,           // M98: Shot up: crash the glass
  offBack: 0.6,          // M98: Shot up: get back
  passShot: 1,       // M90 (fiveFree): in a pass choice, how much the receiver's shot being better than the handler's counts, in expected points (M95: 1, the unit the handler's own shot is scored in; it was 0.35, a guess)
  passRoom: 1,       // M149 (5v5 only, inside fiveFree): 1: in a pass choice, room counts only as far as an opponent could close it before the man has caught the ball and acted (passClear, src/bot.js); 0: 9 m of room beats 5 m though nobody is near either
  // M97 (5v5 only): what a defender off the ball weighs (src/offdef.js), all for training. Scores are about points: a man's open shot, what a beaten guard gives up.
  fiveDefFree: 1,       // 1: every 5v5 defender not on the ball chooses for himself (guard, help, switch, protect the rim, run back, box out); 0: as before. Inside fiveFree
  odGuard: 1, odHelp: 1.8, odSwitch: 1, odRim: 3, odBack: 1.6, odBox: 2.4,   // the weight of each option
  odPaint: 0.25,        // running back: how far toward the paint he bends from the rim side of his own man (0: straight to his man, 1: the paint)
  odHelpIn: 7,          // m from the rim inside which a handler past his guard is helped on
  odCrowd: 3,           // how much a team-mate already helping lowers helping (and protecting the rim): score / (1 + this x how many)
  odNearer: 0.6,        // the same for each team-mate who is nearer to the spot
  odSwitchCost: 3, odMismatch: 1,   // m two men must save before trading is worth it; how much size and speed given away counts against it
  odSag: 1.8, odTight: 0.5, odBall: 0.06,   // guarding: m off his man at most; how much closer to a good shooter; the pull toward the ball, a share of the way
  odBoxZone: 6, odRush: 5,          // m from the landing inside which a man is worth boxing out; m from his man at which a defender sprints back to him
  odKeep: 0.15, odThink: 0.2,       // how much better another option must be before he changes; s between two looks
  // M105 (inside fiveDefFree): where a defender off the ball goes: any point on the floor, scored in expected points (src/offdef.js)
  fiveDefOpen: 1,       // 1: any point on the floor; 0: M97's six options
  odPoints: 30,         // places looked at each time: a fifth each anywhere, near him, round his man, between ball and rim, round where he is going
  odTrust: 0.6,         // how much a team-mate in front of a man who is not his own counts
  odStop: 0.35, odLane: 0.35,   // the share of runs at the rim one body in front of it stops; of passes one body in the line stops. Measured on 5v5 games (seeds 41, 42, M105 Results)
  defShotSee: 1,        // round 3: 1 = a defender off the ball judges a jump shot by what the ball does (distance, hand, rating, and how far off the green that man's releases have been; needs shotPhys), so an open dunk is not the lesser danger; 0 = as if every jump shot were let go on the green (an open three 2.85 points)
  odWait: 0.7, odPick: 0.3,   // points: what the other side has if it just keeps the ball; how far below the best chance another still counts
  odLose: 0.13,         // the chance the next thing that happens is a lost ball (measured, the same games: turnovers against passes and shots)
  odSteal: 0.1,         // the share of shut passes thrown all the same
  odBall1: 1, odSecond: 1.1,  // points: a possession of our own; a second chance at our rim
  odWalk: 0.05,         // points a second of running there costs (twice with an empty bar)
  odTwice: 2.5,         // m: nearer a team-mate than this, a body stops less of what he stops already (nothing at his own place)
  odTrade: 0.2,         // points a trade of men must save
  odStay: 0.03, odSprint: 0.1,   // points: keeping to where he is going; what being there must save to be worth a sprint
  explore: 0,           // M100 (5v5 bots, inside fiveFree): the chance that a new decision is another option than the favourite, likelier the higher it scores (the overnight run uses 0.2); 0: always the favourite
  exploreHold: 2,       // M100: s a drawn choice with no end of its own lasts (a defender's, or holding a dead ball)
  fiveOn: 1,            // 1: 5v5 can be played (M33, first cut: Tools > Watch 5v5, sim --team-size 5); 0: no 5v5 anywhere, as before
  fiveZoom: 26,         // m of court shown top to bottom in the iso camera during a 5v5 game (the full court; isoZoom otherwise)
  defOn: true,          // one defender guards the ball handler
  defGuard: 1.3,        // m: how far in front of the ball handler (toward the basket they attack) the defender stands, centre to centre
  defSag: 0.8,          // m of extra cushion for each 4 m/s the handler drives at the basket (so a sprint drive doesn't go straight by)
  ownSpeed: 1,          // M43: 1 = every body at its own build's speed (upright: its sprint; in the stance: the slide and backpedal shares of it; with the ball: ownDribbleShare) and defender bots may run back; 0 = the fixed caps below (defSpeed, help 0.92 of it)
  ownDribbleShare: 0.88,// M43: top speed with the ball as a share of without (Conte et al. 2020, 20-m linear sprint vs dominant-hand dribble: 3.99 / 4.54 s; data/reference/movement-speeds.json)
  // M77 FATIGUE (src/fatigue.js; docs/research/fatigue.md (c), data/reference/fatigue.json): a fast bar and a maximum that falls when deep drains stack
  fatigueOn: 1,         // M77: 1 = every player has a stamina bar and a maximum (people and bots, the same rules); 0 = no fatigue, as before
  fatRate: 1,           // M77: all drains x this (2K's Fatigue Rate slider)
  fatSprint: 0.085,     // M77: bar a second sprinting (faster than your own jog); real 0.053 (mendez2012 + bogdanis1995), so 1.6x real (proposal)
  fatJog: 0,            // M84: bar a second jogging or running without R2: none (CJ 18 Dec 03:52: "drains no stamina"); M77's proposal was 0.008 (ferioli2020)
  fatLaunch: 0.03,      // M77: bar for each launch from under 2 m/s into a sprint (proposal: 2K's anti-spam purpose, no boosts)
  fatMove: 0.02,        // M77: bar for each dribble move (proposal, dbltap-2k23)
  fatJump: 0.03,        // M77: bar for each jump (proposal)
  fatContact: 0.01,     // M77: bar a second in body contact (proposal)
  fatHalf: 4,           // M79 (d): s, half-time of the bar's recovery toward the maximum, standing, walking or at a dead ball; a 2K-like quick refill (CJ 18 Dec 03:58); real 57 s (bogdanis1995, PCr 56.6 s)
  fatJogSlow: 1,        // M84: x the half-time while jogging or running without R2 in live play: 1, refills as fast as standing (CJ 18 Dec 04:23); M77 proposed 2
  fatDeep: 0.25,        // M77: a deep drain is the bar falling under this
  fatRecover: 0.8,      // M77: share of the maximum the bar must climb back above before a deep drain is free again
  fatWindow: 40,        // M77: s: a deep drain within this of the last one stacks
  fatStep: 0.1,         // M77: maximum lost per stacked deep drain (real: 0.13 per full bar spent, mendez2012; the trigger here is CJ's, not real)
  fatMaxFloor: 0.3,     // M77: the maximum never falls under this (proposal)
  fatMaxBack: 0.05,     // M77: maximum regained a minute walking, standing or at a dead ball (proposal; real: half-time 10 min on the bench)
  fatPenalty: 0.5,      // M77: penalties start under this bar (read against full, not the maximum; 2K's shooting penalty, 2klab-amped)
  fatSpeedLoss: 0.25,   // M77: top speed lost at an empty bar (real about 0.10, rstmeta2023; proposal for CJ's "nearly useless")
  fatAccelLoss: 0.3,    // M77: acceleration lost at an empty bar (real 0.24, mendez2012)
  fatJumpLoss: 0.06,    // M77: jump height lost at an empty bar (real, philipp2023)
  fatShotLoss: 0.17,    // M77: share of the jump-shot make chance lost at an empty bar (real, bourdas2024)
  fatRelease: 0.1,      // M77: s a jump shot's release is slower at an empty bar (real, bourdas2024)
  fatBotRation: 0.35,   // M77: a Hall of Fame bot drops a sprint that would stack a deep drain under fatDeep + this x its IQ share (unless the play is worth it)
  fatBotTarget: 0.25,   // M77: a bot with the ball and over half a bar adds this x its IQ share x its man's penalty share to a drive (a tired man is a target)
  fatBar: 1,            // M77: 1 = draw the bar under each player
  botRunBack: 1,
  botRimFirst: 1,       // M47: 1 = in transition a defender bot may choose to protect the rim (scored beside stopping the ball and guarding its man); 0 = never (needs ownSpeed)
  botRimW: 6,           // M47: weight of protecting the rim with the ball at the rim, at full speed, nobody between, an even body
  botRimBody: 1,        // M47: per metre of reach plus vertical over the attacker's, more (or less) worth protecting the rim
  botRimOnly: 0.5,      // M47: x this when this defender is the only one who can slow the ball
  botRimGather: 1,      // M48: while the ball handler gathers or rises for a finish, the rim score reads at least this share of his closing speed when the gather began (0 = the floor speed, M47)
  botRimJump: 1,        // M48: 1 = a help bot protecting the rim jumps at a finish its own body can reach; 0 = it stays down (M47)
  botRimDepth: 1.5,     // M47: m in front of the rim on the ball's line where protecting the rim stands        // M43: weight of a defender bot's run-back option against guarding (worth 1); 0 = never runs back
  defSpeed: 5.5,        // m/s defender top speed
  defSide: 0.65,        // share of defender top speed sliding sideways while square to the ball handler. P1 keeps it, as a choice: elite men run the 5-5 shuffle (5 m out, 5 m back) in 2.67 s (fast half, n=140, Leidersdorf et al. 2022, Sports 10:186), 3.7 m/s on average with a reversal, so their top is above that; 0.65 x 7.0 = 4.55 m/s
  defBack: 0.7,         // share of defender top speed backpedalling while square
  defOpenDist: 1.2,     // m from its guard spot in a direction its hips don't face: the defender opens up and runs
  defSquareDist: 0.6,   // m: back this close to the guard spot, it squares up again
  defAccel: 30,         // m/s² defender speeding up and stopping
  defReaction: 0.2,     // s the defender runs behind: they move to where you were this long ago, and jump this long after your shot starts
  defPreset: 'average', // which build the defender started from (Defender folder): small, average, big, elite
  defHeight: 1.98,      // m defender height: the body the ball can hit
  defWeight: 98,        // kg defender body weight (src/contact.js)
  defStrength: 60,      // defender strength rating 0..99 (src/contact.js)
  defWingspan: 2.06,    // m fingertip to fingertip; with height it sets standing reach (0.5 x height + 0.79 x wingspan = 2.62 m)
  defBlock: 50,         // block rating 0..99: a bigger blocking hand (6 to 12 cm) and a stronger contest (x0.5 to x1)
  defRebound: 75,       // rebounding rating 0..99 of the defender (a controlled defender's jump for a loose ball)
  defPerim: 50,         // perimeter defence rating 0..99: how strongly L2 keeps a defender you drive in front (defAssist x 0.4 to x1)
  defAssist: 0.3,       // L2 on defence: share of the stick the stay-in-front assist adds toward the guard spot at full pull (0 = off)
  defStance: 1,         // L2 on defence: the stick moves you around the ball handler (sideways slides round them, toward closes, away gives space). 0..1 = how much the stick's directions turn with you (0 = off: plain directions)
  defStanceSnap: 25,    // degrees: a stick within this of sideways (to the handler) is a pure slide round them, within this of in or out a pure step in or out
  defStanceRange: 4,    // m: the L2 stance frame holds within this of the ball handler; further out L2 runs in plain directions
  defStanceBeaten: 100, // degrees: more than this far round the handler from their line to the basket (level with them or behind), they have got by: the L2 stance lets go and you run, until you are back in front
  defStancePerim: 0.1,  // share of slide speed in the L2 stance gained (or lost) per 49 points of perimeter defence over (or under) 50
  defOwnBody: 1,        // P1: 1 = every defender, bot or person, on the ball or off it, speeds up (defStartAccel by his own quickness, falling to nothing at his own top speed), brakes and plants (defBrake by his own quickness) and slides (defSide, +-defStancePerim by his own perimeter defence) with his own body (src/movereal.js); 0 = everyone at defAccel, and the perimeter share only for a person in L2
  defStartAccel: 7.0,   // P1: m/s² a quickness-75 body pushes at a standstill (force-velocity F0 per kg), falling in a line to 0 at his top speed. A CHOICE between sources: basketball men's F0 6.98 (pro, n 12) and 6.71 N/kg (semi-pro, n 16), Jiménez-Reyes et al. 2018, PeerJ 6:e5937, Table 2; radar peaks 7.3 to 7.7 m/s² (NBA/Euroleague, Cabarkapa 2024); CI7 and BRIEF.md 13:37. Not 12.5 from Vuong 2022's sideways first metre (1 m in 0.40 s, 22 team and racquet athletes): one study, not basketball players
  defStartQuick: 0.1,   // P1: share of defStartAccel more (or less) per 24 points of quickness over (under) 75: 6.3 / 7.0 / 7.7 at 51 / 75 / 99 (CI7: the spread between levels in Jiménez-Reyes 2018, 6.7 to 7.7)
  defBrake: 8.5,        // P1: m/s² the hardest a quickness-75 defender brakes (realQ scales it: about 6.0 at 50, 10.9 at 99). Harper et al. 2022 (Sports Med, PMC9474351, Table 1): peak -8.48 in a maximal 20 m stop, 38 team-sport players (the late-phase average -5.99 is the handler's realDecel); 505 peaks -9.6 to -11.0
  bodyTop: 8.5,         // P1: m/s top speed upright of a speed-75 body that has P1's body (defenders; attackers off the ball with offOwnBody): the force-velocity V0 of basketball men, 8.56 (pro) and 8.53 (semi-pro), Jiménez-Reyes 2018, Table 2; CJ's choice 21 Dec 13:32 (8.0 / 8.5 / 9.0 at 50 / 75 / 99). A slide stays a share of the old sprint speed
  bodyTopSpeed: 0.5,    // P1: m/s more (less) top speed per 24 points of speed over (under) 75
  ballOwnBody: 1,       // R3: 1 = the ball handler (the player on offence moved by src/player.js) speeds up, brakes, plants and sprints with P1's body by his own Quickness and Speed (defStartAccel, defBrake, bodyTop; src/movereal.js), Realistic movement only; 0 = his old 38 m/s² start, decel braking and 7.0 m/s sprint
  planBody: 1,          // round 3: 1 = when a bot works out who gets where first (a drive, a pass, a contest, a loose ball, help defence, his own next dribble) he uses the start, top speed and braking each body really has (src/movereal.js planBodyOf); 0 = the old sums at defAccel 30 m/s². No number of its own
  offOwnBody: 1,        // P1 sub-switch (needs defOwnBody): 1 = attackers off the ball (bots moved by ownBodyStep, src/help.js; 5v5 and 2v2 extras) start and brake with the same body as defenders; 0 = they keep defAccel 30 m/s² both ways. The ball handler and the 2v2 teammate's own code are not touched
  defAssistFull: 0.6,   // m from the guard spot at which the L2 assist pulls fully (it fades to nothing on the spot)
  blockReadSlow: 0.28,  // s after a shot starts that a block-0 defender has read it (a slow reaction: reading which way and when)
  blockReadFast: 0.12,  // s for a block-99 defender (an elite shot blocker reading the gather)
  blockCatchUp: 1,      // share of a late block jump's lost time (after its read, before the release) the quick rise wins back (0 = off)
  blockTakeoffMax: 4.4, // m/s: the quick rise never leaves the floor faster than this (an elite 1.0 m vertical)
  presenceCloseout: 0.2,  // a defender closing out at presenceCloseFull at release contests this much more (x perimeter share 0.4..1)
  presenceCloseFull: 4,   // m/s toward the shooter at release that counts as a full closeout
  presenceLength: 1,      // m of hand reach out per m of wingspan over height beyond an average wing's 8 cm (0 = length ignored)
  defJumps: 'auto',     // auto: jumps at shots within defBlockRange | always | never (hand up, stays down)
  defArmLean: 0.35,     // m the raised hand reaches out in front of the body
  defVertical: 0.7,     // m defender jump height
  defLunge: 1.0,        // m/s most the block jump carries toward the shooter (never into them)
  defBlockRange: 2.5,   // m: the defender jumps only at shots started within this distance (0 = never jumps)
  defBlockWindow: 0.6,  // s after release the raised hand can still block
  defBlockBounce: 0.4,  // how much the ball rebounds off the blocking hand
  defSwat: 2.0,         // m/s the blocking hand adds to the ball, straight off the palm
  defSwatWrist: 25,     // ° spread of the wrist: how far the blocking palm's facing varies block to block (0 = the same palm every time)
  defSwatAngle: 35,     // ° the blocking palm faces down from straight back at the shooter (higher swats the ball down)
  defContest: 0.35,     // shot quality a full contest (1.0) takes off, only with shot stats off
  defContestClose: 0.5, // m from the raised hand to the release point: this close is a full contest
  defContestRange: 2.6, // m from the hand: beyond this the contest does nothing (straight line in between)
  defContestLowHand: 0.55, // what a hand well below the ball still counts for (it is still in the shooter's sight line), 0..1
  defContestHandFade: 0.8, // m the ball can be above the hand before it counts only defContestLowHand
  defContestStand: 0.8,  // contest counted for a defender who stays down with a hand up (jumping = 1)
  defContestLate: 0.3,  // contest counted when the shot is released before the defender has reacted
  contestHand: 1,       // P4: 1 = a shot's contest is where the defender's hand really is at the release (his read by rating, the arm's raise, his body's reach and jump); 0 = the old product with effort and a rating multiplier
  contestHandGreen: -3.38, // P4 (with contestHand): log-odds a full contest (1.0) takes off a green jump shot. Measured: the game's make map with the aim spread 25% wider deep and 17% across costs -0.94 at a 95% green (Daly-Grafstein and Bornn 2019: 56% and 38% more variance, nearest defender under 4 ft against over 6 ft); in our games jump shots in those two groups carry contests of 0.436 and 0.159 (seeds 1 to 8, two runs pooled: the span does not hold still within the groups' noise, 0.23 to 0.32 between runs; reports/P4.md), so the cost spans 0.278 of a contest: -0.94 / 0.278 (tools/contest-size.js). Replaces contestGreenLogit (-5.0, not measured)
  contestHandOff: -1.73,  // the same for a release outside the green: -0.48 at a 50% base over the same 0.278 span (tools/contest-size.js); replaces contestLogitMax x contestOffGreen (-2.46)
  shotHopBody: 0,       // P4 (with contestHand), OFF by default: the jump-shot animation is timed for the 1.08 m hop (tools/mocap/shot-live.js fails 2 EXIT checks with it on) and the hop belongs with P5. 1 = a jump shot hops the shooter's own standing vertical (kitVertical, 0.70 m for the default legs; combine standing vertical 0.71-0.77 m) instead of the 1.08 m Cross jump; 0 = the Cross jump
  defContestAngle: 100, // °: a defender within half of this off the line from shooter to basket contests fully, fading to none at this angle
  defPokeReach: 0.8,    // m from the defender's centre a dribble can be poked (0 = no pokes)
  defPokeTime: 0.25,    // s the dribble has to stay in reach before the poke lands
  defPokeForce: 3.5,    // m/s the poke sends the ball
  defPokeCooldown: 1.5, // s between pokes
  pokeFront: 1,         // M136 (every mode, bots and people): 1: nobody pokes a dribble that is behind him (more than reachBehind behind his middle, src/reach.js); 0: only the distance is asked
  goaltend: 1,          // P6 (I11): 1 = a defender's hand or body that touches a shot wholly above the ring, on its way down or off the glass, before it touches the ring, while its path could still meet the ring: the basket counts (FIBA Art. 31.2.1, NBA Rule 11); a defender who catches it there, the same; a shooter's team-mate who catches it there, a violation. 0 = no rule
  handsAll: 1,          // M126 (2v2 and 5v5): 1: every defender on the floor can contest a shot (the strongest one counts), block it and poke a dribble, each with his own build and clock (src/defender.js HANDS); 0: only the man guarding the ball
  shotStick: 0.55,      // right stick tilt that starts a shot
  directorCam: 1,       // M110: 1 = while you watch bots the pad, mouse and keys fly a camera of its own and run the clock (freeze, step, slow motion; src/dircam.js); 0 = the game's camera, and the mouse's ball tools, as in play
  halfStripe: 0.3,      // M114: how strong the grey diagonal stripes are over the half not in play in a half-court game (a feel value); 0 = none. Drawing only
  calloutPoints: 1,     // M113: 1 = a small line under a basket's callout says what it was worth ("+2", M143); 0 = the big word alone. Drawing only
  isoZoom: 13,          // metres of court visible vertically
  isoPitch: 35.26,      // true isometric is 35.26°
  followDist: 7.5,
  followHeight: 3.6,
  camSmooth: 7,
  heightBlob: false,    // debug: dark spot straight under the ball to read its height
  ballBias: 0.25        // camera leans this much toward the ball
};
// Only values you changed are stored, so improved defaults still reach you on later versions.
const STORE = 'courtPhysics.v2';
const P = { ...DEFAULTS };
try {
  let saved = JSON.parse(localStorage.getItem(STORE) || 'null');
  if (!saved) {                                   // migrate the first version's store
    saved = JSON.parse(localStorage.getItem('courtPhysics.v1') || '{}');
    for (const k of ['pickupRange', 'passSpeed', 'passRange', 'passArc', 'isoZoom', 'passLift']) delete saved[k]; // defaults changed since
  }
  for (const k in saved) if (k in DEFAULTS) P[k] = saved[k];
} catch (e) {}
// V: your build even while the other team has the ball (src/players.js ctxSaveView)
const save = () => { try { const d = {}, V = typeof ctxSaveView === 'function' ? ctxSaveView() : P; for (const k in DEFAULTS) if (V[k] !== DEFAULTS[k]) d[k] = V[k]; localStorage.setItem(STORE, JSON.stringify(d)); } catch (e) {} };
