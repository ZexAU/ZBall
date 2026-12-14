// snapshot-check.js: the online snapshot must draw. A bot game (2v2, rules on) plays on a host; every few steps of a
// shot, a dunk or layup, a pass or a planted pivot foot, the host's snapshot is built the way netHostTick builds it,
// sent through JSON like the wire does, and put into a second copy of the game that plays the guest (netOnData), which
// then draws a frame (netGuestFrame + frame). Any error fails. This is the class of bug check:online found only after
// #224 (the guest read pd.move.marks of a move the snapshot had stripped to { dur }); it needs no browser, so it runs in
// npm run check for every PR, whether or not the PR touched net.js.
//   node tools/snapshot-check.js [--seeds 2] [--minutes 1.5]
'use strict';
const { Sim } = require('../sim/sim');
const { BotController } = require('../sim/controllers');
const { createContext } = require('../sim/context');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : d; };
const SEEDS = arg('--seeds', 2), MIN = arg('--minutes', 1.5);
const MOMENT = 'ctl.pending ? ctl.pending.kind + (ctl.pending.finish ? "/" + ctl.pending.finish : "") : (ctl.pivot && ctl.pivot.foot ? "pivot" : (!pl.grounded ? "air" : ""))';
const SNAP = '(() => { let o; net.role = "host"; net.link = { send: s => { o = JSON.stringify(s); } }; net.snapT = 1; netHostTick(1); net.link = null; net.role = "off"; return o; })()';
(async () => {
  const kinds = {}, errs = new Map(); let frames = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const S = { rulesMode: 'half', gameMinutes: MIN, mateOn: true, teamSize: 2 };
    const sim = await Sim.create({ seed, settings: S, log: false });
    sim.run('teamSizeSet(2)'); sim.run('rulesStart()');
    sim.setController('home', new BotController({ name: 'Home bot' })); sim.setController('away', new BotController({ name: 'Away bot' }));
    const guest = await createContext({ seed, log: false, settings: S });
    guest.run('teamSizeSet(2); net.role = "guest"; net.rx = null; net.rxGap = 1 / 30;');
    for (let i = 0, end = MIN * 60 * 120; i < end; i += 3) {
      sim.step(3);
      const k = sim.run(MOMENT);
      if (!k || (i / 3) % 2) continue;                    // every 6th step while something is going on
      const snap = sim.run(SNAP);
      if (!snap) continue;
      kinds[k] = (kinds[k] || 0) + 1;
      try { guest.run(`(() => { netOnData(${snap}); netGuestFrame(); frame(performance.now()); })()`); frames++; }
      catch (e) { const m = k + ': ' + String(e.message).split('\n')[0]; errs.set(m, (errs.get(m) || 0) + 1); }
    }
  }
  console.log('snapshot check: ' + frames + ' guest frames drawn from host snapshots (' + Object.entries(kinds).map(([k, n]) => k + ' ' + n).join(', ') + ')');
  for (const [m, n] of errs) console.log('FAIL: guest frame threw (' + n + 'x) in ' + m);
  const need = ['shot', 'shot/dunk'].filter(k => !kinds[k]);   // the moments that matter must have been sampled
  if (need.length) console.log('FAIL: no ' + need.join(' or ') + ' moment was sampled; the check proves nothing');
  if (errs.size || need.length) { console.log('Snapshot check failed'); process.exit(1); }
  console.log('Snapshot check passed');
})().catch(e => { console.error(e); process.exit(1); });
