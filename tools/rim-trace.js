// rim-trace.js: WHY IS NOBODY AT THE RIM? Plays 5v5 games headless and, for every dunk and layup, keeps the last 9 s of the floor (20 looks a second) with what each
// defender had chosen and what he thought the run at the rim was worth. It only watches: the score with it is the score without it (--quiet proves it).
//   node tools/rim-trace.js SEED OUT.json [--set k=v,k=v] [--minutes 10] [--quiet]
// Read the files with tools/rim-trace-sum.js.
'use strict';
const fs = require('fs'), { createContext } = require('../sim/context');
const a = process.argv.slice(2), seed = +a[0] || 31, out = a[1], opt = (k, d) => a.includes(k) ? a[a.indexOf(k) + 1] : d, quiet = a.includes('--quiet'), minutes = +opt('--minutes', 10);
const set = Object.fromEntries(opt('--set', '').split(',').filter(Boolean).map(s => { const [k, v] = s.split('='); return [k, isNaN(+v) ? v : +v]; }));
const JS = `(() => {
  P.fiveOn = 1; P.explore = 0; P.oppIQ = 100; P.foulsOn = false; fiveWatch(); __reseed(); STATS.keepAll = true;
  const W = window, watchIt = ${!quiet}, r = v => Math.round(v * 100) / 100, CLIPS = [], EV = [], THINK = []; let F = []; const RUNS = []; let run = null, wasD = 99;
  const kindOf = q => q === CTX.dfn ? (def.boxing ? 'box' : q.bot && q.bot.rimFirst ? 'rim' : q.bot && q.bot.runBack ? 'back' : 'ball') : q.od ? q.od.k : null;
  const look = () => { const b = ballBody.translation(), A = CTX.att, live = ctl.state === 'held' || ctl.state === 'dribble';
    return { t: r(simTime), st: ctl.state, on: live && A ? A.id : null, want: ctl.state === 'free' && mate.receiving && CTX.off ? CTX.off.id : null, src: ctl.state === 'free' ? loose.src : null, off: rules.poss, ib: !!rules.inbound, ph: rules.phase, b: [r(b.x), r(b.y), r(b.z)], ga: !!pl.finGather, fin: !!(ctl.pending && ctl.pending.finish),
      ch: A && A.bot && A.bot.choice ? A.bot.choice.k : null,
      p: players.filter(playerOn).map(q => { const t = fivePos(q), v = fiveVel(q), g = q === CTX.dfn ? null : q.od && q.od.g; return [q.id, r(t.x), r(t.z), r(v.vx || 0), r(v.vz || 0), r(fiveHigh(q)), kindOf(q), g ? [r(g.x), r(g.z)] : null, guardOf(q).id, q === CTX.dfn ? 2 : q.h && q.h.sprint ? 1 : 0]; }) }; };
  // EVERY RUN AT THE RIM, not only the ones that ended in a dunk: the man with the ball crosses 6 m from the rim, dribbling, coming at it at 2 m/s or more. How many bodies stand
  // in front of him then (nearer the rim, within 0.9 m of his line), and what came of it in the next 3 s.
  const runs = () => {
    if (run && (simTime - run.t > 3 || rules.poss !== run.team)) { run.end = ctl.state; RUNS.push(run); run = null; }
    if (ctl.state !== 'dribble' || !CTX.att || rules.inbound) { wasD = 99; return; }
    const A = CTX.att, t = playerBody.translation(), H = attacks(A.team), dx = H.x - t.x, dz = H.z - t.z, d = Math.hypot(dx, dz) || 1, cl = (pl.vx * dx + pl.vz * dz) / d;
    if (!run && d <= 6 && wasD > 6 && wasD < 50 && cl >= 2) { let ahead = 0, near = 9; for (const q of players) if (playerOn(q) && q.team !== A.team) { const o = fivePos(q), a = ((o.x - t.x) * dx + (o.z - t.z) * dz) / d, l = Math.abs((o.x - t.x) * dz - (o.z - t.z) * dx) / d; if (a > 0 && a < d + 0.5 && l < 0.9) ahead++; near = Math.min(near, Math.hypot(o.x - t.x, o.z - t.z)); } run = { t: simTime, team: A.team, who: A.id, cl: r(cl), ahead, near: r(near) }; }
    wasD = d;
  };
  if (watchIt) {
    const _ss = W.statsShotStart; W.statsShotStart = function (from, aim, kind) { _ss.apply(this, arguments); const c = STATS.cur; if (!c) return;
      const sh = CTX.att, f = sh.body.translation(), H = attacks(sh.team); let n = 1e9; for (const q of players) if (playerOn(q) && q.team !== sh.team) { const t = fivePos(q); n = Math.min(n, Math.hypot(t.x - f.x, t.z - f.z)); }
      c.nearDef = r(n); c.poss0 = STATS.poss.length ? STATS.poss[STATS.poss.length - 1] : null;
      if (c.kind === 'dunk' || c.kind === 'layup') { c.clip = CLIPS.length; CLIPS.push({ t: simTime, H: { x: H.x, z: H.z }, F: [...F, look()], T: THINK.filter(o => o.t > simTime - 9) }); } };
    // the same look with one belief changed at a time: how much better (points) the best place at the rim scores than the place he took. Over 0: that belief kept him away
    const shot0 = W.fiveShotOf, margin = (p, g, up) => { const Q = offDefFacts(p), h = Q.A.find(q => q.on); if (!h) return null; if (up) up(Q, h); const l = h.dr, at = k => { const d = Math.max(0.6, Math.min(l * 0.6, k)); return { x: Q.H.x + (h.x - Q.H.x) / l * d, z: Q.H.z + (h.z - Q.H.z) / l * d }; };
      return r(Math.max(...[1, 1.7, 2.5, 4].map(k => offDefScore(Q, at(k)))) - offDefScore(Q, { x: g[0], z: g[1], keep: true })); };
    const withP = (o, f) => { const was = {}; for (const k in o) { was[k] = P[k]; P[k] = o[k]; } try { return f(); } finally { Object.assign(P, was); } };
    // a jump shot as its shooter weighs his own (Bot.shotValue: on the green as often as his hands are), instead of on the green every time; at the rim as it was
    const asShooter = (q, m, H, gap) => { const d = Math.hypot(m.x - H.x, m.z - H.z), k = q.kit.off; return d < P.closeRange ? shot0(q, m, H, gap) : (q.bot || homeBot).shotValue(d, isThreeSpot(m, H), 0.6 * Math.max(0, 1 - gap / 2.5), { close: k.rateClose, mid: k.rateMid, three: k.rateThree }).ep; };
    const asShot = f => { W.fiveShotOf = asShooter; try { return f(); } finally { W.fiveShotOf = shot0; } };
    const finLive = (Q, h) => { const l = h.dr; h.fin = W.fiveShotOf(h.q, { x: Q.H.x - (Q.H.x - h.x) / l * Math.min(l, 1.2), z: Q.H.z - (Q.H.z - h.z) / l * Math.min(l, 1.2) }, Q.H, 1.5); };
    // what jump shots really brought on seeds 31 to 46 of all2 (a693f42): threes 1.80 open to 1.52 tight, twos past 3 m 1.8 to 1.5
    const asBrought = (q, m, H, gap) => { const d = Math.hypot(m.x - H.x, m.z - H.z), k = Math.min(1, gap / 2.5); return d < P.closeRange ? shot0(q, m, H, gap) : Math.min(shot0(q, m, H, gap), isThreeSpot(m, H) ? 1.52 + 0.28 * k : 1.5 + 0.3 * k); };
    const brought = f => { W.fiveShotOf = asBrought; try { return f(); } finally { W.fiveShotOf = shot0; } };
    const noJ = (Q, h) => { h.open = h.tight = 0; }, alone = (Q, h) => { h.past = 1; }, noLeak = Q => { Q.finG = 0; };
    const vary = (p, g) => ({ 'as it is': margin(p, g), 'jump shots as their shooter weighs them': asShot(() => margin(p, g)), 'jump shots at what they brought': brought(() => margin(p, g)), 'a finish being gathered is not a dead ball': margin(p, g, finLive), 'real start and braking': withP({ defAccel: 7, realDecel: 8.5 }, () => margin(p, g)),
      'a body stops 70% of runs, not 35%': withP({ odStop: 0.7 }, () => margin(p, g)), 'the man coming at the rim is not about to shoot a jumper': margin(p, g, noJ), 'no team-mate counted as covering the run': margin(p, g, alone), 'nothing to gain by leaking out': margin(p, g, noLeak),
      'not a jumper + 70%': withP({ odStop: 0.7 }, () => margin(p, g, noJ)), 'what they brought + 70%': brought(() => withP({ odStop: 0.7 }, () => margin(p, g))), 'what they brought + not a jumper': brought(() => margin(p, g, noJ)), 'all three': brought(() => withP({ odStop: 0.7 }, () => margin(p, g, noJ))) });
    // what a defender off the ball believed as he looked, when the man with the ball was within 14 m of the rim: the run at it, the best place in front of it, and the place he took
    const _th = W.offDefOpenThink; W.offDefOpenThink = function (p) {
      let o = null;
      if (offDefLive() && !rules.inbound) { const Q = offDefFacts(p), h = Q.A.find(q => q.on); if (h && h.dr < 14) {
        const m = Q.A.find(q => q.q === Q.M), at = k => { const l = h.dr, d = Math.max(0.6, Math.min(l * 0.6, k)); return { x: Q.H.x + (h.x - Q.H.x) / l * d, z: Q.H.z + (h.z - Q.H.z) / l * d }; };
        const spots = [1, 1.7, 2.5, 4].map(at), sc = spots.map(s => offDefScore(Q, { ...s })), i = sc.indexOf(Math.max(...sc)), g0 = { ...spots[i], top: Q.top, own: 1 }, cv = offDefCover(g0, h, h.q === Q.M ? 1 : Q.iq.helpIn(), Q.wall);
        const val = q => { const v = Math.max(q.tight + (q.open - q.tight) * Math.min(1, q.gap / 2.5), q.fin * q.past); return [r(q.ease), r(v), r(q.lane)]; };
        o = { t: r(simTime), id: p.id, dr: r(h.dr), fin: r(h.fin), past: r(h.past), onVal: val(h)[1], cut: r(cv.past), rimS: r(sc[i]), gets: r(offDefGets(Q, null, Q.top).pts), man: val(m), manOpen: r(m.open), manTight: r(m.tight), manGap: r(m.gap), others: Q.A.filter(q => q !== h && q !== m).map(val), covers: Q.D.map(d => [d.q.id, r(offDefCover(d, h, h.q === guardOf(d.q) ? 1 : P.odTrust, offDefWall(d.q)).past)]) }; } }
      _th.apply(this, arguments);
      if (o && p.od && p.od.g) { const Q = offDefFacts(p); o.k = p.od.k; o.g = [r(p.od.g.x), r(p.od.g.z)]; o.s = r(offDefScore(Q, { x: p.od.g.x, z: p.od.g.z, keep: true })); o.hurry = r(p.od.hurry || 0); o.v = vary(p, o.g); THINK.push(o); while (THINK.length && THINK[0].t < simTime - 12) THINK.shift(); } };
  }
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, every = Math.max(1, Math.round(P.hz / 20)); let n = 0;
  while (rules.phase !== 'over' && simTime < 2400) { W.__demo.play(1, pad); if (watchIt) runs(); if (watchIt && ++n % every === 0) { F.push(look()); if (F.length > 180) F.shift(); } }
  const body = players.filter(playerOn).map(p => { const f = p.fat; return { id: p.id, team: p.team, a0: defStartOf(p), top: bodyTopOf(p), D: defBrakeOf(p), jog: ownJog(p), old: ownTop(p), slide: defSlideOf(p), lag: offDefLag(p), react: (p.bot || homeBot).react, reach: rimReachOf(p) }; });
  return JSON.stringify({ over: rules.phase === 'over', sim: simTime, box: rules.box, poss: STATS.poss, shots: STATS.shots, RUNS, body, CLIPS });
})()`;
(async () => {
  const w = Date.now(), g = await createContext({ seed, log: false, settings: { ...set, fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: minutes, explore: 0, oppIQ: 100, foulsOn: false } });
  const o = JSON.parse(g.run(JS)); o.seed = seed; o.set = set; if (out) fs.writeFileSync(out, JSON.stringify(o));
  console.log('seed', seed, JSON.stringify(set), o.over ? 'over' : 'NOT OVER', o.box.home.pts + '-' + o.box.away.pts, 'sim', o.sim.toFixed(2), 'shots', o.shots.length, 'dunks', o.shots.filter(s => s.kind === 'dunk').length, 'open', o.shots.filter(s => s.kind === 'dunk' && s.nearDef > 1.829).length, ((Date.now() - w) / 1000).toFixed(0) + ' s');
})().catch(e => { console.error(e); process.exit(1); });
