// skeleton.js: A primitive stick skeleton for you, the teammate and the defender: joints and bones (head, neck,
// shoulders, elbows, wrists, hands, pelvis, hips, knees, ankles, feet) sized from height and wingspan, two-bone IK
// that puts each hand on a target, and a simple stride. Drawing only: it runs from frame() and never touches the
// physics, so the headless sim and the regression run are unchanged. The collision capsules stay what they were.
//
// WHERE THE HANDS GO, first match wins, per hand:
//   1. handTargets(who), if a file defines it (the reach state: rebounds, passes, blocks, pokes, oops).
//      who is 'you', 'mate' or 'def'; it returns { L, R }, each null or { x, y, z, w } in world metres (palm centre,
//      w 0..1 blends from the default pose to the target).
//   2. The game's own hand marker (the ball hand: dribble, hold, shot, dunk, follow-through) on the side it is on.
//   3. The raised arm and the poke the game already draws (your right stick, the defender's contest).
//   4. Rest: hanging at the side.
// A target out of reach gives a straight arm pointing at it: the skeleton never stretches.
'use strict';

/* PROPORTIONS: fractions of height (standard anthropometric tables, rounded). The ARMS are the game's own arm envelope
   from src/reach.js, so the skeleton can touch exactly what the game lets a player touch, no more and no less:
   shoulders at REACH_SHOULDER_Y x height, REACH_SHOULDER_W x height either side of the middle, and shoulder to palm
   centre = reachArm(), the standing reach fit (0.5 x height + 0.79 x wingspan) less the shoulder height. The arm bones
   are 0.06 x height shorter than that, and the shoulder girdle makes it up by rising and reaching toward a far target
   (as a real shoulder does reaching overhead), so a resting arm hangs at a natural length and a straight arm overhead
   still puts the palm at standing reach. */
const SKEL_SH_Y = typeof REACH_SHOULDER_Y === 'number' ? REACH_SHOULDER_Y : 0.82, SKEL_SH_W = typeof REACH_SHOULDER_W === 'number' ? REACH_SHOULDER_W : 0.12;
const SKEL_SHRUG = 0.06;   // share of height the shoulder can rise and reach out
const skelArmLen = (H, W) => typeof reachArm === 'function' ? reachArm({ h: H, ws: W }) : Math.max(0.3, 0.5 * H + 0.79 * W - SKEL_SH_Y * H);
function skelBuild(H, W) {
  const shHalf = SKEL_SH_W * H, reach = skelArmLen(H, W), hand = 0.108 * H, rest = Math.max(0.2, reach - SKEL_SHRUG * H - hand / 2);
  return {
    H, W, shHalf, reach,                                       // reach: shoulder to palm centre, the game's arm length
    upper: 0.54 * rest, fore: 0.46 * rest, hand,               // shoulder to elbow, elbow to wrist, wrist to fingertips
    shY: SKEL_SH_Y * H, neckY: 0.865 * H, headY: 0.935 * H, headR: 0.062 * H,
    hipY: 0.52 * H, hipHalf: 0.085 * H, ankleY: 0.04 * H, footLen: 0.15 * H,
    thigh: 0.245 * H, shin: (0.52 - 0.04 - 0.245 + 0.005) * H   // hip to knee, knee to ankle: together 0.005 x height longer than hip to ankle, so a standing leg reaches the floor with a slight bend
  };
}

// Two-bone IK: from root S toward target T with bone lengths a and b, bending toward pole (a direction).
// Returns the middle joint and the end point actually reached (T, or the closest point the chain can reach).
const _v = (x, y, z) => ({ x, y, z });
const vsub = (p, q) => _v(p.x - q.x, p.y - q.y, p.z - q.z), vadd = (p, q) => _v(p.x + q.x, p.y + q.y, p.z + q.z);
const vmul = (p, k) => _v(p.x * k, p.y * k, p.z * k), vdot = (p, q) => p.x * q.x + p.y * q.y + p.z * q.z, vlen = p => Math.hypot(p.x, p.y, p.z), vnorm = p => vmul(p, 1 / (vlen(p) || 1e-9));
const vlerp = (p, q, t) => _v(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, p.z + (q.z - p.z) * t);
const SKEL_SWIVEL = 0.12, SKEL_HTURN = 0.6;   // rad per drawn frame: the most an elbow turns about its arm, and the most a hand turns at the wrist
// the direction want, but turned from prev by at most max radians (prev null = want as it is)
function skelTurn(prev, want, max) {
  if (!prev) return want;
  const cs = Math.max(-1, Math.min(1, vdot(prev, want))), ang = Math.acos(cs); if (ang <= max) return want;
  let perp = vsub(want, vmul(prev, cs)), pl = vlen(perp); if (pl < 1e-6) return prev; perp = vmul(perp, 1 / pl);
  return vadd(vmul(prev, Math.cos(max)), vmul(perp, Math.sin(max)));
}
function ik2(S, T, a, b, pole) {
  const d = vsub(T, S), L0 = vlen(d) || 1e-6, u = vmul(d, 1 / L0);
  const L = Math.max(Math.abs(a - b) + 1e-3, Math.min(a + b - 1e-4, L0));
  let p = vsub(pole, vmul(u, vdot(pole, u))), pl = vlen(p);
  if (pl < 1e-4) { p = Math.abs(u.y) < 0.9 ? vsub(_v(0, 1, 0), vmul(u, u.y)) : _v(1, 0, 0); pl = vlen(p); }
  p = vmul(p, 1 / pl);
  const ca = Math.max(-1, Math.min(1, (a * a + L * L - b * b) / (2 * a * L))), sa = Math.sqrt(1 - ca * ca);
  return { mid: vadd(S, vadd(vmul(u, a * ca), vmul(p, a * sa))), end: vadd(S, vmul(u, L)) };
}

/* POSE: world joint positions for one figure.
   f: { x, feetY, z, yaw, H, W, vx, vz, air, crouch, gait, hands: { L, R }, anim }
   hands are world palm targets ({ x, y, z, w? }) or null. anim is the locomotion layer's pose (animPose(who)), or
   null: { pelvis, hipYaw, torsoPitch, torsoRoll, torsoYaw, headYaw, footL/R, kneeL/R, handL/R, handWL/R }, all in
   the character's local frame (origin at the feet, +z forward, +y up, +x the character's LEFT), metres and radians.
   Every field is optional: what is missing comes from the built-in pose (stand, a stride from distance covered,
   knees tucked in the air). */
/* M204 (AP.shoulderKeep): A HAND UP KEEPS ITS SHOULDER ON THE BODY. The game asks for a raised hand where a man standing straight would have it (defArmAt), and draws him low in his stance: the shoulder used to make up
   the whole difference, up to 28 cm above the base of the neck. Now it rises as far as a real one (SKEL_UP.shrug), and the rest comes from the body, only as much as the hand needs (u, 0 to 1: skelStretch): the legs
   straighten as far as the feet allow, the trunk comes upright and bends so that the raised arm's side is the high one. What is still missing, the hand stays short of. u moves as fast as a hand goes up (armRaiseTime),
   both ways, and a raised hand that is let go comes down in the same time, round the front (it dropped to the hip in one picture). The hand on the ball, a jump shot and a dunk's own shoulder are not touched. Drawing only.
   M206: a layup's hand too, once the ball has left it (hands.gone): its shoulder no higher than a real one, so the hand sinks with him as he lands. He does not stretch for it: nothing is up there any more.
   shrug: 0.04 x height, 7.6 cm at 1.90 m: the middle of 5 to 10 cm for an arm reaching straight up [est.]. (Ludewig 2009, bone pins, PMC2657311: in a free raise the collarbone comes up 6 degrees and the shoulder blade turns 39: less than this; the rest is the shrug of a man who reaches.)
   leg: how straight a leg gets. pitch: the trunk's lean forward that is left, rad. bend: sideways, rad. */
const SKEL_UP = { shrug: 0.04, leg: 0.985, pitch: 0.03, bend: 0.15 };
const skelUp01 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const skelUpHand = (f, A, n) => AP.shoulderKeep > 0 && (n !== f.hands.mark || !!f.hands.gone) && !f.shAt && !(A.shoW > 0);   // may this hand be a raised one: not the ball's (M206: but the one a layup has left, hands.gone), no shot, no dunk
// the most the shoulder gives toward a target T: as ever for a hand that goes out or down (a crouch or a lean is made up too), a real shoulder's rise for one that goes up (hands.up: the contest arm, from the first picture on its way)
function skelShrugMost(f, k, S, T, keep) {
  const old = SKEL_SHRUG * f.H + Math.max(0, f.feetY + k.shY - S.y); if (!keep) return old;
  const d = vsub(T, S), e = f.hands.up ? 1 : skelUp01(-0.3, 0.1, d.y / (vlen(d) || 1)); return old + (SKEL_UP.shrug * f.H - old) * e;
}
// Straightens him for a raised hand: pel (changed in place), pitch and roll; at(pel, pitch, roll) gives his two shoulders. Returns { pitch, roll }. ankles: where the feet hold the legs.
function skelStretch(f, A, k, pel, pitch, roll, at, ankles) {
  const M = f.carry || f.swv; if (!(AP.shoulderKeep > 0) || !M) return null;
  const bones = k.upper + k.fore + k.hand * 0.5, L = (k.thigh + k.shin) * SKEL_UP.leg, y0 = pel.y, w = { L: 0, R: 0 }, S0 = at(pel, pitch, roll);
  for (const n of ['L', 'R']) { const t = f.hands[n]; if (!t || n === f.hands.mark || !skelUpHand(f, A, n)) continue; const d = vsub(t, S0[n]); w[n] = skelUp01(0, 0.6, d.y / (vlen(d) || 1)) * (t.w == null ? 1 : Math.max(0, Math.min(1, t.w))); }
  const up = Math.max(w.L, w.R), K = M.keep && simTime - M.keep.t >= 0 && simTime - M.keep.t <= 0.1 ? M.keep : (M.keep = { t: simTime, u: 0, side: 0, y: null });
  const dt = simTime - K.t; K.t = simTime; if (up <= 0 && K.u <= 0) { K.y = null; K.side = 0; return null; }
  const top = Math.max(y0, Math.min(...ankles.map(a => a.y + Math.sqrt(Math.max(0, L * L - (a.x - pel.x) ** 2 - (a.z - pel.z) ** 2)))));   // as high as the hips go with both feet where they are
  if (up > 0) K.side = w.L - w.R;
  const pose = u => ({ p: _v(pel.x, y0 + (top - y0) * u, pel.z), pitch: pitch + (Math.min(pitch, SKEL_UP.pitch) - pitch) * u, roll: roll + SKEL_UP.bend * K.side * u });
  const short = u => { const q = pose(u), S = at(q.p, q.pitch, q.roll); let m = 0; for (const n of ['L', 'R']) if (w[n] > 0) m = Math.max(m, vlen(vsub(f.hands[n], S[n])) - bones - SKEL_UP.shrug * f.H); return m; };
  let want = 0; if (up > 0 && short(0) > 0) { let a = 0, b = 1; if (short(1) > 0) a = 1; else for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (short(m) > 0) a = m; else b = m; } want = (a === 1 ? 1 : b) * up; }
  const most = dt / Math.max(0.02, P.armRaiseTime); K.u += Math.max(-most, Math.min(most, want - K.u));
  const q = pose(K.u); pel.y = q.p.y;
  if (K.y !== null) { const lim = AP.animPelvisRate * dt, y = pel.y - f.feetY; pel.y = f.feetY + Math.max(K.y - lim, Math.min(K.y + lim, y)); }   // the hips at a body's speed (as src/anim.js has them), the landing too
  pel.y = Math.min(pel.y, top); K.y = pel.y - f.feetY;
  return q;
}
function skelPose(f) {
  const k = (typeof sbOn === 'function' && sbOn() ? sbSkel : skelBuild)(f.H, f.W), A = f.anim || {};   // the new body (src/sbody.js) is drawn on its own proportions
  const fx = Math.sin(f.yaw), fz = Math.cos(f.yaw), rx = -fz, rz = fx;          // forward, right (as the hand anchors)
  const dirW = (side, up, fwd) => _v(rx * side + fx * fwd, up, rz * side + fz * fwd);
  const at = (side, up, fwd) => vadd(_v(f.x, f.feetY, f.z), dirW(side, up, fwd));
  const loc = p => at(-p.x, p.y, p.z);                                           // local (+x left) to world
  const turn = (yaw, side, up, fwd) => { const c = Math.cos(yaw), s = Math.sin(yaw); return dirW(side * c - fwd * s, up, fwd * c + side * s); };   // yaw +: turn left
  const sp = Math.hypot(f.vx, f.vz), c = f.crouch * f.H, spine = k.shY - k.hipY;
  const pelvis = A.pelvis ? loc(A.pelvis) : at(0, k.hipY - c, 0);
  let pitch = A.torsoPitch != null ? A.torsoPitch : Math.atan2(Math.min(0.06, sp * 0.008) * f.H / 1.9, spine);
  if (f.hands.low > 0) {   // M158: he bends for a low ball: his back takes half of it, no further over than 60 degrees (a runner leans already), his knees the rest
    const c0 = Math.cos(pitch), p = Math.max(pitch, Math.min(Math.PI / 3, Math.acos(Math.max(-1, c0 - f.hands.low * 0.5 / spine)))); pelvis.y -= Math.max(0, f.hands.low - spine * (c0 - Math.cos(p))); pitch = p;
  }
  let roll = A.torsoRoll || 0; const tYaw = (A.hipYaw || 0) + (A.torsoYaw || 0);
  // torso frame: up leans forward by pitch and sideways by roll (roll +: lean to the right), turned by tYaw
  const tFwd = turn(tYaw, 0, 0, 1), tRight = turn(tYaw, 1, 0, 0);
  const upOf = (p, r) => vadd(vadd(vmul(_v(0, 1, 0), Math.cos(p) * Math.cos(r)), vmul(tFwd, Math.sin(p))), vmul(tRight, Math.sin(r)));
  const shOf = up => { if (!(typeof sbOn === 'function' && sbOn())) return tRight; const d = vdot(tRight, up), r = vsub(tRight, vmul(up, d)), l = vlen(r) || 1; return vmul(r, 1 / l); };   // the line of the shoulders (see ARMS)
  if (A.footL && A.footR) {   // M204
    const q = skelStretch(f, A, k, pelvis, pitch, roll, (p, a, r) => { const u = upOf(a, r), c = vadd(p, vmul(u, spine)), l = vmul(shOf(u), k.shHalf); return { L: vsub(c, l), R: vadd(c, l) }; },
      [[1, A.footL], [-1, A.footR]].map(([s, p]) => { const a = loc(_v(p.x, p.y + k.ankleY, p.z)), h = turn(A.hipYaw || 0, -s * k.hipHalf, 0, 0); return vsub(a, h); }));   // each ankle as seen from the middle of the hips
    if (q) { pitch = q.pitch; roll = q.roll; }
  }
  const tUp = upOf(pitch, roll);
  const chest = vadd(pelvis, vmul(tUp, spine)), neck = vadd(pelvis, vmul(tUp, k.neckY - k.hipY));
  const hp = A.headPitch || 0, head = vadd(neck, vmul(hp ? vadd(vmul(tUp, Math.cos(hp)), vmul(tFwd, Math.sin(hp))) : tUp, k.headY - k.neckY));   // headPitch (a shot's reference): the head tilts from the torso's up toward the front
  const J = { pelvis, chest, neck, head };
  J._x = { tLeft: vmul(tRight, -1), tUp, floor: f.feetY };   // frames for the new body's adapter (src/sbody.js)
  const hFwd = turn(tYaw + (A.headYaw || 0), 0, 0, 1);
  J.nose = vadd(head, vadd(vmul(hFwd, k.headR * 0.95), _v(0, -0.15 * k.headR, 0)));
  J._x.hFwd = hFwd;

  // LEGS: feet stride along the direction of travel (phase from distance covered), knees bend forward.
  const hipRight0 = turn(A.hipYaw || 0, 1, 0, 0), hipFwd = turn(A.hipYaw || 0, 0, 0, 1);
  // the pelvis may also roll (hipRoll, + raises the left hip) and tilt (hipPitch, + tips it forward): set by the planted gait (T30); 0 otherwise
  const hr = A.hipRoll || 0, hpt = A.hipPitch || 0, hipRight = hr ? vsub(vmul(hipRight0, Math.cos(hr)), _v(0, Math.sin(hr), 0)) : hipRight0;
  J._x.hipLeft = vmul(hipRight, -1);
  { const u1 = vadd(_v(0, Math.cos(hr), 0), vmul(hipRight0, Math.sin(hr))); J._x.hipUp = vadd(vmul(u1, Math.cos(hpt)), vmul(hipFwd, Math.sin(hpt))); }
  for (const s of [-1, 1]) {
    const n = s > 0 ? 'R' : 'L', hip = vadd(pelvis, vmul(hipRight, s * k.hipHalf));
    let ank;
    if (A['foot' + n]) { const p = A['foot' + n]; ank = loc(_v(p.x, p.y + k.ankleY, p.z)); }
    else if (f.air) ank = at(s * k.hipHalf, k.hipY - c - (k.thigh + k.shin) * 0.82, -0.03 * f.H);   // tucked in the air
    else {
      const ph = f.gait + (s > 0 ? 0 : Math.PI), stride = Math.min(1, sp / 4) * 0.22 * f.H;
      const ux = sp > 0.05 ? f.vx / sp : fx, uz = sp > 0.05 ? f.vz / sp : fz;
      const swing = Math.sin(ph) * stride * 0.5, lift = Math.max(0, Math.cos(ph)) * Math.min(1, sp / 3) * 0.06 * f.H;
      ank = _v(hip.x + ux * swing, f.feetY + k.ankleY + lift, hip.z + uz * swing);
    }
    const pole = A['knee' + n] ? vsub(loc(A['knee' + n]), hip) : hipFwd;
    const leg = ik2(hip, ank, k.thigh, k.shin, pole);
    J['hip' + n] = hip; J['knee' + n] = leg.mid; J['ankle' + n] = leg.end;
    // the foot: along the hips unless the pose gives it its own direction (footYaw, local, + turns it left) and angle (footPitch, + toes
    // up). The planted gait (T30) sets both, so a planted foot keeps its direction on the floor and rolls onto the ball of the foot.
    { const fyw = A['footYaw' + n], fp = A['footPitch' + n] || 0, fd = fyw != null ? turn(fyw, 0, 0, 1) : hipFwd, lf = k.footLen * 0.75, dn = k.ankleY * 0.6, cp = Math.cos(fp), sp2 = Math.sin(fp);
      J['toe' + n] = vadd(vadd(leg.end, vmul(fd, lf * cp + dn * sp2)), _v(0, lf * sp2 - dn * cp, 0)); J._x['fdir' + n] = fd; J._x['fpitch' + n] = fp; }
  }

  // ARMS: shoulder to a palm target. The chain is upper arm, then forearm plus half the hand (palm centre); the hand
  // carries on straight to the fingertips. Elbows point back, out and a little down.
  // the new body (T30): the shoulder line tilts with the trunk's roll, as its chest mesh does (level shoulders on a leaning spine sheared the
  // chest and the arms came off the mesh's shoulders); the classic stick figure keeps them level
  const shRight = shOf(tUp);
  for (const s of [-1, 1]) {
    const n = s > 0 ? 'R' : 'L'; let S = f.shAt && f.shAt.side === n ? f.shAt.p : vadd(chest, vmul(shRight, s * k.shHalf));   // M59: a shoulder given by the game (a dunk)
    if (A.shoW > 0) { const o = A['sho' + n]; S = vlerp(S, vadd(chest, dirW(-o.x, o.y, o.z)), A.shoW); }   // M157: in a jump shot the line of the shoulders tilts as the recorded shooter's (src/shotpose.js); each stays half a shoulder width from the chest
    let rest = vadd(S, vadd(vmul(tRight, s * 0.06 * f.H), vadd(_v(0, -(k.upper + k.fore + k.hand * 0.5) * 0.97, 0), vmul(tFwd, 0.03 * f.H))));
    if (A['hand' + n]) { const w = A['handW' + n] == null ? 1 : A['handW' + n]; rest = vlerp(rest, loc(A['hand' + n]), Math.max(0, Math.min(1, w))); }
    const t = f.hands[n];
    let T = t ? (t.w == null || t.w >= 1 ? t : vlerp(rest, t, Math.max(0, t.w))) : rest;
    if (f.hands.slew) {   // carry the target there at a hand's speed instead of jumping
      const sl = f.hands.slew, last = sl[n], lim = P.dribbleHandSpeed * f.H / 1.9 * sl.dt;
      if (last && sl.on) { const d = vsub(T, last), dl = vlen(d); if (dl > lim && dl > 1e-9) T = vadd(last, vmul(d, lim / dl)); }
      sl[n] = { x: T.x, y: T.y, z: T.z };
    }
    const S0 = S, upHand = skelUpHand(f, A, n); if (upHand) T = skelLower(f, k, n, T, S, t, tFwd);   // M204
    if (f.carry) { T = skelCarry(f, n, T, S, k, upHand); if (f.hands.slew) f.hands.slew[n] = { x: T.x, y: T.y, z: T.z }; }   // M160
    // SHRUG: past the arm bones' length the shoulder rises and reaches toward the target, up to SKEL_SHRUG x height plus
    // whatever a lean or a crouch took off the game's shoulder, so any target the game allows is touched. Past that the
    // arm stops straight at full length, pointing at it: a hand never leaves the arm.
    { const bones = k.upper + k.fore + k.hand * 0.5, d = vsub(T, S), dl = vlen(d), short = dl - bones;
      const most = skelShrugMost(f, k, S, T, upHand);   // M204: a raised hand's shoulder no further than a real one's
      if (short > 0 && dl > 1e-6) S = vadd(S, vmul(d, Math.min(short, most) / dl)); }
    if (f.carry || f.swv) skelLowerOf(f.carry || f.swv, n).S = S0;   // M206
    const dflt = vadd(vadd(vmul(tRight, s * 0.7), _v(0, -0.4, 0)), vmul(tFwd, -0.6));   // elbows point back, out and down
    let pole = A['pole' + n] ? dirW(-A['pole' + n].x, A['pole' + n].y, A['pole' + n].z) : dflt;   // a shot's arm points its elbow at the basket
    // A pole that lies along the arm (a guide arm hanging with its elbow pointed down) says nothing about which way the elbow bends, and the
    // elbow flips from side to side as the hand moves a little (the "worm" after a shot, 20 body heights per second at the elbow). Where
    // the part of the pole across the arm is under half of its length, the default bend direction is mixed in, by how much is missing.
    if (A['pole' + n]) { const ax = vnorm(vsub(T, S)), pl = vlen(pole) || 1e-9, r = vlen(vsub(pole, vmul(ax, vdot(pole, ax)))) / pl; if (r < 0.5) pole = vadd(vmul(pole, 1 / pl), vmul(dflt, (0.5 - r) * 2 / (vlen(dflt) || 1))); }
    // The elbow's swing around the shoulder-to-hand line (which way it points) turns at most SKEL_SWIVEL rad per drawn frame: where the pole lines up
    // with the arm, or two hints cross, the elbow would otherwise flip to the far side in one frame.
    if (f.swv) { const ax = vnorm(vsub(T, S)), pp = vsub(pole, vmul(ax, vdot(pole, ax))), pn = vlen(pp), prev = f.swv[n];
      if (prev) { const q0 = vsub(prev, vmul(ax, vdot(prev, ax))), ql = vlen(q0);
        if (ql > 1e-4) { const q = vmul(q0, 1 / ql), want = pn > 1e-4 ? vmul(pp, 1 / pn) : q, cs = Math.max(-1, Math.min(1, vdot(q, want))), ang = Math.acos(cs);
          if (ang > SKEL_SWIVEL) { let perp = vsub(want, vmul(q, cs)), pl2 = vlen(perp); if (pl2 < 1e-6) perp = vnorm(vsub(_v(0, 1, 0), vmul(ax, ax.y))); else perp = vmul(perp, 1 / pl2); pole = vadd(vmul(q, Math.cos(SKEL_SWIVEL)), vmul(perp, Math.sin(SKEL_SWIVEL))); } } }
      const pq = vsub(pole, vmul(ax, vdot(pole, ax))), ql2 = vlen(pq); f.swv[n] = ql2 > 1e-4 ? vmul(pq, 1 / ql2) : prev || null; }
    let arm = ik2(S, T, k.upper, k.fore + k.hand * 0.5, pole);
    // M131 (P.boardSolid): an arm never passes through the backboard. One that would is lowered toward under the board's edge, only as far as it takes (so it changes as smoothly as the body moves).
    if (P.boardSolid > 0 && Math.max(S.y, T.y) > BOARD.y0 - 0.1 && Math.abs(Math.abs(S.x) - Math.abs(HOOPS[0].boardX)) < 2) {
      const bad = q => hoopBoardHit(S, q.mid, 0.02) || hoopBoardHit(q.mid, q.end, 0.02), low = _v(T.x, BOARD.y0 - 0.35, T.z);
      for (let i = 1; i <= 24 && T.y > low.y && bad(arm); i++) arm = ik2(S, vlerp(T, low, i / 24), k.upper, k.fore + k.hand * 0.5, pole);
    }
    let fd = vsub(arm.end, arm.mid), fl = vlen(fd) || 1e-6, u = vmul(fd, 1 / fl);
    J['sh' + n] = S; J['elbow' + n] = arm.mid;
    J['wrist' + n] = vadd(arm.mid, vmul(u, k.fore)); J['palm' + n] = arm.end;
    J['tip' + n] = vadd(arm.mid, vmul(u, k.fore + k.hand));
    // THE WRIST: with a flex angle (radians, + = flexed: the fingers turn toward the front, - = cocked back) the hand hinges at the wrist in the plane of
    // the forearm and the facing, and the palm stays on the target: the arm is solved to the wrist, a hand's half-length back along the hand.
    if (A['whand' + n]) {   // THE HAND DIRECTION, given outright (a unit vector in the character's local frame, weight whandW): the palm stays on the target, the hand turns from its hinge pose (or straight) toward that direction (a full 3-axis wrist, used by a motion-capture move)
      const wh = vnorm(dirW(-A['whand' + n].x, A['whand' + n].y, A['whand' + n].z)), ww = A['whandW' + n] == null ? 1 : A['whandW' + n];
      const base = () => { const f1 = vnorm(vsub(arm.end, arm.mid)); if (A['wflex' + n] == null) return f1; const fx = A['wflex' + n], nv = vnorm(vsub(tFwd, vmul(f1, vdot(tFwd, f1)))); return vadd(vmul(f1, Math.cos(fx)), vmul(nv, Math.sin(fx))); };
      const hp = f.swv && f.swv['h' + n];
      let hd = skelTurn(hp, vnorm(vlerp(base(), wh, ww)), SKEL_HTURN);
      for (let i = 0; i < 2; i++) { arm = ik2(S, vsub(T, vmul(hd, k.hand * 0.5)), k.upper, k.fore, vsub(arm.mid, S)); hd = skelTurn(hp, vnorm(vlerp(base(), wh, ww)), SKEL_HTURN); }
      if (f.swv) f.swv['h' + n] = hd;
      J['elbow' + n] = arm.mid; J['wrist' + n] = arm.end; J['palm' + n] = vadd(arm.end, vmul(hd, k.hand * 0.5)); J['tip' + n] = vadd(arm.end, vmul(hd, k.hand));
    } else if (A['wflex' + n] != null) {
      const fx = A['wflex' + n], handDir = (el, wr) => { const f1 = vnorm(vsub(wr, el)), nv = vnorm(vsub(tFwd, vmul(f1, vdot(tFwd, f1)))); return vadd(vmul(f1, Math.cos(fx)), vmul(nv, Math.sin(fx))); };
      const hp = f.swv && f.swv['h' + n];
      let hd = skelTurn(hp, handDir(arm.mid, arm.end), SKEL_HTURN);
      for (let i = 0; i < 3; i++) { const Wt = vsub(T, vmul(hd, k.hand * 0.5)); arm = ik2(S, Wt, k.upper, k.fore, vsub(arm.mid, S)); hd = skelTurn(hp, handDir(arm.mid, arm.end), SKEL_HTURN); }
      if (f.swv) f.swv['h' + n] = hd;
      J['elbow' + n] = arm.mid; J['wrist' + n] = arm.end; J['palm' + n] = vadd(arm.end, vmul(hd, k.hand * 0.5)); J['tip' + n] = vadd(arm.end, vmul(hd, k.hand));
    }
  }
  skelLowerKeep(f, J);
  if (f.carry) skelKeep(f, J);
  return { J, k };
}
/* M160 (P.catchArms): A MAN'S HANDS START FROM WHERE HIS OWN HANDS ARE. Who has the ball decides which part of the game draws a man (on the ball, off it, his guard, a helper, 5v5's extra seats), and each part aimed his hands
   anew: in the picture where he got the ball they were at once where a man with the ball has them, and what that part remembered of hands was from the last time he, or another man, had the ball, up to 20 m away: the arm
   pointed there at full length until it had caught up. So each man's figure keeps where its hands were drawn, whoever drew them, in his body's frame (rig.arms: t, who, act, L, R the palms, pL, pR which way the elbows bend).
   When another part of the game takes over drawing him, what that part remembered is forgotten; then, and each time what he does with the ball changes (he gets it, dribbles, winds up a pass, starts a shot, lets it go, has it in the other hand), each hand
   goes from where it is to where it is wanted at a hand's speed (dribbleHandSpeed), and once it is there it is let go. Nothing in play reads it. skelCarryOn is asked before a figure is posed: who draws him, act: what he does with the ball. */
function skelCarryOn(rig, who, act, hold, out) {   // out (M169): his hands are out for a pass: limited every picture, not only after a change   // hold: the ball is in his hands, and it is no shot or finish (those have their own arms)
  if (!(P.catchArms > 0 && P.dribbleHandSpeed > 0)) return null;
  let m = rig.arms; const dt = m ? simTime - m.t : -1;
  if (!m || dt < 0 || dt > 0.1) m = rig.arms = { t: simTime, dt: 0, who, act, L: null, R: null, pL: null, pR: null, goL: false, goR: false, swap: true };   // not drawn just before: nothing to start from
  else { m.dt = dt; if (m.who !== who) m.swap = true; if (m.who !== who || m.act !== act || hold) m.goL = m.goR = true; if (hold && (m.who !== who || !m.hold)) m.take = true; m.hold = hold; m.who = who; m.act = act; m.t = simTime; }
  if (m.swap) { m.swap = false; rig.swap = null; m.fresh = true; }
  if (out) m.goL = m.goR = true;
  return m;
}
// HE TAKES THE BALL IN: from the catch until the ball is where he holds or dribbles it (the game brings it there, at 10 m/s at most), his palms are on the ball, either side of it, not already at that place with the ball still
// beside him: an arm stretched out to the first dribble with nothing in the hand. The hand on the ball's own side always, the other one too when the ball is in front of his body. want: the place (the game's hand marker).
function skelTake(m, hands, p, yaw, want) {
  if (!m || !m.take) return;
  const b = ballMesh.position, s = Math.sin(yaw), c = Math.cos(yaw), dx = b.x - p.x, dz = b.z - p.z, r = P.ballRadius * 0.9;
  if (Math.hypot(b.x - want.x, b.z - want.z) < P.ballRadius && Math.abs(b.y - want.y) < 2 * P.ballRadius) { m.take = false; return; }
  const near = hands.mark || (dz * s - dx * c > 0 ? 'R' : 'L'), front = dx * s + dz * c > PR;
  for (const n of ['L', 'R']) if (n === near || front) { const o = n === 'R' ? r : -r; hands[n] = _v(b.x - c * o, b.y, b.z + s * o); }
}
const skelToBody = (f, v) => { const s = Math.sin(f.yaw), c = Math.cos(f.yaw); return _v(v.x * c - v.z * s, v.y, v.x * s + v.z * c); }, skelToWorld = (f, v) => { const s = Math.sin(f.yaw), c = Math.cos(f.yaw); return _v(v.x * c + v.z * s, v.y, v.z * c - v.x * s); };
// M204: a raised hand that is let go (nothing asks for it any more) comes down to where it rests in armRaiseTime, round the front as it went up, instead of being there in the next picture.
// M206: it starts from where it was DRAWN (o.at, from its shoulder), not from where it had been asked to be. Raised is a hand that is being raised (hands.up), however far it got, or one drawn over its shoulder that skelCarry is not
// already taking somewhere. Any other (a pass, a catch, a dribble) is not brought down round the front: it goes straight to its rest from where it was drawn (skelCarry). One let go on its way up, k of the way there, comes down in k of the time.
function skelLower(f, k, n, T, S, t, fwd) {
  const M = f.carry || f.swv; if (!M) return T;
  const o = skelLowerOf(M, n), d = vsub(T, S), dl = vlen(d) || 1;
  if (simTime < o.t || simTime - o.t > 0.1) { o.at = null; o.t0 = null; o.up0 = null; } const was = o.t; o.t = simTime;
  if (t) { o.t0 = null; o.keep = true; if (!f.hands.up) o.up0 = null; else if (o.up0 === null) o.up0 = simTime; return T; }
  if (o.t0 === null) {
    const a = o.at; o.at = null; if (!a || !(o.up0 !== null || a.y > 0 && !M['go' + n])) { o.up0 = null; return T; }
    o.from = a; o.t0 = was; o.dur = Math.max(0.02, P.armRaiseTime) * (o.up0 === null ? 1 : moveAt(ARM_RAISE, 'k', Math.min(1, (simTime - o.up0) / Math.max(0.02, P.armRaiseTime)))); o.up0 = null;
  }
  const x = (simTime - o.t0) / Math.max(1e-3, o.dur); if (x >= 1) { o.t0 = null; return T; }
  const a = skelToWorld(f, o.from), al = vlen(a) || 1, bones = k.upper + k.fore + k.hand * 0.5, e = skelUp01(0, 1, x), u = vmul(a, 1 / al), v = vmul(d, 1 / dl);
  const dir = vnorm(vadd(vlerp(u, v, e), vmul(fwd, 0.8 * skelUp01(0, 0.5, -vdot(u, v)) * Math.sin(Math.PI * e))));   // round the front only as far as the way down would otherwise go through him
  return vadd(S, vmul(dir, Math.min(al, bones + SKEL_UP.shrug * f.H * (1 - e)) * (1 - e) + dl * e));
}
const skelLowerOf = (M, n) => { const D = M.lower || (M.lower = {}); return D[n] || (D[n] = { t: -9, at: null, from: null, t0: null, up0: null, dur: 0, keep: false, S: null }); };
// Where a hand that something asks for was drawn, from its shoulder at rest (o.S), in his body's frame: from there it comes down.
function skelLowerKeep(f, J) {
  const M = f.carry || f.swv; if (!M || !M.lower) return;
  for (const n of ['L', 'R']) { const o = M.lower[n]; if (!o) continue; if (o.keep) o.at = skelToBody(f, vsub(J['palm' + n], o.S)); else if (o.t !== simTime) { o.at = null; o.t0 = null; o.up0 = null; } o.keep = false; }
}
function skelCarry(f, n, T, S, k, keep) {
  const m = f.carry; if (m.fresh && f.swv) { f.swv[n] = m['p' + n] ? skelToWorld(f, m['p' + n]) : null; f.swv['h' + n] = null; }   // the elbow too bends on from how it was drawn
  if (!m['go' + n] || !m[n]) { m['go' + n] = false; return T; }
  const o = _v(f.x, f.feetY, f.z), at = vadd(o, skelToWorld(f, m[n])), lim = P.dribbleHandSpeed * f.H / 1.9 * m.dt, r = vsub(T, S), rl = vlen(r), most = k.upper + k.fore + k.hand * 0.5 + skelShrugMost(f, k, S, T, keep), to = rl > most ? vadd(S, vmul(r, most / rl)) : T;   // to: where the palm ends up, the shoulder's shrug (skelPose) included
  const d = vsub(to, at), l = vlen(d); if (l <= lim) { m['go' + n] = false; return T; }
  return vadd(at, vmul(d, lim / l));
}
function skelKeep(f, J) {
  const m = f.carry, o = _v(f.x, f.feetY, f.z); m.fresh = false;
  for (const n of ['L', 'R']) { const S = J['sh' + n], ax = vnorm(vsub(J['palm' + n], S)), e = vsub(J['elbow' + n], S), q = vsub(e, vmul(ax, vdot(e, ax))); m[n] = skelToBody(f, vsub(J['palm' + n], o)); if (vlen(q) > 1e-3) m['p' + n] = skelToBody(f, vnorm(q)); }
}
/* M169 (P.catchHandsOut): HE SEES THE PASS COMING AND PUTS HIS HANDS OUT. The man a pass is for (the team-mate it is thrown to, or you, when the team-mate throws it to you) goes on with his arms as they were
   until P.meetReact s after the passer begins (the first picture of his wind-up; the same clock as his feet, M146). Then both palms go out toward where the ball will reach him, either side of it, as far
   out as he comfortably takes it (SKEL_OUT.reach of his arm, the elbows bent), no lower than his chest (SKEL_OUT.low x his height), at a hand's speed (M160's carry: never from anywhere but where they were drawn). Where the ball will reach him: before the
   release, toward the passer's hands at the height that kind of pass arrives; after it, the ball's own flight (gravity and the floor's bounce) to where it first comes within SKEL_OUT.near of him, as he
   runs. Nothing in play reads it. At the catch M160 takes over from where the hands are. */
const SKEL_OUT = { reach: 0.72, low: 0.64, near: 0.55, side: 80, t0: -9, id: null, kind: 'chest' };
const skelOutOn = () => P.catchHandsOut > 0 && P.catchArms > 0 && P.dribbleHandSpeed > 0;
// The pass now coming to q (or wound up for him): { t0: when the passer began, kind, held: still in the passer's hands } or null.
function skelOutPass(q) {
  if (!skelOutOn() || !q) return null;
  const pd = ctl.pending, R = SKEL_OUT;
  if (q === CTX.off && P.mateOn && pd && !pd.finish && pd.kind !== 'shot' && pd.target === 'mate' && (ctl.state === 'held' || ctl.state === 'dribble')) {
    const t0 = simTime - pd.t; if (R.id !== q.id || Math.abs(R.t0 - t0) > 0.02 || !R.held) { R.t0 = t0; R.id = q.id; } R.kind = pd.kind; R.held = true;   // (a pass out of a shot waits with t at 0 till the ball is in his hands)
    return { t0: R.t0, kind: pd.kind, held: true };
  }
  if (q === CTX.off && P.mateOn && mate.receiving && ctl.state === 'free') {
    if (R.id !== q.id || !(R.t0 <= mate.recvT + 1e-6) || mate.recvT - R.t0 > 1.5) { R.t0 = mate.recvT - P.passWindup; R.id = q.id; R.kind = (ctl.lastRelease && ctl.lastRelease.kind) || 'chest'; }   // the wind-up was not drawn: as long as an ordinary one
    R.held = false; return { t0: R.t0, kind: R.kind, held: false };
  }
  if (q === CTX.att && ctl.state === 'free' && ctl.incoming && !ctl.incoming.oop) return { t0: ctl.incoming.t, kind: 'chest', held: false };   // the team-mate's pass to you (src/teammate.js mateThrow): it leaves his hands at once
  return null;
}
// His two palm targets (world), or null while he has not seen it yet. x, feetY, z, yaw, H, W: his body as drawn; vx, vz: his speed.
function skelOut(o, x, feetY, z, yaw, H, W, vx, vz) {
  if (!o || simTime < o.t0 + P.meetReact) return null;
  const k = skelBuild(H, W), C0 = _v(x, feetY + k.shY, z), b = ballMesh.position, g = P.gravity, r = P.ballRadius;
  let at;
  if (o.held) at = _v(b.x, o.kind === 'bounce' ? P.bounceArrive : o.kind === 'lob' ? 2 : 1.2, b.z);   // where that kind of pass arrives (src/passing.js passTo, src/teammate.js meetPlan)
  else {   // the ball's own flight, against where he will be
    const v = ballBody.linvel(), p = _v(b.x, b.y, b.z), w = _v(v.x, v.y, v.z), dt = 1 / 120; let best = null, bd = Infinity, u = 0;
    for (let i = 0; i <= 240; i++, u += dt) {
      const d = Math.hypot(p.x - x - vx * u, p.z - z - vz * u);
      if (d < bd) { bd = d; best = _v(p.x - vx * u, p.y, p.z - vz * u); }
      if (d <= SKEL_OUT.near) break;
      w.y -= g * dt; p.x += w.x * dt; p.y += w.y * dt; p.z += w.z * dt;
      if (p.y < r && w.y < 0) { p.y = r; w.y = -w.y * P.restitution; }
    }
    at = best;
  }
  // which way, from the middle of his shoulders: never further round from his front than SKEL_OUT.side
  let dx = at.x - C0.x, dz = at.z - C0.z; const dh = Math.hypot(dx, dz) || 1e-6, fa = Math.atan2(dx, dz), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), most = SKEL_OUT.side * Math.PI / 180;
  const a = yaw + Math.max(-most, Math.min(most, wrap(fa - yaw))); dx = Math.sin(a) * dh; dz = Math.cos(a) * dh;
  const y = Math.max(at.y, feetY + SKEL_OUT.low * H), dir = vnorm(_v(dx, y - C0.y, dz)), reach = SKEL_OUT.reach * (k.upper + k.fore + k.hand * 0.5);   // no lower than his chest: a low ball is met there and M160 brings the hands down to it
  const rx = -Math.cos(a), rz = Math.sin(a), o2 = r * 0.95, bx = -Math.cos(yaw), bz = Math.sin(yaw);   // rx, rz: his right across the ball's way (as skelTake's); bx, bz: his body's right
  const at2 = (d, s) => { const C = vadd(C0, vmul(dir, d)); return _v(C.x + s * rx * o2, C.y, C.z + s * rz * o2); }, far = d => Math.max(...[-1, 1].map(s => vlen(vsub(at2(d, s), _v(C0.x + s * bx * k.shHalf, C0.y, C0.z + s * bz * k.shHalf)))));
  let d = Math.min(reach, Math.max(0.3, vlen(vsub(_v(at.x, y, at.z), C0))));
  for (let i = 0; i < 12 && d > 0.15 && far(d) > reach; i++) d -= 0.03;   // the ball off to his side: the hand across his body is no further from its own shoulder either
  return { L: at2(d, -1), R: at2(d, 1) };
}
const SKEL_BONES = [
  ['pelvis', 'chest'], ['chest', 'neck'], ['shL', 'shR'], ['hipL', 'hipR'],
  ['shL', 'elbowL'], ['elbowL', 'wristL'], ['wristL', 'tipL'], ['shR', 'elbowR'], ['elbowR', 'wristR'], ['wristR', 'tipR'],
  ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'toeL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'toeR']
];
const SKEL_JOINTS = ['shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'pelvis', 'chest'];

/* DRAWING: one set of meshes per figure. Bones are a unit cylinder stretched between two joints. */
const SKEL_BONE_GEO = new THREE.CylinderGeometry(1, 1, 1, 8), SKEL_JOINT_GEO = new THREE.SphereGeometry(1, 12, 8);
const _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3();
function skelRig(color, headColor) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 }), jmat = new THREE.MeshStandardMaterial({ color: '#fbf7ef', roughness: 0.5 });
  const g = new THREE.Group(); scene.add(g);
  const bones = SKEL_BONES.map(() => { const m = new THREE.Mesh(SKEL_BONE_GEO, mat); m.castShadow = true; g.add(m); return m; });
  const joints = SKEL_JOINTS.map(() => { const m = new THREE.Mesh(SKEL_JOINT_GEO, jmat); m.castShadow = true; g.add(m); return m; });
  const head = new THREE.Mesh(SKEL_JOINT_GEO, new THREE.MeshStandardMaterial({ color: headColor || color, roughness: 0.5 })); head.castShadow = true; g.add(head);
  const nose = new THREE.Mesh(SKEL_JOINT_GEO, jmat); g.add(nose);
  return { g, bones, joints, head, nose, gait: 0, last: null, color };
}
function skelDraw(rig, pose) {
  const { J, k } = pose, br = 0.018 * k.H, jr = 0.026 * k.H;
  rig.H = k.H;   // the height this figure was last drawn at, for the bug log (src/buglog.js)
  SKEL_BONES.forEach(([a, b], i) => {
    const A = J[a], B = J[b], m = rig.bones[i];
    _dir.set(B.x - A.x, B.y - A.y, B.z - A.z); const L = _dir.length() || 1e-6;
    m.position.set((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
    m.scale.set(br, L, br); m.quaternion.setFromUnitVectors(_up, _dir.multiplyScalar(1 / L));
  });
  SKEL_JOINTS.forEach((n, i) => { rig.joints[i].position.set(J[n].x, J[n].y, J[n].z); rig.joints[i].scale.setScalar(jr); });
  rig.head.position.set(J.head.x, J.head.y, J.head.z); rig.head.scale.setScalar(k.headR);
  rig.nose.position.set(J.nose.x, J.nose.y, J.nose.z); rig.nose.scale.setScalar(k.headR * 0.35);
  // the new body (T30, src/sbody.js) is drawn from the same joints; the stick figure is still placed (hidden), so the tools that read its joints check what the body follows
  if (typeof sbOn === 'function') { if (!(sbOn() && sbDraw(rig, pose)) && rig.sb) sbShow(rig, false); }
}
// Stride phase from how far the figure moved since the last frame (one full cycle per two strides).
function skelGait(rig, x, z, H) {
  if (rig.last) { const d = Math.hypot(x - rig.last.x, z - rig.last.z); if (d < 1) rig.gait += d / (0.45 * H) * Math.PI; }
  rig.last = { x, z };
}

let skel = { you: skelRig(TEAM_BODY.home, HEAD_SHADE.home[0]), mate: skelRig(TEAM_BODY.home, HEAD_SHADE.home[1]), def: skelRig(TEAM_BODY.away, HEAD_SHADE.away[0]) };   // src/players.js binds this to the players of the current matchup
// every capsule: each player's for offence, for defence and off the ball (src/players.js)
const SKEL_CAPSULES = () => [
  ...(typeof players !== 'undefined' ? players.flatMap(p => [p.o.mesh, p.d.mesh].filter(Boolean)) : [{ body, nose }, { defMat, defBodyMesh, defNose }])
    .map(m => { const u = (m.body || m.defBodyMesh).parent.userData;   // the head cap (src/kit.js) goes ghost with the capsule
      return m.body ? { mats: [m.body.material, m.nose.material, u.headMat], meshes: [m.body, m.nose, u.headCap] } : { mats: [m.defMat, m.defNose.material, u.headMat], meshes: [m.defBodyMesh, m.defNose, u.headCap] }; }),
  ...(typeof players !== 'undefined' ? players.filter(p => p.f).map(p => p.f.mesh.mateGroup) : [mateGroup]).map(g => ({ mats: g.children.map(m => m.material), meshes: g.children }))
];
const SKEL_RIGS = () => typeof players !== 'undefined' ? players.map(p => p.skel) : Object.values(skel);
// A display choice, kept out of the tuning values P (and so out of the logged tuning and the regression baseline).
// Not remembered across reloads (like the tuning panel it lives in): the skeleton only, always, on load.
const VIEW = { body: 'stick' };
function setBodyView(v) { VIEW.body = v; skelApplyView(); log('TUNE', 'Players drawn as: ' + v); }
// Body view: 'capsule' (the old look), 'ghost' (skeleton inside a see-through capsule: the capsule is
// what the ball and other bodies hit) or 'stick' (skeleton only, the default). Debug view: set from the H panel.
function skelApplyView() {
  const v = VIEW.body, ghost = v === 'ghost';
  for (const c of SKEL_CAPSULES()) {
    c.meshes.forEach(m => { m.visible = v !== 'stick'; m.castShadow = v === 'capsule'; });
    c.mats.forEach(m => { m.transparent = ghost; m.opacity = ghost ? 0.22 : 1; m.depthWrite = !ghost; m.needsUpdate = true; });
  }
  // the arm meshes share the capsule materials; with a skeleton the skeleton draws the arm instead
  for (const r of SKEL_RIGS()) r.g.visible = v !== 'capsule';
  if (v === 'capsule') { handMesh.visible = true; mateHand.visible = P.mateOn; defHand.visible = def.on; }
}

// The hand that holds the game's hand marker, by which side of the body the marker is on (ties go to prefer).
function skelMarkerSide(x, z, yaw, m, prefer) {
  const lat = (m.x - x) * -Math.cos(yaw) + (m.z - z) * Math.sin(yaw);
  return Math.abs(lat) < 0.04 ? (prefer > 0 ? 'R' : 'L') : lat > 0 ? 'R' : 'L';
}
const SKEL_SLEW = {};
// M131 (P.boardSolid): on a finish by the glass the ball is drawn in the arm that has room there, the one the game holds it with (src/finishing.js finishGlass), never in an arm that would
// pass through the board; kept for the rest of that finish (skel.you.glassFin, drawn only).
function skelGlassSide(mark, marker) {
  const pd = ctl.pending; if (!(P.boardSolid > 0) || !pd || !pd.finish) return mark;
  const o = mark === 'L' ? 'R' : 'L', K = skel.you; if (K.glassFin === pd) return K.glassSide;
  const sh = reachShoulders(reachBody('you')); if (!hoopBoardHit(sh[mark], marker, 0.06) || hoopBoardHit(sh[o], marker, 0.04)) return mark;
  K.glassFin = pd; K.glassSide = o; return o;
}
function skelHands(who, x, z, yaw, marker, prefer, extra) {
  const h = { L: null, R: null };
  if (extra) { h[extra.side] = extra.p; if (extra.up) h.up = true; }
  if (marker) { h.mark = skelMarkerSide(x, z, yaw, marker, prefer); if (who === 'you') h.mark = skelGlassSide(h.mark, marker); h[h.mark] = _v(marker.x, marker.y, marker.z); }
  const t = typeof handTargets === 'function' ? handTargets(who) : null;
  if (t) { if (t.L) h.L = t.L; if (t.R) h.R = t.R; if (t.low) h.low = t.low; }
  // YOUR dribble: both arms' targets are carried at a human speed (src/skeleton.js skelPose), so the arm that takes the ball on a
  // crossover and the arm that lets go of it never jump (P.dribbleHandSpeed)
  if (who === 'you' && P.dribbleHandSpeed > 0) {
    const sl = SKEL_SLEW.you || (SKEL_SLEW.you = { t: -1, L: null, R: null, dt: 0, on: false }), dt = simTime - sl.t;
    if (dt < 0 || dt > 0.1 || sl.me !== CTX.att) { sl.L = sl.R = null; sl.dt = 0; sl.me = CTX.att; } else sl.dt = dt;   // M158: another man has the ball: his arms do not start from where the last one's were
    if (dt > 0 || sl.t < 0) sl.t = simTime;
    sl.on = ctl.state === 'dribble' && (!!marker || !!ctl.recv) && !shotAnim();   // tracked every frame (so a dribble starts from the pose before it), limited only while dribbling
    h.slew = sl;
  }
  return h;
}
// The palm sits a hand's half-length back from the fingertip points the old arm segments end at.
function skelPalmFromTip(a, b, H, W) {
  const k = skelBuild(H, W), d = vsub(a, b), l = vlen(d) || 1;
  return vadd(b, vmul(d, k.hand * 0.5 / l));
}

// The locomotion layer's pose for who, if a file defines animPose (who: 'player', 'mate' or 'def').
const skelAnim = who => (typeof animPose === 'function' ? animPose(who) : null) || null;

// Called from frame() after the capsules and hand markers have their interpolated positions.
// The hand marker is drawn on the skeleton's palm, never where the game wanted the hand: a target past the arm's
// length shows as a straight arm with the ball beyond the hand, not as a hand floating off the body.
function skelMarkAtPalm(mesh, pose, side) { if (side) { const p = pose.J['palm' + side]; mesh.position.set(p.x, p.y, p.z); } }
// The ball changes hands in a shot from a dribble (the dribbling hand to the shooting hand, as the ball crosses the body): the hand that holds the game's marker
// is whichever side the ball is on, so for a moment the roles swap. The swap is eased over SKEL_SWAP_T so neither hand steps across the ball in one frame.
const SKEL_SWAP_T = 0.14;
// drawn (M168, P.catchArms): where a hand was drawn in the last picture (M160's memory). A hand is eased from there, not from where it was wanted: a ball high over him it had been sent to and never reached.
function skelHandSwap(r, hands, inFlight, drawn) {
  const st = r.swap || (r.swap = { mark: null, t0: -9, last: { L: null, R: null } });
  const wasFlight = st.fl;
  if (inFlight && !st.fl) st.t0 = simTime;   // the ball has left the marker's hand for the other: it relaxes, the other eases onto its own target
  st.fl = !!inFlight;
  if (hands.mark && st.mark && hands.mark !== st.mark && !wasFlight) st.t0 = simTime;   // (after a hand change in flight the catching arm was already on its own target: no second ease)
  if (hands.mark) st.mark = hands.mark;
  const k = (simTime - st.t0) / SKEL_SWAP_T;
  for (const sd of ['L', 'R']) {
    const t = hands[sd], l0 = st.last[sd], dr = l0 && drawn && drawn(sd), l = dr ? { x: dr.x, y: dr.y, z: dr.z, held: l0.held } : l0;
    if (t && l && k < 1 && k >= 0) hands[sd] = Object.assign({}, t, { x: l.x + (t.x - l.x) * k, y: l.y + (t.y - l.y) * k, z: l.z + (t.z - l.z) * k });
    else if (!t && l && l.held && k < 1 && k >= 0 && ctl.state === 'dribble' && !ctl.pending && !shotAnim()) hands[sd] = { x: l.x, y: l.y, z: l.z, w: 1 - k, fade: true };   // the hand that let go: it relaxes from the ball to its rest pose over the swap, not in one frame
    st.last[sd] = hands[sd] ? { x: hands[sd].x, y: hands[sd].y, z: hands[sd].z, held: !!hands[sd].fade || sd === hands.mark } : null;
  }
}
// M168 (P.catchArms): THE HAND THAT WAITS FOR A HAND CHANGE (ctl.recv, a place on the floor: src/handling.js recvHand) is worked out only while a hand change is on. One cut short (he picks the ball up, passes, shoots, or loses
// it in the middle) left it behind, and every man keeps his own: he held the ball, dunked, or caught the next pass minutes later with that arm out to where the old crossover had been. So without a hand change it is forgotten.
// The same question playerHandPos (src/handling.js) asks before it works the hand out.
const skelSwapOn = () => ctl.state === 'dribble' && !ctl.pending && !!ctl.move && !!MOVES[ctl.move.type].swap;
function drawSkeletons(pp, pyaw) {
  if (VIEW.body === 'capsule') return;
  plArm.visible = false; defArm.visible = false;
  { // you
    const feetY = pp.y - PLFEET, H = P.plHeight, W = P.plWingspan, r = skel.you;
    if (P.catchArms > 0 && ctl.recv && !skelSwapOn()) ctl.recv = null;   // M168
    let extra = null;
    if (pdef.armUp) { const a = plArmAt(pp.x, feetY, pp.z, pyaw); extra = { side: 'R', up: true, p: skelPalmFromTip(a.a, armRaiseTip(a.a, a.b, armRaiseK('you', true)), H, W) }; }
    else if (pdef.recoverT > 0) { const s = pdef.pokeSide, fx = Math.sin(pyaw), fz = Math.cos(pyaw), rx = -Math.cos(pyaw), rz = Math.sin(pyaw);
      extra = { side: s > 0 ? 'R' : 'L', p: _v(pp.x + rx * 0.35 * s + fx * 0.55, feetY + 0.95, pp.z + rz * 0.35 * s + fz * 0.55) }; }
    else if (ctl.recv) extra = { side: ctl.recv.hand > 0 ? 'R' : 'L', p: _v(ctl.recv.p.x, ctl.recv.p.y, ctl.recv.p.z) };   // the hand that will take the ball on a hand change is already on its way (src/handling.js recvHand)
    if (!pdef.armUp) armRaiseK('you', false);
    const busy = ctl.state === 'held' || ctl.state === 'dribble' || ctl.pending || (ctl.state === 'free' && ctl.lastRelease && simTime - ctl.lastRelease.t < Math.max(P.followThrough, P.dunkPhysics > 0 && ctl.lastRelease.finish === 'dunk' ? 0 : P.dunkHang)) || !!(P.dunkPhysics > 0 && pl.dunkGrip);   // M55: the hang is the grip
    const inFlight = !!(ctl.recv && ctl.move && ctl.move.phase === 'cross' && ctl.state === 'dribble');   // the ball is between the hands: neither palm has it, so the marker is not drawn on one (it sweeps across on its own, src/handling.js) and the two arms keep their own targets
    const op = !extra && ctl.state === 'free' && !ctl.pending ? skelOutPass(CTX.att) : null, out = skelOut(op, pp.x, feetY, pp.z, pyaw, H, W, pl.vx, pl.vz);   // M169: the team-mate's pass to you
    const carry = skelCarryOn(r, 'you', ctl.state + ' ' + (ctl.pending ? ctl.pending.finish || ctl.pending.kind : '') + (out ? ' out' : ''), (ctl.state === 'held' || ctl.state === 'dribble') && !(ctl.pending && (ctl.pending.finish || ctl.pending.kind === 'shot')), !!op);   // before skelHandSwap: it forgets what that remembers of the last time he had the ball
    const hands = skelHands('you', pp.x, pp.z, pyaw, busy && !inFlight ? handMesh.position : null, stance.hand, extra);
    if (out) { hands.L = out.L; hands.R = out.R; }   // M169
    if (ctl.state === 'held' || ctl.state === 'dribble') { if (!ctl.pending && !ctl.recv && (ctl.state === 'held' || ctl.phase === 'hand')) skelTake(carry, hands, pp, pyaw, handMesh.position); else if (carry) carry.take = false; }
    skelHandSwap(r, hands, inFlight, carry && (n => carry[n] && vadd(_v(pp.x, feetY, pp.z), skelToWorld({ yaw: pyaw }, carry[n]))));
    hands.gone = ctl.state === 'free' && !ctl.pending && !!(ctl.lastRelease && ctl.lastRelease.finish) && !pl.dunkGrip;   // M206: the ball of his layup is out of that hand
    if (carry && hands.mark !== carry.mark) { carry.goL = carry.goR = true; carry.mark = hands.mark; }   // the ball went over to his other hand (the shooting hand, in a shot off the catch)
    handMesh.visible = !!busy && !(typeof sbOn === 'function' && sbOn());   // the new body has its own hands
    skelGait(r, pp.x, pp.z, H);
    const crouch = stance.mode === 'defend' ? 0.05 : stance.mode === 'square' || stance.mode === 'protect' ? 0.03 : 0;
    // M59 (dunkPhysics): in the air on a dunk, the dunking arm's shoulder is drawn where the game's reach has it (src/reach.js reachShoulders, the
    // shoulder the ball is held from), so the hand the game keeps within the arm is a hand the drawn arm reaches: one shoulder for both
    let shAt = null;
    if (P.dunkPhysics > 0 && ctl.pending && ctl.pending.finish === 'dunk' && hands.mark) { const g = reachShoulders({ x: pp.x, feetY, z: pp.z, yaw: pyaw, h: H, ws: W })[hands.mark]; shAt = { side: hands.mark, p: _v(g.x, g.y, g.z) }; }
    const pose = skelPose({ x: pp.x, feetY, z: pp.z, yaw: pyaw, H, W, vx: pl.vx, vz: pl.vz, air: !pl.grounded, crouch, gait: r.gait, hands, anim: skelAnim('player'), swv: r.swv || (r.swv = {}), shAt, carry });
    skelDraw(r, pose); skelMarkAtPalm(handMesh, pose, hands.mark);
  }
  skel.mate.g.visible = P.mateOn;
  if (P.mateOn) {
    const m = mateGroup.position, yaw = mateGroup.rotation.y, { h: H, ws: W } = bodySize(CTX.off), r = skel.mate;   // the off-ball player's own build
    const op = skelOutPass(CTX.off), out = skelOut(op, m.x, m.y - FEET, m.z, yaw, H, W, mate.vx, mate.vz);   // M169
    const hasBall = ctl.state === 'mate' || (mate.receiving && !op);   // M169: till he has seen it his arms are as they were; then they are out (not at his waist)
    const hands = skelHands('mate', m.x, m.z, yaw, hasBall ? mateHand.position : null, 1, null);
    if (out) { hands.L = out.L; hands.R = out.R; }
    const carry = skelCarryOn(r, 'mate', out ? 'out' : hasBall ? 'ball' : '', ctl.state === 'mate', !!op);   // from the passer's beginning on, every picture at a hand's speed (a high ball's reach too)
    if (ctl.state === 'mate') skelTake(carry, hands, m, yaw, mateHand.position);
    mateHand.visible = hasBall && !(typeof sbOn === 'function' && sbOn());
    skelGait(r, m.x, m.z, H);
    const pose = skelPose({ x: m.x, feetY: m.y - FEET, z: m.z, yaw, H, W, vx: mate.vx, vz: mate.vz, air: mate.jy > 0, crouch: 0, gait: r.gait, hands, anim: skelAnim('mate'), swv: r.swv || (r.swv = {}), carry });
    skelDraw(r, pose); skelMarkAtPalm(mateHand, pose, hands.mark);
  }
  skel.def.g.visible = def.on;
  if (def.on) {
    const g = defGroup.position, yaw = defGroup.rotation.y, H = P.defHeight, W = P.defWingspan, r = skel.def;
    const dk = dunkDrawn(def, g.x, g.y, g.z, yaw, H, W), up = dk === undefined && defArmUp(), arm = up ? defArmAt(g.x, g.y, g.z, yaw) : null;   // M128: in a dunk his hand is where the game has it (src/defender.js dunkHands)
    const extra = dk ? dk : up ? { side: 'R', up: true, p: skelPalmFromTip(arm.a, armRaiseTip(arm.a, arm.b, armRaiseK('def', true)), H, W) } : (armRaiseK('def', false), null);
    const hands = skelHands('def', g.x, g.z, yaw, null, 1, extra);
    defHand.visible = false;
    skelGait(r, g.x, g.z, H);
    skelDraw(r, skelPose({ x: g.x, feetY: g.y, z: g.z, yaw, H, W, vx: def.vx, vz: def.vz, air: !def.grounded, crouch: def.stance === 'square' ? 0.04 : 0, gait: r.gait, hands, anim: skelAnim('def'), swv: r.swv || (r.swv = {}), carry: skelCarryOn(r, 'def', '') }));
  }
}
skelApplyView();
