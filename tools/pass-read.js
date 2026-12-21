// pass-read.js (P2, passRead): when does a defender start for a pass, against the passer's wind-up and the release?
//
//   node tools/pass-read.js [--size 5|2] [--seeds 1-2] [--minutes 10] [--set passRead=0] [--list 0]
//
// Bot games (5v5 full court, or 2v2 half court), IQ 100. For every pass to a team-mate (throw-ins apart) it notes the first frame of the
// wind-up (t0), the release, and the first step any defender is sent for the ball by the game's own chase calls (fiveChase,
// rulesDefChase, passReadGo: wrapped, they run unchanged). Then what became of it: caught by his own side, taken by the other.
// Counting only: nothing here says how it looks.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZE = +arg('--size', 5), [S0, S1 = S0] = arg('--seeds', '1-2').split('-').map(Number), MIN = +arg('--minutes', 10), LIST = +arg('--list', 0), SET = TS.fromArgs(args).settings;
const GAME = () => `(() => {
  ${TS.applyJs(SET)}
  P.explore = 0;
  ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'half'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  const out = [], kept = []; let cur = null, pdSeen = null, go = null, sent = new Set();
  const mark = (who, g) => { if (g && cur && who && who.team !== cur.team) { if (!go) go = { t: simTime, id: who.id }; if (!sent.has(who.id)) sent.add(who.id); } return g; };
  const fc = fiveChase; fiveChase = function (p) { return mark(p, fc.apply(this, arguments)); };
  const rc = rulesDefChase; rulesDefChase = function () { return mark(CTX.dfn, rc.apply(this, arguments)); };
  if (typeof passReadGo === 'function') { const pr = passReadGo; passReadGo = function (p) { return mark(p, pr.apply(this, arguments)); }; }
  while (rules.phase !== 'over' && simTime < ${MIN} * 60 * 1.6) {
    const pd = ctl.pending;
    if (pd && pd !== pdSeen && ['chest', 'bounce', 'lob'].includes(pd.kind) && pd.target === 'mate' && !rules.inbound && rules.phase === 'live') { pdSeen = pd; cur = { t0: simTime - pd.t, team: CTX.att.team, rel: null, kind: pd.kind, to: CTX.off, guard: guardOf(CTX.off) }; go = null; sent = new Set(); }
    D.play(1, pad);
    if (!cur) continue;
    if (cur.rel === null) { if (ctl.state === 'free' && PASS_SOURCES.includes(loose.src)) cur.rel = loose.t; else if (!ctl.pending) { if (rules.phase === 'live') { cur.kt = simTime; cur.read = !!go; cur.keptBy = CTX.att && CTX.att.team === cur.team; } if (cur.kt) kept.push({ read: cur.read, own: cur.keptBy }); cur = null; continue; }
      else if (ctl.state === 'free') { cur = null; continue; } }   // kept the ball (M99): no pass; or it went loose another way
    if (cur.rel !== null && cur.line === undefined) { const a = playerBody.translation(), r = fivePos(cur.to); cur.line = players.filter(q => playerOn(q) && q.team !== cur.team).map(q => { const t = fivePos(q); return { id: q.id, d: offSegDist(t.x, t.z, a.x, a.z, r.x, r.z) }; }); }
    const hand = ctl.state === 'held' || ctl.state === 'dribble' || ctl.state === 'mate';
    if (cur.rel !== null && (hand || rules.phase !== 'live' || simTime - cur.rel > 3)) {
      const end = !hand ? 'dead' : CTX.att.team === cur.team ? 'own' : 'stolen', by = end === 'stolen' ? CTX.att.id : null, ln = cur.line || [], near = ln.reduce((m, o) => o.d < m.d ? o : m, { d: 99 });
      out.push({ w: cur.rel - cur.t0, go: go ? go.t - cur.t0 : null, read: go ? go.t < cur.rel : false, end, by, bySent: by ? sent.has(by) : null, byGuard: by ? cur.guard && cur.guard.id === by : null, byLine: by ? +((ln.find(o => o.id === by) || {}).d ?? 99).toFixed(2) : null, byNearest: by ? near.id === by : null, flight: +(simTime - cur.rel).toFixed(2) });
      cur = null; go = null;
    }
  }
  const B = rules.box; return JSON.stringify({ out, kept, poss: B.home.poss + B.away.poss, stl: (B.home.stl || 0) + (B.away.stl || 0) });
})()`;
(async () => {
  const G = [];
  for (let seed = S0; seed <= S1; seed++) { const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: SIZE === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: SIZE === 5 ? 'full' : 'half', gameMinutes: MIN, explore: 0, oppIQ: 100 } }); G.push({ seed, ...JSON.parse(g.run(GAME())) }); }
  const R = G.flatMap(g => g.out), med = v => v.length ? [...v].sort((a, b) => a - b)[v.length >> 1] : NaN, f = x => isNaN(x) ? '-' : x.toFixed(2);
  const row = (name, S) => { const gone = S.filter(r => r.go !== null); return `| ${name} | ${S.length} | ${f(med(S.map(r => r.w)))} | ${gone.length} | ${S.filter(r => r.read).length} | ${f(med(gone.map(r => r.go)))} | ${f(med(gone.map(r => r.go - r.w)))} | ${S.filter(r => r.end === 'stolen').length} | ${S.filter(r => r.end === 'stolen' && r.read).length} |`; };
  console.log(`${SIZE}v${SIZE}, seeds ${S0}-${S1}, ${MIN} min, IQ 100${Object.keys(SET || {}).length ? ', ' + JSON.stringify(SET) : ''}`);
  console.log('| passes | n | wind-up s (median) | a defender sent for it | sent before the release | first sent, s after the wind-up began (median) | ... s after the release | stolen | stolen after a read |');
  console.log('|---|---|---|---|---|---|---|---|---|');
  console.log(row('all', R));
  console.log(row('wind-up under 0.1 s', R.filter(r => r.w < 0.1)));
  console.log(row('wind-up 0.1 s or more', R.filter(r => r.w >= 0.1)));
  const K = G.flatMap(g => g.kept); console.log(`wind-ups that ended with the ball kept (no pass): ${K.length}; a defender had gone for the lane on a read in ${K.filter(k => k.read).length} of them`);
  const St = R.filter(r => r.end === 'stolen'); console.log(`stolen ${St.length}: the stealer had been sent for it ${St.filter(r => r.bySent).length}; he guarded the receiver ${St.filter(r => r.byGuard).length}; he was the defender nearest the line at the release ${St.filter(r => r.byNearest).length}; his distance to the line at the release (median) ${f(med(St.map(r => r.byLine)))} m; within 0.5 m of it ${St.filter(r => r.byLine < 0.5).length}`);
  if (LIST) for (const r of St) console.log(JSON.stringify(r));
})();
