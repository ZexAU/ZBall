// common.js: my own harness for the two versions. ROOT folders: ../../../build and ../../../before (or env BUILD, BEFORE)
'use strict';
const fs = require('fs'), path = require('path');
const HOME = path.join(__dirname, '../../..'), ROOTS = { build: process.env.BUILD || path.join(HOME, 'build'), before: process.env.BEFORE || path.join(HOME, 'before') };
async function game(which, o = {}) {
  const R = ROOTS[which], { createContext, bootFiles } = require(path.join(R, 'sim/context.js'));
  const man = fs.readFileSync(path.join(R, 'src/boot.js'), 'utf8').match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  const g = await createContext({ seed: o.seed || 5, log: true, logMax: 400, files: [...bootFiles().slice(0, -1), ...man, 'main'] });
  g.run('var __manVisit = true; nmStart(); camYaw = isoYawTarget = 0;');
  g.ctx.__see = null;
  g.run(`__see = () => { const F = NM.F, p = playerBody.translation(), b = ballBody.translation(), v = ballBody.linvel(), pd = ctl.pending, nm = nmMeter();
    const J = {}; for (const n of ['P0','nb','head']) J[n] = [F[n].x, F[n].y, F[n].z]; for (const n of ['hip','knee','ank','heel','ball','tip','sh','el','wr','hd']) for (const s of [1,-1]) J[n+s] = [F[n][s].x, F[n][s].y, F[n][s].z];
    return JSON.stringify({ t: simTime, x: p.x, y: p.y, z: p.z, vx: pl.vx, vy: pl.vy, vz: pl.vz, yaw: pl.yaw, g: pl.grounded, st: ctl.state, who: NM.who, his: !!NM.b, has: !!NM.b && nmHas(), pend: pd ? pd.finish || pd.kind : pl.finGather ? 'gather' : null,
      bar: nm !== null ? nm : pd && pd.kind === 'shot' && !pd.finish && pd.held && pd.meter !== undefined ? pd.meter : null, b: [b.x,b.y,b.z], bv: [v.x,v.y,v.z], hand: stance.hand, mode: stance.mode, down: NM.m.foot.map(f=>f.down), J }); }`);
  const REST = { x: 0, y: 0, m: 0 }, UP = { x: 0, y: 1, m: 1 };
  const step = pad => { g.ctx.__pad = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: REST, ...pad }; g.run('applyControl(__pad, simTime * 1000); stepOnce(1 / P.hz);'); };
  const place = (x, z, yaw) => g.run(`ctl.pending = null; pl.finGather = null; pl.shotLand = null; pl.dunkGrip = null; pl.recoverT = 0; Object.assign(stickShot, newStickShot()); setState('free', 'test'); ctl.buffer = null; ctl.incoming = null; ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); for (const k in pl) if (!(k in newPl())) delete pl[k]; ctl.lastRelease = null; ctl.hit = null; ctl.hsm = ctl.rsm = null; Object.assign(stance, { focusYaw: null, top: 0, mode: 'jog' }); if (CTX.att.fat && typeof fatReset === 'function') fatReset(); nmReset({ x: ${x}, z: ${z}, yaw: ${yaw}, ball: true }); window.__log.add('TEST', 'SCENE');`);
  const log = () => { const L = g.run('window.__log.lines().slice()'); let k = -1; L.forEach((l, i) => { if (/ SCENE$/.test(l)) k = i; }); return Array.from(L).slice(k + 1); };
  return { g, run: c => g.run(c), see: () => JSON.parse(g.run('__see()')), step, place, log, REST, UP };
}
const rng = s => () => { s = (s + 0x9E3779B9) | 0; let t = s ^ s >>> 16; t = Math.imul(t, 0x21F0AAAD); t ^= t >>> 15; t = Math.imul(t, 0x735A2D97); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
const q = (a, p) => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(p * b.length))] : NaN; };
const row = (a, d = 3) => `min ${q(a, 0).toFixed(d)} | 5% ${q(a, .05).toFixed(d)} | mid ${q(a, .5).toFixed(d)} | 95% ${q(a, .95).toFixed(d)} | max ${q(a, 1).toFixed(d)}`;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const count = a => JSON.stringify(a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}));
module.exports = { game, rng, q, row, dist, wrap, count, ROOTS };
