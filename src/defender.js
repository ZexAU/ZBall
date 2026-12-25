// defender.js: One defender. Guards the ball handler from between them and the basket they attack, contests shots
// through the shot quality system, jumps at shots with a deterministic reach check and blocks them physically,
// and pokes a dribble loose through knockLoose. No randomness anywhere: the same play always gets the same answer.
'use strict';

/* ============================================================
   DEFENDER: a primitive red capsule with a real Rapier capsule
   (it blocks your body and you block it), a raised arm when a
   shot is on, and every number on a slider (Defender folder).
   ============================================================ */
const DEF_ARM_R = 0.06;                // arm and hand thickness (m) for block contact
const DEF_GAP = 2 * PR + 0.05;         // closest the defender's centre ever gets to the shooter's in a jump
// MESHES: every player has a set of these for when they defend (src/players.js binds the names below to the set of
// the player defending in the current matchup).
function defMeshes(colour, handMat, head) {
  const defMat = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.55 });
  const defGroup = new THREE.Group(); scene.add(defGroup);
  const defBodyMesh = new THREE.Mesh(new THREE.CapsuleGeometry(PR, PH * 2, 8, 20), defMat);
  defBodyMesh.castShadow = true; defGroup.add(defBodyMesh); headCap(defGroup, head || colour);
  const defNose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: '#fbf7ef', roughness: 0.5 }));
  defNose.castShadow = true; defGroup.add(defNose);
  const defRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 40), new THREE.MeshBasicMaterial({ color: '#ff8a70', transparent: true, opacity: 0.75, depthWrite: false }));
  defRing.rotation.x = -Math.PI / 2; defRing.renderOrder = 1; scene.add(defRing);
  const defArm = new THREE.Mesh(new THREE.CylinderGeometry(DEF_ARM_R, DEF_ARM_R, 1, 10), defMat);
  defArm.castShadow = true; scene.add(defArm);
  const defHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), handMat); defHand.castShadow = true; scene.add(defHand);
  // reach zone: a faint disc showing how close the dribble can come before a poke starts counting
  const defReachRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 48), new THREE.MeshBasicMaterial({ color: '#ff8a70', transparent: true, opacity: 0.35, depthWrite: false }));
  defReachRing.rotation.x = -Math.PI / 2; defReachRing.renderOrder = 1; scene.add(defReachRing);
  return { defMat, defGroup, defBodyMesh, defNose, defRing, defArm, defHand, defReachRing };
}
let { defMat, defGroup, defBodyMesh, defNose, defRing, defArm, defHand, defReachRing } = defMeshes(TEAM_BODY.away, handMesh.material, HEAD_SHADE.away[0]);

let defBody = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(-4.3, FEET, 2));
let defCol = world.createCollider(RAPIER.ColliderDesc.capsule(PH, PR).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), defBody);
let defCC = makeCC();

// def.input: when set, a controller drives the defender's body with pad input ({ x, y, sprint, jump, ... }, the same
// shape as yours): you when the opponent has the ball (src/players.js controlFrame), or a defending bot (src/bot.js). The
// left stick moves it at the defender's speeds and Cross jumps; contests, blocks, pokes and grabbing a loose ball
// work as for the built-in defender. null: the built-in guarding below.
const newDef = () => ({ on: false, input: null, vx: 0, vy: 0, vz: 0, yaw: Math.PI, grounded: true, px: -4.3, py: FEET, pz: 2, pyaw: Math.PI, hist: [],
  stance: 'square', plantT: 0, boxing: null, posting: null, shotStart: -1, jumpAt: -1, releaseT: -1e9, blockDone: true, pokeT: 0, pokeCd: 0, guarding: 'you' });
let def = newDef();

/* ---------------- M126 (P.handsAll): EVERY DEFENDER'S HANDS COUNT ----------------
   The contest, the block and the poke below were one man's: the man bound to the ball (def). These give the others who defend (the help defender
   in 2v2, the four in 5v5: roles 'help' and 'spot') the same three, through the same models, each with his own build (botAsDef), place, speed and
   jump as it is. A shot takes the strongest contest (not the sum); the first hand on the ball's path blocks it; a dribble within his reach for
   defPokeTime is poked, on his own clock (p.d.def's pokeT and pokeCd, the ones he uses when he guards the ball, so a change of role neither frees nor
   holds his hands). Nobody is sent anywhere by this. 1v1 has no others, so nothing here runs. A person gets the same, guarding or helping.
   FOULS: a late poke on the hand is a reach-in on the man who did it; the hand-on-the-arm call (foulOnTheArm) still looks at the bound man only, whose guarding
   position is the only one src/fouls.js tracks. HANDS: start (when the shot now or last in the hands began), rel (when the last shot that can be blocked left
   the hand), by, step, n (who blocks it, on which step after the release, steps so far), c, cBy, cDfn, cMen (the last contest: how strong, whose, the bound
   man's, and how many men had 0.1 or more). */
const HANDS = { start: -1, rel: -1e9, by: null, step: -1, n: 0, c: 0, cBy: null, cDfn: 0, cMen: 0 };
const handsOthers = () => P.handsAll > 0 && CTX.att ? players.filter(p => p !== CTX.dfn && (p.role === 'help' || p.role === 'spot') && p.team !== CTX.att.team && playerOn(p)) : [];
// One of them in the shape of def: what the models and the bounce read. His own jump (hopStep, src/help.js).
const handsView = p => ({ man: p, x: p.h.x, z: p.h.z, feetY: p.h.jy || 0, vx: p.h.vx, vy: p.h.jy > 0 ? p.h.jvy : 0, vz: p.h.vz, yaw: p.h.yaw, grounded: !(p.h.jy > 0), jumpAt: -1, shotStart: HANDS.start, riseG: 0 });
const handsShotUp = () => !!(ctl.pending && ctl.pending.kind === 'shot') || simTime - Math.max(HANDS.rel, def.releaseT) < P.defBlockWindow;
// After he has knocked the ball away it is nobody's for defSecureDelay, as for the bound man (rulesDefSecure): src/help.js helpSecure, src/five.js fiveTake.
const handsJustHit = p => P.handsAll > 0 && simTime - (p.d.def.touchT ?? -1e9) < P.defSecureDelay;
// DRAWN: his right arm up at a shot near him (the contest reaches that far, or he is the man who blocks it), a hand out at a dribble he is about to poke. Palm targets for skelPose.
function handsDrawn(p, x, feetY, z, yaw) {
  const out = { L: null, R: null }; if (!(P.handsAll > 0) || !CTX.att || p.team === CTX.att.team) return out;
  const s = bodySize(p), dk = dunkDrawn(p.d.def, x, feetY, z, yaw, s.h, s.ws); if (dk !== undefined) { if (dk) { out[dk.side] = dk.p; if (dk.o) out[dk.o.side] = dk.o.p; } return out; }   // M128, M139
  const a = playerBody.translation(), reach = P.defContestRange + armLean(s.h, s.ws);
  const up = def.on && handsShotUp() && (Math.hypot(a.x - x, a.z - z) < reach || HANDS.by === p.id), k = armRaiseK(p.id, up);
  if (up) { out.up = true; const arm = botAsDef(p, () => defArmAt(x, feetY, z, yaw)); out.R = skelPalmFromTip(arm.a, armRaiseTip(arm.a, arm.b, k), s.h, s.ws); return out; }
  const D = p.d.def, pk = pokeDrawn(D, x, feetY, z, yaw); if (pk) return pk; if (!(D.pokeT > 0)) return out;   // M155
  const b = { x, feetY, z, yaw, h: s.h, ws: s.ws }, q = ballBody.translation(), side = reachEnvelope(b, q).side;
  out[side] = { ...reachClamp(reachShoulders(b)[side], q, reachArm(b)), w: Math.min(1, D.pokeT / Math.max(1e-3, P.defPokeTime)) };
  return out;
}

/* ---------------- M128 (P.dunkBlock): A DUNK IS STOPPED BY A HAND ON THE BALL ----------------
   CJ, 15 Dec: a dunk is blocked "only by contact" (docs/dunk-design.md 4 and 12). From the gather to the ball through the rim, every physics step, the ball in the
   dunker's hand is tested against the hand of every defender. No dice, no score.
   HIS HAND (D.dk, kept against his own body so that it rides his run and his jump): comes up from the ready position his reaction time after the gather began, and goes, at
   dunkHandSpeed and on his own arm, to the first place he can meet the ball. Where the ball can get to he reads from what he saw his reaction time ago (dunkSeen): the ball and
   the body as they were moving, how long that arm is, where the rim is; never the plan. A person's hand does the same (as his hands go to a rebound): where he stands and when he jumps is his.
   His arm does not go through the dunker's body or head, the board, or the ring.
   WHERE THEY TOUCH (dunkMeet): each hand has behind it, along the line from his hand to the ball, its arm's weight x its speed plus what its strength adds (the most push of
   src/contact.js for dunkHandPush s); two hands on the ball in the gather count twice. The dunker has more: the ball goes on and the other hand is thrown off it. The defender has
   more: the ball is loose, with the speed the two hands have together.
   dunkHandStep, dunkMeet and dunkArmFree are pure: the bot on the ball asks the same ones whether his dunk would be stopped (src/bot.js dunkHere). */
const DUNKB = { id: -1, hist: [], q: null, touch: 0 };   // id: when the dunk now or last going on was first seen; hist: what there was to see, a row a step { t, x, y, z, wx, wy, wz (the ball), bx, feet, bz, vx, vy, vz, up (the dunker's body) }
const DUNK_ARM = 0.05, DUNK_SWING = 0.416;                                  // an arm's share of a body's weight (Winter, Biomechanics and Motor Control of Human Movement: total arm 0.050), and how much of it a swinging arm has at the hand (its radius of gyration about the shoulder is 0.645 of its length, the same table: 0.645 squared)
// the line every dunk's ball takes (dunkMove and finishBallPath, src/finishing.js): up over the head first, then out over the rim. Everybody who has seen a dunk knows it; when, and how high he jumps, nobody is told.
const DUNK_LINE = { y: [{ t: 0, v: 0, m: 1.8 }, { t: 0.7, v: 0.97, m: 0.25 }, { t: 1, v: 1, m: 0 }], h: [{ t: 0, v: 0, m: 0 }, { t: 0.7, v: 0.1, m: 0.45 }, { t: 1, v: 1, m: 0 }] };
const dunkGoing = () => P.dunkBlock > 0 && (pl.finGather ? pl.finGather.kind === 'dunk' : !!(ctl.pending && ctl.pending.finish === 'dunk'));
const dunkHandLen = b => 0.108 * b.h;                   // wrist to fingertips (skelBuild)
// A defender as the model reads him: his body (src/reach.js's shape), weight, strength and the half width of his hand.
function dunkMan(p) {
  if (p === CTX.dfn) return { ...reachBody('def'), grounded: def.grounded, m: P.defWeight, str: P.defStrength, hr: defHandR() };
  const V = handsView(p), s = bodySize(p); return { x: V.x, feetY: V.feetY, z: V.z, yaw: V.yaw, h: s.h, ws: s.ws, vx: V.vx, vy: V.vy, vz: V.vz, grounded: V.grounded, ...contactBuild(p), hr: botAsDef(p, defHandR) };
}
const dunkLag = p => p.ctrl === 'bot' ? (p.bot || homeBot).react + (p.bot || homeBot).iq.defLag() : P.defReaction;
const dunkAt = (b, t) => ({ ...b, x: b.x + b.vx * t, z: b.z + b.vz * t, feetY: b.grounded ? b.feetY : Math.max(0, b.feetY + b.vy * t - 0.5 * P.gravity * (b.vy <= 0 ? P.fallMultiplier : 1) * t * t) });   // where his own body will be
// Where the ball can be t s from now, read from what he saw lag s ago (S) and nothing else: it goes on as it was moving, no further from the dunker's shoulders than his arm, his body on its
// arc; and it has to come over the rim by the line a dunk takes (DUNK_LINE), which he expects as the body gets to the rim (over: s from now, null: not within 1.2 s). H: the rim.
function dunkSeen(S, A, lag, H) {
  const R = { x: H.x, y: H.y + P.ballRadius, z: H.z }, body = { x: S.bx, z: S.bz, feetY: S.feet, vx: S.vx, vy: S.vy, vz: S.vz, grounded: !S.up, yaw: A.yaw, h: A.h, ws: A.ws }, arm = reachArm(A);
  const near = (t, q) => { const s = reachShoulders(dunkAt(body, t)), L = Math.hypot(q.x - s.L.x, q.y - s.L.y, q.z - s.L.z), M = Math.hypot(q.x - s.R.x, q.y - s.R.y, q.z - s.R.z); return L < M ? { s: s.L, d: L } : { s: s.R, d: M }; };
  const dx = H.x - S.bx, dz = H.z - S.bz, d = Math.hypot(dx, dz) || 1, go = (S.vx * dx + S.vz * dz) / d, left = d - P.dunkStandoff, eta = go > 0.5 ? Math.max(0, left) / go - lag : left <= arm ? 0 : 9, over = eta <= 1.2 ? Math.max(0, eta) : null;   // in every dunk the ball goes over the rim as the body gets to it: his run and his flight say when
  return { R, over, at: t => { const q = { x: S.x + S.wx * (lag + t), y: S.y + S.wy * (lag + t), z: S.z + S.wz * (lag + t) }, c = reachClamp(near(lag + t, q).s, q, arm);
    if (over === null) return c; const s = over <= 0 ? 1 : Math.min(1, t / over), u = trackAt(DUNK_LINE.y, s), h = trackAt(DUNK_LINE.h, s), m = dunkAt(body, lag + Math.min(t, over)), x = c.x + (m.x - c.x) * u, z = c.z + (m.z - c.z) * u;
    return { x: x + (R.x - x) * h, y: c.y + (R.y - c.y) * u, z: z + (R.z - z) * h }; } };
}
// One step of the hand k ({ side, x, y, z: fingertips from the body; vx, vy, vz }) of body b. S: what he saw, lag s ago. A: the dunker's body now (his size is there to see; his arm goes round it). Changes k.
// It goes to the first place it can meet the ball; with none, to where it comes nearest to one, the rim among them.
// M139 (P.dunkWall): k.o is his other hand, a hand like k. While there is a place ahead on the ball's way that lies in front of him, within both arms (dunkWallAt), and both can be there in time, both go to the
// first such place, side by side (the first place for one hand is always at that arm's full stretch: no place for two). Else k goes alone, as ever, and the other waits at the ready. now: the time. Nobody calls this while his hands are thrown off the ball (k.out).
function dunkHandStep(k, b, S, lag, A, H, dt, now = 0) {
  const W = dunkSeen(S, A, lag, H), arm = reachArm(b), r = P.ballRadius + b.hr;
  if (!k.side) {                                       // the hand nearer to where the ball comes over, from the ready position: at the chest, a little ahead
    k.side = reachEnvelope(b, W.at(W.over === null ? 0 : W.over * 0.85)).side; dunkReady(k, b, arm);
    if (P.dunkWall > 0) k.o = dunkReady({ side: k.side === 'L' ? 'R' : 'L', t0: now }, b, arm);
  }
  const o = k.o, late = (h, Q, B, t) => Math.max(0, Math.hypot(Q.x - B.x - h.x, Q.y - B.feetY - h.y, Q.z - B.z - h.z) - r - P.dunkHandSpeed * t);   // m the hand h is short of a ball at Q in t s
  let best = null, two = null;
  if (o) for (const h of [k, o]) if (h.held && now - h.heldT >= P.dunkHandPush + dt) { dunkThrown(k, h.heldT); return; }   // the ball has left it
  if (o && (k.held || o.held)) two = { Q: W.at(0), B: b };      // one of the two is on the ball (dunkLost): the other goes to the ball
  else if (o) for (let i = 0; i < 15 && !two; i++) { const t = i * 0.05, Q = W.at(t), B = dunkAt(b, t); if (dunkWallAt(B, Q, r) && !late(k, Q, B, t) && !late(o, Q, B, t)) two = { Q, B }; }   // the first place both can be in time
  if (!two) for (let i = 0; i <= 15; i++) {
    const t = Math.min(14, i) * 0.05, Q = i === 15 ? W.R : W.at(t), B = dunkAt(b, t); if (reachEnvelope(B, Q).behind) continue;
    const s = reachShoulders(B)[k.side], ds = Math.hypot(Q.x - s.x, Q.y - s.y, Q.z - s.z) || 1, far = Math.max(0, ds - arm - r) + late(k, Q, B, t);
    if (!best || far < best.far - 1e-9) best = { far, Q, B };
    if (far === 0) break;
  }
  k.both = !!two;
  const to = (h, q, B, l) => { const s = reachShoulders(B)[h.side], ds = Math.hypot(q.x - s.x, q.y - s.y, q.z - s.z) || 1, f = dunkHandLen(b) / 2 / ds, g = reachClamp(s, { x: q.x + (q.x - s.x) * f, y: q.y + (q.y - s.y) * f, z: q.z + (q.z - s.z) * f }, l); return { x: g.x - B.x, y: g.y - B.feetY, z: g.z - B.z }; };
  if (k.both) {                                        // palm beside palm on the ball: each half a hand's width from its middle
    for (const h of [k, o]) if (!h.held) { const w = (h.side === 'R' ? 1 : -1) * b.hr; dunkHandGo(h, to(h, { x: two.Q.x - Math.cos(b.yaw) * w, y: two.Q.y, z: two.Q.z + Math.sin(b.yaw) * w }, two.B, dunkArmBoth(b)), b, A, H, arm, dt); }
    return;
  }
  dunkHandGo(k, best && to(k, best.Q, best.B, arm), b, A, H, arm, dt);
  if (o) dunkHandGo(o, dunkReady({ side: o.side }, b, arm), b, A, H, arm, dt);
}
const dunkReady = (k, b, arm) => { const s = reachShoulders(b)[k.side]; return Object.assign(k, { x: s.x - b.x + Math.sin(b.yaw) * 0.35 * arm, y: s.y - b.feetY - 0.2 * arm, z: s.z - b.z + Math.cos(b.yaw) * 0.35 * arm, vx: 0, vy: 0, vz: 0 }); };
// With both arms up the shoulders stay level: neither can rise and reach out after its hand as one does (the skeleton's own SKEL_SHRUG), so both reach that much less, up and to a side.
const dunkArmBoth = b => reachArm(b) - SKEL_SHRUG * b.h;
// Is a ball at Q in front of the body b and within reach of both its arms? r: ball and hand.
function dunkWallAt(b, Q, r) {
  if ((Q.x - b.x) * Math.sin(b.yaw) + (Q.z - b.z) * Math.cos(b.yaw) <= 0) return false;
  const s = reachShoulders(b), l = dunkArmBoth(b) + r; return ['L', 'R'].every(n => Math.hypot(Q.x - s[n].x, Q.y - s[n].y, Q.z - s[n].z) <= l);
}
// The hand k goes toward best (from the body; null: nowhere) for dt s, as fast as a hand goes.
function dunkHandGo(k, best, b, A, H, arm, dt) {
  let gx = 0, gy = 0, gz = 0;
  if (best) { const ex = best.x - k.x, ey = best.y - k.y, ez = best.z - k.z, e = Math.hypot(ex, ey, ez) || 1, v = Math.min(P.dunkHandSpeed, e / dt); gx = ex / e * v; gy = ey / e * v; gz = ez / e * v; }
  const ax = gx - k.vx, ay = gy - k.vy, az = gz - k.vz, al = Math.hypot(ax, ay, az), c = al > 0 ? Math.min(1, P.dunkHandSpeed / Math.max(0.02, P.armRaiseTime / 2) * dt / al) : 0;   // up to speed in half the time an arm takes to come up
  const vx = k.vx + ax * c, vy = k.vy + ay * c, vz = k.vz + az * c, s = reachShoulders(b)[k.side];
  const to = reachClamp(s, { x: b.x + k.x + vx * dt, y: b.feetY + k.y + vy * dt, z: b.z + k.z + vz * dt }, arm), was = { x: b.x + k.x, y: b.feetY + k.y, z: b.z + k.z };
  if (!dunkArmFree(b, s, to, A, H) && dunkArmFree(b, s, was, A, H)) { k.vx = k.vy = k.vz = 0; return; }   // something is in his arm's way: it stops there
  k.vx = (to.x - was.x) / dt; k.vy = (to.y - was.y) / dt; k.vz = (to.z - was.z) / dt; k.x = to.x - b.x; k.y = to.y - b.feetY; k.z = to.z - b.z;
}
// The arm of b from its shoulder s to the fingertips tip: clear of the dunker's trunk and head, the board, and the iron and net?
function dunkArmFree(b, s, tip, A, H) {
  if (hoopBoardHit(s, tip, 0.04)) return false;
  if ((s.y - H.y) * (tip.y - H.y) < 0) { const u = (H.y - s.y) / (tip.y - s.y); if (Math.hypot(s.x + (tip.x - s.x) * u - H.x, s.z + (tip.z - s.z) * u - H.z) < H.R + H.tube + 0.04) return false; }   // up through the ring
  for (let i = 1; i <= 8; i++) {
    const u = i / 8, y = s.y + (tip.y - s.y) * u - A.feetY, d = Math.hypot(s.x + (tip.x - s.x) * u - A.x, s.z + (tip.z - s.z) * u - A.z);
    if (y < REACH_SHOULDER_Y * A.h ? y > 0.4 * A.h && d < REACH_SHOULDER_W * A.h : y < A.h && d < 0.06 * A.h + 0.04) return false;
  }
  return true;
}
// vb: the body's own speed along the line (the whole arm rides on it), vs: the hand's on top of that (the arm swings)
const dunkBehind = (b, vb, vs, hands) => hands * (DUNK_ARM * b.m * (vb + DUNK_SWING * vs) + b.m * P.gravity * (P.pushBase + P.pushStrength * b.str / 99) * P.dunkHandPush);   // N s
// The share of it he can put through the ball against n: one palm, on top of and behind the ball as a dunk has it (finishInReach), pushes the way it faces, and beyond that only as far as the skin grips
// (0.7: dry finger on ball leather, over 10 N; Yamaguchi et al. 2020, PMC7739770, has it at least 0.70 over a wet one). A hand from above or from the side meets less of it than one from below.
const DUNK_GRIP = 0.7;
function dunkPalmK(A, n) { const l = Math.hypot(0.6, 0.7), c = -(n.x * Math.sin(A.yaw) * 0.6 - n.y * 0.7 + n.z * Math.cos(A.yaw) * 0.6) / l; return Math.max(0, Math.min(1, c + DUNK_GRIP * Math.sqrt(Math.max(0, 1 - c * c)))); }
// Is the hand k of b on the ball at q? null, or { k, c (where on the hand), n (from there to the ball's middle), w (how the hand moves) }
function dunkOn(k, b, q, A, H) {
  const tip = { x: b.x + k.x, y: b.feetY + k.y, z: b.z + k.z }, s = reachShoulders(b)[k.side], l = Math.hypot(tip.x - s.x, tip.y - s.y, tip.z - s.z) || 1, o = Math.min(1, dunkHandLen(b) / l);
  const c = closestOnSeg(q, { x: tip.x + (s.x - tip.x) * o, y: tip.y + (s.y - tip.y) * o, z: tip.z + (s.z - tip.z) * o }, tip), nx = q.x - c.x, ny = q.y - c.y, nz = q.z - c.z, d = Math.hypot(nx, ny, nz);
  if (d > P.ballRadius + b.hr || d < 1e-6 || !dunkArmFree(b, s, c, A, H)) return null;
  return { k, c, n: { x: nx / d, y: ny / d, z: nz / d }, w: { x: b.vx + k.vx, y: b.vy + k.vy, z: b.vz + k.vz } };
}
// Do the hands of b (k, and k.o if he has gone up with both) meet the ball at q, moving at v in the dunker's hand (hands: 2 in the gather)? null, or { stop, a, d (what each has behind it), at (where the
// hands met), v (the ball's speed if it comes out), u, on (the hands that are on it) }. Two hands: along the line between theirs, each adds what it has behind it, as far as its skin grips off its own line (DUNK_GRIP).
function dunkMeet(k, b, q, v, A, H, hands) {
  const on = [k, ...(k.o && k.both ? [k.o] : [])].map(h => h.held || dunkOn(h, b, q, A, H)).filter(Boolean);
  const dir = f => { const x = f.reduce((t, h) => t + h.n.x, 0), y = f.reduce((t, h) => t + h.n.y, 0), z = f.reduce((t, h) => t + h.n.z, 0), l = Math.hypot(x, y, z) || 1; return f.length > 1 ? { x: x / l, y: y / l, z: z / l } : f[0].n; }, dot = (p, n) => p.x * n.x + p.y * n.y + p.z * n.z;
  if (!on.length) return null;
  if (on.length === 1 && on[0].k.held) return on[0].k.lost;   // judged when it landed: only the other hand can change that
  let go = on, n = dir(go); if (go.length > 1) { go = go.filter(h => dot(h.w, n) > dot(v, n)); if (!go.length) return null; n = dir(go); }
  const va = dot(v, n); if (go.every(h => dot(h.w, n) <= va)) return null;   // they are parting: no push
  const bA = A.vx * n.x + A.vy * n.y + A.vz * n.z, bb = b.vx * n.x + b.vy * n.y + b.vz * n.z, pa = hands > 1 ? 1 : dunkPalmK(A, n), a = pa * dunkBehind(A, -bA, bA - va, hands), ma = DUNK_ARM * A.m * hands + P.ballMass, mb = DUNK_ARM * b.m * go.length, m = ma + mb;
  let e = 0; for (const h of go) { const c = go.length > 1 ? dot(h.n, n) : 1; e += dunkBehind(b, bb, dot(h.w, n) - bb, 1) * (go.length > 1 ? Math.max(0, Math.min(1, c + DUNK_GRIP * Math.sqrt(Math.max(0, 1 - c * c)))) : 1); }
  const u = (e - a) / m, w = go.length > 1 ? { x: (go[0].w.x + go[1].w.x) / 2, y: (go[0].w.y + go[1].w.y) / 2, z: (go[0].w.z + go[1].w.z) / 2 } : go[0].w;   // u: what they do together along the line
  const g = { x: (v.x * ma + w.x * mb) / m, y: (v.y * ma + w.y * mb) / m, z: (v.z * ma + w.z * mb) / m }, gn = g.x * n.x + g.y * n.y + g.z * n.z;
  return { stop: e > a, a, d: e, u, at: go[0].c, n, on: go, v: { x: g.x + n.x * (u - gn), y: g.y + n.y * (u - gn), z: g.z + n.z * (u - gn) } };
}
// His hands lost the ball at t. True: they are thrown off it, for armRaiseTime. False: one of two that go up together is on it and the other is not yet: a hand pushes for dunkHandPush s (that is what
// dunkBehind counts), so it stays on the ball that long, and the other, landing in that time, adds to it.
function dunkLost(k, m, t) {
  if (k.both && m.on.length < 2) { const h = m.on[0].k; if (!h.held) { h.held = m.on[0]; h.heldT = t; h.lost = m; } if (t - h.heldT < P.dunkHandPush - 1e-9) return false; }
  dunkThrown(k, t); return true;
}
function dunkThrown(k, t) { k.out = t + P.armRaiseTime; for (const h of [k, k.o]) if (h) { h.held = null; h.vx = h.vy = h.vz = 0; } }
// Each step of a dunk, when its ball is where it is for this step (src/finishing.js dunkTouch): every defender's hand moves, and the first that stops the ball is returned with the man.
function dunkHands(q, dt) {
  if (!def.on || rulesFtLock()) return null;
  const A = { ...reachBody('you'), m: P.plWeight, str: P.rateStrength }, H = goalFor(A.x), B = DUNKB, hands = pl.finGather ? 2 : 1;
  if (!B.q) { B.id = simTime; B.hist = []; B.touch = 0; }
  const v = B.q ? { x: (q.x - B.q.x) / dt, y: (q.y - B.q.y) / dt, z: (q.z - B.q.z) / dt } : { x: A.vx, y: A.vy, z: A.vz }; B.q = { x: q.x, y: q.y, z: q.z };
  B.hist.push({ t: simTime, x: q.x, y: q.y, z: q.z, wx: v.x, wy: v.y, wz: v.z, bx: A.x, feet: A.feetY, bz: A.z, vx: A.vx, vy: A.vy, vz: A.vz, up: !pl.grounded }); if (B.hist.length > P.hz) B.hist.shift();
  let best = null;
  for (const p of [CTX.dfn, ...handsOthers()]) {
    const D = p === CTX.dfn ? def : p.d.def, k = D.dk && D.dk.id === B.id ? D.dk : (D.dk = { id: B.id, side: null, end: 0, out: 0 }), lag = dunkLag(p);
    let S = null; for (let i = B.hist.length - 1; i >= 0 && !S; i--) if (B.hist[i].t <= simTime - lag + 1e-9) S = B.hist[i];
    if (!S || simTime < k.out) continue;               // he has not seen it yet, or his hand has just been thrown off the ball
    const b = dunkMan(p); dunkHandStep(k, b, S, lag, A, H, dt, simTime);
    const m = dunkMeet(k, b, q, v, A, H, hands); if (!m) continue;
    const say = p.name + (m.on.length > 1 ? '\'s two hands (' : '\'s hand (') + (p === CTX.dfn ? 'on the ball' : p.role) + (b.grounded ? ', feet down' : ', feet ' + b.feetY.toFixed(2) + ' m up') + ') meet' + (m.on.length > 1 ? '' : 's') + ' the ball of the dunk ' + m.at.y.toFixed(2) + ' m high' + (hands > 1 ? ' in the gather' : '') + ': ' + m.d.toFixed(0) + ' N s behind it against the dunker\'s ' + m.a.toFixed(0);
    if (m.stop) { B.touch++; if (!best || m.d - m.a > best.m.d - best.m.a) best = { p, m, say }; continue; }
    if (dunkLost(k, m, simTime)) B.touch++, log('DEFEND', say + ': the ball goes through');
  }
  if (best) log('DEFEND', best.say + ': STOPPED, the ball is loose at ' + Math.hypot(best.m.v.x, best.m.v.y, best.m.v.z).toFixed(1) + ' m/s');
  return best;
}
// The dunk is over (or became a layup): the hands come down again over REACH_LOWER (drawn only).
function dunkHandsEnd() {
  if (DUNKB.q && !dunkGoing()) { DUNKB.q = null; for (const p of players) { const k = p.d.def.dk; if (k && !k.end) k.end = simTime; } if (def.dk && !def.dk.end) def.dk.end = simTime; }
}
// DRAWN: undefined: this man has no hand in a dunk, his arm is drawn as ever; null: he has not seen it yet; else his palm as a target for the skeleton, on its side.
function dunkDrawn(D, x, feetY, z, yaw, h, ws) {
  const k = D.dk; if (!k || k.end && simTime - k.end >= REACH_LOWER) return undefined;
  if (!k.side) return k.end ? undefined : null;
  const b = { x, feetY, z, yaw, h, ws }, down = k.end ? 1 - (simTime - k.end) / REACH_LOWER : 1, palm = (k, w) => { const p = skelPalmFromTip(reachShoulders(b)[k.side], { x: x + k.x, y: feetY + k.y, z: z + k.z }, h, ws); return { x: p.x, y: p.y, z: p.z, w }; };
  return { side: k.side, p: palm(k, down), ...(k.o ? { o: { side: k.o.side, p: palm(k.o, down * Math.min(1, (simTime - k.o.t0) / REACH_IN)) } } : {}) };   // o: M139, the other hand, coming up from his side
}

// The ball handler: you, or the teammate while they hold the ball. A loose ball means guarding you.
function defHandler() {
  if (ctl.state === 'mate') return { who: 'teammate', x: mate.x, z: mate.z };
  const p = playerBody.translation(); return { who: 'you', x: p.x, z: p.z };
}
// Where to stand: defGuard metres from the handler, on the straight line to the basket on their half.
// closing: m/s the handler is coming at the basket; each 4 m/s of it adds defSag m of cushion, so a sprint drive
// doesn't go straight by (a defender gives ground to a driver instead of standing on the spot).
function defGuardPoint(h, closing = 0) {
  const H = goalFor(h.x), dx = H.x - h.x, dz = H.z - h.z, d = Math.hypot(dx, dz) || 1;
  if (omOn()) return omStand({ x: h.x + dx / d * closing * P.defReaction, z: h.z + dz / d * closing * P.defReaction }, closing);   // M207
  const gd = Math.min(P.defGuard + P.defSag * Math.max(0, closing) / 4, Math.max(DEF_GAP, d - 0.3));
  return { x: h.x + dx / d * gd, z: h.z + dz / d * gd };
}
// M179 (P.freshEyes, src/bot.js): the body's own list (where he faces, the built-in guarding, the ball in the dribbler's hand) is of the man on the ball now, as he could have seen him: rows of another man, or from
// before he last had another job, go, and what is missing of the last reaction time comes from the floor everybody watched. How far the ball was from the hand then is what the man who guarded him had. Never for a person's man.
function defLook() {
  const need = P.defReaction + 0.1, id = CTX.att.id;   // 0.1: defSeenClosing
  if (lookLost(def.hist[def.hist.length - 1], playerBody.translation()) || def.hist.some(r => r.of && r.of !== id)) def.hist = [];
  const t0 = def.hist.length ? def.hist[0].t : Infinity; if (t0 <= simTime - need) return;
  const bh = t => { for (const p of players) for (const r of (p.d && p.d.def.hist) || []) if (r.of === id && Math.abs(r.t - t) < 0.5 / P.hz) return r.bh; return null; };
  def.hist = [...floorPast([CTX.att], need).filter(f => f.t < t0 - 0.5 / P.hz).map(f => ({ t: f.t, x: f.m[0].x, z: f.m[0].z, who: 'you', bh: bh(f.t), of: id })), ...def.hist];
}
// What the defender has seen: the handler as they were defReaction seconds ago.
function defSeen() {
  const hs = def.hist, want = simTime - P.defReaction;
  let s = hs[0];
  for (let i = hs.length - 1; i >= 0; i--) if (hs[i].t <= want) { s = hs[i]; break; }
  return s;
}
// How fast the handler was coming at the basket when last seen: from the two seen positions 0.1 s apart.
function defSeenClosing(s) {
  const hs = def.hist, want = s.t - 0.1;
  let o = null;
  for (let i = hs.length - 1; i >= 0; i--) if (hs[i].t <= want) { o = hs[i]; break; }
  if (!o || o.who !== s.who || s.t - o.t < 1e-3) return 0;
  const H = goalFor(s.x), hx = H.x - s.x, hz = H.z - s.z, hd = Math.hypot(hx, hz) || 1;
  return ((s.x - o.x) * hx + (s.z - o.z) * hz) / hd / (s.t - o.t);
}
function defSetOn(on, quiet) {
  def.on = P.defOn = !!on;
  defCol.setEnabled(def.on);
  defGroup.visible = defRing.visible = defHand.visible = defReachRing.visible = def.on; defArm.visible = false;
  if (def.on) {                                    // start on the guard spot, facing the handler
    const h = defHandler(), g = defGuardPoint(h);
    defBody.setTranslation({ x: g.x, y: FEET, z: g.z }, true); defBody.setNextKinematicTranslation({ x: g.x, y: FEET, z: g.z });
    Object.assign(def, { vx: 0, vy: 0, vz: 0, grounded: true, px: g.x, py: FEET, pz: g.z, hist: [{ t: simTime, x: h.x, z: h.z, who: h.who }], jumpAt: -1, pokeT: 0, pokeCd: 0, blockDone: true, stance: 'square', plantT: 0 });
    def.yaw = def.pyaw = Math.atan2(h.x - g.x, h.z - g.z);
  }
  if (!quiet) log('DEFEND', 'Defender ' + (def.on ? 'on' : 'off'));
}

// Arm segment (shoulder to fingertips) for a defender at x, z with feet at feetY, facing yaw.
// Fingertips sit at standing reach above the feet, leaning defLean() forward: the reach the block check uses.
// LENGTH: a long defender's hand gets further out. The lean is defArmLean for an average wing (wingspan 8 cm over height)
// plus presenceLength x the rest of their wingspan over height, so a longer arm closes the same gap from further away.
const armLean = (h, w) => Math.max(0.1, Math.min(0.8, P.defArmLean + P.presenceLength * (w - h - 0.08)));
const defLean = () => armLean(P.defHeight, P.defWingspan);
function defArmAt(x, feetY, z, yaw) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), sh = 0.82 * P.defHeight;
  return { a: { x: x + fx * 0.12, y: feetY + sh, z: z + fz * 0.12 }, b: { x: x + fx * defLean(), y: feetY + defReach(), z: z + fz * defLean() } };
}
function closestOnSeg(p, a, b) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z, l2 = abx * abx + aby * aby + abz * abz || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / l2));
  return { x: a.x + abx * t, y: a.y + aby * t, z: a.z + abz * t };
}
// The arm is up from the moment a shot starts until defBlockWindow after release, and for any jump.
const defArmUp = () => def.on && ((ctl.pending && ctl.pending.kind === 'shot') || simTime - def.releaseT < P.defBlockWindow || !def.grounded);
/* BLOCK READ AND QUICK RISE (principle 9: a better shot blocker meets the release, within what a body can do).
   A defender reads a shot blockRead() after its motion starts (the ball handler's shot begins, after the stick's flick window): blockReadSlow (0.28 s, a slow choice reaction; plain visual reactions are about 0.2 to 0.25 s) at block 0 down
   to blockReadFast (0.12 s: an elite blocker reading the gather, since anticipation cuts experts' response time) at 99.
   A block jump that leaves later than that while the shot is still in the hands (your late Cross, or a bot's reaction)
   catches up blockCatchUp of the lost time: the take-off is quicker and the rise brakes harder, so the hands top out
   when a jump on the read would have. It never goes higher than defVertical and never leaves the floor faster than
   blockTakeoffMax (4.4 m/s, an elite 1.0 m vertical). A jump on the read (within a step or so), before it, or after the release, is the plain
   ballistic jump. blockLaunch(s from shot start to take-off, or null) -> { vy, g (rise braking), late, rise, v0 }. */
const blockRead = () => P.blockReadSlow - (P.blockReadSlow - P.blockReadFast) * Math.max(0, Math.min(99, P.defBlock)) / 99;
function blockLaunch(sinceStart) {
  const h = Math.max(0, P.defVertical) * fatMul(CTX.dfn, 'jump'), g = P.gravity, v0 = Math.sqrt(2 * g * h), plain = { vy: v0, g, late: -9, rise: v0 / g, v0 };
  if (sinceStart === null || sinceStart === undefined || h <= 0) return plain;
  const late = sinceStart - blockRead();
  if (late <= 1.5 / P.hz || P.blockCatchUp <= 0) return { ...plain, late };   // within a physics step of the read: on time
  const rise = Math.max(v0 / g - late * P.blockCatchUp, 2 * h / Math.max(v0, P.blockTakeoffMax)), vy = 2 * h / rise;
  return vy <= v0 ? { ...plain, late } : { vy, g: vy * vy / (2 * h), late, rise, v0 };
}
const defTakeoff = () => Math.sqrt(2 * P.gravity * Math.max(0, P.defVertical) * fatMul(CTX.dfn, 'jump'));   // jump height -> take-off speed

function defClamp(got, want) { const tN = simTime * 1000; if (!defClamp.t || tN - defClamp.t > 1000) log('DEFEND', 'Body overlap push: ' + got.toFixed(1) + ' m/s kept to ' + want.toFixed(1) + ' m/s'); defClamp.t = tN; }
function stepDefender(dt) {
  dunkHandsEnd();   // M128
  def.px = defBody.translation().x; def.py = defBody.translation().y; def.pz = defBody.translation().z; def.pyaw = def.yaw;
  if (!def.on) return;
  const t = defBody.translation(), live = defHandler();
  def.pokeCd = Math.max(0, def.pokeCd - dt);
  if (ctl.state !== 'free') def.ghost = false;
  if (freshOn() && CTX.dfn.ctrl !== 'pad' && CTX.dfn.ctrl !== 'remote') {   // M179
    if (live.who === 'you') defLook();
    // he got the job inside this step, after the sticks were read: what lies in def.input is his stick from the last time he guarded. One step of it turned him and put a foot down (0.4 s). He chooses now.
    const p = CTX.dfn; if (p.ctrl === 'bot' && p.botDefends && p.bot && lookGap(p.bot.defT ?? -9)) def.input = p.bot.guardNow();
  }
  def.hist.push({ t: simTime, x: live.x, z: live.z, who: live.who, bh: ballHandDist(), ...(freshOn() ? { of: CTX.att.id } : {}) });
  while (def.hist.length > 2 && def.hist[1].t < simTime - 2) def.hist.shift();
  if (rulesFtLock()) { def.l2Low = 0; def.vx = def.vz = def.vy = 0; def.jumpAt = -1; def.pokeT = 0; return; }   // free throws: it waits on the lane
  const seen = defSeen();
  if (seen.who !== def.guarding) { def.guarding = seen.who; log('DEFEND', 'Now guarding ' + (seen.who === 'you' ? 'you' : 'the teammate')); }
  boxOutUpdate(t);   // boxing out on a shot, or playing a post-up chest to back (src/contact.js)

  // SHOT SEEN: decide once per shot whether to jump. The jump comes defReaction after the shot starts.
  const shooting = ctl.pending && ctl.pending.kind === 'shot';
  if (shooting && ctl.pending.start !== def.shotStart) {
    HANDS.start = ctl.pending.start; def.shotStart = ctl.pending.start; def.shotSeenT = simTime; def.blockDone = false;   // seen: the shot's motion starts (the stick's flick window is before it)
    const pp = playerBody.translation(), d = Math.hypot(pp.x - t.x, pp.z - t.z);
    const jumps = P.defJumps === 'always' || (P.defJumps === 'auto' && P.defBlockRange > 0 && d <= P.defBlockRange);
    if (def.input) log('DEFEND', 'Shot seen ' + d.toFixed(2) + ' m away: the controller decides the jump (Cross)');
    else if (jumps && def.grounded) { def.jumpAt = simTime + P.defReaction; log('DEFEND', 'Shot seen ' + d.toFixed(2) + ' m away (jumps within ' + P.defBlockRange.toFixed(2) + ' m): jumping in ' + (P.defReaction * 1000).toFixed(0) + ' ms'); }
    else log('DEFEND', 'Shot seen ' + d.toFixed(2) + ' m away: ' + (!def.grounded ? 'already in the air' : P.defJumps === 'never' ? 'set to never jump, hand up to contest' : 'too far to jump (' + P.defBlockRange.toFixed(2) + ' m), hand up to contest'));
  }
  if (def.input && def.input.jump && def.grounded && def.jumpAt < 0 && def.vy <= 0) { def.jumpAt = simTime; log('DEFEND', 'Jump pressed (Cross)'); }
  // JUMP: straight up, plus at most defLunge toward the shooter. Never into them (see DEF_GAP below).
  if (def.jumpAt >= 0 && simTime >= def.jumpAt) {
    def.jumpAt = -1;
    if (def.grounded) {
      const pp = playerBody.translation(), dx = pp.x - t.x, dz = pp.z - t.z, d = Math.hypot(dx, dz) || 1;
      const L = blockLaunch(shooting ? simTime - def.shotSeenT : null), gvx = def.vx, gvz = def.vz;
      def.vy = L.vy; def.riseG = L.g; if (omOn() && omChase(true)) omFly(gvx, gvz); else { def.vx = dx / d * P.defLunge; def.vz = dz / d * P.defLunge; } def.grounded = false; def.jumped = true;
      if (!shooting && ctl.state === 'free' && !(track && track.kind === 'shot' && !track.rim && !track.board)) {   // a jump for a loose ball or a rebound (not a block at a shot on its way): toward the ball (src/reach.js), never lunging at the shooter
        const g0 = { ...reachBody('def'), vx: gvx, vz: gvz, vy: 0 }, sw = def.input ? defStickWorld(def.input) : null;
        const A = reboundAssist('def', g0, L.vy, sw, P.defRebound);
        def.vx = A ? A.vx : g0.vx; def.vz = A ? A.vz : g0.vz;
      }
      log('DEFEND', 'Jumped: ' + def.vy.toFixed(2) + ' m/s up (' + P.defVertical.toFixed(2) + ' m), ' + P.defLunge.toFixed(2) + ' m/s toward the shooter from ' + d.toFixed(2) + ' m, fingertips top out at ' + (defReach() + P.defVertical).toFixed(2) + ' m' +
        (L.vy > L.v0 ? '; ' + (L.late * 1000).toFixed(0) + ' ms after its read (block ' + P.defBlock + ': ' + (blockRead() * 1000).toFixed(0) + ' ms), quick rise tops out in ' + (L.rise * 1000).toFixed(0) + ' ms instead of ' + (L.v0 / P.gravity * 1000).toFixed(0) : L.late > -1 ? '; on its read (' + (blockRead() * 1000).toFixed(0) + ' ms after the shot\'s motion started)' : ''));
    }
  }
  if (def.grounded && def.vy <= 0) {
    // GUARD: arrive at the guard spot of the handler as last seen, as fast as top speed and acceleration allow
    // with the rules on, a loose ball is worth chasing (src/rules.js): it goes for it instead of its guard spot
    // a controller: the stick is where to go, 3 m out at full tilt (so a full push opens the hips like a long chase)
    let sw = def.input ? defStickWorld(def.input) : null;
    const raw = sw, own = sw ? defStanceStick(sw, t, seen) : null, helps = !!sw && defHelps(t, seen);   // M193: his own stick, and whether L2 helps him stop just now
    if (sw) sw = defStayAssist(own, t, seen); if (sw && omOn()) sw = omBend(sw, t, seen);   // M207
    const frame = !!sw && (!!def.stanceOn || helps && !!def.lockOn);   // L2 on the ball: the stick was read in the stance frame around the handler (below)
    // a shot up: seal the nearest opponent off the glass; a post-up: chest to their back (src/contact.js)
    const box = sw ? null : boxOutSpot(t), post = sw || box ? null : postSpot(seen);
    const chase = sw || box || post ? null : rulesDefChase();
    const g = sw ? { x: t.x + sw.x * 3, z: t.z + sw.z * 3 } : box ? defAvoid(t, box, box.side > -0.2 ? box.who : null) : post || defAvoid(t, inboundGoal(CTX.dfn.team, t.x, t.z, chase || defGuardPoint(seen, defSeenClosing(seen)))), dx = g.x - t.x, dz = g.z - t.z, d = Math.hypot(dx, dz);
    // STANCE: square to the handler it slides (defSide) and backpedals (defBack). Left more than defOpenDist from the
    // guard spot in a direction its hips don't face, it opens up and runs at full speed, and squares up again once it
    // is back within defSquareDist. A sharp reversal at speed costs a plant, like yours.
    const a = Math.atan2(dx, dz) - def.yaw, sq = def.stance !== 'open';
    if (frame) { if (!sq) { def.stance = 'square'; log('DEFEND', 'L2 stance: squared up to the handler'); } }   // in the stance the hips never open: it slides and backpedals
    else if (omOn() && omSquare(t, seen)) def.stance = 'square';   // M207
    else if (sq && d > P.defOpenDist && angDeg(a) > 60) { def.stance = 'open'; log('DEFEND', 'Hips open: ' + d.toFixed(2) + ' m from the guard spot, ' + angDeg(a).toFixed(0) + '° off its facing, turning to run'); }
    else if (!sq && d < P.defSquareDist) { def.stance = 'square'; log('DEFEND', 'Squared up again ' + d.toFixed(2) + ' m from the guard spot'); }
    const cap = P.ownSpeed > 0 ? ownTop(CTX.dfn) * (def.stance === 'open' ? 1 : stanceMult(a, defSlideShare(), P.defBack))   // M43 (ownSpeed): own top speed upright; crouched, a slide's or backpedal's share of it, forward included
      : P.defSpeed * fatMul(CTX.dfn, 'speed') * (def.stance === 'open' ? 1 : dirMult(a, defSlideShare(), P.defBack));
    def.cap = cap;                                      // for the bug log (src/buglog.js)
    let want = sw ? cap * sw.m : d > 0.02 ? Math.min(cap, Math.sqrt(2 * (moveReal() ? P.realDecel * (1 + realQ(realRateDef())) : P.defAccel) * d)) : 0;   // arriving: no faster than it can stop (Realistic: a body's braking)
    const sp0 = Math.hypot(def.vx, def.vz);
    if (!moveReal()) def.plantT = Math.max(0, (def.plantT || 0) - dt);   // Realistic movement keeps its own plant (src/movereal.js, below)
    if (!moveReal() && def.plantT <= 0 && P.plantTime > 0 && sp0 > P.plantSpeed && want > 0.5 && angDeg(Math.atan2(dx, dz) - Math.atan2(def.vx, def.vz)) > P.plantAngle) {
      def.plantT = P.plantTime; log('DEFEND', 'Plant: reversing at ' + sp0.toFixed(2) + ' m/s, feet down ' + (P.plantTime * 1000).toFixed(0) + ' ms');
    }
    if (!moveReal() && def.plantT > 0) want = 0;
    const tx = d > 0.02 ? dx / d * want : 0, tz = d > 0.02 ? dz / d * want : 0;
    def.wantX = tx; def.wantZ = tz;
    if (sw) defSettleStep(t, seen, raw, helps, cap, dt); else def.settle = null;   // M195: the stick let go, he brakes once and stands
    def.l2Low = defL2Low(t, seen) ? 1 : 0;   // M195: drawn down in his stance (src/anim.js); a number, so the online guest has it too
    if (sw) defLockStep(t, seen, raw, own, helps); else def.lockOn = false;   // M193: he brakes for his man in time
    if (box || post) { const s = sealLimit(t, box ? box.who : 'you', tx, tz); def.wantX = s.vx; def.wantZ = s.vz; }
    const ex = def.wantX - def.vx, ez = def.wantZ - def.vz, el = Math.hypot(ex, ez);
    const dvx0 = def.vx, dvz0 = def.vz, dwho = 'defender ' + ((CTX.dfn && CTX.dfn.id) || '');
    const dHeld = moveReal() && realStep(def, dwho, def.wantX, def.wantZ, dt, realRateDef(), true, defBrake(helps));   // braking steps and a plant foot (src/movereal.js)
    if (!dHeld && el > 0) { const k = Math.min(1, P.defAccel * fatMul(CTX.dfn, 'accel') * dt / el);   // M77: a tired body speeds up less (src/fatigue.js)
      def.vx += ex * k; def.vz += ez * k; }
    if (!dHeld) realLimit(def, dvx0, dvz0, dt, realRateDef(), dwho, defBrake(helps));
    def.vy = 0; def.riseG = 0;
  } else {
    if (moveReal()) { def.rp = null; def.plantT = 0; def.mvPh = 'air'; }   // a plant ends when the feet leave the floor
    def.vy -= (def.vy > 0 && def.riseG ? def.riseG : P.gravity * (def.vy < 0 ? P.fallMultiplier : 1)) * dt;
    const pp = playerBody.translation(), nx = t.x + def.vx * dt - pp.x, nz = t.z + def.vz * dt - pp.z;
    if (omOn() && OM.ch) { const l = Math.hypot(nx, nz) || 1, on = (def.vx - pl.vx) * nx / l + (def.vz - pl.vz) * nz / l; if (l < DEF_GAP && on < 0) { def.vx -= on * nx / l; def.vz -= on * nz / l; } }   // M207: he keeps his run, his man's body stops it
    else if (Math.hypot(nx, nz) < DEF_GAP) { def.vx = 0; def.vz = 0; }           // the lunge stops short of the shooter
    def.wantX = def.vx; def.wantZ = def.vz;
  }
  contactWant('def', def.wantX, def.wantZ); { const c = contactVel('def', def.vx, def.vz); def.vx = c.vx; def.vz = c.vz; }
  if (rules.inbound) { const c = inboundStop(CTX.dfn.team, t.x, t.z, def.vx, def.vz, dt); def.vx = c.vx; def.vz = c.vz; }   // M96: off the thrower, inside the line (src/rules.js)   // src/contact.js
  defCC.computeColliderMovement(defCol, { x: def.vx * dt, y: def.vy * dt, z: def.vz * dt }, undefined, groups(G_PLAYER, G_WORLD | G_PLAYER));
  const m = { ...defCC.computedMovement() }, wasG = def.grounded;
  { // the player has already moved this step: don't step into where they now are (that overlap makes the controller pop us apart)
    const pn = playerBody.nextTranslation(), ox = t.x + m.x - pn.x, oz = t.z + m.z - pn.z, od = Math.hypot(ox, oz), minD = 2 * PR + 0.01;
    if (od < minD && od > 1e-6) { const into = (m.x * ox + m.z * oz) / od; if (into < 0) { m.x -= into * ox / od; m.z -= into * oz / od; } } }
  def.grounded = defCC.computedGrounded();
  if (def.vy > 0 && def.grounded && !wasG) def.grounded = false;
  if (def.grounded && !wasG && def.jumped) { def.jumped = false; log('DEFEND', 'Landed'); }
  // What actually happened becomes the velocity, but never faster than asked for: when two capsules overlap, the
  // controller pushes them apart in one step, and that push must not turn into speed (it used to launch the defender).
  { const want = Math.hypot(def.vx, def.vz), got = Math.hypot(m.x, m.z) / dt, k = got > want + 1e-6 ? want / got : 1;
    if (k < 0.5 && got > 1) defClamp(got, want);
    def.vx = m.x / dt * k; def.vz = m.z / dt * k; }
  { const c = contactKeep('def', def.vx, def.vz); def.vx = c.vx; def.vz = c.vz; }   // in contact: the pair's speed (src/contact.js)
  if (def.grounded && def.vy < 0) def.vy = 0;
  defBody.setNextKinematicTranslation({ x: t.x + m.x, y: t.y + m.y, z: t.z + m.z });
  // face the handler as last seen (on the ground only: a jump keeps its facing)
  // square: face the handler, turning at hipTurnRate. Open: face where it runs.
  if (def.grounded) {
    const vs = Math.hypot(def.vx, def.vz);
    if (def.stance === 'open' && vs > 0.25) { let dy = Math.atan2(def.vx, def.vz) - def.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); def.yaw += dy * (1 - Math.exp(-P.turnRate * dt)); }
    else if (def.boxing) def.yaw = hipTurn(def.yaw, Math.atan2(def.boxH.x - t.x, def.boxH.z - t.z), vs, dt);   // boxing out: back to them, facing the rim
    else if (def.stance !== 'open') def.yaw = hipTurn(def.yaw, Math.atan2(seen.x - t.x, seen.z - t.z), vs, dt);
  }

  if (P.pokeHand > 0) pokeSee();   // M155
  stepPoke(dt, t, shooting, null);
  if (P.handsAll > 0) for (const p of handsOthers()) { const D = p.d.def; D.pokeCd = Math.max(0, (D.pokeCd || 0) - dt); stepPoke(dt, p.h, shooting, p); }   // M126
}
/* ---------------- M155 (P.pokeHand): A DRIBBLE IS POKED AWAY BY A HAND ON THE BALL ----------------
   CJ, 20 Dec: "when he loses the ball, is it a result of dribbling or the opponent being in his space". With this on no clock and no distance pokes a dribble: a hand goes to the ball, from where that hand is,
   as fast as a hand goes at a dunk (dunkHandSpeed by height, up to speed in half of armRaiseTime), and it meets the ball or it does not. The same for every defender, a bot or a person's man, with no button.
   WHEN IT GOES: when, from what he saw his reaction time ago (dunkLag: a bot's own and its IQ's, a person's man defReaction), a hand of his can be at the ball. He takes it that the dribble goes on as he saw it: ridden by the hand, pushed,
   off the floor and up to the hand again, going the way the body went (pokeWay). A stop, a turn, a hand change or a hesitation he has not seen yet makes his hand miss, and that is what a move is for.
   HOW FAR: a hand goes by itself for what it gets to as he stands on guard, shoulders up. To go down and out after the ball is a reach: a bot decides that (reachIn, src/bot.js, when and what a miss costs unchanged), and then he bends for it.
   WHAT STOPS IT: his arm's length, a ball behind him (M136), a body in his arm's way (the dribbler's, or anybody's) and the dribbler's shield (pokeGuard) as before; his shoulders come down for a low ball no faster than a man falls.
   ON THE BALL: in flight nobody holds it, a hand that hits it knocks it away. While the dribbler's hand is on it the two hands push against each other as at a dunk (dunkBehind: weight, strength and speed), his palm on top of it: the defender has more, it comes loose;
   the dribbler has more, he keeps it and the other hand is thrown off. The ball leaves defPokeForce faster, away from the hand.
   D.pk: { r, l (his hands, M158's frame: from the body, y over his feet), vr, vl (how they move in it), wr, wl (drawn: how far each is out), low, lv (m his shoulders are down, and how fast they go), go (the hand that is going), out (till then his hand is thrown off), t } */
const POKE = { hist: [], me: null };                     // what there was to see of the dribble now going on, a row a step
function pokeSee() {
  const H = POKE.hist; if (ctl.state !== 'dribble' || POKE.me !== CTX.att) { H.length = 0; POKE.me = CTX.att; if (ctl.state !== 'dribble') return; }
  const b = ballBody.translation(), v = ballBody.linvel();
  H.push({ t: simTime, x: b.x, y: b.y, z: b.z, vx: v.x, vy: v.y, vz: v.z, ux: pl.vx, uz: pl.vz, hy: plAnchor(playerDribbleAnchor(), playerBody.translation(), pl.yaw).y, hand: ctl.phase === 'hand', ht: ctl.t, up: ctl.bounced }); if (H.length > P.hz) H.shift();
}
// The ball as he expects it from what he saw (the row S): every step from now for T s.
function pokeWay(S, T) {
  const g = P.gravity, r = P.ballRadius, e = Math.max(0.2, P.restitution), dt = 1 / P.hz, n = Math.round((simTime - S.t) * P.hz), out = []; let { x, y, z, vx, vy, vz, hand, ht, up } = S;
  for (let i = 0; i <= n + T * P.hz; i++) {
    if (i >= n) out.push({ x, y, z });
    if (hand) {
      x += S.ux * dt; z += S.uz * dt; y += (S.hy - y) * Math.min(1, 25 * dt); ht += dt;      // 25: how the ball is carried in the hand (stepBallControl)
      if (ht >= P.handContact) { const vu = Math.sqrt(2 * g * Math.max(0.05, S.hy - r)) * P.dribbleReturn; hand = up = false; vx = S.ux; vz = S.uz; vy = -Math.sqrt(Math.max(0, vu * vu / (e * e) - 2 * g * Math.max(0, y - r))); }   // the push, as dribblePush has it
    } else {
      vy -= g * dt; x += vx * dt; y += vy * dt; z += vz * dt;
      if (y < r) { y = r; vy *= -e; up = true; }
      if (up && (vy <= 0 || y >= S.hy - CATCH_BELOW)) { hand = true; ht = 0; }
    }
  }
  return out;
}
const pokeSpeed = B => P.dunkHandSpeed * B.h / 1.9, pokeRise = () => Math.max(0.02, P.armRaiseTime / 2);
// m a hand that already goes v m/s that way covers in t s
function pokeFar(sp, v, t) { const a = sp / pokeRise(), t1 = Math.max(0, sp - v) / a; return t < t1 ? v * t + a * t * t / 2 : v * t1 + a * t1 * t1 / 2 + sp * (t - t1); }
const pokeBent = (B, s, y) => { const arm = reachArm(B); return Math.max(0, s.y - Math.max(B.feetY + arm, Math.min(s.y, y))); };   // m his shoulders go down for a ball at height y: level with it, and no further than a hand flat on the floor needs (M158)
// The first moment a hand of his can be at the ball on the way he expects it: { t, side, to (the palm then, in his frame), low }, or null. men: everybody else on the floor. bend: he reaches, so his shoulders may go down for it
function pokeMeet(B, k, path, men, bend) {
  const arm = reachArm(B), r = P.ballRadius, sp = pokeSpeed(B), dt = 1 / P.hz, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), sh = reachShoulders(B);
  for (let i = 0; i < path.length; i++) {
    const t = i * dt, q = path[i], px = B.vx * t, pz = B.vz * t; let best = null;
    if (P.pokeFront > 0 && (q.x - B.x - px) * fx + (q.z - B.z - pz) * fz < -P.reachBehind) continue;
    for (const sd of ['R', 'L']) {
      const s = sh[sd], cx = s.x + px, cz = s.z + pz, low = bend ? Math.min(pokeBent(B, s, q.y), k.low + k.lv * t + P.gravity * t * t / 2) : 0, dx = q.x - cx, dy = q.y - s.y + low, dz = q.z - cz, d = Math.hypot(dx, dy, dz) || 1e-6; if (d > arm + r) continue;
      const u = Math.min(1, (r + 0.02) / d), to = handLocal({ x: q.x - dx * u - px, y: q.y - dy * u, z: q.z - dz * u - pz }, { x: B.x, y: B.feetY, z: B.z }, B.yaw), n = sd === 'R' ? 'r' : 'l', h = k[n], w = k['v' + n], es = to.s - h.s, ef = to.f - h.f, ey = to.y - h.y, far = Math.hypot(es, ef, ey);
      if (far > pokeFar(sp, Math.max(0, (w.s * es + w.f * ef + w.y * ey) / (far || 1)), t + dt) || (best && best.far <= far)) continue;
      if (men.some(m => offSegDist(m.x + m.vx * t, m.z + m.vz * t, cx, cz, q.x, q.z) < PR)) continue;
      best = { t, side: sd, to, far, low };
    }
    if (best) return best;
  }
  return null;
}
// The hand n goes toward `to` (his frame) for a step, on an arm whose shoulder is k.low down. t: s till the ball is there: as fast as it takes to be there with it, else it slows so as to stop there, and waits.
function pokeGo(B, k, n, to, dt, t = 9) {
  const h = k[n], w = k['v' + n], sp = pokeSpeed(B), es = to.s - h.s, ef = to.f - h.f, ey = to.y - h.y, e = Math.hypot(es, ef, ey), v = e > 1e-9 ? Math.min(sp, e / dt, Math.max(Math.sqrt(2 * sp / pokeRise() * e), e / (t + dt))) / e : 0;
  const as = es * v - w.s, af = ef * v - w.f, ay = ey * v - w.y, c = Math.min(1, sp / pokeRise() * dt / (Math.hypot(as, af, ay) || 1)); w.s += as * c; w.f += af * c; w.y += ay * c;
  const at = { x: B.x, y: B.feetY, z: B.z }, s = reachShoulders(B)[n === 'r' ? 'R' : 'L'], g = handLocal(reachClamp({ x: s.x, y: s.y - k.low, z: s.z }, handWorld({ s: h.s + w.s * dt, f: h.f + w.f * dt, y: h.y + w.y * dt }, at, B.yaw), reachArm(B)), at, B.yaw);
  w.s = (g.s - h.s) / dt; w.f = (g.f - h.f) / dt; w.y = (g.y - h.y) / dt; k[n] = g;
}
// Is that hand on the ball q? null, or { c (where on the hand), n (from there to the ball's middle), w (how the hand moves over the floor) }
function pokeOn(B, k, n, q, men) {
  const at = { x: B.x, y: B.feetY, z: B.z }, h = handWorld(k[n], at, B.yaw), s0 = reachShoulders(B)[n === 'r' ? 'R' : 'L'], s = { x: s0.x, y: s0.y - k.low, z: s0.z }, dx = h.x - s.x, dy = h.y - s.y, dz = h.z - s.z, l = Math.hypot(dx, dy, dz) || 1e-6, half = dunkHandLen(B) / 2;
  const a = (l - half) / l, z = Math.min(reachArm(B), l + half) / l, p = u => ({ x: s.x + dx * u, y: s.y + dy * u, z: s.z + dz * u }), c = closestOnSeg(q, p(a), p(z)), nx = q.x - c.x, ny = q.y - c.y, nz = q.z - c.z, d = Math.hypot(nx, ny, nz);
  if (d > P.ballRadius + 0.02 || d < 1e-6 || men.some(m => offSegDist(m.x, m.z, s.x, s.z, c.x, c.z) < PR)) return null;
  const w = k['v' + n], v = handWorld(w, { x: 0, y: 0, z: 0 }, B.yaw); return { c, d, n: { x: nx / d, y: ny / d, z: nz / d }, w: { x: B.vx + v.x, y: B.vy + v.y, z: B.vz + v.z } };
}
// What the dribbler's hand, flat on top of the ball, has against a push along n (dunkPalmK, for a palm that faces the floor), and what the defender's has behind it, both in N s.
function pokePush(B, o, v) {
  const A = { ...reachBody('you'), m: P.plWeight, str: P.rateStrength }, n = o.n, dot = p => p.x * n.x + p.y * n.y + p.z * n.z, va = dot(v), bA = A.vx * n.x + A.vz * n.z, bb = B.vx * n.x + B.vz * n.z;
  const palm = Math.max(0, Math.min(1, n.y + DUNK_GRIP * Math.sqrt(Math.max(0, 1 - n.y * n.y)))); return { a: palm * dunkBehind(A, -bA, bA - va, 1), d: dunkBehind(B, bb, dot(o.w) - bb, 1) };
}
const pokeMen = me => players.filter(q => q !== me && playerOn(q) && !(q === CTX.dfn && (!def.on || def.ghost))).map(q => { const t = fivePos(q), v = fiveVel(q); return { x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; });
function pokeRest(B) { const at = { x: B.x, y: B.feetY, z: B.z }, sh = reachShoulders(B), g = s => handLocal({ x: s.x, y: s.y - 0.97 * reachArm(B), z: s.z }, at, B.yaw); return { r: g(sh.R), l: g(sh.L) }; }   // hanging, as his arms are drawn
// One step of the hands of the defender p (null: the man bound to the ball).
function stepPokeHand(dt, t, shooting, man) {
  const p = man || CTX.dfn, D = man ? man.d.def : def, B = dunkMan(p), rest = pokeRest(B), zero = () => ({ s: 0, f: 0, y: 0 }); D.pokeT = 0;
  let k = D.pk; if (!k || simTime - k.t > 2.5 * dt) { const L = LOOSE.men[p.id]; k = D.pk = { ...rest, vr: zero(), vl: zero(), wr: 0, wl: 0, low: 0, lv: 0, go: null, out: 0 }; if (L && !LOOSE.on) { Object.assign(k, { r: L.r, l: L.l, wr: L.wr, wl: L.wl, low: L.low }); delete LOOSE.men[p.id]; } }   // his hands are still where the loose ball had them (M158)
  k.t = simTime; k.go = null;
  const q = ballBody.translation(), S0 = POKE.hist, lag = dunkLag(p), can = P.defPokeReach > 0 && ctl.state === 'dribble' && !shooting && !dunkGoing() && B.grounded && D.pokeCd <= 0 && simTime >= k.out;
  let S = null; if (can) for (let i = S0.length - 1; i >= 0 && !S; i--) if (S0[i].t <= simTime - lag + 1e-9) S = S0[i];
  const swipe = !man && simTime < (D.swipeUntil ?? -1);
  const seen = foulsOn() ? defSeen().bh : null, wait = seen != null && seen < P.reachInHand, open = S && !wait && !pokeGuard(t.x, t.z, q).shielded, men = open ? pokeMen(p) : null;   // fouls on: he holds off while he saw it in the dribbler's hand (defPokeCall)
  const m = open ? pokeMeet(B, k, pokeWay(S, 2 * reachArm(B) / pokeSpeed(B)), men, swipe) : null, need = m ? m.low : 0;
  if (need > k.low) { k.lv += P.gravity * dt; k.low = Math.min(need, k.low + k.lv * dt); if (k.low >= need) k.lv = 0; } else { k.lv = 0; k.low = Math.max(need, k.low - dt * 0.31 * B.h / REACH_LOWER); }
  if (m) k.go = m.side === 'R' ? 'r' : 'l';
  for (const n of ['r', 'l']) { const go = k.go === n; pokeGo(B, k, n, go ? m.to : rest[n], dt, go ? m.t : 9); const w = 'w' + n; k[w] = go ? Math.min(1, k[w] + dt / Math.max(1e-3, P.reachHandTime)) : Math.max(0, k[w] - dt / REACH_LOWER); }
  if (!m) return;
  const o = pokeOn(B, k, k.go, q, men), v = ballBody.linvel(); if (!o || (o.w.x - v.x) * o.n.x + (o.w.y - v.y) * o.n.y + (o.w.z - v.z) * o.n.z <= 0) return;   // not on it, or they are parting: no push
  const held = ctl.phase === 'hand', f = held ? pokePush(B, o, v) : null, hand = m.side === 'R' ? 'right' : 'left', who = man ? ' by ' + p.name + ' (not the man on the ball): his ' + hand + ' hand' : ': the ' + hand + ' hand of ' + p.name;
  const say = who + ' is on the dribble, ' + q.y.toFixed(2) + ' m up' + (f ? ', in the dribbler\'s hand: ' + f.d.toFixed(0) + ' N s behind it against his ' + f.a.toFixed(0) : '');
  if (f && f.d <= f.a) { k.out = simTime + P.armRaiseTime; k.vr = zero(); k.vl = zero(); log('DEFEND', 'Hand' + say + ': he holds on to it'); return; }
  const call = defPokeCall(man); if (call === 'wait') return; D.pokeCd = P.defPokeCooldown; if (call === 'reach') return;
  const s = P.defPokeForce * P.ballMass; log('DEFEND', 'Poke' + say + ' -> knocked loose at ' + P.defPokeForce.toFixed(1) + ' m/s');
  knockLoose({ x: o.n.x * s, y: o.n.y * s, z: o.n.z * s }, 'defender poke', { by: p }); rulesTouch(man ? 'help' : 'def', man); statsCredit(man || 'def', 'poke'); if (man) D.touchT = simTime;
}
// DRAWN: his hands where the game has them: { L, R, low } for the skeleton, or null.
function pokeDrawn(D, x, feetY, z, yaw) {
  const k = P.pokeHand > 0 && D.pk; if (!k || simTime - k.t > 0.1 || !(k.wr > 0 || k.wl > 0 || k.low > 0)) return null;
  const at = { x, y: feetY, z }, g = (l, w) => w > 0 ? { ...handWorld(l, at, yaw), w } : null; return { L: g(k.l, k.wl), R: g(k.r, k.wr), low: k.low };
}
// POKE: the dribble is the only ball a defender can poke (a held ball is protected at the chest). Once the
// (pokeHand 0, M155: the old way.) ball has stayed within defPokeReach of the defender's centre for defPokeTime, it is knocked loose. Every time.
// man: null for the man bound to the ball; M126: any other defender, at t, with his own clock.
// M136 (P.pokeFront): the clock does not run while the ball is behind him, by the game's own line (reachEnvelope, src/reach.js: more than reachBehind
// behind his middle). Only that: the envelope's arm length is an upright man's, and he bends down to a low dribble.
const pokeBehind = (man, t, b) => P.pokeFront > 0 && reachEnvelope(man ? { x: t.x, feetY: man.h.jy || 0, z: t.z, yaw: man.h.yaw, ...bodySize(man) } : reachBody('def'), b).behind;
function stepPoke(dt, t, shooting, man) {
  if (P.pokeHand > 0) return stepPokeHand(dt, t, shooting, man);   // M155: a hand, no clock
  const D = man ? man.d.def : def;
  if (P.defPokeReach > 0 && ctl.state === 'dribble' && !shooting && (man ? !(man.h.jy > 0) : D.grounded) && D.pokeCd <= 0) {
    const b = ballBody.translation(), dx = b.x - t.x, dz = b.z - t.z, d = Math.hypot(dx, dz);
    // the protect stance (L2) can shield the ball with the body (poke clock stops) or just make the poke slower
    const guard = pokeGuard(t.x, t.z, b), expose = moveExposeMult(), need = (!man && simTime < (D.swipeUntil ?? -1) ? P.botStealStrike : P.defPokeTime) * guard.timeMult * expose;   // a swipe a bot has gone for lands faster than the automatic poke
    if (!man && guard.shielded !== !!D.shieldLogged && d <= P.defPokeReach) { D.shieldLogged = guard.shielded; log('DEFEND', guard.shielded ? 'Poke shielded: your body is between the defender and the ball (' + guard.gap.toFixed(2) + ' m from the line), the poke clock stops' : 'Ball no longer shielded by the body'); }
    const behind = d <= P.defPokeReach && pokeBehind(man, t, b);
    if (d <= P.defPokeReach && b.y < 1.6 && !guard.shielded && !behind) {
      if (D.pokeT === 0) D.pokeMin = d;
      D.pokeT += dt; D.pokeMin = Math.min(D.pokeMin, d);
      const call = D.pokeT >= need ? defPokeCall(man) : 'none';   // with fouls on it reads the dribble first (src/fouls.js)
      if (call === 'reach') { D.pokeT = 0; D.pokeCd = P.defPokeCooldown; }
      else if (call === 'poke') {
        const s = P.defPokeForce * P.ballMass, l = d || 1;
        log('DEFEND', 'Poke' + (man ? ' by ' + man.name + ' (not the man on the ball)' : '') + ': the dribble stayed within ' + P.defPokeReach.toFixed(2) + ' m for ' + (D.pokeT * 1000).toFixed(0) + ' ms (closest ' + D.pokeMin.toFixed(2) + ' m' + (guard.timeMult !== 1 ? ', protect stance: ' + guard.timeMult + 'x poke time' : '') + (expose !== 1 ? ', mid ' + MOVES[ctl.move.type].label + ' with handling ' + P.rateHandle + ': ' + expose.toFixed(2) + 'x poke time' : '') + ') -> knocked loose at ' + P.defPokeForce.toFixed(1) + ' m/s');
        knockLoose({ x: dx / l * s, y: 0.3 * s, z: dz / l * s }, 'defender poke', { by: man || CTX.dfn }); rulesTouch(man ? 'help' : 'def', man); statsCredit(man || 'def', 'poke'); if (man) D.touchT = simTime;
        D.pokeT = 0; D.pokeCd = P.defPokeCooldown;
        if (!man) log('DEFEND', 'Ball loose: the defender stays on you at normal speed and never chases the ball');
      }
    } else {
      if (!man && D.pokeT >= need * 0.4) log('DEFEND', 'Poke ' + (guard.shielded ? 'stopped: the body shielded the ball' : behind ? 'stopped: the ball is behind him' : 'dodged: ball left the reach') + ' after ' + (D.pokeT * 1000).toFixed(0) + ' of ' + (need * 1000).toFixed(0) + ' ms, closest ' + D.pokeMin.toFixed(2) + ' m');
      D.pokeT = 0;
    }
  } else D.pokeT = 0;
}

// The left stick of a controller driving the defender, in world terms: { x, z } unit direction and m, the tilt (0..1).
// Relative to the camera like your own stick (wishDir in stance.js). A tilt under 0.2 is no move.
function defStickWorld(inp) {
  const m = Math.min(1, Math.hypot(inp.x || 0, inp.y || 0)); if (m < 0.2) return { x: 0, z: 0, m: 0 };
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const x = rx * inp.x + fx * inp.y, z = rz * inp.x + fz * inp.y, l = Math.hypot(x, z) || 1;
  return { x: x / l, z: z / l, m };
}
/* L2 DEFENSIVE STANCE FRAME: a controller driving the defender (you, when the other team has the ball) holding L2 moves
   around the ball handler instead of across the floor. The handler as seen (defReaction ago) is the centre:
   - stick sideways is a slide along the circle around them, at the distance you are at, and it keeps going round
     for as long as the stick is held (the stick's directions turn with you; letting the stick go, or L2, lines them
     up with the camera again);
   - stick toward them closes the distance, stick away gives space;
   - a stick within defStanceSnap degrees of sideways is a pure slide, and within it of in or out a pure step in or
     out, so a lateral slide does not drift off the distance you chose.
   The hips stay square to the handler (never open), so it is the slide and backpedal of src/anim.js at their speeds:
   defSpeed x the slide share (defSlideShare: defSide, a little more or less by perimeter defence) or x defBack, with
   defAccel (quickness) and plants as always. Nothing is faster than without L2: running (no L2, or R2 held) is the
   quicker way to cover ground, the stance is the controlled way to stay in front. It only re-reads the stick: with
   the stick still it adds nothing (the stay-in-front assist below is separate), and a quick first step, a crossover or
   a sprint still beats a slide. The stance holds only within defStanceRange of the handler and while you are in
   front of them: further out, or once they are by you (more than defStanceBeaten degrees round from their line to the basket), L2 runs in plain
   directions with hips that open, so you are never left sliding after a play that has gone. defStance 0..1 is how much the stick turns with you (0 = off: plain camera
   directions and hips that open, as before). Principle 9. */
const defStanceOn = () => !!(def.input && def.input.protect && !def.input.sprint) && P.defStance > 0 && ctl.state !== 'free';
// Share of top speed for a sideways slide: defSide; in the L2 stance, defStancePerim more (or less) of it per 49 points of
// perimeter defence over (or under) 50, and never more than a run.
const defSlideShare = () => def.stanceOn && defStanceOn() ? Math.max(0.2, Math.min(1, P.defSide * (1 + P.defStancePerim * (Math.max(0, Math.min(99, P.defPerim)) - 50) / 49))) : P.defSide;
// The stance frame at t around the handler as seen: ang = the direction handler -> defender (null when on top of them).
const defStanceAng = (t, seen) => Math.hypot(t.x - seen.x, t.z - seen.z) > 0.3 ? Math.atan2(t.x - seen.x, t.z - seen.z) : null;
// A unit direction in the frame at ang, with the snap zones applied (inv: the other way, for defStanceInput).
function defStanceSnapDir(x, z, ang, inv) {
  const rx = Math.sin(ang), rz = Math.cos(ang), tx = rz, tz = -rx, rad = x * rx + z * rz, lat = x * tx + z * tz;
  const s0 = Math.max(0, Math.min(40, P.defStanceSnap)) * Math.PI / 180, span = Math.PI / 2 - 2 * s0, phi = Math.atan2(Math.abs(rad), Math.abs(lat));
  const q = inv ? s0 + phi / (Math.PI / 2) * span : Math.max(0, Math.min(1, (phi - s0) / span)) * Math.PI / 2;
  const l = Math.cos(q) * (lat < 0 ? -1 : 1), r = Math.sin(q) * (rad < 0 ? -1 : 1);
  return { x: l * tx + r * rx, z: l * tz + r * rz };
}
const defRot = (x, z, a) => ({ x: x * Math.cos(a) + z * Math.sin(a), z: z * Math.cos(a) - x * Math.sin(a) });   // turn a floor direction by a (the yaw convention: atan2(x, z))
// The stick (world direction and tilt, defStickWorld) re-read in the stance frame.
function defStanceStick(sw, t, seen) {
  // THE STANCE HOLDS ONLY ON THE BALL AND IN FRONT OF IT: within defStanceRange of the handler, and not beaten (the
  // you are more than defStanceBeaten degrees round them from their line to the basket: level with them or behind). Further out, or once they are by you, L2 lets
  // you run in plain directions again, so the stance never leaves you sliding after a play that has gone.
  let on = defStanceOn(), why = '';
  if (on) {
    const H = goalFor(seen.x), R = Math.hypot(t.x - seen.x, t.z - seen.z), was = !!def.stanceOn;
    const off = R > 0.3 ? angDeg(Math.atan2(t.x - seen.x, t.z - seen.z) - Math.atan2(H.x - seen.x, H.z - seen.z)) : 0;   // how far round the handler you are from their line to the basket
    if (R > P.defStanceRange + (was ? 0.5 : 0)) { on = false; why = 'the ball handler is ' + R.toFixed(1) + ' m away (the stance is for within ' + P.defStanceRange.toFixed(1) + ' m)'; }
    else if (off > P.defStanceBeaten - (was ? 0 : 15)) { on = false; why = 'the ball handler is by you (you are ' + off.toFixed(0) + '° round from their line to the basket, the stance holds to ' + P.defStanceBeaten.toFixed(0) + '°)'; }
  }
  if (on !== !!def.stanceOn) { def.stanceOn = on; def.stanceRot = 0; def.stanceAng = null; def.stancePos = null; log('DEFEND', on ? 'L2 defensive stance on: the stick slides around the ball handler (sideways), closes in (toward them) or gives space (away); slide at ' + (P.defSpeed * defSlideShare()).toFixed(2) + ' m/s (perimeter defence ' + P.defPerim + ')' : 'L2 defensive stance off: the stick runs in plain directions' + (why ? ', ' + why : '')); }
  if (!on) return sw;
  const ang = defStanceAng(t, seen), last = def.stancePos;
  def.stancePos = { x: t.x, z: t.z };
  if (sw.m <= 0 || ang === null || seen.who !== def.stanceWho) { def.stanceRot = 0; def.stanceAng = ang; def.stanceWho = seen.who; if (sw.m <= 0 || ang === null) return sw; }   // stick let go (or a new handler): its directions line up with the camera again
  // the stick's directions turn with YOUR OWN way round the handler only (how far your last step took you round them).
  // The handler's own movement never turns them: when they cut or go by, your stick still means what it shows on screen.
  if (last) { const R = Math.hypot(t.x - seen.x, t.z - seen.z), tx = Math.cos(ang), tz = -Math.sin(ang); def.stanceRot += ((t.x - last.x) * tx + (t.z - last.z) * tz) / R * Math.min(1, P.defStance); }
  def.stanceAng = ang;
  const r = defRot(sw.x, sw.z, def.stanceRot), o = defStanceSnapDir(r.x, r.z, ang);
  return { x: o.x, z: o.z, m: sw.m };
}
// The other way round, for a bot or a script that holds L2: the stick direction (world, unit) that moves the defender
// along (wx, wz) in the stance frame right now.
function defStanceInput(wx, wz) {
  if (!def.stanceOn || def.stanceAng == null) return { x: wx, z: wz };
  const l = Math.hypot(wx, wz) || 1, o = defStanceSnapDir(wx / l, wz / l, def.stanceAng, true);
  return defRot(o.x, o.z, -def.stanceRot);
}
// L2 STAY-IN-FRONT ASSIST: a controller driving the defender (you, when the other team has the ball) holding L2 gets its
// stick bent a little toward the guard spot (between the handler as seen defReaction ago and the basket). It only
// steers: top speed, slide and backpedal shares and plants are unchanged, so a quick move or a crossover still beats
// it. With the stick still it drifts to the guard spot at the assist's share of top speed. In the L2 stance frame
// (above) with the stick pushed, only the pull's sideways part (round the handler) is added. Strength:
// defAssist x (0.4 + 0.6 x defPerim / 99), full once the guard spot is defAssistFull away; 0 = off. Principle 9.
function defStayAssist(sw, t, seen) {
  const on = !!(def.input && def.input.protect) && P.defAssist > 0 && ctl.state !== 'free';
  if (on !== !!def.assistOn) { def.assistOn = on; if (on || def.input) log('DEFEND', on ? 'L2 stay-in-front assist on: ' + Math.round(defAssistK() * 100) + '% pull toward the guard spot (perimeter defence ' + P.defPerim + ')' : 'L2 stay-in-front assist off'); }
  if (!on) return sw;
  const g = defGuardPoint(seen, defSeenClosing(seen)), ax = g.x - t.x, az = g.z - t.z, da = Math.hypot(ax, az);
  if (da < 0.02) return sw;
  const pull = defAssistK() * Math.min(1, da / Math.max(0.05, P.defAssistFull));
  let px = ax / da * pull, pz = az / da * pull;
  // in the stance frame with the stick pushed, your stick sets the distance: the pull only bends you round the handler (its sideways part)
  if (sw.m > 0 && def.stanceOn && def.stanceAng != null) { const tx = Math.cos(def.stanceAng), tz = -Math.sin(def.stanceAng), k = px * tx + pz * tz; px = k * tx; pz = k * tz; }
  const wx = sw.x * sw.m + px, wz = sw.z * sw.m + pz, wl = Math.hypot(wx, wz);
  return wl < 1e-6 ? { x: 0, z: 0, m: 0 } : { x: wx / wl, z: wz / wl, m: Math.min(1, Math.max(sw.m, wl)) };   // it steers: a pull against your stick never slows you
}
/* M193 (P.defHelp): L2 HELPS A PERSON STOP IN FRONT OF HIS MAN. CJ, 23 Dec: "i believe L2 should give a slight lock on/deceleration assist. this let's people run to a spot without overshooting". Two helps, tried apart and together:
   LOCK ON (defHelp 1 and 3; defLock 0..1, how much of it): with L2 held and the stick at his man, he goes at him no faster than his body can still brake from to stand defGuard in front of him, so he brakes in time by himself, the stick still
   pushed. From as far out as that takes (at 7 m/s, 5.4 m); the round-the-man frame above keeps its own 4 m.
   A HARDER STOP (2 and 3; defLockBrake): with L2 held, whatever he slows for, he brakes that hard (m/s² for a 75 body, scaled by quickness as realDecel is).
   It only takes away speed along his own stick, and only when that way runs into his man (defLockAim: past him by more is a run beside him, his own). It never sends him back: nearer than defGuard with the stick at him he stands; with the stick
   let go defSettleStep (M195) stops him, or with defSettle 0 defStayAssist settles him as before. ONE PUSH, ONE RUN: the push he ran in with does not take him closer; he lets the stick go (or pulls it away) and pushes again from his place, and closes in (def.lockPush.near).
   His man is where he saw him defReaction ago, gone on the way he was going (as a body reads a mover); a turn he has not seen yet still beats him. It lets go as the stance does: L2 let go, R2, a loose ball, a pass or a shot gone, his man by him
   (defStanceBeaten). Bots do not have it (M192). Told in the log and in L2STOP. Principle 9. */
const L2STOP = { now: null, last: {} };   // the run-out going on, and the last one at each setting: { set, at, v, near, stood, s, t0 }. Told, never read by the game
const LOCK_PLACE = 0.3;                   // m: this near his place (defGuard) he stands at it: a new push from there is to close in
const defHelps = (t, seen) => {
  const c = CTX.dfn && CTX.dfn.ctrl, i = def.input; if (!(P.defHelp > 0) || !i || !i.protect || i.sprint || ctl.state === 'free' || (c !== 'pad' && c !== 'remote')) return false;
  const H = goalFor(seen.x), R = Math.hypot(t.x - seen.x, t.z - seen.z);
  return R < 0.3 || angDeg(Math.atan2(t.x - seen.x, t.z - seen.z) - Math.atan2(H.x - seen.x, H.z - seen.z)) <= P.defStanceBeaten;
};
const defLocks = () => P.defHelp === 1 || P.defHelp === 3;
const defBrake = helps => helps && P.defHelp >= 2 ? Math.max(P.realDecel, P.defLockBrake) : P.realDecel;   // m/s², a 75 body
// His man's way as he saw it: where he is by now if he went on, and how fast (from two sights 0.1 s apart).
function defSeenOn(seen) {
  const hs = def.hist; let o = null; for (let i = hs.length - 1; i >= 0; i--) if (hs[i].t <= seen.t - 0.1) { o = hs[i]; break; }
  if (!o || o.who !== seen.who || seen.t - o.t > 0.2) return { x: seen.x, z: seen.z, vx: 0, vz: 0 };
  const T = seen.t - o.t, vx = (seen.x - o.x) / T, vz = (seen.z - o.z) / T, a = simTime - seen.t; return { x: seen.x + vx * a, z: seen.z + vz * a, vx, vz };
}
/* M195 (P.defSettle): THE STICK LET GO, HE BRAKES ONCE AND THEN HE STANDS. CJ, 23 Dec: "none of the settings feel intentional with how floaty our player feels". defStayAssist pulled him to his place by a share of the way still to go, so the last
   half metre took 1.4 s and he never arrived. With L2 held and the stick let go he is now in one of three states (def.settle.ph), and none of them has a speed that fades out:
   brake: one even brake along the way he runs, as hard as it takes to end at his place (v²/2s), never softer than his own stop (realDecel: L2 is never the longer stop) and never harder than defBrake.
   stand: still. He leaves it when his man moves, or when his place is more than defSettleStep away (he ran into his man, or stands beside him): nearer than that he stays where he stopped. Out of a run-out that stopped short of his man he
     stays too, however far (S.short): taking the rest at a slide's speed was tried, and one press of L2 was then a stop, a dash and a stop. The next push closes in.
   go: to his place at one speed, and a stop at the end of it: the pull's own speed, as strong as before (defAssistK of his top speed), from the first step; close to a man who goes slower than that, at his man's speed.
   With defAssist 0 nothing pulls: he brakes and stands. The stick pushed, R2, a loose ball or his man by him ends it (defHelps). defHelp 0: L2 as it was. */
const SETTLE_STILL = 0.3;                 // m/s: a man slower than this stands (he holds the ball or dribbles on the spot)
function defSettleStep(t, seen, raw, helps, cap, dt) {
  if (!(P.defSettle > 0) || !helps || raw.m > 0) { def.settle = null; return; }
  const q = realQ(realRateDef()), D = moveReal() ? defBrake(helps) * (1 + q) : P.defAccel, soft = moveReal() ? P.realDecel * (1 + q) : D;
  const g = defGuardPoint(seen, defSeenClosing(seen)), px = g.x - t.x, pz = g.z - t.z, da = Math.hypot(px, pz), sp = Math.hypot(def.vx, def.vz);
  const m = defSeenOn(seen), goes = Math.hypot(m.vx, m.vz) > SETTLE_STILL, pull = cap * defAssistK();
  let S = def.settle; if (!S || simTime - S.at > 0.1) S = def.settle = { ph: 'brake', ran: sp > 2, short: false, ux: 0, uz: 0, at: 0 };
  S.at = simTime;
  if (S.ph === 'brake') {
    if (sp >= 0.05) { S.ux = def.vx / sp; S.uz = def.vz / sp; }
    const s = px * S.ux + pz * S.uz;                       // m to his place along the way he runs
    if (goes && sp <= pull) S.ph = 'go';
    else if (sp < 0.05) { S.ph = 'stand'; S.short = S.ran && s > 0.7 * da; }   // 0.7: his place is ahead of him, not beside him
    else { const v = Math.max(0, sp - Math.max(soft, Math.min(D, s > 0 ? sp * sp / (2 * s) : D)) * dt); def.wantX = S.ux * v; def.wantZ = S.uz * v; return; }
  }
  if (S.ph === 'stand' && pull > 0 && (goes ? da > 0.1 : da > P.defSettleStep && !S.short)) S.ph = 'go';
  if (S.ph === 'go' && (!(pull > 0) || !goes && da <= sp * sp / (2 * D) + sp * dt)) S.ph = 'stand';
  if (S.ph === 'stand') { def.wantX = def.wantZ = 0; return; }
  S.short = false;
  // toward his place always (his man's own way only says how fast it goes on from there): one speed until he has to brake for it
  const v = Math.min(pull, Math.sqrt(2 * D * da) + (goes ? Math.max(0, (m.vx * px + m.vz * pz) / (da || 1)) : 0));
  def.wantX = px / (da || 1) * v; def.wantZ = pz / (da || 1) * v;
}
// In the L2 stance on his man, whoever holds L2 (a bot too): from L2 pressed until it is let go, he runs (R2), the ball is loose or his man is by him.
function defL2Low(t, seen) {
  const i = def.input; if (!(P.defSettle > 0 && P.defHelp > 0) || !i || !i.protect || i.sprint || ctl.state === 'free') return false;
  const H = goalFor(seen.x); return Math.hypot(t.x - seen.x, t.z - seen.z) < 0.3 || angDeg(Math.atan2(t.x - seen.x, t.z - seen.z) - Math.atan2(H.x - seen.x, H.z - seen.z)) <= P.defStanceBeaten;
}
function defLockStep(t, seen, raw, own, helps) {
  const man = defSeenOn(seen), g = P.defGuard, R = Math.hypot(man.x - t.x, man.z - t.z), sp = Math.hypot(def.vx, def.vz), v0 = def.vx * (man.x - t.x) / (R || 1) + def.vz * (man.z - t.z) / (R || 1);
  // the push he is on: from where, and whether it is to close in
  const toMan = raw.m > 0 && raw.x * (seen.x - t.x) + raw.z * (seen.z - t.z) > 0; let U = def.lockPush;
  if (U && simTime - U.at > 0.1) U = null;                    // he has not been on the ball in between
  if (!toMan) U = null; else if (!U) U = { near: R <= g + LOCK_PLACE && sp < 0.5 }; else if (U.near && R > g + 2 * LOCK_PLACE + 0.2) U.near = false;
  if (U) U.at = simTime; def.lockPush = U;
  let on = false; const wl = Math.hypot(def.wantX, def.wantZ);
  if (helps && defLocks() && P.defLock > 0 && wl > 0.01 && !(U && U.near)) {
    const d = raw.m > 0 ? own : { x: def.wantX / wl, z: def.wantZ / wl }, aim = raw.m > 0 ? raw : d;   // along his own stick; let go: along what takes him to his place
    const miss = (u, p) => { const x = p.x - t.x, z = p.z - t.z, a = x * u.x + z * u.z; return a > 0 ? Math.sqrt(Math.max(0, x * x + z * z - a * a)) : Infinity; };
    if (Math.min(miss(aim, seen), miss(aim, man)) < P.defLockAim * Math.min(1, R / g)) {   // nearer than his place the cone stays as wide as it is there: a stick past his shoulder goes round him
      const b = Math.min(miss(d, seen), miss(d, man)), al = Math.max(0, (man.x - t.x) * d.x + (man.z - t.z) * d.z), go = def.wantX * d.x + def.wantZ * d.z;
      const u = -(man.vx * d.x + man.vz * d.z), side = (man.vx - def.vx) * d.z - (man.vz - def.vz) * d.x;                      // m/s his man comes at him, and goes across his way
      const D = (moveReal() ? defBrake(helps) * (1 + realQ(realRateDef())) : P.defAccel) + side * side / Math.max(g, R);        // a man going across opens the gap by himself (v²/R), so there is that much less to brake
      const s = al - Math.sqrt(Math.max(0, g * g - b * b)) - Math.max(0, def.vx * d.x + def.vz * d.z) / P.hz;                  // m still to go to his place, a step from now
      const most = u > 0 ? (s > 0 ? Math.sqrt(u * u + 2 * D * s) - u : 0) : Math.sqrt(Math.max(0, u * u + 2 * D * s));         // a man who comes is met standing; one who goes can stop as hard himself
      if (go > most) { const k = Math.min(1, P.defLock) * (go - most); def.wantX -= d.x * k; def.wantZ -= d.z * k; on = true; }
    }
  }
  if (on && !def.lockOn && v0 > 1) log('DEFEND', 'L2 lock on: braking for his man from ' + v0.toFixed(1) + ' m/s, ' + R.toFixed(2) + ' m from him');
  def.lockOn = on;
  l2Tell(R, sp, v0, !!def.input.protect && !def.input.sprint && ctl.state !== 'free');
}
// The run-out in numbers: from L2 pressed on the run to where he stands (or 2 s). Reads only.
function l2Tell(R, sp, v0, l2) {
  let N = L2STOP.now;
  if (N && (!l2 || N.set !== P.defHelp || simTime - N.t0 > 2.5 || simTime < N.t0)) N = L2STOP.now = null;
  if (l2 && !L2STOP.l2 && v0 > 2) N = L2STOP.now = { set: P.defHelp, at: R, v: v0, near: R, stood: 0, s: 0, t0: simTime };
  L2STOP.l2 = l2; if (!N) return;
  N.near = Math.min(N.near, R);
  if (sp < 0.15 || simTime - N.t0 > 2) {
    N.stood = R; N.s = simTime - N.t0; L2STOP.last[N.set] = N; L2STOP.now = null;
    if (N.set > 0) log('DEFEND', 'L2 run-out: pressed at ' + N.v.toFixed(1) + ' m/s, ' + N.at.toFixed(1) + ' m from him; ' + (sp < 0.15 ? 'stood after ' + N.s.toFixed(2) + ' s, ' + R.toFixed(2) + ' m from him' : 'still moving after 2 s') + ', nearest ' + N.near.toFixed(2) + ' m');
  }
}
const defAssistK = () => P.defAssist * (0.4 + 0.6 * Math.max(0, Math.min(99, P.defPerim)) / 99);
// DEFENDER BUILD: standing reach comes from height and wingspan (reach = 0.5 x height + 0.79 x wingspan, a rough
// fit to typical draft-combine measurements). Block rating 0..99 widens the hand that can touch the ball and scales
// the contest. These are the numbers the contest and block models below use.
const defReach = () => 0.5 * P.defHeight + 0.79 * P.defWingspan;
const defHandR = () => DEF_ARM_R + 0.06 * Math.max(0, Math.min(99, P.defBlock)) / 99;

/* CONTEST MODEL: one number 0..1 per shot, read at release. 0 = nothing bothers the shot, 1 = the best possible
   contest (long, jumping on time, hand in the face, top block rating). Pure: the game calls it with live values and
   tools/defense-sweep.js calls it with made-up ones, so the sweep tables are the game's own numbers.
   contest = near x in front x hand height x effort x rating, each part a straight line between two sliders:
   - near: distance from the defender's raised hand to the release point (body distance minus how far the hand
     reaches out): full within defContestClose, none past defContestRange.
   - in front: how far the defender is off the line from shooter to basket: full within half of defContestAngle,
     none past it (a beaten defender behind you does nothing).
   - hand height: the hand at or above the ball at release counts fully; it fades to defContestLowHand once the
     ball is defContestHandFade metres above the hand. A short or grounded defender under a high release counts less.
   - effort: jumping (or in the air) 1, hand up but staying down defContestStand, not reacted yet defContestLate.
   - rating: 0.4 + 0.6 x the better of the block and perimeter defence ratings / 99.
   - closeout (presence): a defender coming at the shooter at release bothers the shot more, up to presenceCloseout more
     at presenceCloseFull m/s, times 0.4 + 0.6 x perimeter defence / 99. It is the defender's real speed, so the same
     closeout is a step the ball handler can drive past.
   in: { d, ang, handY, relY, effort: 'jump' | 'stand' | 'late', closing (m/s toward the shooter, optional), lean (m, optional) }
   out: { c, parts }   */
function defContestModel(i) {
  const lin = (x, full, none) => Math.max(0, Math.min(1, (none - x) / ((none - full) || 1e-6)));
  const lean = i.lean === undefined ? defLean() : i.lean, dh = Math.max(0, i.d - lean);
  const near = lin(dh, P.defContestClose, P.defContestRange);
  const front = lin(i.ang, P.defContestAngle / 2, P.defContestAngle);
  const gap = i.relY - i.handY;
  const high = gap <= 0 ? 1 : 1 - (1 - P.defContestLowHand) * Math.min(1, gap / Math.max(0.01, P.defContestHandFade));
  const effort = i.effort === 'jump' ? 1 : i.effort === 'stand' ? P.defContestStand : P.defContestLate;
  const rating = 0.4 + 0.6 * Math.max(0, Math.min(99, Math.max(P.defBlock, P.defPerim))) / 99;
  const close = Math.max(0, Math.min(1, (i.closing || 0) / Math.max(0.1, P.presenceCloseFull)));
  const closeout = 1 + P.presenceCloseout * close * (0.4 + 0.6 * Math.max(0, Math.min(99, P.defPerim)) / 99);
  const c = Math.max(0, Math.min(1, near * front * high * effort * rating * closeout));
  return { c, near, front, high, effort, rating, closeout, closing: i.closing || 0, lean, dh, gap };
}
let shotContest = 0;   // contest of the last released shot, 0..1: what the shot model reads

// CONTEST at a release point: the live defender's numbers through the contest model. null when there is no defender.
// line: where the shooter's line to the basket starts (default: the release point; a dunk released over the rim passes its take-off spot)
// M126 (handsAll): with other defenders on the floor, each is read the same way with his own build, and the strongest is the shot's: by = who (null: the
// bound man), dfn = the bound man's own number, men = how many had 0.1 or more.
function defContestAt(from, line) {
  if (!def.on || rulesFtLock()) return null;   // free throws are uncontested
  const t = defBody.translation(), r = defContestOf(def, t.x, t.y - FEET, t.z, from, line), O = handsOthers(); if (!O.length) return r;
  let best = r, by = null, men = r.m.c >= 0.1 ? 1 : 0;
  for (const p of O) { const V = handsView(p), q = botAsDef(p, () => defContestOf(V, V.x, V.feetY, V.z, from, line)); if (q.m.c >= 0.1) men++; if (q.m.c > best.m.c) { best = q; by = p; } }
  return { ...best, by, dfn: r, men };
}
// One man's contest (D: def, or handsView's shape; x, feetY, z: where he is). His build is in P (botAsDef).
function defContestOf(D, x, feetY, z, from, line) {
  const dx = from.x - x, dz = from.z - z, d = Math.hypot(dx, dz) || 1e-6, L = line || from;
  const H = goalFor(from.x), hx = H.x - L.x, hz = H.z - L.z, hl = Math.hypot(hx, hz) || 1;
  const lx = x - L.x, lz = z - L.z, ld = Math.hypot(lx, lz) || 1e-6;
  const ang = Math.acos(Math.max(-1, Math.min(1, (lx * hx + lz * hz) / (ld * hl)))) * 180 / Math.PI;   // 0 = right between you and the basket
  const reacted = D.shotStart >= 0 && simTime - D.shotStart >= P.defReaction;
  const effort = !reacted ? 'late' : (!D.grounded || D.jumpAt >= 0) ? 'jump' : 'stand';
  const handY = feetY + defReach(), closing = (D.vx * dx + D.vz * dz) / d;   // m/s the defender is coming at the release
  return { m: defContestModel({ d, ang, handY, relY: from.y, effort, closing }), ang, effort };
}
// Contest right now from the shooting hand: shrinks the shooter's green while the meter fills.
function defContestLive() { const r = defContestAt(plAnchor('shoot', playerBody.translation(), pl.yaw)); return r ? r.m.c : 0; }
// CONTEST at release, before the aim is drawn. Logs every part. With shot stats on, the shot model reads shotContest;
// with it off, contest x defContest comes off the shot quality (the aim spread), as before.
function defContest(from, line) {
  shotContest = 0; def.contestDh = null; HANDS.c = 0; HANDS.cBy = null;
  const r = defContestAt(from, line); if (!r) return;
  const { m, ang, effort } = r;
  shotContest = m.c;
  HANDS.c = m.c; HANDS.cBy = (r.by || CTX.dfn || {}).id || null; HANDS.cDfn = r.dfn ? r.dfn.m.c : m.c; HANDS.cMen = r.men ?? (m.c >= 0.1 ? 1 : 0);   // for the record (src/stats.js)
  def.contestDh = (r.dfn || r).m.dh;   // the bound man's hand: the hand's distance from the release, for a hand foul (src/fouls.js foulOnTheArm)
  let tail = '';
  if (!P.shotStats) {
    const base = nextShot ? nextShot.q : P.shotQuality, cut = P.defContest * m.c, q = Math.max(0, base - cut);
    if (cut > 0) nextShot = Object.assign({}, nextShot || {}, { q, bias: nextShot ? nextShot.bias : 0 });
    tail = ' | quality ' + base.toFixed(2) + ' - ' + cut.toFixed(2) + ' = ' + q.toFixed(2);
  }
  const pc = x => Math.round(x * 100) + '%';
  const say = () => log('DEFEND', 'Contest ' + m.c.toFixed(2) + ': hand ' + m.dh.toFixed(2) + ' m from the release ' + pc(m.near) + ', ' + ang.toFixed(0) + '° off the line ' + pc(m.front) + ', ball ' + (m.gap > 0 ? m.gap.toFixed(2) + ' m above' : (-m.gap).toFixed(2) + ' m below') + ' the hand ' + pc(m.high) + ', ' + (effort === 'jump' ? 'jumping' : effort === 'stand' ? 'staying down' : 'not reacted yet') + ' ' + pc(m.effort) + ', rating ' + Math.max(P.defBlock, P.defPerim) + ' ' + pc(m.rating) + (m.closeout > 1 ? ', closing out at ' + m.closing.toFixed(1) + ' m/s +' + pc(m.closeout - 1) : '') + (Math.abs(m.lean - P.defArmLean) > 0.005 ? ', length: hand ' + m.lean.toFixed(2) + ' m out' : '') + tail + (r.men === undefined ? '' : ', by ' + (r.by ? r.by.name + ' (the man on the ball: ' + r.dfn.m.c.toFixed(2) + ')' : CTX.dfn.name) + (r.men > 1 ? ', ' + r.men + ' men near' : '')));
  if (r.by) botAsDef(r.by, say); else say();
}

/* BLOCK MODEL: fly the ball and the defender forward step by step at the game's rate and find where the ball's
   path comes closest to the raised arm. Pure, like the contest model: the game and the sweep share it.
   in: { from, v, shooter: {x, z}, def: { x, z, feetY, vx, vy, vz, grounded, jumpIn (s from release, < 0 none), yaw } }
   out: { step (first step touching the hand, -1 none), clear (m, <= 0 touches), t, y, peak }   */
function defBlockModel(i) {
  const dt = 1 / P.hz, g = P.gravity, r = P.ballRadius, pp = i.shooter, D = i.def, reach = defReach(), hr = defHandR();
  let bx = i.from.x, by = i.from.y, bz = i.from.z, vx = i.v.x, vy = i.v.y, vz = i.v.z;
  let x = D.x, fy = D.feetY, z = D.z, dvx = D.vx, dvy = D.vy, dvz = D.vz, grounded = D.grounded, jumpIn = D.jumpIn, riseG = D.riseG || 0;
  const out = { step: -1, clear: 1e9, t: 0, y: 0, peak: fy + reach };
  const afx = Math.sin(D.yaw), afz = Math.cos(D.yaw), ash = 0.82 * P.defHeight, alean = defLean(), areach = defReach();   // defArmAt's arm
  for (let k = 1; k <= Math.ceil(P.defBlockWindow * P.hz); k++) {
    const tt = k * dt;
    if (jumpIn >= 0 && tt >= jumpIn && grounded) { const ddx = pp.x - x, ddz = pp.z - z, dd = Math.hypot(ddx, ddz) || 1; dvy = defTakeoff(); riseG = 0; dvx = ddx / dd * P.defLunge; dvz = ddz / dd * P.defLunge; grounded = false; jumpIn = -1; }
    if (!grounded) {
      dvy -= (dvy > 0 && riseG ? riseG : g * (dvy < 0 ? P.fallMultiplier : 1)) * dt;
      if (Math.hypot(x + dvx * dt - pp.x, z + dvz * dt - pp.z) < DEF_GAP) dvx = dvz = 0;
      x += dvx * dt; z += dvz * dt; fy += dvy * dt;
      if (fy <= 0) { fy = 0; grounded = true; dvy = 0; }
    }
    out.peak = Math.max(out.peak, fy + reach);
    const sp = Math.hypot(vx, vy, vz), kd = -P.airDrag * sp / P.ballMass;
    vx += kd * vx * dt; vy += (kd * vy - g) * dt; vz += kd * vz * dt;
    bx += vx * dt; by += vy * dt; bz += vz * dt;
    // defArmAt and closestOnSeg written out in plain numbers, the arm's constants read once (M34: speed only, the same arithmetic)
    const ax = x + afx * 0.12, ay = fy + ash, az = z + afz * 0.12, abx = (x + afx * alean) - ax, aby = (fy + areach) - ay, abz = (z + afz * alean) - az;
    const l2 = abx * abx + aby * aby + abz * abz || 1, st = Math.max(0, Math.min(1, ((bx - ax) * abx + (by - ay) * aby + (bz - az) * abz) / l2));
    const clear = Math.hypot(bx - (ax + abx * st), by - (ay + aby * st), bz - (az + abz * st)) - r - hr;
    if (clear < out.clear) { out.clear = clear; out.t = tt; out.y = by; }
    if (clear <= 0) { out.step = k; break; }
  }
  return out;
}

// BLOCK CHECK at release. The decision is final: outcome first, physics after. A predicted block lands on exactly
// that step (defBallContact), as a real bounce off the moving palm; a predicted miss never touches the hand,
// however close it comes. So the log line written here always matches what happens.
function defShotReleased(from, v) {
  if (!def.on || rulesFtLock()) return;
  def.releaseT = simTime; def.blockDone = false; def.sinceRel = 0; def.blockStep = -1;
  const pp = playerBody.translation(), t0 = defBody.translation();
  const b = defBlockModel({ from, v, shooter: { x: pp.x, z: pp.z }, def: { x: t0.x, z: t0.z, feetY: t0.y - FEET, vx: def.vx, vy: def.vy, vz: def.vz, grounded: def.grounded, jumpIn: def.jumpAt >= 0 ? def.jumpAt - simTime : -1, riseG: def.riseG, yaw: def.yaw } });
  if (omOn() && omChase(false)) b.step = -1;   // M207: his reaching hand decides (omReach)
  def.blockStep = b.step;
  const d = Math.hypot(from.x - t0.x, from.z - t0.z);
  log('DEFEND', 'Block check: ball leaves ' + from.y.toFixed(2) + ' m high, ' + d.toFixed(2) + ' m from the defender, who is ' + (def.grounded ? (def.jumpAt >= 0 ? 'jumping in ' + ((def.jumpAt - simTime) * 1000).toFixed(0) + ' ms' : 'staying down') : 'in the air') + '; fingertips peak ' + b.peak.toFixed(2) + ' m. ' +
    (b.step > 0 ? 'Path meets the hand ' + (b.t * 1000).toFixed(0) + ' ms after release at ' + b.y.toFixed(2) + ' m: BLOCK expected' : 'Closest pass ' + b.clear.toFixed(2) + ' m clear of the hand, ' + (b.t * 1000).toFixed(0) + ' ms after release at ' + b.y.toFixed(2) + ' m: no block'));
  const O = handsOthers();
  if (O.length) {   // M126: everybody's hand, each with his own build and his jump as it is; the first hand on the ball's path has it (the bound man's if level)
    HANDS.rel = simTime; HANDS.n = 0; HANDS.by = b.step > 0 ? CTX.dfn.id : null; HANDS.step = b.step; def.blockStep = -1;
    for (const p of O) {
      const V = handsView(p), q = botAsDef(p, () => defBlockModel({ from, v, shooter: { x: pp.x, z: pp.z }, def: { ...V, jumpIn: -1 } }));
      if (q.step > 0 && (HANDS.step <= 0 || q.step < HANDS.step)) { HANDS.by = p.id; HANDS.step = q.step; log('DEFEND', 'Block check, ' + p.name + ' (not the man on the ball), ' + Math.hypot(from.x - V.x, from.z - V.z).toFixed(2) + ' m from the release, ' + (V.grounded ? 'standing' : 'in the air') + ': the path meets his hand ' + (q.t * 1000).toFixed(0) + ' ms after release at ' + q.y.toFixed(2) + ' m: BLOCK expected'); }
    }
  }
  if (b.step <= 0) foulOnTheArm(from);
}

// Ball against the defender, every step while the ball is loose: the raised arm (blocks) and the body (anything else).
function defBallContact() {
  if (!def.on || ctl.state !== 'free' || mouse.drag || def.ghost) return;   // admin throws (recall, mouse, test shots) pass through
  const t = defBody.translation(), b = ballBody.translation(), r = P.ballRadius, feetY = t.y - FEET;
  def.sinceRel = (def.sinceRel || 0) + 1;
  if (def.blockStep > 0 && def.sinceRel === def.blockStep && !def.blockDone) {   // the block decided at release
    const arm = defArmAt(t.x, feetY, t.z, def.yaw), c = closestOnSeg(b, arm.a, arm.b);
    defDeflect(b, c, P.defBlockBounce, P.defSwat, true, 0, arm);
    return;
  }
  if (HANDS.step > 0 && P.handsAll > 0 && ctl.lastRelease && ctl.lastRelease.t === HANDS.rel && ++HANDS.n === HANDS.step) {   // M126: the same, decided for any of them at the release: his hand where he is now, whatever he plays by now
    const p = players.find(q => q.id === HANDS.by), bound = p === CTX.dfn; HANDS.step = -1;
    if (bound || p.role === 'help' || p.role === 'spot') {
      const V = bound ? null : handsView(p);
      const A = botAsDef(p, () => { const arm = V ? defArmAt(V.x, V.feetY, V.z, V.yaw) : defArmAt(t.x, feetY, t.z, def.yaw); return { arm, c: closestOnSeg(b, arm.a, arm.b), hr: defHandR() }; });
      defDeflect(b, A.c, P.defBlockBounce, P.defSwat, true, 0, A.arm, V, A.hr);
      return;
    }
  }
  // body: a capsule from the feet to defHeight
  const y0 = feetY + PR, y1 = Math.max(y0, feetY + P.defHeight - PR), c = { x: t.x, y: Math.min(Math.max(b.y, y0), y1), z: t.z };
  if (Math.hypot(b.x - c.x, b.y - c.y, b.z - c.z) < r + PR && !reachCanSecure('def')) defDeflect(b, c, P.bumpBounce, 0, false, r + PR);
}
// Bounce the ball off the defender: reflect its speed relative to the moving defender along a normal (e = bounciness),
// plus swat m/s along that normal. The body's normal is the real contact normal from point c (minD pushes an
// overlapping ball back out). A block's normal is the blocking palm: facing the shooter, tilted down defSwatAngle.
// M126: D, hr: another defender's hand (handsView, his hand's size); without them the bound man's.
function defDeflect(b, c, e, swat, block, minD, arm, D = null, hr = defHandR()) {
  const man = D && D.man; D = D || def;
  let nx = b.x - c.x, ny = b.y - c.y, nz = b.z - c.z; const d = Math.hypot(nx, ny, nz) || 1e-6; nx /= d; ny /= d; nz /= d;
  if (block) {
    /* A BLOCK COMES OFF THE ACTUAL CONTACT, not a fixed palm. Three things set the normal the ball bounces off:
       - the palm, facing the shooter and tilted down defSwatAngle, turned by the wrist (defSwatWrist degrees, one spread, a
         random turn and tilt: nobody holds the hand at exactly the same angle twice);
       - the impact parameter f (0 head-on, 1 a graze): how far the ball's path, relative to the moving hand, misses the hand's
         centre line across the ball plus hand width. A glancing tip pushes the ball sideways along the true surface normal
         (ball centre minus the nearest point of the arm), a flat hit goes straight off the palm;
       - the hand's own velocity, already in the closing speed below, so a hand swinging down spikes it and one still rising
         from a jump lifts it. The swat (m/s the palm adds) fades with f: a graze adds little. */
    const a = P.defSwatAngle * Math.PI / 180, w = P.defSwatWrist * Math.PI / 180, g = () => { let s = 0; for (let i = 0; i < 4; i++) s += Math.random(); return (s - 2) * 1.732; };   // ~ unit normal, sd 1
    const yaw = D.yaw + g() * w, pit = a + g() * w * 0.7;
    let px = Math.sin(yaw) * Math.cos(pit), py = -Math.sin(pit), pz = Math.cos(yaw) * Math.cos(pit);
    const v0 = ballBody.linvel(), rx = v0.x - D.vx, ry = v0.y - D.vy, rz = v0.z - D.vz, rl = Math.hypot(rx, ry, rz) || 1;
    const ox = b.x - c.x, oy = b.y - c.y, oz = b.z - c.z, along = (ox * rx + oy * ry + oz * rz) / rl;
    const miss = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz - along * along)), f = Math.min(1, miss / (P.ballRadius + hr));
    D.blockF = f; const q = f * f;   // the flat of the hand covers the middle of the ball's face, so only the outer part of the impact is a graze
    nx = px * (1 - q) + nx * q; ny = py * (1 - q) + ny * q; nz = pz * (1 - q) + nz * q;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    swat *= 1 - 0.7 * q;
    e = Math.max(0.05, e * (1 + 0.25 * Math.min(1, P.defSwatWrist / 18) * g()));   // a firm, tense hand rebounds the ball harder than a loose one
  }
  if (ny < 0 && b.y - P.ballRadius < 0.05) { const h = Math.hypot(nx, nz) || 1; nx /= h; nz /= h; ny = 0; }   // never drive a floor ball into the floor
  rulesTouch(man ? 'help' : 'def', man || null); if (man) man.d.def.touchT = simTime;
  const v = ballBody.linvel(), rvn = (v.x - D.vx) * nx + (v.y - D.vy) * ny + (v.z - D.vz) * nz;
  if (minD) ballBody.setTranslation({ x: c.x + nx * minD, y: Math.max(P.ballRadius, c.y + ny * minD), z: c.z + nz * minD }, true);
  if (rvn >= 0 && !block) return;                                      // already moving away
  const k = Math.max(0, -(1 + e) * rvn) + swat;
  const nv = { x: v.x + nx * k, y: v.y + ny * k, z: v.z + nz * k };
  ballBody.setLinvel(nv, true);
  const before = Math.hypot(v.x, v.y, v.z), after = Math.hypot(nv.x, nv.y, nv.z);
  if (block) {
    D.blockDone = true;
    const H = track ? track.h : goalFor(b.x), hx = H.x - b.x, hz = H.z - b.z, hl = Math.hypot(hx, hz) || 1, fwd = (nv.x * hx + nv.z * hz) / hl;
    log('DEFEND', 'BLOCK: ' + (man ? man.name + '\'s hand (not the man on the ball)' : 'the defender\'s hand') + ' met the ball ' + b.y.toFixed(2) + ' m high (' + (D.blockF > 0.6 ? 'a glancing tip' : D.blockF > 0.25 ? 'off the edge of the hand' : 'flush on the palm') + ', ' + Math.round((D.blockF || 0) * 100) + '% off centre), ' + ((man ? HANDS.n : D.sinceRel) / P.hz * 1000).toFixed(0) + ' ms after release: ' + before.toFixed(2) + ' -> ' + after.toFixed(2) + ' m/s, now ' + Math.abs(fwd).toFixed(2) + ' m/s ' + (fwd >= 0 ? 'toward' : 'away from') + ' the basket and ' + Math.abs(nv.y).toFixed(2) + ' m/s ' + (nv.y >= 0 ? 'up' : 'down'));
    statsBlock(man || CTX.dfn);
    if (track && track.kind === 'shot') endShot(false, 'blocked');
  } else if (-rvn > 0.5) log('DEFEND', 'Ball hit the defender\'s body at ' + (-rvn).toFixed(2) + ' m/s');
}

// Drawing: interpolate between physics steps like the player and teammate.
function drawDefender(a) {
  if (!def.on) return;
  const t = defBody.translation();
  const x = def.px + (t.x - def.px) * a, y = def.py + (t.y - def.py) * a, z = def.pz + (t.z - def.pz) * a;
  let dy = def.yaw - def.pyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const yaw = def.pyaw + dy * a;
  const feetY = y - FEET, H = P.defHeight, sc = H / (2 * (PH + PR));
  defGroup.position.set(x, feetY, z); defGroup.rotation.y = yaw;
  defBodyMesh.scale.set(1, sc, 1); defBodyMesh.position.y = H / 2; defNose.position.set(0, H * 0.737, PR); headCapFit(defGroup, H / 2, sc);
  defRing.position.set(x, 0.006, z);
  defReachRing.visible = P.defPokeReach > 0; defReachRing.scale.setScalar(P.pokeHand > 0 ? reachArm({ h: P.defHeight, ws: P.defWingspan }) : P.defPokeReach); defReachRing.position.set(x, 0.005, z);
  defReachRing.material.opacity = def.pokeT > 0 || (P.pokeHand > 0 && def.pk && def.pk.go) ? 0.8 : 0.3;
  const up = defArmUp(); defArm.visible = up;
  if (!up) armRaiseK('def', false);
  if (up) {
    const arm0 = defArmAt(x, feetY, z, yaw), arm = { a: arm0.a, b: armRaiseTip(arm0.a, arm0.b, armRaiseK('def', true)) }, ax = arm.b.x - arm.a.x, ay = arm.b.y - arm.a.y, az = arm.b.z - arm.a.z, L = Math.hypot(ax, ay, az);
    defArm.position.set((arm.a.x + arm.b.x) / 2, (arm.a.y + arm.b.y) / 2, (arm.a.z + arm.b.z) / 2);
    defArm.scale.set(1, L, 1); defArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax / L, ay / L, az / L));
    defHand.position.set(arm.b.x, arm.b.y, arm.b.z);
  } else { const h = reachHandMarker('def', anchorWorld('dribble', { x, y, z }, yaw)); defHand.position.set(h.x, h.y, h.z); }
}
defSetOn(P.defOn, true);
