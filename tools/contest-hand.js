// P4 staged case: a jump-shot contest at three hand distances, old (contestHand 0) against new (contestHand 1).
// The shooter (1.9 m) faces the basket from the three-point line; the defender (the default wing, 1.98 m, 2.06 m span,
// 0.70 m jump) stands between him and the rim, facing him, the body distance below. The shot starts at t = 0 and
// leaves the hand shotReleaseTime() later (the game's jump shot: 1.08 m hop, released at 0.85 of the rise), or at
// 0.24 s for a set shot. A jumping defender leaves when he has seen the shot (defReaction, a person's reaction) and then read it (contestJumpLag: plus 0.16 s at rating 0 down to nothing at 99 with the switch on, as the bot does), with the game's
// lunge. At the release the game's own defContestOf is asked, once with the switch off and once on, and the result is
// run through the game's makeChance for a green three by a 75 shooter. Pure reads: nothing is played.
//
//   node tools/contest-hand.js            prints a markdown table
'use strict';
const path = require('path');
const { createContext } = require(path.join(__dirname, '..', 'sim', 'context'));

const JS = `(() => {
  simTime = 100; const keep = { ...P }, g = P.gravity, dt = 1 / P.hz, H = HOOPS[0], sx = H.x - 6.75, out = [];
  const VARIANTS = { old: { contestHand: 0, shotHopBody: 0 }, hand: { contestHand: 1, shotHopBody: 0 }, body: { contestHand: 1, shotHopBody: 1 } };
  function one(c) {
    const row = { name: c.name, d: c.d };
    for (const v in VARIANTS) {
      Object.assign(P, keep, c.set || {}, VARIANTS[v]);
      const hop = c.set_shot ? 0 : shotHopSpeed();
      const tRel = hop > 0.05 ? Math.max(0.1, P.shotReleaseAt * hop / g) : 0.24, rise = hop > 0.05 ? hop * tRel - g * tRel * tRel / 2 : 0;
      const from = { x: sx + 0.22, y: 2.25 + rise, z: 0.1 };
      let x = sx + c.d, fy = 0, vx = 0, vy = 0, grounded = true;
      const jumpAt = c.jump ? contestJumpLag() : -1;
      for (let k = 1; k <= Math.round(tRel / dt); k++) {
        const t = k * dt;
        if (jumpAt >= 0 && grounded && t >= jumpAt && fy === 0 && vy === 0) { vy = Math.sqrt(2 * g * P.defVertical); vx = -P.defLunge; grounded = false; }
        if (!grounded) { vy -= g * (vy < 0 ? P.fallMultiplier : 1) * dt; if (Math.abs(x + vx * dt - sx) < 0.65) vx = 0; x += vx * dt; fy += vy * dt; if (fy <= 0) { fy = 0; vy = 0; vx = 0; grounded = true; } }
      }
      const D = { shotStart: simTime - tRel, grounded, jumpAt: grounded && jumpAt >= 0 && tRel < jumpAt ? 0 : -1, vx, vz: 0, yaw: Math.atan2(sx - x, 0) };
      const r = defContestOf(D, x, fy, 0, from), m = r.m;
      const p = makeChance({ dist: 6.75, three: true, ratings: { three: 75 }, meter: { result: 'green' }, contest: m.c }, P).p;
      row[v] = { c: m.c, p, dh: m.dh, gap: m.gap, k: m.k, tRel, relY: from.y };
    }
    out.push(row);
  }
  const cases = [];
  for (const d of [0.8, 1.3, 2.0]) for (const jump of [true, false]) for (const rate of [25, 50, 99])
    cases.push({ name: (jump ? 'jumps' : 'stays down') + ', block and perimeter ' + rate, d, jump, set: { defBlock: rate, defPerim: rate } });
  cases.push({ name: 'jumps, rating 50, height and span +10 cm', d: 1.3, jump: true, set: { defBlock: 50, defPerim: 50, defHeight: 2.08, defWingspan: 2.16 } });
  cases.push({ name: 'jumps, rating 50, vertical +10 cm', d: 1.3, jump: true, set: { defBlock: 50, defPerim: 50, defVertical: 0.80 } });
  cases.push({ name: 'set shot (0.24 s), stays down, rating 25', d: 1.3, jump: false, set_shot: true, set: { defBlock: 25, defPerim: 25 } });
  cases.push({ name: 'set shot (0.24 s), stays down, rating 99', d: 1.3, jump: false, set_shot: true, set: { defBlock: 99, defPerim: 99 } });
  for (const c of cases) one(c);
  Object.assign(P, keep);
  return JSON.stringify(out);
})()`;

(async () => {
  const g = await createContext({ seed: 1, log: false });
  const rows = JSON.parse(g.run(JS)), pc = x => Math.round(x * 100) + '%', f2 = x => x == null ? '-' : x.toFixed(2), r0 = rows[0];
  console.log('Jump shot released ' + r0.old.tRel.toFixed(3) + ' s after it starts at ' + r0.old.relY.toFixed(2) + ' m (Cross hop, old and "hand" columns), ' + r0.body.tRel.toFixed(3) + ' s at ' + r0.body.relY.toFixed(2) + ' m (his own vertical, "hand + body hop"). Set shot: 0.24 s, 2.25 m. Green three by a 75 shooter.\n');
  console.log('| body distance | defender | old: contest, make | hand: contest, make | hand: fingertips to ball on the floor, ball over fingertips, arm up | hand + body hop: contest, make | its fingertips to ball, ball over fingertips |');
  console.log('|---|---|---|---|---|---|---|');
  for (const r of rows) console.log('| ' + r.d.toFixed(1) + ' m | ' + r.name + ' | ' + f2(r.old.c) + ', ' + pc(r.old.p) + ' | ' + f2(r.hand.c) + ', ' + pc(r.hand.p) + ' | ' + f2(r.hand.dh) + ' m, ' + f2(r.hand.gap) + ' m, ' + pc(r.hand.k) + ' | ' + f2(r.body.c) + ', ' + pc(r.body.p) + ' | ' + f2(r.body.dh) + ' m, ' + f2(r.body.gap) + ' m |');
})();
