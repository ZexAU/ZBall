// analyse.js: the real-game numbers for ZBall's headless 5v5 games written by play.js.
//   node analyse.js [TAG]   (TAG: base, the default, or fouls). Prints markdown; writes data/<TAG>-summary.json.
'use strict';
const fs = require('fs'), path = require('path');
const TAG = process.argv[2] || 'base', DIR = path.join(__dirname, 'data');
const G = fs.readdirSync(DIR).filter(f => f.startsWith(TAG + '-seed') && f.endsWith('.json')).sort().map(f => JSON.parse(fs.readFileSync(path.join(DIR, f))));
const FT = 0.3048, PASS = /^(Chest pass|Bounce pass|Lob|Teammate pass)$/;
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => a.length ? sum(a) / a.length : NaN, med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
const R = { games: G.length, seeds: G.map(g => g.seed), minutes: 0, simMin: 0, poss: 0, pts: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, fta: 0, ftm: 0, oreb: 0, dreb: 0, stl: 0, blk: 0, tov: 0, tovSteal: 0, tovOut: 0, tovClock: 0, tovViol: 0, tovFoul: 0, pf: 0,
  possClock: [], possSim: [], half: [], halfClock: [], frontStart: 0, halfN: 0, zonesBBR: {}, zonesPBP: {}, bands: {}, bandsGame: {}, kinds: {}, cs: { n: 0, m: 0, n3: 0, m3: 0 }, pu: { n: 0, m: 0, n3: 0, m3: 0 }, heldJ: { n: 0, m: 0 },
  passes: 0, passesLive: 0, throwins: 0, passCaught: 0, passLostOpp: 0, passLoose: 0, touches: 0, touchesNoIb: 0, touchSec: [], dribbles: 0, holdSec: 0, drives: 0, drivesFront: 0, defl: 0, deflPass: 0, deflDrib: 0, deflOther: 0,
  tovKinds: {}, trans: { n: 0, pts: 0, tov: 0 }, possN: 0, shotAt: [], ends: {}, scores: [] };
for (const g of G) {
  R.minutes += g.P.gameMinutes; R.simMin += (g.sim - g.t0) / 60; R.scores.push(g.box.home.pts + '-' + g.box.away.pts);
  for (const t of ['home', 'away']) { const b = g.box[t]; R.poss += b.poss - b.skipped; for (const k of ['pts', 'fga', 'fgm', 'tpa', 'tpm', 'fta', 'ftm', 'oreb', 'dreb', 'stl', 'tov', 'tovSteal', 'tovOut', 'tovClock', 'tovViol', 'tovFoul', 'pf']) R[k] += b[k] || 0; }
  for (const id in g.pbox) { R.blk += g.pbox[id].blk || 0; R.poke = (R.poke || 0) + (g.pbox[id].poke || 0); }
  const team = id => (g.players.find(p => p.id === id) || {}).team;
  // possessions: length (game clock and sim time) and the ball over half way
  const P = g.poss.filter(p => !p.skipped), H = g.EV.filter(e => e.e === 'half');
  for (let i = 0; i < P.length; i++) {
    const p = P[i], nx = P[i + 1], tEnd = nx ? nx.t : g.sim;
    if (nx) { R.possClock.push(p.game - nx.game); R.possSim.push(nx.t - p.t); }
    const ev = H.filter(e => e.poss === p.team && e.t >= p.t - 1e-6 && e.t < tEnd);
    if (!ev.length) continue;
    R.halfN++;
    if (ev[0].side === 1 && ev[0].t - p.t < 0.05) { R.frontStart++; continue; }
    const c = ev.find(e => e.side === 1); if (c) { R.half.push(c.t - p.t); R.halfClock.push(p.game - c.game); }
    // a quick finish: the possession's first shot or turnover within 8 s of game clock (a stand-in for "transition")
  }
  for (let i = 0; i < P.length; i++) {
    const p = P[i], nx = P[i + 1], tEnd = nx ? nx.t : g.sim; R.possN++;
    const sh = g.shots.find(s => !s.ft && s.team === p.team && s.t >= p.t && s.t < tEnd), tv = g.EV.find(e => e.e === 'credit' && e.key === 'tov' && e.team === p.team && e.t >= p.t && e.t < tEnd);
    const first = [sh && sh.t, tv && tv.t].filter(x => x != null).sort((a, b) => a - b)[0];
    if (sh) R.shotAt.push(sh.t - p.t);
    const ptsIn = nx ? (nx[p.team] - p[p.team]) : (g.box[p.team].pts - p[p.team]);
    if (first != null && first - p.t <= 8) { R.trans.n++; R.trans.pts += ptsIn; if (tv && tv.t === first) R.trans.tov++; }
    const how = nx ? nx.how : 'end of game'; R.ends[how.replace(/[0-9.]+/g, '#')] = (R.ends[how.replace(/[0-9.]+/g, '#')] || 0) + 1;
  }
  // shots
  const T = g.TOUCH;
  for (const s of g.shots) {
    if (s.ft || s.fouled || s.noBasket) continue;
    const d = s.d, z1 = s.three ? (s.dz >= 6.0 ? 'corner3' : 'above3') : d < 3 * FT ? '0-3 ft' : d < 10 * FT ? '3-10 ft' : d < 16 * FT ? '10-16 ft' : '16 ft-3P';
    const z2 = s.three ? (s.dz >= 6.0 ? 'corner3' : 'above3') : d < 4 * FT ? 'rim (<4 ft)' : d < 14 * FT ? 'short mid 4-14 ft' : 'long mid 14 ft-3P';
    const bd = x => x == null ? 'none' : x < 2 * FT ? '0-2 ft' : x < 4 * FT ? '2-4 ft' : x < 6 * FT ? '4-6 ft' : '6+ ft';
    for (const [M, k] of [[R.zonesBBR, z1], [R.zonesPBP, z2], [R.bands, bd(s.nearDef)], [R.bandsGame, bd(s.defDist)], [R.kinds, String(s.kind)]]) { const o = M[k] || (M[k] = { n: 0, m: 0, d: 0, nd: 0 }); o.n++; o.m += s.made ? 1 : 0; o.d += d; o.nd += s.nearDef || 0; }
    if ((s.kind === 'jumper' || s.kind === 'set') && d >= 10 * FT) {
      const tc = T.find(t => t.id === s.player && t.t0 <= s.t + 1e-6 && t.t1 >= s.t - 0.1);
      if (!tc) continue;
      const o = tc.pushes > 0 ? R.pu : (s.t - tc.t0 <= 2 ? R.cs : R.heldJ);
      o.n++; o.m += s.made ? 1 : 0; if (s.three) { o.n3 = (o.n3 || 0) + 1; o.m3 = (o.m3 || 0) + (s.made ? 1 : 0); }
    }
  }
  // touches, passes, dribbles, drives
  for (let i = 0; i < T.length; i++) {
    const t = T[i]; R.touches++; if (!t.ib) R.touchesNoIb++; R.touchSec.push(t.t1 - t.t0); R.holdSec += t.t1 - t.t0; R.dribbles += t.pushes;
    const front = Math.sign(g.hoops[t.team === 'home' ? 0 : 1]) * t.x0 > 0;
    if (!t.ib && t.pushes > 0 && t.d0 >= 20 * FT && t.dmin <= 10 * FT) { R.drives++; if (front) R.drivesFront++; }
    if (t.endSt === 'free' && PASS.test(t.endSrc)) {
      R.passes++; if (t.ib) R.throwins++; else R.passesLive++;
      const n = T[i + 1];
      if (n && n.t0 - t.t1 < 4 && n.team === t.team) R.passCaught++; else if (n && n.team !== t.team) R.passLostOpp++; else R.passLoose++;
    }
  }
  // defenders' hands on a live ball that is not a shot (the NBA's deflection), one per 0.3 s episode
  let lastT = -9;
  for (const e of g.EV) {
    if (e.e !== 'touch' || e.ph !== 'live' || !e.team || e.team === e.poss || e.shot || e.src === 'Shot') continue;
    if (e.t - lastT > 0.3) { R.defl++; if (PASS.test(e.src) && e.st === 'free') R.deflPass++; else if (e.st === 'dribble' || e.st === 'held') R.deflDrib++; else R.deflOther++; }
    lastT = e.t;
  }
  // turnovers by kind: what the ball last was (a pass, a dribble or held ball, ...) and whether the other team got it (steal) or it went dead
  for (const e of g.EV) {
    if (e.e !== 'credit' || e.key !== 'tov') continue;
    const stole = g.EV.some(x => x.e === 'credit' && x.key === 'stl' && Math.abs(x.t - e.t) < 0.02);
    const what = PASS.test(e.src) ? 'bad pass' : e.src === 'Loose ball' ? 'lost ball (dribble or hold)' : 'other: ' + e.src;
    const k = what + (stole ? ', stolen' : ', dead (out of bounds)'); R.tovKinds[k] = (R.tovKinds[k] || 0) + 1;
  }
}
R.tovKinds['violation (5 s, shot clock, ...)'] = R.tovViol + R.tovClock;
// scale: per team per 10 game minutes and per 100 possessions
const teamGames = 2 * R.games, per10 = x => x / teamGames * (10 / (R.minutes / R.games)), per100 = x => 100 * x / R.poss;
R.d = { possPer10: per10(R.poss), ppp: R.pts / R.poss, fgaPer100: per100(R.fga), fgPct: R.fgm / R.fga, efg: (R.fgm + 0.5 * R.tpm) / R.fga, threeRate: R.tpa / R.fga, ftaPerFga: R.fta / R.fga, orbPct: R.oreb / (R.oreb + R.dreb), tovPer100: per100(R.tov), stlPer100: per100(R.stl), blkPer100: per100(R.blk), pfPer100: per100(R.pf),
  passesPerPoss: R.passes / R.poss, livePassesPerPoss: R.passesLive / R.poss, touchesPerPoss: R.touches / R.poss, dribblesPerPoss: R.dribbles / R.poss, dribPerTouch: R.dribbles / R.touches, secPerTouch: mean(R.touchSec), holdPerPoss: R.holdSec / R.poss, drivesPer100: per100(R.drives), drivesFrontPer100: per100(R.drivesFront), deflPer100: per100(R.defl),
  possClockMean: mean(R.possClock), possClockMed: med(R.possClock), possSimMean: mean(R.possSim), halfMean: mean(R.half), halfMed: med(R.half), halfClockMean: mean(R.halfClock), frontStartShare: R.frontStart / R.halfN, transShare: R.trans.n / R.possN, transPpp: R.trans.pts / R.trans.n, shotAtMed: med(R.shotAt), simPerGameMin: R.simMin / R.minutes };
fs.writeFileSync(path.join(DIR, TAG + '-summary.json'), JSON.stringify(R, null, 1));
const L = [];
L.push(`### ZBall headless 5v5, ${TAG}: ${R.games} games (seeds ${R.seeds.join(', ')}), ${R.minutes} game minutes, ${R.poss} possessions, ${R.fga} FGA; scores ${R.scores.join(', ')}`, '');
L.push('| Measure | Ours | per |', '|---|---|---|');
const row = (a, b, c) => L.push(`| ${a} | ${b} | ${c || ''} |`), f = (x, n = 2) => Number.isFinite(x) ? x.toFixed(n) : '-';
row('Possessions per team per 10 game minutes', f(R.d.possPer10, 1)); row('Sim seconds per game-clock second', f(R.d.simPerGameMin, 2), 'the clock stops on dead balls');
row('Points per 100 possessions', f(100 * R.d.ppp, 1)); row('Possession length, game clock: mean / median s', f(R.d.possClockMean, 1) + ' / ' + f(R.d.possClockMed, 1)); row('Possession length, sim time: mean s', f(R.d.possSimMean, 1));
row('Ball over half way: mean / median s after the possession starts (sim time)', f(R.d.halfMean, 1) + ' / ' + f(R.d.halfMed, 1), R.half.length + ' possessions; ' + pct(R.frontStart, R.halfN) + ' began in the front court');
row('Ball over half way, game clock used: mean s', f(R.d.halfClockMean, 1));
row('First shot, s of sim time after the possession start: median', f(R.d.shotAtMed, 1));
row('FGA per 100 possessions', f(R.d.fgaPer100, 1)); row('FG% / eFG%', pct(R.fgm, R.fga) + ' / ' + f(100 * R.d.efg, 1) + '%'); row('Threes, share of FGA / made', pct(R.tpa, R.fga) + ' / ' + pct(R.tpm, R.tpa));
row('FTA per FGA', f(R.d.ftaPerFga, 3)); row('Offensive rebound share', f(100 * R.d.orbPct, 1) + '%', R.oreb + ' of ' + (R.oreb + R.dreb) + ' rebounds');
row('Turnovers per 100 possessions', f(R.d.tovPer100, 1), 'steal ' + R.tovSteal + ', out ' + R.tovOut + ', shot clock ' + R.tovClock + ', other violations ' + R.tovViol + ', offensive fouls ' + R.tovFoul);
row('Steals / blocks / fouls per 100 possessions', f(R.d.stlPer100, 1) + ' / ' + f(R.d.blkPer100, 1) + ' / ' + f(R.d.pfPer100, 1));
row('Defender touches on a live non-shot ball per 100 possessions (hands or body)', f(R.d.deflPer100, 1), 'pokes off the dribble (hand) ' + R.poke + '; ' + 'on a pass ' + R.deflPass + ', on a dribble or held ball ' + R.deflDrib + ', other loose ' + R.deflOther);
row('Passes per possession (all / throw-ins left out)', f(R.d.passesPerPoss, 2) + ' / ' + f(R.d.livePassesPerPoss, 2), R.passes + ' passes: caught by a team-mate ' + pct(R.passCaught, R.passes) + ', taken by the other team ' + pct(R.passLostOpp, R.passes) + ', other ' + pct(R.passLoose, R.passes));
row('Touches per possession', f(R.d.touchesPerPoss, 2)); row('Dribbles per possession / per touch', f(R.d.dribblesPerPoss, 2) + ' / ' + f(R.d.dribPerTouch, 2)); row('Seconds per touch (mean)', f(R.d.secPerTouch, 2)); row('Seconds the ball is held per possession', f(R.d.holdPerPoss, 1));
row('Drives per 100 possessions (touch from 20+ ft, dribbled, reaching 10 ft) / those starting in the front court', f(R.d.drivesPer100, 1) + ' / ' + f(R.d.drivesFrontPer100, 1));
row('Quick possessions (first shot or turnover within 8 s): share / points per possession', pct(R.trans.n, R.possN) + ' / ' + f(R.d.transPpp, 2), R.trans.n + ' possessions');
for (const [title, M, order] of [['Zones (basketball-reference cut; finishes at the take-off spot)', R.zonesBBR, ['0-3 ft', '3-10 ft', '10-16 ft', '16 ft-3P', 'corner3', 'above3']], ['Zones (pbpstats cut)', R.zonesPBP, ['rim (<4 ft)', 'short mid 4-14 ft', 'long mid 14 ft-3P', 'corner3', 'above3']], ['Nearest defender, any of the five', R.bands, ['0-2 ft', '2-4 ft', '4-6 ft', '6+ ft', 'none']], ["The game's own defDist (the bound guard)", R.bandsGame, ['0-2 ft', '2-4 ft', '4-6 ft', '6+ ft', 'none']], ['Shot kind', R.kinds, Object.keys(R.kinds)]]) {
  L.push('', '| ' + title + ' | share of FGA | made | attempts | mean distance m | mean nearest defender m |', '|---|---|---|---|---|---|');
  const tot = sum(Object.values(M).map(o => o.n));
  for (const k of order) { const o = M[k]; if (!o) continue; L.push(`| ${k} | ${pct(o.n, tot)} | ${pct(o.m, o.n)} | ${o.n} | ${f(o.d / o.n)} | ${f(o.nd / o.n)} |`); }
}
L.push('', '| Jump shots from 10+ ft | attempts | made | threes | threes made |', '|---|---|---|---|---|');
for (const [k, o] of [['catch-and-shoot (no dribble, held 2 s or less)', R.cs], ['pull-up (a dribble first)', R.pu], ['held over 2 s, no dribble', R.heldJ]]) L.push(`| ${k} | ${o.n} | ${pct(o.m, o.n)} | ${o.n3 || 0} | ${pct(o.m3 || 0, o.n3 || 0)} |`);
L.push('', '| Turnover kind | count | per 100 possessions |', '|---|---|---|');
for (const [k, v] of Object.entries(R.tovKinds).sort((a, b) => b[1] - a[1])) L.push(`| ${k} | ${v} | ${f(per100(v), 1)} |`);
L.push('', '| How the next possession began (= how this one ended) | count | share |', '|---|---|---|');
for (const [k, v] of Object.entries(R.ends).sort((a, b) => b[1] - a[1])) L.push(`| ${k} | ${v} | ${pct(v, R.possN)} |`);
console.log(L.join('\n'));
