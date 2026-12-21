// catch-still.js (M145): after a catch, how long does a bot stand there doing nothing one can see? Full-court bot games, every catch off a team-mate's pass.
//
//   node tools/catch-still.js [--size 5|2] [--seeds 1-4] [--minutes 10] [--iq 100] [--set botFlightThink=0] [--react 0.2 --decide 0.2] [--list 10]
//
// Nothing one can see: his body under 0.3 m/s, turning under 30 degrees a second, and no act begun (the wind-up of a pass, the motion of a shot or finish, a dribble).
// Counted from the catch to his first act or 1 s; "still" is the longest such stretch. A poke, a whistle or a throw-in in that time leaves the catch out.
// A pass counts as begun with its wind-up; how many of those are arms only is said apart.
// --react, --decide: every bot's reaction (s) and botDecide in place of their own, for CJ's 400 ms against 300.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZE = +arg('--size', 5), [S0, S1] = arg('--seeds', '1-4').split('-').map(Number), MIN = +arg('--minutes', 10), LIST = +arg('--list', 0), IQ = +arg('--iq', 100), SET = TS.fromArgs(args).settings, REACT = arg('--react', null), DECIDE = arg('--decide', null);
if (DECIDE !== null) SET.botDecide = +DECIDE;
const GAME = `(() => {
  ${TS.applyJs(SET)} P.oppIQ = ${IQ};
  ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const p of players) if (p.bot) { p.bot.iqSpec = ${IQ}; ${REACT !== null ? `p.bot.react = ${+REACT};` : ''} }
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], PASS = ['Chest pass', 'Bounce pass', 'Lob'], SPIN = 30 * Math.PI / 180;
  let c = null, was = ctl.state, yaw = 0, fly = null, thrown = null; const passes = [], got = { t: -9, p: null, out: true };
  const end = (act) => { if (!c) return; if (c.act === 'pass') act = 'pass'; c.act = act; c.actT = c.passT || simTime - c.t; if (act !== 'lost') out.push(c); c = null; };
  let fate = null; const fates = []; const T = { out: 0, lost: 0, poss: 0 }; let side = null;
  while (rules.phase !== 'over' && simTime < 2400) {
    const st0 = ctl.state, src = loose.src, ib = !!rules.inbound, before = CTX.att;
    D.play(1, pad);
    const st = ctl.state, me = CTX.att, has = st === 'held' || st === 'dribble';
    if (roles.pl !== side) { side = roles.pl; T.poss++; }
    if (has && st0 === 'free' && fate) { fate.ok = me.team === fate.team; fate = null; }
    if (st0 === 'free' && rules.phase !== 'live') fate = null;
    if (has && st0 === 'free') { got.t = simTime; got.p = me; got.out = ib; }
    if (st0 !== 'free' && st === 'free' && PASS.includes(loose.src)) { fly = simTime; if (got.p === before && !got.out && !ib) { passes.push(simTime - got.t); fate = { dt: simTime - got.t, team: before.team }; fates.push(fate); } }
    if (has && st0 === 'free' && PASS.includes(src) && !ib && rules.phase === 'live') { end('lost'); if (thrown !== me) c = { seed: ${'${SEED}'}, t: simTime, p: me, fly: simTime - fly, v: Math.hypot(pl.vx, pl.vz), run: 0, still: 0, first: null, dx: 0 }; yaw = pl.yaw; }
    else if (c) {
      if (me !== c.p || !has) end(ctl.pending || (st === 'free' && PASS.includes(loose.src)) ? 'act' : 'lost');
      else if (rules.phase !== 'live') end('lost');
      else {
        const spin = Math.abs(Math.atan2(Math.sin(pl.yaw - yaw), Math.cos(pl.yaw - yaw))) * P.hz, sp = Math.hypot(pl.vx, pl.vz); yaw = pl.yaw;
        const act = ctl.pending ? (ctl.pending.kind === 'shot' || ctl.pending.finish ? 'shot' : 'pass') : pl.finGather ? 'finish' : st === 'dribble' && me.bot.got && !me.bot.got.wait ? 'dribble' : null;
        const dead = sp < 0.3 && spin < SPIN && st === 'held' && act !== 'shot' && act !== 'finish'; c.r2 = dead ? (c.r2 || 0) + 1 / P.hz : 0; c.strict = Math.max(c.strict || 0, c.r2); if (act === 'pass') { if (!c.act) c.passT = simTime - c.t; c.act = 'pass'; } else if (act) end(act); else if (c.act) end('pass');
        if (c && !c.act) { if (sp < 0.3 && spin < SPIN && st !== 'dribble') { c.run += 1 / P.hz; c.still = Math.max(c.still, c.run); } else c.run = 0; if (simTime - c.t > 1) end('none'); }
      }
    }
  }
  const t = rules.box, sum = k => (t.home[k] || 0) + (t.away[k] || 0);
  return { out: out.map(({ p, ...o }) => ({ ...o, id: p.id })), passes, fates, poss: T.poss, pts: rules.score ? rules.score.home + rules.score.away : 0, box: JSON.parse(JSON.stringify(t)) };
})()`;
(async () => {
  const all = [], passes = [], fates = []; let pts = 0, poss = 0; const box = {};
  for (let s = S0; s <= S1; s++) {
    const g = await createContext({ seed: s, logMax: 1e4, settings: { fiveOn: SIZE === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: MIN } }), R = g.run(GAME.replace('${SEED}', s));
    all.push(...R.out); passes.push(...R.passes); fates.push(...R.fates); pts += R.pts; poss += R.poss;
    for (const tm of ['home', 'away']) for (const k in R.box[tm]) if (typeof R.box[tm][k] === 'number') box[k] = (box[k] || 0) + R.box[tm][k];
    const n = R.out.filter(c => c.still > 0.1 + 1e-6).length; console.error(`seed ${s}: ${R.out.length} catches, still over 0.1 s ${n}`);
  }
  const q = (v, p) => v.length ? [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(p * v.length))] : NaN, f = x => x.toFixed(2), pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(0) + '%';
  const st = all.filter(c => c.still > 0.1 + 1e-6);
  console.log(`${SIZE}v${SIZE} IQ ${IQ} ${JSON.stringify(SET)}${REACT !== null ? ' react ' + REACT : ''} seeds ${S0}-${S1}: ${all.length} catches off a pass; still over 0.1 s: ${st.length} (${pc(st.length, all.length)}); slow at the catch (under 2.5 m/s) ${all.filter(c => c.v < 2.5).length}, of them still ${pc(st.filter(c => c.v < 2.5).length, all.filter(c => c.v < 2.5).length)}`);
  console.log(`  first act after the catch: median ${f(q(all.map(c => c.actT), .5))} s, 90% ${f(q(all.map(c => c.actT), .9))} s; still, longest stretch: median ${f(q(all.map(c => c.still), .5))}, 90% ${f(q(all.map(c => c.still), .9))}; in the air median ${f(q(all.map(c => c.fly), .5))} s`);
  for (const a of ['pass', 'shot', 'finish', 'dribble', 'none']) { const v = all.filter(c => c.act === a); if (v.length) console.log(`  ${a.padEnd(8)} ${String(v.length).padStart(4)}  after ${f(q(v.map(c => c.actT), .5))} s (median), still over 0.1 s ${pc(v.filter(c => c.still > 0.1 + 1e-6).length, v.length)}`); }
  { const v = all.filter(c => c.act === 'pass'); console.log(`  passes: wind-ups in which neither his body nor his facing moves for over 0.1 s (he already faced the throw; only the ball and his arms move): ${v.filter(c => c.strict > 0.1 + 1e-6).length} of ${v.length}`); }
  console.log(`  passes out of the hands under 0.25 s after he got the ball: ${passes.filter(x => x < 0.25 - 1e-6).length} of ${passes.length}; points ${pts}, box ${JSON.stringify(box)}`);
  for (const [n, lo, hi] of [['under 0.35 s after he got it', 0, 0.35], ['later', 0.35, 99]]) { const v = fates.filter(f => f.dt >= lo && f.dt < hi); console.log(`  passes thrown ${n}: ${v.length}, to the other team ${v.filter(f => f.ok === false).length} (${pc(v.filter(f => f.ok === false).length, v.length)}), dead ball ${v.filter(f => f.ok === undefined).length}`); }
  for (const c of st.sort((a, b) => b.still - a.still).slice(0, LIST)) console.log(`   seed ${c.seed} ${c.t.toFixed(2)} s ${c.id}: still ${f(c.still)} s, act ${c.act} at ${f(c.actT)}, came in ${f(c.fly)} s, at ${f(c.v)} m/s`);
})();
