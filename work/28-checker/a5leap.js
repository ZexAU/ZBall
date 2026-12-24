// Does A5 itself, on its own page files, throw a hand or heel in one step? 60 sticks of 20 s, no game.   node a5leap.js
'use strict';
const { a5, rng } = require('./lib'), { Man, Ball } = a5('game'); let n = 0; const big = [], N = 60;
for (let i = 0; i < N; i++) { const r = rng(777 + i), m = Man.make({ x: 0, z: 0, yaw: 0 }); let J = Man.step(m, { x: 0, z: 0 }, 1 / 120), a = 0, l = 1, until = 0, nx = 1, p1 = J, p2 = J, lastBig = -1; const b = Ball.make(m, J);
  for (let s = 0; s < 2400; s++) { const t = s / 120; if (t >= until) { until = t + 0.3 + 1.1 * r(); a = r() * 6.28; l = r() < 0.15 ? 0 : 1; } if (t >= nx) { nx = t + 0.5 + 1.5 * r(); Ball.swap(b); } J = Ball.go(b, m, { x: l * Math.sin(a), z: l * Math.cos(a) }, 1 / 120); n++;
    if (s > 3) for (const k of ['tipL', 'tipR', 'heelL', 'heelR', 'elbowL', 'elbowR']) { const d = Math.hypot(J[k].x - 2 * p1[k].x + p2[k].x, J[k].y - 2 * p1[k].y + p2[k].y, J[k].z - 2 * p1[k].z + p2[k].z); if (d > 0.18 && s - lastBig > 30) { lastBig = s; big.push(`stick ${i} at ${t.toFixed(2)} ${k} ${(d * 100).toFixed(0)} cm, ball ${b.state}`); } } p2 = p1; p1 = J; } }
console.log(`A5 on its own files: ${N} sticks of 20 s, ${big.length} leaps over 18 cm in one step, one every ${(n / 120 / Math.max(1, big.length)).toFixed(0)} s\n` + big.slice(0, 15).join('\n'));
