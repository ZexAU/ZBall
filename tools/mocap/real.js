// real.js: a CMU motion capture put on the motion sandbox's skeleton (tools/motion-oneshot/motion.js, Motion.dims) at any height, in the world, at its own 120 pictures a second (docs/mocap-pipeline.md, "Whole-body clips").
//   const { retarget } = require('./real.js'); retarget('102_05.bvh', { H: 1.9 }) -> { fps, frames: [J, ...], fix: { every correction with its size } }
// Nothing is smoothed and no time is changed. What is changed, and only that:
//   size    everything is made bigger by one number, our leg (hip to ankle) over his. Speeds grow by the same number.
//   floor   one shift up or down for a whole clip, so that a standing foot stands at our ankle's height.
//   hips    our hip joints are a little closer together; the ankles stay where the capture has them, so the thigh and shin turn by a fraction of a degree.
//   trunk, shoulders, arms, head: each bone keeps the capture's direction and gets our length (so the shoulder blades' own shrug is lost).
//   foot    the capture's sole has its own rest angle; ours is laid flat where his is flat. The toes go on in line with the foot and bend where they meet the floor (the capture's own toe marker jumps about).
'use strict';
const { parse } = require('./bvh'), Motion = require('../motion-oneshot/motion.js');
const mm = (a, b) => { const r = new Array(9); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) r[y * 3 + x] = a[y * 3] * b[x] + a[y * 3 + 1] * b[3 + x] + a[y * 3 + 2] * b[6 + x]; return r; };
const rot = (ax, d) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return ax === 'X' ? [1, 0, 0, 0, c, -s, 0, s, c] : ax === 'Y' ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
const ap = (R, v) => ({ x: R[0] * v.x + R[1] * v.y + R[2] * v.z, y: R[3] * v.x + R[4] * v.y + R[5] * v.z, z: R[6] * v.x + R[7] * v.y + R[8] * v.z });
const V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), unit = a => { const l = len(a) || 1e-9; return V(a.x / l, a.y / l, a.z / l); };
const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x), q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.max(0, Math.min(s.length - 1, Math.round(p * (s.length - 1))))]; };
const UP = V(0, 1, 0), DEG = 180 / Math.PI;
// every joint's place and turn at one picture
function fk(b, f) {
  const row = b.data[f], P = {}, R = {}; let c = 0;
  (function walk(j, pm, pp) { if (j.end) { P[j.name] = add(pp, ap(pm, V(...j.off))); return; }
    let loc = [1, 0, 0, 0, 1, 0, 0, 0, 1]; const tr = [0, 0, 0]; for (const ch of j.chan) { const v = row[c++]; if (ch.endsWith('position')) tr['XYZ'.indexOf(ch[0])] = v; else loc = mm(loc, rot(ch[0], v)); }
    const o = j.parent ? j.off : [0, 0, 0]; P[j.name] = add(pp, ap(pm, V(o[0] + tr[0], o[1] + tr[1], o[2] + tr[2]))); R[j.name] = mm(pm, loc); for (const k of j.kids) walk(k, R[j.name], P[j.name]); })(b.root, [1, 0, 0, 0, 1, 0, 0, 0, 1], V(0, 0, 0));
  return { P, R };
}
function retarget(file, o = {}) {
  const b = parse(file), H = o.H || 1.9, W = o.W || H * 1.06, D = Motion.dims(H, W), jn = Object.fromEntries(b.joints.map(j => [j.name, j])), L3 = n => Math.hypot(...jn[n].off);
  const F = []; for (let i = 1; i < b.frames; i++)   // picture 0 of every file is the converter's own T pose, not the man
    F.push(fk(b, i));
  const leg = { L: L3('LeftLeg') + L3('LeftFoot'), R: L3('RightLeg') + L3('RightFoot') }, k = D.leg / ((leg.L + leg.R) / 2);
  const SD = { L: 'Left', R: 'Right' }, rest = {}; for (const s in SD) { const a = jn[SD[s] + 'ToeBase'].off; rest[s] = Math.atan2(-a[1], Math.hypot(a[0], a[2])); }
  // the foot's own turn: where its toes point and how far they are up from flat
  const foot = (f, s) => { const d = sub(f.P[SD[s] + 'ToeBase'], f.P[SD[s] + 'Foot']); return { yaw: Math.atan2(d.x, d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) + rest[s] }; };
  // the floor: the height the ankle has while a flat foot stands still
  const st = []; for (let i = 1; i < F.length; i++) for (const s in SD) { const a = F[i].P[SD[s] + 'Foot'], t = F[i].P[SD[s] + 'ToeBase'], p = F[i - 1].P[SD[s] + 'ToeBase'], v = Math.hypot(t.x - p.x, t.y - p.y, t.z - p.z) * k / b.dt; if (v < 0.35) st.push(t.y * k); }
  const toeRest = D.pad, floor = q(st.length > 8 ? st : F.flatMap(f => [f.P.LeftToeBase.y * k, f.P.RightToeBase.y * k]), st.length > 8 ? 0.5 : 0.02) - toeRest;
  const S = p => V(p.x * k, p.y * k - floor, p.z * k), sizes = { knee: [], reach: 0, low: 9 }, out = [];
  for (const f of F) {
    const J = {}, { P, R } = f, hl0 = S(P.LeftUpLeg), hr0 = S(P.RightUpLeg), pel = V((hl0.x + hr0.x) / 2, (hl0.y + hr0.y) / 2, (hl0.z + hr0.z) / 2), hl = unit(sub(hl0, hr0)); J.pelvis = pel; J.hipLeft = hl; J.hipYaw = Math.atan2(-hl.z, hl.x);
    const up = n => ap(R[n], UP); J.spine = add(pel, up('LowerBack'), D.spineB); J.mid = add(J.spine, up('Spine'), D.lumbar); const U3 = up('Spine1'); J.neck = add(J.mid, U3, D.thor);
    const cl0 = unit(sub(P.LeftArm, P.RightArm)), cl = unit(add(cl0, U3, -dot(cl0, U3))), cf = cross(cl, U3); J.chest = add(add(J.mid, U3, D.shY), cf, -0.01 * H); J.chestLeft = cl;
    const HU = up('Head'), hF = ap(R.Head, V(0, 0, 1)); J.head = add(add(J.neck, HU, D.neck + D.headCY), hF, D.headCZ + 0.02 * H); J.nose = add(add(J.head, hF, D.headR * 0.95), HU, -0.15 * D.headR); J.headR = D.headR;
    J.feet = {};
    for (const s in SD) { const n = SD[s], sg = s === 'L' ? 1 : -1, hip = add(pel, hl, sg * D.hipW); let ank = S(P[n + 'Foot']); const kn = S(P[n + 'Leg']), kd = sub(ank, hip), d = len(kd), most = D.leg * 0.9995; sizes.reach = Math.max(sizes.reach, d / D.leg); let mv = 0; if (d > most) { mv = d - most; ank = add(hip, kd, most / d); }
      { const a = D.thigh, c = D.shin, u = unit(sub(ank, hip)), LL = Math.min(d, most), cs = (a * a + LL * LL - c * c) / (2 * a * LL), sn = Math.sqrt(Math.max(0, 1 - cs * cs)); let p = sub(kn, hip); p = unit(add(p, u, -dot(p, u))); J['hip' + s] = hip; J['knee' + s] = add(add(hip, u, a * cs), p, a * sn); J['ankle' + s] = ank; }
      const bend = (a, m, c) => Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(m, a)), unit(sub(c, m)))))) * DEG; sizes.knee.push(Math.abs(bend(hip, J['knee' + s], ank) - bend(S(P[n + 'UpLeg']), kn, S(P[n + 'Foot'])))); sizes.cut = Math.max(sizes.cut || 0, mv);
      const { yaw, pitch } = foot(f, s), c = Math.cos(pitch), sn = Math.sin(pitch), fx = Math.sin(yaw), fz = Math.cos(yaw), at = (fw, u) => V(ank.x + fx * (fw * c - u * sn), ank.y + fw * sn + u * c, ank.z + fz * (fw * c - u * sn)); J['heel' + s] = at(-D.heel, -D.up); const t = J['toe' + s] = at(D.ball, -D.up);
      const tp = t.y + sn * D.toe < D.pad ? Math.asin(Math.max(-1, Math.min(1, (D.pad - t.y) / D.toe))) : pitch; sizes.toes = Math.max(sizes.toes || 0, Math.abs(tp - pitch) * DEG); J['tiptoe' + s] = V(t.x + fx * Math.cos(tp) * D.toe, t.y + Math.sin(tp) * D.toe, t.z + fz * Math.cos(tp) * D.toe); J.feet[sg] = { s: sg, yaw, pitch }; { const lo = Math.min(J['heel' + s].y, t.y); if (lo < sizes.low) { sizes.low = lo; sizes.lowAt = out.length / 120; } sizes.under = (sizes.under || 0) + (lo < 0); }
      const sh = add(J.chest, cl, sg * D.shW), e = add(sh, unit(sub(P[n + 'ForeArm'], P[n + 'Arm'])), D.ua), w = add(e, unit(sub(P[n + 'Hand'], P[n + 'ForeArm'])), D.fa), hd = unit(sub(P[n + 'HandIndex1'], P[n + 'Hand'])); J['sh' + s] = sh; J['elbow' + s] = e; J['wrist' + s] = w; J['palm' + s] = add(w, hd, D.hand / 2); J['tip' + s] = add(w, hd, D.hand); }
    J.D = D; out.push(J);
  }
  return { file: file.split('/').pop().replace('.bvh', ''), fps: Math.round(1 / b.dt), H, frames: out, fix: { size: k / 0.056444, unit: k, hisLeg: (leg.L + leg.R) / 2 * 0.056444, floor: floor, hipHalf: [(L3('LeftUpLeg'), Math.abs(jn.LeftUpLeg.off[0]) * k), D.hipW], kneeMost: Math.max(...sizes.knee), kneeMid: q(sizes.knee, 0.5), legCut: sizes.cut, reach: sizes.reach, lowest: sizes.low, lowAt: sizes.lowAt, under: sizes.under / (2 * F.length), toes: sizes.toes, footRest: [rest.L * DEG, rest.R * DEG], still: st.length } };
}
module.exports = { retarget, fk, V, add, sub, dot, len, unit, cross, q };
