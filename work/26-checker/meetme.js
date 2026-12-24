// node meetme.js GAME CLEANMAIN: my own meetings (way a, told and not told, and today) and the knock on clean main. No file of the researcher's was open.
'use strict';
const path = require('path'), fs = require('fs'), G = path.resolve(process.argv[2]), M = path.resolve(process.argv[3]);
const make = async (root, seed) => { const { createContext, bootFiles } = require(root + '/sim/context.js'), MAN = fs.readFileSync(root + '/src/boot.js', 'utf8').match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1)); const g = await createContext({ seed, log: false, files: [...bootFiles().slice(0, -1), ...MAN, 'main'] }); g.run('var __manVisit = true; nmStart(); camYaw = isoYawTarget = 0;'); return g; };
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], N3 = ['told', 'not', 'today'];
(async () => {
  for (const kind of ['stand', 'both']) for (const w of N3) { const R = [], g = await make(G, 5); if (w === 'today') g.run('P.newMan = 0; NM = null;');
    g.run(`H1.ctrl = 'pad'; A1.ctrl = 'bot'; duelStart(${JSON.stringify({ way: w === 'today' ? 'today' : 'a', only: 'home', swap: false, tell: w !== 'not' })}); var __g = { x: 0, y: 0 }; A1.bot.defence = () => ({ ...BOT_NEUTRAL, ...__g }); A1.bot.guardNow = A1.bot.defence;`);
    for (const D of [2.6, 3.0, 3.4]) for (const off of [-0.12, -0.04, 0.04, 0.12]) {
      const r = JSON.parse(g.run(`(() => { duelPlace(); const x = -2, gx = x + ${D}, z = 0, oz = ${off};
        playerBody.setTranslation({ x, y: PLFEET, z }, true); playerBody.setNextKinematicTranslation({ x, y: PLFEET, z }); pl.yaw = Math.PI / 2; ballBody.setTranslation({ x: x + 0.3, y: 1, z }, true);
        defBody.setTranslation({ x: gx, y: FEET, z: oz }, true); defBody.setNextKinematicTranslation({ x: gx, y: FEET, z: oz }); Object.assign(def, { px: gx, pz: oz, yaw: -Math.PI / 2, pyaw: -Math.PI / 2, hist: [] });
        if (nmOn()) nmReset({ x, z, yaw: Math.PI / 2, ball: true }); gmMake(gx, oz, -Math.PI / 2); DUEL.phase = 'live'; DUEL.s.t0 = simTime; let hit = -1, px, qx, o = [], near = 9;
        for (let i = 0; i < 480; i++) { __g = ${kind === 'both' ? "{ x: -1, y: 0 }" : "{ x: 0, y: 0 }"}; DUEL.s.end = null; DUEL.s.loose = 0; controlFrame({ ...BOT_NEUTRAL, x: 1, y: 0 }, simTime * 1000); stepOnce(1 / P.hz);
          const p = playerBody.translation(), t = defBody.translation(), R = Math.hypot(p.x - t.x, p.z - t.z); near = Math.min(near, R); if (hit < 0 && Object.values(contact.pairs).some(c => c.on)) { hit = i; px = p.x; qx = t.x; }
          if (hit >= 0 && (i === hit || i === hit + 36 || i === hit + 120)) o.push([Math.hypot(pl.vx, pl.vz), Math.hypot(def.vx, def.vz)]); if (hit >= 0 && i === hit + 120) return JSON.stringify({ o, on: p.x - px, gon: t.x - qx, near }); if (DUEL.phase !== 'live') return JSON.stringify({ fail: DUEL.s.end }); }
        return JSON.stringify({ fail: 'no hit' }); })()`)); R.push(r); }
    const ok = R.filter(r => !r.fail), q = f => med(ok.map(f)).toFixed(2); console.log(kind, w, ok.length + '/' + R.length, 'ball man', [0, 1, 2].map(i => q(r => r.o[i][0])).join(' '), '| guard', [0, 1, 2].map(i => q(r => r.o[i][1])).join(' '), '| on', q(r => r.on), 'guard on', q(r => r.gon), 'nearest', Math.min(...ok.map(r => r.near)).toFixed(2), R.filter(r => r.fail).map(r => r.fail).join()); }
  for (const nm of [1, 0]) { const g = await make(M, 3); if (!nm) g.run('nmSet(false)');   // clean main: a knock of 4.85 m/s given inside the step, as a poke is
    console.log('knock on clean main,', nm ? 'new man' : "today's man", g.run(`(() => { let k = false; const f = stepPdef; stepPdef = dt => { f(dt); if (k) { k = false; ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); const s = 4.85 * P.ballMass; knockLoose({ x: s, y: 0, z: 0 }, 'my knock', { by: null }); } }; const go = () => { applyControl({ ...BOT_NEUTRAL }, simTime * 1000); stepOnce(1 / P.hz); }; for (let i = 0; i < 200 || ctl.phase !== 'hand'; i++) go(); k = true; go(); const a = ballBody.linvel(), s1 = a.x; go(); const b = ballBody.linvel(); return 'speed along the knock after the step ' + s1.toFixed(2) + ', after the next ' + b.x.toFixed(2) + ', state ' + ctl.state; })()`)); }
})();
