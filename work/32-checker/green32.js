// The same hold of the stick, him and today's man, at random moments of the dribble. Own code (only sim/context.js of the version is used).
// node green32.js REPO MODE N OUT [holds]   MODE: stand | jog | back (asked within 0.8 s after the stick is thrown right back) | button
'use strict';
const path = require('path'), fs = require('fs'), [, , REPO, MODE, N_, OUT, H_] = process.argv, N = +N_;
const { createContext, bootFiles } = require(path.join(REPO, 'sim/context')), boot = fs.readFileSync(path.join(REPO, 'src/boot.js'), 'utf8');
const MAN = boot.match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
let seed = 20261224 + MODE.length * 7919; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
const HOLDS = MODE === 'button' ? [0.1] : (H_ || '0.42,0.46,0.5,0.54,0.58').split(',').map(Number);
(async () => {
  const g = await createContext({ seed: 32, log: true, files: [...bootFiles().slice(0, -1), ...MAN, 'main'] });
  g.run('var __manVisit = true; nmStart(); camYaw = isoYawTarget = 0;');
  g.run(`var __gr = []; { const o = gradeMeter; gradeMeter = function (m, how, start) { o.apply(null, arguments); __gr.push({ m, how, r: nextShot && nextShot.meter ? nextShot.meter.result : '?', q: nextShot ? nextShot.q : null, t: simTime }); }; }
    var __rq = null; { const o = releaseShotSpy => 0; }`);
  const out = [];
  for (const hold of HOLDS) for (let i = 0; i < N; i++) {
    // one drawn case, played by both men
    const c = { x: (+process.env.X0 || -1) + (+process.env.XW || 6) * rnd(), z: -4 + 8 * rnd(), yaw: rnd() * 6.2832, a: rnd() * 6.2832, T: 1 + 1.5 * rnd(), since: 0.8 * rnd(), hold };
    for (const who of ['today', 'him']) {
      g.run(`ctl.pending = null; pl.finGather = null; pl.dunkGrip = null; ctl.lastRelease = null; ctl.cooldown = 0; ctl.incoming = null; ctl.buffer = null; nextShot = null; Object.assign(stickShot, newStickShot()); setState('free', 'x'); ballBody.setLinvel({x:0,y:0,z:0}, true); P.newMan = 1; nmReset({ x: ${c.x}, z: ${c.z}, yaw: ${c.yaw}, ball: true }); ${who === 'today' ? 'nmSet(false);' : ''} __gr.length = 0;`);
      const mk0 = g.run('score.makes'); const T0 = Math.round(c.T * 120), up = T0 + Math.round(hold * 120), flip = MODE === 'back' ? T0 - Math.round(c.since * 120) : 1e9; let where = null, leave = null, fin = false, v = 0, mode = '';
      let miss = null;
      for (let s = 0; s < T0 + 480; s++) {
        const go = MODE === 'stand' || MODE === 'button' && i % 2 ? 0 : s > up + 30 ? 0 : s >= flip ? -1 : 1;
        if (s === T0) { const q = JSON.parse(g.run(`JSON.stringify({ w: ${who === 'today'} ? ctl.phase : NM.b ? NM.b.state + (NM.b.state === 'hand' && NM.b.vy < -0.5 ? ' down' : '') : 'none', st: ctl.state, v: Math.hypot(pl.vx, pl.vz), mode: NM.m.mode, ph: ctl.phase, })`)); where = q.w; v = q.v; mode = q.mode; if (q.st !== 'dribble') { miss = q.st; break; } }
        const on = s >= T0 && s < up, btn = MODE === 'button';
        g.ctx.__pad = { x: go * Math.sin(c.a), y: go * Math.cos(c.a), sprint: false, protect: false, jump: false, shoot: btn && s === T0, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: !btn && on ? { x: 0, y: 1, m: 1 } : { x: 0, y: 0, m: 0 } };
        g.run('applyControl(__pad, simTime * 1000); stepOnce(1 / P.hz);');
        if (s < T0) continue;
        if (g.run('!!(pl.finGather || ctl.pending && ctl.pending.finish)')) fin = true;
        if (g.run('ctl.state') === 'free') { leave = (s + 1 - T0) / 120; if (s > up && !process.env.MAKE) break; }
        if (leave !== null && s > up + (process.env.MAKE ? 240 : 12)) break;
      }
      const G = JSON.parse(g.run('JSON.stringify(__gr)'));
      out.push({ hold, i, who, where, v: +v.toFixed(2), mode, leave, fin, miss, mk: g.run('score.makes') - mk0, n: G.length, r: G[0] && G[0].r, m: G[0] && G[0].m });
    }
  }
  fs.writeFileSync(OUT, out.map(o => JSON.stringify(o)).join('\n') + '\n');
  const med = a => a.sort((x, y) => x - y)[a.length >> 1], pc = (a, p) => a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))];
  for (const hold of HOLDS) for (const who of ['today', 'him']) { const A = out.filter(o => o.hold === hold && o.who === who && !o.fin && !o.miss), L = A.map(o => o.leave === null ? 99 : o.leave), ms = A.map(o => o.m); console.log(path.basename(REPO), MODE, hold, who.padEnd(5), 'n', A.length, 'finish', out.filter(o => o.hold === hold && o.who === who && o.fin).length, 'no ball', out.filter(o => o.hold === hold && o.who === who && o.miss).length, 'green', A.filter(o => o.r === 'green').length, 'not one grade', A.filter(o => o.n !== 1).length, 'meter', MODE === 'button' ? '-' : Math.min(...ms).toFixed(3) + '-' + Math.max(...ms).toFixed(3), 'leave med', med(L).toFixed(2), 'p90', pc(L, .9).toFixed(2), 'max', Math.max(...L).toFixed(2), 'went in', A.filter(o => o.mk).length, 'over 1 s', L.filter(x => x > 1).length); }
})().catch(e => { console.error(e); process.exit(1); });
