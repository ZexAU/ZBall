// keep-check.js: the restart after a make in full court (M37, keepAfterMake). For each restart after a made basket or last made free
// throw: how far every player but the inbounder moved in the restart's physics step (raw, and beyond their own travel of the step
// before), and whether the inbounder is the scored-on team's nearest player to the inbound spot (among those who can take the ball).
//
//   node tools/keep-check.js [--sizes 2,5] [--seeds 1-10] [--keep 1] [--hold held]
'use strict';
const { createContext } = require('../sim/context');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '2,5').split(',').map(Number), [S0, S1] = arg('--seeds', '1-10').split('-').map(Number);
const TS = require('./test-settings'), RUN = TS.fromArgs(args);   // M46: the /test/ list; --keep and --hold, if given, go on top
if (args.includes('--keep')) RUN.settings.keepAfterMake = +arg('--keep'); if (args.includes('--hold')) RUN.settings.holdCount = arg('--hold');

const GAME = size => `(() => {
  ${TS.applyJs(RUN.settings)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  const pos = () => new Map(players.filter(playerOn).map(p => { const t = p.body.translation(); return [p, { x: t.x, z: t.z }]; }));
  const out = [];
  let p2 = null, p1 = null, p0 = pos();
  while (rules.phase !== 'over' && simTime < 2400) {
    const r = rules.restart, near = rules.phase === 'dead' && r && r.made && simTime + 0.25 >= r.at;
    if (!near) { D.play(12, pad); p2 = p1 = null; p0 = pos(); continue; }
    p2 = p1; p1 = p0; p0 = pos();
    const team = r.team, spot = r.spot;
    D.play(1, pad);
    if (rules.restart === r) continue;            // not yet
    const after = pos(), inb = CTX.att;
    const can = ${'P.teamSize'} === 1 || !twoOn() ? [teamLead(team)] : players.filter(p => p.team === team && playerOn(p) && !(p.seat > 2));
    let near1 = null, bd = 1e9; for (const p of can) { const a = p0.get(p), d = Math.hypot(a.x - spot.x, a.z - spot.z); if (d < bd) { bd = d; near1 = p; } }
    let maxRaw = 0, maxBeyond = 0, who = '', ctl0 = 0;
    // the control: the same measure for the step before the restart (no restart in it)
    if (p2) for (const [p, b] of p0) { if (p === inb) continue; const c = p1.get(p), d = p2.get(p); if (!c || !d) continue; ctl0 = Math.max(ctl0, Math.hypot(b.x - (2 * c.x - d.x), b.z - (2 * c.z - d.z))); }
    for (const [p, a] of after) {
      if (p === inb) continue;
      const b = p0.get(p), c = p1 && p1.get(p), raw = Math.hypot(a.x - b.x, a.z - b.z);
      const ex = c ? { x: 2 * b.x - c.x, z: 2 * b.z - c.z } : b, beyond = Math.hypot(a.x - ex.x, a.z - ex.z);
      if (raw > maxRaw) { maxRaw = raw; who = p.id; } if (beyond > maxBeyond) maxBeyond = beyond;
    }
    // when the nearest before the step is not the inbounder: both distances to the spot, before the step and (for the other) after it;
    // the restart picks its inbounder at the end of the step, after everyone has moved
    const dist = (m, p) => { const q = m.get(p); return q ? +Math.hypot(q.x - spot.x, q.z - spot.z).toFixed(3) : null; };
    const tie = inb === near1 ? null : { inbBefore: dist(p0, inb), nearBefore: dist(p0, near1), nearAfter: dist(after, near1) };
    const roles0 = {}; for (const p of after.keys()) roles0[p.id] = p.role;
    out.push({ roles: roles0, t: +simTime.toFixed(3), why: r.why, team, inbounder: inb.id, nearest: near1.id, ok: inb === near1, maxRaw: +maxRaw.toFixed(4), maxRawWho: who, maxBeyond: +maxBeyond.toFixed(4), tie, controlBeyond: +ctl0.toFixed(4) });
  }
  return JSON.stringify({ over: rules.phase === 'over', sim: +simTime.toFixed(1), score: [rules.box.home.pts, rules.box.away.pts], restarts: out });
})()`;

(async () => {
  TS.print(RUN);
  const all = [];
  for (const size of SIZES) for (let seed = S0; seed <= S1; seed++) {
    const g = await createContext({ seed, log: false, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const r = JSON.parse(g.run(GAME(size)));
    all.push({ size, seed, ...r });
    const R = r.restarts;
    console.log(size + 'v' + size + ' seed ' + seed + ': ' + R.length + ' restarts after a make, inbounder not the nearest ' + R.filter(x => !x.ok).length +
      ', largest move of anyone else in the restart step ' + Math.max(0, ...R.map(x => x.maxRaw)).toFixed(4) + ' m (beyond their own travel ' + Math.max(0, ...R.map(x => x.maxBeyond)).toFixed(4) + ' m), ' + (r.over ? 'over' : 'NOT OVER') + ' ' + r.score.join('-'));
  }
  for (const size of SIZES) {
    const R = all.filter(x => x.size === size).flatMap(x => x.restarts);
    for (const x of all.filter(g => g.size === size).flatMap(g => g.restarts.map(r => ({ seed: g.seed, ...r }))).filter(x => !x.ok)) console.log('  not nearest: ' + size + 'v' + size + ' seed ' + x.seed + ' at ' + x.t + ' s: ' + x.inbounder + ' inbounds, ' + x.nearest + ' was nearer before the step: ' + JSON.stringify(x.tie));
    if(process.env.KC_DUMP) for (const x of all.flatMap(g=>g.restarts).sort((a,b)=>b.maxBeyond-a.maxBeyond).slice(0,8)) console.log(JSON.stringify(x));console.log('TOTAL ' + size + 'v' + size + ': ' + R.length + ' restarts, not nearest ' + R.filter(x => !x.ok).length + ', largest raw move ' + Math.max(0, ...R.map(x => x.maxRaw)).toFixed(4) + ' m, largest beyond own travel ' + Math.max(0, ...R.map(x => x.maxBeyond)).toFixed(4) + ' m (the step before, same measure: ' + Math.max(0, ...R.map(x => x.controlBeyond)).toFixed(4) + ' m), inbounder seats ' + JSON.stringify(R.reduce((a, x) => (a[x.inbounder] = (a[x.inbounder] || 0) + 1, a), {})));
  }
})().catch(e => { console.error(e); process.exit(1); });
