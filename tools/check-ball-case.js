// check-ball-case.js [SEED]: the staged case for placeSee (round 3, job 5). Two bots a side, half court. After every check ball: when the bot with the ball first chooses,
// how far off he takes his man to be, how far he really is, and what he does first. Run once with the switch off and once on.
'use strict';
const { createContext } = require('../sim/context'), seed = +process.argv[2] || 31;
(async () => {
  for (const on of [0, 1]) {
    const g = await createContext({ seed, logMax: 1e6, settings: { placeSee: on, mateOn: true, defOn: true, rulesMode: 'half', gameMinutes: 2, explore: 0, oppIQ: 100, foulsOn: false } });
    const rows = JSON.parse(g.run(`(() => { teamSizeSet(2); watchSet(true, true); __reseed(); const out = []; let at = null, chosen = false;
      const _p = window.rulesPlaceYou; window.rulesPlaceYou = function () { _p.apply(this, arguments); at = simTime; chosen = false; };
      const _d = Bot.prototype.decide; Bot.prototype.decide = function (V) { const r = _d.apply(this, arguments); if (at !== null && !chosen) { chosen = true; const t = defBody.translation(); out.push([simTime - at, V.dDef, Math.hypot(t.x - V.p.x, t.z - V.p.z), this.choice && this.choice.k]); } return r; };
      const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; while (rules.phase !== 'over' && simTime < 600) window.__demo.play(1, pad); return JSON.stringify(out); })()`));
    console.log('\nplaceSee ' + on + ': ' + rows.length + ' check balls, seed ' + seed + '\n\n| check ball | first choice after | takes his man to be | his man is | chooses |\n|---|---|---|---|---|');
    rows.slice(0, 12).forEach((r, i) => console.log('| ' + (i + 1) + ' | ' + r[0].toFixed(2) + ' s | ' + r[1].toFixed(1) + ' m | ' + r[2].toFixed(1) + ' m | ' + r[3] + ' |'));
    console.log('\nmisjudged by more than 0.5 m: ' + rows.filter(r => Math.abs(r[1] - r[2]) > 0.5).length + ' of ' + rows.length + '; shoots first: ' + rows.filter(r => r[3] === 'shoot').length);
  }
})();
