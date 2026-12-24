// anim.js: Procedural locomotion animation base: idle, walk, jog, sprint, backpedal, defensive slide, jump take-off,
// air and landing, and arm motion, all driven by the real physics velocity and stance. Visual only.
'use strict';

/* ============================================================
   LOCOMOTION ANIMATION
   Each frame, updateAnim() builds a pose for you ('player'), the teammate ('mate') and the defender ('def') from what
   the physics is doing: speed and direction of travel, stance, grounded or in the air, the ball. animPose(who) returns
   it for the skeleton to draw (src/skeleton.js solves the leg and arm IK).

   VISUAL ONLY. This file reads game state and never writes it. It runs from frame(), never from stepPhysics(), and never
   draws random numbers, so the headless sim and the regression baseline cannot change because of it. Its values live in
   AP (not P), saved under their own key, so the baseline's tuning line stays the same too.

   POSE FORMAT. The character's local frame, the same as player / mateGroup / defGroup: origin on the floor under the
   body, +z forward (facing), +y up, +x the character's LEFT. Metres and radians.
     pelvis {x,y,z}         hip centre
     hipYaw                 pelvis twist about +y (positive turns the front toward +x, the left)
     torsoPitch             lean forward (+) or back (-) from the hips
     torsoRoll              side lean: positive tips the top of the torso to the character's RIGHT (-x), as skeleton.js reads it
     torsoYaw               chest twist against the hips, same sign as hipYaw
     headYaw                head turn against the chest, same sign as hipYaw
     footL, footR {x,y,z}   foot targets under the ankle: y = 0 when planted (the skeleton adds its ankle height)
     kneeL, kneeR {x,y,z}   knee pole hints (where the knee points)
     handL, handR {x,y,z}   wrist targets for the default arm pose; the reach (handTargets) and the ball hand override them
     handWL, handWR         0..1 how much the pose wants its own hand target (1 = use it)
     elbowL, elbowR {x,y,z} elbow pole hints
     gait                   label for debugging: idle | walk | jog | sprint | backpedal | slide | air | land
   ============================================================ */
const ANIM_DEFAULTS = {
  animOn: true,          // build poses at all
  animStride: 1,         // step length scale: longer steps mean a slower cadence at the same speed
  animBob: 1,            // up-and-down bounce of the hips per step
  animLean: 1,           // lean into acceleration, speed and turns
  animSwing: 1,          // arm swing
  animCrouch: 1,         // how low the defensive and protect stances sit
  animLandDip: 1,        // knee bend on landing
  animPGBank: 10,       // planted gait: the most the trunk banks into a held turn, degrees
  animPGFarDrop: 0.06,  // planted gait: a planted foot needing the hips more than this share of height lower to reach is stepped instead
  swingClear: 1,         // M109, planted gait: 1 = a swinging foot stays off the floor until it lands and comes straight down on its spot; 0 = it hangs from the hips as they are, and drags when they are low
  gatherSteps: 1,        // M68, planted gait: 1 = a layup's or dunk's gather takes its last two steps (penultimate, plant), each onto a spot fixed as the foot lifts, the plant foot down before the take-off; 0 = the running stride runs on through it
  shoulderKeep: 1,       // M204: 1 = with a hand up the shoulder rises no more than a real one and the body stretches for the rest (src/skeleton.js skelStretch); 0 = the shoulder makes up all that the stance took off, clear of the body
  shotBody: 1,           // M157, planted gait: 1 = the jump shot's pose is worked out for the body that is drawn (its own arms, hips and shoulders); 0 = with the stick figure's lengths
  animPelvisRate: 2.5,   // m/s the hips may rise or sink while grounded (a hard stop's trailing foot would otherwise drop them 14 cm in a frame)
  animCrossHip: 1.3,     // rad the hips open toward travel in a crossover step (shoulders stay square)
  animClassic: true,     // the gait in play: feet swung under the body on a stride wheel. false runs the shelved world-planted stride gait (PR 215), which has no UI (its arm swing looked like karate chops; see docs/movement-animation.md)
  animPlantDrop: 1,      // how far the hips sink while a foot is planted for a cut
  animPGSwing: 0.85,     // planted gait: share of the sandbox's arm swing (CJ, 16 Dec: "the arms swing WAY too much"; 1 = the sandbox's). With the swing centred back (T30 step D): a jog swings about 20 deg forward and 40 back, so the hand passes the hip
  animTurnRate: 800,     // deg/s: the fastest the drawn body turns with the planted gait (a fast spin move is about 360 deg in 0.45 s [est.]); the game's facing can turn faster
  animGait: 'planted',   // the gait in play: 'classic' (feet swung under the body) or 'planted' (feet fixed on the floor while down, from the motion sandbox, T30)
  animStartAccel: 7.4,   // m/s² of speeding up at which the planted gait's steps are fully the quick, short steps of a hard start (sandbox: top speed / 1.15 s)
  animPreview: false     // draw the pose as a thin stick figure (for tuning without the skeleton)
};
const AP = { ...ANIM_DEFAULTS };
const ANIM_STORE = 'zball.anim.v1';
try { Object.assign(AP, JSON.parse(localStorage.getItem(ANIM_STORE) || '{}')); } catch (e) {}
AP.animClassic = true;   // an old saved 'Classic gait: off' must not bring the shelved gait back
const animSave = () => { try { const d = {}; for (const k in ANIM_DEFAULTS) if (AP[k] !== ANIM_DEFAULTS[k]) d[k] = AP[k]; localStorage.setItem(ANIM_STORE, JSON.stringify(d)); } catch (e) {} };

const animClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const animSmooth = (a, b, x) => { const t = animClamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const animLerp = (a, b, t) => a + (b - a) * t;
const animDamp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));   // frame-rate independent ease
const animWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const v3 = (x = 0, y = 0, z = 0) => ({ x, y, z });

function animNewState() {
  return {
    phase: 0, hipBase: 0, cross: 0, zone: 'run', plant: null, kick: false, vx: 0, vz: 0, ax: 0, az: 0, sp: 0, k: 0, air: false, airT: 0, takeoffVy: 0, lastVy: 0,
    landT: 9, landDepth: 0, crouch: 0, width: 0, lean: 0, roll: 0, back: 0, slide: 0, headYaw: 0, lastYaw: null,
    pose: { pelvis: v3(), hipYaw: 0, torsoPitch: 0, torsoRoll: 0, torsoYaw: 0, headYaw: 0, footL: v3(), footR: v3(), kneeL: v3(), kneeR: v3(),
      handL: v3(), handR: v3(), handWL: 1, handWR: 1, elbowL: v3(), elbowR: v3(), gait: 'idle' }
  };
}
let ANIM = { player: animNewState(), mate: animNewState(), def: animNewState() };   // src/players.js binds this to the players of the current matchup
// leg and foot lengths: the new body's when the planted gait draws it (src/sbody.js), the stick skeleton's otherwise
const animKB = H => typeof sbOn === 'function' && sbOn() ? sbSkel(H, H * 1.06) : skelBuild(H, H * 1.04);
function animPose(who) { return AP.animOn && ANIM[who] ? ANIM[who].pose : null; }

// World point to a character's local frame (x left, z forward), feet at y = 0.
function animToLocal(p, o, yaw) {
  const dx = p.x - o.x, dz = p.z - o.z, s = Math.sin(yaw), c = Math.cos(yaw);
  return v3(dx * c - dz * s, p.y - o.y, dx * s + dz * c);
}
function animToWorld(p, o, yaw) {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return v3(o.x + p.x * c + p.z * s, o.y + p.y, o.z - p.x * s + p.z * c);
}

/* What each character is doing, read from the game (never written). o = feet on the floor, world. */
function animDrive(who, a, hp) {   // hp: for 'help', the help seat to drive (5v5's extra seats, src/five.js); CTX.help when not given
  if (who === 'player') {
    const pp = player.position, pend = ctl.pending;
    return {
      o: v3(pp.x, pp.y - PLFEET, pp.z), yaw: player.rotation.y, vx: pl.vx, vz: pl.vz, vy: pl.vy, grounded: pl.grounded, H: P.plHeight,
      slideMax: P.moveSide * P.jogSpeed * P.dribbleSpeedMult + 0.3, open: !!stance.open,
      crouch: stance.mode === 'protect' ? 0.8 : (stance.mode === 'square' || stance.mode === 'defend') && !stance.open ? 1 : 0,
      sprint: stance.mode === 'sprint', planted: (pl.plantT || 0) > 0, shotDip: shotPose().dip, shotMax: shotPose().max, shot: shotAnim(),
      ball: ctl.state === 'held' || ctl.state === 'dribble' || !!pend ? ctl.state : null, hand: stance.hand, shootHand: P.shootHand < 0 ? -1 : 1,
      ballHand: ctl.state === 'held' || ctl.state === 'dribble' || pend || (shotAnim() && ctl.lastRelease && simTime - ctl.lastRelease.t < P.followThrough) ? playerHandPos(pp, player.rotation.y, ballMesh.position) : null,
      guarded: def.on && def.guarding === 'you', defending: stance.mode === 'defend', armUp: typeof pdef !== 'undefined' && pdef.armUp,
      wish: (() => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), x = frameInput.x || 0, y = frameInput.y || 0, wx = -fz * x + fx * y, wz = fx * x + fz * y, m = Math.hypot(wx, wz); return m > 0.2 ? { x: wx / m, z: wz / m } : null; })(),   // where the stick steers, in the world (as stepPlayer reads it)
      pivot: pl.finGather && pgGatherOn() ? null : animPivot(), gather: pl.finGather ? { u: Math.max(0, Math.min(1, pl.finGather.t / pl.finGather.dur)), depth: pl.finGather.depth, t: pl.finGather.t, dur: pl.finGather.dur, vx0: pl.finGather.vx0, vz0: pl.finGather.vz0, yaw: pl.finGather.yaw, brake: P.finGatherBrake, hold: pl.finGather.hold || 0 } : null   // the two steps before a finish (src/finishing.js)
    };
  }
  if (who === 'mate') {
    const has = ctl.state === 'mate';
    return { o: v3(mateGroup.position.x, mate.jy, mateGroup.position.z), yaw: mateGroup.rotation.y, vx: mate.vx, vz: mate.vz, vy: mate.jy > 0 ? mate.jvy : 0, grounded: !(mate.jy > 0), H: bodySize(CTX.off).h, slideMax: 0, open: false,
      crouch: 0, sprint: false, planted: false, shotDip: false, ball: has ? 'held' : null, hand: 1,
      ballHand: has || (mate.receiving && !(typeof skelOutOn === 'function' && skelOutOn())) ? v3(mateHand.position.x, mateHand.position.y, mateHand.position.z) : null };   // M169: with his hands out for the pass (src/skeleton.js skelOut) they are not at his waist first
  }
  if (who === 'help') {   // 2v2: the help defender, guarding the off-ball attacker. A light athletic stance, not the on-ball defender's deep one.
    const hs = hp || CTX.help, h = hs.h;
    return { o: v3(h.x, h.jy, h.z), yaw: h.yaw, vx: h.vx, vz: h.vz, vy: h.jy > 0 ? h.jvy : 0, grounded: !(h.jy > 0), H: bodySize(hs).h, slideMax: P.defSide * P.defSpeed + 0.3, open: h.open !== false,
      crouch: h.crouch ?? 0.4, sprint: h.open !== false && Math.hypot(h.vx, h.vz) > P.jogSpeed, planted: false, shotDip: false, ball: null, hand: 1, ballHand: null, defending: false };
  }
  // defender
  const up = defArmUp(), o = v3(defGroup.position.x, defGroup.position.y, defGroup.position.z), yaw = defGroup.rotation.y;
  let raised = null;
  if (up) { const arm = defArmAt(o.x, o.y, o.z, yaw), L = Math.hypot(arm.b.x - arm.a.x, arm.b.y - arm.a.y, arm.b.z - arm.a.z) || 1, k = 0.1 / L;
    raised = v3(arm.b.x - (arm.b.x - arm.a.x) * k, arm.b.y - (arm.b.y - arm.a.y) * k, arm.b.z - (arm.b.z - arm.a.z) * k); }   // wrist a hand-length below the fingertips
  return { o, yaw, vx: def.vx, vz: def.vz, vy: def.vy, grounded: def.grounded, H: P.defHeight, crouch: def.stance === 'open' ? 0 : defCrouch(o), slideMax: defSlideShare() * P.defSpeed + 0.3, open: def.stance === 'open',
    sprint: def.stance === 'open' && Math.hypot(def.vx, def.vz) > P.jogSpeed, planted: (def.plantT || 0) > 0, shotDip: false, ball: null, hand: 1,
    ballHand: null, raised, defending: true, low: def.l2Low > 0 };
}

// The planted foot of the player with a dead ball (src/pivot.js): the pivot foot, or during the gather the first foot
// down. { foot: +1 right | -1 left, x, z } in the world, or null.
function animPivot() {
  if (typeof footBound !== 'function' || !footBound() || !pl.grounded) return null;
  if (ctl.pivot && ctl.pivot.foot) return ctl.pivot;
  const g = ctl.gather;
  return g && g.first ? { foot: g.first, x: g.x, z: g.z } : null;
}
// A ring on the floor round the planted pivot foot, so it reads at a glance from the game camera. Made at load: nothing
// is created while the game runs.
const pivotMark = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.14, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false }));
pivotMark.rotation.x = -Math.PI / 2; pivotMark.renderOrder = 2; pivotMark.visible = false; scene.add(pivotMark);

// How deep the on-ball defender sits. Guarding a handler close by, the full stance; in 2v2, with the handler more than a few
// metres off (the other team has swung the ball away), an upright athletic stance. Visual only.
function defCrouch(o) {
  if (typeof twoOn !== 'function' || !twoOn()) return 1;
  const a = playerBody.translation(), d = Math.hypot(a.x - o.x, a.z - o.z);
  return animLerp(1, 0.4, animSmooth(P.stanceRange + 0.5, P.stanceRange + 2.5, d));
}

/* ============================================================
   THE PLANTED GAIT (T30, ported from the motion sandbox, tools/anim-sandbox). Chosen with AP.animGait = 'planted'; the classic gait
   stays the default until CJ has compared the two.
   Each foot is either PLANTED, fixed on the floor in the world so it never moves while the body passes over it, or SWINGING to a
   landing spot predicted from the game's own velocity. The step clock runs on time, at a cadence from measured gait laws (walking and
   running are separate gaits that switch at Froude number 0.45), so step length grows with speed as it does in people. The game
   still moves the body: this only chooses where and when the feet go down (docs/movement-animation.md, ground rules).
   Sources: tools/anim-sandbox/zball-research-all-briefs.md, motion brief 1 (gait laws, running leg curves) and brief 2 (stops,
   capture point). Values marked [est.] in the sandbox are estimates there too.
   ============================================================ */
// Second-order dynamics (the sandbox's SO, after t3ssel8r): f speed in Hz, z damping (under 1 overshoots), r initial response.
function animSO(f, z, r, x) { return { f, z, r, y: x, yd: 0, xp: x }; }
function animSOStep(o, dt, x) {
  if (dt <= 0) return o.y;
  const w = 2 * Math.PI * o.f, k1 = o.z / (Math.PI * o.f), k2 = 1 / (w * w), k3 = o.r * o.z / w, xd = (x - o.xp) / dt; o.xp = x;
  const k2s = Math.max(k2, dt * dt / 2 + dt * k1 / 2, dt * k1);
  o.y += dt * o.yd; o.yd += dt * (x + k3 * xd - o.y - k1 * o.yd) / k2s; return o.y;
}
// Spring-mass running bounce for one step (sandbox slipY; brief 1). psi: 0 at touchdown to 1 at the next; Ts: step time; sf: share of the
// step on the ground. On the ground a half-sine push that averages out to body weight over the step; off the ground a pure gravity arc.
function animSlipY(psi, Ts, sf) {
  const g = 9.81, Tc = Math.min(sf, 0.98) * Ts, Tf = Ts - Tc, v0 = g * Tf / 2, A = Math.PI * g * Ts / (2 * Tc), t = psi * Ts;
  if (t < Tc) return -v0 * t + A * (Tc / Math.PI) * (t - (Tc / Math.PI) * Math.sin(Math.PI * t / Tc)) - g * t * t / 2;
  const u = t - Tc; return v0 * u - g * u * u / 2;
}
// M109: a swinging foot the leg cannot reach on the floor comes up off it (the leg swings straight from the hip), up to about 6% of height, before it is pulled in.
function pgPeel(S, side, f, hipY, h2, L, kb) { const F = S.pf && S.pf[side > 0 ? 0 : 1]; if (AP.swingClear > 0 && F && F.st === 'swing' && h2 < L * L) f.y = Math.max(f.y, Math.min(0.13 * L, hipY - kb.ankleY - Math.sqrt(L * L - h2))); }
const pgGatherOn = () => AP.gatherSteps > 0 && AP.animGait === 'planted';
const animPGCrossed = (a, b, t) => b >= a ? (a < t && b >= t) : (a < t || b >= t);   // did a phase going a -> b (mod 1) pass t
// Cadence and duty factor. f: steps per second, d: share of a stride each foot is down, T = 2 / f: one stride.
// Walking: f* = 0.82 v*^0.43, DF = 0.67 - 0.13 Fr. Running: f* = 0.744 + 0.068 v* + 0.0407 v*^2, DF = Tc f / 2 with contact
// Tc = 0.626 v^-0.775 sqrt(L / 0.93). Hard starts run from the first step with quick, short steps (about 4.6 steps a second,
// contact about 0.17 s; Standing and Maulder 2017), fading to the steady laws as the acceleration fades.
function animPGParams(S, sp, aF, L, slide, dt) {
  const g = 9.81, w0 = Math.sqrt(g / L), vs = sp / Math.sqrt(g * L), vT = 0.67 * Math.sqrt(g * L);
  if (!S.pgRun && sp > vT) S.pgRun = true; else if (S.pgRun && sp < vT - 0.08) S.pgRun = false;
  const fW = Math.max(1.2, 0.82 * Math.pow(Math.max(vs, 1e-3), 0.43) * w0), dW = animClamp(0.67 - 0.13 * vs * vs, 0.55, 0.75);
  const fR = (0.744 + 0.068 * vs + 0.0407 * vs * vs) * w0, Tc = 0.626 * Math.pow(Math.max(sp, 1), -0.775) * Math.sqrt(L / 0.93), dR = animClamp(Tc * fR / 2, 0.2, 0.45);
  const w = Math.pow(animClamp(aF / AP.animStartAccel, 0, 1), 1.5);   // how hard the body is speeding up, 0 to 1
  if (w > 0.3 && slide < 0.5) S.pgRun = true;
  const rate = animLerp(fW, fR, S.pgRunW || 0);
  S.pgRunW = animClamp((S.pgRunW || 0) + (S.pgRun ? 1 : -1) * dt * rate, 0, 1);   // walk and run poses cross-fade over about a step
  const run = S.pgRunW;
  let f = animLerp(fW, fR, run), du = animLerp(dW, dR, run);
  const fS = 4.6 * Math.sqrt(0.972 / L); f = animLerp(f, fS, w * run); du = animLerp(du, animClamp(0.17 * f / 2, 0.25, 0.45), w * run);
  if (slide > 0.5) { f = 2.6 + 0.55 * sp; du = 0.55; }   // a defensive slide: quick, short push steps, feet down more than half the time [est.]
  f /= AP.animStride;
  return { f, d: du, T: 2 / f, run };
}
// Running leg in swing (brief 1 section 11; Clark 2020): thigh angle from vertical, back 0.020v + 0.367 at toe-off, forward peak
// 0.102v + 0.273, touchdown 0.033v + 0.335; knee about 0.5 rad at toe-off, peak 140 - 72 e^(-(v - 1.5) / 2.2) degrees early in swing
// (the heel comes up under the hips), about 0.3 rad at touchdown. t: 0 at lift-off, 1 at touchdown.
function animRunLeg(v, t) {
  const ce = (a, b, u) => a + (b - a) * (1 - Math.cos(Math.PI * animClamp(u, 0, 1))) / 2;
  const thB = -(0.020 * v + 0.367), thF = 0.102 * v + 0.273, thTD = 0.033 * v + 0.335, Pk = (140 - 72 * Math.exp(-(v - 1.5) / 2.2)) * Math.PI / 180;
  return { th: t < 0.7 ? ce(thB, thF, t / 0.7) : ce(thF, thTD, (t - 0.7) / 0.3), kn: t < 0.35 ? ce(0.5, Pk, t / 0.35) : ce(Pk, 0.3, (t - 0.35) / 0.65), thTD, knTD: 0.3 };
}
/* THE GATHER'S LAST TWO STEPS (M68, AP.gatherSteps). A layup or dunk knows when it leaves the floor (the gather's own clock, src/finishing.js) and where the
   body will be until then (the run, braked as stepFinishGather brakes it), so its feet are planned from the take-off back, not from the running stride:
     plant        the last foot down. It lands pgPlantC before the take-off at the most, sooner when the body would carry past what the leg reaches, on a spot
                  that the body passes over: ahead of the hips as it lands, behind them as it pushes off. It stays there until the take-off.
     penultimate  the foot before it: the one already down if the leg still reaches it until about when the plant foot lands, else the one nearest its landing.
   Each spot is fixed as the foot's swing starts. The penultimate foot then comes through low as the plant foot takes the weight.
   Pure geometry: the gather's time, speed and take-off are the game's and are only read. R: seconds left to the take-off. */
const pgPlantC = 0.4;   // the plant foot's contact as a share of the gather (0.13 s of a 0.34 s gather: a running one-leg take-off's contact is about 0.12 to 0.2 s [est.])
function animPGGatherCtx(d, kb, H, run) {
  const G = d.gather, R = G.dur - G.t, v0 = Math.hypot(G.vx0, G.vz0), ux = v0 > 1e-3 ? G.vx0 / v0 : Math.sin(G.yaw), uz = v0 > 1e-3 ? G.vz0 / v0 : Math.cos(G.yaw);
  const I = t => { const u = animClamp((t / G.dur - G.hold) / (1 - G.hold), 0, 1); return t - (t > 0 ? G.brake * G.dur * (1 - G.hold) * (u * u * u - 0.5 * u * u * u * u) : 0); };   // the run's path with the gather's braking taken off (1 - brake x smoothstep, integrated)
  const trav = s => v0 * (I(G.t + s) - I(G.t)), legL = (kb.thigh + kb.shin) * 0.97, stand = kb.D ? kb.D.stand : 0.5 * H, Lf = kb.footLen * 0.75, hb = kb.ankleY * 0.6;
  const up = s => stand - 0.014 * H * run - G.depth * H * animSmooth(0, 1, (G.t + s) / G.dur) + 0.01 * H - kb.ankleY;   // the hips over the ankle, s from now (a centimetre or two high: their bounce)
  const fore = s => Math.sqrt(Math.max(0, legL * legL - up(s) ** 2));                                                  // how far ahead of the hips a flat foot is reached,
  const back = s => { const a = 0.6, h = up(s) - (Lf * Math.sin(a) + hb * Math.cos(a) - hb); return Math.sqrt(Math.max(0, legL * legL - h * h)) + Lf - (Lf * Math.cos(a) - hb * Math.sin(a)); };   // and how far behind them one rolled onto its ball
  return { G, R, v0, ux, uz, I, trav, fore, back, lx: Math.cos(G.yaw), lz: -Math.sin(G.yaw) };
}
function animPGGatherSpot(d, c, side, width, s, ahead) { const m = c.trav(s) + ahead; return { x: d.o.x + c.ux * m + c.lx * side * width, z: d.o.z + c.uz * m + c.lz * side * width, yaw: c.G.yaw + side * 0.12 }; }
// Who steps when: { A, B: foot index of the penultimate and the plant foot (A null: no step needed), rA, rB: the take-off clock (R) at which each lands }
// M147 (finStride): the gather is two whole strides, so the feet are two whole steps: from the last foot that came down before it, to the penultimate foot, to the
// plant foot, which lands a running step's contact before the take-off (half of one step: 0.126 of 0.251 s). Wherever in the running stride the ball was picked up, the
// penultimate foot lands about half way between the two, so neither step is a short one.
function animPGStridePlan(S, d, c) {
  const pf = S.pf, R = c.R, vE = Math.max(0.1, c.v0 * (1 - c.G.brake)), con = Math.min(0.25 * c.G.dur, 0.85 * (c.fore(R) + c.back(R)) / vE), tP = R - con, left = F => Math.max(0, 1 - F.t) * F.dur;
  const down = [0, 1].filter(i => pf[i].st === 'plant'), at = F => ((F.dx ?? F.x) - d.o.x) * c.ux + ((F.dz ?? F.z) - d.o.z) * c.uz;
  const A = down.length === 1 ? 1 - down[0] : down.length ? (at(pf[0]) >= at(pf[1]) ? 1 : 0) : left(pf[0]) <= left(pf[1]) ? 0 : 1, F = pf[A], B = pf[1 - A];
  const t0 = Math.max(-c.G.dur, Math.max(F.tdT, B.tdT) - S.pgT);   // when the last foot came down; the first step the longer one (1.16 to 1)
  let tA = animClamp(t0 + 0.54 * (tP - t0), 0.06, tP - 0.1);
  if (F.st === 'swing' && F.down) { tA = left(F); F.p0 = null; }                                         // over its spot: it lands as the stride had it (M125)
  return { A, B: 1 - A, rA: R - tA, rB: R - tP, bLift: R - Math.max(0, Math.min(tA, tP - 0.2)) };
}
function animPGGatherPlan(S, d, c) {
  if (c.G.hold > 0 && c.trav(c.R) > 0.8 && c.R > 0.36) return animPGStridePlan(S, d, c);   // a cut-down gather (no room for two strides) and a slow one step as before
  const { R, v0 } = c, pf = S.pf, at = F => ((F.dx ?? F.x) - d.o.x) * c.ux + ((F.dz ?? F.z) - d.o.z) * c.uz;
  if (c.trav(R) < 0.15) return { still: true };                                   // from a standstill there is nowhere to step: up from both feet
  const vE = Math.max(0.1, v0 * (1 - c.G.brake)), con = Math.min(pgPlantC * c.G.dur, 0.85 * (c.fore(R) + c.back(R)) / vE);
  const tP = Math.max(Math.min(0.08, 0.5 * R), R - con), down = [0, 1].filter(i => pf[i].st === 'plant'), left = F => Math.max(0, 1 - F.t) * F.dur;
  let A, tA = 0;
  if (down.length === 2) A = at(pf[0]) >= at(pf[1]) ? 0 : 1;                      // both down: the front foot holds, the rear one steps through
  else if (down.length === 1) { const hold = (at(pf[down[0]]) + c.back(0)) / Math.max(0.1, v0); A = hold >= tP - 0.1 || tP < 0.2 ? down[0] : 1 - down[0]; }
  else A = left(pf[0]) <= left(pf[1]) ? 0 : 1;                                    // both in the air: the one nearer its landing comes down first
  if (pf[A].st === 'swing' && (pf[A].down || left(pf[A]) <= 0.05)) { tA = left(pf[A]); pf[A].p0 = null; }   // all but down: it lands as the stride had it
  else if (pf[A].st !== 'plant') tA = Math.max(Math.min(0.06, 0.5 * tP), Math.min(left(pf[A]), tP - 0.13));
  return { A, B: 1 - A, rA: R - tA, rB: R - tP, bLift: R - Math.max(0, Math.min(tA, tP - 0.24)) };
}
// The feet. g: { sp eased speed, aF acceleration along travel, slide, back, k, width, hipYaw, kb skeleton lengths, H, pv pivot on }.
// Each foot has a place and a direction on the floor (x, z, yaw in the world) and an angle (pitch, + toes up). Returns the two feet in
// the character's local frame (left, right) with their local yaw and pitch, and the duty factor for the hips' bounce.
function animPGFeet(S, d, dt, g) {
  const { kb, H, width } = g, L = kb.ankleY + kb.thigh + kb.shin, yaw = d.yaw + g.hipYaw;
  const lx = Math.cos(yaw), lz = -Math.sin(yaw), fx = Math.sin(d.yaw), fz = Math.cos(d.yaw);   // the hips' left and the body's front, in the world
  const Lf = kb.footLen * 0.75, hb = kb.ankleY * 0.6;   // ankle to the ball of the foot, as the skeleton draws it: Lf forward, hb down
  const home = side => ({ x: d.o.x + lx * side * width + fx * 0.02 * H, z: d.o.z + lz * side * width + fz * 0.02 * H, yaw: yaw + side * 0.12 });   // toes out a little
  S.pgT = (S.pgT || 0) + dt;
  if (!S.pf) { S.pf = [1, -1].map(side => { const h = home(side); return { side, st: 'plant', x: h.x, z: h.z, y: 0, yaw: h.yaw, pitch: 0, t: 0, dur: 0.3, fx: h.x, fz: h.z, fy: 0, fyaw: h.yaw, fp: 0, h: 0, prevP: 0, tdT: S.pgT, idle: false }; }); S.pgLastLift = S.pgT; }
  const gp = animPGParams(S, g.sp, g.aF, L, g.slide, dt), T = gp.T;
  const vx = d.vx, vz = d.vz, vs = Math.hypot(vx, vz), ux = vs > 1e-3 ? vx / vs : fx, uz = vs > 1e-3 ? vz / vs : fz;
  const out = (roll) => {
    const feet = [], fyaw = [], fpitch = [];
    S.pf.forEach((F, i) => {
      let x = F.x, y = F.y, z = F.z, pitch = F.pitch;
      const a = roll ? roll[i] : 0;
      if (a > 0) {                                        // rolled onto the ball of the foot: the ball stays put, the heel and ankle come up
        const bx = F.x + Math.sin(F.yaw) * Lf, bz = F.z + Math.cos(F.yaw) * Lf, back = Lf * Math.cos(a) - hb * Math.sin(a);
        x = bx - Math.sin(F.yaw) * back; z = bz - Math.cos(F.yaw) * back; y = Lf * Math.sin(a) + hb * Math.cos(a) - hb; pitch = -a;
      }
      F.dx = x; F.dz = z; F.dy = y; F.dp = pitch;   // where the foot was drawn (rolled onto its ball or not): a swing starts from there
      feet.push(animToLocal(v3(x, d.o.y + y, z), d.o, d.yaw)); fyaw.push(animWrap(F.yaw - d.yaw)); fpitch.push(pitch);
    });
    S.pgOut = feet.map(f => animToWorld(f, d.o, d.yaw));   // what the gait drew, so the sync can tell another layer's change from its own roll
    return { feet, yaw: fyaw, pitch: fpitch, duty: gp.d, gp };
  };
  if (!d.grounded || S.air) { if (S.gs) { S.gs = null; S.pgMove = false; for (const F of S.pf) F.gs = null; } S.pgAir = true; return out(); }   // in the air the jump's legs take over (animStep)
  if (S.pgAir) {   // landed: both feet down where they were last drawn in the air (the jump shot's capture feet too: going to the gait's own spots jumped them 20 cm, CJ's bug log), easing onto the floor; stepping restarts like a start (the rear foot first)
    S.pgAir = false;
    S.pf.forEach((F, i) => { const w = S.pgDrawn && S.pgDrawn[i]; if (w) { F.x = w.x; F.z = w.z; F.y = Math.max(0, Math.min(0.25 * H, w.y - d.o.y)); } else F.y = 0; F.st = 'plant'; F.pitch = 0; F.tdT = S.pgT; F.dx = F.dz = F.dy = F.dp = undefined; });
    S.kick = true; S.pgMove = false; S.pgCool = 0.45;   // standing after a landing: the feet stay put a moment before any step to square up (it stepped on the landing frame)
  }
  for (const F of S.pf) if (F.st === 'plant' && F.y > 0) F.y = F.y < 0.003 ? 0 : animDamp(F.y, 0, 35, dt);   // a foot that came down above the floor settles in about 0.08 s   // landed: both feet down where they reached, and stepping restarts like a start (the rear foot first)
  const gc = d.gather && pgGatherOn() ? animPGGatherCtx(d, kb, H, gp.run) : null;   // M68: the gather's clock and the body's path to the take-off
  if (S.gs && !gc) {   // the gather was called off on the floor: the step in progress lands on its own time and the stride starts again
    for (const F of S.pf) { if (F.gs && F.st === 'swing') { F.t = 0; F.dur = 0.12; F.p0 = null; F.tgFix = F.down = null; F.fx = F.dx ?? F.x; F.fz = F.dz ?? F.z; F.fy = F.dy ?? F.y; F.fp = F.dp ?? F.pitch; F.fyaw = F.yaw; } F.gs = null; }
    S.gs = null; S.pgMove = false;
  }
  const moveWas = S.pgMove;
  // a stop is the body staying still, not passing through zero: a reversal touches zero speed for a few frames and keeps stepping
  S.pgStill = g.sp < 0.2 ? (S.pgStill || 0) + dt : 0;
  S.pgMove = !g.pv && (S.pgMove ? S.pgStill < 0.15 : g.sp > 0.35);
  if (gc && (S.gs || gc.R <= gc.G.dur + (gc.G.hold > 0 ? 0 : 0.1))) { if (!S.gs) { S.gs = animPGGatherPlan(S, d, gc); S.plant = null; S.gs.fresh = true; S.gs.o = { x: d.o.x, z: d.o.z, i: gc.I(gc.G.t) }; } S.pgMove = true; }   // M68: from here to the take-off the running stride is over
  if (moveWas && !S.pgMove) for (const F of S.pf) if (F.st === 'swing') { F.p0 = null; F.dur = Math.max(0.05, Math.min(F.dur, 0.2 / Math.max(1e-3, 1 - F.t))); }   // stopped mid-step: land it within about 0.2 s
  const runF = gp.run * (1 - g.back) * (1 - g.slide);   // a forward run places the feet by the running leg's angles; a backpedal or slide doesn't
  const hgt = g.slide > 0.5 ? 0.04 * H : (animLerp(0.045, 0.15, gp.run) + 0.09 * animSmooth(5, 9, g.sp)) * H;   // swing height
  const reach = (th, kn) => kb.thigh * Math.sin(th) + kb.shin * Math.sin(th - kn);   // ankle ahead of the hip for a thigh and knee angle
  const liftF = (F, dur, h, idle, why, p0) => { F.why = why; F.p0 = p0 === undefined ? null : p0; F.st = 'swing'; F.down = null; F.lp = undefined; F.t = 0; F.dur = dur; F.h = h; F.idle = idle; const dr = F.dx !== undefined; F.fx = dr ? F.dx : F.x; F.fz = dr ? F.dz : F.z; F.fy = dr ? F.dy : F.y; F.fyaw = F.yaw; F.fp = dr ? F.dp : F.pitch; S.pgLastLift = S.pgT; };
  // Where a swinging foot lands, rem seconds from now, and which way it points.
  const land = (F, rem) => {
    if (F.tgFix) return F.tgFix;                         // the game's cut plant: this swing lands on the plant spot
    const t = rem + gp.d * T * 0.5;                     // the body's place at touchdown plus half a stance
    let x = d.o.x + vx * t + lx * F.side * width, z = d.o.z + vz * t + lz * F.side * width;
    if (runF > 0) {                                       // running: where the measured touchdown thigh and knee angles put the foot, ahead of the hip
      const rl = animRunLeg(g.sp, 1), want = (d.o.x + vx * rem) * ux + (d.o.z + vz * rem) * uz + reach(rl.thTD, rl.knTD), cur = x * ux + z * uz;
      x += ux * (want - cur) * runF; z += uz * (want - cur) * runF;
    }
    if (g.aF > 0.5 && vs > 0.1 && g.slide < 0.5) {      // speeding up: the foot lands nearer the centre of mass, so the legs push from behind [est.]
      const b = Math.min(0.25 * H / 1.98, 0.35 * 0.55 * H * g.aF / 9.81); x -= ux * b; z -= uz * b;
    }
    if (g.aF < -0.5 && vs > 0.1) {                       // braking: at least where momentum carries the centre of mass (the capture point)
      const br = -g.aF, vl = Math.max(0, vs - br * rem), w0 = Math.sqrt(9.81 / (0.55 * H));
      const cp = Math.min(0.35 * H, Math.max(0, vs * rem - 0.5 * br * rem * rem) + vl / w0 + 0.03), cur = (x - d.o.x) * ux + (z - d.o.z) * uz;
      const cpm = Math.min(cp, 0.2 * H);               // no further out than the leg reaches with the hips a few cm down (0.35H dropped them 27 cm, CJ's bug log)
      if (cur < cpm) { x += ux * (cpm - cur); z += uz * (cpm - cur); }
    }
    const O = S.pf[F.side > 0 ? 1 : 0], lat = ((x - O.x) * lx + (z - O.z) * lz) * F.side, gap = 0.03 * H;   // never across the other foot
    if (lat < gap) { x += lx * F.side * (gap - lat); z += lz * F.side * (gap - lat); }
    return { x, z, yaw: yaw + F.side * 0.12 };
  };
  const hipY0 = S.lastPelY !== undefined ? S.lastPelY : 0.5 * H;
  if (S.gs) {   // M68: THE GATHER'S TWO STEPS (animPGGatherPlan)
    const q = S.gs, R = gc.R;
    // shoved off its path (another body in the way: the game moves him up to 29 cm in a frame, 5v5): a foot still on its way through the air is sent as much further on. On the path (within 5 cm) the spots stay where they were fixed.
    // M125: not a foot over its spot with only the way straight down left (F.down, its last swingUp, 4 cm): it comes down where it is, or it jumps along the floor as it lands. If that leaves it behind him, the quick step below follows.
    { const m = gc.v0 * (gc.I(gc.G.t) - q.o.i), ex = d.o.x - q.o.x - gc.ux * m, ez = d.o.z - q.o.z - gc.uz * m;
      if (Math.hypot(ex, ez) > 0.05) { q.shoved = true; q.o.x += ex; q.o.z += ez; for (const F of S.pf) if (F.gs && F.tgFix && !F.down) F.tgFix = { x: F.tgFix.x + ex, z: F.tgFix.z + ez, yaw: F.tgFix.yaw }; } }
    const step = (F, r1, spot) => {   // swing to a fixed spot, down when the take-off clock reads r1. A foot already in the air goes on from where it is, moving with the body.
      const was = F.st === 'swing'; liftF(F, Math.max(1e-3, R - r1), (was ? 0.02 : 0.05) * H, false, 'gather'); F.tgFix = spot; F.gs = { r0: R, r1, carry: was ? 1 : 0 };
    };
    const come = F => { const was = F.st === 'swing'; liftF(F, Math.max(1e-3, R), 0, false, 'gather-through'); F.tgFix = null; F.gs = { r0: R, r1: 0, carry: was ? 1 : 0, free: true }; };   // the penultimate foot, its work done: through under the hips, low, for the take-off
    const gone = (F, soon = gc.v0 * dt) => { const hx = d.o.x + lx * F.side * kb.hipHalf, hz = d.o.z + lz * F.side * kb.hipHalf; return -((F.x - hx) * gc.ux + (F.z - hz) * gc.uz) + soon > gc.back(0); };   // the leg is at full stretch behind
    if (q.still) { if (q.fresh) for (const F of S.pf) if (F.st === 'swing') { const s = Math.min(0.1, 0.7 * R); step(F, R - s, animPGGatherSpot(d, gc, F.side, width, s, 0.02 * H)); } }
    else {
      const A = S.pf[q.A], B = S.pf[q.B], tP = R - q.rB, tA = R - q.rA;
      if (q.fresh && A.st === 'swing' && A.p0 !== null) step(A, q.rA, animPGGatherSpot(d, gc, A.side, width, tA, Math.min(0.92 * gc.fore(tA), 0.5 * (gc.trav(tP) - gc.trav(tA)) + 0.02 * H)));
      if (!q.bGo && (B.st === 'swing' || R <= q.bLift + 1e-6 || gone(B))) {
        q.bGo = true; const D = gc.trav(R) - gc.trav(tP);          // what the body covers over the plant foot
        step(B, q.rB, animPGGatherSpot(d, gc, B.side, width, tP, Math.min(0.92 * gc.fore(tP), Math.max(0.6 * D + 0.02 * H, D - 0.92 * gc.back(R)))));
      }
      if (q.bGo && B.st === 'plant' && R > 0 && R <= 0.06 && gone(B, 0)) come(B);   // shoved past it with no time left for a step: it has pushed off, a moment early
      else if (q.bGo && B.st === 'plant' && R > 0.06 && (gone(B, 0) || q.shoved && R <= 0.1 && gone(B, gc.trav(R)))) {   // shoved past the plant foot (never on the path: its spot was chosen to last), or so far that it will not last to the take-off and this is the last moment for a step (M125): another quick step, down before the take-off
        const s = animClamp(0.5 * R, 0.04, 0.1), D = gc.trav(R) - gc.trav(s); step(B, R - s, animPGGatherSpot(d, gc, B.side, width, s, Math.min(0.92 * gc.fore(s), Math.max(0.5 * D, D - 0.92 * gc.back(R))))); q.again = (q.again || 0) + 1;
      }
      if (q.bGo && A.st === 'plant' && R > 0.02 && (B.st === 'plant' || gone(A))) come(A);
      // the step clock (arms, hip twist) comes round with the plant foot's landing, then runs on
      const pB = (S.phase + (q.B ? 0.5 : 0)) % 1; S.phase = (S.phase + (B.st === 'plant' || tP <= dt ? dt / T : (1 - pB) * dt / tP)) % 1;
    }
    q.fresh = false;
  } else if (S.pgMove) {
    if (!moveWas) {                                       // a start: the foot furthest behind steps first
      const rear = (S.pf[0].x - d.o.x) * ux + (S.pf[0].z - d.o.z) * uz <= (S.pf[1].x - d.o.x) * ux + (S.pf[1].z - d.o.z) * uz ? 0 : 1;
      S.phase = (gp.d - (rear ? 0.5 : 0) - 0.002 + 2) % 1;
      S.pf.forEach((F, i) => { F.prevP = (S.phase + (i ? 0.5 : 0)) % 1; });
    }
    let beat = 1;                                         // M147: running in to a gather's two strides, the steps quicken or slow a little, so that the next foot comes down a quarter of the way into it
    if (gc && gc.G.hold > 0 && gc.G.t < 0) { const n = -gc.G.t * 2 / T, e = (((S.phase * 2 + n) % 1) + 1) % 1; beat = animClamp(1 + (0.5 - e) / Math.max(n, 1e-3), 0.75, 1.33); }
    S.phase = (S.phase + beat * dt / T) % 1;
    S.pf.forEach((F, i) => {
      const p = (S.phase + (i ? 0.5 : 0)) % 1, held = S.plant && S.plant.side === F.side;   // the game's cut plant holds its foot down, until the leg is at full stretch
      if (F.st === 'plant') {
        // the leg has reached full stretch behind the hips: that is toe-off, lift it (before the hips' reach limit drags it). The foot's roll
        // onto its ball at this moment (as drawn below) raises the ankle and brings it forward: reach the leg has left.
        const hx = d.o.x + lx * F.side * kb.hipHalf, hz = d.o.z + lz * F.side * kb.hipHalf, ox = F.x - hx, oz = F.z - hz, hd = Math.hypot(ox, oz);
        const a = p < gp.d ? animLerp(0.45, 0.7, gp.run) * animSmooth(0.55, 1, p / gp.d) * g.k : 0, rise = Lf * Math.sin(a) + hb * Math.cos(a) - hb, fwd = Lf - (Lf * Math.cos(a) - hb * Math.sin(a));
        const up = Math.max(0, Math.max(hipY0 - AP.animPelvisRate * dt, 0.38 * H) - kb.ankleY - rise), legL = (kb.thigh + kb.shin) * 0.97, behind = Math.max(0, hd - fwd);
        const stretched = S.pgT - F.tdT > 0.08 && ox * vx + oz * vz < 0 && Math.hypot(behind + vs * dt, up) > legL;   // a foot that has just landed stays down at least a sprinter's shortest contact (about 0.08 s; Weyand 2000)
        // any direction (a reversal leaves the planted foot ahead, a side flick leaves it out to the side): a foot the leg could only reach with the
        // hips dropped more than animPGFarDrop is stepped, not reached for (CJ's bug log: the hips dropped 27 cm on quick changes, the flurry)
        const upFar = Math.max(0, (kb.D ? kb.D.stand : hipY0) - AP.animPGFarDrop * H - kb.ankleY), far = S.pgT - F.tdT > 0.08 && hd * hd + upFar * upFar > legL * legL;
        const late = AP.swingClear > 0 && (1 - p) * T < 0.1;   // M109: too little of the step left for a swing (it landed up to 0.9 m away in one frame): a quick step on its own time
        if (stretched || far) { liftF(F, late ? 0.1 : (1 - p) * T, hgt, false, held ? 'plant-reach' : stretched ? 'reach' : 'far', late ? null : p); if (held) S.plant = null; }   // it still lands when the step clock says; a cut plant's foot pushes off here and the plant is over
        else if (!held && animPGCrossed(F.prevP, p, gp.d)) liftF(F, (1 - p) * T, hgt, false, 'clock', p);
        else if (!held && p > gp.d && p < 0.97 && S.pgT - F.tdT > 0.1) liftF(F, (1 - p) * T, hgt, false, 'late', p);   // the lift point moved past this foot (the duty factor changed)
      }
      F.prevP = p;
    });
  } else if (!g.pv) {                                   // standing: step a foot back under the hips when it is out of place or turned (a turn on the spot is made of steps)
    S.pgCool = (S.pgCool || 0) - dt;
    if (S.pf.every(F => F.st === 'plant') && S.pgCool <= 0) {
      let best = null, be = 1;
      for (const F of S.pf) { const h = home(F.side), e = Math.hypot(h.x - F.x, h.z - F.z) / (0.06 * H) + Math.abs(animWrap(h.yaw - F.yaw)) / 0.6; if (e > be) { be = e; best = F; } }
      if (best) { liftF(best, 0.3, 0.04 * H, true, 'idle'); S.pgCool = 0.05; }
    }
  }
  const hipY = S.lastPelY !== undefined ? S.lastPelY : 0.5 * H;
  // the foot's angle as it lands (brief 1 section 9): heel first, 0.35 to 0.40 rad, to 5 m/s; flat by 6.5; a little on the forefoot from 7
  const strike = g.sp < 5 ? 0.37 : g.sp < 6.5 ? animLerp(0.37, 0, (g.sp - 5) / 1.5) : g.sp < 7 ? animLerp(0, -0.09, (g.sp - 6.5) / 0.5) : -0.09;
  // M109 (AP.swingClear): A FOOT IN ITS SWING IS OFF THE FLOOR UNTIL IT LANDS. The running leg is hung from the hips where a run carries them, not where they are now (slowing,
  // turning and guarding sink them, which pushed the swinging foot onto the floor and dragged it along at the body's speed); and the foot has reached its spot by the time its own
  // arc is down to swingUp, so the last of the swing is straight down, onto a spot that no longer moves.
  const clear = AP.swingClear > 0, swingUp = 0.022 * H, hangY = clear && kb.D ? Math.max(hipY, kb.D.stand - H * (0.014 * gp.run + 0.012 * animSmooth(5, 9, g.sp))) : hipY;
  S.pf.forEach((F, i) => {
    if (F.gs && F.st === 'swing') { F.fx += vx * dt * F.gs.carry; F.fz += vz * dt * F.gs.carry; }
    if (F.gs && F.gs.free && F.st === 'swing') {   // M68: the penultimate foot coming through: to just ahead of the hips, the knee starting up
      F.t = animClamp((F.gs.r0 - gc.R) / Math.max(1e-3, F.gs.r0 - F.gs.r1), 0, 1); const t = F.t, e = animSmooth(0, 1.15, t), m = 0.04 * H;
      F.x = animLerp(F.fx, d.o.x + gc.ux * m + gc.lx * F.side * width, e); F.z = animLerp(F.fz, d.o.z + gc.uz * m + gc.lz * F.side * width, e); F.pitch = animLerp(F.fp, -0.2, e);
      F.yaw = F.fyaw + animWrap(gc.G.yaw + F.side * 0.12 - F.fyaw) * e; F.clr = Math.max(0, -(Lf * Math.sin(F.pitch) - hb * Math.cos(F.pitch)) - hb) + swingUp * animSmooth(0, 0.08, t); F.y = Math.max(animLerp(F.fy, 0.12 * H, e), F.clr);
      return;
    }
    if (F.st === 'swing') {
      // A STEP SWING RUNS ON THE STEP CLOCK: the foot lands when its phase comes round (p back to 0), so the two feet stay half a stride
      // apart whatever the speed does (a swing on its own timer drifts off the beat in every change of speed or direction: a gallop).
      // Idle steps, the cut plant's quick step and a body that has stopped finish on time instead.
      const pNow = (S.phase + (i ? 0.5 : 0)) % 1;
      if (F.gs) F.t = (F.gs.r0 - gc.R) / Math.max(1e-3, F.gs.r0 - F.gs.r1);   // M68: by the take-off clock
      else if (F.p0 === null || F.tgFix || !S.pgMove) F.t += dt / F.dur;
      else { const tc = (clear ? pNow < (F.lp ?? F.p0) - 1e-6 : pNow < F.p0 - 1e-6) ? 1 : (pNow - F.p0) / Math.max(1e-3, 1 - F.p0); F.t = Math.max(F.t, tc); F.dur = (1 - F.p0) * T; }
      F.lp = pNow;   // M109: the swing ends as its phase comes round, seen against the last frame's (against p0, a foot lifted just after its touchdown could miss it and swing on for seconds)
      const t = Math.min(F.t, 1), tE = clear ? Math.max(Math.pow(1 - Math.asin(Math.min(1, swingUp / Math.max(F.h, swingUp))) / Math.PI, 4 / 3), 1 - swingUp / Math.max(F.fy, swingUp)) : 1, e = animSmooth(0, tE, t);   // tE: when the arc below, or the way down from where it started, is down to swingUp
      const tg = F.down || (F.idle ? home(F.side) : land(F, (1 - t) * F.dur));
      if (clear && t >= tE && !F.down) {   // its spot, brought in to where the leg reaches from where the hips will be as it lands (it was drawn short of it, then dragged out to it along the floor)
        const rem = (1 - t) * F.dur, hx = d.o.x + vx * rem + lx * F.side * kb.hipHalf, hz = d.o.z + vz * rem + lz * F.side * kb.hipHalf, ox = tg.x - hx, oz = tg.z - hz, o = Math.hypot(ox, oz), up = hipY - kb.ankleY, m = Math.sqrt(Math.max(0, Math.pow((kb.thigh + kb.shin) * 0.97, 2) - up * up));
        F.down = (!F.tgFix || F.gs) && o > m && o > 1e-6 ? { x: hx + ox * m / o, z: hz + oz * m / o, yaw: tg.yaw } : tg; Object.assign(tg, F.down);
      }
      F.x = animLerp(F.fx, tg.x, e); F.z = animLerp(F.fz, tg.z, e); F.y = animLerp(F.fy, 0, t) + F.h * Math.sin(Math.PI * Math.pow(t, 0.75));
      F.yaw = F.fyaw + animWrap(tg.yaw - F.fyaw) * e;
      // walking: the toes come up through the swing; a run's foot points down behind, then sets up the strike
      F.pitch = F.idle ? animLerp(F.fp, 0, e) : animLerp(F.fp, 0, e) + 0.28 * (1 - gp.run) * Math.sin(Math.PI * t) - 0.5 * gp.run * Math.sin(Math.PI * t);
      if (!F.idle) F.pitch = animLerp(F.pitch, (1 - gp.run) * 0.3 + gp.run * strike, animSmooth(0.7, 0.95, t));
      if (!F.idle && runF > 0 && !F.gs) {                          // running: the foot follows the thigh and knee curves from the hip, so the heel folds up behind
        const rl = animRunLeg(g.sp, t), hx = d.o.x + lx * F.side * kb.hipHalf, hz = d.o.z + lz * F.side * kb.hipHalf, rch = reach(rl.th, rl.kn);
        const lat = (tg.x - d.o.x) * lx + (tg.z - d.o.z) * lz - F.side * kb.hipHalf;
        const kx = hx + ux * rch + lx * lat, kz = hz + uz * rch + lz * lat, ky = Math.max(0, hangY - (kb.thigh * Math.cos(rl.th) + kb.shin * Math.cos(rl.th - rl.kn)) - kb.ankleY);
        const w = runF * animSmooth(0, 0.18, t) * (1 - animSmooth(clear ? tE - 0.15 : 0.92, tE, t));
        F.x = animLerp(F.x, kx, w); F.z = animLerp(F.z, kz, w); F.y = animLerp(F.y, ky, w);
        F.pitch = animLerp(F.pitch, animLerp(Math.max(-0.7, rl.th - rl.kn + 0.1), strike, animSmooth(0.7, 0.95, t)), w);   // the ankle stays near neutral against the shin (toes clear the floor), then sets up the strike
      }
      // a foot pointing down never goes through the floor: lift the ankle by what the toes would dip
      F.clr = Math.max(0, -(Lf * Math.sin(F.pitch) - hb * Math.cos(F.pitch)) - hb) + (clear ? swingUp * animSmooth(0, 0.08, t) * (1 - animSmooth(tE, 1, t)) : 0.012 * H * animSmooth(0, 0.2, t) * (1 - animSmooth(0.75, 1, t)));   // and the toes clear it from toe-off (a walk's low swing would drag them)
      F.y = Math.max(F.y, F.clr);
      if (F.t >= 1) { F.st = 'plant'; F.down = null; F.x = tg.x; F.z = tg.z; F.y = 0; F.yaw = tg.yaw; F.tdT = S.pgT; F.tgFix = null; F.gs = null; if (!F.idle && S.pgMove && !S.gs) S.pgTD = true; }   // a step's touchdown restarts the running bounce
    } else F.pitch = animDamp(F.pitch, 0, 25, dt);         // landed heel first: the foot comes flat over the first instant of contact
  });
  // T30 step 9: A PLANTED FOOT PIVOTS ON ITS BALL. When the hips turn more than about 50 deg away from a planted foot, the foot turns on the
  // ball of the foot to follow (the heel swings, the toe stays), at up to 8 rad/s [est.], instead of the leg twisting round backwards.
  for (const F of S.pf) {
    if (F.st !== 'plant') continue;
    const want = yaw + F.side * 0.12, e = animWrap(want - F.yaw), lim = 0.87;
    if (Math.abs(e) > lim) {
      const turn = animClamp(e - Math.sign(e) * lim, -8 * dt, 8 * dt), bx = F.x + Math.sin(F.yaw) * Lf, bz = F.z + Math.cos(F.yaw) * Lf;
      F.yaw += turn; F.x = bx - Math.sin(F.yaw) * Lf; F.z = bz - Math.cos(F.yaw) * Lf;
    }
  }
  // push-off: a planted foot rolls onto the ball late in its stance (brief 1: 0.45 to 0.7 rad at toe-off)
  const roll = S.pf.map((F, i) => {
    if (!S.pgMove || F.st !== 'plant') return F.gr = 0;
    if (S.gs) return F.gr = S.gs.still ? 0 : Math.max(F.gr || 0, 0.6 * animSmooth(0.3, 0.95, -((F.x - d.o.x) * gc.ux + (F.z - d.o.z) * gc.uz) / Math.max(0.05, gc.back(0))));   // M68: the heel comes up as the body passes over the foot
    const p = (S.phase + (i ? 0.5 : 0)) % 1;
    return F.gr = p < gp.d ? animLerp(0.45, 0.7, gp.run) * animSmooth(0.55, 1, p / gp.d) * g.k : 0;
  });
  S.pf.forEach((F, i) => { if (roll[i] > 0) F.pitch = -roll[i]; });   // lift-off starts from the rolled angle
  return out(roll);
}
// THE PLANTED GAIT'S ARMS (T30 step 5c, the sandbox's armTarget; brief 1). Each arm: shoulder swing p (forward +) against the opposite leg,
// abduction a, elbow bend e, twist w. Swing amplitude walking 0.20 + 0.03 v, running 0.5 to 1.05 rad with speed; elbow about 0.3 rad
// walking, 1.35 to 1.55 rad running, bending more on the forward swing. Springs (4.4 Hz) smooth them. The angles become a palm target and an
// elbow direction on the game's chest (the same frame skelPose builds), so the ball hand, defence, shots and jumps still take the hand over.
// Returns { 1: left, -1: right } each { hand, pole } in the character's local frame.
const _pgE = new THREE.Euler(), _pgQ = new THREE.Quaternion(), _pgQa = new THREE.Quaternion(), _pgM = new THREE.Matrix4(), _pgV = new THREE.Vector3();
function animPGArms(S, P0, H, sp, dt) {
  const gp = S.pgGP, kb = S.pgKB, mw = S.pgMW.y, run = gp.run * mw, c = Math.cos(2 * Math.PI * S.phase);
  if (!S.pgAS) { S.pgAS = {}; for (const sd of [1, -1]) S.pgAS[sd] = { p: animSO(4.4, 0.8, 0, 0.05), a: animSO(4.4, 0.55, 0, 0.1), e: animSO(4.4, 0.5, 0, 0.3), w: animSO(4.4, 0.7, 0, -0.15) }; }
  // the chest frame, as skelPose builds it: forward and right turned by the hips' and chest's yaw, up tipped by pitch and roll
  const ty = (P0.hipYaw || 0) + (P0.torsoYaw || 0), tp = P0.torsoPitch || 0, tr = P0.torsoRoll || 0;
  const F = v3(Math.sin(ty), 0, Math.cos(ty)), R = v3(-Math.cos(ty), 0, Math.sin(ty));   // local: +x is the left
  const U = v3(F.x * Math.sin(tp) + R.x * Math.sin(tr), Math.cos(tp) * Math.cos(tr), F.z * Math.sin(tp) + R.z * Math.sin(tr));
  const ul = Math.hypot(U.x, U.y, U.z); U.x /= ul; U.y /= ul; U.z /= ul;
  const L = new THREE.Vector3(-R.x, 0, -R.z), Uv = new THREE.Vector3(U.x, U.y, U.z); L.addScaledVector(Uv, -L.dot(Uv)).normalize();
  const Fv = new THREE.Vector3().crossVectors(L, Uv);
  _pgQ.setFromRotationMatrix(_pgM.makeBasis(L, Uv, Fv));
  const spine = kb.shY - kb.hipY, chest = v3(P0.pelvis.x + U.x * spine, P0.pelvis.y + U.y * spine, P0.pelvis.z + U.z * spine);
  const out = {};
  for (const sd of [1, -1]) {
    const fw = sd > 0 ? -c : c;   // the left arm swings forward with the right leg
    const amp = animLerp(0.20 + 0.03 * Math.min(sp, 2.2), animLerp(0.5, 1.05, animSmooth(3, 8, sp)), gp.run) * mw * AP.animSwing * AP.animPGSwing;   // CJ, 16 Dec: "the arms swing WAY too much" (a jog's hand reached 51 cm ahead of the shoulder): animPGSwing
    const eR = animLerp(0.07, animLerp(0.17, 0.33, animSmooth(4, 9, sp)), run);
    const t = { p: animLerp(0.05, -0.26, gp.run) + amp * fw + (S.pgMove ? 0 : 0.025 * Math.sin(S.pgT * 1.7)), a: 0.1 + 0.06 * run, e: animLerp(0.3, animLerp(1.35, 1.55, animSmooth(4, 9, sp)), run) + eR * fw, w: -0.15 - 0.15 * run };
    const A = S.pgAS[sd], p = animSOStep(A.p, dt, t.p), a = animSOStep(A.a, dt, t.a), e = animSOStep(A.e, dt, t.e), w = animSOStep(A.w, dt, t.w);
    _pgQa.copy(_pgQ).multiply(new THREE.Quaternion().setFromEuler(_pgE.set(-p, sd * w, sd * a, 'XZY')));
    const ud = new THREE.Vector3(0, -1, 0).applyQuaternion(_pgQa), fd = new THREE.Vector3(0, -Math.cos(e), Math.sin(e)).applyQuaternion(_pgQa);
    const sh = new THREE.Vector3(chest.x + L.x * sd * kb.shHalf, chest.y + L.y * sd * kb.shHalf, chest.z + L.z * sd * kb.shHalf);
    const el = sh.clone().addScaledVector(ud, kb.upper), palm = el.clone().addScaledVector(fd, kb.fore + kb.hand * 0.5);
    const mid = sh.clone().lerp(palm, 0.5), pole = el.clone().sub(mid);
    out[sd] = { hand: v3(palm.x, palm.y, palm.z), pole: v3(pole.x, pole.y, pole.z) };
  }
  return out;
}

// After every layer has drawn the feet (pivot, cut plant, air, reach limits): a planted foot is wherever it was drawn, so the next
// frame starts from what is on screen and nothing pops.
function animPGSync(S, d, fL, fR) {
  if (!S.pf) return;
  [fL, fR].forEach((f, i) => {
    const F = S.pf[i]; if (F.st !== 'plant' && !S.air) return;
    const w = animToWorld(f, d.o, d.yaw), m = S.pgOut ? S.pgOut[i] : w, dx = w.x - m.x, dz = w.z - m.z;
    if (S.air || (d.pivot && d.grounded)) { F.x = w.x; F.z = w.z; }
    else if (dx * dx + dz * dz > 1e-6) { F.x += dx; F.z += dz; }   // moved by another layer (the cut plant, a leg out of reach): the foot is where it was drawn
    if (S.air || (d.pivot && d.grounded)) { F.yaw = d.yaw + S.hipBase; F.pitch = 0; }   // drawn by another layer along the hips: carry on from that
  });
}

function animStep(who, d, dt) {
  const S = ANIM[who], P0 = S.pose, H = d.H, sc = H / 1.9;
  // velocity in the local frame, eased a little so a jittery controller frame doesn't twitch the legs
  const s = Math.sin(d.yaw), c = Math.cos(d.yaw);
  const lvx = d.vx * c - d.vz * s, lvz = d.vx * s + d.vz * c;
  // a turn of the body moves the local frame: carry the eased velocity round with it so a turn isn't read as a sideways step
  if (S.lastYaw !== null) { const dy = animWrap(d.yaw - S.lastYaw), cs = Math.cos(dy), sn = Math.sin(dy); const x = S.vx * cs - S.vz * sn, z = S.vx * sn + S.vz * cs; S.vx = x; S.vz = z; }
  S.lastYaw = d.yaw;
  // A TELEPORT (any jump of the body, however short: a restart, a free throw, the animation viewer's next scenario) puts the body somewhere else in one step: the feet
  // the last frames left in the world would stay where it was and the legs would stretch across the court. Start the gait again
  // from both feet under the hips, with no step, plant or pivot in progress.
  if (S.lastO && Math.hypot(d.o.x - S.lastO.x, d.o.z - S.lastO.z) > 0.35 + 2 * Math.hypot(d.vx, d.vz) * dt) {   // further than the body's own speed carried it (and a little over)
    S.lastPelY = undefined; S.ftC = null; S.fw = null; S.plant = null; S.pvStep = null; S.pvDown = null; S.pvOn = false; S.pvLand = 1; S.pvW = 0; S.kick = false; S.vx = S.vz = 0; S.air = false; S.landT = 9; S.lastL = S.lastR = null; S.pf = null; S.gs = null; S.pgMove = false; S.pgMW = null; S.pgLp = null; S.pgAS = null;
  }
  S.lastO = { x: d.o.x, z: d.o.z };
  const pvx = S.vx, pvz = S.vz;
  S.vx = animDamp(S.vx, lvx, 18, dt); S.vz = animDamp(S.vz, lvz, 18, dt);
  S.ax = animDamp(S.ax, (S.vx - pvx) / Math.max(dt, 1e-3), 8, dt); S.az = animDamp(S.az, (S.vz - pvz) / Math.max(dt, 1e-3), 8, dt);
  const sp = Math.hypot(S.vx, S.vz); S.sp = sp;
  const k = animSmooth(0.08, 0.7, sp);                 // 0 = standing, 1 = fully in the gait
  S.k = k;
  const dirx = sp > 1e-3 ? S.vx / sp : 0, dirz = sp > 1e-3 ? S.vz / sp : 1;

  // STANCE SHAPE: the defensive and protect stances sit lower with wider feet; a slide is travel mostly sideways in it
  S.crouch = animDamp(S.crouch, d.crouch * AP.animCrouch, 10, dt);
  S.low = d.low || S.low > 1e-3 ? animDamp(S.low || 0, d.low ? 1 - 0.7 * animSmooth(3, 5, sp) : 0, 9, dt) : 0;   // M195: L2 held on defence takes him down from there, most of it as he brakes
  // GAIT CHOICE by the angle between facing and travel (docs/movement-animation.md 3.2), with 10° of hysteresis:
  // under 60° run, 60 to 120° slide (in a stance, up to slide speed) or crossover (faster, or hips open), over 120° backpedal
  const ang = Math.atan2(Math.abs(dirx), dirz) * 180 / Math.PI, trav = Math.atan2(dirx, dirz);
  const band = (on, lo, hi) => on ? ang > lo - 10 && ang < hi + 10 : ang > lo && ang < hi;
  const sideZ = sp > 0.15 && band(S.zone === 'side', 60, 120), backZ = sp > 0.15 && !sideZ && band(S.zone === 'back', 120, 999);
  S.zone = sideZ ? 'side' : backZ ? 'back' : 'run';
  const slideOn = sideZ && d.crouch > 0.5 && !d.open && sp <= d.slideMax, crossOn = sideZ && !slideOn;
  const wasCross = S.cross > 0.5;
  S.slide = animDamp(S.slide, slideOn ? 1 : 0, 12, dt);
  S.cross = animDamp(S.cross, crossOn ? 1 : 0, 12, dt);
  S.back = animDamp(S.back, backZ ? 1 : 0, 10, dt);
  // HIPS FOLLOW TRAVEL, SHOULDERS FOLLOW FACING (3.5): a crossover opens the hips toward travel up to animCrossHip, and the
  // chest twists back so the shoulders stay square; a run at an angle opens them part of the way
  const hipT = k * (S.cross * animClamp(trav, -AP.animCrossHip, AP.animCrossHip) + (1 - S.cross) * (1 - S.slide) * (1 - S.back) * 0.4 * animClamp(trav, -1, 1));
  // pivoting: the hips open toward whichever foot is forward (the feet were set last frame; the shoulders stay on facing)
  const pvHip = d.pivot && d.grounded && S.lastL && S.pvOn ? animClamp(-0.6 * Math.atan2(S.lastL.z - S.lastR.z, Math.max(0.05, S.lastL.x - S.lastR.x)), -0.6, 0.6) : null;
  S.hipBase = animDamp(S.hipBase, pvHip !== null ? pvHip : hipT, 12, dt);
  // T30 step 9: A BODY TURNS ONLY SO FAST. The game may turn its facing faster than any body can (up to 96 deg in one drawn frame when the stick
  // is circled); the drawn body follows the facing at up to AP.animTurnRate (a fast spin move: 360 deg in about 0.45 s [est.]) and carries
  // the rest as an offset that it makes up. The capsule, and so the game, keep the game's facing. Planted gait only; a shot, a pivot, the air
  // and a stopped game let it go at once.
  { const PLg = AP.animGait === 'planted';
    if (!PLg || !d.grounded || d.shot || d.pivot || S.pgVisYaw === undefined) { S.pgVisYaw = d.yaw; S.pgYawOff = 0; }
    else { const diff = animWrap(d.yaw - S.pgVisYaw), mx = AP.animTurnRate * Math.PI / 180 * dt; S.pgVisYaw += animClamp(diff, -mx, mx); S.pgYawOff = animClamp(animWrap(S.pgVisYaw - d.yaw), -1.6, 1.6); S.pgVisYaw = d.yaw + S.pgYawOff; } }

  // AIR AND LANDING
  if (!d.grounded && !S.air) { S.finDepth = S.gDepth || 0; S.gDepth = 0; S.air = true; S.airT = 0; S.takeoffVy = d.vy; S.shotAir = !!(d.shot && d.shot.rel < 0); }   // a jump shot's take-off: the legs load and drive
  if (d.grounded && S.air) { S.air = false; S.landT = 0; S.landDepth = animClamp(Math.abs(Math.min(S.lastVy, 0)) * 0.025 + 0.02, 0, 0.16) * AP.animLandDip * (S.shotAir ? 1.1 : 1); S.landShot = S.shotAir; S.shotAir = false; }   // a shooter's knees bend deeper to absorb the landing
  if (S.air) S.airT += dt; else S.landT += dt;
  S.lastVy = d.vy;
  const landDip = S.landT < 0.35 ? S.landDepth * Math.sin(Math.PI * Math.min(1, S.landT / 0.35)) ** 0.6 : 0;   // quick drop, slower rise
  let shotDip = d.shotDip || 0;   // metres the hips sink for a shot, from the shot type's pose (shotPose in shooting.js)
  const shp = d.shot;              // { u, rel } the shot's clock (shotAnim in shooting.js): u 0 to 1 up to the release, rel seconds since it
  // A SHOT ON THE FLOOR (free throw, set shot): the knees and hips sink, then extend into the release (legs, then arm), and the
  // shooter rises on the toes and holds the follow-through. A jump shot does the same chain off the floor, below.
  if (shp && d.grounded && !(S.landT < 0.35 && S.landShot)) {
    const u = shp.u, mx = d.shotMax || 0.05;
    const k = shp.rel >= 0 ? 0.2 * (1 - animSmooth(0, 0.15, shp.rel)) : u < 0.55 ? animSmooth(0, 0.55, u) : 1 - 0.8 * animSmooth(0.55, 1, u);
    shotDip = mx * k - (shp.rel >= 0 ? 0.012 * H / 1.9 * animSmooth(0.02, 0.14, shp.rel) * (1 - animSmooth(0.5, 0.9, shp.rel)) : 0);
  }
  const shotLegs = S.air && !!(S.shotAir || shp);   // in the air for a shot: legs drive to straight, the body stays vertical
  const loadDrop = S.air && S.shotAir ? 0.12 * H * (1 - animSmooth(0, 0.14, S.airT)) : S.air && S.finDepth ? S.finDepth * H * (1 - animSmooth(0, 0.14, S.airT)) : 0;   // the dip: hips start low and the legs extend as the body leaves the floor

  // GAIT: the stride wheel advances with distance travelled (a minimum rate gets a start off the mark, a settle rate finishes a
  // step when the body has stopped). Each foot is then LOCKED in the world while it is in stance and swings to a landing spot
  // predicted from the velocity, so a planted foot never slides and a turn on the spot is made of steps, not a spin.
  // AP.animClassic keeps the old gait (feet drawn relative to the body, the stride swinging them back and forth under it).
  const PL = AP.animGait === 'planted', C = !!AP.animClassic && !PL, SH = !C && !PL;   // planted (T30), classic, or the shelved stride gait (no UI)
  // THE GATHER (a dunk or layup's two steps, src/finishing.js): the hips sink toward the plant
  // (gDepth, in heights). At the take-off the sink is let go over 0.14 s as the legs drive, so the hips never jump.
  const gu = d.gather ? d.gather.u : 0;
  S.gDepth = d.gather ? d.gather.depth * animSmooth(0, 1, gu) : 0;
  const stepLen = C ? Math.max(0.25, (0.45 + 0.24 * sp) * (1 - 0.45 * S.slide) * sc * AP.animStride) : Math.max(0.25, (0.5 + 0.2 * sp) * (1 - 0.45 * S.slide) * sc * AP.animStride);
  let duty = C ? animLerp(animLerp(0.62, 0.24, animSmooth(1.8, 6.5, sp)), 0.5, S.slide) : sp < 0.35 ? 0.62 : Math.min(animLerp(animLerp(0.62, 0.28, animSmooth(2, 7, sp)), 0.5, S.slide), 0.58 * H / (2 * stepLen));   // share of a cycle each foot is down (a stance never covers more than a leg can)
  if (d.grounded && C) S.phase = (S.phase + sp * dt / (2 * stepLen)) % 1;
  else if (d.grounded && SH) {
    if (sp > 0.35) S.phase = (S.phase + Math.max(sp / (2 * stepLen), 1.0 * animSmooth(0.35, 1.2, sp)) * dt) % 1;
    else if ((S.phase % 0.5) >= duty - 0.5) S.phase = (S.phase + dt / 0.9) % 1;   // finish the step in progress: both feet down
  }
  const lift = (0.04 + 0.035 * Math.min(sp, 7)) * sc * (1 - 0.6 * S.slide) * k;
  const width = animLerp(0.07, 0.16, Math.max(S.crouch, S.slide)) * H * (1 - 0.25 * k * (1 - S.slide));   // feet narrow when running
  const ankle = 0;
  const hbc = Math.cos(S.hipBase), hbs = Math.sin(S.hipBase);   // the feet sit either side of the hips, which may be turned
  const wdir = sp > 0.3 ? (() => { const m = Math.hypot(d.vx, d.vz) || 1; return { x: d.vx / m, z: d.vz / m }; })() : { x: 0, z: 0 };
  const stanceD = 2 * stepLen * duty;                                   // the distance the body covers while one foot is down
  const homeLocal = side => v3(side * width * hbc, 0, -side * width * hbs + 0.02 * H);
  if (!SH) S.fw = null;
  else if (!S.fw || S.air) {                                                 // (re)start: both feet down under the hips
    S.fw = [1, -1].map(sd => ({ side: sd, st: 'stance', w: animToWorld(homeLocal(sd), d.o, d.yaw), from: null, wasSwing: false }));
  }
  const rate = Math.max(sp / (2 * stepLen), 1e-3);
  const feet = !SH ? [] : S.fw.map((F, i) => {
    const ph = (S.phase + (i ? 0.5 : 0)) % 1, swing = ph >= duty;
    // where this foot will land: the body's place at touchdown, plus half a stance ahead of it along the travel direction
    const tl = Math.max(0, (1 - ph) / (sp > 0.35 ? Math.max(rate, 1.0) : 1 / 0.9)), hl = homeLocal(F.side);
    const loc = v3(hl.x + dirx * 0.42 * stanceD, 0, hl.z + dirz * 0.42 * stanceD);   // lands a little ahead of the hips, leaves further behind
    const tw = animToWorld(loc, d.o, d.yaw); tw.x += d.vx * tl; tw.z += d.vz * tl;
    if (swing && !F.wasSwing) F.from = { x: F.w.x, z: F.w.z };
    if (swing) {
      const t = (ph - duty) / (1 - duty), e = animSmooth(0, 1, t);
      F.w = { x: F.from.x + (tw.x - F.from.x) * e, z: F.from.z + (tw.z - F.from.z) * e, y: lift * Math.sin(Math.PI * Math.pow(t, 0.75)) };
    } else {
      F.w = { x: F.w.x, z: F.w.z, y: 0 };
      // a stance foot that the body has outrun by more than a leg can reach is dragged along rather than stretched
      const lf = animToLocal(F.w, d.o, d.yaw), r = Math.hypot(lf.x - F.side * width, lf.z), lim = 0.27 * H;
      if (r > lim) { F.w.x = d.o.x + (F.w.x - d.o.x) * lim / r; F.w.z = d.o.z + (F.w.z - d.o.z) * lim / r; }
    }
    F.wasSwing = swing; F.st = swing ? 'swing' : 'stance';
    return F;
  });
  // standing, with a foot left out of place (the body has turned): step it back under the hips
  if (SH && sp <= 0.35 && d.grounded && !S.plant && (S.phase % 0.5) < duty - 0.5 && !(d.pivot)) {
    let worst = -1, wd = 0.16 * H;
    feet.forEach((F, i) => { const l = animToLocal(F.w, d.o, d.yaw), h = homeLocal(F.side), dv = Math.hypot(l.x - h.x, l.z - h.z); if (dv > wd) { wd = dv; worst = i; } });
    if (worst >= 0) S.phase = worst === 0 ? duty : (duty + 0.5) % 1;
  }
  // the foot that is far behind the hips rolls onto its toes: the heel comes up, as in a real push-off, so the leg need not stretch
  const footAt = F => { const l = animToLocal(F.w, d.o, d.yaw), heel = F.st === 'stance' ? 0.6 * Math.max(0, -l.z - 0.2 * H) * k : 0; return v3(l.x, ankle + (F.w.y || 0) + heel, l.z); };
  // SLIDE TO CROSSOVER (4.1): the first step out of a slide is the trail leg crossing in front, so it becomes the next swing foot
  if (!wasCross && S.cross > 0.5 && S.slide > 0.05) { const trail = dirx > 0 ? -1 : 1; S.phase = trail > 0 ? duty : (duty + 0.5) % 1; S.kick = true; }
  // PLANT AND CUT (2.6) and SLIDE REVERSAL (4.3): when the sim plants the feet (plantT), or a slide changes direction, the
  // foot on the side of the old travel lands wide and stays fixed on the floor while the body brakes over it. When the body
  // is heading the new way, that foot pushes off: the cycle restarts with it as the next swing foot (never a double step).
  const latNow = Math.abs(S.vx) > 0.4 ? Math.sign(S.vx) : 0;
  const reversal = S.slide > 0.5 && latNow && S.latSign && latNow !== S.latSign;
  if (latNow) S.latSign = latNow;
  if (d.grounded && !S.plant && !S.gs && sp > 0.8 && ((d.planted && !S.wasPlanted) || reversal)) {
    const side = Math.abs(dirx) > 0.3 ? Math.sign(dirx) : ((S.phase % 1) >= duty ? 1 : -1);
    const loc = v3(side * width * 1.35 + dirx * 0.12 * H, 0, dirz * 0.12 * H + 0.02 * H);
    S.plant = { side, w: animToWorld(loc, d.o, d.yaw), t: 0, dx: dirx, dz: dirz };
    if (PL && S.pf) {   // planted gait: a foot already down is the plant foot, where it is; a foot in the air finishes its swing onto the plant spot, quickly
      const F = S.pf[side > 0 ? 0 : 1];
      if (F.st === 'plant') S.plant.w = v3(F.x, d.o.y, F.z);
      else { F.fx = F.x; F.fz = F.z; F.fy = F.y; F.fyaw = F.yaw; F.fp = F.pitch; F.t = 0; F.dur = 0.08; F.h = 0.02 * H; F.idle = false; F.tgFix = { x: S.plant.w.x, z: S.plant.w.z, yaw: d.yaw + S.hipBase + side * 0.12 }; S.kick = false; }
    }
    S.kick = true;
  }
  S.wasPlanted = d.planted;
  let plantW = 0;
  if (S.plant) {
    const pt = S.plant; pt.t += dt;
    const heading = S.vx * pt.dx + S.vz * pt.dz;            // still moving the old way (+), or the new way (-)
    if (!d.grounded || pt.t > 0.45 || (pt.t > 0.06 && (heading < -0.3 || sp < 0.3))) {
      S.phase = pt.side > 0 ? duty : (duty + 0.5) % 1;      // the plant foot pushes off: it is the next swing foot
      S.plant = null; S.kick = true;
    } else plantW = animSmooth(0, 0.05, pt.t);
  }
  const A = Math.min(stepLen * duty, (S.slide > 0.5 ? 0.11 : 0.15) * H) * k;   // classic: half the planted foot's travel
  const foot = (side, off) => {   // classic gait, side +1 left, -1 right
    const ph = (S.phase + off) % 1;
    let along, up;
    if (ph < duty) { const t = ph / duty; along = A * (1 - 2 * t); up = 0; }
    else { const t = (ph - duty) / (1 - duty); along = -A + 2 * A * animSmooth(0, 1, t); up = lift * Math.sin(Math.PI * Math.pow(t, 0.75)); }
    return v3(side * width * hbc + dirx * along, ankle + up, -side * width * hbs + dirz * along + 0.02 * H);
  };
  let fL, fR;
  if (PL) {
    // the speed along travel changing: + speeding up, - braking (eased, like the lean)
    const vsW = Math.hypot(d.vx, d.vz), aRaw = S.pgVs === undefined ? 0 : (vsW - S.pgVs) / Math.max(dt, 1e-3); S.pgVs = vsW;
    S.pgAF = animDamp(S.pgAF || 0, aRaw, 8, dt);
    const kb = typeof skelBuild === 'function' ? animKB(H) : { thigh: 0.245 * H, shin: 0.24 * H, hipHalf: 0.085 * H, ankleY: 0.04 * H, footLen: 0.15 * H };
    const r = animPGFeet(S, d, dt, { sp, aF: S.pgAF, slide: S.slide, back: S.back, k, width, hipYaw: S.hipBase + (S.pgYawOff || 0), kb, H, pv: !!(d.pivot && d.grounded) });
    fL = r.feet[0]; fR = r.feet[1]; duty = r.duty; S.pgYaw = r.yaw; S.pgPitch = r.pitch; S.pgGP = r.gp; S.pgKB = kb;
  } else { fL = C ? foot(1, 0) : footAt(feet[0]); fR = C ? foot(-1, 0.5) : footAt(feet[1]); }
  if (S.plant && !(PL && S.pf && S.pf[S.plant.side > 0 ? 0 : 1].st !== 'plant')) { const f = animToLocal(S.plant.w, d.o, d.yaw); f.y = 0; if (S.plant.side > 0) fL = f; else fR = f; }   // planted gait: only once the plant foot is down
  // PIVOT FOOT (2.8, src/pivot.js): the planted foot is drawn where the sim put it and stays there, whatever the body
  // does (it only rolls its heel a little while the body turns over it). The free foot STEPS: it stays down until the body
  // has moved or turned far enough that it is no longer under it, then lifts, swings on an arc round the planted foot (a
  // reverse pivot sweeps it behind) and plants at the spot opposite the pivot foot through the body. The hips sink and
  // lean onto the planted foot while it is in the air, and settle as the free foot lands: a weight transfer, not a spin.
  const pv = d.pivot && d.grounded ? d.pivot : null;
  if (!!pv !== !!S.pvOn) {
    S.pvOn = !!pv; S.kick = true; S.pvStep = null; S.pvLand = 1; S.pvYaw = d.yaw;
    S.pvDown = pv && S.lastL ? { x: animToWorld(pv.foot > 0 ? S.lastL : S.lastR, d.o, d.yaw).x, z: animToWorld(pv.foot > 0 ? S.lastL : S.lastR, d.o, d.yaw).z } : null;
  }
  S.pvW = animDamp(S.pvW || 0, pv ? 1 : 0, 10, dt);                       // how far into the athletic pivot stance
  let pvShift = 0, pvDip = 0;
  if (pv) {
    const pf = animToLocal(v3(pv.x, d.o.y, pv.z), d.o, d.yaw); pf.y = 0;
    const fs = pv.foot > 0 ? 1 : -1;                       // the free foot's side in local x: pivot right (+1) leaves the left (+x) free
    const a = -pf.x * fs, gap = 0.22 * H, bias = a >= 0 ? Math.max(0, gap - 2 * a) : gap * Math.max(0, 1 + a / (0.08 * H));
    const fw = animToWorld(v3(fs * (a + bias), 0, -pf.z), d.o, d.yaw);   // where the free foot belongs now
    if (!S.pvDown) S.pvDown = { x: fw.x, z: fw.z };
    const turn = Math.abs(animWrap(d.yaw - (S.pvYaw === undefined ? d.yaw : S.pvYaw))) / Math.max(dt, 1e-3); S.pvYaw = d.yaw;
    S.pvTurn = animDamp(S.pvTurn || 0, animSmooth(0.2, 2.5, turn), 14, dt);
    if (!S.pvStep && Math.hypot(fw.x - S.pvDown.x, fw.z - S.pvDown.z) > 0.15 * H) {
      const dist = Math.hypot(fw.x - S.pvDown.x, fw.z - S.pvDown.z);
      S.pvStep = { t: 0, from: { x: S.pvDown.x, z: S.pvDown.z }, dur: animClamp(0.16 + 0.35 * dist / H, 0.16, 0.34), dist };
    }
    let lift = 0, to = S.pvDown;
    const st = S.pvStep;
    if (st) {
      st.t += dt; const u = Math.min(1, st.t / st.dur), e = animSmooth(0, 1, u);
      const r0 = Math.hypot(st.from.x - pv.x, st.from.z - pv.z), r1 = Math.hypot(fw.x - pv.x, fw.z - pv.z);
      if (r0 > 0.02 && r1 > 0.02) {                          // an arc round the planted foot, the short way
        const a0 = Math.atan2(st.from.z - pv.z, st.from.x - pv.x), a1 = Math.atan2(fw.z - pv.z, fw.x - pv.x), r = animLerp(r0, r1, e), an = a0 + animWrap(a1 - a0) * e;
        to = { x: pv.x + r * Math.cos(an), z: pv.z + r * Math.sin(an) };
      } else to = { x: animLerp(st.from.x, fw.x, e), z: animLerp(st.from.z, fw.z, e) };
      lift = (0.045 + 0.07 * Math.min(1, st.dist / (0.4 * H))) * H * Math.pow(Math.sin(Math.PI * u), 0.8);
      pvShift = Math.sin(Math.PI * u);
      if (u >= 1) { to = { x: fw.x, z: fw.z }; S.pvStep = null; S.pvLand = 0; }
      S.pvDown = to;
    }
    S.pvLand = Math.min(1, (S.pvLand === undefined ? 1 : S.pvLand) + dt / 0.18);
    pvDip = Math.sin(Math.PI * S.pvLand) * (1 - S.pvLand);       // the weight arriving on the free foot as it plants
    const ff = animToLocal(v3(to.x, d.o.y, to.z), d.o, d.yaw); ff.y = lift;
    pf.y = 0.016 * H * S.pvTurn;                              // the heel rolls up as the body turns on the ball of the foot
    S.pvPivotX = pf.x;
    if (pv.foot > 0) { fR = pf; fL = ff; } else { fL = pf; fR = ff; }
  }
  // INERTIALIZATION (3.7): at a switch (plant, push-off, first crossover step) keep the jump between the old and new foot
  // positions as an offset and let it decay, so nothing pops
  if (S.kick && S.lastL) {
    // the planted gait measures the jump from where each foot was drawn in the world, so a foot that stays down gets no offset
    const FW = S.pgDrawn || S.feetW, lL = PL && FW ? animToLocal(FW[0], d.o, d.yaw) : S.lastL, lR = PL && FW ? animToLocal(FW[1], d.o, d.yaw) : S.lastR;   // as last drawn, the jump shot's capture feet included (measured before them, the landing jumped 20 cm)
    S.offL = v3(lL.x - fL.x, lL.y - fL.y, lL.z - fL.z); S.offR = v3(lR.x - fR.x, lR.y - fR.y, lR.z - fR.z);
  }
  S.kick = false;
  if (S.offL) { const kd = Math.exp(-dt * 16); for (const o of [S.offL, S.offR]) { o.x *= kd; o.y *= kd; o.z *= kd; }
    fL = v3(fL.x + S.offL.x, Math.max(0, fL.y + S.offL.y), fL.z + S.offL.z); fR = v3(fR.x + S.offR.x, Math.max(0, fR.y + S.offR.y), fR.z + S.offR.z);
    if (PL && S.pf && !pv && !S.air && AP.swingClear > 0) [fL, fR].forEach((f, i) => { const F = S.pf[i];
      if (F.st === 'swing') { f.y = Math.max(f.y, F.clr || 0); return; }   // M109: the easing never brings a foot in the air down to the floor,
      const o = i ? S.offR : S.offL; if (F.tdT !== S.pgT || o.x * o.x + o.z * o.z < 1e-6) return;   // and a foot that lands in the middle of it stays where it came down (it slid the rest of the easing along the floor)
      const w = animToWorld(f, d.o, d.yaw); F.x = w.x; F.z = w.z; o.x = o.z = 0; if (S.pgOut) S.pgOut[i] = w; if (S.plant && S.plant.side === F.side) S.plant.w = v3(w.x, d.o.y, w.z);
    }); }
  let gait = pv ? 'pivot' : S.plant ? 'plant' : sp < 0.15 ? 'idle' : S.slide > 0.5 ? 'slide' : S.cross > 0.5 ? 'crossover' : S.back > 0.5 ? 'backpedal' : d.sprint || sp > P.jogSpeed + 0.3 ? 'sprint' : sp > 2.2 ? 'jog' : 'walk';

  if (S.air) gait = 'air'; else if (S.landT < 0.25) gait = 'land';   // the air legs are set from the hips, below

  // HIPS: height, bounce per step, twist with the stride
  const hipH = 0.52 * H;
  const bobAmp = (0.012 + 0.008 * Math.min(sp, 7)) * sc * AP.animBob * k * (1 - 0.7 * S.slide);
  const bob = d.grounded ? -bobAmp * Math.cos(4 * Math.PI * (S.phase - duty / 2)) : 0;
  const airRise = S.air ? animSmooth(0, 0.12, S.airT) : 0;   // a jump extends the body out of any crouch
  const crouchDrop = (0.075 * H * S.crouch + (PL ? 0 : 0.02 * H * k * (1 - S.slide)) + 0.03 * H * S.pvW + 0.02 * H * pvDip + P.defLow / 1.9 * H * S.low) * (1 - airRise);   // a running body sits a touch lower too (the planted gait's own run height is below)
  const air = S.air ? 0.015 * H : 0;
  let hipY = hipH + bob, sway = 0;
  if (PL && S.pgGP && !S.air) {   // in the air the jump's own hip code (below) runs, as for classic
    // THE PLANTED GAIT'S HIPS (T30 step 5a, the sandbox's pelvis layer): standing height from the body's own proportions, a little lower
    // running and lower again at a sprint; walking vaults over the stance leg (highest mid-stance); running is a spring-mass bounce
    // timed from the last real touchdown, with a gravity arc between steps; the hips sway toward the stance foot; a spring smooths it.
    const gp = S.pgGP, kb = S.pgKB, run = gp.run, stand = kb.D ? kb.D.stand : kb.ankleY + 0.975 * (kb.thigh + kb.shin);
    if (!S.pgMW) { S.pgMW = animSO(2.2, 1, 0, 0); S.pgPelY = animSO(3.2, 0.5, 0, stand); S.pgSinceTD = 9; }
    const mw = animSOStep(S.pgMW, dt, S.pgMove ? 1 : 0);
    const base = stand - H * (0.014 * run + 0.012 * animSmooth(5, 9, sp)) * mw;
    let pY = animSOStep(S.pgPelY, dt, base);
    if (S.pgTD) { S.pgBobOff = (S.pgBobOff || 0) + (S.pgBobNow || 0); S.pgSinceTD = 0; S.pgTD = false; } else S.pgSinceTD += dt;
    const walkBob = 0.011 * H * Math.cos(2 * Math.PI * (2 * S.phase - gp.d));
    S.pgBobNow = animSlipY(Math.min(1, S.pgSinceTD * gp.f), 1 / gp.f, 2 * gp.d); S.pgBobOff = (S.pgBobOff || 0) * Math.exp(-dt / 0.08);
    S.pgGW = animDamp(S.pgGW || 0, S.gs ? 1 : 0, 14, dt); if (!S.gs && S.pgGW < 1e-3) S.pgGW = 0;   // M68: in a gather's two steps the running bounce dies away: the hips do what the gather asks (its sink), as before
    const runBob = (S.pgBobNow + S.pgBobOff) * (1 - S.pgGW);
    pY += AP.animBob * mw * (1 - S.slide) * ((1 - run) * walkBob + run * runBob) + (S.pgMove ? 0 : 0.003 * H * Math.sin(S.pgT * 1.7));
    sway = mw * animLerp(0.016, 0.006, run) * H * Math.cos(2 * Math.PI * (S.phase - gp.d / 2)) * (1 - S.slide) + (S.pgMove ? 0 : 0.006 * H * Math.sin(S.pgT * 0.6));
    hipY = pY;
  }
  P0.pelvis = v3((pv ? 0.45 * (S.pvPivotX || 0) * pvShift : 0) + sway, hipY - crouchDrop - landDip * sc - shotDip * sc - loadDrop - S.gDepth * H + air - 0.035 * H * AP.animPlantDrop * plantW, 0.01 * H);
  const pgHY = S.hipBase + (S.pgYawOff || 0);   // the planted gait's hips' turn, for the reach rule below (the stride's small twist left out)
  // LEG REACH: a planted foot far out in front or behind pulls the hips down so the leg can still touch it
  // (the skeleton's own leg lengths when it is loaded). This is where most of a running body's dip comes from.
  { const kb = typeof skelBuild === 'function' ? animKB(H) : { thigh: 0.245 * H, shin: 0.245 * H, hipHalf: 0.085 * H, ankleY: 0.04 * H };
    const L = (kb.thigh + kb.shin) * 0.97;
    const floorY = P0.pelvis.y - 0.14 * H;   // the hips never drop more than this to reach a foot: a stretched stance foot is pulled in instead
    for (const [f, side] of [[fL, 1], [fR, -1]]) {
      if (S.air) continue;
      const hpx = P0.pelvis.x + side * kb.hipHalf * (PL ? Math.cos(pgHY) : 1), hpz = P0.pelvis.z - (PL ? side * kb.hipHalf * Math.sin(pgHY) : 0);   // the hip joint (the planted gait's hips may be turned)
      let hx = f.x - hpx, hz = f.z - hpz, h2 = hx * hx + hz * hz;
      // planted gait: a foot on the floor holds the hips down, and so does a swinging foot reaching forward late in its swing (the hips are lowest
      // as the front leg reaches for the floor); a foot trailing behind after toe-off does not (it dragged the hips down 25 cm): out of reach, it comes in
      const Fs = PL && S.pf ? S.pf[side > 0 ? 0 : 1] : null, swinging = !!Fs && Fs.st === 'swing' && (Fs.gs || (S.pgGP && S.pgGP.run > 0.5) ? true : Fs.t >= 0.12 && (Fs.t < 0.6 || f.z < P0.pelvis.z));   // running, a swinging foot never holds the hips (a trailing foot just after toe-off dragged them down, CJ's bug log); walking, it may a little (below)
      if (!swinging) P0.pelvis.y = Math.max(Fs && Fs.st === 'swing' ? Math.max(floorY, P0.pelvis.y - AP.animPGFarDrop * H) : floorY, Math.min(P0.pelvis.y, f.y + kb.ankleY + Math.sqrt(Math.max(0, L * L - h2))));   // a walking swing foot holds the hips down only a little (a far one dropped them 27 cm, CJ's bug log)
      if (PL) pgPeel(S, side, f, P0.pelvis.y, h2, L, kb);
      const up = P0.pelvis.y - f.y - kb.ankleY, hmax = Math.sqrt(Math.max(0, L * L - up * up));   // still out of reach: the foot comes in
      if (h2 > hmax * hmax && h2 > 1e-6) { const q = hmax / Math.sqrt(h2); f.x = hpx + hx * q; f.z = hpz + hz * q; }
    } }
  // THE HIPS MOVE AT A BODY'S SPEED. The reach clamp above is a step function when a stance foot runs out of leg (a hard stop from a sprint
  // leaves the planted foot trailing, and the hips would drop 14 cm in one frame, then come back up in three). Down or up, the hips move at most
  // pelvisRate m/s while grounded, and the foot that is then out of reach is pulled in under them, as above. Not in the air, not on the frame after a landing or a teleport.
  if (d.grounded && !S.air && S.lastPelY !== undefined && S.landT > 0.02 && S.pelGround) {
    const kb = typeof skelBuild === 'function' ? animKB(H) : { thigh: 0.245 * H, shin: 0.245 * H, hipHalf: 0.085 * H, ankleY: 0.04 * H }, L = (kb.thigh + kb.shin) * 0.97;
    const lim = AP.animPelvisRate * dt, y0 = P0.pelvis.y;
    P0.pelvis.y = Math.max(S.lastPelY - lim, Math.min(S.lastPelY + lim, y0));
    if (P0.pelvis.y !== y0) for (const [f, side] of [[fL, 1], [fR, -1]]) {
      const hpx = P0.pelvis.x + side * kb.hipHalf * (PL ? Math.cos(pgHY) : 1), hpz = P0.pelvis.z - (PL ? side * kb.hipHalf * Math.sin(pgHY) : 0);
      const hx = f.x - hpx, hz = f.z - hpz, h2 = hx * hx + hz * hz; if (PL) pgPeel(S, side, f, P0.pelvis.y, h2, L, kb);
      const up = P0.pelvis.y - f.y - kb.ankleY, hmax = Math.sqrt(Math.max(0, L * L - up * up));
      if (h2 > hmax * hmax && h2 > 1e-6) { const q = hmax / Math.sqrt(h2); f.x = hpx + hx * q; f.z = hpz + hz * q; }
    }
  }
  S.lastPelY = P0.pelvis.y; S.pelGround = d.grounded && !S.air;
  // IN THE AIR: the legs hang under the hips, measured from them so they never fold up. The lead leg is nearly straight
  // and a touch forward, the trail leg bent more and behind; on the way down both reach for the floor.
  if (S.air) {
    const kb = typeof skelBuild === 'function' ? animKB(H) : { thigh: 0.245 * H, shin: 0.24 * H, hipHalf: 0.085 * H, ankleY: 0.04 * H };
    const L = kb.thigh + kb.shin, falling = d.vy < 0 ? animSmooth(0, 3, -d.vy) : 0;
    const leg = (side, ext, z) => { const r = L * ext, dz = z - P0.pelvis.z; return v3(side * kb.hipHalf * 1.1, Math.max(0, P0.pelvis.y - kb.ankleY - Math.sqrt(Math.max(0, r * r - dz * dz))), z); };
    const aL = leg(1, animLerp(0.9, 0.96, falling), 0.06 * H), aR = leg(-1, animLerp(0.76, 0.92, falling), -0.07 * H);
    const lerp3 = (a, b, t) => v3(animLerp(a.x, b.x, t), animLerp(a.y, b.y, t), animLerp(a.z, b.z, t));
    fL = lerp3(fL, aL, airRise); fR = lerp3(fR, aR, airRise);
    if (shotLegs) {   // a shot's jump: ankles, knees and hips extend to straight and stay there (a hair short of locked) while the feet are still on the floor, then the toes leave it
      const ext = d.vy > 0 ? 0.997 : animLerp(0.997, 0.985, falling), leg2 = (side, z) => { const r = L * ext, dz = z - P0.pelvis.z; return v3(side * kb.hipHalf * 1.1, Math.max(-d.o.y, P0.pelvis.y - kb.ankleY - Math.sqrt(Math.max(0, r * r - dz * dz))), z); };
      fL = leg2(1, 0.03 * H); fR = leg2(-1, -0.03 * H);
    }
  }
  S.lastL = fL; S.lastR = fR;
  P0.hipYaw = S.hipBase - 0.16 * k * (1 - S.slide) * Math.cos(2 * Math.PI * S.phase);   // the hip of the leading leg swings forward with it

  // TORSO: lean into speed and acceleration, back on a backpedal, upright-ish in a stance, bank into turns
  const leanT = AP.animLean * (0.025 * Math.min(sp, 8) * (1 - S.back) * (1 - S.slide) + animClamp(S.az * 0.018, -0.25, 0.3) - 0.1 * S.back)
    + 0.18 * S.crouch + 0.1 * S.pvW + (d.planted ? -0.08 : 0) + (S.air && !shotLegs ? 0.05 : 0) + landDip * 1.5;
  S.lean = animDamp(S.lean, animClamp(leanT, -0.35, 0.6), 10, dt);
  const rollT = AP.animLean * animClamp(S.ax * 0.02, -0.22, 0.22) - (S.plant ? S.plant.dx * 0.2 * plantW : 0);   // a plant tips the body toward the new way   // sideways acceleration (a turn) tips the body into it
  S.roll = animDamp(S.roll, rollT, 8, dt);
  P0.torsoPitch = S.lean; P0.torsoRoll = -S.roll;   // S.roll is + to the left; the pose's roll is + to the right
  P0.torsoYaw = -S.hipBase * 0.9 - 0.7 * (P0.hipYaw - S.hipBase);   // shoulders stay on facing; the stride twist is countered
  P0.hipRoll = P0.hipPitch = 0;   // the planted gait's pelvis roll and tilt (below); none otherwise
  if (PL && S.pgGP && S.pgMW && !S.air) {
    // THE PLANTED GAIT'S TRUNK (T30 step 5b, the sandbox's trunk layer; brief 1 section 5, brief 2). Forward lean grows with running speed
    // (0.05 walking, 0.10 + 0.017 (v - 3) running, at most 0.17 rad), plus 1.25 atan(a / g) while speeding up; braking keeps the trunk near
    // upright (0.3 atan) so the legs carry the tilt. Sideways acceleration leans the body into a turn. The hips twist with the stride
    // (walk 0.045 + 0.035 v, run 0.13 rad) and the shoulders counter-rotate against them (walk 0.05 to 0.10, lagging the legs; run 0.20 to
    // 0.30). Springs smooth the lean. The game's accelerations are faster than a body's (38 m/s2 starts): the lean reads them only up to what
    // shoe grip allows (0.85 g, the sandbox's friction circle), or every start would tip the body over.
    const gp = S.pgGP, run = gp.run, mw = S.pgMW.y, ph = S.phase, g = 9.81, grip = 0.85 * g, osc = 1 - S.slide;
    if (!S.pgLp) { S.pgLp = animSO(0.8, 1, 0, 0); S.pgLr = animSO(1.2, 1, 0, 0); S.pgCp = animSO(3.4, 0.65, 0, 0); S.pgCr = animSO(3.4, 0.7, 0, 0); S.pgAW = null; }
    // the accelerations in the DRAWN body's frame, from the world velocity (CJ's bug log, 16 Dec: with the body lagging its facing on quick flicks, a
    // forward lean read in the game's frame showed as a side lean; the game's frame also turns under the velocity, which reads as acceleration)
    if (!S.pgAW) S.pgAW = { vx: d.vx, vz: d.vz, ax: 0, az: 0 };
    { const W = S.pgAW; W.ax = animDamp(W.ax, (d.vx - W.vx) / Math.max(dt, 1e-3), 8, dt); W.az = animDamp(W.az, (d.vz - W.vz) / Math.max(dt, 1e-3), 8, dt); W.vx = d.vx; W.vz = d.vz; }
    const bY = d.yaw + (S.pgYawOff || 0), bs = Math.sin(bY), bc = Math.cos(bY);
    const aF = animClamp(S.pgAW.ax * bs + S.pgAW.az * bc, -grip, grip);
    const lss = animLerp(0.05, animClamp(0.10 + 0.017 * (sp - 3), 0.08, 0.17), run) * mw * (1 - S.back) * (1 - S.slide);
    const lp = animSOStep(S.pgLp, dt, AP.animLean * (lss + animClamp(aF > 0 ? 1.25 * Math.atan(aF / g) : 0.3 * Math.atan(aF / g), -0.1, 0.26)));   // at most 15 deg from speeding up (the game's 3 g flicks pinned it at 21)
    // SIDE LEAN (CJ, 16 Dec: "giving lateral inputs makes him lean over like he's about to blow away"): a body banks into a curve, by
    // atan(v w / g) with w how fast the direction of travel turns; shuffling sideways it stays nearly upright. The game's raw sideways
    // acceleration (a slide reaches full speed in a few frames) counts only a quarter, and slides and backpedals lean less.
    const vdir = Math.atan2(d.vx, d.vz), vs2 = Math.hypot(d.vx, d.vz);
    const wT = S.pgVdir !== undefined && vs2 > 1 ? animWrap(vdir - S.pgVdir) / Math.max(dt, 1e-3) : 0; S.pgVdir = vs2 > 0.3 ? vdir : undefined;
    S.pgWT = animDamp(S.pgWT || 0, animClamp(wT, -8, 8), 3.5, dt);   // a turn held for about 0.3 s, not each frame's flick (it flipped the lean 4 times a second, CJ's bug log)
    const aCent = animClamp(vs2 * S.pgWT, -grip, grip);   // + turning left (the curve's centre on the left)
    const bank = Math.atan(aCent / g) * (1 - 0.7 * Math.max(S.slide, S.back));
    const lr = animSOStep(S.pgLr, dt, AP.animLean * -animClamp(0.6 * bank, -AP.animPGBank * Math.PI / 180, AP.animPGBank * Math.PI / 180));   // + tips the top to the right (pose convention); at most animPGBank (10 deg: a sprinter on a 200 m bend leans 12 to 15)
    const twist = -osc * mw * animLerp(0.045 + 0.035 * Math.min(sp, 2.2), 0.13, run) * Math.cos(2 * Math.PI * ph);
    const lagW = animClamp(20 + 80 * sp, 20, 150) * Math.PI / 180, aTw = Math.max(0.05, 0.10 - 0.03 * sp), aTr = Math.min(0.30, 0.20 + 0.03 * (sp - 3));
    const chW = osc * mw * ((1 - run) * -aTw * Math.cos(2 * Math.PI * ph - lagW) + run * -aTr * Math.cos(2 * Math.PI * (ph + 0.04)));
    const extra = 0.18 * S.crouch + 0.1 * S.pvW + (d.planted ? -0.08 : 0) + landDip * 1.5;   // the game's stance, pivot, plant and landing leans stay on top
    P0.hipYaw = S.hipBase + twist + (S.pgYawOff || 0);   // the turn the body has not made yet rides on the hips
    // T30 step 6: the pelvis rolls (brief 1 section 5: walk +-0.035, run +-0.13 easing to +-0.09 at a sprint; the swing side drops, the stance
    // hip rises) and tilts (running: +-0.075 twice a stride, most forward just after toe-off), on top of 0.4 of the trunk lean. The chest
    // takes back 0.8 of the roll, so the shoulders stay nearly level.
    const proll = osc * mw * animLerp(0.035, animLerp(0.13, 0.09, animSmooth(5, 8, sp)), run) * Math.cos(2 * Math.PI * (ph - gp.d / 2));
    const ptilt = osc * mw * run * 0.075 * Math.cos(4 * Math.PI * (ph - 0.28));
    P0.hipRoll = animClamp(proll + 0.25 * lr, -0.12, 0.12);   // real running pelvis roll is about 5 to 8 deg (it reached 20, CJ's bug log) P0.hipPitch = 0.4 * lp + ptilt;
    P0.torsoPitch = animSOStep(S.pgCp, dt, lp + extra + (S.pgMove ? 0 : 0.015 * Math.sin(S.pgT * 1.7)));
    P0.torsoRoll = animSOStep(S.pgCr, dt, lr) + 0.2 * proll + (S.plant ? S.plant.dx * 0.2 * plantW : 0);
    P0.torsoYaw = -S.hipBase * 0.9 + chW - twist;   // relative to the hips, so the whole upper body carries the offset too
    S.lean = P0.torsoPitch; S.roll = -P0.torsoRoll;   // so a switch back to the game's own lean starts from here
  }

  // ARMS: shoulders at 0.82 H, a swing that counters the legs, elbows bent more the faster you go
  const sh = 0.82 * H, swing = AP.animSwing * k * (0.1 + 0.035 * Math.min(sp, 8)) * sc * (1 - 0.8 * S.slide);
  const cyc = Math.cos(2 * Math.PI * S.phase);
  const runArm = side => {           // side +1 left; the left arm swings forward with the right leg
    const z = -side * swing * cyc, bend = animSmooth(1.5, 5, sp);
    return v3(side * animLerp(0.14, 0.11, bend) * H, animLerp(0.47 * H, 0.6 * H, bend) + Math.max(0, z) * 0.6, 0.03 * H + z);
  };
  let hL = runArm(1), hR = runArm(-1), wL = 1, wR = 1;
  let pgArm = null;   // the planted gait's own arms (below): where each hand and elbow go, until another layer takes the hand
  if (PL && S.pgGP && S.pgMW && !S.air) { pgArm = animPGArms(S, P0, H, sp, dt); hL = pgArm[1].hand; hR = pgArm[-1].hand; }
  const pgHL = hL, pgHR = hR;
  const ready = side => v3(side * 0.28 * H, 0.5 * H - 0.02 * H * S.slide, 0.16 * H);   // defensive hands: wide, low, active
  if (d.defending || S.crouch > 0.5) {
    const kk = animSmooth(0.3, 0.9, S.crouch / Math.max(0.01, AP.animCrouch));
    const rl = ready(1), rr = ready(-1);
    hL = v3(animLerp(hL.x, rl.x, kk), animLerp(hL.y, rl.y, kk), animLerp(hL.z, rl.z, kk));
    hR = v3(animLerp(hR.x, rr.x, kk), animLerp(hR.y, rr.y, kk), animLerp(hR.z, rr.z, kk));
  }
  if (S.air && !d.ball) { const u = animSmooth(0, 0.2, S.airT) * (d.vy > 0 ? 1 : 0.6); hL.y = animLerp(hL.y, 0.95 * H, u); hR.y = animLerp(hR.y, 0.95 * H, u); hL.z = animLerp(hL.z, 0.1 * H, u); hR.z = animLerp(hR.z, 0.1 * H, u); }
  if (d.raised) hR = animToLocal(d.raised, d.o, d.yaw);
  if (d.armUp) { hR = v3(-0.1 * H, 1.12 * H, 0.08 * H); }
  // THE BALL: the ball hand rides the ball (dribble, hold, shot); the other hand guards, steadies or swings
  if (d.ballHand) {
    const bh = animToLocal(d.ballHand, d.o, d.yaw), ballSide = d.hand > 0 ? -1 : 1;   // stance.hand +1 = right = local -x
    if (d.ball === 'dribble') {
      const off = d.guarded ? v3(-ballSide * 0.2 * H, 0.6 * H, 0.17 * H) : null;    // arm bar toward the defender's side
      if (ballSide > 0) { hL = bh; if (off) hR = off; } else { hR = bh; if (off) hL = off; }
    } else {
      // held, or a shot or pass on its way: both hands on the ball, the guide hand on its side
      const r = P.ballRadius + 0.02, guide = v3(bh.x - ballSide * r * 1.1, bh.y + r * 0.6, bh.z + r * 0.3);
      if (ballSide > 0) { hL = bh; hR = guide; } else { hR = bh; hL = guide; }
    }
  }
  // THE SHOOTING ARM (a shot, before and after the release): the elbow sits under the ball and points at the basket, then extends
  // and the wrist snaps; the guide hand stays on the side of the ball until it leaves, then relaxes. The follow-through hand
  // is held until the shooter lands (the gooseneck).
  P0.poleL = P0.poleR = null;
  if (pgArm) { if (hL === pgHL) P0.poleL = pgArm[1].pole; if (hR === pgHR) P0.poleR = pgArm[-1].pole; }   // the gait's elbow direction, while its own hand target is used
  P0.wflexL = P0.wflexR = null; P0.whandL = P0.whandR = null; P0.whandWL = P0.whandWR = null; P0.headPitch = 0;
  if (shp) {
    const bs = (d.shootHand || d.hand) > 0 ? -1 : 1, r = P.ballRadius + 0.02;   // the shooting hand, not the dribbling one
    // the guide hand: on the inner side of the ball until it leaves; after the release it stays where it was, comes off to its own side and
    // holds up (never across the body), and lowers to its side once the shooter lands
    const gHome = v3(-bs * 0.26 * H, 0.6 * H, 0.1 * H);
    if (shp.rel < 0 && d.ballHand) { const bh0 = animToLocal(d.ballHand, d.o, d.yaw); S.gLast = v3(bh0.x - bs * r * 1.1, bh0.y + r * 0.6, bh0.z + r * 0.3); S.ftHand = null; }
    if (shp.rel >= 0) {
      if (d.ballHand) S.ftHand = animToLocal(d.ballHand, d.o, d.yaw);
      const ft = S.ftHand, g0 = S.gLast;
      if (ft && (S.air || shp.rel < 0.8)) {
        const o = animSmooth(0, 0.35, shp.rel), gd = g0 ? v3(g0.x - bs * 0.07 * H * o, g0.y - 0.06 * H * o, g0.z) : gHome;   // off to its own side a little, held
        const lo = S.air ? 0 : animSmooth(0, 0.45, S.landT);   // lowers to the side on landing
        if (bs > 0) { hL = ft; hR = v3(animLerp(gd.x, gHome.x, lo), animLerp(gd.y, gHome.y, lo), animLerp(gd.z, gHome.z, lo)); }
        else { hR = ft; hL = v3(animLerp(gd.x, gHome.x, lo), animLerp(gd.y, gHome.y, lo), animLerp(gd.z, gHome.z, lo)); }
      }
    }
    // the wrist (a hinge at the end of the forearm, in the shot's plane): cocked back as the ball comes up to the set point, flicking
    // through the release, then snapped over and held (the gooseneck). Included angle = 180 + flex (lab: cocked 144, release 188, snapped 217).
    const u = shp.u, flex = shp.rel >= 0 ? 0.14 + 0.5 * animSmooth(0, 0.12, shp.rel) : -0.62 * animSmooth(0.15, 0.4, u) * (1 - animSmooth(0.55, 1.0, u)) + 0.14 * animSmooth(0.55, 1.0, u);
    if (bs > 0) P0.wflexL = flex; else P0.wflexR = flex;
    const pole = v3(0, -1, 0.1);   // the elbow tucks under the ball (forearm near vertical at the set point), not flared out in front
    if (bs > 0) P0.poleL = pole; else P0.poleR = pole;
    const gp = v3(-bs * 0.6, -1, 0.1);   // the guide arm hangs its elbow low and out, the hand on the side of the ball
    if (bs > 0) P0.poleR = gp; else P0.poleL = gp;
  }
  P0.handL = hL; P0.handR = hR; P0.handWL = wL; P0.handWR = wR;
  P0.elbowL = v3(0.35 * H, sh - 0.25 * H, -0.25 * H); P0.elbowR = v3(-0.35 * H, sh - 0.25 * H, -0.25 * H);

  // HEAD: watch the ball, within what a neck can turn
  const bl = animToLocal(ballMesh.position, d.o, d.yaw);
  let want = animClamp(Math.atan2(bl.x, bl.z) - P0.torsoYaw - P0.hipYaw, -1.1, 1.1);
  if (PL && !S.air) {
    // T30 step 8, the sandbox's head lead: running, the head looks where the body is going, toward the steering direction about a step before
    // the body turns (Authie 2015, Grasso 1998), within 0.7 rad of the chest. With the ball or running hard it leads; a defender, and anyone
    // standing, keeps watching the ball.
    const dir = d.wish || (Math.hypot(d.vx, d.vz) > 0.5 ? { x: d.vx, z: d.vz } : null);
    if (dir) {
      const lw = animToLocal(v3(d.o.x + dir.x, d.o.y, d.o.z + dir.z), d.o, d.yaw), lead = animClamp(Math.atan2(lw.x, lw.z) - P0.torsoYaw - P0.hipYaw, -0.7, 0.7);
      const w = animSmooth(1.2, 3.5, sp) * (d.defending ? 0 : d.ball ? 1 : 0.7);
      want = animLerp(want, lead, w);
    }
  }
  S.headYaw = animDamp(S.headYaw, want, 8, dt);
  P0.headYaw = S.headYaw;

  P0.footL = fL; P0.footR = fR;
  // the planted gait's own foot direction and angle, unless another layer drew the foot (a pivot, a jump, the cut plant's foot is still the gait's)
  P0.footYawL = P0.footYawR = P0.footPitchL = P0.footPitchR = null;
  if (PL && !S.air && !pv && S.pgYaw) { P0.footYawL = S.pgYaw[0]; P0.footYawR = S.pgYaw[1]; P0.footPitchL = S.pgPitch[0]; P0.footPitchR = S.pgPitch[1]; }
  if (PL) animPGSync(S, d, fL, fR);
  // The drawn feet in the world, whether each is planted (on the floor, body grounded; planted gait: and not in its swing) and how far it has slid since it was planted: for the bug log (src/buglog.js).
  S.feetW = [animToWorld(fL, d.o, d.yaw), animToWorld(fR, d.o, d.yaw)];
  if (!S.ftC) S.ftC = [null, null];
  S.ftOn = [0, 0]; S.ftSlip = [0, 0];
  for (let i = 0; i < 2; i++) {
    const w = S.feetW[i], on = d.grounded && (i ? fR : fL).y < 0.02 && !(pgGatherOn() && S.pf && S.pf[i].st !== 'plant' && !pv);   // M68: a foot in its swing is never planted, however low (the planted gait knows which is which; a pivot draws its own feet)
    if (!on) { S.ftC[i] = null; continue; }
    if (!S.ftC[i]) S.ftC[i] = { x: w.x, z: w.z };
    S.ftOn[i] = 1; S.ftSlip[i] = Math.hypot(w.x - S.ftC[i].x, w.z - S.ftC[i].z);
  }
  const knee = (f, side) => v3(f.x + side * 0.02 * H, 0.28 * H, f.z + 0.3 * H);   // knees point forward, a little out
  P0.kneeL = knee(fL, 1); P0.kneeR = knee(fR, -1);
  if (PL && !S.air && S.pgYaw && S.pgKB) {
    // T30 step 7, the sandbox's knee aim: each knee points along the pelvis's forward direction plus 0.3 of its foot's direction (it bowed
    // the knees out in walking and running when it leaned on the foot more); in a defensive stance the whole foot direction and a tilt outward.
    const hy = P0.hipYaw || 0, df = animSmooth(0.3, 0.9, S.crouch), kb = S.pgKB;
    for (const [side, f, key] of [[1, fL, 'kneeL'], [-1, fR, 'kneeR']]) {
      const fy = S.pgYaw[side > 0 ? 0 : 1], wf = animLerp(0.3, 1, df);
      let kx = Math.sin(hy) + wf * Math.sin(fy), kz = Math.cos(hy) + wf * Math.cos(fy); const kl = Math.hypot(kx, kz) || 1; kx /= kl; kz /= kl;
      kx += side * 0.5 * df * Math.cos(hy); kz -= side * 0.5 * df * Math.sin(hy);   // the stance's knees out, along the hips' left
      const hx = P0.pelvis.x + side * kb.hipHalf * Math.cos(hy), hz = P0.pelvis.z - side * kb.hipHalf * Math.sin(hy);
      P0[key] = v3(hx + kx * 0.3 * H, Math.max(0.2 * H, (P0.pelvis.y + f.y) / 2), hz + kz * 0.3 * H);
    }
  }
  animShotRef(S, P0, d, H, dt);
  animShotExit(S, P0, dt, H);
  if (PL) S.pgDrawn = [animToWorld(P0.footL, d.o, d.yaw), animToWorld(P0.footR, d.o, d.yaw)];   // the feet as finally drawn this frame: a landing plants them there
  P0.gait = gait;
}

/* THE JUMP SHOT FROM MOTION CAPTURE (src/shotpose.js, src/shotref.js, docs/mocap-pipeline.md). From the take-off to the end of the clip the
   body is posed from the reference: hips, torso, head, legs, the guide arm and every elbow and wrist come from the capture, on a clock that
   lines the capture's take-off, release and landing up with the game's (the release point and time are the game's). The shooting hand
   rides the ball, whose path before the release follows the capture's hand (shotPath, src/shooting.js). Blended in over the first 0.06 s
   of the jump and out over the last 0.2 s of the clip. Set shots and free throws (on the floor) keep their own code above. */
const SHOT_HOLD = 0.12;   // s after the landing the clip stops and its pose is held and faded: the capture's own recovery swing after that (the arms flung out wide) is left out
function animShotRef(S, P0, d, H, dt) {
  P0.shoW = 0;
  const shp = d.shot;
  if (S.shotAir && shp && !S.jref) S.jref = { fade: null, last: null };
  const jr = S.jref; if (!jr) return;
  let R, w, wb;
  const tm = shp ? shotClockMap(shp.uc, shp.rel, shp.rel >= 0 && ctl.lastRelease ? shotRem0(ctl.lastRelease) : 0, shp.rel >= 0 && ctl.lastRelease ? shotApex(ctl.lastRelease) : 0) : SHOT_M.end;
  if (shp && !(tm >= SHOT_M.land + SHOT_HOLD && shp.rel >= 0)) {
    w = animSmooth(0, 0.2, S.airT); wb = animSmooth(0, 0.08, S.airT); R = shotRig(shotRefJ(tm, (d.shootHand || d.hand) < 0), H); jr.last = { R, w, wb, tm };
  } else {   // the clip is over (or the shot's animation has ended): hold its last pose and let it go over 0.35 s, so nothing snaps to the old pose
    if (!jr.last) { S.jref = null; return; }
    jr.fade = (jr.fade || 0) + dt; const k = 1 - animSmooth(0, 0.35, jr.fade);
    if (k <= 0) { S.jref = null; return; }
    // M157: the clip runs on and slows to a stop over the fade. Stopped dead it stopped the guide hand dead too, in one picture, half way down.
    R = shotBodyOn() ? shotRig(shotRefJ(Math.min(SHOT_M.end, jr.last.tm + 0.35 * (u => u - u * u / 2)(Math.min(1, jr.fade / 0.35))), (d.shootHand || d.hand) < 0), H) : jr.last.R; w = jr.last.w * k; wb = jr.last.wb * k;
  }
  if (w <= 0) return;
  const L3 = (a, b) => v3(animLerp(a.x, b.x, w), animLerp(a.y, b.y, w), animLerp(a.z, b.z, w)), B3 = (a, b) => v3(animLerp(a.x, b.x, wb), animLerp(a.y, b.y, wb), animLerp(a.z, b.z, wb));   // arms blend in over 0.2 s, the body (legs, hips, torso, head) over 0.08 s
  P0.pelvis = B3(P0.pelvis, R.pelvis);
  P0.torsoPitch = animLerp(P0.torsoPitch, R.torsoPitch, wb); P0.torsoRoll = animLerp(P0.torsoRoll, R.torsoRoll, wb); P0.torsoYaw = animLerp(P0.torsoYaw, R.torsoYaw, wb); P0.hipYaw = animLerp(P0.hipYaw, 0, wb); P0.hipRoll = animLerp(P0.hipRoll || 0, 0, wb); P0.hipPitch = animLerp(P0.hipPitch || 0, 0, wb);
  P0.headPitch = R.headPitch * wb;
  if (shotBodyOn()) { P0.shoW = w; P0.shoL = R.shoL; P0.shoR = R.shoR; }
  for (const s of ['L', 'R']) {
    if (S.air || AP.animGait !== 'planted') { P0['foot' + s] = B3(P0['foot' + s], R['foot' + s]); P0['knee' + s] = B3(P0['knee' + s], R['knee' + s]); }   // planted gait: once landed, the feet stay where they came down (the capture's feet moved in the body's frame and slid them)
    P0['hand' + s] = L3(P0['hand' + s], R['hand' + s]); P0['handW' + s] = 1;
    { const a = P0['pole' + s] || animDefPole(s), b = R['pole' + s], wp = w * w * w; P0['pole' + s] = v3(animLerp(a.x, b.x, wp), animLerp(a.y, b.y, wp), animLerp(a.z, b.z, wp)); }   // no pole under the reference = the skeleton's default bend (never the reference's at full strength: that stepped when the shot's own code ended)
    P0['wflex' + s] = P0['wflex' + s] != null ? animLerp(P0['wflex' + s], R['wflex' + s], w) : R['wflex' + s] * w;
    P0['whand' + s] = R['whand' + s]; P0['whandW' + s] = w * w * w;   // the hand turns from the hinge pose to the capture's direction by the same weight
  }
}

/* THE WAY OUT OF THE JUMP SHOT. When the clip ends the reference is held and faded over 0.35 s, but the pose underneath it is not
   steady: the shot's own arm code stops at 1.2 s after the release (shotAnim), the hands then go from the held follow-through to the
   gait's swing or to the ball (a rebound, a pickup), and the elbows' bend direction drops from the shot's to the default in one frame. In a
   live game that was a jerk of 15 to 28 body heights per second at the arms and, while running, several swings in a row (the worm). From
   the start of the fade until 0.9 s after it, the arms' targets go through a smoother that starts from what was drawn, so no step in the
   pose underneath can show. (tools/shot-exit-check.js measures it in a live game.) */
const SHOT_EXIT = { rate: 14, after: 0.9 };
const animDefPole = side => v3(side === 'R' ? -0.7 : 0.7, -0.4, -0.6);   // the skeleton's default elbow bend (src/skeleton.js, arms), in the pose's own axes
// M157 (AP.shotBody): the smoother takes over the speed the arm has, and its targets are followed by a spring that only ever changes that speed (critically damped, as far behind as the old
// one). The old one starts from rest, so a hand that was still coming down stopped dead in one picture: the guide hand's jump 0.68 s after the release.
function animExitSpring(c, v, t, dt) { const w = 2 * SHOT_EXIT.rate, e = Math.exp(-w * dt), x = c - t, q = (v + w * x) * dt; return [t + (x + q) * e, (v - w * q) * e]; }
function animShotExit(S, P0, dt, H) {
  const jr = S.jref, keep = shotBodyOn();
  if (jr && jr.fade != null) S.exitT = SHOT_EXIT.after + 0.35; else if (!jr && S.exitT > 0) S.exitT -= dt; else if (!jr) S.exitT = 0;
  const V = ['handL', 'handR', 'poleL', 'poleR', 'whandL', 'whandR'], N = ['wflexL', 'wflexR', 'whandWL', 'whandWR'];
  if (!(S.exitT > 0) || S.shotAir) {
    S.exSm = null;
    if (!keep || !jr) S.exWas = null; else { const was = S.exWas = { dt }; for (const key of V) was[key] = P0[key] ? v3(P0[key].x, P0[key].y, P0[key].z) : null; for (const key of N) was[key] = P0[key]; }   // what was drawn in the picture before, for the speed
    return;
  }
  const k = 1 - Math.exp(-SHOT_EXIT.rate * dt);
  if (!S.exSm) {
    S.exSm = {}; for (const key of V) S.exSm[key] = P0[key] ? v3(P0[key].x, P0[key].y, P0[key].z) : (/^pole/.test(key) ? animDefPole(key.slice(4)) : null); for (const key of N) S.exSm[key] = P0[key] != null ? P0[key] : null;
    if (keep) { const w = S.exWas, f = dt > 0 ? 1 / dt : 0, v = S.exSm.v = {}; for (const key of V) { const a = P0[key], b = w && w[key]; v[key] = a && b ? v3((a.x - b.x) * f, (a.y - b.y) * f, (a.z - b.z) * f) : v3(); } for (const key of N) v[key] = w && w[key] != null && P0[key] != null ? (P0[key] - w[key]) * f : 0; }
    return;
  }
  const sm = S.exSm, v = keep && sm.v;
  const go = (c, t, key) => { if (!v) { c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k; c.z += (t.z - c.z) * k; return; } for (const a of ['x', 'y', 'z']) [c[a], v[key][a]] = animExitSpring(c[a], v[key][a], t[a], dt); };
  const mix = 1 - Math.min(1, S.exitT / 0.4);   // over the last 0.4 s the smoothing lets go: what is drawn comes level with the target, so ending it is no step
  for (const key of V) {
    const t = P0[key], c = sm[key];
    if (!t && /^pole/.test(key)) { go(c, animDefPole(key.slice(4)), key); P0[key] = v3(c.x, c.y, c.z); continue; }   // no pole: ease to the skeleton's default, so dropping it at the end is no step
    if (!t) { P0[key] = c ? v3(c.x, c.y, c.z) : null; continue; }   // a hand direction that is gone is held
    if (!c) { sm[key] = v3(t.x, t.y, t.z); continue; }
    go(c, t, key); P0[key] = v3(c.x + (t.x - c.x) * mix, c.y + (t.y - c.y) * mix, c.z + (t.z - c.z) * mix);
  }
  for (const key of N) { const t = P0[key], g = t != null ? t : 0; if (sm[key] == null) { sm[key] = t != null ? t : null; continue; } if (v) [sm[key], v[key]] = animExitSpring(sm[key], v[key], g, dt); else sm[key] += (g - sm[key]) * k; P0[key] = sm[key] + (g - sm[key]) * mix; }
}

/* ============================================================
   PREVIEW: a thin stick figure from the pose with its own simple IK, for tuning before the skeleton draws it.
   ============================================================ */
const animPrev = {};
function animPreviewFor(who) {
  if (animPrev[who]) return animPrev[who];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(15 * 2 * 3), 3));
  const ln = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: who === 'def' ? '#ffd0c4' : who === 'mate' ? '#d4f2ff' : '#fff6c8', depthTest: false }));
  ln.renderOrder = 3; ln.frustumCulled = false; ln.visible = false; scene.add(ln);
  return (animPrev[who] = ln);
}
function animIK(a, t, l1, l2, pole) {   // two-bone: the joint between root a and target t, bent toward pole
  let dx = t.x - a.x, dy = t.y - a.y, dz = t.z - a.z; let d = Math.hypot(dx, dy, dz) || 1e-6;
  const dc = Math.min(d, l1 + l2 - 1e-4); dx /= d; dy /= d; dz /= d;
  const x = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let px = pole.x - a.x, py = pole.y - a.y, pz = pole.z - a.z; const pd = px * dx + py * dy + pz * dz; px -= pd * dx; py -= pd * dy; pz -= pd * dz;
  const pl0 = Math.hypot(px, py, pz) || 1; px /= pl0; py /= pl0; pz /= pl0;
  return { j: v3(a.x + dx * x + px * h, a.y + dy * x + py * h, a.z + dz * x + pz * h), e: v3(a.x + dx * dc, a.y + dy * dc, a.z + dz * dc) };
}
function animDrawPreview(who, d) {
  const ln = animPreviewFor(who), on = AP.animPreview && (who !== 'def' || def.on) && (who !== 'mate' || P.mateOn);
  ln.visible = on; if (!on) return;
  const p = ANIM[who].pose, H = d.H, cp = Math.cos(p.torsoPitch), spt = Math.sin(p.torsoPitch);
  const T = 0.3 * H, chest = v3(p.pelvis.x + Math.sin(p.torsoRoll) * T, p.pelvis.y + T * cp, p.pelvis.z + T * spt);
  const head = v3(chest.x, chest.y + 0.12 * H, chest.z + 0.02 * H);
  const hipL = v3(0.085 * H, p.pelvis.y, p.pelvis.z), hipR = v3(-0.085 * H, p.pelvis.y, p.pelvis.z);
  const shL = v3(chest.x + 0.12 * H, chest.y - 0.02 * H, chest.z), shR = v3(chest.x - 0.12 * H, chest.y - 0.02 * H, chest.z);
  const legL = animIK(hipL, p.footL, 0.245 * H, 0.21 * H, p.kneeL), legR = animIK(hipR, p.footR, 0.245 * H, 0.21 * H, p.kneeR);
  const armL = animIK(shL, p.handL, 0.17 * H, 0.15 * H, p.elbowL), armR = animIK(shR, p.handR, 0.17 * H, 0.15 * H, p.elbowR);
  const segs = [[p.pelvis, chest], [chest, head], [hipL, hipR], [shL, shR], [hipL, legL.j], [legL.j, legL.e], [hipR, legR.j], [legR.j, legR.e],
    [shL, armL.j], [armL.j, armL.e], [shR, armR.j], [armR.j, armR.e]];
  const buf = ln.geometry.attributes.position.array; let i = 0;
  for (const [a, b] of segs) for (const q of [a, b]) { const w = animToWorld(q, d.o, d.yaw); buf[i++] = w.x; buf[i++] = w.y; buf[i++] = w.z; }
  while (i < buf.length) buf[i++] = 0;
  ln.geometry.attributes.position.needsUpdate = true;
}

// Called once per drawn frame from frame() in loop.js, after the characters are placed.
function updateAnim(dt) {
  { const pv = animPivot(); pivotMark.visible = !!pv; if (pv) pivotMark.position.set(pv.x, player.position.y - PLFEET + 0.012, pv.z); }
  if (!AP.animOn) { for (const k in animPrev) animPrev[k].visible = false; return; }
  dt = Math.min(dt, 0.1) * (P.timeScale || 1);
  for (const who of ['player', 'mate', 'def']) {
    if (who === 'def' && !def.on) continue;
    const d = animDrive(who);
    animStep(who, d, dt);
    animDrawPreview(who, d);
  }
  // M52: 5v5's six extra seats on the same layer as the help seat (their stance light, not skelPose's legacy crouch of crouch x height)
  if (typeof five === 'function' && five() && FIVE.made) for (const p of players) { if (p.role !== 'spot') continue; ANIM.help = p.anim; animStep('help', animDrive('help', 0, p), dt); p.anim.stepped = true; }
  if (typeof twoOn === 'function' && twoOn() && CTX.help) { ANIM.help = CTX.help.anim; animStep('help', animDrive('help'), dt); }
}

// Tuning panel: its own folder, saved under its own key (see the note at the top).
{
  const fA = gui.addFolder('Animation (visual only)').close();
  const addA = (key, min, max, step, name, tip) => { const c = fA.add(AP, key, min, max, step).name(name); c.domElement.title = tip; c.onFinishChange(animSave); return c; };
  fA.add(AP, 'animOn').name('Animate bodies').onFinishChange(animSave).domElement.title = 'Build running, sliding, jumping and arm poses from the physics. Off: the skeleton uses its own simple stride.';
  fA.add(AP, 'animGait', { 'Classic': 'classic', 'Planted (new, T30)': 'planted' }).name('Gait').onFinishChange(v => { animSave(); log('ANIM', 'Gait: ' + v); }).domElement.title = 'Classic: the feet swing back and forth under the body and slide while down. Planted (new): each foot stays fixed on the floor while it is down and steps to a spot predicted from your movement, with cadence from measured walking and running. The game moves the body the same either way.';
  addA('animPGBank', 0, 30, 0.5, 'Bank into turns (planted, deg)', 'Planted gait: the most the body leans into a turn it holds. CJ\'s bug log: it flapped at 26 deg on zig-zags.');
  addA('animPGFarDrop', 0, 0.14, 0.005, 'Step instead of dip (planted)', 'Planted gait: a planted foot the leg could only reach with the hips this share of height lower is stepped instead; a walking swing foot holds the hips down at most this much. CJ\'s bug log: they dropped 27 cm on quick changes.');
  addA('animPGSwing', 0, 1.5, 0.01, 'Arm swing (planted)', 'Planted gait: how big the arm swing is, as a share of the sandbox\'s (1). Started at 0.6 because the full swing read far too big in the game.');
  addA('animTurnRate', 200, 3000, 10, 'Body turn speed (deg/s)', 'Planted gait: the fastest the drawn body turns to follow your facing. The game itself can turn faster; the body catches up at this rate.');
  addA('animStartAccel', 2, 20, 0.1, 'Hard-start steps (m/s²)', 'Planted gait: speeding up at this rate or more, the steps are the quick, short steps of a sprint start. Lower: more starts use them.');
  fA.add(AP, 'animPreview').name('Pose preview lines').onFinishChange(animSave).domElement.title = 'Draw the animation pose as thin lines over each player, for tuning these sliders.';
  addA('animStride', 0.5, 1.6, 0.01, 'Step length', 'Longer steps mean a slower cadence at the same speed. Feet never skate: cadence follows the real ground speed.');
  addA('animBob', 0, 2, 0.01, 'Hip bounce', 'How much the hips rise and fall with each step.');
  addA('animLean', 0, 2, 0.01, 'Lean', 'Leaning forward with speed and acceleration, back when braking or backpedalling, and banking into turns.');
  addA('animSwing', 0, 2, 0.01, 'Arm swing', 'How far the free arms swing against the legs.');
  addA('animCrouch', 0, 1.6, 0.01, 'Stance depth', 'How low the defensive and protect stances sit.');
  addA('animCrossHip', 0, 1.6, 0.01, 'Crossover hip turn', 'How far the hips open toward travel in a crossover step (radians, 1.57 = fully sideways). The shoulders stay square to facing.');
  addA('animPlantDrop', 0, 3, 0.01, 'Plant dip', 'How far the hips sink while a foot is planted for a sharp cut or a slide reversal.');
  addA('animLandDip', 0, 2, 0.01, 'Landing dip', 'How deep the knees bend on landing, scaled by how fast you came down.');
  addA('swingClear', 0, 1, 1, 'Swinging foot clears the floor (0/1)', 'M109, planted gait. On: a foot in the air stays off the floor until it lands, however low the hips are, and comes straight down. Off: it drags along the floor when a man slows, turns or guards.');
  addA('gatherSteps', 0, 1, 1, 'Gather takes two steps (0/1)', 'M68, planted gait. On: a layup or dunk gathers with two real steps, the plant foot down and still before the jump. Off: the running stride runs on through the gather, one heel kicked up behind.');
  addA('shoulderKeep', 0, 1, 1, 'Hand up: shoulder stays on (0/1)', 'M204. On: with a hand up he stretches, legs and trunk, and his shoulder stays on his body. Off: the shoulder floats up to the hand. Drawing only.');
  addA('shotBody', 0, 1, 1, 'Jump shot fits the body (0/1)', 'M157, planted gait. On: the jump shot is worked out for the body that is drawn, so after the release the arm bends and comes down and the shoulder stays in the body. Off: worked out with the stick figure\'s longer arms.');
  addA('animPelvisRate', 0.5, 8, 0.1, 'Hip speed (m/s)', 'The most the hips rise or sink while grounded. Stops a planted foot out of reach from dropping them in one frame.');
}

