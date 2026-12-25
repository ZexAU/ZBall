// stray.js: does the ball get away from him? 100 scenes of 3 s a run, the same sticks with L2 and without. node stray.js build SEED l2|no
'use strict';
const { game, rng, q, row } = require('./common');
(async () => { const [, , which, seed, kind] = process.argv, G = await game(which), r = rng(+seed * 77), dir = a => ({ x: Math.sin(a), y: Math.cos(a) }), F = [], ex = []; let n = 0;
  G.run(`__q = () => { const p = playerBody.translation(), b = ballBody.translation(); return NM.b && NM.b.state ? Math.hypot(b.x - p.x, b.z - p.z) : -1; }`);
  for (let i = 0; i < 100; i++) { const a = r() * 6.2832, b = r() * 6.2832, T = 0.8 + r(), way = i % 4, xx = r() < 0.4 ? T + 0.3 + r() : 99; G.place(0, 0, r() * 6.28); let m = 0, over = 0;
    for (let s = 0; s < (T + 3) * 120; s++) { const t = s / 120, st = t < T ? (way === 0 ? (t < 0.4 ? dir(a) : {}) : dir(a)) : way === 0 || way === 1 ? {} : way === 2 ? dir(b) : dir(a + 3.1416); G.step({ ...st, protect: kind === 'l2' && t >= T, jump: Math.abs(t - xx) < 0.0042 }); if (t < T) continue; const d = G.run('__q()'); m = Math.max(m, d); if (d > 1.2) over++; }
    F.push(m); if (m > 1.2) ex.push(`${i}:${['stands', 'stops', 'turns', 'turns back'][way]}${xx < 90 ? '+X' : ''} ${m.toFixed(2)} m, ${(over / 120).toFixed(1)} s`); }
  console.log(`${which} seed ${seed} ${kind}: farthest the ball is from him, m: ${row(F, 2)} | over 1.2 m in ${F.filter(v => v > 1.2).length} of 100 | ${ex.join('; ')}`); })();
