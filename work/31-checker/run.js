// node run.js GAME out.json '{"way":"a","newMan":1,"seed":1,"secs":600,"off":"plain"|null,"def":"l2"|null,"gap":1.4,"both":false,"duel":{}}'
// off given, both false: I attack as blue against the bot guard. def given: I guard as blue against the game copy's bot attacker (duelBot) or, with off too, against my own attacker. both: my attacker for both colours, bot guards, sides changed
'use strict';
const path = require('path'), fs = require('fs'), G = path.resolve(process.argv[2]), out = process.argv[3], o = { seed: 1, secs: 60, gap: 1.4, ...JSON.parse(process.argv[4]) };
(async () => {
  const { createContext, bootFiles } = require(G + '/sim/context.js'), MAN = fs.readFileSync(G + '/src/boot.js', 'utf8').match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  const g = await createContext({ seed: o.seed, log: false, files: [...bootFiles().slice(0, -1), ...MAN, 'main'] }), t0 = process.cpuUsage().user;
  g.run('var __manVisit = true; nmStart(); camYaw = isoYawTarget = 0;'); if (o.newMan === 0) g.run('P.newMan = 0; NM = null;'); g.run(fs.readFileSync(path.join(__dirname, 'sticks.js'), 'utf8'));
  const me = !o.both && (o.off || o.def), only = o.both || !me ? null : o.def ? 'away' : 'home';
  if (o.pre) g.run(o.pre); g.run(`H1.ctrl = '${me ? 'pad' : 'bot'}'; A1.ctrl = 'bot'; duelStart(${JSON.stringify({ way: o.way, swap: !only, only, ...(o.duel || {}) })});`);
  if (o.both || o.def && o.off) g.run(`duelBot = () => CK.off('${o.off}');`);
  const pad = o.def ? `CK.def('${o.def}', ${o.gap})` : o.off && !o.both ? `CK.off('${o.off}')` : 'BOT_NEUTRAL', N = Math.round(o.secs * g.run('P.hz'));
  g.run(`var __go = n => { for (let i = 0; i < n; i++) { controlFrame(${pad}, simTime * 1000); stepOnce(1 / P.hz); CK.count(); } }`); g.run(`__go(${N})`);
  const rows = JSON.parse(g.run('JSON.stringify(CK.rows)')); fs.writeFileSync(out, JSON.stringify({ o, rows })); const f = k => rows.filter(k).length, pc = x => (100 * x / rows.length).toFixed(0) + '%', sh = rows.filter(r => r.shot).map(r => r.shot.R).sort((a, b) => a - b);
  console.log(JSON.stringify(o), rows.length, 'by', pc(f(r => r.by)), 'theirs', pc(f(r => r.theirs)), 'by25', pc(f(r => r.by25)), 'byFirst', pc(f(r => r.byFirst)), 'loose', pc(f(r => r.loose)), 'taken', pc(f(r => r.end === 'taken')), 'made', pc(f(r => r.end === 'made')), 'gapshot', sh.length ? sh[sh.length >> 1].toFixed(2) : '-', 'cpu', ((process.cpuUsage().user - t0) / 1e6).toFixed(0));
})();
