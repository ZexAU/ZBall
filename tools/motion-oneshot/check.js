// check.js: node tools/motion-oneshot/check.js [drill ...] [--H 1.9] [--dump drill] | --judge
// Plays every drill with no browser and measures the joints Motion.pose returns, nothing the module says about itself except which foot it calls planted.
//   slide      how far a planted foot moved in a stance, cm: the point that is on the floor (heel while the toes are up, else the ball of the foot), at 120 Hz.
//   skate      the repo's own measure (tools/footskate/lib.js, the one behind "36 to 69 cm"): a toe within 2% of height of the floor counts as down, 60 pictures a second, cm for a 1.9 m man.
//   reach      furthest ankle from its own hip joint, share of height, beside what the straight leg is; and the furthest along the floor from the middle of the pelvis (M174's measure, where the game has 0.53).
//   bones      the most any bone's length changes, mm.   floor: the lowest any joint gets, cm.
//   legs       pictures where a leg (hip, knee, ankle, heel to toe) of one man comes within a shoe's width (0.055 of height) of the other's; own: the same for a man's own two shins and feet, 0.03.
//   lowest hips  how low the pelvis gets with a foot on the floor, share of height (standing 0.515): a gait that has lost a step shows up here as a sudden squat.
//   flex       pictures with a hip, knee or ankle past skeleton-proportions.md A4 by over 5 degrees.   jump: the furthest any joint moves in one 1/120 s step beyond the body's own move, cm.
'use strict';
const Motion = require('./motion.js'), Body = require('./body.js'), skate = require('../footskate/lib.js');
const DT = 1 / 120, V = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), hyp = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// closest distance between two segments
function segDist(p1, q1, p2, q2) {
  const d1 = V(q1, p1), d2 = V(q2, p2), r = V(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b, cl = x => Math.max(0, Math.min(1, x));
  let s = den > 1e-12 ? cl((b * f - c * e) / den) : 0, t = (b * s + f) / e; if (t < 0) { t = 0; s = cl(-c / a); } else if (t > 1) { t = 1; s = cl((b - c) / a); }
  return Math.hypot(p1.x + d1.x * s - p2.x - d2.x * t, p1.y + d1.y * s - p2.y - d2.y * t, p1.z + d1.z * s - p2.z - d2.z * t);
}
const LEG = n => [['hip' + n, 'knee' + n], ['knee' + n, 'ankle' + n], ['ankle' + n, 'heel' + n], ['heel' + n, 'tiptoe' + n]], SHIN = n => LEG(n).slice(1);
const ANG = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b) || 1)))) * 180 / Math.PI;
function limits(J, n) {   // degrees past a joint's limit
  const F = a => ({ x: Math.sin(a), y: 0, z: Math.cos(a) }), f = F(J.hipYaw), pu = V(J.spine, J.pelvis), tip = Math.atan2(dot(pu, f), pu.y) * 180 / Math.PI, th = V(J['knee' + n], J['hip' + n]), sh = V(J['ankle' + n], J['knee' + n]), hip = Math.atan2(dot(th, f), -th.y) * 180 / Math.PI + tip, knee = ANG(th, sh);
  const ft = V(J['toe' + n], J['ankle' + n]), rest = Math.atan2(J.D.up, J.D.ball) * 180 / Math.PI, flat = F(J.feet[n === 'L' ? 1 : -1].yaw), pitch = Math.atan2(ft.y, dot(ft, flat)) * 180 / Math.PI + rest, lean = Math.atan2(-dot(sh, flat), -sh.y) * 180 / Math.PI, ank = pitch + lean;
  return { hipF: hip - (75 + 50 * Math.min(1, knee / 60)), hipE: -hip - 20, knee: knee - 155, up: ank - (15 + 20 * Math.min(1, knee / 45)), down: -ank - 55, v: { hip, knee, ank } };
}
function measure(run, pose = Motion.pose) {   // run: { men, step(dt), secs }
  const N = run.men.length, R = run.men.map(() => ({ slide: [], st: { L: null, R: null }, reach: 0, floorReach: 0, bones: 0, floor: 9, flex: 0, flexes: {}, jump: 0, jumpAt: '', frames: [], ref: null, prev: null, own: 0, low: 9, stances: [] })); let cross = 0, near = 9, pics = 0, crossAt = [];
  run.men.forEach(B => pose(B, DT));   // as the page does, one picture before the first step
  while (run.t < run.secs - 1e-9) {
    run.step(DT); const Js = run.men.map(B => pose(B, DT)); pics++;
    Js.forEach((J, i) => {
      const r = R[i], B = run.men[i], H = B.H; for (const k in J) if (J[k] && J[k].x !== undefined && !(isFinite(J[k].x) && isFinite(J[k].y) && isFinite(J[k].z))) throw new Error('NaN at ' + k + ' t ' + run.t.toFixed(3));
      const L = Motion.BONES.map(([a, b]) => len(V(J[a], J[b]))); if (!r.ref) r.ref = L; else L.forEach((l, k) => { const e = Math.abs(l - r.ref[k]) * 1000; if (e > r.bones) { r.bones = e; r.bone = Motion.BONES[k].join('-'); } });
      for (const k of ['kneeL', 'kneeR', 'ankleL', 'ankleR', 'heelL', 'heelR', 'toeL', 'toeR', 'tiptoeL', 'tiptoeR', 'pelvis', 'palmL', 'palmR', 'tipL', 'tipR']) r.floor = Math.min(r.floor, J[k].y * 100);
      if (r.prev) for (const k of ['pelvis', 'head', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'elbowL', 'elbowR', 'palmL', 'palmR']) { const d = len(V(V(J[k], r.prev[k]), { x: B.vx * DT, y: B.vy * DT, z: B.vz * DT })) * 100; if (d > r.jump) { r.jump = d; r.jumpAt = k + ' ' + run.t.toFixed(2); } }
      r.prev = J; if (B.grounded) r.low = Math.min(r.low, (J.pelvis.y - B.y) / H);
      for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
        r.reach = Math.max(r.reach, len(V(J['ankle' + n], J['hip' + n])) / H); r.floorReach = Math.max(r.floorReach, hyp(J['ankle' + n], J.pelvis) / H);
        const f = J.feet[s], down = f.st === 'plant', heel = f.toe > 1e-3, p = J[(heel ? 'heel' : 'toe') + n], st = r.st[n];
        if (down) { if (!st) r.st[n] = { t0: run.t, p, heel, moved: 0, most: 0, why: f.why }; else if (st.heel !== heel) { st.p = p; st.heel = heel; } else st.most = Math.max(st.most, hyp(p, st.p) * 100); if (r.st[n]) r.st[n].t1 = run.t; }
        else if (st) { r.stances.push({ n, t0: st.t0, dur: st.t1 - st.t0 + DT, slide: st.most, why: st.why }); r.st[n] = null; }
        const q = limits(J, n); let bad = false; for (const k of ['hipF', 'hipE', 'knee', 'up', 'down']) if (q[k] > 5) { bad = true; r.flexes[k] = Math.max(r.flexes[k] || 0, Math.round(q[k])); } if (bad) r.flex++;
      }
      let o = 9; for (const [a, b] of SHIN('L')) for (const [c, d] of SHIN('R')) o = Math.min(o, segDist(J[a], J[b], J[c], J[d])); if (o < 0.03 * H) { r.own++; r.ownAt = run.t.toFixed(2); }
      if (pics % 2 === 0) r.frames.push({ t: run.t, L: J.toeL, R: J.toeR, body: { x: B.x, z: B.z } });
    });
    if (N > 1) { let d = 9; for (const a of ['L', 'R']) for (const b of ['L', 'R']) for (const [p, q] of LEG(a)) for (const [s, u] of LEG(b)) d = Math.min(d, segDist(Js[0][p], Js[0][q], Js[1][s], Js[1][u])); near = Math.min(near, d); if (d < 0.055 * (run.men[0].H + run.men[1].H) / 2 * 0.5) { cross++; crossAt.push(run.t.toFixed(2)); } }
  }
  R.forEach((r, i) => { for (const n of ['L', 'R']) { const st = r.st[n]; if (st) r.stances.push({ n, t0: st.t0, dur: st.t1 - st.t0 + DT, slide: st.most, why: st.why }); } const seg = skate.segments(r.frames, run.men[i].H, { floor: 0.015 * run.men[i].H }); r.skate = seg.map(s => skate.cm(s.net)); });
  return { R, cross, near, pics, crossAt };
}
const max = a => a.length ? Math.max(...a) : 0, med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;
module.exports = { measure, max, med, segDist, limits };
// The judge has to be able to fail: the same measures on feet dragged along on purpose, a stretched leg, and two men 0.2 m apart who do not know of each other.
function judge() {
  const drag = k => (B, dt) => { const J = Motion.pose(B, dt); B.dr = B.dr || {}; for (const [s, n] of [[1, 'L'], [-1, 'R']]) { const d = J.feet[s].st === 'plant' ? (B.dr[n] = { x: (B.dr[n] ? B.dr[n].x : 0) + B.vx * k * dt, z: (B.dr[n] ? B.dr[n].z : 0) + B.vz * k * dt }) : (B.dr[n] = null); if (d) for (const p of ['ankle', 'heel', 'toe', 'tiptoe']) J[p + n] = { x: J[p + n].x + d.x, y: J[p + n].y, z: J[p + n].z + d.z }; } return J; };
  const run = id => { const r = Body.drill(id, { H: 1.9 }); r.secs = r.d.secs; return r; }, a = measure(run('jog'), drag(0.5)).R[0];
  console.log('Feet dragged at half his speed, jogging: slide ' + max(a.stances.map(s => s.slide)).toFixed(0) + ' cm, skate ' + max(a.skate).toFixed(0) + ' cm, ankle to hip ' + a.reach.toFixed(3) + ' H, bones ' + a.bones.toFixed(0) + ' mm (all four must fail)');
  const r = run('pair'); r.d = Object.assign({}, r.d, { lock: 0.2 }); const st = r.step; r.step = function (dt) { st.call(this, dt); this.men[0].x = -0.1; this.men[1].x = 0.1; this.men.forEach(m => m.near = null); }; const b = measure(r); console.log('Two men walking 0.2 m apart who do not know of each other: legs meet in ' + b.cross + ' of ' + b.pics + ' pictures, nearest ' + b.near.toFixed(3) + ' m (must fail)');
  process.exitCode = max(a.skate) > 5 && a.bones > 1 && b.cross > 0 ? 0 : 1;
}
if (require.main === module) {
  const av = process.argv.slice(2); if (av[0] === '--judge') { judge(); return; } const opt = k => { const i = av.indexOf(k); return i < 0 ? null : av.splice(i, 2)[1]; }, H = +(opt('--H') || 1.9), dump = opt('--dump'), ids = av.length ? av : Object.keys(Body.DRILLS);
  if (dump) { const r = Body.drill(dump, { H }); while (r.t < r.d.secs) { r.step(DT); r.men.forEach((B, i) => { const J = Motion.pose(B, DT), m = B.mem, F = s => { const f = J.feet[s]; return (f.st === 'plant' ? 'P ' : f.st === 'swing' ? 's ' : 'a ') + (f.why || '').padEnd(6) + (f.st === 'swing' ? f.rem.toFixed(2) : f.age.toFixed(2)) + ' h' + f.heel.toFixed(2); }; if (Math.round(r.t * 120) % 3 === 0) console.log(i, r.t.toFixed(3), 'v', Math.hypot(B.vx, B.vz).toFixed(2), 'yaw', (B.yaw * 57.3).toFixed(0), 'hip', (m.hy * 57.3).toFixed(0), 'pel', J.pelvis.y.toFixed(3), 'L', F(1), 'R', F(-1), B.plant ? B.plant.phase + (m.cut ? ' ' + m.cut.s : '') : ''); }); } process.exit(); }
  const w = [26, 6, 12, 13, 11, 13, 8, 8, 9, 9, 4, 5, 13, 14], row = a => a.map((x, i) => String(x).padEnd(w[i])).join(' ');
  console.log('Every drill at 120 steps a second, a ' + H + ' m man (straight leg ' + ((Motion.dims(H, H * 1.06).leg) / H).toFixed(3) + ' H)\n' + row(['drill', 'steps', 'slide max cm', 'skate med/max', 'ankle-hip H', 'along floor H', 'bones mm', 'floor cm', 'legs meet', 'nearest m', 'own', 'flex', 'lowest hips H', 'jump cm'])); let fail = 0;
  for (const id of ids) {
    const r = Body.drill(id, { H }); r.secs = r.d.secs; const M = measure(r);
    M.R.forEach((q, i) => { const s = q.stances.map(x => x.slide), ok = max(s) < 5 && max(q.skate) < 5 && q.reach < 0.51 && q.bones < 1 && q.floor > 0 && M.cross === 0; if (!ok) fail++;
      console.log(row([(i ? '  the other man' : r.d.label).slice(0, 26), q.stances.length, max(s).toFixed(2), med(q.skate).toFixed(1) + ' / ' + max(q.skate).toFixed(1), q.reach.toFixed(3), q.floorReach.toFixed(3), q.bones.toFixed(2), q.floor.toFixed(1), M.R.length > 1 ? M.cross + '/' + M.pics : '-', M.R.length > 1 ? M.near.toFixed(3) : '-', q.own, q.flex, q.low.toFixed(3), q.jump.toFixed(1) + ' ' + q.jumpAt]) + (ok ? '' : '  <-- MISS') + (process.env.V ? ' ' + JSON.stringify(q.flexes) + (q.ownAt || '') + (q.bones > 1 ? q.bone : '') : '')); });
  }
  console.log(fail ? fail + ' line(s) miss a target' : 'All targets met: slide and skate under 5 cm, no ankle past the leg, bones within 1 mm, nothing through the floor, no legs crossing'); process.exitCode = fail ? 1 : 0;
}
