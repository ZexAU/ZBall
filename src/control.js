// control.js: one controller input applied to the game. A controller reports the same shape the pad does (input.js):
// { x, y, sprint, protect, jump, shoot, pass, lob, bounce, reset, rs: { x, y, m } }, with x and y the left stick
// relative to the camera. The browser fills it from the pad or keyboard before each physics step (M124, playSteps in src/loop.js); the
// headless sim (sim/) fills it from a scripted or bot controller, once a step too. Both go through applyControl, so a bot presses the same buttons a
// person does (docs/ai-architecture.md, section 2).
'use strict';

let lastPassTap = -1e9;
// P6 (F1, switch shotNoWait): the flick window is there only so a quick flick can be a dribble move; with flick moves off there is
// nothing to tell apart, so the shot starts on the tilt, the same step a pass or a jump would answer. The same for a person and a bot.
const shotStartsAtOnce = () => P.shotNoWait > 0 && !P.flickMoves;
// inp: the controller's input for this step. now: a clock in ms for the double-tap (the game's own time; the wall clock with inputPerStep 0).
function applyControl(inp, now) {
  frameInput = inp;
  if (inp.jump) pl.jumpBuf = 0.12;
  if (inp.shoot) handleInput.shoot = true;
  // right stick shot: tilt past the threshold to load the shot, let go to release it
  const rs = inp.rs || { x: 0, y: 0, m: 0 };
  // SHOT DELAY: with the ball in hand, a right stick tilt waits flickWindow before the shot starts; the meter counts from
  // the tilt, so the grade is hold time only (with flick moves off and shotNoWait on there is no wait). With flick moves on (parked, off by default), a tilt that comes back
  // within the window is a dribble move instead. Without the ball (catch and shoot) the shot starts at once; so it does for a bot who made up his mind while the ball flew (atOnce, M145, src/bot.js).
  const fl = stickShot.flick, inHand = ctl.state === 'dribble' || ctl.state === 'held';
  if (fl) {
    if (!inHand) stickShot.flick = null;
    else if (rs.m < P.shotStick) {
      stickShot.flick = null;
      if (P.flickMoves) handleInput.move = { x: fl.x, y: fl.y, ms: simTime - fl.t0 };
      else { stickShot.held = false; stickShot.x = fl.x; stickShot.y = fl.y; stickShot.t0 = fl.t0; handleInput.stickShot = true; }   // moves off: a quick tap is still a shot
    }
    else {
      if (rs.m > fl.m) { fl.x = rs.x; fl.y = rs.y; fl.m = rs.m; }
      if (simTime - fl.t0 >= P.flickWindow) { stickShot.flick = null; stickShot.held = true; stickShot.x = rs.x; stickShot.y = rs.y; stickShot.t0 = fl.t0; handleInput.stickShot = true; }
    }
  } else if (ctl.state === 'mate' && !stickShot.held) {
    pdefInput(rs);                                   // off the ball: up raises your arm, left or right pokes (pdefense.js)
  } else if (!stickShot.held && rs.m > P.shotStick) {
    if (inHand && !ctl.pending && P.flickWindow > 0 && !inp.atOnce && !shotStartsAtOnce()) stickShot.flick = { t0: simTime, x: rs.x, y: rs.y, m: rs.m };
    else { stickShot.held = true; stickShot.x = rs.x; stickShot.y = rs.y; stickShot.t0 = inHand && !ctl.pending && !inp.atOnce && shotStartsAtOnce() ? simTime : null; handleInput.stickShot = true; }   // P6: the meter counts from this step's tilt, as it does after a wait
  }
  else if (stickShot.held && rs.m > P.shotStick) { stickShot.x = rs.x; stickShot.y = rs.y; }
  else if (stickShot.held && rs.m < 0.25) { stickShot.held = false; }
  if (inp.pass) {
    if (P.inputPerStep > 0 && lastPassTap > now) lastPassTap = -1e9;   // M124: a tap made on another clock (watching bots runs its own, src/dircam.js) is no first tap
    // double-tap Square (G): recall the ball to your feet, like right-clicking yourself. The first tap still passes/calls.
    if (now - lastPassTap < 320 && !inp.noRecall) { lastPassTap = -1e9; recallBall(); }
    else { lastPassTap = inp.noRecall ? -1e9 : now; handleInput.pass = true; }
  }
  if (inp.dribble) handleInput.dribble = true;
  if (inp.lob) handleInput.lob = true;
  if (inp.bounce) handleInput.bounce = true;
  if (inp.reset) { log('BALL', 'Reset requested'); placeBall(1.0, 1.0); toast('Ball reset'); }
}
