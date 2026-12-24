// The checker's own harness (28-checker). BUILD = folder of the build. Shares only the game's sim/context.js with the Agent's tool.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const BUILD = process.env.BUILD || '/home/user/build', { createContext, bootFiles } = require(BUILD + '/sim/context');
const rng = seed => { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
async function visit(seed = 1, cam) {
  const src = fs.readFileSync(BUILD + '/src/boot.js', 'utf8'), MF = src.match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  const g = await createContext({ seed, log: true, files: [...bootFiles().slice(0, -1), ...MF, 'main'] });
  g.run('var __manVisit = true; nmStart();' + (cam === undefined ? '' : `camYaw = isoYawTarget = ${cam};`)); return g;
}
// A5's own files at 88ad46a. maths: 'game' = the build's sines, 'node' = Math's own
function a5(maths) {
  const M = maths === 'node' ? Math : require(BUILD + '/src/newman/maths.js'), t = f => execFileSync('git', ['show', '88ad46a:tools/motion-oneshot/man-a/' + f], { cwd: BUILD, maxBuffer: 1 << 28, encoding: 'utf8' });
  let src = ['pool.js', 'pool-ball.js', 'arms.js', 'man.js', 'ball.js'].map(t).join('\n');
  // 'game': the two cubes of ball.js written out as the build has them (x ** 3 differs in the last digit, 1e-16, and with the ball that grows to a centimetre in 7 to 19 s; 'raw' leaves them)
  if (maths === 'game') { const n = src.length; src = src.replace('((T + t) ** 3 - T ** 3)', '((T + t) * (T + t) * (T + t) - T * T * T)').replace('(h3 ** 3 - p.T ** 3)', '(h3 * h3 * h3 - p.T * p.T * p.T)'); if (src.length === n) throw new Error('cubes not found'); }
  return new Function('Math', 'module', src + '\nreturn { Man, Ball: BallOf(Man) };')(M, undefined);
}
const REST = { x: 0, y: 0, m: 0 }, PAD = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: REST };
const step = (g, pad) => { g.ctx.__pad = { ...PAD, ...pad }; g.run('applyControl(__pad, Math.round(simTime * 1000)); stepOnce(1 / P.hz);'); };
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; };
const q = (a, p) => { const b = a.filter(v => v !== null && !Number.isNaN(v)).sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(p * b.length))] : NaN; };
// what is drawn of him this step, and who has him
const GRAB = `(() => { const F = NM.F, o = {}; for (const n of ['P0','nb','head']) o[n] = [F[n].x, F[n].y, F[n].z]; for (const n of ['hip','knee','ank','heel','ball','tip','sh','el','wr','hd']) for (const s of [1,-1]) o[n + s] = [F[n][s].x, F[n][s].y, F[n][s].z]; const b = ballBody.translation(), p = playerBody.translation();
 return JSON.stringify({ t: simTime, who: NM.who, his: !!NM.b, bs: NM.b ? NM.b.state : null, st: ctl.state, pend: ctl.pending ? (ctl.pending.finish || ctl.pending.kind) : pl.finGather ? 'gather' : null, mode: stance.mode, g: pl.grounded, down: NM.m ? NM.m.foot.map(f => +f.down) : null, pf: ANIM.player.pf ? ANIM.player.pf.map(f => +(f.st === 'plant')) : null, b: [b.x,b.y,b.z], p: [p.x,p.y,p.z], v: [pl.vx, pl.vz], J: o }); })()`;
const grab = g => JSON.parse(g.run(GRAB)), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
module.exports = { BUILD, rng, visit, a5, step, PAD, REST, arg, q, grab, dist };
