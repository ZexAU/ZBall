// jump-count.js (M127): who jumps, for what, and what came of it.
//
//   node tools/jump-count.js [--size 5|2] [--seeds 1-4] [--minutes 10] [--set jumpAll=0] [--list 10]   full-court bot games
//   node tools/jump-count.js staged [--set jumpAll=0]                                               a ball coming down between two men, one told to fetch it and one not
//
// A jump for a loose ball: "had it" (he came down with it, or took it in the air), "beaten" (somebody else had it before he was down, or it was touched on its way), "for nothing" (nobody
// touched it and he did not get it: the reading of when was wrong). Men by the job they had as they left the floor: handler, guard, off (the man off the ball), help, spot.
// Jumps of the man on the ball count only while the ball is loose. Rebounds: the game's own count, and how many were taken with the feet off the floor.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZE = +arg('--size', 5), [S0, S1] = arg('--seeds', '1-4').split('-').map(Number), MIN = +arg('--minutes', 10), LIST = +arg('--list', 0), SET = TS.fromArgs(args).settings;
const COMMON = `const JOB = { att: 'handler', dfn: 'guard', off: 'off', help: 'help', spot: 'spot' }, rec = p => p === CTX.off ? mate : p.h, on = () => players.filter(playerOn), feet = p => Math.max(0, fiveHigh(p));
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, D = window.__demo, loose = () => ctl.state === 'free';`;
const GAME = `(() => {
  ${TS.applyJs(SET)}
  ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed(); ${COMMON}
  const J = new Map(), done = [], reb = { n: 0, air: 0, by: {} }; let was = new Map(on().map(p => [p, feet(p)])), st0 = ctl.state, reb0 = 0;
  const own = p => p === CTX.att && !loose();
  // at the release: the game's contest model (src/defender.js) for each man in the air for this shot, as he is, and as he would be standing there with a hand up
  const read = defContest; defContest = (from, line) => { const L = line || from, H = goalFor(from.x), hx = H.x - L.x, hz = H.z - L.z;
    for (const [p, j] of J) if (j.kind !== 'ball') { const t = fivePos(p), s = bodySize(p), lx = t.x - L.x, lz = t.z - L.z, stand = 0.5 * s.h + 0.79 * s.ws;
      const i = { d: Math.hypot(from.x - t.x, from.z - t.z), ang: Math.acos(Math.max(-1, Math.min(1, (lx * hx + lz * hz) / ((Math.hypot(lx, lz) || 1) * (Math.hypot(hx, hz) || 1))))) * 180 / Math.PI, relY: from.y };
      j.c = defContestModel({ ...i, handY: feet(p) + stand, effort: 'jump' }).c; j.c0 = defContestModel({ ...i, handY: stand, effort: 'stand' }).c; }
    return read(from, line); };
  while (rules.phase !== 'over' && simTime < 2400) {
    const jobs = new Map(on().map(p => [p, p.role])), up0 = new Map(on().map(p => [p, feet(p)])), v0 = { ...ballBody.linvel() }, wasLoose = loose();
    D.play(1, pad);
    const v = ballBody.linvel(), b = ballBody.translation(), hit = wasLoose && loose() && Math.hypot(v.x - v0.x, v.y - v0.y + P.gravity / P.hz, v.z - v0.z) > 0.6;
    const taker = wasLoose && !loose() ? CTX.att : null, n = rules.box.home.oreb + rules.box.home.dreb + rules.box.away.oreb + rules.box.away.dreb;
    if (n > reb0) { reb0 = n; reb.n++; const p = CTX.att, a = up0.get(p) > 0.02; if (a) { reb.air++; const k = JOB[jobs.get(p)]; reb.by[k] = (reb.by[k] || 0) + 1; } }
    for (const p of on()) {
      const f = feet(p), w = was.get(p) || 0; let j = J.get(p);
      if (!j && f > 0.05 && !(w > 0.05) && rules.phase === 'live') {
        const r = rec(p), kind = p === CTX.att ? (loose() ? 'ball' : null) : p === CTX.dfn ? (loose() && !(track && track.kind === 'shot' && !track.rim && !track.board) ? 'ball' : 'shot') : r.hop || (${SET.jumpAll === 0 ? 'true' : 'false'} ? 'shot' : 'fall');
        if (kind) { j = { p, t: simTime, job: JOB[jobs.get(p)], kind: kind === 'shot' && ctl.pending && ctl.pending.finish ? 'finish' : kind, out: null, near: 9 }; J.set(p, j); }
      }
      if (j) {
        if (j.kind === 'ball' && !j.out) { if (taker === p) j.out = 'had it'; else if (taker || hit || !loose() && !own(p)) j.out = 'beaten'; }
        if (j.kind !== 'ball') { const s = bodySize(p), t = fivePos(p), e = reachEnvelope({ x: t.x, feetY: f, z: t.z, yaw: (fiveVel(p).yaw) || 0, h: s.h, ws: s.ws }, b); j.near = Math.min(j.near, -e.margin); }
        if (!(f > 0.005)) { j.air = simTime - j.t; if (!j.out) j.out = j.kind === 'ball' ? 'for nothing' : j.near <= 0 ? 'hand at the ball' : 'hand short'; done.push({ t: +j.t.toFixed(2), who: j.p.name, job: j.job, kind: j.kind, out: j.out, air: j.air, near: j.near, c: j.c, c0: j.c0 }); J.delete(p); }
      }
      was.set(p, f);
    }
  }
  const B = rules.box; return JSON.stringify({ done, reb, min: simTime / 60, pts: [B.home.pts, B.away.pts], poss: B.home.poss + B.away.poss, oreb: B.home.oreb + B.away.oreb, dreb: B.home.dreb + B.away.dreb, tov: B.home.tov + B.away.tov, over: rules.phase });
})()`;
const STAGED = `(() => {
  ${TS.applyJs(SET)} P.fiveOn = 1; fiveWatch(); __reseed(); ${COMMON}
  const out = [];
  // the ball dropping from 4 m between two men of different sides 1.1 m apart, everybody else far off, the ball nearer one, nearer the other or between them; the man not told to fetch it only wants to stand where he is; which of them is told to fetch it (fiveChase) is turned round in the second go
  const drop = (told, other, off) => {
    for (let i = 0; i < 120; i++) D.play(1, pad);
    const X = 4, Z = 0; for (const p of on()) if (p !== told && p !== other) { const i = players.indexOf(p); place(p, -8 - i * 0.4, (i % 2 ? 1 : -1) * 5.5); }
    place(told, X - 0.55 + off, Z); place(other, X + 0.55 + off, Z);
    knockLoose({ x: 0, y: 0, z: 0 }, 'staged'); loose.t = -9; mate.receiving = false; ballBody.setTranslation({ x: X, y: 3.6, z: Z }, true); ballBody.setLinvel({ x: 0, y: 2.5, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true); ctl.cooldown = 0; track = null; rules.reb = true; rules.inbound = null; rules.afterMake = null;
    const chase = fiveChase; fiveChase = p => p === told ? chase(p) : null;
    const step = ownBodyStep; ownBodyStep = (p, ...a) => { if (p !== other) return step(p, ...a); p.h.vx = p.h.vz = p.h.wantX = p.h.wantZ = 0; };
    const t0 = simTime, up = {}; let got = null, gair = false, hands = null, m0 = null; const inHand = p => { const z = bodySize(p), t = fivePos(p), e = reachEnvelope({ x: t.x, feetY: feet(p), z: t.z, yaw: fiveVel(p).yaw || 0, h: z.h, ws: z.ws }, ballBody.translation()); return +(e.margin * 100).toFixed(1); };
    while (simTime - t0 < 2 && !got) { const f = new Map([told, other].map(p => [p, feet(p)])); D.play(1, pad); for (const p of [told, other]) if (feet(p) > 0.02 && !up[p.name]) up[p.name] = +(simTime - t0).toFixed(2); const m = [told, other].map(inHand); if (loose()) m0 = m; else { got = CTX.att; hands = m0; gair = (f.get(got) || 0) > 0.02; } }
    fiveChase = chase; ownBodyStep = step; out.push({ told: told.name + ', ' + (0.55 - off).toFixed(2) + ' m off', other: other.name + ', ' + (0.55 + off).toFixed(2) + ' m off', leftTheFloor: up, has: got && got.name, at: +(simTime - t0).toFixed(2), inTheAir: gair, heights: [told, other].map(p => bodySize(p).h), cmInsideTheReachOneStepBefore: hands });
  };
  const place = (p, x, z) => { const y = p.body.translation().y; p.body.setTranslation({ x, y, z }, true); p.body.setNextKinematicTranslation({ x, y, z }); for (const r of [p.f && p.f.mate, p.h]) if (r) Object.assign(r, { x, z, px: x, pz: z, vx: 0, vz: 0 }); const m = fiveVel(p); m.vx = m.vz = 0; };
  for (const off of [0, 0.2, -0.2]) { const s = players.filter(p => p.role === 'spot'), a = s.find(p => p.team === roles.pl), d = s.find(p => p.team !== roles.pl); drop(a, d, off); rulesStart(); for (let i = 0; i < 240; i++) D.play(1, pad); const s2 = players.filter(p => p.role === 'spot'); drop(s2.find(p => p.team !== roles.pl), s2.find(p => p.team === roles.pl), off); rulesStart(); }
  return JSON.stringify(out);
})()`;
(async () => {
  const ctx = seed => createContext({ seed, logMax: 1e4, settings: { fiveOn: SIZE === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: MIN } });
  if (args[0] === 'staged') { for (const r of JSON.parse((await ctx(1)).run(STAGED))) console.log(JSON.stringify(r)); return; }
  const A = [], R = { n: 0, air: 0, by: {} }, L = []; let T = { pts: 0, poss: 0, oreb: 0, dreb: 0, tov: 0 };
  for (let seed = S0; seed <= S1; seed++) {
    const r = JSON.parse((await ctx(seed)).run(GAME)); A.push(...r.done); R.n += r.reb.n; R.air += r.reb.air; for (const k in r.reb.by) R.by[k] = (R.by[k] || 0) + r.reb.by[k]; L.push(...r.done.map(d => ({ seed, ...d })));
    T.pts += r.pts[0] + r.pts[1]; for (const k of ['poss', 'oreb', 'dreb', 'tov']) T[k] += r[k];
    console.log('seed ' + seed + ': ' + r.pts.join(' to ') + ', ' + r.poss + ' possessions, rebounds ' + r.oreb + ' offensive ' + r.dreb + ' defensive, in the air ' + r.reb.air + ' ' + JSON.stringify(r.reb.by) + ', jumps ' + r.done.length + (r.over === 'over' ? '' : '  NOT FINISHED'));
  }
  const tab = {}; for (const d of A) { const k = d.kind + ' | ' + d.job, o = tab[k] = tab[k] || { n: 0, air: 0 }; o.n++; o.air += d.air; o[d.out] = (o[d.out] || 0) + 1; if (d.c !== undefined) (o.c = o.c || []).push(d); else if (d.kind !== 'ball') o.late = (o.late || 0) + 1; }
  for (const k of Object.keys(tab).sort()) { const { n, air, c, late, ...o } = tab[k], avg = f => (c.reduce((a, d) => a + f(d), 0) / c.length).toFixed(2); console.log('  ' + k.padEnd(18) + String(n).padStart(4) + '  ' + Object.entries(o).map(([a, b]) => a + ' ' + b).join(', ') + '; ' + (air / n).toFixed(2) + ' s off the floor' + (c ? '; in the air at the release ' + c.length + ': contest ' + avg(d => d.c) + ' (standing there ' + avg(d => d.c0) + '), 0.1 or more ' + c.filter(d => d.c >= 0.1).length + (late ? '; not at a release ' + late : '') : '')); }
  const b = A.filter(d => d.kind === 'ball' && d.job !== 'handler'); console.log('Jumps for a loose ball by men other than the handler: ' + b.length + ', for nothing ' + b.filter(d => d.out === 'for nothing').length + '. Rebounds ' + R.n + ', in the air ' + R.air + ' ' + JSON.stringify(R.by) + '. ' + T.pts + ' points in ' + T.poss + ' possessions (' + (T.pts / T.poss).toFixed(2) + '), offensive rebounds ' + (100 * T.oreb / (T.oreb + T.dreb)).toFixed(0) + '%, turnovers ' + T.tov);
  for (const d of L.filter(d => d.out === 'for nothing').slice(0, LIST)) console.log('  for nothing: seed ' + d.seed + ' ' + d.t + ' s ' + d.who + ' (' + d.job + ')');
})().catch(e => { console.error(e); process.exit(1); });
