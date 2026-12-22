// felt-jumps.js: round 3, job 6 part c, in bot games. Every jump for a loose ball by anybody: how fast he was going when he left the floor
// and in the air, whether he got the ball, and how far over the line he came down. Watches only; changes nothing.
//   node tools/felt-jumps.js OUT.json [--size 2|5] [--seeds 31,32,33,34] [--set key=value,...]
'use strict';
const fs = require('fs'), { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const JS = size => `(() => {
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : 'teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);'} P.explore = 0; P.oppIQ = 100; __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, S = {}, out = [];
  // feet up, speed and place of anybody, whatever job he has now
  const look = p => p === CTX.att ? { up: !pl.grounded, vx: pl.vx, vz: pl.vz, ...xz(playerBody) } : p === CTX.dfn ? { up: !def.grounded, vx: def.vx, vz: def.vz, ...xz(defBody) } : (h => ({ up: h.jy > 0, vx: h.vx, vz: h.vz, x: h.x, z: h.z }))(p === CTX.off ? mate : p.h);
  const xz = b => { const t = b.translation(); return { x: t.x, z: t.z }; }, over = q => Math.max(Math.abs(q.x) - COURT_X, Math.abs(q.z) - COURT_Z);
  while (rules.phase !== 'over' && simTime < 3600) {
    const free0 = ctl.state === 'free' && !(track && track.kind === 'shot' && !track.rim && !track.board) && rules.phase === 'live';
    D.play(1, pad);
    for (const p of players) { if (!playerOn(p)) continue; const q = look(p), was = S[p.id];
      if (q.up && was && !was.up && free0) was.J = q.J = { t: simTime, id: p.id, v0: Math.hypot(was.vx, was.vz), v1: Math.hypot(q.vx, q.vz), ox: over(q), x: q.x, z: q.z, got: false };
      else if (was && was.J) { q.J = was.J; if (ctl.state === 'held' && CTX.att === p) q.J.got = true;
        if (!q.up) { const J = q.J; J.over = over(q); J.far = Math.hypot(q.x - J.x, q.z - J.z); J.vl = Math.hypot(was.vx, was.vz); J.live = rules.phase; if (simTime - J.t < 1.5 && J.far < 9) out.push(J); q.J = null; } }
      S[p.id] = q; }
  }
  return JSON.stringify({ jumps: out, box: rules.box });
})()`;
if (!isMainThread) (async () => {
  const { createContext } = require('../sim/context'), { size, seed, sets } = workerData;
  const g = await createContext({ seed, log: false, settings: { ...(size === 5 ? { fiveOn: 1 } : {}), mateOn: true, defOn: true, rulesMode: size === 5 ? 'full' : 'half', gameMinutes: 10, explore: 0, oppIQ: 100, foulsOn: false, ...sets } });
  parentPort.postMessage({ seed, ...JSON.parse(g.run(JS(size))) });
})();
else (async () => {
  const size = +arg('--size', 2), seeds = arg('--seeds', '31,32,33,34').split(',').map(Number), sets = {}; for (const kv of arg('--set', '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); sets[k] = isNaN(+v) ? v : +v; }
  const res = [], queue = [...seeds], one = () => new Promise((ok, no) => { const s = queue.shift(); if (s === undefined) return ok(); const w = new Worker(__filename, { workerData: { size, seed: s, sets } }); w.on('message', m => res.push(m)); w.on('error', no); w.on('exit', () => one().then(ok, no)); });
  await Promise.all([1, 2, 3, 4].map(one));
  fs.writeFileSync(process.argv[2], JSON.stringify({ size, sets, games: res.sort((a, b) => a.seed - b.seed) }));
  const J = res.flatMap(g => g.jumps), q = (a, p) => { a = a.sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) * p)].toFixed(2) : '-'; }, n = f => J.filter(f).length;
  console.log(process.argv[2], JSON.stringify(sets), 'games', res.length, '| jumps', J.length, '| got it', n(j => j.got), '| speed before', q(J.map(j => j.v0), .5), 'p90', q(J.map(j => j.v0), .9), '| in the air', q(J.map(j => j.v1), .5), 'p90', q(J.map(j => j.v1), .9), '| landed past the line', n(j => j.over > 0), 'by over 1 m', n(j => j.over > 1), '| travelled', q(J.map(j => j.far), .5), 'p90', q(J.map(j => j.far), .9));
})();
