// samestick.js ROOT SIZE SEED MIN: at every step a bot looks, asks seeBall with lookStill 0 and 1 from the same state. Does the stick differ, and for whom?
'use strict';
const path = require('path'), [ROOT, SIZE, SEED, MIN] = process.argv.slice(2), { createContext } = require(path.resolve(ROOT, 'sim/context')), five = SIZE === '5';
(async () => { const g = await createContext({ seed: +SEED, logMax: 500, settings: { fiveOn: five ? 1 : 0, mateOn: SIZE !== '1', defOn: true, rulesMode: five ? 'full' : 'half', gameMinutes: +MIN, explore: 0, oppIQ: 100 } });
  console.log(SIZE + 'v' + SIZE, 'seed', SEED, g.run(`(() => { ${five ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'half'; teamSizeSet(${SIZE}); watchSet(true, true);`} __reseed(); const o = {}, sb = Bot.prototype.seeBall;
    const add = (k, f) => { const c = o[k] = o[k] || { looks: 0, steps: 0, differ: 0, still_stick: 0, ids: {} }; f(c); };
    Bot.prototype.seeBall = function (now) { P.lookStill = 1; const a = sb.call(this, now); if (!a || !this.got.wait) return a; P.lookStill = 0; const b = sb.call(this, now); P.lookStill = 1;
      const G = this.got, k = (G.v < 1 ? 'standing' : G.v <= 2.5 ? 'slow' : 'run') + (G.v > 2.5 ? '' : guardedFrom() ? ', guard within 4 m' : ', guard not within 4 m');
      add(k, c => { c.steps++; if (!c.ids[G.n]) { c.ids[G.n] = 1; c.looks++; } if (JSON.stringify(a) !== JSON.stringify(b)) c.differ++; if (Math.hypot(a.x, a.y) > 0) c.still_stick++; }); return a; };
    const Z = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; let n = 0; while (rules.phase !== 'over' && n++ < 200000) window.__demo.play(1, Z); for (const k in o) delete o[k].ids; return JSON.stringify(o); })()`)); })();
