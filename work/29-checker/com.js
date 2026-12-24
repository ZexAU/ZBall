// Where the foot (toe joint) lands and leaves against the middle of the body: at the first touch, and when the toe is down and still. node com.js
const { film, F } = require('./men.js'), r = v => (v < 0 ? '' : '+') + v.toFixed(2);
const SH = [['pelvis', 'neck', .5, .497], ['neck', 'head', 1, .081], ...['L', 'R'].flatMap(s => [['hip' + s, 'knee' + s, .433, .1], ['knee' + s, 'ankle' + s, .433, .0465], ['ankle' + s, 'toe' + s, .5, .0145], ['sh' + s, 'elbow' + s, .436, .028], ['elbow' + s, 'wrist' + s, .682, .022]])];
const com = j => { let x = 0, w = 0; for (const [a, b, k, m] of SH) { x += m * (j[a][0] + (j[b][0] - j[a][0]) * k); w += m; } return x / w; };
for (const l of ['P', 'T']) { const f = film(l, i => i < 60 ? { x: 0, z: 0 } : { x: 1, z: 0, fast: true }, 60 + 4 * F), out = [];
  for (const s of ['L', 'R']) { const t = 'toe' + s; let on = null; for (let i = 61; i < f.length; i++) { const d = f[i].j[t][1] < .05 && Math.hypot(f[i].j[t][0] - f[i - 1].j[t][0], f[i].j[t][2] - f[i - 1].j[t][2]) * F < .5; if (d && !on) on = { s, i }; if (!d && on) { on.e = i - 1; if (on.e - on.i > 6) out.push(on); on = null; } } }
  out.sort((a, b) => a.i - b.i); console.log(l, 'toe against the middle: first touch | down and still | leaves | seconds between the two');
  out.slice(0, 13).forEach((q, n) => { let t = q.i; const low = i => Math.min(...['heel', 'toe', 'tiptoe'].map(k => f[i].j[k + q.s][1])) < .05; while (t > 61 && low(t - 1)) t--; const a = i => f[i].j['toe' + q.s][0] - com(f[i].j); console.log(n, r(a(t)), r(a(q.i)), r(a(q.e)), ((q.i - t) / F).toFixed(3)); }); }
