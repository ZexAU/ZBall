// One stride of steady running, 8 moments, side view, for strip.py
const { start, DT } = require('./man.js'), o = []; for (const [n, top, ball, T] of [['M', 0, false, .716], ['K', 7, false, .608], ['L', 7, false, .608], ['K', 8, false, .549], ['L', 8, false, .549], ['K', 7, true, .62], ['L', 7, true, .62]]) {
  const r = start(n, top, ball), i = { x: 0, z: 1, low: false, fast: true }; let p; for (let k = 0; k < 900; k++) p = r.step(i); let g = 0; while (g++ < 200) { const q = r.step(i); const a = p.toeR.z - p.pelvis.z, b = q.toeR.z - q.pelvis.z; if (a < 0.0 && b < a && p.toeR.y < 0.05) break; p = q; }
  const F = []; for (let k = 0; k < 8; k++) { let q; for (let j = 0, m = Math.round((k + 1) * T / 8 / DT) - Math.round(k * T / 8 / DT); j < m; j++) q = r.step(i); F.push({ J: JSON.parse(JSON.stringify(q)), b: ball ? { y: r.man.ballOf.y, z: r.man.ballOf.z } : null }); } o.push({ name: `${n} ${top || 'jog'}${ball ? ' ball' : ''}`, F }); }
console.log(JSON.stringify(o));
