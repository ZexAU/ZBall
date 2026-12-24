// What CJ meets that the hand tests don't show: (a) press to the start of the shot, by where the ball was; (b) quick tap of the stick; O (shoot); L2+stick; X then shot; (c) loose ball at rest under him; (d) the row changed at a bad moment
'use strict';
const { visit, rng, step, REST, q, grab, dist } = require('./lib'), UP = { x: 0, y: 1, m: 1 };
(async () => {
  const g = await visit(5, 0), r = rng(31);
  for (const [name, hold, key] of [['stick held 0.45 s', 0.45], ['stick tapped 0.05 s', 0.05], ['O pressed once', 0, 'shoot'], ['stick held with L2 down', 0.45, 'protect'], ['stick 0.1 s after X', 0.45, 'x']]) {
    let went = 0; const W = [], S = []; for (let i = 0; i < 25; i++) {
      g.run(`ctl.pending = null; pl.finGather = null; Object.assign(stickShot, newStickShot()); setState('free','c'); P.newMan = 1; nmReset({ x: 4, z: 0, yaw: 1, ball: true });`); const a = r() * 6.28, T = 0.9 + r(); let s0 = null, out = null;
      for (let s = 0; s < 480; s++) { const t = s / 120, p = { x: Math.sin(a) * (t < T + 0.5 ? 1 : 0), y: Math.cos(a) * (t < T + 0.5 ? 1 : 0) }; if (t >= T && t < T + hold) p.rs = UP; if (key === 'shoot' && s === Math.round(T * 120)) p.shoot = true; if (key === 'protect' && t > T - 0.5 && t < T + 1) p.protect = true; if (key === 'x' && s === Math.round((T - 0.1) * 120)) p.jump = true;
        step(g, p); const o = JSON.parse(g.run('JSON.stringify([!!ctl.pending || !!pl.finGather, ctl.state])')); if (t >= T && s0 === null && o[0]) s0 = t - T; if (t >= T && out === null && o[1] === 'free') out = t - T; }
      went += out !== null; W.push(out); S.push(s0); }
    console.log(name.padEnd(26), 'went out', went, 'of 25 | press to the shot beginning, s: middle', q(S, .5).toFixed(2), 'worst', q(S, 1).toFixed(2), '| to release: middle', q(W, .5).toFixed(2), 'worst', q(W, 1).toFixed(2)); }
  // the row, at random moments: him > today's > him, what leaps, is the ball still there
  let lost = 0, err = 0, jump = 0; const F = {}; for (let i = 0; i < 60; i++) { g.run(`ctl.pending = null; pl.finGather = null; Object.assign(stickShot, newStickShot()); setState('free','c'); P.newMan = 1; nmReset({ x: 4, z: 0, yaw: 1, ball: true });`); const a = r() * 6.28, T = 0.5 + r() * 2, T2 = T + 0.2 + r(), ask = r() < 0.5 ? T - 0.3 * r() : 99; let p0 = null; try { for (let s = 0; s < 600; s++) { const t = s / 120; if (s === Math.round(T * 120)) g.run('nmSet(false)'); if (s === Math.round(T2 * 120)) g.run('nmSet(true)'); step(g, { x: Math.sin(a + (t > 3 ? 3 : 0)), y: Math.cos(a + (t > 3 ? 3 : 0)), rs: t > ask && t < ask + 0.5 ? UP : REST }); } const e = JSON.parse(g.run('JSON.stringify([NM.who, ctl.state, !!NM.b, pl.grounded, playerBody.translation().y])')); F[e.slice(0, 4).join('/')] = (F[e.slice(0, 4).join('/')] || 0) + 1; } catch (e) { err++; console.log(String(e.stack).slice(0, 300)); } }
  console.log('the row there and back at 60 random moments (half while a shot is asked for): errors', err, 'ends', JSON.stringify(F));
})();
