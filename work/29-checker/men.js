// The three men taken out of the published page itself, not from the researcher's files. men()[0..2] = letters H, P, T.
const fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../29-researcher/out/the-sprint-2.html'), 'utf8');
const parts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ctx = vm.createContext({ atob, structuredClone, console: { log() {}, warn() {} } });
vm.runInContext(parts.filter(s => !/const Trial = /.test(s)).map(s => s.replace(/^\s*'use strict';/, '')).join('\n;\n') + '\n;this.men = men;', ctx);
const F = 120, men = ctx.men, by = l => men.find(m => m.name === l);
// run a man over a stick (function of the picture number) and keep every picture as plain numbers
function film(l, stick, n, { ball = false, hand = 1 } = {}) {
  const M = by(l), m = M.make({ x: 0, z: 0, yaw: Math.PI / 2, ball, hand }), out = [];
  for (let i = 0; i < n; i++) {
    const J = M.step(m, stick(i), 1 / F), j = {}; for (const k in J) if (J[k] && J[k].x !== undefined) j[k] = [J[k].x, J[k].y, J[k].z];
    const b = m.ballOf; out.push({ j, headR: J.headR, x: m.x, z: m.z, v: Math.hypot(m.vx, m.vz), gen: !!m.gen, b: b ? [b.x, b.y, b.z] : null, state: b ? b.state : null });
  } return out;
}
module.exports = { film, F, by, men };
