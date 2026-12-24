// Ten minutes of random pad in Practice through the game's own frame() at 60: every stick and button, taps and holds, jumps, L2, R2, Square, O, Select (reset), the row in the pause menu now and then.
//   node pad.js --seed 1 [--mins 10] [--reset 0.01]
'use strict';
const { visit, rng, PAD, arg, dist } = require('./lib');
(async () => {
  const seed = +arg('--seed', 1), MINS = +arg('--mins', 10), RP = +arg('--reset', 0.01), g = await visit(seed), r = rng(5150 + seed), FPS = 60; let clock = 1e6; g.ctx.__c = () => clock;
  g.run(`renderer.render = () => {}; Object.defineProperty(performance, 'now', { value: () => __c(), configurable: true }); if (gameMenu.close) gameMenu.close(); last = __c(); acc = 0; input.sample = () => __p;`);
  if (process.argv.includes('--today')) g.run('nmSet(false)');
  const n = {}, bad = [], stuck = []; let P = { ...PAD }, until = 0, lastMan = 0, lastMove = 0, freeSince = 0, pos = [0, 0], errs = 0, on = !process.argv.includes('--today'), prev = null, leaps = [], best = 0, resets = 0, noBall = 0;
  const say = (k, t, o) => { n[k] = (n[k] || 0) + 1; if (n[k] <= 4) bad.push(`${k} at ${t.toFixed(2)} s: ${o}`); };
  for (let f = 0; f < MINS * 60 * FPS; f++) {
    const t = f / FPS; let tap = {};
    if (t >= until) { until = t + 0.08 + (r() < 0.3 ? 0.2 : 1.2) * r(); const a = r() * 6.2832, l = r() < 0.2 ? 0 : r() < 0.3 ? r() : 1, w = r(); P = { ...PAD, x: l * Math.sin(a), y: l * Math.cos(a), sprint: r() < 0.25, protect: r() < 0.2, rs: r() < 0.25 ? { x: (r() - 0.5) * 0.4, y: 1, m: 1 } : { x: 0, y: 0, m: 0 } };
      tap = { jump: r() < 0.25, shoot: r() < 0.08, pass: r() < 0.08, lob: r() < 0.04, bounce: r() < 0.04, dribble: r() < 0.05, reset: r() < RP }; if (tap.reset) resets++;
      // a person goes for a loose ball half of the time, or the hoop
      if (prev && prev.st === 'free' && w < 0.7 || prev && w < 0.25) { const T = prev.st === 'free' ? [prev.b[0], prev.b[2]] : [prev.p[0] < 0 ? -12.2 : 12.2, 0], c = +g.run('camYaw'), dx = T[0] - prev.p[0], dz = T[1] - prev.p[2], d = Math.hypot(dx, dz) || 1; P.x = (dx * Math.cos(c) - dz * Math.sin(c)) / d; P.y = -(dx * Math.sin(c) + dz * Math.cos(c)) / d; }
      if (process.argv.includes('--row') && r() < 0.01) { on = !on; g.run(`nmSet(${on})`); n.rows = (n.rows || 0) + 1; } }
    g.ctx.__p = { ...P, ...tap }; clock += 1000 / FPS;
    let o; try { g.run('frame(__c());'); o = JSON.parse(g.run(`(() => { const b = ballBody.translation(), p = playerBody.translation(), v = ballBody.linvel(), F = NM.F; let fin = true; if (F) for (const k in F) { const q = F[k]; for (const w of q && q.isVector3 ? [q] : q && q[1] && q[1].isVector3 ? [q[1], q[-1]] : []) if (!Number.isFinite(w.x + w.y + w.z)) fin = false; } return JSON.stringify({ fin, who: NM.who, his: !!NM.b, bs: NM.b && NM.b.state, st: ctl.state, pend: ctl.pending ? ctl.pending.finish || ctl.pending.kind : pl.finGather ? 'gather' : null, g: pl.grounded, mode: stance.mode, b: [b.x, b.y, b.z], bv: Math.hypot(v.x, v.y, v.z), p: [p.x, p.y, p.z], P0: F ? [F.P0.x, F.P0.y, F.P0.z] : null, sc: score.makes, W: [WALL_X, WALL_Z], t: simTime }); })()`)); }
    catch (e) { errs++; if (errs < 4) bad.push('ERROR at ' + t.toFixed(2) + ': ' + String(e.stack || e).slice(0, 400)); if (errs > 200) break; continue; }
    const key = o.who + (o.his ? ' ball' : '') + (o.pend ? ' ' + o.pend : ''); n['s ' + key] = (n['s ' + key] || 0) + 1;
    if (!o.fin || !Number.isFinite(o.b[0] + o.p[0])) say('NOT A NUMBER', t, JSON.stringify(o).slice(0, 200));
    if (Math.abs(o.p[0]) > o.W[0] || Math.abs(o.p[2]) > o.W[1] || o.p[1] < 0.5 || o.p[1] > 4) say('MAN OUT', t, o.p.map(v => v.toFixed(2)));
    if (Math.abs(o.b[0]) > o.W[0] + 0.2 || Math.abs(o.b[2]) > o.W[1] + 0.2 || o.b[1] < 0 || o.b[1] > 15) say('BALL OUT', t, o.b.map(v => v.toFixed(2)) + ' ' + o.st + ' ' + key);
    if (on && o.P0 && Math.hypot(o.P0[0] - o.p[0], o.P0[2] - o.p[2]) > 0.8) say('DRAWN AWAY FROM HIS BODY', t, Math.hypot(o.P0[0] - o.p[0], o.P0[2] - o.p[2]).toFixed(2) + ' ' + key);
    if (on && prev && prev.P0 && o.P0 && dist(o.P0, prev.P0) > 0.3) say('HIPS JUMP over 30 cm in a picture', t, dist(o.P0, prev.P0).toFixed(2) + ' ' + key);
    if (prev && dist(o.b, prev.b) > 0.75 && !tap.reset && !P.reset) say('BALL JUMPS over 75 cm in a picture', t, dist(o.b, prev.b).toFixed(2) + ' ' + prev.st + '>' + o.st + ' speed ' + o.bv.toFixed(1) + ' ' + key);
    if (o.who === 'man') lastMan = t; else if (t - lastMan > 4) { say('THE GAME HAS HIS BODY OVER 4 s', t, JSON.stringify({ key, mode: o.mode, g: o.g, st: o.st })); lastMan = t; }
    if (o.st !== 'free') freeSince = t; else if (t - freeSince > 12) { say('BALL LOOSE OVER 12 s', t, 'ball ' + o.b.map(v => v.toFixed(2)) + ' man ' + o.p.map(v => v.toFixed(2)) + ' speed ' + o.bv.toFixed(2)); freeSince = t; }
    if (Math.hypot(P.x, P.y) > 0.5 && dist(o.p, [pos[0], o.p[1], pos[1]]) < 0.15) { if (t - lastMove > 3) { say('STICK HELD, HE DOES NOT MOVE FOR 3 s', t, JSON.stringify({ key, mode: o.mode, p: o.p.map(v => +v.toFixed(2)) })); lastMove = t; } } else { pos = [o.p[0], o.p[2]]; lastMove = t; }
    if (o.his && o.bs !== 'hand') { noBall++; if (noBall > 180) { say('HIS BALL OUT OF HIS HAND OVER 3 s', t, o.bs); noBall = 0; } } else noBall = 0; prev = o;
  }
  console.log(`seed ${seed}, ${MINS} min${process.argv.includes('--row') ? ', with the row' : ''}: errors ${errs}, resets ${resets}, baskets ${prev && prev.sc}\n  pictures: ${JSON.stringify(n)}\n  ${bad.join('\n  ') || 'nothing out of order'}`);
})().catch(e => { console.error(e); process.exit(1); });
