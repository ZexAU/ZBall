// lostshot.js: the shot that never went out of L2 (l2.js, L2 0.5 s before the tilt, 60 shots): find it and follow it. node lostshot.js build [N]
'use strict';
const { game, rng } = require('./common');
(async () => { const G = await game(process.argv[2]), N = +(process.argv[3] || 60), r = rng(+(process.argv[4] || 77)), dir = a => ({ x: Math.sin(a), y: Math.cos(a) }); let n = 0;
  for (let i = 0; i < N; i++) { const a = r() * 6.28, T = 1.2 + r(), go = i % 2; let bar = null, o = null; const tr = []; G.run('Math.random = __rng; __rng.reseed(1)'); G.place(3, 0, 1);
    for (let s = 0; s < 480; s++) { const t = s / 120, on = t >= T; G.step({ ...(t < 0.4 || go && t < T + 0.1 ? dir(a) : {}), protect: t >= T - 0.5, ...(on && (bar === null || t < bar + 0.48 - 1e-9) ? { rs: G.UP } : {}) }); if (t < T - 0.6) continue; const e = G.see(); if (bar === null && e.bar !== null) bar = t; if (!((s - Math.ceil(T * 120)) % 12)) tr.push((t - T).toFixed(2) + ` ${e.st} ${e.who} ${G.run('NM.b ? NM.b.state + " n" + NM.b.n : "-"')} y${e.b[1].toFixed(2)} away${Math.hypot(e.b[0] - e.x, e.b[2] - e.z).toFixed(2)} v${Math.hypot(e.vx, e.vz).toFixed(1)} ask:${G.run('JSON.stringify(NM.ask)')}`); if (on && e.st === 'free') { o = t - T; break; } }
    if (o === null) { n++; console.log('shot', i, 'stands', !go, 'T', T.toFixed(3)); console.log(tr.join('\n')); console.log(G.log().join('\n')); } }
  console.log(n, 'of', N, 'never went'); })();
