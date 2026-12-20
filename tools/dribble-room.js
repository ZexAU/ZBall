// dribble-room.js (M102): dribbles a bot starts and loses at once. How each dead dribble came about, and what he does with a live ball while he does not dribble.
//
//   node tools/dribble-room.js [--size 5|2|1] [--mode full|half] [--seeds 1-2] [--minutes 10] [--set dribbleRoom=0] [--list 10] [--json]
//
// One bot game a seed. A dribble is counted from its start (the ball goes from held to dribbled) to its end; "dead within 1 s" is picked up under 1 s after the start. "forced" is the
// game's own forced pick-up (forcedPickup, src/handling.js), "first bounce" that it was the first one. Beyond 12 m: from the rim he attacks, where the dribble died.
// With dribbleTouch 1 (M153) there is no forced pick-up: "forced" is 0, and how a dribble ends is counted by tools/dribble-touch.js.
// A live hold: the time from a catch till he dribbles, passes, shoots or loses it.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZE = +arg('--size', 5), MODE = arg('--mode', 'full'), [S0, S1 = S0] = arg('--seeds', '1-2').split('-').map(Number), MIN = +arg('--minutes', 10), LIST = +arg('--list', 0), SET = TS.fromArgs(args).settings;
const GAME = `(() => {
  ${TS.applyJs(SET)} P.oppIQ = 100;
  ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = '${MODE}'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const p of players) if (p.bot) p.bot.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, E = [], L = [], r2 = v => +v.toFixed(2);
  let c = null, h = null, was = ctl.state, why = '', poss = 0, side = null, viol = {};
  const ss = setState; setState = (st, w) => { if (ctl.state !== st) why = w || ''; return ss(st, w); };
  const rv = rulesViolation; rulesViolation = (k, ...a) => { viol[k] = (viol[k] || 0) + 1; if (h && /^5 sec/.test(k)) h.viol = true; return rv(k, ...a); };
  const far = () => { const H = rules.mode === 'half' ? HOOPS[0] : attacks(roles.pl), p = playerBody.translation(); return Math.hypot(H.x - p.x, H.z - p.z); };
  while (rules.phase !== 'over' && simTime < 2400) {
    const bn = ctl.bounced; D.play(1, pad);
    if (roles.pl !== side) { side = roles.pl; poss++; }
    const st = ctl.state, p = playerBody.translation(), t = defBody.translation(), bot = CTX.att.bot;
    if (st === 'dribble' && was !== 'dribble') c = { t: r2(simTime), who: CTX.att.id, from: was, k: bot && bot.got && bot.got.wait ? 'carry' : bot && bot.choice ? bot.choice.k : '-', d: r2(Math.hypot(t.x - p.x, t.z - p.z)), v: r2(Math.hypot(pl.vx, pl.vz)), st: stance.mode, n: 0, how: !bot || !bot.go || simTime - bot.go.t > 0.05 ? '-' : bot.go.same ? 'as meant' : bot.go.protect ? 'body between' : 'another way' };
    if (c && st === 'dribble' && ctl.bounced && !bn) c.n++;
    if (c && st !== 'dribble') { c.len = r2(simTime - c.t); c.dead = st === 'held' && ctl.dead; c.forced = /^forced/.test(why); c.why = c.forced ? 'forced' : why || st; c.first = c.n === 0; c.far = r2(far()); E.push(c); c = null; }
    const live = caughtBall() && !rules.inbound && !ctl.pending && rules.phase === 'live';
    if (live) { if (!h) h = { t: simTime, who: CTX.att.id, far: r2(far()), near: 99 }; const B = CTX.att.bot; if (B && (B.waits === simTime || (B.choice && B.choice.k === 'hold'))) h.wait = true; h.near = Math.min(h.near, Math.hypot(t.x - p.x, t.z - p.z)); }
    else if (h) { h.len = r2(simTime - h.t); h.near = r2(h.near); h.act = h.viol ? '5 s' : st === 'dribble' ? 'dribble' : ctl.pending ? (ctl.pending.kind === 'shot' || ctl.pending.finish ? 'shot' : 'pass') : st === 'free' ? 'lost it' : 'other'; h.t = r2(h.t); L.push(h); h = null; }
    was = st;
  }
  setState = ss; rulesViolation = rv;
  return { E, L, poss, viol, pts: rules.box.home.pts + rules.box.away.pts, box: JSON.parse(JSON.stringify(rules.box)) };
})()`;
(async () => {
  const E = [], L = [], T = { poss: 0, pts: 0, stl: 0, tov: 0, tovOut: 0, tovSteal: 0, tovViol: 0, forced: 0 }, V = {}; let games = 0;
  for (let s = S0; s <= S1; s++) {
    const g = await createContext({ seed: s, logMax: 1e4, settings: { fiveOn: SIZE === 5 ? 1 : 0, mateOn: SIZE > 1, defOn: true, rulesMode: MODE, gameMinutes: MIN } }), R = g.run(GAME); games++;
    E.push(...R.E.map(e => ({ seed: s, ...e }))); L.push(...R.L.map(e => ({ seed: s, ...e }))); T.poss += R.box.home.poss + R.box.away.poss; T.pts += R.pts; for (const k of ['stl', 'tov', 'tovOut', 'tovSteal', 'tovViol', 'forced']) T[k] += R.box.home[k] + R.box.away[k]; for (const k in R.viol) V[k] = (V[k] || 0) + R.viol[k];
  }
  if (args.includes('--json')) return console.log(JSON.stringify({ E, L, T, V }));
  const n = f => (E.filter(f).length / games).toFixed(1), by = (v, f) => { const o = {}; for (const e of v) o[f(e)] = (o[f(e)] || 0) + 1; return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, x]) => k + ' ' + (x / games).toFixed(1)).join(', '); };
  const q = e => e.dead && e.len < 1, f = e => e.far > 12;
  console.log(`${SIZE}v${SIZE} ${MODE} ${JSON.stringify(SET)} seeds ${S0}-${S1}, a game: dribbles ${n(() => true)}, dead ${n(e => e.dead)}; forced ${n(e => e.forced)}, on the first bounce ${n(e => e.forced && e.first)}`);
  console.log(`  dead within 1 s: ${n(q)} (${by(E.filter(q), e => e.why + (e.forced ? e.first ? ' 1st bounce' : ' later' : ''))})`);
  console.log(`  beyond 12 m: dead ${n(e => e.dead && f(e))}, within 1 s ${n(e => q(e) && f(e))}; the others: ${by(E.filter(e => e.dead && f(e) && !q(e)), e => e.why + (e.forced && e.first ? ' 1st bounce' : ''))}`);
  console.log(`  first-bounce ones began with: ${by(E.filter(e => e.forced && e.first), e => e.k)}`);
  console.log(`  starts: ${by(E, e => e.how)}; waited for room ${(L.filter(h => h.wait).length / games).toFixed(1)}, then: ${by(L.filter(h => h.wait), h => h.act)}`);
  console.log(`  live holds ${(L.length / games).toFixed(1)}, with the guard within 1.25 m ${(L.filter(h => h.near < 1.25).length / games).toFixed(1)}; those ended in: ${by(L.filter(h => h.near < 1.25), h => h.act)}; over 1 s ${(L.filter(h => h.len > 1).length / games).toFixed(1)}, over 3 s ${(L.filter(h => h.len > 3).length / games).toFixed(1)}`);
  console.log(`  possessions ${(T.poss / games).toFixed(1)}, points each ${(T.pts / T.poss).toFixed(3)}, turnovers ${(T.tov / games).toFixed(1)} (out ${(T.tovOut / games).toFixed(1)}, taken ${(T.tovSteal / games).toFixed(1)}, violations ${(T.tovViol / games).toFixed(1)}), steals ${(T.stl / games).toFixed(1)}; violations ${Object.entries(V).map(([k, x]) => k + ' ' + x).join(', ') || 'none'}`);
  for (const e of E.filter(e => e.forced && e.first).slice(0, LIST)) console.log('  ' + JSON.stringify(e));
})();
