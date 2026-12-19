// meet-check.js (M146): what does the man a pass is for do while the ball is on its way?
//
//   node tools/meet-check.js [--sizes 5,2] [--seeds 1-4] [--set meetPass=0] [--iq 100] [--list 0]
//
// Full-court bot games, as tools/role-speed.js plays them. For each pass thrown to a team-mate (throw-ins apart: they are not changed) his own body is read every physics step till the ball is somebody's or dead.
//   STANDS       through the whole second half of a flight he caught: never over 0.3 m/s, never off the floor, turned under 5 degrees in all
//   at the throw / half way / as it arrives: his speed at or under 0.3 m/s at that one moment (the count in the task's Why)
//   MEANT FOR    caught by the man it was for
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '5,2').split(',').map(Number), [S0, S1 = S0] = arg('--seeds', '1-4').split('-').map(Number), LIST = +arg('--list', 0), IQ = +arg('--iq', 100), SET = TS.fromArgs(args).settings;
const GAME = size => `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = ${IQ};
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const out = { n: 0, got: 0, own: 0, lost: 0, dead: 0, over: 0, oob: 0, kinds: {}, R: [], list: [], miss: [], bumps: 0 }; let f = null, had = null;
  const pt = passTo; passTo = function (kind, target) { const r = pt.apply(this, arguments); if (target === 'mate' && !rules.inbound) { out.n++; const k = mate.plan && mate.plan.k ? mate.plan.k : 'as before'; out.kinds[k] = (out.kinds[k] || 0) + 1; f = { p: CTX.off, by: CTX.att, t: simTime, k, kind, s: [], d: hyp(mate.x - playerBody.translation().x, mate.z - playerBody.translation().z) }; } return r; };
  const say = rulesSay; rulesSay = function (m) { if (/(stepped|took off from) out of bounds/.test(m)) { out.oob++; if (had) out.over++; } return say.apply(this, arguments); };
  while (rules.phase !== 'over' && simTime < 1500) {
    D.play(1, pad);
    if (had && (simTime - had.t > 1.5 || CTX.att !== had.p)) had = null;
    if (!f) continue;
    const hand = ctl.state === 'held' || ctl.state === 'dribble' || ctl.state === 'mate';
    const m = roleMotion(f.p), q = fivePos(f.p); f.s.push([simTime - f.t, hyp(m.vx, m.vz), m.yaw, fiveHigh(f.p), q.x, q.z]);
    if (!hand && rules.phase === 'live' && simTime - f.t < 4) continue;
    if (!hand) out.dead++;
    else if (CTX.att === f.p) {
      out.got++; had = { p: f.p, t: simTime }; const S = f.s.slice(0, -1), T = S.length ? S[S.length - 1][0] : 0, H2 = S.filter(s => s[0] >= T / 2); if (S.length < 3) { f = null; continue; }
      let turn = 0; for (let i = 1; i < H2.length; i++) turn += Math.abs(wrap(H2[i][2] - H2[i - 1][2])); const top = Math.max(...H2.map(s => s[1])), up = Math.max(...H2.map(s => s[3])), still = top <= 0.3 && up <= 1e-4 && turn < 5 * Math.PI / 180;
      out.R.push({ T, a: S[0][1], h: H2[0][1], z: S[S.length - 1][1], still, slow: top <= 0.3, k: f.k, gone: hyp(S[S.length - 1][4] - S[0][4], S[S.length - 1][5] - S[0][5]) });
      if (still && out.list.length < ${LIST}) out.list.push([f.t.toFixed(2), f.p.id, f.kind, f.k, 'flight ' + T.toFixed(2)].join('  '));
    } else { const own = CTX.att.team === f.p.team; if (own) out.own++; else out.lost++; if (out.miss.length < ${LIST}) out.miss.push(['not his', f.t.toFixed(2), f.by.id + ' to ' + f.p.id, f.kind, f.k, (own ? 'back to ' : 'taken by ') + CTX.att.id, 'after ' + (simTime - f.t).toFixed(2), f.s.length > 1 ? 'his speed at the throw ' + f.s[0][1].toFixed(1) : '', 'from ' + f.d.toFixed(1) + ' m'].join('  ')); }
    f = null;
  }
  const B = rules.box; return JSON.stringify({ ...out, pts: B.home.pts + B.away.pts, poss: B.home.poss + B.away.poss, tov: B.home.tov + B.away.tov });
})()`;
(async () => {
  for (const size of SIZES) {
    const G = []; for (let seed = S0; seed <= S1; seed++) { const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }); G.push({ seed, ...JSON.parse(g.run(GAME(size))) }); }
    const pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(0) + '%', sum = k => G.reduce((a, g) => a + g[k], 0), R = G.flatMap(g => g.R), med = v => [...v].sort((a, b) => a - b)[v.length >> 1] || 0;
    console.log(`${size}v${size}, seeds ${S0}-${S1}, IQ ${IQ}${Object.keys(SET || {}).length ? ', ' + JSON.stringify(SET) : ''}`);
    console.log(`  STANDS through the second half of the flight: ${pc(R.filter(r => r.still).length, R.length)} of ${R.length} catches (a game: ${G.map(g => pc(g.R.filter(r => r.still).length, g.R.length)).join(', ')}); slow, turning or not: ${pc(R.filter(r => r.slow).length, R.length)}`);
    console.log(`  at or under 0.3 m/s at the throw ${pc(R.filter(r => r.a <= 0.3).length, R.length)}, half way ${pc(R.filter(r => r.h <= 0.3).length, R.length)}, as it arrives ${pc(R.filter(r => r.z <= 0.3).length, R.length)}; flight ${med(R.map(r => r.T)).toFixed(2)} s, he goes ${med(R.map(r => r.gone)).toFixed(2)} m (middle case)`);
    console.log(`  passes ${sum('n')}: MEANT FOR him and caught by him ${pc(sum('got'), sum('n'))} (a game: ${G.map(g => pc(g.got, g.n)).join(', ')}), another of his side ${sum('own')}, the other side ${sum('lost')}, dead ${sum('dead')}; stepped over a line with the ball ${sum('oob')}, ${sum('over')} of them within 1.5 s of such a catch`);
    const K = {}; for (const g of G) for (const k in g.kinds) K[k] = (K[k] || 0) + g.kinds[k]; console.log('  what he does: ' + Object.entries(K).map(([k, v]) => `${k} ${v} (stands ${R.filter(r => r.k === k && r.still).length})`).join(', '));
    console.log(`  points a possession ${(sum('pts') / sum('poss')).toFixed(2)} (a game: ${G.map(g => (g.pts / g.poss).toFixed(2)).join(', ')}), turnovers ${pc(sum('tov'), sum('poss'))} of ${sum('poss')} (${G.map(g => pc(g.tov, g.poss)).join(', ')})`);
    for (const g of G) for (const l of [...g.list, ...g.miss]) console.log('    seed ' + g.seed + '  ' + l);
  }
})();
