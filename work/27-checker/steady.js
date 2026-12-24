// Steady straight running: my own ruler. A foot is down when its lowest point is within 1.5 cm of the lowest it ever gets AND the ball of the foot goes slower than 1 m/s.
const { start, DT } = require('./man.js'), out = [];
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], f = (v, d = 3) => v.toFixed(d);
console.log('man top |  v  | stride s, m | steps/s | down s | down (height only) s | still <0.5 m/s s | slide most cm | air between steps s | thigh fwd, back | lean mean | hip min-max cm');
for (const n of ['K', 'L', 'M']) for (const top of n === 'M' ? [0] : [5, 6, 7, 8, 10]) {
  const r = start(n, top, false), J = [], i = { x: 0, z: 1, low: false, fast: true }; for (let k = 0; k < 120 * 14; k++) { const p = r.step(i); if (k >= 120 * 6) J.push(JSON.parse(JSON.stringify(p))); }
  const N = J.length, v = (J[N - 1].pelvis.z - J[0].pelvis.z) / ((N - 1) * DT), res = { st: [], d: [], h: [], s: [], sl: [] }; let both = 0;
  const downs = {}; for (const s of ['L', 'R']) {
    const low = J.map(p => Math.min(p['heel' + s].y, p['toe' + s].y, p['tiptoe' + s].y)), m0 = Math.min(...low), sp = J.map((p, k) => { const a = J[Math.max(0, k - 1)]['toe' + s], b = J[Math.min(N - 1, k + 1)]['toe' + s]; return Math.hypot(b.x - a.x, b.z - a.z) / ((k && k < N - 1 ? 2 : 1) * DT); });
    const near = low.map(y => y < m0 + 0.015), d = near.map((q, k) => q && sp[k] < 1), still = sp.map(q => q < 0.5); downs[s] = near;
    const runs = a => { const o = []; let b = -1; a.forEach((q, k) => { if (q && b < 0) b = k; if (!q && b >= 0) { if (b > 0 && k - b > 3) o.push([b, k]); b = -1; } }); return o; };
    const D = runs(d); for (let k = 1; k < D.length; k++) res.st.push((D[k][0] - D[k - 1][0]) * DT); for (const [a, b] of D) { res.d.push((b - a) * DT); const p = J[a]['toe' + s]; let g = 0; for (let k = a; k < b; k++) g = Math.max(g, Math.hypot(J[k]['toe' + s].x - p.x, J[k]['toe' + s].z - p.z)); res.sl.push(g); }
    for (const [a, b] of runs(near)) res.h.push((b - a) * DT); for (const [a, b] of runs(still)) res.s.push((b - a) * DT); }
  for (let k = 0; k < N; k++) if (!downs.L[k] && !downs.R[k]) both++;
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, T = mean(res.st); let fw = 0, bk = 0, ln = 0, hl = 9, hh = 0; for (const p of J) { for (const s of ['L', 'R']) { const a = Math.atan2(p['knee' + s].z - p['hip' + s].z, p['hip' + s].y - p['knee' + s].y) * 57.3; fw = Math.max(fw, a); bk = Math.min(bk, a); } ln += Math.atan2(p.neck.z - p.pelvis.z, p.neck.y - p.pelvis.y) * 57.3 / N; hl = Math.min(hl, p.pelvis.y); hh = Math.max(hh, p.pelvis.y); }
  console.log(`${n} ${top || '-'} | ${f(v, 2)} | ${f(T)} ${f(T * v, 2)} | ${f(2 / T, 2)} | ${f(mean(res.d))} | ${f(mean(res.h))} | ${f(mean(res.s))} | ${f(100 * Math.max(...res.sl), 1)} | ${f(both * DT / (N * DT / (T / 2)))} | ${f(fw, 0)} ${f(-bk, 0)} | ${f(ln, 0)} | ${f(hl * 100, 0)}-${f(hh * 100, 0)}`);
}
