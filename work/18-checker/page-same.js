// page-same.js: do the page's own scripts give the same ball and the same man as the files that were measured? Same stick, hand changes too.
const fs = require('fs'), vm = require('vm'), D = __dirname + '/../18-researcher/', { run } = require(D + 'run.js'), P = require(D + 'plans.js'), { Man: M2, Ball: B2 } = require(D + 'run.js');
const src = [...fs.readFileSync(D + 'ball-trial-c.html', 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;') + '\n;[Man,Ball]';
const [Man, Ball] = vm.runInNewContext(src, { console, atob, Buffer, performance });
let worst = 0, n = 0; const a = Man.make({}), c = M2.make({}); let Ja = Man.step(a, { x: 0, z: 0 }, 1 / 120), Jc = M2.step(c, { x: 0, z: 0 }, 1 / 120); const b = Ball.make(a, Ja), d = B2.make(c, Jc);
for (let i = 0; i < 120 * 60; i++) { const w = Math.floor(i / 70) * 2.4, s = { x: Math.cos(w), z: Math.sin(w) }; if (i % 200 === 50) { Ball.swap(b); B2.swap(d); } const K = Ball.step(b, a, Man.step(a, s, 1 / 120), 1 / 120), Q = B2.step(d, c, M2.step(c, s, 1 / 120), 1 / 120); worst = Math.max(worst, Math.hypot(b.x - d.x, b.y - d.y, b.z - d.z)); for (const k in K) if (K[k] && K[k].x !== undefined) { worst = Math.max(worst, Math.hypot(K[k].x - Q[k].x, K[k].y - Q[k].y, K[k].z - Q[k].z)); n++; } }
console.log('page against the measured files, 60 s of turns and hand changes: most', worst, 'm in', n, 'comparisons');
