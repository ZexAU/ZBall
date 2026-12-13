// panel.js: The lil-gui tuning panel: one slider per feel value, grouped in folders, with plain-language tooltips.
'use strict';

/* ============================================================
   TUNING PANEL
   ============================================================ */
const gui = new GUI({ title: 'Tuning (H to hide)' });
const apply = {
  gravity: () => { world.gravity = { x: 0, y: -P.gravity, z: 0 }; },
  hz: () => { world.timestep = 1 / P.hz; },
  ball: () => buildBallCollider(),
  restitution: () => ballCol.setRestitution(P.restitution),
  ballFriction: () => ballCol.setFriction(P.ballFriction),
  spinDamping: () => ballBody.setAngularDamping(P.spinDamping)
};
const add = (f, key, min, max, step, name, tip, fn) => {
  const c = f.add(P, key, min, max, step).name(name);
  c.domElement.title = tip;
  let before = P[key];
  c.onChange(() => { fn && fn(); }).onFinishChange(v => { log('TUNE', name + ': ' + before + ' -> ' + v); before = v; save(); });
  return c;
};
const fW = gui.addFolder('World');
add(fW, 'gravity', 0, 30, 0.01, 'Gravity', 'Metres per second squared. Earth is 9.81.', apply.gravity);
fW.add(P, 'hz', [60, 120, 240]).name('Physics rate (Hz)').onChange(apply.hz).onFinishChange(v => { log('TUNE', 'Physics rate: ' + v); save(); }).domElement.title = 'Fixed physics steps per second. Higher is more precise.';
add(fW, 'timeScale', 0.05, 1, 0.01, 'Time scale', 'Slow motion for inspecting bounces and spin.');
const fB = gui.addFolder('Ball');
add(fB, 'ballRadius', 0.06, 0.4, 0.005, 'Radius (m)', 'Real size 7 ball is about 0.12 m.', apply.ball);
add(fB, 'ballMass', 0.1, 3, 0.01, 'Mass (kg)', 'Real ball is about 0.62 kg.', apply.ball);
add(fB, 'restitution', 0, 1, 0.01, 'Bounciness', 'Share of speed kept on a bounce. Use the drop test (T) to check.', apply.restitution);
add(fB, 'ballFriction', 0, 1.5, 0.01, 'Floor grip', 'Friction with floor and walls. Turns sliding into rolling and creates spin.', apply.ballFriction);
add(fB, 'airDrag', 0, 0.1, 0.001, 'Air drag', 'Quadratic air resistance.');
add(fB, 'magnus', 0, 0.02, 0.0005, 'Spin curve (Magnus)', 'How much spin bends the ball\'s path in the air.');
add(fB, 'spinDamping', 0, 2, 0.01, 'Spin decay (air)', 'How quickly spin fades in flight.', apply.spinDamping);
add(fB, 'rollResistance', 0, 3, 0.01, 'Rolling resistance', 'How quickly a rolling ball slows down (m/s per second).');
add(fB, 'floorSpinFriction', 0, 10, 0.1, 'Floor spin decay', 'How quickly a ball spinning in place like a top stops.');
const fP = gui.addFolder('Player');
add(fP, 'plHeight', 1.6, 2.35, 0.01, 'Height (m)', 'Your height. Scales your body, every hand height and hand distance (the hand sliders are for a 1.9 m player), and your release point.', () => applyPlayerSize());
add(fP, 'plWingspan', 1.6, 2.5, 0.01, 'Wingspan (m)', 'Fingertip to fingertip. With height it sets your standing reach (0.5 x height + 0.79 x wingspan): a higher shot release, harder to block, and wider and higher catches.', () => applyPlayerSize());
add(fP, 'jogSpeed', 1, 10, 0.1, 'Jog speed (m/s)', 'Top speed at full stick without R2. Real guards cruise at about 3.5 to 5 m/s.');
add(fP, 'accel', 1, 150, 1, 'Acceleration', 'Speeding up (m/s²). Higher feels snappier.');
add(fP, 'decel', 1, 200, 1, 'Deceleration', 'Stopping and changing direction (m/s²). Higher feels tighter.');
add(fP, 'walkFraction', 0.1, 1, 0.01, 'Walk (Shift) speed', 'Fraction of top speed while holding Shift.');
add(fP, 'turnRate', 1, 40, 0.5, 'Turn rate', 'How fast the body turns to face where it moves.');
add(fP, 'airControl', 0, 1, 0.01, 'Air control', 'Share of acceleration you keep in the air.');
add(fP, 'jumpSpeed', 0, 12, 0.1, 'Jump speed (m/s)', 'Take-off speed.');
add(fP, 'fallMultiplier', 1, 4, 0.05, 'Fall gravity ×', 'Extra gravity on the way down. Above 1 feels less floaty.');
add(fP, 'coyoteTime', 0, 0.3, 0.01, 'Jump grace (s)', 'Time you can still jump after running off an edge.');
const fSt = gui.addFolder('Sprint and protect');
add(fSt, 'sprintSpeed', 1, 12, 0.1, 'Sprint speed (m/s)', 'Top speed at full stick with R2 held. NBA players top out around 8 to 9 m/s in the open court.');
add(fSt, 'sprintAccel', 1, 60, 0.5, 'Sprint acceleration', 'How fast you speed up past jog speed (m/s²). Lower means the top end takes longer to reach.');
add(fSt, 'sprintDecel', 0.1, 1, 0.01, 'Sprint braking', 'Share of normal deceleration for slowing down and cutting while moving faster than a jog. Lower means stops and cuts from a sprint are longer and wider.');
add(fSt, 'sprintTurn', 0.1, 1, 0.01, 'Sprint turning', 'Share of normal turn rate while sprinting. Lower swings the body round more slowly.');
add(fSt, 'sprintDribbleFwd', 0, 0.6, 0.01, 'Speed dribble out front (m)', 'How much further in front the ball is pushed while sprinting. Further out is easier for a defender in front to poke.');
add(fSt, 'sprintDribbleUp', 0, 0.4, 0.01, 'Speed dribble higher (m)', 'How much higher the dribble rides while sprinting.');
add(fSt, 'sprintMinStick', 0, 1, 0.01, 'Stick tilt to sprint', 'How far the left stick must be pushed for R2 to count as a sprint.');
add(fSt, 'protectSpeed', 0.5, 5, 0.1, 'Protect speed (m/s)', 'Top speed while holding L2 with the ball.');
add(fSt, 'protectAccel', 1, 80, 1, 'Protect acceleration', 'How fast you speed up and stop while protecting (m/s²).');
add(fSt, 'protectAngle', 60, 180, 1, 'Turn away (°)', 'How far the body turns away from the defender. 90 is shoulder to them, 180 is back fully to them.');
add(fSt, 'protectTurn', 1, 40, 0.5, 'Turn into stance', 'How fast the body swings into the protect stance.');
add(fSt, 'protectSide', 0.2, 0.9, 0.01, 'Ball out to side (m)', 'How far to the side, away from the defender, the ball sits while protecting.');
add(fSt, 'protectForward', -0.3, 0.6, 0.01, 'Ball in front (m)', 'How far in front of the body the ball sits while protecting.');
add(fSt, 'protectHeight', 0.4, 1.2, 0.01, 'Protect dribble height (m)', 'Hand height of the protect dribble. Lower is tighter.');
add(fSt, 'protectShield', 0, 0.4, 0.01, 'Body shield margin (m)', 'The ball is shielded when the line from the defender to the ball passes this close to your body edge. Shielded means the poke clock stops.');
add(fSt, 'protectPokeTime', 1, 6, 0.1, 'Protect poke time ×', 'When protecting but the ball is not shielded, pokes take this many times as long.');
const fSq = gui.addFolder('Stance and dribble moves');
fSq.add(P, 'stanceOn').name('Square up when guarded').onFinishChange(v => { log('TUNE', 'Square stance: ' + (v ? 'on' : 'off')); save(); }).domElement.title = 'On: with the ball and the defender on you and close, you face the basket and move under your hips (slides and backpedals). Off: you always face where you move.';
add(fSq, 'stanceRange', 0, 10, 0.1, 'Guarded within (m)', 'A defender this close puts you in the square stance.');
add(fSq, 'stanceOpenAngle', 60, 180, 1, 'Open hips past (°)', 'Square, holding the stick further than this from the basket opens your hips to run, after the time below.');
add(fSq, 'stanceOpenTime', 0, 1, 0.01, 'Open hips after (s)', 'How long the stick has to stay that far round before you turn and run. R2 does it at once.');
add(fSq, 'moveSide', 0.2, 1, 0.01, 'Slide speed share', 'Share of top speed moving sideways to where you face. Real slides are about half a sprint.');
add(fSq, 'moveBack', 0.2, 1, 0.01, 'Backpedal speed share', 'Share of top speed moving away from where you face. Real backpedals are about 70% of running forward.');
add(fSq, 'hipTurnRate', 90, 1440, 10, 'Hip turn (°/s)', 'How fast the hips turn while square, for you and the defender.');
add(fSq, 'hipTurnSpeedLoss', 0, 0.9, 0.01, 'Turn loss at speed', 'Share of the hip turn lost at sprint speed. Higher means fast players turn wider.');
add(fSq, 'plantAngle', 45, 180, 1, 'Plant past (°)', 'A change of direction sharper than this at speed has to stop first.');
add(fSq, 'plantSpeed', 0, 6, 0.1, 'Plant above (m/s)', 'Below this speed, changes of direction need no plant.');
add(fSq, 'plantTime', 0, 0.3, 0.01, 'Plant time (s)', 'Feet down, braking only, before going the new way. Applies to the defender too: it is what a crossover wins.');
add(fSq, 'controlDribbleHeight', 0.4, 1.2, 0.01, 'Control dribble height (m)', 'Hand height of the low dribble while square to a defender.');
add(fSq, 'controlDribbleForward', -0.2, 0.6, 0.01, 'Control dribble in front (m)', 'How far in front of the body the control dribble sits.');
add(fSq, 'offArmShield', -1, 0.4, 0.01, 'Body and off arm shield (m)', 'The ball cannot be poked when the line from the defender to it passes this close to your body edge, so the hand away from the defender is safe. -1 turns it off.');
fSq.add(P, 'autoHand').name('Ball to the side you move').onFinishChange(v => { log('TUNE', 'Auto hand: ' + v); save(); }).domElement.title = 'The ball goes to the hand on the side you move to. Changing sides crosses it over.';
add(fSq, 'handSwitchAngle', 5, 90, 1, 'Cross over past (°)', 'How far toward the other side you have to move before the ball crosses over: past your facing when square, a turn from your line when jogging.');
add(fSq, 'handSwitchTime', 0, 0.5, 0.01, 'Cross over after (s)', 'How long you have to keep moving that way before the crossover starts. Higher ignores more stick wobble.');
add(fSq, 'flickWindow', 0, 0.3, 0.01, 'Shot delay (s)', 'A right stick shot starts this long after the tilt. The meter counts from the tilt, so green timing does not change.');
fSq.add(P, 'flickMoves').name('Flick moves (parked)').onFinishChange(v => { log('TUNE', 'Flick moves: ' + v); save(); }).domElement.title = 'Parked: right stick flicks as dribble moves (in-and-out, crossover, between the legs, behind the back, hesitation). Off: the right stick only shoots.';
add(fSq, 'moveLow', 0.4, 1.1, 0.01, 'Move hand height (m)', 'How low the hand carries the ball through crossovers, between the legs and in-and-outs.');
add(fSq, 'crossCost', 0, 0.8, 0.01, 'Crossover speed loss', 'Share of top speed lost during a crossover.');
add(fSq, 'legsCost', 0, 0.8, 0.01, 'Between the legs speed loss', 'Share of top speed lost during a between-the-legs.');
add(fSq, 'behindCost', 0, 0.8, 0.01, 'Behind the back speed loss', 'Share of top speed lost during a behind-the-back.');
add(fSq, 'hesiSpeed', 0, 1, 0.01, 'Hesitation speed', 'Share of top speed kept during a hesitation.');
add(fSq, 'hesiHold', 0.05, 0.6, 0.01, 'Hesitation hold (s)', 'How long the hand holds the ball on a hesitation before pushing it.');
const fPd = gui.addFolder('Your defence (right stick off the ball)').close();
add(fPd, 'stealRating', 0, 99, 1, 'Hands rating', 'Your steal rating. Each point over the handler\'s ball security widens the steal windows.');
add(fPd, 'mateSecurity', 0, 99, 1, 'Teammate ball security', 'Ball security of the teammate, the only other ball handler today.');
add(fPd, 'stealReach', 0.2, 1.5, 0.01, 'Poke reach (m)', 'How far from your poking hand the ball can be. Further is a whiff.');
add(fPd, 'stealCentre', 0, 0.4, 0.01, 'Centre band (m)', 'A ball this close to your middle counts as on either side, so either hand can reach it.');
add(fPd, 'stealHandTime', 0, 0.4, 0.01, 'Hand travel (s)', 'Time from the stick to your hand landing. The poke is judged at that moment, so you have to lead it.');
add(fPd, 'stealCatchWindow', 0, 0.6, 0.01, 'Catch window (s)', 'After a catch the ball is loose in the hands this long. A poke that lands inside it steals.');
add(fPd, 'stealPassWindow', 0, 0.6, 0.01, 'Pass window (s)', 'Before a pass the ball is being brought up and out this long. A poke that lands inside it steals.');
add(fPd, 'stealWindowPerPoint', 0, 0.01, 0.0005, 'Window per rating point (s)', 'Each point of your hands over their ball security widens every window by this much; under it narrows them.');
add(fPd, 'stealProtectCut', 0, 1, 0.01, 'Protect cuts window', 'Share of each window taken away while the handler protects the ball.');
add(fPd, 'stealCooldown', 0, 2, 0.05, 'Poke cooldown (s)', 'Time between pokes.');
add(fPd, 'stealRecover', 0, 1, 0.01, 'Reach recovery (s)', 'After a poke your arm is out and you are slowed for this long. A miss costs you position.');
add(fPd, 'stealRecoverSpeed', 0, 1, 0.01, 'Recovery speed', 'Share of top speed while recovering from a poke.');
const fX = gui.addFolder('Player bumps ball').close();
add(fX, 'bumpBounce', 0, 1, 0.01, 'Bounce off body', 'How much the ball rebounds off the player.');
add(fX, 'bumpPush', 0, 2, 0.01, 'Push transfer', 'How much of the player\'s velocity goes into the ball.');
add(fX, 'bumpGrip', 0, 1, 0.01, 'Glancing spin', 'How much a glancing touch spins the ball.');
const fD = gui.addFolder('Dribble and passing');
add(fD, 'dribbleHeight', 0.4, 1.5, 0.01, 'Dribble height (m)', 'Hand height while dribbling. Lower is a quicker, tighter dribble.');
add(fD, 'dribbleReturn', 0.9, 1.4, 0.01, 'Push strength', 'How high each push sends the ball back. 1 returns exactly to the hand, below 1 falls short.');
add(fD, 'dribbleSteer', 0, 1, 0.01, 'Hand steering', 'How precisely each push aims at where the hand will be. Lower is looser and gives more near-misses.');
add(fD, 'dribbleReach', 0.3, 2, 0.01, 'Near-miss distance (m)', 'If the ball comes up farther than this from the hand it is logged as a near-miss. The hand still recovers it: only another player can knock it loose.');
add(fD, 'airSteer', 0, 30, 0.5, 'Mid-flight assist', 'How strongly the ball is pulled toward the moving hand between pushes. 0 is pure physics, higher is more forgiving.');
add(fD, 'handContact', 0, 0.2, 0.005, 'Hand contact (s)', 'How long the hand rides the ball before pushing it back down.');
add(fD, 'dribbleSide', 0, 0.8, 0.01, 'Hand to side (m)', 'Dribble hand distance to the side of the body.');
add(fD, 'dribbleForward', -0.2, 0.8, 0.01, 'Hand in front (m)', 'Dribble hand distance in front of the body.');
add(fD, 'dribbleSpeedMult', 0.3, 1, 0.01, 'Speed with ball', 'Top speed while holding or dribbling, as a share of normal.');
fD.add(P, 'autoDribble').name('Auto dribble on move').onFinishChange(v => { log('TUNE', 'Auto dribble: ' + v); save(); }).domElement.title = 'Start dribbling automatically when you move while holding.';
add(fD, 'pickupRange', 0, 1.5, 0.01, 'Auto pickup reach (m)', 'How close a loose ball must be to your body to be picked up automatically.');
add(fD, 'pickupHeight', 0.3, 2.5, 0.01, 'Auto pickup height (m)', 'Balls above this height are not grabbed, so high balls fly past.');
add(fD, 'pickupCooldown', 0, 2, 0.01, 'Pickup cooldown (s)', 'After a shot, pass or poke, how long before auto pickup works again.');
add(fD, 'passSpeed', 3, 25, 0.1, 'Pass speed', 'Chest pass release speed (m/s). Faster flies flatter.');
add(fD, 'passRange', 2, 20, 0.1, 'Pass distance (m)', 'How far ahead the pass aims, standing in for a teammate until there are targets.');
add(fD, 'passArc', -0.5, 2, 0.01, 'Pass arc (m)', 'Extra height on the aim point. 0 is the flattest line that gets there.');
add(fD, 'passSpin', 0, 40, 0.5, 'Pass backspin', 'Backspin on a chest pass (rad/s). Slows its roll and kicks it up after landing.');
add(fD, 'passInherit', 0, 1, 0.01, 'Momentum carried', 'How much of your running speed adds to the pass. 0 means every pass flies exactly the same however you move: fully predictable.');
add(fD, 'passWindup', 0, 0.3, 0.005, 'Wind-up (s)', 'Time to bring the ball to the chest before letting go.');
add(fD, 'bounceAt', 0.3, 0.9, 0.01, 'Bounce point', 'Where a bounce pass hits the floor, as a share of pass distance. Closer to the receiver keeps more speed.');
add(fD, 'bounceArrive', 0.3, 1.6, 0.01, 'Bounce arrives at (m)', 'Height the ball reaches the receiver at (ball centre). The release speed is worked out to hit it.');
add(fD, 'bounceGrip', 0, 1, 0.01, 'Bounce pass grip', 'How much the floor grabs the ball at the bounce. 1 is full real friction (loses about a third of its speed), lower skips through.');
add(fD, 'bounceSpin', -40, 40, 0.5, 'Bounce spin', 'Positive is backspin (bites and slows at the bounce), negative is topspin (skips through faster).');
add(fD, 'lobSpeed', 0, 12, 0.1, 'Lob forward', 'Forward speed on a lob (m/s).');
add(fD, 'lobLift', 0, 14, 0.1, 'Lob height', 'Upward speed on a lob (m/s).');
add(fD, 'lobBackspin', 0, 60, 0.5, 'Lob backspin', 'Backspin on a lob (rad/s).');
const fS = gui.addFolder('Shooting');
fS.add(P, 'shotMode', { 'Stick (right stick jumps and shoots)': 'stick', 'Split (Cross jumps, stick shoots)': 'split' }).name('Shot mode').onFinishChange(v => { log('TUNE', 'Shot mode: ' + v); updateModeNote(); save(); }).domElement.title = 'Stick: one input. Split: jump with Cross and release the shot yourself, set shot on the ground, jump shot in the air.';
updateModeNote();
add(fS, 'meterFill', 0.2, 1.5, 0.01, 'Meter fill time (s)', 'How long the shot meter takes to fill while the right stick is held. It auto-releases when full.');
add(fS, 'meterGreenAt', 0.2, 1, 0.01, 'Green zone position', 'Centre of the green zone, as a share of the meter.');
add(fS, 'meterGreenSize', 0.02, 0.5, 0.01, 'Green zone size', 'Width of the green zone, as a share of the meter.');
add(fS, 'meterFalloff', 0.05, 1, 0.01, 'Miss falloff', 'How far outside the green before a release is as bad as it gets.');
add(fS, 'vertPenalty', 0, 1, 0.01, 'Vertical motion penalty', 'Extra aim error for releasing while rising or falling fast. 0 is off: the top of the jump is then no better than anywhere else.');
add(fS, 'inputBuffer', 0, 0.6, 0.01, 'Catch buffer (s)', 'Press shoot or pass up to this long before the ball arrives and it happens on the catch. Hold the right stick through the catch to catch and shoot; the meter starts at the catch.');
add(fS, 'driftAway', 0, 6, 0.05, 'Max drift away (m/s)', 'Hard cap on drifting away from the basket during any shot. Keeps fadeaways blockable.');
add(fS, 'driftSide', 0, 6, 0.05, 'Max drift sideways (m/s)', 'Hard cap on sideways drift during any shot.');
add(fS, 'driftToward', 0, 6, 0.05, 'Max drift toward (m/s)', 'Hard cap on drifting toward the basket during any shot.');
add(fS, 'gatherWindow', 0, 0.4, 0.01, 'Gather window (s)', 'Split mode: start the shot within this long after jumping and it is a gathered jumper (run turns into rise). Later, you keep your drift.');
add(fS, 'driftPenalty', 0, 0.2, 0.005, 'Moving shot penalty', 'Accuracy lost per m/s of drift when the shot starts after the gather window.');
add(fS, 'meterMiss', 0, 1, 0.01, 'Early/late miss (m)', 'Extra short (early) or long (late) error at the worst release.');
add(fS, 'shotRange', 1, 15, 0.1, 'Shot distance (m)', 'How far ahead the shot aims, standing in for a hoop (rim at 3.05 m).');
add(fS, 'shotAngleNear', 35, 80, 0.5, 'Arc up close (°)', 'Release angle for shots from about 1.5 m.');
add(fS, 'shotAngleFar', 35, 70, 0.5, 'Arc from range (°)', 'Release angle from 7 m out. Real shooters sit around 45 to 52.');
add(fS, 'shotMinEntry', 25, 70, 0.5, 'Min entry angle (°)', 'Every shot drops into the rim at least this steeply, so close shots clear the front rim. About 32° is the bare minimum for a ball to fit.');
add(fS, 'shotMaxApex', 3.5, 9, 0.1, 'Max arc height (m)', 'The arc never peaks higher than this.');
add(fS, 'shotSpin', 0, 50, 0.5, 'Backspin', 'Backspin on release (rad/s). About 19 is three turns a second, like a real jumper.');
add(fS, 'followThrough', 0, 1, 0.05, 'Follow-through', 'How long (s) your hand stays up after a shot before it drops back. Through the wind-up and release the hand is always drawn on the ball.');
add(fS, 'followReach', 0, 0.8, 0.01, 'Follow-through push (m)', 'How far the hand chases the ball out along its launch line as it lets go.');
add(fS, 'followPush', 0.02, 0.4, 0.01, 'Follow-through push time', 'Seconds the push takes. Shorter is a snappier release.');
add(fS, 'followSnap', 0, 0.3, 0.01, 'Wrist snap (m)', 'How far the hand drops at the end of the push, as the wrist snaps over.');
add(fS, 'shotJumpScale', 0, 1, 0.05, 'Jump shot height', 'Share of the regular jump height. 1 matches Cross, 0 is a set shot.');
add(fS, 'shotReleaseAt', 0.3, 1, 0.01, 'Release point', 'How far up the hop the ball leaves the hand. 1 is the very top.');
add(fS, 'shotCarry', 0, 1, 0.01, 'Gather damping', 'Extra share of speed kept on a gathered jumper. 1 means the drift caps alone set the limit; lower plants harder.');
add(fS, 'shotInherit', 0, 1, 0.01, 'Momentum carried', 'How much running speed adds to the shot. 0 means the shot flies the same however you move.');
const fH = gui.addFolder('Hoop and shot quality');
add(fH, 'shotQuality', 0, 1, 0.01, 'Shot quality', '1 sends every shot exactly where aimed (swishes). Lower spreads the aim so you see rim rattles, banks and misses.');
add(fH, 'shotAimDepth', -0.2, 0.3, 0.005, 'Aim past centre (m)', 'Where the perfect shot aims, measured past the rim centre.');
add(fH, 'rimBounce', 0, 1.2, 0.01, 'Rim bounciness', 'Multiplied with the ball bounciness. Lower is a soft, friendly rim.', applyHoopMaterials);
add(fH, 'rimGrip', 0, 1.5, 0.01, 'Rim grip', 'Friction on the rim. Higher makes rim rolls and spin bite more.', applyHoopMaterials);
add(fH, 'boardBounce', 0, 1.2, 0.01, 'Board bounciness', 'Multiplied with the ball bounciness.', applyHoopMaterials);
add(fH, 'boardGrip', 0, 1.5, 0.01, 'Board grip', 'Friction on the glass. Higher lets backspin bite on bank shots.', applyHoopMaterials);
add(fH, 'netDrag', 0, 20, 0.1, 'Net drag', 'How much the net slows a ball dropping through.');
add(fH, 'rimFlex', 0, 3, 0.05, 'Rim flex (visual)', 'How much the rim dips when hit.');
fH.add({ reset: () => { score.makes = score.att = score.streak = 0; updateScore(); log('SHOT', 'Score reset'); } }, 'reset').name('Reset make counter');
const fST = gui.addFolder('Shot stats');
fST.add(P, 'shotStats').name('Shot stats on').onFinishChange(v => { log('TUNE', 'Shot stats: ' + (v ? 'on' : 'off')); save(); }).domElement.title = 'On: every shot rolls its make chance (range, rating, meter, contest, drift) and the aim is picked so the real flight does what was rolled. Off: the older system, where the meter quality spreads the aim.';
add(fST, 'rateClose', 0, 99, 1, 'Your close rating', 'Your shooting rating under ' + DEFAULTS.closeRange + ' m. 75 is competent: an open green goes in 95%. Also widens or narrows your green.');
add(fST, 'rateMid', 0, 99, 1, 'Your mid-range rating', 'Your shooting rating from ' + DEFAULTS.closeRange + ' m to the three-point line.');
add(fST, 'rateThree', 0, 99, 1, 'Your three rating', 'Your shooting rating behind the three-point line.');
add(fST, 'greenOpen', 0.5, 0.99, 0.01, 'Open green chance', 'Make chance of a wide-open green from a range you are competent in.');
add(fST, 'competentRating', 0, 99, 1, 'Competent rating', 'Ratings at or above this get the full open green chance for that range.');
add(fST, 'greenRatingDrop', 0, 0.2, 0.005, 'Rating drop', 'How fast the chance falls per rating point under competent (log-odds). 0.05 puts a 45 at 81% on an open green.');
add(fST, 'closeRange', 1, 5, 0.1, 'Close range (m)', 'Shots from closer than this use the close rating.');
add(fST, 'rangeEnd', 6.75, 10, 0.05, 'Deep from (m)', 'Threes from farther than this start to fall off.');
add(fST, 'deepScale', 0, 6, 0.1, 'Deep falloff', 'How fast deep shots fall off, times the real-life curve. At 3 an open green from 10 m goes in 67%.');
add(fST, 'contestLogitMax', -8, 0, 0.1, 'Full contest effect', 'How much a full contest (1.0) takes off (log-odds). -4.1 takes a 99 shooter from 95% to 23%, and a strong close-out (0.6) to about 60%.');
add(fST, 'contestRatingGrow', 0, 0.02, 0.001, 'Contest vs rating', 'How much harder a contest hits per rating point under 99.');
add(fST, 'meterEdgeLogit', -6, 0, 0.1, 'Just off green', 'Log-odds lost for a release just outside the green. -2.2 takes 95% to 68%.');
add(fST, 'meterWorstLogit', -9, 0, 0.1, 'Worst release', 'Log-odds lost at the worst release. -5.5 takes 95% to 7%.');
add(fST, 'driftLogitPerMs', -2, 0, 0.05, 'Moving shot', 'Log-odds lost per m/s of drift on a moving shot (started after the gather window).');
add(fST, 'greenSizePerPoint', 0, 0.04, 0.001, 'Green per rating point', 'How much each rating point over the competent rating widens your green (under it narrows it).');
add(fST, 'callHigh', 0, 1, 0.01, 'Call-out green from', 'The chance shown beside you at release is green at or above this.');
add(fST, 'callLow', 0, 1, 0.01, 'Call-out red under', 'The chance shown beside you at release is red under this, amber in between.');
add(fST, 'greenSizeContest', 0, 1, 0.01, 'Contest shrinks green', 'Share of the green a full contest takes away, live while the meter fills.');
const fM = gui.addFolder('Teammate');
fM.add(P, 'mateIntent', { 'Auto (AI picks: continue for now)': 'auto', 'Continue (full speed)': 'continue', 'Ease (slow slightly)': 'ease', 'Set (plant and square up)': 'set' }).name('Catch intent').onFinishChange(v => { log('TUNE', 'Teammate catch intent: ' + v); save(); }).domElement.title = 'What the teammate does with their feet while your pass is on its way.';
add(fM, 'mateSpeed', 0, 6, 0.1, 'Walk speed', 'Teammate walking speed (m/s).');
add(fM, 'mateCatch', 0.2, 1.5, 0.01, 'Catch reach (m)', 'How close a pass must come to the teammate to be caught.');
add(fM, 'mateReaction', 0, 1, 0.01, 'Reaction time (s)', 'Delay between you calling for the ball and the teammate passing.');
add(fM, 'mateLead', 0, 1.5, 0.01, 'Pass lead', 'How far ahead of you the teammate passes when you are moving. 1 meets you exactly if you keep going.');
add(fM, 'passAssist', 0, 180, 1, 'Pass assist (°)', 'Your passes within this angle of the teammate go straight to them.');
const fDef = gui.addFolder('Defender');
fDef.add(P, 'defOn').name('Defender on').onChange(v => defSetOn(v)).onFinishChange(() => save()).domElement.title = 'Turn the defender on or off. Turning it on puts it straight on its guard spot.';
add(fDef, 'defGuard', 0.65, 4, 0.05, 'Guard distance (m)', 'How far in front of the ball handler the defender stands, on the line to the basket they attack. Centre to centre.');
add(fDef, 'defSpeed', 0, 10, 0.1, 'Top speed (m/s)', 'Defender top speed. Yours is ' + DEFAULTS.jogSpeed + ' jogging and ' + DEFAULTS.sprintSpeed + ' sprinting by default.');
add(fDef, 'defAccel', 1, 150, 1, 'Acceleration', 'How fast the defender speeds up and stops (m/s²).');
add(fDef, 'defSide', 0.2, 1, 0.01, 'Slide speed share', 'Share of top speed the defender keeps sliding sideways while square to you.');
add(fDef, 'defBack', 0.2, 1, 0.01, 'Backpedal speed share', 'Share of top speed the defender keeps backpedalling while square to you.');
add(fDef, 'defOpenDist', 0.3, 4, 0.05, 'Opens up past (m)', 'This far from its guard spot, in a direction its hips do not face, the defender turns and runs at full speed.');
add(fDef, 'defSquareDist', 0.1, 3, 0.05, 'Squares up within (m)', 'Back this close to its guard spot, the defender squares up and slides again.');
add(fDef, 'defReaction', 0, 1, 0.01, 'Reaction time (s)', 'The defender moves to where you were this long ago, and jumps this long after your shot starts.');
// Defender builds: one pick sets height, wingspan, jump and block rating together. Each stays a slider afterwards.
const DEF_PRESETS = {
  small:   { label: 'Small guard', defHeight: 1.85, defWingspan: 1.93, defVertical: 0.75, defBlock: 50 },
  average: { label: 'Average wing', defHeight: 1.98, defWingspan: 2.06, defVertical: 0.70, defBlock: 50 },
  big:     { label: 'Big', defHeight: 2.11, defWingspan: 2.24, defVertical: 0.65, defBlock: 85 },
  elite:   { label: 'Elite rim protector', defHeight: 2.16, defWingspan: 2.34, defVertical: 0.75, defBlock: 99 },
};
// Also used by the game menu (menu.js), so both pick a build the same way.
function applyDefPreset(v, src = 'TUNE') {
  const b = DEF_PRESETS[v]; if (!b) return;
  P.defPreset = v;
  for (const k of ['defHeight', 'defWingspan', 'defVertical', 'defBlock']) P[k] = b[k];
  for (const c of gui.controllersRecursive()) c.updateDisplay();
  log(src, 'Defender build: ' + b.label + ' (height ' + b.defHeight + ' m, wingspan ' + b.defWingspan + ' m, jump ' + b.defVertical + ' m, block ' + b.defBlock + ')'); save();
}
fDef.add(P, 'defPreset', Object.fromEntries(Object.entries(DEF_PRESETS).map(([k, v]) => [v.label, k]))).name('Defender build').onFinishChange(v => applyDefPreset(v)).domElement.title = 'Sets height, wingspan, jump height and block rating to a typical build. You can still adjust each one below.';
add(fDef, 'defHeight', 1.5, 2.3, 0.01, 'Height (m)', 'Defender height: the body the ball can hit.');
add(fDef, 'defWingspan', 1.6, 2.5, 0.01, 'Wingspan (m)', 'Fingertip to fingertip. With height it sets standing reach: 0.5 x height + 0.79 x wingspan (1.98 m and 2.06 m give 2.62 m).');
add(fDef, 'defBlock', 0, 99, 1, 'Block rating', 'Bigger blocking hand (6 cm at 0 up to 12 cm at 99) and a stronger contest (half at 0, full at 99).');
fDef.add(P, 'defJumps', { 'Auto (jumps at shots within range)': 'auto', 'Always jumps': 'always', 'Never jumps (hand up)': 'never' }).name('Jumps at shots').onFinishChange(v => { log('TUNE', 'Defender jumps: ' + v); save(); }).domElement.title = 'Whether the defender jumps at a shot or stays down with a hand up. Staying down never blocks a jump shot and contests less.';
add(fDef, 'defArmLean', 0, 0.8, 0.01, 'Hand out in front (m)', 'How far in front of the body the raised hand reaches.');
add(fDef, 'defVertical', 0, 1.3, 0.01, 'Jump height (m)', 'How high the defender jumps at a shot. Your jump is about ' + (DEFAULTS.jumpSpeed ** 2 / (2 * DEFAULTS.gravity)).toFixed(2) + ' m.');
add(fDef, 'defLunge', 0, 3, 0.05, 'Jump lunge (m/s)', 'How much the block jump carries toward the shooter. It always stops short of their body.');
add(fDef, 'defBlockRange', 0, 4, 0.05, 'Jumps at shots within (m)', 'The defender jumps at a shot only if it starts this close. Farther away they contest with a hand up. 0 means never jump.');
add(fDef, 'defBlockWindow', 0.1, 1.5, 0.01, 'Block window (s)', 'How long after release the raised hand can still touch the ball.');
add(fDef, 'defBlockBounce', 0, 1, 0.01, 'Block bounce', 'How much the ball rebounds off the blocking hand.');
add(fDef, 'defSwat', 0, 8, 0.1, 'Block swat (m/s)', 'Extra speed the blocking hand gives the ball, straight off the palm.');
add(fDef, 'defSwatAngle', 0, 80, 1, 'Swat angle (°)', 'Which way the blocking palm faces: 0 is straight back at the shooter, higher swats the ball toward the floor.');
add(fDef, 'defContest', 0, 1, 0.01, 'Contest to quality', 'Shot stats off only: shot quality a full contest (1.0) takes off. For scale, a green release is 1. With shot stats on, the contest goes into the make chance instead.');
add(fDef, 'defContestLowHand', 0, 1, 0.01, 'Low hand still counts', 'A hand far below the ball at release still bothers the shot this much (sight line).');
add(fDef, 'defContestHandFade', 0.1, 2, 0.05, 'Hand height fade (m)', 'How far the ball can be above the hand at release before only the low hand amount counts.');
add(fDef, 'defContestStand', 0, 1, 0.01, 'Staying down counts', 'Contest counted for a defender who stays down with a hand up. Jumping counts fully.');
add(fDef, 'defContestLate', 0, 1, 0.01, 'Late reaction counts', 'Contest counted when you release before the defender has reacted (reaction time).');
add(fDef, 'defContestClose', 0, 3, 0.05, 'Full contest within (m)', 'The raised hand this close to the release point contests fully. Measured from the hand (body distance minus hand out in front).');
add(fDef, 'defContestRange', 0.5, 6, 0.05, 'No contest past (m)', 'Hand farther than this from the release point does nothing to the shot. In between it fades in a straight line.');
add(fDef, 'defContestAngle', 10, 180, 1, 'Contest angle (°)', 'How far the defender can be off the line from you to the basket. Within half this angle the contest is full; it fades to nothing at this angle, so a beaten defender behind you does not count.');
add(fDef, 'defPokeReach', 0, 1.5, 0.01, 'Poke reach (m)', 'A dribble within this distance of the defender (the faint ring) can be poked. A held ball is protected. 0 turns pokes off.');
add(fDef, 'defPokeTime', 0, 1, 0.01, 'Poke time (s)', 'How long the dribble must stay in reach before the poke lands. It always lands then.');
add(fDef, 'defPokeForce', 0, 10, 0.1, 'Poke strength (m/s)', 'How fast the poke sends the ball away.');
add(fDef, 'defPokeCooldown', 0, 5, 0.05, 'Poke cooldown (s)', 'Time between pokes.');
add(fS, 'shotStick', 0.3, 0.95, 0.01, 'Stick tilt to shoot', 'How far you push the right stick to load a shot. Let go to release.');
const fC = gui.addFolder('Camera').close();
fC.add(P, 'heightBlob').name('Height marker (debug)').onFinishChange(v => { log('TUNE', 'Height marker: ' + v); save(); }).domElement.title = 'Adds a dark spot straight under the ball, to judge its height in the isometric view.';
add(fC, 'isoZoom', 5, 40, 0.5, 'Iso zoom (m)', 'Metres of court shown top to bottom.');
add(fC, 'isoPitch', 20, 70, 0.5, 'Iso pitch (°)', '35.26 is true isometric. Higher looks more top-down.');
add(fC, 'followDist', 3, 20, 0.1, 'Follow distance', 'Follow camera distance.');
add(fC, 'followHeight', 1, 12, 0.1, 'Follow height', 'Follow camera height.');
add(fC, 'camSmooth', 1, 30, 0.5, 'Smoothing', 'Higher sticks closer to the player.');
add(fC, 'ballBias', 0, 1, 0.01, 'Lean to ball', 'How much the camera centres between player and ball.');
const actions = {
  reset: () => { Object.assign(P, DEFAULTS); save(); applyPlayerSize(); apply.gravity(); apply.hz(); apply.ball(); apply.spinDamping(); gui.controllersRecursive().forEach(c => c.updateDisplay()); toast('Defaults restored'); log('TUNE', 'All values reset to defaults'); },
  copy: async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(P, null, 2)); toast('Values copied'); }
    catch (e) { toast('Copy was blocked by the browser'); }
  }
};
gui.add(actions, 'copy').name('Copy values to clipboard');
gui.add(actions, 'reset').name('Reset to defaults');
gui.add({ openLog: () => toggleLog() }, 'openLog').name('Session log (L)');
if (innerWidth < 700) gui.close();
