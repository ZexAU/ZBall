// measure.js: reads game records saved by ZBall's headless sim (sim/cli.js, one .jsonl per run, schema in src/stats.js)
// and writes the "game" half of calib.js: the numbers the paper league borrows from the real game.
// It only reads files. It never loads or changes the game.
//
//   node docs/research/gamemodes/paperleague/measure.js STATS_DIR_OR_FILES...
//
// Zones and contest bands match the real-world reference in real.js, so the two can be compared row by row.
'use strict';
const fs = require('fs'), path = require('path');

const FT = 0.3048;
const ZONES = ['rim', 'paint', 'short_mid', 'long_mid', 'corner3', 'above3'];
const BANDS = ['very_tight', 'tight', 'open', 'wide_open'];          // closest defender 0-2, 2-4, 4-6, 6+ ft
function zoneOf(d, z, three, kind) {
  if (kind === 'dunk' || kind === 'layup') return 'rim';        // a finish counts at the rim, wherever the feet left the floor
  if (three) return z === 'corner3' ? 'corner3' : 'above3';
  return d < 3 * FT ? 'rim' : d < 10 * FT ? 'paint' : d < 16 * FT ? 'short_mid' : 'long_mid';
}
function bandOf(dd) { return dd == null ? null : dd < 2 * FT ? 'very_tight' : dd < 4 * FT ? 'tight' : dd < 6 * FT ? 'open' : 'wide_open'; }

function files(args) {
  const out = [];
  for (const a of args) {
    const st = fs.statSync(a);
    if (st.isDirectory()) for (const f of fs.readdirSync(a)) { if (f.endsWith('.jsonl')) out.push(path.join(a, f)); }
    else out.push(a);
  }
  return out;
}

function measure(paths) {
  const games = [];
  for (const f of paths) for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const r = JSON.parse(line);
    if (r.type === 'run' || !r.teams || r.mode === 'drill') continue;
    games.push(r);
  }
  const zone = {}, band = {}, zb = {}, bandJ = {};
  for (const z of ZONES) { zone[z] = { fga: 0, fgm: 0 }; zb[z] = {}; for (const b of BANDS) zb[z][b] = { fga: 0, fgm: 0 }; }
  for (const b of BANDS) { band[b] = { fga: 0, fgm: 0 }; bandJ[b] = { fga: 0, fgm: 0 }; }
  const tot = { poss: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, fta: 0, ftm: 0, oreb: 0, dreb: 0, tov: 0, stl: 0, secs: 0, pts: 0, finish: 0 };
  const dec = {}, clock = [], meter = {}, ends = {}; let shotFga = 0, shot3a = 0, shot3m = 0;
  const perGame = [];
  for (const g of games) {
    const C = g.shotCols, idx = n => C.indexOf(n);
    const iD = idx('d'), iZ = idx('zone'), i3 = idx('three'), iDD = idx('defDist'), iM = idx('made'), iK = idx('kind'), iC = idx('clock'), iH = idx('how');
    let gp = 0, gposs = 0;
    for (const s of g.shots) {
      const kind = s[iK]; if (kind === 'ft') continue;
      if (s[iH] === 'fouled') continue;
      shotFga++; if (s[i3]) { shot3a++; shot3m += !!s[iM]; } ends[s[iH]] = (ends[s[iH]] || 0) + 1;
      const z = zoneOf(s[iD], s[iZ], s[i3], kind), b = bandOf(s[iDD]), m = !!s[iM];
      zone[z].fga++; zone[z].fgm += m;
      if (b && (kind === 'jumper' || kind === 'set')) { bandJ[b].fga++; bandJ[b].fgm += m; }
      if (b) { band[b].fga++; band[b].fgm += m; zb[z][b].fga++; zb[z][b].fgm += m; }
      if (kind !== 'jumper' && kind !== 'set') tot.finish++;
      else { const mt = s[idx('meter')] || 'none'; const o = meter[mt] || (meter[mt] = { fga: 0, fgm: 0, wide_open: 0 }); o.fga++; o.fgm += m; if (b === 'wide_open') o.wide_open++; }
      if (s[iC] != null) clock.push(24 - s[iC]);
    }
    for (const side of ['home', 'away']) {
      const bx = g.teams[side].box; if (!bx) continue;
      const poss = bx.poss - (bx.skipped || 0);
      tot.poss += poss; gposs += poss;
      for (const k of ['fga', 'fgm', 'tpa', 'tpm', 'fta', 'ftm', 'oreb', 'dreb', 'tov', 'stl', 'pts']) tot[k] += bx[k] || 0;
      gp += bx.pts || 0;
      for (const p of g.teams[side].players || []) for (const [k, v] of Object.entries(p.decisions || {})) dec[k] = (dec[k] || 0) + v;
    }
    tot.secs += g.secs;
    perGame.push({ seed: g.seed, ppp: gposs ? gp / gposs : null });
  }
  const pct = o => o.fga ? +(o.fgm / o.fga).toFixed(3) : null;
  const fga = Object.values(zone).reduce((a, o) => a + o.fga, 0);
  const res = {
    source: 'ZBall headless sim (sim/cli.js), bot against bot, rules on',
    games: games.length, runs: [...new Set(games.map(g => g.run))],
    mode: [...new Set(games.map(g => g.mode))].join(','),
    players_per_side: games.length ? games[0].teams.home.players.filter(p => p.ctrl !== 'ai' || p.box && (p.box.fga || p.box.tov)).length : null,
    shots: fga,
    zone_share: Object.fromEntries(ZONES.map(z => [z, fga ? +(zone[z].fga / fga).toFixed(3) : null])),
    zone_fg: Object.fromEntries(ZONES.map(z => [z, pct(zone[z])])),
    zone_n: Object.fromEntries(ZONES.map(z => [z, zone[z].fga])),
    band_share: Object.fromEntries(BANDS.map(b => [b, fga ? +(band[b].fga / fga).toFixed(3) : null])),
    band_fg: Object.fromEntries(BANDS.map(b => [b, pct(band[b])])),
    band_share_jumpers: Object.fromEntries(BANDS.map(b => [b, +(bandJ[b].fga / Math.max(1, BANDS.reduce((a, q) => a + bandJ[q].fga, 0))).toFixed(3)])),
    band_fg_jumpers: Object.fromEntries(BANDS.map(b => [b, pct(bandJ[b])])),
    zone_band_fg: Object.fromEntries(ZONES.map(z => [z, Object.fromEntries(BANDS.map(b => [b, zb[z][b].fga >= 20 ? pct(zb[z][b]) : null]))])),
    three_rate: tot.fga ? +(tot.tpa / tot.fga).toFixed(3) : null,
    three_pct: tot.tpa ? +(tot.tpm / tot.tpa).toFixed(3) : null,
    efg: tot.fga ? +((tot.fgm + 0.5 * tot.tpm) / tot.fga).toFixed(3) : null,
    ft_rate: tot.fga ? +(tot.fta / tot.fga).toFixed(3) : null,
    ft_pct: tot.fta ? +(tot.ftm / tot.fta).toFixed(3) : null,
    tov_rate: tot.poss ? +(tot.tov / tot.poss).toFixed(3) : null,
    steal_share_of_tov: tot.tov ? +(tot.stl / tot.tov).toFixed(3) : null,
    oreb_rate: (tot.fga - tot.fgm) ? +(tot.oreb / (tot.fga - tot.fgm)).toFixed(3) : null,
    pts_per_poss: tot.poss ? +(tot.pts / tot.poss).toFixed(3) : null,
    secs_per_poss: tot.poss ? +(tot.secs / tot.poss).toFixed(2) : null,
    finish_share: fga ? +(tot.finish / fga).toFixed(3) : null,
    shot_clock_used_median: clock.length ? +clock.sort((a, b) => a - b)[clock.length >> 1].toFixed(1) : null,
    jumper_meter: Object.fromEntries(Object.entries(meter).map(([k, o]) => [k, { share: +(o.fga / Object.values(meter).reduce((a, q) => a + q.fga, 0)).toFixed(3), fg: pct(o), wide_open_shots: o.wide_open }])),
    box_fga: tot.fga, shot_fga: shotFga, three_pct_shots: shot3a ? +(shot3m / shot3a).toFixed(3) : null,
    uncounted_hint: Object.fromEntries(['ball caught', 'blocked', 'stuffed', 'timed out', 'out of bounds'].filter(k => ends[k]).map(k => [k, ends[k]])),
    shot_ends: ends,
    decisions: dec,
    per_game_ppp: perGame.map(p => p.ppp == null ? null : +p.ppp.toFixed(3)),
  };
  const v = res.per_game_ppp.filter(x => x != null), m = v.reduce((a, b) => a + b, 0) / v.length;
  res.ppp_spread_sd = v.length > 1 ? +Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)).toFixed(3) : null;
  return res;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (!args.length) { console.error('usage: node measure.js STATS_DIR_OR_FILES...'); process.exit(1); }
  const res = measure(files(args));
  res.measured = new Date().toISOString().slice(0, 10);
  const out = path.join(__dirname, 'calib-game.json');
  fs.writeFileSync(out, JSON.stringify(res, null, 1) + '\n');
  fs.writeFileSync(path.join(__dirname, 'calib-game.js'), '// Generated by measure.js from ZBall headless games. Do not edit.\n(function (r) { r.PL_GAME = ' + JSON.stringify(res) + '; if (typeof module !== "undefined") module.exports = r.PL_GAME; })(typeof globalThis !== "undefined" ? globalThis : this);\n');
  console.log(JSON.stringify(res, null, 1));
  console.error('wrote ' + out);
}
module.exports = { measure, zoneOf, bandOf, ZONES, BANDS };
