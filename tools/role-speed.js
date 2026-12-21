// role-speed.js (M107): at every change of role (who is on the ball, guards it, is off it, helps, or plays a 5v5 spot), does the man move on as he was moving?
//
//   node tools/role-speed.js [--sizes 1,2,5] [--seeds 1-5] [--set roleSpeedKeep=0] [--list 20]
//
// Full-court bot games (as tools/stall-find.js plays them). For each man whose role differs after a physics step from before it:
//   AT THE CHANGE  his speed and facing just before against just after the change itself (roleEnter), and his height: nothing may happen there, so the limit is 0
//   IN THE STEPS   his speed in that whole step, and in the next (there: what his own movement asks for, before the floor contact), against the most the same body changes it by in an ordinary step: of the two roles' own rules (accelOf below),
//                  the larger, plus a plant's own curve; twice that in a step with a change in it, because he can be moved by the old role and then by the new one. Facing the same, where the role turns at a rate (on the ball, guarding it); off the ball, helping and at a spot the
//                  code faces him where he runs or at the ball in one step, in every step, so there is no limit there to be over: those turns are counted apart.
// A step in which he is in a live body contact, within 0.8 m of another body, held at a line or off the thrower (a throw-in), or in a shot, a finish or its gather is counted apart
// ("pushed or held"), as is a man the rules placed at a restart.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '1,2,5').split(',').map(Number), [S0, S1] = arg('--seeds', '1-5').split('-').map(Number), LIST = +arg('--list', 8), SET = TS.fromArgs(args).settings;
const GAME = size => `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, dt = 1 / P.hz;
  const on = () => players.filter(playerOn), hyp = Math.hypot, wrap = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  const st = p => { const m = roleMotion(p), s = p.role === 'att' ? pl : p.role === 'dfn' ? def : null; return { role: p.role, vx: m.vx, vz: m.vz, yaw: m.yaw, up: fiveHigh(p), rp: s && s.rp ? s.rp.phase : null, R: s && s.rp }; };
  const out = { n: 0, by: {}, at: { v: [], yaw: [], up: 0 }, plants: 0, kept: 0, step: [], next: [], turn: [], snap: 0, list: [], ord: {} }, yawAt = new Map();
  // the change itself
  const enter = roleEnter; roleEnter = (p, role) => { const was = p.role; if (was === role || !was) return enter(p, role);
    if (p === CTX.att) p.o.pl = pl; if (p === CTX.dfn) p.d.def = def; const a = { ...roleMotion(p) }, h = p.body.translation().y - (was === 'att' ? p.feet : FEET), r = was === 'att' ? pl.rp : was === 'dfn' ? def.rp : null;
    const t = simTime - (r ? r.at : -9) < 0.02; enter(p, role); const b = roleMotion(p), dv = hyp(b.vx - a.vx, b.vz - a.vz), dy = wrap(b.yaw - a.yaw), air = !a.grounded && h > 0.02;
    yawAt.set(p, b.yaw); out.at.v.push(dv); out.at.yaw.push(dy); if (air && b.grounded) out.at.up++; if (t && (role === 'att' || role === 'dfn')) { out.plants++; if ((role === 'att' ? p.o.pl : p.d.def).rp) out.kept++; } };
  const accelOf = (r, v, plant) => { const top = 12;
    const a = r === 'att' ? Math.max(P.accel, P.decel, curStance().rate(true, v), curStance().rate(false, v)) * dt : r === 'dfn' ? P.defAccel * dt : r === 'off' ? (1 - Math.exp(-8 * dt)) * (P.sprintSpeed * 1.15 + v) : P.defAccel * dt;
    return Math.max(a, plant ? 1.5 * 2 * v / 0.15 * dt : 0); };
  const held = p => { const t = fivePos(p), n = p === CTX.att ? 'you' : p === CTX.dfn ? 'def' : p === CTX.off ? 'mate' : p.id;
    if (Object.values(contact.pairs).some(c => c.on && (c.a === n || c.b === n))) return 'contact';
    if (on().some(q => q !== p && hyp(fivePos(q).x - t.x, fivePos(q).z - t.z) < 0.8)) return 'near';
    if (rules.inbound) return 'throw-in'; if (p === CTX.att && ((ctl.pending && ctl.pending.kind === 'shot') || pl.finGather || pl.facingLock || pl.dunkGrip)) return 'shot';
    if (p === CTX.off && mate.receiving) return 'catch run'; if (!(fiveHigh(p) < 0.02)) return 'air'; return null; };
  // what each man's own movement asks the character controller for, this step (m/s): the controller's contact with the floor then takes up to about 1.5% of it off, in any step
  const asked = new Map(); for (const p of players) { const f = p.cc.computeColliderMovement.bind(p.cc); p.cc.computeColliderMovement = (col, m, ...r) => { asked.set(p, { x: m.x / dt, z: m.z / dt }); return f(col, m, ...r); }; }
  let pre = new Map(on().map(p => [p, st(p)])), after = [], wasAfter = new Set(), preHeld = new Map();
  while (rules.phase !== 'over' && simTime < 1500) {
    const ph = rules.phase; asked.clear(); D.play(1, pad); const now = new Map(on().map(p => [p, st(p)])), h = new Map(on().map(p => [p, held(p)]));
    const judge = (p, a, b, arr, what) => { const w = asked.get(p), raw = hyp(b.vx - a.vx, b.vz - a.vz), dv = what === 'next' && w ? Math.min(raw, hyp(w.x - a.vx, w.z - a.vz)) : raw, v = Math.max(hyp(a.vx, a.vz), hyp(b.vx, b.vz)), lim = Math.max(accelOf(a.role, v, a.rp || b.rp), accelOf(b.role, v, a.rp || b.rp)) * (a.role !== b.role ? 2 : 1) + 1e-6;
      const why = h.get(p) || preHeld.get(p) || (ph !== 'live' || rules.phase !== 'live' ? 'placed' : null); arr.push([+dv.toFixed(3), +lim.toFixed(3), why, +(raw - lim).toFixed(3)]);
      if (!why && dv > lim * 1.005 && out.list.length < ${LIST}) out.list.push([what, +simTime.toFixed(3), p.id, a.role + '>' + b.role, 'v ' + [a.vx, a.vz, b.vx, b.vz].map(x => x.toFixed(2)).join(','), 'dv ' + dv.toFixed(2), 'limit ' + lim.toFixed(2), ctl.state]); };
    for (const p of after) { const a = pre.get(p), b = now.get(p); if (a && b) judge(p, a, b, out.next, 'next'); } after = [];
    for (const [p, b] of now) { const a = pre.get(p); if (!a || !a.role || a.role === b.role) continue; out.n++; const k = a.role + '>' + b.role; out.by[k] = (out.by[k] || 0) + 1; judge(p, a, b, out.step, 'step'); after.push(p);
      const dy = wrap(b.yaw - (yawAt.get(p) ?? a.yaw)); if (b.role === 'att' || b.role === 'dfn') out.turn.push(+(dy * 180 / Math.PI).toFixed(1)); else if (dy > 0.35) out.snap++; }
    for (const [p, b] of now) { const a = pre.get(p); if (!a || a.role !== b.role || wasAfter.has(p) || yawAt.has(p) || h.get(p) || preHeld.get(p) || ph !== 'live' || rules.phase !== 'live') continue;   // an ordinary step, no change of role near it
      const dv = hyp(b.vx - a.vx, b.vz - a.vz), lim = accelOf(b.role, Math.max(hyp(a.vx, a.vz), hyp(b.vx, b.vz)), a.rp || b.rp) + 1e-6, o = out.ord[b.role] = out.ord[b.role] || [0, 0, 0, 0]; o[0]++; if (dv > lim * 1.005) o[1]++; o[2] = Math.max(o[2], dv / lim); if (wrap(b.yaw - a.yaw) > 0.35) o[3]++; }
    wasAfter = new Set(after); yawAt.clear();
    pre = now; preHeld = h;
  }
  return JSON.stringify(out);
})()`;
(async () => {
  for (const size of SIZES) {
    const A = { n: 0, by: {}, v: [], yaw: [], up: 0, plants: 0, kept: 0, step: [], next: [], turn: [], snap: 0, ord: {} }, L = [];
    for (let seed = S0; seed <= S1; seed++) {
      const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), r = JSON.parse(g.run(GAME(size)));
      for (const k in r.ord) { const o = A.ord[k] = A.ord[k] || [0, 0, 0, 0]; o[0] += r.ord[k][0]; o[1] += r.ord[k][1]; o[2] = Math.max(o[2], r.ord[k][2]); o[3] += r.ord[k][3]; }
      A.n += r.n; A.up += r.at.up; A.plants += r.plants; A.kept += r.kept; A.snap += r.snap; for (const k in r.by) A.by[k] = (A.by[k] || 0) + r.by[k];
      A.v.push(...r.at.v); A.yaw.push(...r.at.yaw); A.step.push(...r.step); A.next.push(...r.next); A.turn.push(...r.turn); L.push(...r.list.map(x => ['seed ' + seed, ...x]));
    }
    const over = (X, f) => X.filter(f).length, max = X => X.reduce((a, b) => Math.max(a, b), 0), judge = (n, X) => { const free = X.filter(x => !x[2]), w = {}; for (const x of X) if (x[2] && x[0] > x[1]) w[x[2]] = (w[x[2]] || 0) + 1;
      console.log('  ' + n + ': free to move ' + free.length + ', over what he could do ' + over(free, x => x[0] > x[1] * 1.005) + ' (over 2 m/s ' + over(free, x => x[0] > 2) + ', over 4 ' + over(free, x => x[0] > 4) + ', worst ' + max(free.map(x => x[0])).toFixed(2) + ');' + (n === 'the next step' ? ' with the floor contact\'s own loss ' + over(free, x => x[3] > 0.005) + ', by at most ' + max(free.map(x => x[3])).toFixed(2) + ' m/s;' : '') + ' pushed, held or placed ' + (X.length - free.length) + ', over ' + (Object.entries(w).map(([k, v]) => k + ' ' + v).join(', ') || '0')); };
    console.log(size + 'v' + size + ' seeds ' + S0 + '-' + S1 + ': changes of role ' + A.v.length + ' (' + A.n + ' seen from step to step: ' + Object.entries(A.by).map(([k, v]) => k + ' ' + v).join(', ') + ')');
    console.log('  at the change itself: speed changed in ' + over(A.v, x => x > 1e-6) + ' (over 2 m/s ' + over(A.v, x => x > 2) + ', over 4 ' + over(A.v, x => x > 4) + ', worst ' + max(A.v).toFixed(2) + '); facing in ' + over(A.yaw, x => x > 1e-6) + ' (over 20 degrees ' + over(A.yaw, x => x > 0.35) + '); in the air and put on the floor ' + A.up + '; in a plant ' + A.plants + ', still in it after ' + A.kept);
    judge('that step', A.step); judge('the next step', A.next);
    console.log('  facing over that step, now on the ball or guarding it: over 20 degrees ' + over(A.turn, x => x > 20) + ' of ' + A.turn.length + ', worst ' + max(A.turn).toFixed(1) + '; now off the ball, helping or at a spot: over 20 degrees ' + A.snap);
    console.log('  ordinary steps, free to move, no change of role, against the same limit: ' + Object.entries(A.ord).map(([k, o]) => k + ' over in ' + (100 * o[1] / o[0]).toFixed(2) + '% of ' + o[0] + ', most ' + o[2].toFixed(1) + ' times it, turned over 20 degrees in ' + o[3]).join('; '));
    for (const l of L.slice(0, LIST)) console.log('    ' + l.join('  '));
  }
})();
