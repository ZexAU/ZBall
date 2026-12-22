// load.js: node load.js MOTION OUT FILE... : puts CMU BVH files and BallPlay-M clips (JSON from ballplay_dump.py) on the 1.90 m skeleton, one JSON a clip in OUT.
// MOTION is the copy of the branch motion-oneshot (3b89a2d). CMU goes through its real.js unchanged but for the list of people recorded at 60 a second (SLOW below).
// Out: { id, fps:120, scale, leg, fall:[g...], frames:[{joint:[x,y,z]}], ball:[[x,y,z]|null], contact:[0|1], steps:[...] }, metres on the 1.90 m man, y up. frames are 120 a second always.
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const [,, MO, OUT, ...files] = process.argv;
const rf = path.resolve(MO, 'tools/mocap/real.js'), SLOW = process.env.SLOW || '^(143)_';
const m = new Module(rf); m.filename = rf; m.paths = Module._nodeModulePaths(path.dirname(rf));
m._compile(fs.readFileSync(rf, 'utf8').replace(/const SLOW = \/.*?\/;/, 'const SLOW = /' + SLOW + '/;'), rf);
const { retarget, fk, add, sub, dot, len, unit, cross, q } = m.exports, { parse } = require(path.resolve(MO, 'tools/mocap/bvh.js')), Motion = require(path.resolve(MO, 'tools/motion-oneshot/motion.js')), RM = require(path.resolve(MO, 'tools/motion-oneshot/real-measure.js'));
const KEEP = ['pelvis', 'spine', 'mid', 'neck', 'chest', 'head', 'nose'].concat(...['L', 'R'].map(s => ['sh', 'elbow', 'wrist', 'tip', 'hip', 'knee', 'ankle', 'heel', 'toe', 'tiptoe'].map(k => k + s)));
const V = (x, y, z) => ({ x, y, z }), UP = V(0, 1, 0);
// BallPlay-M: joints are given as places; every bone keeps its direction and takes our length, as in real.js
function ballplay(file) {
  const d = JSON.parse(fs.readFileSync(file)), H = 1.9, D = Motion.dims(H, H * 1.06), N = d.names, F = d.pos.map(f => Object.fromEntries(N.map((n, i) => [n, V(f[i][0], f[i][2], -f[i][1])]))), B = d.ball.map(b => V(b[0], b[2], -b[1]));
  const legs = F.map(f => (len(sub(f.L_Hip, f.L_Knee)) + len(sub(f.L_Knee, f.L_Ankle)) + len(sub(f.R_Hip, f.R_Knee)) + len(sub(f.R_Knee, f.R_Ankle))) / 2), leg = q(legs, 0.5), k = D.leg / leg, dt = 1 / d.fps, rest = Math.atan2(0.0986496, 0.156582);
  // the floor: the height his ankle has while that foot stands still (its lower quarter, so a lifted heel does not count), less our ankle's own height
  const st = []; for (let i = 1; i < F.length; i++) for (const s of 'LR') if (len(sub(F[i][s + '_Toe'], F[i - 1][s + '_Toe'])) * k / dt < 0.35) st.push(F[i][s + '_Ankle'].y * k); const floor = q(st.length > 8 ? st : F.flatMap(f => [f.L_Ankle.y * k, f.R_Ankle.y * k]), st.length > 8 ? 0.25 : 0.05) - D.up;
  const S = p => V(p.x * k, p.y * k - floor, p.z * k);
  let T = F.map(f => { const J = {}, hl0 = S(f.L_Hip), hr0 = S(f.R_Hip), pel = V((hl0.x + hr0.x) / 2, (hl0.y + hr0.y) / 2, (hl0.z + hr0.z) / 2), hl = unit(sub(hl0, hr0)); J.pelvis = pel;
    const u1 = unit(sub(f.Spine, f.Pelvis)), u2 = unit(sub(f.Chest, f.Spine)), u3 = unit(sub(f.Neck, f.Chest)); J.spine = add(pel, u1, D.spineB); J.mid = add(J.spine, u2, D.lumbar); J.neck = add(J.mid, u3, D.thor);
    const cl0 = unit(sub(f.L_Shoulder, f.R_Shoulder)), cl = unit(add(cl0, u3, -dot(cl0, u3))), cf = cross(cl, u3); J.chest = add(J.mid, u3, D.shY);
    const hu = unit(sub(f.Head, f.Neck)); let hF = cross(cl, hu); if (d.headF) { hF = V(d.headF[F.indexOf(f)][0], d.headF[F.indexOf(f)][2], -d.headF[F.indexOf(f)][1]); } const HU = unit(add(hu, hF, -dot(hu, hF))); J.head = add(add(J.neck, HU, D.neck + D.headCY), hF, D.headCZ + 0.02 * H); J.nose = add(J.head, hF, D.headR * 0.95);
    for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1, hip = add(pel, hl, sg * D.hipW); let ank = S(f[s + '_Ankle']); const kn = S(f[s + '_Knee']), kd = sub(ank, hip), dd = Math.min(len(kd), D.leg * 0.9995); ank = add(hip, unit(kd), dd); const u = unit(kd), cs = (D.thigh ** 2 + dd * dd - D.shin ** 2) / (2 * D.thigh * dd), sn = Math.sqrt(Math.max(0, 1 - cs * cs)); let p = sub(kn, hip); p = unit(add(p, u, -dot(p, u)));
      J['hip' + s] = hip; J['knee' + s] = add(add(hip, u, D.thigh * cs), p, D.thigh * sn); J['ankle' + s] = ank; const t = sub(f[s + '_Toe'], f[s + '_Ankle']), yaw = Math.atan2(t.x, t.z), pit = Math.atan2(t.y, Math.hypot(t.x, t.z)) + rest, c = Math.cos(pit), n = Math.sin(pit), at = (fw, up) => V(ank.x + Math.sin(yaw) * (fw * c - up * n), ank.y + fw * n + up * c, ank.z + Math.cos(yaw) * (fw * c - up * n)); J['heel' + s] = at(-D.heel, -D.up); J['toe' + s] = at(D.ball, -D.up); J['tiptoe' + s] = at(D.ball + D.toe, -D.up);
      const sh = add(J.chest, cl, sg * D.shW), e = add(sh, unit(sub(f[s + '_Elbow'], f[s + '_Shoulder'])), D.ua), w = add(e, unit(sub(f[s + '_Wrist'], f[s + '_Elbow'])), D.fa), hd = unit(sub(f[s + '_Middle1'], f[s + '_Wrist'])); J['sh' + s] = sh; J['elbow' + s] = e; J['wrist' + s] = w; J['palm' + s] = add(w, hd, D.hand / 2); J['tip' + s] = add(w, hd, D.hand); }
    return J; }), ball = B.map(S), contact = d.contact.slice();
  if (d.fps === 60) { const T2 = [], b2 = [], c2 = [], mid = (a, b) => V((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); T.forEach((J, i) => { T2.push(J); b2.push(ball[i]); c2.push(contact[i]); if (T[i + 1]) { const M = {}; for (const n in J) M[n] = mid(J[n], T[i + 1][n]); T2.push(M); b2.push(mid(ball[i], ball[i + 1])); c2.push(contact[i]); } }); T = T2; ball.splice(0, ball.length, ...b2); contact.splice(0, contact.length, ...c2); }
  // which hand the ball is nearer to, in his own metres, from the file's own finger joints
  return { id: d.id, frames: T, ball, contact, scale: k, leg, fall: d.fall || [], raw: F.map((f, i) => ({ L: ['L_Middle1', 'L_Wrist'].map(n => V(f[n].x, f[n].y, f[n].z)), R: ['R_Middle1', 'R_Wrist'].map(n => V(f[n].x, f[n].y, f[n].z)), pel: f.Pelvis, chest: f.Chest })) };
}
fs.mkdirSync(OUT, { recursive: true }); const r4 = v => Math.round(v * 1e4) / 1e4, a3 = p => [r4(p.x), r4(p.y), r4(p.z)];
for (const f of files) { try { let r; if (f.endsWith('.json')) r = ballplay(f); else { const x = retarget(f, { H: 1.9 }); r = { id: x.file, frames: x.frames, scale: x.fix.size, leg: x.fix.hisLeg, fall: x.fall };
    // the hands as recorded, in his own metres and at the file's own pictures: the skeleton's shoulders are not his, so how far apart his hands are must be read here
    const b = parse(f), u = 0.056444, m = p => V(p.x * u, p.y * u, p.z * u); r.raw = []; for (let i = 1; i < b.frames; i++) { const P = fk(b, i).P; r.raw.push({ L: [m(P.LeftHandIndex1), m(P.LeftHand)], R: [m(P.RightHandIndex1), m(P.RightHand)], pel: m(P.Hips), chest: m(P.Spine1) }); } }
  const steps = RM.steps(r.frames).map(s => ({ s: s.s, i0: s.i0, i1: s.i1, open: s.open, cut: s.cut }));
  fs.writeFileSync(path.join(OUT, r.id + '.json'), JSON.stringify({ id: r.id, fps: 120, src60: !!(f.endsWith('.json') || new RegExp(SLOW).test(r.id)), scale: r.scale, leg: r.leg, fall: r.fall, steps, frames: r.frames.map(J => Object.fromEntries(KEEP.map(n => [n, a3(J[n])]))), ball: r.ball ? r.ball.map(a3) : null, contact: r.contact || null, raw: r.raw.map(q => ({ L: q.L.map(a3), R: q.R.map(a3), pel: a3(q.pel), chest: a3(q.chest) })) }));
} catch (e) { console.log('FAIL', f, e.message); } }
