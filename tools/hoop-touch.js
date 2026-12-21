// hoop-touch.js (M115): who and what touches a basket's support in bot games, by part (the old base, pole and arm; or the arm of the hoop that stands back), and the throw-ins after a make.
//   node tools/hoop-touch.js [--sizes 2,5] [--seeds 1-5] [--set hoopBack=0]
// A touch is a spell of steps in which a man's character controller collided with a part, or the ball was in contact with it (Rapier's contact pairs). On the floor: the man's feet under 5 cm up, or
// the ball under the height of the tallest player there can be (P.heightMax). walk: s from taking the ball after a make to being behind the end line.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings'), SUM = require('./stall-hunt-sum');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '2,5').split(',').map(Number), [S0, S1] = arg('--seeds', '1-5').split('-').map(Number), SET = TS.fromArgs(args).settings;
const GAME = size => `(() => { ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`} __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, T = {}, on = {}, walks = [], place = { n: 0 }; let seen = null, prev = new Map(), stuck = 0, frozen = false, last = null;
  const names = () => { const m = new Map(); for (const h of HOOPS) h.supCols.forEach((c, i) => m.set(c.handle, c.part || ['arm', 'pole', 'base'][i])); return m; };
  const hit = new Map(); for (const p of players) { const f = p.cc.computeColliderMovement.bind(p.cc); p.cc.computeColliderMovement = (...a) => { const r = f(...a); for (let i = 0; i < p.cc.numComputedCollisions(); i++) { const c = p.cc.computedCollision(i); if (c && c.collider) { if (!hit.has(p)) hit.set(p, new Set()); hit.get(p).add(c.collider.handle); } } return r; }; }
  const spell = (k, now) => { if (now && !on[k]) T[k] = (T[k] || 0) + 1; on[k] = now; };
  while (rules.phase !== 'over' && simTime < 2400 && !frozen) {
    hit.clear(); D.play(1, pad); const N = names(), now = {};
    for (const [p, s] of hit) for (const h of s) if (N.has(h)) { const air = fiveHigh(p) > 0.05; now['man ' + (air ? 'in the air ' : 'on the floor ') + N.get(h)] = true; }
    const b = ballBody.translation(); if (Math.abs(b.x) > 12.5 && Math.abs(b.z) < 1.2) for (const h of HOOPS) h.supCols.forEach(c => { if (Math.sign(b.x) !== h.s) return; world.contactPair(c, ballCol, m => { let d = 1; for (let i = 0; i < m.numContacts(); i++) d = Math.min(d, m.contactDist(i)); if (d < 0.005) now['ball ' + (b.y > P.heightMax ? 'up high ' : 'low ') + N.get(c.handle)] = true; }); });
    for (const k of new Set([...Object.keys(on), ...Object.keys(now)])) spell(k, !!now[k]);
    const ib = rules.inbound; if (ib && ib.endLine && ib.wasOut && seen !== ib.t) { seen = ib.t; walks.push(ib.outT - ib.holdT); }
    for (const p of players) if (playerOn(p)) { const t = fivePos(p), q = prev.get(p); if (q && Math.hypot(t.x - q.x, t.z - q.z) > 0.5) place.n++; prev.set(p, { x: t.x, z: t.z }); }
    const e = STATS.shots.length + '|' + rules.box.home.poss + '|' + rules.box.away.poss; if (e !== last || ctl.state === 'dribble') { last = e; stuck = simTime; } else if (simTime - stuck > 120) frozen = true;
  }
  return JSON.stringify({ T, walks, place: place.n, frozen, pts: rules.box.home.pts + rules.box.away.pts, poss: rules.box.home.poss + rules.box.away.poss, tov: rules.box.home.tov + rules.box.away.tov }); })()`;
(async () => { for (const size of SIZES) { const A = { T: {}, w: [], place: 0, frozen: 0, pts: 0, poss: 0, tov: 0 }, E = {};
  for (let seed = S0; seed <= S1; seed++) { const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), r = JSON.parse(g.run(GAME(size))), e = SUM.endLineLost(g.run('__log.lines()'));
    for (const k in r.T) A.T[k] = (A.T[k] || 0) + r.T[k]; A.w.push(...r.walks); for (const k of ['place', 'pts', 'poss', 'tov']) A[k] += r[k]; if (r.frozen) A.frozen++; for (const k in e) E[k] = (E[k] || 0) + e[k]; }
  A.w.sort((a, b) => a - b); const q = f => (A.w[Math.floor(f * (A.w.length - 1))] || 0).toFixed(2);
  console.log(size + 'v' + size + ' seeds ' + S0 + '-' + S1 + ': touches of the support: ' + (Object.entries(A.T).sort().map(([k, v]) => k + ' ' + v).join(', ') || 'none') + '\n  throw-ins after a make ' + E.makes + ': behind the line in ' + q(0.5) + ' s in the median, ' + q(0.9) + ' s in 9 of 10, longest ' + q(1) + '; lost ' + E.lost + ' (cut out ' + E.inter + ', out or a violation before a touch inside ' + E.out + ', caught then out ' + E.caughtLost + '), not passed ' + E.notPassed +
    '\n  frozen ' + A.frozen + ', placements ' + A.place + '; points a possession ' + (A.pts / A.poss).toFixed(2) + ', turnovers ' + (100 * A.tov / A.poss).toFixed(1) + '%'); } })();
