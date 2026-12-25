// sbody.js: THE NEW BODY (T30 step 4, CJ 16 Dec: "where is the new player skeletons and run animations"). With Animation > Gait on Planted,
// every player is drawn as the motion sandbox's character: its proportions (sbDims, the sandbox's dims(): de Leva joint centres,
// ANSUR II, Saco-Ledo 2021; tools/anim-sandbox/skeleton-proportions.md) and the design chat's skinned low-poly body (src/charrig.js).
// The game's pose layers (src/anim.js: gait, hips, torso, arms, shots, dunks, pivot, ball hand) still decide the pose; skelPose solves it
// on these proportions and sbJointsFrom turns the result into the sandbox's joint object J, which drives the skinned body.
// VISUAL ONLY: it reads the pose and writes no game state. A body is built the first time a figure is drawn with it (never at load:
// three.js draws on Math.random for every new mesh, which would move the seeded headless sim), and rebuilt when the height changes.
'use strict';

const sbOn = () => typeof AP !== 'undefined' && AP.animGait === 'planted';

// The sandbox's proportions from height H and wingspan ratio A (tools/anim-sandbox/index.html, dims()).
function sbDims(H, A) {
  const d = (H - 1.75) / 0.1, hs = Math.pow(H / 1.75, 0.3);
  const D = { H, ankle: 0.040 * H, shin: (0.246 + 0.0038 * d) * H, thigh: (0.245 + 0.0011 * d) * H, heel: 0.030 * H, ball: 0.079 * H, toe: 0.043 * H };
  D.leg = D.thigh + D.shin; D.stand = D.ankle + D.leg * 0.975;
  D.hipW = 0.008 + 0.086 * (D.ankle + D.leg);                       // Hara 2016: half-width from leg length
  D.headT = 0.065 * 1.75 * hs; D.headD = 0.057 * 1.75 * hs; D.headWd = 0.044 * 1.75 * hs; D.headR = (D.headT + D.headD + D.headWd) / 3;
  D.headTop = 0.075 * 1.75 * hs;
  const shoulderY = 0.80 * H, S = shoulderY - D.stand, nbY = 0.864 * H, pivotY = H - D.headTop;
  D.spineB = 0.28 * S; D.lumbar = 0.41 * S; D.shY = 0.31 * S; D.thor = nbY - (D.stand + D.spineB + D.lumbar);
  D.neck = pivotY - nbY; D.headCY = D.headTop - D.headT; D.headCZ = 0.004 * H;
  D.shW = 0.095 * H; const arm = A * H / 2 - D.shW; D.ua = 0.384 * arm; D.fa = 0.362 * arm; D.hand = 0.254 * arm;
  return D;
}
// The same proportions in the field names skelPose and anim.js use (skelBuild's), for drawing only.
const SB_SKEL = new Map();
function sbSkel(H, W) {
  const key = H.toFixed(4) + '/' + W.toFixed(4);
  let k = SB_SKEL.get(key);
  if (k) return k;
  const D = sbDims(H, W / H);
  k = Object.assign({}, skelBuild(H, W), {
    shHalf: D.shW, upper: D.ua, fore: D.fa, hand: D.hand, shY: 0.80 * H, neckY: 0.864 * H, headY: H - D.headTop + D.headCY, headR: D.headR,
    hipY: D.stand - 0.0125 * H, hipHalf: D.hipW, ankleY: D.ankle, footLen: D.ball / 0.75, thigh: D.thigh, shin: D.shin, D
  });
  if (SB_SKEL.size > 64) SB_SKEL.clear();
  SB_SKEL.set(key, k);
  return k;
}

// skelPose's joints (plain {x,y,z}, plus its frames) to the sandbox's joint object J (THREE vectors and quaternions; skeleton-proportions.md B1).
const _SV = p => new THREE.Vector3(p.x, p.y, p.z), _SUP = new THREE.Vector3(0, 1, 0);
function sbFrame(L, U) {   // a rotation whose +x is L (the figure's left) and +y is U
  const u = U.clone().normalize(), l = L.clone().addScaledVector(u, -L.dot(u)); if (l.lengthSq() < 1e-9) l.set(1, 0, 0); l.normalize();
  const f = new THREE.Vector3().crossVectors(l, u);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(l, u, f));
}
function sbJointsFrom(G, k) {
  const D = k.D, H = D.H, X = G._x;
  const J = { hip: {}, knee: {}, ank: {}, heel: {}, ball: {}, toeA: {}, tip: {}, fl: {}, sh: {}, el: {}, wr: {}, hd: {}, side: {} };
  J.P0 = _SV(G.pelvis);
  const hipL = _SV(X.hipLeft), up = _SUP.clone();
  const pq = sbFrame(hipL, X.hipUp ? _SV(X.hipUp) : up); J.PL = new THREE.Vector3(1, 0, 0).applyQuaternion(pq); J.PU = new THREE.Vector3(0, 1, 0).applyQuaternion(pq);   // the pelvis rolls and tilts with the gait
  const cq = sbFrame(_SV(X.tLeft), _SV(X.tUp)); J.cq = cq; J.CL = new THREE.Vector3(1, 0, 0).applyQuaternion(cq); J.CU = new THREE.Vector3(0, 1, 0).applyQuaternion(cq);
  const CF = new THREE.Vector3(0, 0, 1).applyQuaternion(cq);
  J.qL = pq.clone().slerp(cq, 0.5);
  J.sb = J.P0.clone().addScaledVector(J.PU, D.spineB);
  J.mid = _SV(G.chest).addScaledVector(J.CU, -D.shY).addScaledVector(CF, 0.01 * H);   // the chest sits where the game's shoulders are
  J.nb = J.mid.clone().addScaledVector(J.CU, D.thor);
  const HU = _SV(G.head).sub(_SV(G.neck)).normalize(), HF = _SV(X.hFwd), hl = new THREE.Vector3().crossVectors(HU, HF);
  J.hq = sbFrame(hl, HU);
  J.nt = J.nb.clone().add(new THREE.Vector3(0, D.neck, 0).applyQuaternion(J.hq));
  J.head = J.nt.clone().add(new THREE.Vector3(0, D.headCY, D.headCZ).applyQuaternion(J.hq));
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R';
    J.hip[s] = _SV(G['hip' + n]); J.knee[s] = _SV(G['knee' + n]); const ank = J.ank[s] = _SV(G['ankle' + n]);
    const ff = _SV(X['fdir' + n]).setY(0).normalize(), fl = new THREE.Vector3().crossVectors(up, ff).normalize(), b = -(X['fpitch' + n] || 0);
    J.fl[s] = fl;
    const fp = ff.clone().applyAxisAngle(fl, b), fu = up.clone().applyAxisAngle(fl, b), h = D.ankle;
    J.heel[s] = ank.clone().addScaledVector(fp, -D.heel).addScaledVector(fu, -h * 0.55);
    J.ball[s] = ank.clone().addScaledVector(fp, D.ball).addScaledVector(fu, -h * 0.62);
    const flat = Math.max(0, Math.min(1, (J.ball[s].y - X.floor - 0.01 * H) / (0.03 * H)));   // toes lie flat while the ball of the foot is on the floor
    J.toeA[s] = J.ball[s].clone().addScaledVector(fu, -0.004 * H); J.tip[s] = J.toeA[s].clone().addScaledVector(ff.clone().lerp(fp, flat).normalize(), D.toe);
    J.sh[s] = _SV(G['sh' + n]); J.el[s] = _SV(G['elbow' + n]); J.wr[s] = _SV(G['wrist' + n]); J.hd[s] = _SV(G['tip' + n]);
    const ua = J.el[s].clone().sub(J.sh[s]), fa = J.wr[s].clone().sub(J.el[s]), sd = new THREE.Vector3().crossVectors(ua, fa).negate();   // the arm's bend plane
    J.side[s] = sd.lengthSq() > 1e-6 * H * H ? sd.normalize() : J.CL.clone();
  }
  return J;
}

// The skinned body this figure wears, made the first time and when its size changes.
function sbBodyFor(rig, k) {
  const D = k.D;
  const key = D.H.toFixed(3) + '/' + (k.W || 0).toFixed(3);
  if (!rig.sb || rig.sb.key !== key) {
    if (rig.sb) { rig.g.remove(rig.sb.body.mesh); rig.sb.body.dispose(); }
    const body = CharacterRig.makeBody(D, { H: D.H, W: 98 * Math.pow(D.H / 1.98, 2), A: (k.W || D.H * 1.06) / D.H }, 1, true, CharacterRig.STYLES.hybrid);
    body.mesh.material.color.set(rig.color || '#c99a75');
    rig.g.add(body.mesh);
    rig.sb = { key, body };
  }
  sbShow(rig, true);
  return rig.sb.body;
}
// Draws one figure with the new body. rig: the figure's skeleton rig (src/skeleton.js), which owns the body; pose: skelPose's result.
function sbDraw(rig, pose) {
  const k = pose.k, D = k.D;
  if (!D) return false;
  if (OM !== null && NM.cap && CTX.dfn.skel === rig) { OM.G.G = sbJointsFrom(pose.J, k); return true; }   // M207: and his guard's
  if (NM !== null && (NM.cap || nmOn()) && CTX.att.skel === rig) { if (NM.cap) NM.G = sbJointsFrom(pose.J, k); return true; }   // M178: the game's pose of this step, kept and not drawn (src/newman/newman.js)
  sbBodyFor(rig, k).update(sbJointsFrom(pose.J, k));
  return true;
}
// The stick figure or the new body, never both.
function sbShow(rig, on) {
  if (rig.sb) rig.sb.body.mesh.visible = on;
  if (rig.sbOn === on) return;
  rig.sbOn = on;
  for (const m of rig.bones) m.visible = !on;
  for (const m of rig.joints) m.visible = !on;
  rig.head.visible = rig.nose.visible = !on;
}
