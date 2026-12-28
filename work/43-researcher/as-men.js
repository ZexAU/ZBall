// as-men.js : the held-out recorded people put through the guard's own fault rule, each person as if he were a man. What it calls a fault here is a false alarm
//   (or a fault of the recording). Rules for a man that a recording cannot answer are left out: SINK (the recorders' floors). A person has one "situation" only: all he did.
'use strict';
const P = require('./people.js'), G = require('./guard.js'), fs = require('fs'), want = process.argv[2] || 'b', out = {};
for (const e of P.list()) { if (e.split !== want) continue; const s = P.load(e); if (s.n < 120) continue; const sk = P.bad(s), { out: bad, seen, r } = G.judge(s, 0), o = out[e.who] = out[e.who] || { can: {}, G: { all: { blocks: {}, bad: {} } }, sec: 0 }, g = o.G.all; o.sec += s.n / 120;
  for (const k in seen) if (!k.startsWith('SINK')) g.blocks[k] = (g.blocks[k] || 0) + seen[k];
  for (const x of bad) { if (x.k.startsWith('SINK') || sk[Math.round(x.t * 120)]) continue; const b = g.bad[x.k] = g.bad[x.k] || { n: 0, half: 0, worst: null }; b.n++; if (x.x >= 1.5) b.half++; if (!b.worst || x.x > b.worst.x) b.worst = { ...x, script: e.id }; } }
let tot = 0, sec = 0; for (const w in out) { const F = G.faults(out[w]), all = Object.values(out[w].G.all.bad).reduce((a, b) => a + b.n, 0), bl = Math.max(0, ...Object.values(out[w].G.all.blocks)); tot += F.length; sec += out[w].sec; console.log(`${w.padEnd(14)} ${(out[w].sec / 60).toFixed(1).padStart(5)} min, half seconds ${bl}, alarms ${all}, faults ${F.length}: ` + F.map(f => `${f.k} ${(f.rate * 100).toFixed(0)}% worst x${f.worst.x.toFixed(2)}`).join('; ')); }
console.log(`${Object.keys(out).length} people, ${(sec / 60).toFixed(1)} min, faults in all ${tot}`);
