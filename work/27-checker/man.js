// The page's own three men, taken out of the page itself and run without pictures. PAGE: the-sprint.html
const fs = require('fs'), vm = require('vm'), html = fs.readFileSync(process.env.PAGE || __dirname + '/../27-researcher/the-sprint.html', 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ctx = vm.createContext({ atob, console, performance }); for (const c of code) vm.runInContext(c, ctx);
vm.runInContext('this.ManOf = ManOf; this.BallOf = BallOf;', ctx);
const WAYS = { K: 'b', L: 'a', M: '' }, made = {}, DT = 1 / 120;   // letters as written in the page
function get(n) { return made[n] = made[n] || (() => { const Man = ctx.ManOf(WAYS[n]); return { Man, Ball: ctx.BallOf(Man) }; })(); }
function start(n, top, ball, at = {}) {   // the same calls as the page makes
  const M = get(n), man = M.Man.make(Object.assign({ yaw: 0 }, at)); man.last = M.Man.step(man, { x: 0, z: 0 }, DT); man.ballOf = ball ? M.Ball.make(man, man.last) : null;
  return { man, M, step(i) { const b = man.ballOf; if (M.Man.SP) M.Man.SP.top = top * (b ? 0.95 : 1); if (b && i.swap) M.Ball.swap(b); return man.last = b ? M.Ball.go(b, man, i, DT) : M.Man.step(man, i, DT); } };
}
module.exports = { start, DT, get };
