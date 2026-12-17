// pace-check.js: how fast full-court games score, against the NBA (M39, measure only).
//
//   node tools/pace-check.js [--sizes 2,5] [--seeds 1-5] [--out FILE.json]
//
// Plays full-court Watch bots games on the /test/ build's settings (keepAfterMake 1, holdCount 'held', ownCapsule 1; 5v5 through
// Tools > Watch 5v5) with stall-find.js's loop (window.__demo.play, the frame loop's control and physics), 10-minute clock, to the final
// horn. Reads the game's own records: rules.box (possessions, points, attempts, rebounds, turnovers), STATS.poss (when each possession
// started, game clock and sim time, and how), STATS.shots (every attempt with distance, defender distance, made). Compares with
// docs/research/gamemodes/paperleague/real.js (NBA 2024-25, every number with its source).
'use strict';
const fs = require('fs'), path = require('path');
const { createContext } = require('../sim/context');
const REAL = require('../docs/research/gamemodes/paperleague/real.js');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '2,5').split(',').map(Number), [S0, S1] = arg('--seeds', '1-5').split('-').map(Number), OUT = arg('--out', null);

const SET = Object.fromEntries((arg('--set', '') || '').split(',').filter(Boolean).map(kv => { const [k, v] = kv.split('='); return [k, isNaN(Number(v)) ? v : Number(v)]; }));   // --set key=value,...: tuning values for every game (M43: ownSpeed=1)
const GAME = size => `(() => {
  Object.assign(P, { keepAfterMake: 1, holdCount: 'held', ownCapsule: 1 }, ${JSON.stringify(SET)});
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  STATS.keepAll = true;
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  while (rules.phase !== 'over' && simTime < 2400) D.play(12, pad);
  return JSON.stringify({ over: rules.phase === 'over', sim: +simTime.toFixed(2), t0: STATS.gameT0, minutes: P.gameMinutes, box: rules.box, poss: STATS.poss,
    shots: STATS.shots.map(s => ({ t: s.t, team: s.team, ft: !!s.ft, d: s.d, dz: s.dz, three: !!s.three, defDist: s.defDist, contest: s.contest, made: !!s.made, how: s.how, kind: s.kind, p: s.p, fouled: !!s.fouled, noBasket: !!s.noBasket })) });
})()`;

// NBA zones (basketball-reference's distance buckets, real.js zone_share): 0-3 ft, 3-10 ft, 10-16 ft, 16 ft to the arc, corner 3, above 3
const zoneOf = s => s.three ? (s.dz >= 6.0 ? 'corner3' : 'above3') : s.d < 0.914 ? 'rim' : s.d < 3.048 ? 'paint' : s.d < 4.877 ? 'short_mid' : 'long_mid';
// closest defender bands (NBA tracking, real.js band_share): 0-2 ft, 2-4 ft, 4-6 ft, 6+ ft
const bandOf = s => s.defDist == null ? 'unknown' : s.defDist < 0.61 ? 'very_tight' : s.defDist < 1.22 ? 'tight' : s.defDist < 1.83 ? 'open' : 'wide_open';
// how a possession ended, from how the next one (the other team's) began
const endOf = how => /made basket|made free throw|and-one/.test(how) ? 'make' : /defensive rebound/.test(how) ? 'miss, defensive rebound' : /steal/.test(how) ? 'turnover: steal'
  : /out of bounds|stepped out/.test(how) ? 'turnover: out of bounds' : /shot clock/.test(how) ? 'violation: shot clock' : /5 seconds|travel|violation|second/.test(how) ? 'violation: other'
  : /foul/.test(how) ? 'foul' : /missed the rim|last free throw/.test(how) ? 'miss, other' : 'other: ' + how;

function analyse(G) {
  const r = { games: G.length, gameMin: 0, simMin: 0, poss: 0, pts: 0, fga: 0, fgm: 0, tpa: 0, tov: 0, oreb: 0, dreb: 0, fta: 0, possSim: [], possClock: [], ends: {}, zones: {}, bands: {}, hows: {}, shotAt: [] };
  for (const g of G) {
    const gm = g.minutes, sim = g.sim - g.t0;
    r.gameMin += gm; r.simMin += sim / 60;
    for (const t of ['home', 'away']) { const b = g.box[t]; r.poss += b.poss - b.skipped; r.pts += b.pts; r.fga += b.fga; r.fgm += b.fgm; r.tpa += b.tpa; r.tov += b.tov; r.oreb += b.oreb; r.dreb += b.dreb; }
    const P = g.poss.filter(p => !p.skipped);
    for (let i = 0; i + 1 < P.length; i++) {
      r.possSim.push(P[i + 1].t - P[i].t); r.possClock.push(P[i].game - P[i + 1].game);
      const e = endOf(P[i + 1].how); r.ends[e] = (r.ends[e] || 0) + 1;
    }
    for (const s of g.shots) {
      if (s.ft) { r.fta++; continue; }
      if (s.fouled || s.noBasket) continue;
      const z = zoneOf(s), b = bandOf(s), hw = String(s.kind || 'unknown');
      const W = r.hows[hw] || (r.hows[hw] = { n: 0, made: 0, d: 0, def: 0, p: 0, pn: 0 }); W.n++; W.made += s.made; W.d += s.d || 0; W.def += s.defDist || 0; if (s.p != null) { W.p += s.p; W.pn++; }
      { const q = P.filter(p => p.t <= s.t + 1e-6).pop(); if (q) r.shotAt.push(s.t - q.t); }
      const Z = r.zones[z] || (r.zones[z] = { n: 0, made: 0 }), B = r.bands[b] || (r.bands[b] = { n: 0, made: 0 });
      Z.n++; Z.made += s.made; B.n++; B.made += s.made;
    }
  }
  return r;
}

(async () => {
  const games = [];
  for (const size of SIZES) for (let seed = S0; seed <= S1; seed++) {
    const g = await createContext({ seed, log: false, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const o = JSON.parse(g.run(GAME(size)));
    games.push({ size, seed, ...o });
    console.error(size + 'v' + size + ' seed ' + seed + ': ' + (o.over ? 'over' : 'NOT OVER') + ', ' + o.box.home.pts + '-' + o.box.away.pts + ', ' + (o.sim - o.t0).toFixed(0) + ' s of sim time');
  }
  // the NBA side (real.js): possessions per team per game minute from the average possession (secs_per_poss, two teams alternate)
  const nbaPossPerMin = 60 / (2 * REAL.secs_per_poss), nbaPtsPerMin = 2 * nbaPossPerMin * REAL.pts_per_poss;
  const out = { nba: { possPerTeamPerMin: nbaPossPerMin, ptsPerMinBoth: nbaPtsPerMin }, sizes: {} };
  const L = [];
  for (const size of SIZES) {
    const G = games.filter(g => g.size === size), a = analyse(G), med = x => { const s = [...x].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
    const possPerMin = a.poss / 2 / a.gameMin, ppp = a.pts / a.poss, ptsPerMin = a.pts / a.gameMin, possPerSimMin = a.poss / 2 / a.simMin;
    const fgaPP = a.fga / a.poss, tovPP = a.tov / a.poss, orebRate = a.oreb / Math.max(1, a.oreb + a.dreb), fgPct = a.fgm / a.fga, ftRate = a.fta / a.fga;
    const clockShare = a.possClock.reduce((x, y) => x + y, 0) / a.possSim.reduce((x, y) => x + y, 0);
    // the gap in points per minute split into pace and efficiency (log shares: ln(game/NBA) = ln(pace ratio) + ln(ppp ratio))
    const lp = Math.log(possPerMin / nbaPossPerMin), le = Math.log(ppp / REAL.pts_per_poss);
    out.sizes[size] = { ...a, possPerMin, possPerSimMin, ppp, ptsPerMin, fgaPP, tovPP, orebRate, fgPct, ftRate, clockShare, medPossSim: med(a.possSim), medPossClock: med(a.possClock), paceShare: lp / (lp + le), effShare: le / (lp + le) };
    const s = out.sizes[size], n = a.poss, nf = a.fga;
    L.push('', '## ' + size + 'v' + size + ' (' + a.games + ' games, ' + n + ' possessions, ' + nf + ' field-goal attempts)', '',
      '| Measure | Game | NBA 2024-25 | NBA source (real.js) |', '|---|---|---|---|',
      '| Points per minute, both teams (game clock) | ' + ptsPerMin.toFixed(2) + ' | ' + nbaPtsPerMin.toFixed(2) + ' | derived: secs_per_poss and pts_per_poss |',
      '| Possessions per team per game minute | ' + possPerMin.toFixed(2) + ' | ' + nbaPossPerMin.toFixed(2) + ' | 60 / (2 x secs_per_poss 14.88 s: report B.1.4, inpredictable) |',
      '| Possessions per team per sim minute | ' + possPerSimMin.toFixed(2) + ' | (NBA clock runs on makes) | |',
      '| Seconds per possession, median: sim / game clock | ' + s.medPossSim.toFixed(1) + ' / ' + s.medPossClock.toFixed(1) + ' | ' + REAL.secs_per_poss + ' | secs_per_poss (report B.1.4) |',
      '| Game clock running share of possession time | ' + (100 * clockShare).toFixed(0) + '% | no source | |',
      '| Points per possession | ' + ppp.toFixed(3) + ' | ' + REAL.pts_per_poss + ' | pts_per_poss, ORtg 114.5 (BBR) |',
      '| Field-goal attempts per possession | ' + fgaPP.toFixed(2) + ' | no source | |',
      '| FG% | ' + (100 * fgPct).toFixed(1) + '% | no source (eFG ' + REAL.efg + ') | |',
      '| Free-throw attempts per FGA | ' + ftRate.toFixed(3) + ' | ' + REAL.ft_rate.toFixed(3) + ' | ft_rate (BBR) |',
      '| Turnovers per possession | ' + tovPP.toFixed(3) + ' | ' + REAL.tov_rate + ' | tov_rate, TOV% (BBR) |',
      '| Offensive rebound rate (OREB / (OREB + opp DREB)) | ' + orebRate.toFixed(3) + ' | ' + REAL.oreb_rate + ' | oreb_rate, ORB% (BBR) |', '',
      '| Zone | Share of FGA | NBA share | FG% | NBA FG% | Attempts |', '|---|---|---|---|---|---|');
    for (const z of ['rim', 'paint', 'short_mid', 'long_mid', 'corner3', 'above3']) { const Z = a.zones[z] || { n: 0, made: 0 };
      L.push('| ' + z + ' | ' + (100 * Z.n / nf).toFixed(1) + '% | ' + (100 * REAL.zone_share[z]).toFixed(1) + '% | ' + (Z.n ? (100 * Z.made / Z.n).toFixed(1) + '%' : '-') + ' | ' + (100 * REAL.zone_fg[z]).toFixed(1) + '% | ' + Z.n + (Z.n < 30 ? ' (under 30)' : '') + ' |'); }
    L.push('', '| Closest defender | Share of FGA | NBA share | FG% | NBA FG% (weak source) | Attempts |', '|---|---|---|---|---|---|');
    for (const b of ['very_tight', 'tight', 'open', 'wide_open', 'unknown']) { const B = a.bands[b]; if (!B) continue;
      L.push('| ' + b + ' | ' + (100 * B.n / nf).toFixed(1) + '% | ' + (REAL.band_share[b] != null ? (100 * REAL.band_share[b]).toFixed(1) + '%' : '-') + ' | ' + (100 * B.made / B.n).toFixed(1) + '% | ' + (REAL.band_fg[b] != null ? (100 * REAL.band_fg[b]).toFixed(1) + '%' : '-') + ' | ' + B.n + (B.n < 30 ? ' (under 30)' : '') + ' |'); }
    L.push('', '| Shot type | Attempts | FG% | Mean make chance | Mean distance (finishes: take-off), m | Mean closest defender, m |', '|---|---|---|---|---|---|');
    for (const [k, W] of Object.entries(a.hows).sort((p, q) => q[1].n - p[1].n)) L.push('| ' + k + ' | ' + W.n + (W.n < 30 ? ' (under 30)' : '') + ' | ' + (100 * W.made / W.n).toFixed(1) + '% | ' + (W.pn ? (100 * W.p / W.pn).toFixed(1) + '%' : '-') + ' | ' + (W.d / W.n).toFixed(2) + ' | ' + (W.def / W.n).toFixed(2) + ' |');
    L.push('', 'Seconds of sim time from the start of the possession to the shot, median: ' + med(a.shotAt).toFixed(1) + ' (' + a.shotAt.length + ' shots).');
    L.push('', '| How possessions end | Count | Share |', '|---|---|---|');
    const tot = Object.values(a.ends).reduce((x, y) => x + y, 0);
    for (const [k, v] of Object.entries(a.ends).sort((p, q) => q[1] - p[1])) L.push('| ' + k + ' | ' + v + ' | ' + (100 * v / tot).toFixed(1) + '% |');
    L.push('', 'Gap in points per minute: ' + (ptsPerMin / nbaPtsPerMin).toFixed(2) + 'x the NBA = pace ' + (possPerMin / nbaPossPerMin).toFixed(2) + 'x times points per possession ' + (ppp / REAL.pts_per_poss).toFixed(2) + 'x; share of the gap (log): pace ' + (100 * s.paceShare).toFixed(0) + '%, efficiency ' + (100 * s.effShare).toFixed(0) + '%.');
  }
  out.text = L.join('\n');
  console.log(out.text);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ ...out, games: games.map(g => ({ size: g.size, seed: g.seed, over: g.over, score: [g.box.home.pts, g.box.away.pts] })) }, null, 1) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
