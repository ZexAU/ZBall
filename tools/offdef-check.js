// offdef-check.js (M105): where 5v5's defenders off the ball stand, and what it costs or brings. Whole headless games, seeded; the game is only read (--log DIR: each
// game's log, the same line for line as tools/stall-find.js --log's).
//   node tools/offdef-check.js [--seeds 1-2] [--set fiveDefOpen=0,explore=0.2] [--log DIR] [--json FILE]
// listed: share of the time (ball in a man's hands, live, no throw-in; each of the four every 0.05 s) a defender stands within 1 m of any place M97's fixed list offers
//   him at that moment (guard, help, switch, rim, back, box: offDefOptions, asked with no error of judgement); first: within 1 m of the one the list itself would take.
// man3: share of the time within 3 m of his own man while the ball is over 16 m from the rim he defends. dbl: share of steps with two defenders within 1.5 m of an
// attacker without the ball. mates: share with two defenders off the ball within 1.5 m of each other. open rim: shots from within 2 m, and those with no defender within 1.5 m.
// won: balls won in play (a steal, a defensive rebound): how often a man off the ball of the side that won it was already past half court toward the rim it now attacks (AHEAD), and at least 3 m nearer that
//   rim than every man of the other side (CLEAR); points of that possession with and without; scored within 6 s.
'use strict';
const fs = require('fs'), path = require('path'), { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [S0, S1 = S0] = arg('--seeds', '1-2').split('-').map(Number), LOGD = arg('--log', null), JSONF = arg('--json', null), RUN = TS.fromArgs(args);
const GAME = `(() => { ${TS.applyJs(RUN.settings)}
  P.fiveOn = 1; fiveWatch(); __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  const R = { n: 0, listed: 0, first: 0, far: 0, man3: 0, steps: 0, dbl: 0, mates: 0, rimN: 0, rimOpen: 0, place: 0, placeMax: 0, frozen: 0, act: {}, won: [], run: 0, half: {} };
  let k = 0, shots = null, prev = null, pl0 = null, stuck = 0, sig = '';
  const on = () => players.filter(playerOn), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  while (rules.phase !== 'over' && simTime < 2400) {
    D.play(1, pad); k++;
    const P1 = on().map(p => { const t = fivePos(p); return { p, x: t.x, z: t.z }; });
    if (prev) for (const a of P1) { const b = prev.find(q => q.p === a.p); if (!b) continue; const d = dist(a, b); if (d > 0.5) { R.place++; R.placeMax = Math.max(R.placeMax, d); } if (a.p.team !== roles.pl && a.p !== CTX.dfn) R.run += d > 0.5 ? 0 : d; }
    prev = P1;
    const s = ctl.state + roles.pl + STATS.shots.length + rules.box.home.poss + rules.box.away.poss; if (s !== sig || ctl.state === 'dribble') { sig = s; stuck = simTime; } else if (simTime - stuck > 120) { R.frozen = 1; break; }
    const live = (ctl.state === 'held' || ctl.state === 'dribble') && rules.phase === 'live' && !rules.inbound, at = p => P1.find(q => q.p === p);
    if (STATS.cur !== shots) { shots = STATS.cur; const a = at(CTX.att), H = attacks(CTX.att.team); if (shots && !shots.ft && a && dist(a, H) < 2) { R.rimN++; if (!P1.some(q => q.p.team !== CTX.att.team && dist(q, a) < 1.5)) R.rimOpen++; } }
    // a ball won in play: the last possession began with it
    const team = roles.pl, po = (STATS.poss || [])[STATS.poss.length - 1];
    if (pl0 && team !== pl0.team && live && po && /steal|rebound/.test(po.how || po.start || JSON.stringify(po))) { const H = attacks(team), foes = P1.filter(q => q.p.team !== team), me = P1.filter(q => q.p.team === team && q.p !== CTX.att), fr = Math.min(...foes.map(q => dist(q, H)));
      R.won.push({ t: +simTime.toFixed(2), team, i: STATS.poss.length - 1, ahead: me.filter(q => q.x * H.s > 0).length, clear: me.filter(q => q.x * H.s > 0 && dist(q, H) < fr - 3).length, pts0: rules.box[team].pts }); }
    if (live) pl0 = { team };
    for (const w of R.won) { if (w.pts6 == null && simTime - w.t > 6) w.pts6 = rules.box[w.team].pts - w.pts0; if (w.pts == null && STATS.poss.length - 1 > w.i) w.pts = rules.box[w.team].pts - w.pts0; }
    if (!live || k % 6) continue;
    R.steps++; const T = CTX.att.team, B = at(CTX.att), Ds = P1.filter(q => q.p.team !== T), off = Ds.filter(q => q.p !== CTX.dfn), H = attacks(T);
    if (P1.some(a => a.p.team === T && a.p !== CTX.att && Ds.filter(q => dist(q, a) < 1.5).length > 1)) R.dbl++;
    if (off.some((a, i) => off.some((b, j) => j > i && dist(a, b) < 1.5))) R.mates++;
    const was = P.iqNoise; P.iqNoise = 0;
    for (const q of off) { const O = offDefOptions(q.p).sort((a, b) => b.s - a.s); R.n++; if (O.some(o => dist(o.g, q) < 1)) R.listed++; if (dist(O[0].g, q) < 1) R.first++;
      if (dist(B, H) > 16) { R.far++; if (dist(at(guardOf(q.p)), q) < 3) R.man3++; } const a = q.p.od ? q.p.od.k : '-'; R.act[a] = (R.act[a] || 0) + 1; }
    P.iqNoise = was;
  }
  const x = rules.box; return JSON.stringify({ ...R, sim: simTime, pts: [x.home.pts, x.away.pts], poss: [x.home.poss, x.away.poss], tov: x.home.tov + x.away.tov, oreb: x.home.oreb + x.away.oreb, dreb: x.home.dreb + x.away.dreb, fga: x.home.fga + x.away.fga, passes: window.__log.lines().filter(l => / PASS /.test(l)).length });
})()`;
(async () => {
  TS.print(RUN); const G = [];
  for (let seed = S0; seed <= S1; seed++) {
    const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), r = JSON.parse(g.run(GAME)); r.seed = seed; G.push(r);
    if (LOGD) { fs.mkdirSync(LOGD, { recursive: true }); fs.writeFileSync(path.join(LOGD, '5v5-' + seed + '.txt'), JSON.parse(g.run('JSON.stringify(window.__log.lines())')).join('\n') + '\n'); }
    console.error('seed ' + seed + ': ' + r.pts.join('-') + ', ' + (r.frozen ? 'FROZEN' : 'over') + ' at ' + r.sim.toFixed(0) + ' s');
  }
  if (JSONF) fs.writeFileSync(JSONF, JSON.stringify(G));
  const s = f => G.reduce((a, r) => a + f(r), 0), pc = (a, b) => (b ? 100 * a / b : 0).toFixed(1) + '%', ppp = G.map(r => (r.pts[0] + r.pts[1]) / (r.poss[0] + r.poss[1])), m = ppp.reduce((a, v) => a + v, 0) / ppp.length;
  console.log(`games ${G.length}, placements over 0.5 m ${s(r => r.place)}, frozen ${s(r => r.frozen)}`);
  console.log(`points a possession ${(s(r => r.pts[0] + r.pts[1]) / s(r => r.poss[0] + r.poss[1])).toFixed(3)}; a game: ${ppp.map(v => v.toFixed(2)).join(' ')}; spread between games (sd) ${Math.sqrt(ppp.reduce((a, v) => a + (v - m) ** 2, 0) / Math.max(1, ppp.length - 1)).toFixed(3)}; possessions ${s(r => r.poss[0] + r.poss[1])}, turnovers ${s(r => r.tov)}, shots ${s(r => r.fga)}, offensive rebounds ${pc(s(r => r.oreb), s(r => r.oreb + r.dreb))}`);
  console.log(`listed ${pc(s(r => r.listed), s(r => r.n))}, first ${pc(s(r => r.first), s(r => r.n))}, man3 ${pc(s(r => r.man3), s(r => r.far))}`);
  console.log(`dbl ${pc(s(r => r.dbl), s(r => r.steps))}, mates ${pc(s(r => r.mates), s(r => r.steps))}, open rim ${s(r => r.rimOpen)} of ${s(r => r.rimN)}; run by defenders off the ball ${(s(r => r.run) / G.length).toFixed(0)} m a game`);
  const A = {}; for (const r of G) for (const [k, v] of Object.entries(r.act)) A[k] = (A[k] || 0) + v; console.log('time on each choice: ' + Object.entries(A).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + pc(v, s(r => r.n))).join(', '));
  const W = G.flatMap(r => r.won), row = (n, L) => `${n}: ${L.length} (${pc(L.length, W.length)}), points ${(L.reduce((a, w) => a + (w.pts || 0), 0) / Math.max(1, L.length)).toFixed(2)}, within 6 s ${(L.reduce((a, w) => a + (w.pts6 || 0), 0) / Math.max(1, L.length)).toFixed(2)}`;
  console.log(`balls won in play ${W.length}; ` + [row('somebody ahead', W.filter(w => w.ahead)), row('somebody clear', W.filter(w => w.clear)), row('nobody ahead', W.filter(w => !w.ahead))].join('; '));
})();
