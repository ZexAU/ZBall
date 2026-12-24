// the duel in Node. const { duel, run } = require('./lib'): duel(GAME, { seed, way, newMan, ... }) -> g; run(g, secs)
'use strict';
const path = require('path'), fs = require('fs');
exports.duel = async (GAME, o = {}) => {
  const { createContext, bootFiles, ROOT } = require(path.resolve(GAME, 'sim/context.js')), m = fs.readFileSync(path.join(ROOT, 'src/boot.js'), 'utf8').match(/MAN_FILES = \[([\s\S]*?)\]/), MAN = m[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  const g = await createContext({ seed: o.seed || 1, log: !!o.log, files: [...bootFiles().slice(0, -1), ...MAN, 'main'] });
  g.run('var __manVisit = true; nmStart(); camYaw = isoYawTarget = 0;'); if (o.newMan === 0) g.run('P.newMan = 0; NM = null;');
  if (o.pre) g.run(o.pre); g.run(`H1.ctrl = '${o.ctrl || 'bot'}'; A1.ctrl = 'bot'; duelStart(${JSON.stringify(o.duel || {})});`);
  g.ctx.__pad = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: { x: 0, y: 0, m: 0 } }; g.PAD = { ...g.ctx.__pad }; return g;
};
exports.step = (g, pad) => { if (pad) g.ctx.__pad = { ...g.PAD, ...pad }; g.run('controlFrame(__pad, simTime * 1000); stepOnce(1 / P.hz);'); };
