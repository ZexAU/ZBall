// I4: what moves a jump shot's contest, block and make chance in ZBall today, one body part or rating at a time.
// Staged like tools/defense-sweep.js (shooter at the three-point line, defender between him and the basket, facing him),
// but run headless and through the game's CURRENT shot model (makeChance), with the game's own defContestModel,
// defBlockModel and shotVelocity. Run from the root of an unpacked copy:  node <this file>
'use strict';
const path = require('path');
const { createContext } = require(path.join(process.cwd(), 'sim/context'));
const BODY = () => {
  const D = window.__demo, dt = 1 / P.hz, g = P.gravity, keep = { ...P }, H = HOOPS[0], sx = H.x - 6.75 * (H.s || 1) * -1 * -1;
  // the sweep's frame: shooter at H.x - 6.75 on the x axis, defender between (toward the hoop)
  const dirX = Math.sign(H.x - sx) || 1;
  function shot(over, dist, hop) {
    Object.assign(P, keep, over);
    const hopV = hop === undefined ? P.jumpSpeed : hop;
    const hopT = hopV > 0.05 ? Math.max(0.1, P.shotReleaseAt * hopV / g) : 0.24;
    const rise = hopV > 0.05 ? hopV * hopT - g * hopT * hopT / 2 : 0;
    const from = { x: sx + 0.22 * dirX, y: 2.25 + rise, z: 0.1 }, shooterPos = { x: sx, z: 0 };
    let x = sx + dist * dirX, z = 0, fy = 0, vx = 0, vy = 0, grounded = true;
    const closing = over.closing || 0; vx = -closing * dirX;            // a defender still running at the shooter at release
    const jumps = P.defJumps === 'always' || (P.defJumps === 'auto' && P.defBlockRange > 0 && dist <= P.defBlockRange);
    const jumpAt = jumps ? P.defReaction : -1, n = Math.round(hopT / dt);
    for (let k = 1; k <= n; k++) {
      const t = k * dt;
      if (grounded && closing) { if (Math.abs(x + vx * dt - sx) > 0.65) x += vx * dt; }
      if (jumpAt >= 0 && grounded && t >= jumpAt && fy === 0 && vy === 0) { vy = Math.sqrt(2 * g * P.defVertical); vx = -P.defLunge * dirX; grounded = false; }
      if (!grounded) { vy -= g * (vy < 0 ? P.fallMultiplier : 1) * dt; if (Math.abs(x + vx * dt - sx) < 0.65) vx = 0; x += vx * dt; fy += vy * dt; if (fy <= 0) { fy = 0; vy = 0; vx = 0; grounded = true; } }
    }
    const jumpIn = jumpAt >= 0 && grounded && fy === 0 && jumpAt > hopT ? jumpAt - hopT : -1;
    const effort = P.defReaction > hopT ? 'late' : jumps ? 'jump' : 'stand';
    const reach = 0.5 * P.defHeight + 0.79 * P.defWingspan, d = Math.hypot(from.x - x, from.z - z);
    const ct = defContestModel({ d, ang: 0, handY: fy + reach, relY: from.y, effort, closing: grounded ? closing : 0 });
    const aim = { x: H.x + P.shotAimDepth * dirX, y: H.y, z: H.z };
    const v = shotVelocity(from, aim, { x: 0, y: 0, z: 0 }).v;
    const b = defBlockModel({ from, v, shooter: shooterPos, def: { x, z, feetY: fy, vx, vy, vz: 0, grounded, jumpIn, yaw: dirX > 0 ? -Math.PI / 2 : Math.PI / 2 } });
    const mk = r => makeChance({ dist: 6.9, three: true, ratings: { three: r }, meter: { result: 'green' }, contest: ct.c }, P).p;
    const off = r => makeChance({ dist: 6.9, three: true, ratings: { three: r }, meter: { result: 'late', bad: 0.3 }, contest: ct.c }, P).p;
    Object.assign(P, keep);
    return { c: +ct.c.toFixed(3), block: b.step > 0, clearCm: Math.round(b.clear * 100), make75: +mk(75).toFixed(3), make99: +mk(99).toFixed(3), off75: +off(75).toFixed(3), relY: +from.y.toFixed(2), handY: +(fy + reach).toFixed(2), hopT: +hopT.toFixed(3) };
  }
  const base = { defHeight: 1.98, defWingspan: 2.06, defVertical: 0.70, defBlock: 50, defPerim: 50 };
  const CH = [
    ['baseline: average wing (1.98 m, 2.06 m span, 0.70 m jump, block 50, perimeter 50)', {}],
    ['height +10 cm (span +10 cm with it)', { defHeight: 2.08, defWingspan: 2.16 }],
    ['wingspan +10 cm only', { defWingspan: 2.16 }],
    ['vertical +10 cm', { defVertical: 0.80 }],
    ['block rating 50 -> 99', { defBlock: 99 }],
    ['perimeter rating 50 -> 99', { defPerim: 99 }],
    ['both ratings 50 -> 25', { defBlock: 25, defPerim: 25 }],
    ['reaction 0.20 -> 0.30 s', { defReaction: 0.30 }],
    ['reaction 0.20 -> 0.10 s', { defReaction: 0.10 }],
    ['stays down, hand up', { defJumps: 'never' }],
    ['still closing at 4 m/s at release (no jump)', { closing: 4, defJumps: 'never' }],
  ];
  const out = { P: { defReaction: P.defReaction, defBlockRange: P.defBlockRange, shotReleaseAt: P.shotReleaseAt, jumpSpeed: P.jumpSpeed, gravity: g, contestGreenLogit: P.contestGreenLogit }, rows: [] };
  for (const dist of [1.0, 1.3, 1.6, 2.0, 2.5, 3.0]) for (const [name, o] of CH) out.rows.push({ dist, name, ...shot({ ...base, ...o }, dist) });
  // shooter side: a set shot (no hop) and a modest hop, against the baseline wing
  for (const dist of [1.3, 2.0, 2.5]) for (const [name, hop] of [['shooter: set shot (no hop)', 0], ['shooter: modest hop (0.5 m)', Math.sqrt(2 * g * 0.5)]]) out.rows.push({ dist, name, ...shot(base, dist, hop) });
  return JSON.stringify(out);
};
(async () => {
  const g = await createContext({ seed: 1, logMax: 1e4, settings: {} });
  const r = JSON.parse(g.run('(' + BODY.toString() + ')()'));
  console.log(JSON.stringify(r.P));
  console.log('| distance | change | contest | blocked | ball-hand gap cm | green 75 | green 99 | off-green 75 |');
  console.log('|---|---|---:|---|---:|---:|---:|---:|');
  for (const x of r.rows) console.log(`| ${x.dist} m | ${x.name} | ${x.c} | ${x.block ? 'BLOCK' : ''} | ${x.clearCm} | ${Math.round(x.make75 * 100)}% | ${Math.round(x.make99 * 100)}% | ${Math.round(x.off75 * 100)}% |`);
})().catch(e => { console.error(e); process.exit(1); });
