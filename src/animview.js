// animview.js: the animation viewer (main menu or game menu: Tools > Animations). A list of every move; pick one and a scripted
// bot performs it live in the real game (free play, no rules), so you see exactly what the game draws, not a canned clip.
// Camera angles, a friendly time scale (0.1x to 1x, pause, step), loop and restart. A debugging tool: it never runs unless
// opened from the menu, and it is never remembered across reloads.
//
// HOW A MOVE IS LISTED. A scenario is a generator: each `yield` is one frame and gives the pad the bot holds that frame
// (the same pad object the game reads from a controller, see BOT_NEUTRAL in src/bot.js). It uses the game's real input path
// (stick, sprint, jump, the shot stick), so the animation you see is the one a person would trigger. Add your own with
// animViewRegister({ id, group, label, note, focus: 'player' | 'def', defence: false, run: function* () { ... } }).
// Dribble moves are read from MOVES (src/stance.js) every time the list opens, so a new entry there appears by itself.
//
// STAGING. avStart(spot, { rules: true, mate: spot, mateBall: spot, def: true, defAt: spot }) sets the scene for a scenario:
//   rules      half court with the rules on (shot clock, game clock and whistles off), so the pivot foot, free throws,
//              box-outs and post-ups apply. Leave it out for free play.
//   mate       the game's teammate on the floor at that spot, held there (a second bot: it catches, and passes back when called).
//   mateBall   the same, with the ball in the teammate's hands (alley-oops, catching a pass).
//   noPoke     the defender never swipes at the dribble (a drive that is there for the block)
//   def        the defender (a third bot: the game's own, with its guard spot, closeouts, blocks and box-outs); defAt puts it elsewhere.
// A scenario that needs more only has to ask: it is the real game, so the bots do what they do in a match.
// The readout (I, or the Options button) shows the ball state, the phase of the move or shot in the air, the time and the
// game's own log lines for the scenario. Off by default and never remembered.
//
// The viewer changes no game rules or physics. It sits on top: loop.js asks animViewScale() how fast game time runs and
// animViewCam() for a camera, and menu.js shows the Tools row (animViewRow).
'use strict';

const animView = { open: false };
const AV_NEUTRAL = BOT_NEUTRAL;
const AV = {
  idx: 0, speed: 0.5, paused: false, loop: true, cam: 'set', zoom: 1, step: 0,
  gen: null, pad: AV_NEUTRAL, endAt: 0, runs: 0, cp: null, hd: 0, orbit: 0, saved: null,
  registered: [], bot: null, el: null, info: false, pin: false, noPoke: false, tries: 1, failed: false, azOff: 0, elOff: 0, body: null, t0: 0, logT0: 0, frames: 0
};
const AV_SPEEDS = [0.1, 0.25, 0.5, 1];
// CAMERAS. 'set' is the entry's own camera: a fixed spot on the court, an angle and a distance that frame the whole move, and it
// stays put while the players move (nothing chases them). The right stick or right-click drag orbits it from there, the wheel
// and L2/R2 zoom, Reset camera puts it back. 'follow' trails the player, 'top' looks down, 'game' is the game's own camera.
// An entry sets its camera with `cam: { at: [metres from the rim, degrees across], az, el, dist }`: az 0 looks along the court at
// the rim from behind the shooter, 90 is a side-on view from the near sideline; el is the height angle in degrees.
const AV_CAMS = [['set', 'Set'], ['follow', 'Follow'], ['top', 'Top'], ['game', 'Game']];
const AV_CAM_DEFAULT = { at: [7, 0], az: 80, el: 18, dist: 11 };
const AV_CAM_SET = {
  idle: { at: [7, 20], az: 70, el: 12, dist: 5 }, protect: { at: [5.5, 20], az: 70, el: 14, dist: 7 },
  walk: { at: [7, 0], az: 80, el: 15, dist: 12 }, jog: { at: [6.5, 0], az: 80, el: 15, dist: 13 }, sprint: { at: [6.5, 0], az: 80, el: 15, dist: 13 },
  cut: { at: [7, -5], az: 80, el: 16, dist: 12 }, jump: { at: [7, 20], az: 60, el: 12, dist: 5.5 },
  jumper: { at: [3.5, 15], az: 80, el: 15, dist: 9 }, three: { at: [4.5, -8], az: 80, el: 15, dist: 11 },
  layup: { at: [4, 15], az: 70, el: 15, dist: 10 }, dunk: { at: [4.5, 5], az: 85, el: 12, dist: 10 },
  guard: { at: [6.5, 0], az: 90, el: 20, dist: 13 }, contest: { at: [4, 5], az: 80, el: 14, dist: 8 }, 'block-jumper': { at: [3.5, 10], az: 80, el: 14, dist: 8 },
  'block-layup': { at: [4, 15], az: 70, el: 15, dist: 10 }, boxout: { at: [3.5, 5], az: 75, el: 22, dist: 9 }, postup: { at: [3, 15], az: 80, el: 25, dist: 7 },
  'pivot-jumpstop': { at: [7, 5], az: 80, el: 20, dist: 10 }, 'catch-run': { at: [7, 0], az: 80, el: 22, dist: 12 }, 'catch-set': { at: [7, 0], az: 80, el: 20, dist: 10 },
  'pass-chest': { at: [7.5, 0], az: 80, el: 16, dist: 10 }, 'pass-bounce': { at: [7.5, 0], az: 80, el: 16, dist: 10 }, 'pass-lob': { at: [7.5, 0], az: 80, el: 16, dist: 10 },
  'catch-shoot': { at: [6, 0], az: 80, el: 16, dist: 11 }, 'oop-dunk': { at: [5, 5], az: 80, el: 18, dist: 13 }, 'oop-layin': { at: [5, 5], az: 80, el: 18, dist: 13 },
  freethrows: { at: [6, 0], az: 90, el: 14, dist: 9 }
};
const avCamOf = it => (it && (it.cam || AV_CAM_SET[it.id])) || AV_CAM_DEFAULT;

/* ---------------- the list ---------------- */
function animViewRegister(e) { AV.registered = AV.registered.filter(x => x.id !== e.id); AV.registered.push(e); }
function animViewItems() {
  const out = AV_BUILTIN.slice();
  if (typeof MOVES !== 'undefined') for (const k in MOVES) out.push({ id: 'move-' + k, group: 'Dribble moves', label: MOVES[k].label[0].toUpperCase() + MOVES[k].label.slice(1), note: 'A jog with the ball, then the move.', want: /MOVE .*\(viewer\)/, run: () => avDribbleMove(k) });
  return out.concat(AV.registered);
}

/* ---------------- the bot's building blocks: each is a generator, `yield*` them ---------------- */
const avPad = o => Object.assign({}, AV_NEUTRAL, o);
// a spot d m from the rim along the court, ang degrees across it (0 = straight out from the rim)
function avSpot(d, ang) { const H = HOOPS[0], a = (ang || 0) * Math.PI / 180; return { x: H.x - H.s * d * Math.cos(a), z: H.z + d * Math.sin(a) }; }
function* avWait(sec, pad) { const t1 = simTime + sec; while (simTime < t1) yield pad || AV_NEUTRAL; }
// walk at a stick strength k (0 to 1; sprint holds R2) toward a point until close, or give up after max seconds
function* avGoTo(sp, o) {
  o = o || {}; const t1 = simTime + (o.max || 8), tol = o.tol || 0.4;
  for (;;) {
    const p = playerBody.translation(), dx = sp.x - p.x, dz = sp.z - p.z;
    if (Math.hypot(dx, dz) < tol || simTime > t1) return;
    yield avPad(Object.assign(botStick(dx, dz, o.k == null ? 1 : o.k), { sprint: !!o.sprint, protect: !!o.protect }));
  }
}
// set the scene: you on a spot facing the rim, the ball in your hands, and whoever the scenario asks for (see STAGING above)
function* avStart(sp, o) {
  o = o || {};
  const H = HOOPS[0];
  P.rulesMode = o.rules ? 'half' : 'off'; mateSetOn(!!(o.mate || o.mateBall), true); rulesStart();   // rules on: the ball is given at the top and play is live
  playerBody.setTranslation({ x: sp.x, y: PLFEET, z: sp.z }, true); pl.vx = pl.vy = pl.vz = 0; pl.grounded = true; pl.yaw = Math.atan2(H.x - sp.x, H.z - sp.z);
  if (typeof playerBody.setNextKinematicTranslation === 'function') playerBody.setNextKinematicTranslation({ x: sp.x, y: PLFEET, z: sp.z });
  ctl.pending = null; ctl.move = null; ctl.incoming = null; ctl.buffer = null; ctl.cooldown = 0; setState('free', 'viewer');
  defSetOn(!!o.def, true);
  A1.botDefends = !!o.def;
  if (o.def && o.defAt) avPlace(defBody, def, o.defAt, true);
  placeBall(1.0, 1.0); ballBody.setTranslation({ x: sp.x, y: 1.0, z: sp.z }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  AV.pin = false; AV.noPoke = !!o.noPoke;
  const mt = o.mateBall || o.mate;
  if (mt) { avMateAt(mt); AV.pin = true; }
  if (typeof snapPrev === 'function') snapPrev();
  if (o.mateBall) { setState('mate', 'viewer: teammate has the ball'); mate.holdIntent = 'set'; ballBody.setTranslation(anchorWorld('hold', matePos(), mate.yaw), true); }
  else if (o.rules) { setState('held', 'viewer: given the ball'); ballBody.setTranslation(plAnchor('hold', playerBody.translation(), pl.yaw), true); }
  const t1 = simTime + 3;
  while (!o.mateBall && !o.rules && ctl.state === 'free' && simTime < t1) yield AV_NEUTRAL;
  yield* avWait(o.settle == null ? 0.5 : o.settle);
}
// put a body (the defender) on a spot, facing the player
function avPlace(body, who, at, faceYou) {
  body.setTranslation({ x: at.x, y: FEET, z: at.z }, true); if (body.setNextKinematicTranslation) body.setNextKinematicTranslation({ x: at.x, y: FEET, z: at.z });
  const p = playerBody.translation();
  Object.assign(who, { px: at.x, pz: at.z, vx: 0, vz: 0, yaw: faceYou ? Math.atan2(p.x - at.x, p.z - at.z) : who.yaw }); who.pyaw = who.yaw;
}
// the teammate on a spot, facing the rim, held there (avPin keeps it there until the scenario lets it go)
function avMateAt(sp) {
  const H = HOOPS[0], yaw = Math.atan2(H.x - sp.x, H.z - sp.z);
  Object.assign(mate, { x: sp.x, z: sp.z, px: sp.x, pz: sp.z, wx: sp.x, wz: sp.z, vx: 0, vz: 0, yaw, pyaw: yaw, wait: 99, receiving: false, plan: null, callT: -1, cooldown: 0.3, holdIntent: 'set' });
  mateBody.setTranslation({ x: sp.x, y: FEET, z: sp.z }, true);
}
// every frame while a teammate is staged: stand where you are (a catch or a throw runs as it does in a game)
function avPin() { if (P.mateOn && !mate.receiving) { mate.wait = 99; if (ctl.state === 'mate') mate.holdIntent = 'set'; } }
// let the teammate go: it walks to a spot (to cut to the rim, or crash the glass)
function avMateGo(sp) { AV.pin = false; Object.assign(mate, { wx: sp.x, wz: sp.z, wait: 0 }); }
function* avJump() { yield avPad({ jump: true }); yield* avWait(1.2); }
// the shot stick held for sec seconds, then let go (the meter's green centre is the clean release)
function* avStick(sec, extra) { const t1 = simTime + sec; while (simTime < t1) yield avPad(Object.assign({ rs: { x: 0, y: 1, m: 1 } }, extra)); yield AV_NEUTRAL; }
function* avJumpShot(from) {
  yield* avStart(from, { def: false });
  yield* avWait(0.4);
  const R = shooterRelease(pl); yield* avStick(Math.max(0.05, R.fill * R.at));
  yield* avWait(3);
}
// a drive at the rim from far out, then the finish (a layup: shot stick tap; a dunk: R2 held as well)
// at: how far out (rim distance less the gather's travel) the shot stick goes in; 'early' pushes it on the first step the
// game reads R2 + the stick as a dunk (finishFor), which is the earliest a stick held from outside can start one (T13)
function* avDrive(dunk, from, at, def) {
  yield* avStart(from, { def: !!def, noPoke: !!def }); yield* avWait(0.3);
  const H = HOOPS[0];
  for (;;) {
    const p = playerBody.translation(), dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz);
    if (at === 'early' ? pl.grounded && frameInput.sprint && finishFor() === 'dunk' : d - finishGatherTravel(approach()) <= at) break;
    if (ctl.state === 'free' || d < 0.8) break;
    yield avPad(Object.assign(botStick(dx, dz), { sprint: dunk }));
  }
  const t1 = simTime + P.flickWindow + 0.05, p = playerBody.translation(), mv = botStick(H.x - p.x, H.z - p.z);
  while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 }, x: mv.x, y: mv.y, sprint: dunk });
  const t2 = simTime + 3.5;
  while (simTime < t2) yield avPad({ sprint: dunk });
}

// ---- more building blocks: stick toward a spot, buttons, passes and waiting for the game ----
// the stick held toward a spot for sec seconds (or until cond() is true), k = strength
function* avPush(to, sec, extra, k, cond) {
  const t1 = simTime + sec;
  while (simTime < t1 && !(cond && cond())) { const p = playerBody.translation(); yield avPad(Object.assign(botStick(to.x - p.x, to.z - p.z, k == null ? 1 : k), extra)); }
}
// wait until the game does something (the ball in a pair of hands, a phase), or give up after max seconds
function* avUntil(cond, max) { const t1 = simTime + (max || 5); while (!cond() && simTime < t1) yield AV_NEUTRAL; }
// a pass, a bounce pass or a lob (btn: 'pass' | 'bounce' | 'lob') to the teammate, then the catch
function* avPassOut(btn) { yield avPad({ [btn]: true, noRecall: true }); yield* avUntil(() => ctl.state === 'mate', 3); yield* avWait(0.8); }
// call for the ball: the teammate throws it in, and you have it
function* avCallIn(extra) { yield avPad(Object.assign({ pass: true, noRecall: true }, extra)); }
// the finish of an alley-oop: call for the lob on the way in, then jump so the top of the jump meets the ball (R2 = dunk, else the shot stick = lay-in)
function* avOop(dunk) {
  yield* avStart(avSpot(10, 40), { mateBall: avSpot(8, -30) });
  const to = avSpot(1.6, 0), H = HOOPS[0], run = { sprint: true };
  yield* avPush(to, 4, run, 1, () => Math.hypot(H.x - playerBody.translation().x, H.z - playerBody.translation().z) < 7.2);
  { const p = playerBody.translation(); yield avPad(Object.assign({ lob: true, noRecall: true }, run, botStick(to.x - p.x, to.z - p.z))); }
  const tTop = Math.sqrt(2 * oopJumpH(1) / P.gravity);   // the rise of the take-off: jump this long before the ball gets there
  yield* avPush(to, 3, run, 1, () => { const o = ctl.incoming && ctl.incoming.oop; return !o ? ctl.state !== 'mate' : o.at - simTime <= tTop + 0.03; });
  const fin = dunk ? { sprint: true } : { rs: { x: 0, y: 1, m: 1 } }, p = playerBody.translation();
  yield avPad(Object.assign({ jump: true }, botStick(to.x - p.x, to.z - p.z), fin));
  const t1 = simTime + 3; while (simTime < t1) { const q = playerBody.translation(); yield avPad(Object.assign(botStick(to.x - q.x, to.z - q.z), fin)); }
}
function* avDribbleMove(type) {
  for (let i = 0; i < 2; i++) {
    yield* avStart(avSpot(11, i ? -25 : 25), {});
    const to = avSpot(3, 0);
    for (const sec of [1.1, 1.5]) {
      const t1 = simTime + sec;
      while (simTime < t1) { const p = playerBody.translation(); yield avPad(botStick(to.x - p.x, to.z - p.z, 0.6)); }
      if (sec === 1.1 && ctl.state === 'dribble') requestMove(type, 'viewer');
    }
  }
}

/* ---------------- the built-in list ---------------- */
const AV_BUILTIN = [
  { id: 'idle', group: 'Movement', label: 'Standing, ball in hand', note: 'Stopped with the ball.', run: function* () { yield* avStart(avSpot(7, 20)); yield* avWait(4); } },
  { id: 'protect', group: 'Movement', label: 'Protecting the ball (L2)', note: 'The protect stance, standing and moving.', run: function* () { yield* avStart(avSpot(7, 20)); yield* avWait(1.5, avPad({ protect: true })); yield* avGoTo(avSpot(4, 20), { k: 0.5, protect: true }); yield* avWait(1, avPad({ protect: true })); } },
  { id: 'walk', group: 'Movement', label: 'Walk', note: 'Light stick: a walk with the dribble.', run: function* () { yield* avStart(avSpot(10, 15)); yield* avGoTo(avSpot(4, -15), { k: 0.3, max: 12, tol: 0.5 }); yield* avWait(0.6); } },
  { id: 'walk-classic', group: 'Movement', label: 'Walk', note: 'The gait in play: feet swung under the body on a stride wheel.', run: function* () { yield* avStart(avSpot(10, 15)); yield* avGoTo(avSpot(4, -15), { k: 0.3, max: 12, tol: 0.5 }); yield* avWait(0.6); } },
  { id: 'jog', group: 'Movement', label: 'Jog', note: 'Full stick.', run: function* () { yield* avStart(avSpot(10, 15)); yield* avGoTo(avSpot(3, -15), { k: 1, tol: 0.5 }); yield* avWait(0.6); } },
  { id: 'sprint', group: 'Movement', label: 'Sprint', note: 'Full stick with R2.', run: function* () { yield* avStart(avSpot(11, 15)); yield* avGoTo(avSpot(3, -15), { k: 1, sprint: true, tol: 0.5 }); yield* avWait(0.6); } },
  { id: 'cut', group: 'Movement', label: 'Hard cut', note: 'A sprint, a plant, and a sharp change of direction.', run: function* () {
    yield* avStart(avSpot(10, 25)); yield* avGoTo(avSpot(6, 5), { sprint: true, tol: 0.6 }); yield* avGoTo(avSpot(5, -35), { sprint: true, tol: 0.6 }); yield* avGoTo(avSpot(8, -10), { sprint: true, tol: 0.6 }); yield* avWait(0.6); } },
  { id: 'jump', group: 'Movement', label: 'Jump', note: 'A jump in place with the ball: take-off, air, landing.', run: function* () { yield* avStart(avSpot(7, 20)); yield* avWait(0.4); yield* avJump(); } },
  { id: 'jumper', want: /held -> free \(shot\)/, group: 'Shots', label: 'Jump shot', note: 'Mid range, released on the green.', run: function* () { yield* avJumpShot(avSpot(5, 20)); } },
  { id: 'three', want: /held -> free \(shot\)/, group: 'Shots', label: 'Three-pointer', note: 'From behind the arc, released on the green.', run: function* () { yield* avJumpShot(avSpot(7.4, -15)); } },
  { id: 'layup', want: /Layup chance/, group: 'Shots', label: 'Layup', note: 'A drive from the wing, then the shot stick.', run: function* () { yield* avDrive(false, avSpot(9, 30), 2.4); } },
  { id: 'dunk', want: /Dunk chance/, group: 'Shots', label: 'Dunk', note: 'A sprint down the lane, R2 held at the finish.', run: function* () { yield* avDrive(true, avSpot(9, 10), 2.2); } },
  { id: 'dunk-far', want: /Dunk chance/, group: 'Shots', label: 'Dunk from outside', note: 'A sprint down the lane with R2 and the stick pushed as early as the game reads a dunk: the take-off is the far edge of this build\'s window (its reach, vertical and speed), and the ball goes down onto the rim after the top.', run: function* () { yield* avDrive(true, avSpot(11, 10), 'early'); } },
  { id: 'dunk-air', build: 'big', want: /Dunk in the air/, group: 'Shots', label: 'Put-back dunk (from the air)', note: 'The Big build (Dunk from the air on for this scene, M45): a jog at the rim with the ball, a jump 1.9 m out, R2 held, and the shot stick on the way up: the dunk is built from the flight it is in.', run: function* () {
    const was = P.airDunk; P.airDunk = 1;
    try {
      yield* avStart(avSpot(5, 0)); yield* avWait(0.3);
      const H = HOOPS[0];
      const Q = { k: 0.5, at: 1.9, wait: 0.04 };   // a jog (the stick half way), the jump 1.9 m out, the shot stick 40 ms into the jump
      for (;;) { const p = playerBody.translation(), d = Math.hypot(H.x - p.x, H.z - p.z); if (d <= Q.at || ctl.state === 'free') break; yield avPad(Object.assign(botStick(H.x - p.x, H.z - p.z, Q.k), { sprint: true })); }
      const p0 = playerBody.translation(), mv = botStick(H.x - p0.x, H.z - p0.z, Q.k);   // the left stick stays toward the rim in the air
      yield avPad(Object.assign({ jump: true, sprint: true }, mv)); yield* avWait(Q.wait, avPad(Object.assign({ sprint: true }, mv)));
      const t1 = simTime + P.flickWindow + 0.05; while (simTime < t1) yield avPad(Object.assign({ rs: { x: 0, y: 1, m: 1 }, sprint: true }, mv));
      yield* avWait(2.5);
    } finally { P.airDunk = was; }
  } },
  { id: 'guard', group: 'Defence', label: 'Guarding a dribbler', focus: 'def', note: 'The camera is on the defender: stance, slides, closing out.', run: function* () {
    yield* avStart(avSpot(9, 40), { def: true }); const legs = [avSpot(7, -40), avSpot(5, 30), avSpot(4, -20), avSpot(8, 10)];
    for (const sp of legs) { yield* avGoTo(sp, { k: 0.85, tol: 0.7, max: 4 }); if (ctl.state === 'dribble') requestMove('cross', 'viewer'); yield* avWait(0.5); } } },
  { id: 'contest', want: /held -> free \(shot\)/, group: 'Defence', label: 'Contesting a shot', focus: 'def', note: 'The shooter rises over a defender at his normal guard spot.', run: function* () {
    yield* avStart(avSpot(6.2, 5), { def: true }); yield* avWait(0.6);   // standing: a walk into the defender is a dribble he pokes away
    const R = shooterRelease(pl); yield* avStick(Math.max(0.05, R.fill * R.at)); yield* avWait(3); } },
  { id: 'block-jumper', want: /held -> free \(shot\)/, group: 'Defence', label: 'Blocking a jump shot', focus: 'def', note: 'A pull-up right in his face: the defender reads the shot and jumps.', run: function* () {
    yield* avStart(avSpot(5.5, 12), { def: true }); yield* avWait(0.4);
    const R = shooterRelease(pl); yield* avStick(Math.max(0.05, R.fill * R.at)); yield* avWait(3); } },
  { id: 'block-layup', want: /Layup chance/, group: 'Defence', label: 'Blocking a layup', focus: 'def', note: 'A drive with the defender back in front of the rim.', run: function* () { yield* avDrive(false, avSpot(9, 30), 2.4, true); } },
  { id: 'boxout', want: /Defender boxes out/, group: 'Defence', label: 'Boxing out on a shot', focus: 'def', note: 'Rules on. The shot goes up, the teammate crashes the glass and the defender seals him off it.', run: function* () {
    yield* avStart(avSpot(5.8, 20), { rules: true, def: true, mate: avSpot(3.6, -12) }); yield* avWait(0.3);
    const R = shooterRelease(pl); avMateGo(avSpot(2.2, -6)); yield* avStick(Math.max(0.05, R.fill * R.at)); yield* avWait(4); } },
  { id: 'postup', want: /Post-up: the defender/, group: 'Defence', label: 'Post-up: backing down', note: 'Rules on. L2 and the stick toward the rim: the defender plays chest to back and holds the line.', run: function* () {
    yield* avStart(avSpot(4.2, 20), { rules: true, def: true }); yield* avWait(0.4);
    yield avPad({ dribble: true, protect: true }); yield* avPush(HOOPS[0], 3.5, { protect: true }, 0.8); yield* avWait(0.6); } },
  { id: 'pivot-jumpstop', want: /Protect on/, group: 'Footwork', label: 'Jump stop and pivot', note: 'Rules on. A dribble, a jump stop (both feet down), steps round the planted foot, then the defender comes and L2 turns the back to him (a reverse pivot).', run: function* () {
    yield* avStart(avSpot(10, 25), { rules: true });
    const to = avSpot(6, -10), at = () => Math.hypot(to.x - playerBody.translation().x, to.z - playerBody.translation().z);
    yield avPad(Object.assign({ dribble: true }, botStick(to.x - playerBody.translation().x, to.z - playerBody.translation().z, 0.7)));
    yield* avPush(to, 3, {}, 0.7, () => at() < 0.8);
    yield avPad({ jump: true }); yield* avWait(1.0);
    yield* avPush(avSpot(5, -40), 0.6, {}, 0.6); yield* avWait(0.4);
    yield* avPush(avSpot(5, 40), 0.7, {}, 0.6); yield* avWait(0.4);
    defSetOn(true, true); A1.botDefends = true; yield* avWait(1.0);
    yield* avPush(avSpot(5, -40), 1.2, { protect: true }, 0.7); yield* avWait(0.8); } },
  { id: 'catch-run', want: /Gather at/, group: 'Footwork', label: 'Catch on the run (gather)', note: 'Rules on. Called for the ball on the move: the stick steers the first step, the second stops you, then the pivot foot and Circle to dribble.', run: function* () {
    yield* avStart(avSpot(10, 42), { rules: true, mateBall: avSpot(7.5, -32) });
    const to = avSpot(5, -15), run = { sprint: true };
    yield* avPush(to, 0.5, run);
    { const p = playerBody.translation(); yield avPad(Object.assign({ pass: true, noRecall: true }, run, botStick(to.x - p.x, to.z - p.z))); }
    yield* avPush(to, 3, run, 1, () => ctl.state === 'held'); yield* avPush(to, 0.5, run);
    yield* avWait(0.9);
    yield* avPush(avSpot(4, 30), 0.9, {}, 0.6); yield* avWait(0.3);
    yield avPad(Object.assign({ dribble: true }, botStick(HOOPS[0].x - playerBody.translation().x, HOOPS[0].z - playerBody.translation().z, 0.9)));
    yield* avPush(HOOPS[0], 1.4, {}, 0.9); yield* avWait(0.5); } },
  { id: 'catch-set', want: /dribble button, pivot foot still down/, group: 'Footwork', label: 'Catch standing (triple threat)', note: 'Rules on. A standing catch: both feet down, the first step picks the pivot foot, Circle starts the dribble.', run: function* () {
    yield* avStart(avSpot(8, 25), { rules: true, mateBall: avSpot(6.5, -22) });
    yield avPad({ pass: true, noRecall: true }); yield* avUntil(() => ctl.state === 'held', 3); yield* avWait(0.8);
    yield* avPush(avSpot(7, 5), 0.7, {}, 0.6); yield* avWait(0.4);
    yield* avPush(avSpot(8, 40), 0.7, {}, 0.6); yield* avWait(0.4);
    yield avPad(Object.assign({ dribble: true }, botStick(HOOPS[0].x - playerBody.translation().x, HOOPS[0].z - playerBody.translation().z, 0.9)));
    yield* avPush(HOOPS[0], 1.2, {}, 0.9); yield* avWait(0.5); } },
  { id: 'pass-chest', want: /mate -> free \(teammate passed\)/, group: 'Passing', label: 'Chest pass, and the pass back', note: 'The teammate catches it, then you call for the ball (Square) and he passes it back.', run: function* () {
    yield* avStart(avSpot(8, 25), { mate: avSpot(6.5, -22) }); yield* avWait(0.3);
    yield* avPassOut('pass'); yield avPad({ pass: true, noRecall: true }); yield* avUntil(() => ctl.state === 'held', 3); yield* avWait(0.8); } },
  { id: 'pass-bounce', want: /mate -> free \(teammate passed\)/, group: 'Passing', label: 'Bounce pass', note: 'In off the floor to the teammate, and back.', run: function* () {
    yield* avStart(avSpot(8, 25), { mate: avSpot(6.5, -22) }); yield* avWait(0.3);
    yield* avPassOut('bounce'); yield avPad({ pass: true, noRecall: true }); yield* avUntil(() => ctl.state === 'held', 3); yield* avWait(0.8); } },
  { id: 'pass-lob', want: /mate -> free \(teammate passed\)/, group: 'Passing', label: 'Lob pass', note: 'A high pass to the teammate, and back.', run: function* () {
    yield* avStart(avSpot(8, 25), { mate: avSpot(6.5, -22) }); yield* avWait(0.3);
    yield* avPassOut('lob'); yield avPad({ pass: true, noRecall: true }); yield* avUntil(() => ctl.state === 'held', 3); yield* avWait(0.8); } },
  { id: 'catch-shoot', want: /held -> free \(shot\)/, group: 'Passing', label: 'Catch and shoot', note: 'Called for the ball standing, caught, and shot on the green.', run: function* () {
    yield* avStart(avSpot(6.5, 25), { mateBall: avSpot(8, -25) }); yield* avWait(0.3);
    yield avPad({ pass: true, noRecall: true }); yield* avUntil(() => ctl.state === 'held', 3); yield* avWait(0.3);
    const R = shooterRelease(pl); yield* avStick(Math.max(0.05, R.fill * R.at)); yield* avWait(3); } },
  { id: 'oop-dunk', want: /Alley-oop dunk/, group: 'Alley-oop', label: 'Alley-oop dunk', note: 'R1 calls the lob on the way in, the jump meets the ball, R2 held at the catch.', run: function* () { yield* avOop(true); } },
  { id: 'oop-layin', want: /Alley-oop lay-in/, group: 'Alley-oop', label: 'Alley-oop lay-in', note: 'The same lob, finished with the shot stick instead of R2.', run: function* () { yield* avOop(false); } },
  { id: 'freethrows', want: /Free throw 2 of 2 (good|missed)/, group: 'Free throws', label: 'Free throws', note: 'Rules on. Two shots from the line: a set shot, feet on the floor, the lane lined up.', run: function* () {
    yield* avStart(avSpot(8, 0), { rules: true, def: true, mate: avSpot(6, -30) });
    rulesFreeThrows('home', 'you', 2, 'a viewer foul');
    for (let n = 0; n < 2; n++) {
      yield* avUntil(() => rules.phase === 'ft' && !rules.restart && ctl.state === 'held' && !ctl.pending, 8);
      yield* avWait(0.6);
      const R = shooterRelease(pl); yield* avStick(Math.max(0.05, R.fill * R.at)); yield* avWait(1.2);
    }
    yield* avWait(1.5); } }
];

/* ---------------- running a scenario ---------------- */
function avItem() { const l = animViewItems(); AV.idx = Math.max(0, Math.min(l.length - 1, AV.idx)); return l[AV.idx]; }
// A scenario is a live attempt, so it can miss (a pass picked off, a drive that never gets a shot up). An entry names the event
// that proves its move happened as `want`, a pattern for the game's log; if the scenario ends without it, it starts again
// (up to AV_TRIES times) and the readout says which attempt this is.
const AV_TRIES = 4;
function avDone(it) {
  if (!it || !it.want) return true;
  return window.__log.lines().some(l => parseFloat(l) >= AV.logT0 - 0.01 && it.want.test(l.slice(10)));
}
function avBegin(retry) {
  const it = avItem(); if (!it) return;
  AV.tries = retry ? AV.tries + 1 : 1;
  avSceneBuild(it.build);
  AV.gen = it.run(); AV.pad = AV_NEUTRAL; AV.endAt = 0; AV.runs++; AV.t0 = simTime; AV.frames = 0; AV.logT0 = window.__log.now(); AV.failed = false;
  log('ANIMVIEW', 'Playing ' + it.label);
}
// the bot the viewer puts in your seat: offence() is the scenario's next frame; the defender is the game's own.
// It is a whole Bot (src/bot.js: reaction, IQ, tendencies), only its hands on the pad are the viewer's: when the other man takes the ball
// your seat defends, and the game reads a defender's bot itself (M142: his hand at a dunk, dunkLag in src/defender.js, stopped the page).
AV.bot = Object.assign(new Bot({ name: 'Animation viewer' }), { reset() {}, defence() { return AV_NEUTRAL; }, offence() {
  if (!animView.open) return AV_NEUTRAL;
  AV.frames++; if (AV.pin) avPin(); if (AV.noPoke && def.on) def.pokeCd = 9;   // a drive to the rim is for the block, not a swipe at the dribble
  if (!AV.gen) { if (AV.endAt && simTime >= AV.endAt) { if (AV.loop) avBegin(); } return AV_NEUTRAL; }
  const r = AV.gen.next();
  if (r.done) {
    AV.gen = null; AV.endAt = simTime + 1.0;
    const it = avItem();
    if (!avDone(it)) {
      if (AV.tries < AV_TRIES) { log('ANIMVIEW', 'The move did not happen (' + it.want + '): trying again, attempt ' + (AV.tries + 1)); avBegin(true); }
      else { AV.failed = true; log('ANIMVIEW', 'Gave up after ' + AV.tries + ' attempts: ' + it.label); }
    }
    return AV_NEUTRAL;
  }
  return r.value || AV_NEUTRAL;
} });

// THE STANDARD BODY. Every player in the viewer (you, the teammate, the defender) is the reference build every other build is
// made from (the balanced preset, 1.9 m), whatever My Player is, so a move is judged on the same body and nothing clips.
// Your own values are put back on exit.
function avStandardBody() {
  const keys = [...BUILD_KEYS, ...DEF_KEYS, 'oppBuild'];
  ownBack(); AV.slots = { ...SLOT_CFG }; for (const k in SLOT_CFG) delete SLOT_CFG[k];   // M144: your own values, and no seat keeps a body from the last game's setup
  AV.body = Object.fromEntries(keys.map(k => [k, P[k]]));
  const b = PLAYER_PRESETS.balanced;
  for (const n of PLAYER_KEYS) P[n] = b[n];
  setQuick(b.accel); P.rateRebound = 75;
  Object.assign(P, { oppBuild: 'balanced', defPreset: 'custom', defHeight: b.plHeight, defWingspan: b.plWingspan, defWeight: b.plWeight, defStrength: b.rateStrength, defVertical: kitVertical(b), defBlock: b.rateBlock, defPerim: b.ratePerim, defRebound: 75 });
  rolesInit(); applyPlayerSize(); AV.buildNow = 'balanced';
}
// a scene that needs another build (it.build, a PLAYER_PRESETS name) gets it before its first frame; the next scene without one
// goes back to the standard (balanced) body. No scene but those with a build changes body (M45: the put-back air dunk is the Big build's).
function avSceneBuild(name) {
  const want = name || 'balanced'; if ((AV.buildNow || 'balanced') === want) return;
  const b = PLAYER_PRESETS[want]; for (const n of PLAYER_KEYS) P[n] = b[n]; setQuick(b.accel); rolesInit();
  if (CTX.att) { CTX.att.kit.off = pickKeys(OFF_KEYS); kitSize(CTX.att, 'off'); }   // the seat keeps its own body (src/players.js): give it this one
  applyPlayerSize(); AV.buildNow = want;
}
function avRestoreBody() { if (!AV.body) return; rolesSwap('home', true); Object.assign(SLOT_CFG, AV.slots); Object.assign(P, AV.body); AV.body = null; rolesInit(); applyPlayerSize(); }
function animViewOpen() {
  if (animView.open) return;
  if (watch.on) watchSet(false, true);
  if (typeof twoOn === 'function' && twoOn()) { P.teamSize = 1; teamSizeSet(1); }
  AV.saved = { ctrl: H1.ctrl, bot: H1.bot, shotClock: P.shotClock, foulsOn: P.foulsOn };
  avStandardBody(); P.shotClock = 0; P.foulsOn = false;   // a scenario is not a game: no shot clock, no whistles (a bump in a box-out stays a bump)
  mateSetOn(false, true); P.rulesMode = 'off'; defSetOn(false, true); rulesStart();
  H1.ctrl = 'bot'; H1.bot = AV.bot;
  animView.open = true; AV.azOff = AV.elOff = 0; AV.paused = false; AV.step = 0; AV.cp = null;
  avBuild(); avBegin(); avRender();
  log('ANIMVIEW', 'Opened');
}
function animViewClose() {
  if (!animView.open) return;
  animView.open = false; AV.gen = null;
  H1.ctrl = AV.saved ? AV.saved.ctrl : 'pad'; H1.bot = AV.saved ? AV.saved.bot : null; A1.botDefends = false;
  avRestoreBody();
  if (AV.saved) { P.shotClock = AV.saved.shotClock; P.foulsOn = AV.saved.foulsOn; }
  AV.pin = false; mateSetOn(false, true); P.rulesMode = 'off'; rulesStart();
  defSetOn(false, true); cancelAnimationFrame(AV.raf);
  AV.el.style.display = 'none'; document.body.classList.remove('av-on');
  log('ANIMVIEW', 'Closed');
  gameMenu.showTitle();
}
// the Tools row. Opening it replaces the game you are in, so from a game it asks first.
function animViewRow() {
  const go = () => { gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen(); };
  const base = { label: 'Animations', val: () => '›', off: () => net.role !== 'off', offWhy: 'Not while playing online. ',
    desc: () => 'Watch any move play out live: pick a camera and slow it down.' };
  if (gameMenu.title) return Object.assign(base, { action: go });
  return Object.assign(base, { head: 'This ends the current game.', sub: () => [{ label: 'Yes, open the animations', action: go }, { label: 'No, go back', action: () => gameMenu.back() }] });
}

/* ---------------- hooks for the frame loop ---------------- */
// How fast game time runs this frame, as a share of real time. 1 when the viewer is closed.
function animViewScale(dt) {
  if (!animView.open) return 1;
  if (AV.step > 0) { AV.step--; return (1 / P.hz) / Math.max(1e-6, dt * (P.timeScale || 1)); }
  return AV.paused ? 0 : AV.speed;
}
// A camera for the viewer, or null for the game's own. It follows the player (or the defender) and keeps its angle relative to him.
function animViewCam(dt) {
  if (!animView.open) return null;
  const c = AV.cam; if (c === 'game') return null;
  const it = avItem(), onDef = it && it.focus === 'def', cs = avCamOf(it);
  let tx, tz, az, el, dist;
  if (c === 'set' || c === 'top') {                  // a fixed camera on the court: nothing chases the players
    const H = HOOPS[0], sp = avSpot(cs.at[0], cs.at[1]), a = cs.az * Math.PI / 180;
    tx = sp.x; tz = sp.z; dist = cs.dist; el = cs.el;
    az = Math.atan2(-H.s * Math.cos(a), Math.sin(a));   // the angle round the target the camera sits at (0 = behind, looking at the rim)
    if (c === 'top') { el = 82; dist = cs.dist * 0.9; }
  } else {                                           // follow: trails the player (or the defender), angle fixed to his facing
    const g = onDef ? defGroup : player, yaw = onDef ? defGroup.rotation.y : player.rotation.y;
    if (!AV.cp) { AV.cp = new THREE.Vector3(g.position.x, 1, g.position.z); AV.hd = yaw; }
    const k = 1 - Math.exp(-9 * dt);
    AV.cp.x += (g.position.x - AV.cp.x) * k; AV.cp.z += (g.position.z - AV.cp.z) * k;
    let dh = yaw - AV.hd; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); AV.hd += dh * (1 - Math.exp(-3 * dt));
    tx = AV.cp.x; tz = AV.cp.z; az = AV.hd + Math.PI / 4; el = 18; dist = 5.5;
  }
  az += AV.azOff; el = Math.max(3, Math.min(88, el + AV.elOff)); dist *= AV.zoom;
  const e = el * Math.PI / 180;
  persp.position.set(tx + Math.sin(az) * Math.cos(e) * dist, 1.0 + Math.sin(e) * dist, tz + Math.cos(az) * Math.cos(e) * dist);
  persp.lookAt(tx, 1.0, tz);
  return persp;
}

/* ---------------- the screen ---------------- */
function avBuild() {
  for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) { for (const n in AV_PAD) { const b = g.buttons[AV_PAD[n]]; avPrev[n] = !!(b && b.pressed); } break; }   // the button that opened it does not also act here
  if (AV.el) { AV.el.style.display = 'block'; document.body.classList.add('av-on'); AV.raf = requestAnimationFrame(avPoll); return; }
  const el = AV.el = document.createElement('div'); el.id = 'animview'; document.body.appendChild(el);
  el.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('[data-a]') : null; if (!t) return;
    const a = t.dataset.a, v = t.dataset.v;
    if (a === 'item') { AV.idx = +v; avCamReset(false); avBegin(); } else if (a === 'cam') { AV.cam = v; avCamReset(false); } else if (a === 'camreset') avCamReset(true); else if (a === 'speed') AV.speed = +v;
    else if (a === 'pause') AV.paused = !AV.paused; else if (a === 'step') avStepOnce(); else if (a === 'loop') AV.loop = !AV.loop; else if (a === 'info') AV.info = !AV.info;
    else if (a === 'restart') avBegin(); else if (a === 'exit') return animViewClose();
    avRender();
  });
  // right-click and drag orbits the camera (the right stick does the same on the pad)
  let drag = null;
  addEventListener('contextmenu', e => { if (animView.open) e.preventDefault(); }, true);
  addEventListener('mousedown', e => { if (!animView.open || e.button !== 2 || (e.target.closest && e.target.closest('#animview aside, #animview footer'))) return; drag = { x: e.clientX, y: e.clientY }; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  addEventListener('mousemove', e => { if (!drag || !animView.open) return; AV.azOff -= (e.clientX - drag.x) * 0.008; AV.elOff += (e.clientY - drag.y) * 0.3; drag = { x: e.clientX, y: e.clientY }; }, true);
  addEventListener('mouseup', e => { if (e.button === 2) drag = null; }, true);
  addEventListener('wheel', e => { if (!animView.open || (e.target.closest && e.target.closest('#animview aside, #animview footer'))) return; AV.zoom = Math.max(0.35, Math.min(2.5, AV.zoom * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: true });
  document.body.classList.add('av-on'); AV.raf = requestAnimationFrame(avPoll);
}
// THE READOUT (I, or Options on the pad): what the game is doing this frame. The ball state, the phase of a move or shot in
// the air (the last named mark it has passed, from src/moves.js), the scenario's time and frame, and the game's own log lines.
const AV_QUIET = /^(ANIMVIEW|SYS|TUNE|WARN|BOT|BALL|PLAYER|STANCE|SNAP|PERF)$/, AV_CHATTER = /Hips open|Squared up|Plant:|Closely guarded/;
function avPhase() {
  const out = [], pd = ctl.pending;
  if (AV.tries > 1 || AV.failed) out.push((AV.failed ? 'gave up after ' : 'attempt ') + AV.tries + ' of ' + AV_TRIES);
  out.push('ball ' + ctl.state + (ctl.dead ? ' (dead)' : ctl.caught ? ' (caught, pivot foot)' : '') + (ctl.state === 'free' && ctl.incoming ? ' (a pass on its way)' : ''));
  if (pd) {
    const t = simTime - (pd.start != null ? pd.start : simTime - (pd.t || 0));
    let s = (pd.finish || pd.kind) + ' ' + t.toFixed(2) + ' s';
    const mv = pd.move;
    if (mv && mv.marks) {
      const names = Object.keys(mv.marks).sort((a, b) => mv.marks[a] - mv.marks[b]), at = names.filter(n => mv.marks[n] <= t), nx = names.find(n => mv.marks[n] > t);
      s += ', phase ' + (at.length ? at[at.length - 1] : 'start') + (nx ? ' (next ' + nx + ' at ' + mv.marks[nx].toFixed(2) + ')' : '') + ' of ' + mv.dur.toFixed(2) + ' s';
    } else if (pd.kind === 'shot' && !pd.finish && typeof shotReleaseTime === 'function') s += pd.held ? ', loading (meter ' + (pd.meter || 0).toFixed(2) + ')' : ', release at ' + shotReleaseTime(pd).toFixed(2) + ' s';
    out.push(s);
  }
  if (ctl.move) out.push('dribble move ' + ctl.move.type + ', ' + ctl.move.phase);
  if (ctl.pivot) out.push('pivot foot ' + (ctl.pivot.foot > 0 ? 'right' : ctl.pivot.foot < 0 ? 'left' : 'not picked yet'));
  else if (ctl.gather) out.push('gather: ' + (ctl.gather.first ? 'first step down, one more to stop' : 'steering the first step'));
  if (!pl.grounded) out.push('player in the air, vy ' + pl.vy.toFixed(1) + ' m/s');
  if (typeof rules !== 'undefined' && rules.on) out.push('rules ' + rules.phase + (rules.ft ? ', free throw ' + (rules.ft.total - rules.ft.left + 1) + ' of ' + rules.ft.total : ''));
  if (def.on && (def.boxing || def.posting)) out.push('defender ' + (def.boxing ? 'boxing out' : 'posting up'));
  return out;
}
function avReadout() {
  if (!AV.el) return; const el = AV.el.querySelector('.info'); if (!el) return;
  if (!AV.info) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  const lines = window.__log.lines().slice(-400).filter(l => parseFloat(l) >= AV.logT0 - 0.01 && !AV_QUIET.test(l.slice(10, 16).trim()) && !AV_CHATTER.test(l)).slice(-7);
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  el.innerHTML = '<b>t ' + (simTime - AV.t0).toFixed(2) + ' s · frame ' + AV.frames + '</b>' + avPhase().map(l => '<div>' + esc(l) + '</div>').join('') +
    '<hr>' + (lines.length ? lines.map(l => '<div class="ev">' + esc(l.slice(10).slice(0, 120)) + '</div>').join('') : '<div class="ev">no events yet</div>');
}
// back to the entry's own camera: no orbit, no zoom (a 'Reset camera' also leaves Follow, Top and Game)
function avCamReset(toSet) { AV.azOff = AV.elOff = 0; AV.zoom = 1; if (toSet) AV.cam = 'set'; }
function avStepOnce() { AV.paused = true; AV.step = 1; }
function avRender() {
  if (!AV.el) return;
  const items = animViewItems(); let group = '', list = '';
  items.forEach((it, i) => { if (it.group !== group) { group = it.group; list += '<h4>' + group + '</h4>'; } list += '<button data-a="item" data-v="' + i + '" class="' + (i === AV.idx ? 'on' : '') + '">' + it.label + '</button>'; });
  const it = avItem(), btn = (a, v, label, on) => '<button data-a="' + a + '"' + (v != null ? ' data-v="' + v + '"' : '') + (on ? ' class="on"' : '') + '>' + label + '</button>';
  AV.el.innerHTML = '<aside><header><b>Animations</b><button data-a="exit" title="Back to the main menu (Esc)">✕</button></header><div class="list">' + list + '</div></aside>' +
    '<div class="info"></div><footer><div class="now"><b>' + (it ? it.label : '') + '</b><span>' + (it && it.note || '') + '</span></div>' +
    '<div class="row"><span class="grp">' + AV_CAMS.map(c => btn('cam', c[0], c[1], AV.cam === c[0])).join('') + '</span>' +
    '<span class="grp">' + AV_SPEEDS.map(s => btn('speed', s, s + 'x', AV.speed === s)).join('') + '</span>' +
    '<span class="grp">' + btn('pause', null, AV.paused ? 'Play' : 'Pause', AV.paused) + btn('step', null, 'Step') + btn('loop', null, 'Loop', AV.loop) + btn('restart', null, 'Restart') + btn('info', null, 'Readout', AV.info) + btn('camreset', null, 'Reset camera') + '</span></div></footer>';
  const on = AV.el.querySelector('.list .on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
}
function avMove(d) { const n = animViewItems().length; AV.idx = (AV.idx + d + n) % n; avCamReset(false); avBegin(); avRender(); }
function avCycle(arr, cur, d) { const i = arr.indexOf(cur); return arr[(i + d + arr.length) % arr.length]; }
function avKey(k) {
  if (k === 'up') avMove(-1); else if (k === 'down') avMove(1);
  else if (k === 'slower') AV.speed = avCycle(AV_SPEEDS, AV.speed, -1); else if (k === 'faster') AV.speed = avCycle(AV_SPEEDS, AV.speed, 1);
  else if (k === 'camL') AV.cam = avCycle(AV_CAMS.map(c => c[0]), AV.cam, -1); else if (k === 'camR') AV.cam = avCycle(AV_CAMS.map(c => c[0]), AV.cam, 1);
  else if (k === 'pause') AV.paused = !AV.paused; else if (k === 'step') avStepOnce(); else if (k === 'camreset') avCamReset(true); else if (k === 'loop') AV.loop = !AV.loop; else if (k === 'info') AV.info = !AV.info;
  else if (k === 'restart') avBegin(); else if (k === 'exit') return animViewClose();
  avRender();
}
if (typeof addEventListener === 'function') {
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'slower', KeyA: 'slower', ArrowRight: 'faster', KeyD: 'faster', KeyQ: 'camL', KeyE: 'camR', KeyC: 'camR', Space: 'pause', Period: 'step', KeyL: 'loop', KeyZ: 'camreset', KeyI: 'info', Enter: 'restart', KeyR: 'restart', Escape: 'exit', Backspace: 'exit' };
  addEventListener('keydown', e => {
    if (!animView.open) return;
    const k = KEYS[e.code]; if (!k) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat || k === 'up' || k === 'down') avKey(k);
  }, true);
}
// the pad: d-pad up/down the list, left/right speed, L1/R1 camera, Square pause, Triangle step, Cross restart, Select loop, Options readout, right stick orbits the camera, L2/R2 zoom, R3 resets it, Circle exit
const AV_PAD = { restart: 0, exit: 1, pause: 2, step: 3, camL: 4, camR: 5, loop: 8, info: 9, camreset: 11, up: 12, down: 13, slower: 14, faster: 15 };
const avPrev = {}; let avHeld = { dir: null, next: 0 };
function avPoll() {
  if (!animView.open) return;
  AV.raf = requestAnimationFrame(avPoll);
  avReadout();
  const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(x => x && x.connected); if (!g) return;
  const now0 = performance.now(), dt = Math.min(0.1, (now0 - (avPoll.t || now0)) / 1000); avPoll.t = now0;
  const rx = g.axes[2] || 0, ry = g.axes[3] || 0;   // the right stick orbits the camera
  if (Math.abs(rx) > 0.2) AV.azOff -= rx * dt * 2.2;
  if (Math.abs(ry) > 0.2) AV.elOff += ry * dt * 45;
  const lt = g.buttons[6] ? g.buttons[6].value : 0, rt = g.buttons[7] ? g.buttons[7].value : 0;   // L2 zooms out, R2 zooms in
  if (lt > 0.1 || rt > 0.1) AV.zoom = Math.max(0.3, Math.min(3, AV.zoom * Math.exp((lt - rt) * dt * 1.6)));
  const down = {}; for (const n in AV_PAD) { const b = g.buttons[AV_PAD[n]]; down[n] = !!(b && b.pressed); }
  const ay = g.axes[1] || 0, ax = g.axes[0] || 0;
  if (Math.abs(ay) > Math.abs(ax)) { if (ay < -0.55) down.up = true; if (ay > 0.55) down.down = true; } else { if (ax < -0.55) down.slower = true; if (ax > 0.55) down.faster = true; }
  const now = performance.now();
  for (const n in AV_PAD) {
    if (down[n] && !avPrev[n]) { avKey(n); if (n === 'up' || n === 'down') avHeld = { dir: n, next: now + 380 }; }
    else if (down[n] && avHeld.dir === n && now >= avHeld.next) { avHeld.next = now + 140; avKey(n); }
    avPrev[n] = down[n];
  }
}
