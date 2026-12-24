// The start and the run at full speed, measured from joint places alone. node start.js [ball]
// A foot is down while its lowest point goes slower than 0.6 m/s along the floor and lies under 0.06 m. Step = way between two landings (toe to toe).
const { film, F } = require('./men.js'), ball = process.argv[2] === 'ball', D = 180 / Math.PI, r = (v, n = 2) => v.toFixed(n);
const FEET = s => ['heel' + s, 'toe' + s, 'tiptoe' + s];
function steps(f, from) {
  const all = [];
  for (const s of ['L', 'R']) { let on = null, off = 9;
    const down = i => FEET(s).some(k => { const a = f[i - 1].j[k], b = f[i].j[k]; return b[1] < 0.06 && Math.hypot(b[0] - a[0], b[2] - a[2]) * F < 0.6; });
    for (let i = from + 1; i < f.length; i++) { const d = down(i); if (d) { if (!on) on = { s, i, end: i }; on.end = i; off = 0; } else if (on && ++off > 3) { if (on.end - on.i >= 4) all.push(on); on = null; } } }
  return all.sort((a, b) => a.i - b.i);
}
const lean = j => Math.atan2(j.neck[0] - j.pelvis[0], j.neck[1] - j.pelvis[1]) * D, mid = j => (j.hipL[0] + j.hipR[0]) / 2;
const arm = (j, s) => Math.atan2(j['elbow' + s][0] - j['sh' + s][0], j['sh' + s][1] - j['elbow' + s][1]) * D;
const elbow = (j, s) => { const a = [0, 1, 2].map(k => j['sh' + s][k] - j['elbow' + s][k]), b = [0, 1, 2].map(k => j['wrist' + s][k] - j['elbow' + s][k]); return Math.acos((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b)) * D; };
for (const l of ['H', 'P', 'T']) {
  const T0 = 60, f = film(l, i => i < T0 ? { x: 0, z: 0 } : { x: 1, z: 0, fast: true }, T0 + 5 * F, { ball }), x0 = f[T0 - 1].x, X = i => f[i].x - x0;
  const at = d => { for (let i = T0; i < f.length; i++) if (X(i) >= d) return (i - T0 - (X(i) - d) / (X(i) - X(i - 1)) + 1) / F; };
  const v = i => (f[i].x - f[i - 12].x) * 10, top = v(f.length - 1); let t95; for (let i = T0; i < f.length; i++) if (f[i].v >= 0.95 * top) { t95 = (i - T0 + 1) / F; break; }
  let acc = 0; for (let i = T0 + 24; i < f.length; i++) acc = Math.max(acc, (f[i].v - f[i - 24].v) / 0.2);
  console.log(`\n${l}${ball ? ' with the ball' : ''}: speed at .25 .5 1 1.5 2 s: ${[.25, .5, 1, 1.5, 2].map(t => r(f[T0 + t * F - 1].v, 1)).join(' ')}; from the stick 5 m ${r(at(5))} 10 m ${r(at(10))}; from 0.5 m on, 5 m ${r(at(5.5) - at(.5))} 10 m ${r(at(10.5) - at(.5))}; 95% of ${r(top, 1)} after ${r(t95)}; best 0.2 s of speeding up ${r(acc, 1)} m/s2`);
  const S = steps(f, T0); let last = null;
  S.forEach((s, k) => { if (k > 11 && k < S.length - 5 || k >= S.length - 1) return; const n = S[k + 1], a = f[s.i], e = f[s.end], w = f.slice(s.i, n.i + 1).map(q => q.j);
    const arms = w.flatMap(j => [arm(j, 'L'), arm(j, 'R')]), el = w.flatMap(j => [elbow(j, 'L'), elbow(j, 'R')]);
    const low = FEET(s.s).map(q => a.j[q]).sort((p, q) => p[1] - q[1])[0], kn = Math.max(...w.flatMap(j => ['L', 'R'].map(q => Math.atan2(j['knee' + q][0] - j['hip' + q][0], j['hip' + q][1] - j['knee' + q][1]) * D)));
    console.log(`${s.s} at ${r((s.i - T0) / F)} step ${last === null ? ' -  ' : r(a.j['toe' + s.s][0] - last)} floor ${r((s.end - s.i + 1) / F, 3)} air ${r((n.i - s.end - 1) / F, 3)} trunk ${r(lean(a.j), 0)} lowest point ahead ${r(low[0] - mid(a.j))} toe ahead ${r(a.j['toe' + s.s][0] - mid(a.j))} toe leaves ${r(e.j['toe' + s.s][0] - mid(e.j))} hips ${r(Math.min(...w.map(j => (j.hipL[1] + j.hipR[1]) / 2)))} arm ${r(Math.max(...arms), 0)}/${r(Math.min(...arms), 0)} elbow ${r(Math.min(...el), 0)}-${r(Math.max(...el), 0)} thigh up ${r(kn, 0)}`);
    last = a.j['toe' + s.s][0]; });
}
