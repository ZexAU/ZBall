// How far the ball leaps in one picture (1/60 s) as a shot leaves, by how long the stick is held: him and today's man, the same presses
'use strict';
const { visit, rng, step, q, dist } = require('./lib'), UP = { x: 0, y: 1, m: 1 };
(async () => { const g = await visit(8, 0);
  for (const hold of [0.05, 0.12, 0.2, 0.3, 0.45, 0.6]) { const out = []; for (const today of [false, true]) { const r = rng(12), L = [], H = [], W = []; for (let i = 0; i < 20; i++) {
    g.run(`ctl.pending = null; pl.finGather = null; Object.assign(stickShot, newStickShot()); setState('free','c'); P.newMan = 1; nmReset({ x: 4, z: 0, yaw: 1, ball: true });` + (today ? 'nmSet(false);' : '')); const a = r() * 6.28, T = 0.9 + r(); let p = null, m = 0, o = null, at = null, prevSt = 'dribble';
    for (let s = 0; s < 480; s++) { const t = s / 120, go = t < T + 0.4; step(g, { x: go ? Math.sin(a) : 0, y: go ? Math.cos(a) : 0, rs: t >= T && t < T + hold ? UP : undefined || { x: 0, y: 0, m: 0 } }); if (s % 2) { const c = JSON.parse(g.run('(b => JSON.stringify([[b.x, b.y, b.z], ctl.state]))(ballBody.translation())')); if (t > T && p) { const d = dist(c[0], p); if (d > m && at === null) { m = d; } if (c[1] === 'free' && at === null) { at = t - T; H.push(p[1]); } } p = c[0]; } }
    L.push(m); W.push(at); } out.push(`${today ? 'today\'s' : 'him'}: went ${W.filter(v => v !== null).length}, ball leaps middle ${(q(L, .5) * 100).toFixed(0)} most ${(q(L, 1) * 100).toFixed(0)} cm, its height just before ${q(H, .5).toFixed(2)} m, press to release middle ${q(W, .5).toFixed(2)} worst ${q(W, 1).toFixed(2)}`); } console.log(`held ${hold} s | ` + out.join(' | ')); }
})();
