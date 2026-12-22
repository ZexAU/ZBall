// felt-steps.js: round 3, job 6 part b. "they really love their 1-2 slow step leading into shots" (CJ, 22 Dec). Plays bot games and,
// for every shot by a bot, looks back from the moment he leaves the floor: how fast he was running, how he slowed, and how long the
// last two steps (the gather, src/finishing.js) took. Watches only; changes nothing.
//   node tools/felt-steps.js OUT.json [--size 2|5] [--seeds 31,32,33,34] [--set key=value,...] [--minutes 10]
'use strict';
const fs = require('fs'), path = require('path');
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const JS = (size, mode) => `(() => {
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : "teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"} P.explore = 0; P.oppIQ = 100; __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, hist = [], out = []; let done = null;
  while (rules.phase !== 'over' && simTime < 3600) {
    const g0 = pl.finGather; D.play(1, pad);
    const id = CTX.att && CTX.att.id, p = playerBody.translation(), H = goalFor(p.x), d = Math.hypot(H.x - p.x, H.z - p.z), v = Math.hypot(pl.vx, pl.vz), pd = ctl.pending, g = pl.finGather;
    hist.push({ t: simTime, id, v, d, st: ctl.state, y: pl.yaw, sh: !!(pd && pd.kind === 'shot'), in: g ? g.t : null, dur: g ? g.dur : null, gr: pl.grounded, to: pl.turnAim != null, ge: g ? g.closing0 : null, c: Object.values(contact.pairs).some(k => k.on && (k.a === 'you' || k.b === 'you')), rv: hist.length ? Math.hypot(p.x - hist[hist.length - 1].px, p.z - hist[hist.length - 1].pz) * P.hz : 0, px: p.x, pz: p.z });
    if (hist.length > 260) hist.shift();
    if (pd && pd.kind === 'shot' && !pl.grounded && pd !== done) { done = pd;
      const n = hist.length, mine = hist.filter(h => h.id === id), last = mine.filter(h => h.gr), T = last.length ? last[last.length - 1].t : simTime;
      if (pl.takeoff > simTime - 0.05 && last.length) {
        const w = mine.filter(h => h.t > T - 1.2 && h.t <= T), gg = w.filter(h => h.dur !== null && h.in >= 0), pre = gg.length ? gg[0] : last[last.length - 1];
        const at = s => { const q = w.filter(h => h.t <= T - s); return q.length ? q[q.length - 1].v : null; };
        let still = 0; for (let i = w.length - 1; i >= 0 && w[i].v < 2.5; i--) still += 1 / P.hz;
        out.push({ t: simTime, id, kind: pd.finish || pd.shotType, oop: !!pd.oop, d, dur: gg.length ? pre.dur : 0, vin: pre.v, vout: last[last.length - 1].v, vmax: Math.max(...w.map(h => h.v)), curve: [1.0, .8, .6, .5, .4, .3, .2, .1, 0].map(at), slow: still, carry: v, touch: gg.filter(h => h.c).length / P.hz, moved: gg.length ? gg.reduce((n, h) => n + h.rv, 0) / P.hz : 0, wanted: gg.reduce((n, h) => n + h.v, 0) / P.hz, str: P.plStrength ?? null,
          hold: (() => { let k = 0; for (let i = w.length - 1; i >= 0 && w[i].st === 'held'; i--) k++; return k / P.hz; })(), own: mine.length / P.hz });
      }
    }
  }
  return JSON.stringify({ shots: out, sim: simTime, box: rules.box });
})()`;
if (!isMainThread) (async () => {
  const { createContext } = require('../sim/context'), { size, seed, sets, minutes } = workerData, mode = size === 5 ? 'full' : 'half';
  const g = await createContext({ seed, log: false, settings: { ...(size === 5 ? { fiveOn: 1 } : {}), mateOn: true, defOn: true, rulesMode: mode, gameMinutes: minutes, explore: 0, oppIQ: 100, foulsOn: false, ...sets } });
  parentPort.postMessage({ seed, ...JSON.parse(g.run(JS(size, mode))) });
})();
else (async () => {
  const size = +arg('--size', 2), seeds = arg('--seeds', '31,32,33,34').split(',').map(Number), sets = {}; for (const kv of arg('--set', '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); sets[k] = isNaN(+v) ? v : +v; }
  const res = [], queue = [...seeds], one = () => new Promise((ok, no) => { const s = queue.shift(); if (s === undefined) return ok(); const w = new Worker(__filename, { workerData: { size, seed: s, sets, minutes: +arg('--minutes', 10) } }); w.on('message', m => res.push(m)); w.on('error', no); w.on('exit', () => one().then(ok, no)); });
  await Promise.all([1, 2, 3, 4].map(one));
  fs.writeFileSync(process.argv[2], JSON.stringify({ size, sets, games: res.sort((a, b) => a.seed - b.seed) }));
  console.log(process.argv[2], 'games', res.length, 'shots', res.reduce((n, g) => n + g.shots.length, 0));
})();
