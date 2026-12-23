// real.js: a CMU motion capture put on the motion sandbox's skeleton (tools/motion-oneshot/motion.js, Motion.dims) at any height, in the world, at its own 120 pictures a second (docs/mocap-pipeline.md, "Whole-body clips").
//   const { retarget } = require('./real.js'); retarget('102_05.bvh', { H: 1.9 }) -> { fps, frames: [J, ...], fix: { every correction with its size } }
// Nothing is smoothed and no time is changed (SLOW: a clip whose file has the wrong speed written in it is put right). What is changed, and only that:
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
const TILT = /^(127|104)_/;   // their recordings' floor climbs along his way (real-build.js prints by how much)
const SLOW = /^143_/;   // recorded at 60 pictures a second, though the converted file says 120 (the KIT database lists its originals as 60 Hz; at 120 a body falls four times too fast, real-build.js "fall")
function retarget(file, o = {}) {
  const b = parse(file), half = SLOW.test(file.split('/').pop()); if (half) b.dt = 1 / 60; const H = o.H || 1.9, W = o.W || H * 1.06, D = Motion.dims(H, W), jn = Object.fromEntries(b.joints.map(j => [j.name, j])), L3 = n => Math.hypot(...jn[n].off);
  const F = []; for (let i = 1; i < b.frames; i++)   // picture 0 of every file is the converter's own T pose, not the man
    F.push(fk(b, i));
  // person 104's toe is lost while the foot swings (it spins once round the ankle in 0.1 s): a picture whose foot turns against the shin faster than a foot can (18 rad/s), or points back or up along it, is filled from the good ones around it, foot against shin
  let filled = 0; if (/^104_/.test(file.split('/').pop())) for (const n of ['Left', 'Right']) {
    const ax = F.map(f => { const y = unit(sub(f.P[n + 'Leg'], f.P[n + 'Foot'])), x0 = sub(f.P.LeftUpLeg, f.P.RightUpLeg), x = unit(add(x0, y, -dot(x0, y))); return [x, y, cross(x, y)]; }), d = F.map((f, i) => { const v = sub(f.P[n + 'ToeBase'], f.P[n + 'Foot']); return V(...ax[i].map(a => dot(v, a))); }), L = len(d[0]), bad = d.map((v, i) => v.z < 0.05 * L || v.y > 0.5 * L || Math.abs(v.x) > 0.5 * L || (i > 0 && len(sub(v, d[i - 1])) / L * 120 > 18)), wide = bad.map((_, i) => bad.slice(Math.max(0, i - 5), i + 6).some(Boolean));
    for (let i = 0; i < d.length; i++) if (wide[i]) { let a = i - 1, b = i; while (b < d.length && wide[b]) b++; const A = d[Math.max(0, a)], Z = d[Math.min(b, d.length - 1)]; for (let q = i; q < b; q++) { const u = (q - a) / (b - a), v = unit(add(V(A.x * (1 - u), A.y * (1 - u), A.z * (1 - u)), Z, u)), [x, y, z] = ax[q], w = add(add(V(x.x * v.x, x.y * v.x, x.z * v.x), y, v.y), z, v.z); F[q].P[n + 'ToeBase'] = add(F[q].P[n + 'Foot'], w, L); filled++; } i = b; } }
  const leg = { L: L3('LeftLeg') + L3('LeftFoot'), R: L3('RightLeg') + L3('RightFoot') }, k = D.leg / ((leg.L + leg.R) / 2);
  const SD = { L: 'Left', R: 'Right' }, rest = {}; for (const s in SD) { const a = jn[SD[s] + 'ToeBase'].off; rest[s] = Math.atan2(-a[1], Math.hypot(a[0], a[2])); }
  // the foot's own turn: where its toes point and how far they are up from flat
  const foot = (f, s) => { const d = sub(f.P[SD[s] + 'ToeBase'], f.P[SD[s] + 'Foot']); return { yaw: Math.atan2(d.x, d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) + rest[s] }; };
  // the floor: the height the ankle has while a flat foot stands still
  const st = []; for (let i = 1; i < F.length; i++) for (const s in SD) { const a = F[i].P[SD[s] + 'Foot'], t = F[i].P[SD[s] + 'ToeBase'], p = F[i - 1].P[SD[s] + 'ToeBase'], v = Math.hypot(t.x - p.x, t.y - p.y, t.z - p.z) * k / b.dt; if (v < 0.35) st.push({ y: t.y * k, x: t.x * k, z: t.z * k }); }
  // one person's floor is not level (TILT): a straight line through the heights of his standing feet along his way, taken out
  const h0 = F[0].P.Hips, h1 = F[F.length - 1].P.Hips, far = Math.hypot(h1.x - h0.x, h1.z - h0.z) || 1, ux = (h1.x - h0.x) / far, uz = (h1.z - h0.z) / far; let tilt = 0;
  if (TILT.test(file.split('/').pop()) && st.length > 8) { const s = st.map(p => p.x * ux + p.z * uz), ms = s.reduce((a, b) => a + b) / s.length, my = st.reduce((a, b) => a + b.y, 0) / s.length; tilt = s.reduce((a, v, i) => a + (v - ms) * (st[i].y - my), 0) / s.reduce((a, v) => a + (v - ms) ** 2, 0); }
  const up = p => p.y * k - tilt * (p.x * ux + p.z * uz) * k, toeRest = D.pad, floor = q(st.length > 8 ? st.map(p => p.y - tilt * (p.x * ux + p.z * uz)) : F.flatMap(f => [up(f.P.LeftToeBase), up(f.P.RightToeBase)]), st.length > 8 ? 0.5 : 0.02) - toeRest;
  // a foot that points nearly straight down does not say which way it looks: there it keeps the way it had, and how far it is past the vertical is measured along that. Only for the clips of M191; the older ones have it in a few pictures too, and CJ has judged those as they are
  const was = {}, OVER = /^(104_|127_(18|19|20))/.test(file.split('/').pop()), turnOf = (f, s) => { const a = foot(f, s); if (!OVER) return a; const l = f.P.LeftUpLeg, r = f.P.RightUpLeg, d = sub(f.P[SD[s] + 'ToeBase'], f.P[SD[s] + 'Foot']), flat = Math.hypot(d.x, d.z) / len(d), u = Math.max(0, Math.min(1, (flat - 0.35) / 0.4)), w = Math.atan2(Math.sin(a.yaw - was[s]), Math.cos(a.yaw - was[s])), p = was[s] === undefined ? (Math.cos(a.yaw - Math.atan2(-(l.z - r.z), l.x - r.x)) > 0 ? a.yaw : a.yaw + Math.PI) : was[s] + (Math.abs(w) < 1.4 ? w * u : 0); was[s] = p; return { yaw: p, pitch: Math.atan2(d.y, d.x * Math.sin(p) + d.z * Math.cos(p)) + rest[s] }; };
  const S = p => V(p.x * k, up(p) - floor, p.z * k), sizes = { knee: [], reach: 0, low: 9 }, out = [];
  for (const f of F) {
    const J = {}, { P, R } = f, hl0 = S(P.LeftUpLeg), hr0 = S(P.RightUpLeg), pel = V((hl0.x + hr0.x) / 2, (hl0.y + hr0.y) / 2, (hl0.z + hr0.z) / 2), hl = unit(sub(hl0, hr0)); J.pelvis = pel; J.hipLeft = hl; J.hipYaw = Math.atan2(-hl.z, hl.x);
    const axis = n => ap(R[n], UP); J.spine = add(pel, axis('LowerBack'), D.spineB); J.mid = add(J.spine, axis('Spine'), D.lumbar); const U3 = axis('Spine1'); J.neck = add(J.mid, U3, D.thor);
    const cl0 = unit(sub(P.LeftArm, P.RightArm)), cl = unit(add(cl0, U3, -dot(cl0, U3))), cf = cross(cl, U3); J.chest = add(add(J.mid, U3, D.shY), cf, -0.01 * H); J.chestLeft = cl;
    const HU = axis('Head'), hF = ap(R.Head, V(0, 0, 1)); J.head = add(add(J.neck, HU, D.neck + D.headCY), hF, D.headCZ + 0.02 * H); J.nose = add(add(J.head, hF, D.headR * 0.95), HU, -0.15 * D.headR); J.headR = D.headR;
    J.feet = {};
    for (const s in SD) { const n = SD[s], sg = s === 'L' ? 1 : -1, hip = add(pel, hl, sg * D.hipW); let ank = S(P[n + 'Foot']); const kn = S(P[n + 'Leg']), kd = sub(ank, hip), d = len(kd), most = D.leg * 0.9995; sizes.reach = Math.max(sizes.reach, d / D.leg); let mv = 0; if (d > most) { mv = d - most; ank = add(hip, kd, most / d); }
      { const a = D.thigh, c = D.shin, u = unit(sub(ank, hip)), LL = Math.min(d, most), cs = (a * a + LL * LL - c * c) / (2 * a * LL), sn = Math.sqrt(Math.max(0, 1 - cs * cs)); let p = sub(kn, hip); p = unit(add(p, u, -dot(p, u))); J['hip' + s] = hip; J['knee' + s] = add(add(hip, u, a * cs), p, a * sn); J['ankle' + s] = ank; }
      const bend = (a, m, c) => Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(m, a)), unit(sub(c, m)))))) * DEG; sizes.knee.push(Math.abs(bend(hip, J['knee' + s], ank) - bend(S(P[n + 'UpLeg']), kn, S(P[n + 'Foot'])))); sizes.cut = Math.max(sizes.cut || 0, mv);
      const { yaw, pitch } = turnOf(f, s), c = Math.cos(pitch), sn = Math.sin(pitch), fx = Math.sin(yaw), fz = Math.cos(yaw), at = (fw, u) => V(ank.x + fx * (fw * c - u * sn), ank.y + fw * sn + u * c, ank.z + fz * (fw * c - u * sn)); J['heel' + s] = at(-D.heel, -D.up); const t = J['toe' + s] = at(D.ball, -D.up);
      const tp = t.y + sn * D.toe < D.pad ? Math.asin(Math.max(-1, Math.min(1, (D.pad - t.y) / D.toe))) : pitch; sizes.toes = Math.max(sizes.toes || 0, Math.abs(tp - pitch) * DEG); J['tiptoe' + s] = V(t.x + fx * Math.cos(tp) * D.toe, t.y + Math.sin(tp) * D.toe, t.z + fz * Math.cos(tp) * D.toe); J.feet[sg] = { s: sg, yaw, pitch }; { const lo = Math.min(J['heel' + s].y, t.y); if (lo < sizes.low) { sizes.low = lo; sizes.lowAt = out.length / 120; } sizes.under = (sizes.under || 0) + (lo < 0); }
      const sh = add(J.chest, cl, sg * D.shW), e = add(sh, unit(sub(P[n + 'ForeArm'], P[n + 'Arm'])), D.ua), w = add(e, unit(sub(P[n + 'Hand'], P[n + 'ForeArm'])), D.fa), hd = unit(sub(P[n + 'HandIndex1'], P[n + 'Hand'])); J['sh' + s] = sh; J['elbow' + s] = e; J['wrist' + s] = w; J['palm' + s] = add(w, hd, D.hand / 2); J['tip' + s] = add(w, hd, D.hand); }
    J.D = D; out.push(J);
  }
  // the body's middle, in the real person's own metres, while no foot is near the floor: how fast he falls (9.81 if the clip's speed is right)
  const WT = { Hips: 0.15, Spine1: 0.35, Head: 0.08, LeftUpLeg: 0.05, RightUpLeg: 0.05, LeftLeg: 0.12, RightLeg: 0.12, LeftFoot: 0.03, RightFoot: 0.03, LeftForeArm: 0.025, RightForeArm: 0.025, LeftHand: 0.015, RightHand: 0.015 }, com = F.map(f => { let a = 0, w = 0; for (const n in WT) { a += WT[n] * f.P[n].y; w += WT[n]; } return a / w * 0.056444; });
  if (half) { const T = out.splice(0), mid = (A, B) => { const J = Object.assign({}, A); for (const n in A) if (A[n] && A[n].x !== undefined) J[n] = V((A[n].x + B[n].x) / 2, (A[n].y + B[n].y) / 2, (A[n].z + B[n].z) / 2); return J; }; T.forEach((J, i) => { out.push(J); if (T[i + 1]) out.push(mid(J, T[i + 1])); }); }   // brought to 120 by one picture half way between each two
  const step = half ? 2 : 1, down = new Array(out.length).fill(false), fall = []; for (const s of require('../motion-oneshot/real-measure.js').steps(out, { slow: 1.6 })) for (let i = s.i0; i < s.i1; i++) down[i] = true;
  for (let i = 0; i < com.length; i++) if (!down[i * step]) { let j = i; while (j < com.length && !down[j * step]) j++; const n = j - i - 2; if (i > 0 && j < com.length && n >= 6 / step + 1) { let a = 0, c = 0, e = 0, g = 0, h = 0; for (let k = i + 1; k < j; k++) { const t = (k - (i + j) / 2) * b.dt, u = t * t; a++; c += u; e += u * u; g += com[k]; h += u * com[k]; } fall.push(-2 * (a * h - c * g) / (a * e - c * c)); } i = j; }
  return { fall, file: file.split('/').pop().replace('.bvh', ''), fps: 120, H, frames: out, fix: { tilt, filled, size: k / 0.056444, unit: k, hisLeg: (leg.L + leg.R) / 2 * 0.056444, floor: floor, hipHalf: [(L3('LeftUpLeg'), Math.abs(jn.LeftUpLeg.off[0]) * k), D.hipW], kneeMost: Math.max(...sizes.knee), kneeMid: q(sizes.knee, 0.5), legCut: sizes.cut, reach: sizes.reach, lowest: sizes.low, lowAt: sizes.lowAt, under: sizes.under / (2 * F.length), toes: sizes.toes, footRest: [rest.L * DEG, rest.R * DEG], still: st.length } };
}
module.exports = { retarget, fk, V, add, sub, dot, len, unit, cross, q };
