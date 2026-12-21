// statsdash.js: the stats dashboard (issue #126). One piece of code, two homes:
//   - in the game: statsOpen() shows it full screen over the game (game menu: Stats), with the games this browser
//     kept (src/stats.js, localStorage), Export and Import;
//   - on its own: stats.html, opened by `npm run stats` (tools/stats-server.js), with every game the sim, the tuner
//     and the IQ study saved in stats/, the tuner's generation history, and any browser exports dropped in there.
// It only reads game records (the schema is at the top of src/stats.js). Nothing in here runs until it is opened, and
// it reads no game state, so the headless sim can load it like any other file.
//
// Views: Overview (tiles, distributions, recent games), Shots (shot chart, by zone, by timing, by contest, model
// calibration), Compare (any measure grouped by build, IQ, difficulty, style, source, ... and a two-way grid), Bots
// (each bot's choices, the tuner's generations and decision values), Trends (any measure over your games), Games (every game, open one for its box score, shot
// chart and score flow) and Data (export, import, where files live). Filters sit in one row above every view.
'use strict';

const StatsDash = (() => {
  /* ---------------- data: records to rows ---------------- */
  const ZONES = ['close', 'mid', 'long2', 'corner3', 'three'];
  const ZONE_LABEL = { close: 'Close (under 3 m)', mid: 'Mid-range (3-5 m)', long2: 'Long two', corner3: 'Corner three', three: 'Three above the break', ft: 'Free throw' };
  const IQ_ORDER = ['rookie', 'pro', 'allstar', 'superstar', 'hof', 'custom', 'human'];
  const IQ_NAME = { rookie: 'Rookie', pro: 'Pro', allstar: 'All-Star', superstar: 'Superstar', hof: 'Hall of Fame', custom: 'Custom IQ', human: 'Human' };
  const BUILD_NAME = { balanced: 'Balanced', shooter: 'Sharpshooter', slasher: 'Slasher', big: 'Big', unicorn: 'Unicorn', custom: 'Custom' };
  const SOURCE_NAME = { browser: 'Played (browser)', watch: 'Watch bots', online: 'Online', sim: 'Sim games', drill: 'Shooting drill', tune: 'Bot tuner', 'iq-study': 'IQ study' };
  const other = s => s === 'home' ? 'away' : 'home';

  // A record with its shots and possessions as objects.
  function prep(g, i) {
    const cols = g.shotCols || [], pc = g.possCols || [];
    g._i = i;
    g._t = g.at ? Date.parse(g.at) || 0 : 0;
    // M42: a field-goal row counts as the box counted it: `fga` false (fouled on a miss, released in a dead ball) is not an attempt, and a
    // make with `noBasket` is not a make. Files saved before M42 have no such columns: every field-goal row is an attempt, as before.
    g._shots = (g.shots || []).map(a => { const o = {}; cols.forEach((c, k) => { o[c] = a[k]; }); o.g = g; if (o.noBasket) o.made = false; return o; })
      .filter(o => o.kind === 'ft' || o.zone === 'ft' || o.fga !== false);
    g._poss = (g.poss || []).map(a => { const o = {}; pc.forEach((c, k) => { o[c] = a[k]; }); return o; });
    g.tags = g.tags || {};
    return g;
  }
  const iqKey = t => t.ctrl === 'pad' || t.ctrl === 'remote' ? 'human' : t.iqLevel || (t.iq == null ? 'custom' : 'custom');
  // One row per team per game: the unit every chart counts.
  function rowsOf(g) {
    const out = [];
    for (const side of ['home', 'away']) {
      const t = g.teams[side], o = g.teams[other(side)];
      if (!t || t.ctrl === 'off') continue;
      const shots = g._shots.filter(s => s.team === side);
      if (g.mode === 'drill' && side === 'away') continue;     // the drill's defender never shoots
      out.push({ g, side, t, o, shots, human: t.ctrl === 'pad' || t.ctrl === 'remote' });
    }
    return out;
  }

  /* ---------------- measures ---------------- */
  // Summed counts over team-games, then the measures.
  function tally(rows) {
    const s = { n: rows.length, games: new Set(), pts: 0, opp: 0, poss: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, fta: 0, ftm: 0, oreb: 0, oppDreb: 0, dreb: 0, oppOreb: 0, tov: 0, stl: 0, pf: 0, wins: 0, boxN: 0,
      shots: 0, made: 0, rim: 0, mid: 0, three: 0, contest: 0, contestN: 0, chance: 0, chanceN: 0, green: 0, meterN: 0, ft: 0, forced: 0, dec: {}, decPoss: 0, decN: 0 };
    for (const r of rows) {
      s.games.add(r.g);
      const b = r.t.box || {}, ob = r.o && r.o.box || {};
      if (r.g.mode !== 'drill' && b.poss !== undefined) {
        s.boxN++; s.pts += b.pts || 0; s.opp += ob.pts || 0; s.poss += (b.poss || 0) - (b.skipped || 0);
        s.fga += b.fga || 0; s.fgm += b.fgm || 0; s.tpa += b.tpa || 0; s.tpm += b.tpm || 0; s.fta += b.fta || 0; s.ftm += b.ftm || 0;
        s.oreb += b.oreb || 0; s.oppDreb += ob.dreb || 0; s.dreb += b.dreb || 0; s.oppOreb += ob.oreb || 0; s.tov += b.tov || 0; s.stl += b.stl || 0; s.pf += b.pf || 0;
        s.wins += (b.pts || 0) > (ob.pts || 0) ? 1 : (b.pts || 0) === (ob.pts || 0) ? 0.5 : 0; s.forced += b.forced || 0;
        if (r.t.decisions) { s.decN++; s.decPoss += (b.poss || 0) - (b.skipped || 0); for (const k in r.t.decisions) s.dec[k] = (s.dec[k] || 0) + r.t.decisions[k]; }
      }
      for (const x of r.shots) {
        if (x.kind === 'ft' || x.zone === 'ft') { s.ft++; continue; }
        s.shots++; if (x.made) s.made++;
        if (x.zone === 'close') s.rim++; else if (x.three) s.three++; else s.mid++;
        if (x.contest != null) { s.contest += x.contest; s.contestN++; }
        if (x.chance != null) { s.chance += x.chance; s.chanceN++; }
        if (x.meter && x.meter !== 'none') { s.meterN++; if (x.meter === 'green') s.green++; }
      }
    }
    // a drill has no box score: its shots are its field goals
    if (!s.boxN) { s.fga = s.shots; s.fgm = s.made; }
    s.gameN = s.games.size;
    return s;
  }
  const div = (a, b) => b > 0 ? a / b : null;
  // key: [label, fn(tally) -> value, format, kind ('pct' | 'num'), what it means]
  const MEASURES = {
    ppp: ['Points per possession', s => div(s.pts, s.poss), 'f3', 'Points scored for each possession played.'],
    winPct: ['Win %', s => div(s.wins, s.boxN), 'pct', 'Share of games won (a tie counts half).'],
    margin: ['Margin per game', s => div(s.pts - s.opp, s.boxN), 'f1', 'Points scored minus points allowed, per game.'],
    ptsGame: ['Points per game', s => div(s.pts, s.boxN), 'f1', ''],
    fgPct: ['FG %', s => div(s.fgm, s.fga), 'pct', 'Field goals made over attempted (free throws not included).'],
    efgPct: ['Effective FG %', s => div(s.fgm + 0.5 * s.tpm, s.fga), 'pct', 'FG% with a three worth one and a half twos.'],
    threePct: ['3P %', s => div(s.tpm, s.tpa), 'pct', ''],
    threeRate: ['Three-point rate', s => div(s.three, s.shots), 'pct', 'Share of shots taken from three.'],
    rimRate: ['Rim rate', s => div(s.rim, s.shots), 'pct', 'Share of shots taken within 3 m.'],
    midRate: ['Mid-range rate', s => div(s.mid, s.shots), 'pct', 'Share of shots between 3 m and the arc.'],
    ftRate: ['Free throw rate', s => div(s.fta, s.fga), 'f2', 'Free throws attempted per field goal attempt.'],
    ftPct: ['FT %', s => div(s.ftm, s.fta), 'pct', ''],
    tovPct: ['Turnover %', s => div(s.tov, s.poss), 'pct', 'Turnovers per possession.'],
    orebPct: ['Offensive rebound %', s => div(s.oreb, s.oreb + s.oppDreb), 'pct', 'Share of its own misses it got back.'],
    stlGame: ['Steals per game', s => div(s.stl, s.boxN), 'f1', ''],
    pfGame: ['Fouls per game', s => div(s.pf, s.boxN), 'f1', ''],
    possGame: ['Possessions per game', s => div(s.poss, s.boxN), 'f1', ''],
    contest: ['Average contest', s => div(s.contest, s.contestN), 'f2', 'How closely its shots were contested, 0 (open) to 1.'],
    chance: ['Average make chance', s => div(s.chance, s.chanceN), 'pct', 'The shot model\'s chance on its shots: shot quality.'],
    greenPct: ['Green releases', s => div(s.green, s.meterN), 'pct', 'Share of metered shots released in the green.'],
    shotsGame: ['Shots per game', s => div(s.shots, s.gameN), 'f1', ''],
    forcedPct: ['Forced pick-ups %', s => div(s.forced, s.poss), 'pct', 'Possessions where a defender crowded the dribble into a dead ball.'],
    decShoot: ['Bot: shoot choices per possession', s => div(s.dec.shoot || 0, s.decPoss), 'f2', 'How often a bot decided to shoot, per possession it had (bots only).'],
    decDrive: ['Bot: drives per possession', s => div(s.dec.drive || 0, s.decPoss), 'f2', 'How often a bot decided to drive at the rim, per possession (bots only).'],
    decAttack: ['Bot: attack moves per possession', s => div(s.dec.attack || 0, s.decPoss), 'f2', 'How often a bot went looking for a better spot, per possession (bots only).'],
    decPass: ['Bot: passes per possession', s => div(s.dec.pass || 0, s.decPoss), 'f2', 'How often a bot decided to pass, per possession (bots only).'],
    decReset: ['Bot: resets per possession', s => div(s.dec.reset || 0, s.decPoss), 'f2', 'How often a bot backed out to reset, per possession (bots only).'],
  };
  const fmt = (v, f) => v == null || !isFinite(v) ? '-' : f === 'pct' ? (100 * v).toFixed(1) + '%' : f === 'f3' ? v.toFixed(3) : f === 'f2' ? v.toFixed(2) : f === 'f1' ? v.toFixed(1) : String(Math.round(v));
  const measure = (k, s) => MEASURES[k][1](s);

  // Group-by keys for a team-game row.
  const GROUPS = {
    build: ['Build', r => r.t.build || 'custom', v => BUILD_NAME[v] || v],
    iq: ['IQ', r => iqKey(r.t), v => IQ_NAME[v] || v],
    oppIq: ['Opponent IQ (difficulty)', r => r.o ? iqKey(r.o) : '-', v => IQ_NAME[v] || v],
    oppBuild: ['Opponent build', r => r.o && r.o.build || '-', v => BUILD_NAME[v] || v],
    profile: ['Bot style', r => r.human ? 'human' : r.t.profile && r.t.profile !== 'hand' ? r.t.profile : 'hand-tuned ' + (r.t.style || 'balanced'), v => v === 'human' ? 'Human' : v],
    defBuild: ['Defensive build', r => r.t.defBuild || '-', v => v],
    controller: ['Who played', r => r.human ? 'human' : r.t.ctrl || '-', v => v === 'human' ? 'Human' : v === 'bot' ? 'Bot' : v],
    source: ['Source', r => r.g.source || '-', v => SOURCE_NAME[v] || v],
    mode: ['Court', r => r.g.mode || '-', v => v === 'half' ? 'Half court' : v === 'full' ? 'Full court' : v === 'drill' ? 'Drill' : v],
    side: ['Side', r => r.side, v => v === 'home' ? 'Home (blue)' : 'Away (red)'],
    run: ['Run', r => r.g.run || '-', v => runLabel(v)],
    tunerGen: ['Tuner generation', r => r.g.tags.gen != null ? r.g.tags.gen : '-', v => v === '-' ? '-' : 'Gen ' + v],
    tunerProfile: ['Tuner profile', r => r.g.tags.profile || '-', v => v],
    iqRow: ['IQ study row', r => r.g.tags.row || '-', v => v],
  };
  let RUNS = {};
  const runLabel = id => RUNS[id] ? RUNS[id].label + ' (' + String(RUNS[id].started || '').slice(0, 10) + ')' : id;
  const sortKey = (gk, v) => gk === 'iq' || gk === 'oppIq' ? IQ_ORDER.indexOf(v) : gk === 'tunerGen' ? +v : v;

  /* ---------------- colour (dark first; light for stats.html in a light OS) ---------------- */
  const SERIES = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)', 'var(--s8)'];
  const CSS = `
.sd-root{--bg:#0f1d1f;--panel:#14282b;--panel2:#1b3336;--line:rgba(255,255,255,.12);--grid:rgba(255,255,255,.08);--tx:#f3efe6;--tx2:#a9bbb8;--acc:#ff7a2f;
  --s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05;--s5:#e24d8b;--s6:#0aac23;--s7:#9887ef;--s8:#eb6263;--home:#338ced;--away:#eb6263;--made:#338ced;--miss:#e76624;
  --d-neg:#eb6263;--d-mid:#3a4a4c;--d-pos:#338ced;color-scheme:dark;
  position:fixed;inset:0;z-index:1700;overflow:auto;background:var(--bg);color:var(--tx);font:15px/1.4 "Barlow Condensed",system-ui,sans-serif}
.sd-root.sd-page{position:static;min-height:100vh}
@media (prefers-color-scheme: light){.sd-root.sd-page{--bg:#f6f4ef;--panel:#ffffff;--panel2:#efece4;--line:rgba(0,0,0,.12);--grid:rgba(0,0,0,.08);--tx:#191919;--tx2:#5c5c5c;--acc:#c2552b;
  --s1:#257de0;--s2:#f47230;--s3:#00b894;--s4:#f2a600;--s5:#ee7fac;--s6:#008a17;--s7:#6a4ce2;--s8:#ec4647;--home:#257de0;--away:#ec4647;--made:#257de0;--miss:#f47230;--d-neg:#ec4647;--d-mid:#e4e1da;--d-pos:#257de0;color-scheme:light}}
.sd-root *{box-sizing:border-box}
body.sd-open .lil-gui.root,body.sd-open #logp{display:none!important}
.sd-top{position:sticky;top:0;z-index:3;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 18px 8px}
.sd-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.sd-head h1{margin:0;font-size:24px;font-weight:700;letter-spacing:.01em}
.sd-head h1 span{color:var(--acc)}
.sd-tabs{display:flex;gap:2px;flex-wrap:wrap}
.sd-tabs button,.sd-btn{font:600 15px "Barlow Condensed",system-ui,sans-serif;color:var(--tx2);background:none;border:0;border-bottom:3px solid transparent;padding:6px 10px;min-height:34px;cursor:pointer}
.sd-tabs button.on{color:var(--tx);border-bottom-color:var(--acc)}
.sd-btn{border:1px solid var(--line);border-radius:4px;color:var(--tx)}
.sd-btn:hover,.sd-tabs button:hover{color:var(--tx)}
.sd-close{margin-left:auto}
.sd-filters{display:flex;gap:8px 14px;flex-wrap:wrap;align-items:flex-end;margin-top:8px}
.sd-filters label{display:flex;flex-direction:column;font-size:12px;color:var(--tx2);gap:1px}
.sd-root select{font:15px "Barlow Condensed",system-ui,sans-serif;background:var(--panel);color:var(--tx);border:1px solid var(--line);border-radius:4px;padding:3px 6px;min-height:30px;max-width:240px}
.sd-count{font-size:13px;color:var(--tx2);margin-left:auto;align-self:center}
.sd-body{padding:14px 18px 40px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:14px}
.sd-card{background:var(--panel);border-radius:6px;padding:12px 14px;min-width:0}
.sd-card.wide{grid-column:1/-1}
.sd-card h2{margin:0 0 2px;font-size:17px;font-weight:700}
.sd-card .sub{margin:0 0 8px;color:var(--tx2);font-size:13px}
.sd-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
.sd-tile{background:var(--panel2);border-radius:5px;padding:8px 10px}
.sd-tile b{display:block;font-size:26px;font-variant-numeric:tabular-nums;line-height:1.1}
.sd-tile span{font-size:13px;color:var(--tx2)}
.sd-root svg{display:block;width:100%;height:auto;overflow:visible}
.sd-root svg text{fill:var(--tx2);font:12px "Barlow Condensed",system-ui,sans-serif}
.sd-root svg .lbl{fill:var(--tx);font-size:13px}
.sd-root table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:14px}
.sd-root th{text-align:right;color:var(--tx2);font-weight:600;padding:4px 6px;border-bottom:1px solid var(--line);white-space:nowrap;cursor:default}
.sd-root td{text-align:right;padding:3px 6px;border-bottom:1px solid var(--grid);white-space:nowrap}
.sd-root th:first-child,.sd-root td:first-child{text-align:left}
.sd-root tr.click{cursor:pointer}
.sd-root tr.click:hover td{background:var(--panel2)}
.sd-root th.sort{cursor:pointer}
.sd-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--tx2);margin:4px 0}
.sd-legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}
.sd-legend i.ring{background:none!important;border:2px solid}
.sd-tip{position:fixed;z-index:1720;pointer-events:none;background:rgba(8,14,15,.94);color:#f3efe6;border-radius:4px;padding:5px 9px;font-size:13px;line-height:1.3;max-width:280px;display:none;box-shadow:0 2px 10px rgba(0,0,0,.4);white-space:pre-line}
.sd-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
.sd-empty{grid-column:1/-1;padding:40px;text-align:center;color:var(--tx2);font-size:18px}
.sd-modal{position:fixed;inset:0;z-index:1710;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 12px}
.sd-modal>div{background:var(--bg);border-radius:8px;max-width:1100px;width:100%;padding:0 0 10px}
.sd-note{color:var(--tx2);font-size:14px}
.sd-note code{background:var(--panel2);padding:0 4px;border-radius:3px;color:var(--tx)}
`;

  /* ---------------- tiny SVG helpers ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tipAttr = t => ' data-tip="' + esc(t) + '"';
  const niceTicks = (lo, hi, n = 5) => {
    if (!(hi > lo)) { hi = lo + 1; }
    const step0 = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(step0))), m = step0 / p, step = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
    const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toFixed(10));
    return out;
  };
  const tickFmt = (v, f) => f === 'pct' ? Math.round(v * 100) + '%' : Math.abs(v) >= 100 ? Math.round(v) : +v.toFixed(2);

  // Horizontal bars: items [{ label, v, n, tip }]. Shared zero baseline, value labels at the bar end.
  function hbars(items, f, opts = {}) {
    if (!items.length) return '<p class="sd-note">No data for this filter.</p>';
    const W = 560, lw = opts.labelW || 150, rh = 24, H = items.length * rh + 22, vals = items.map(i => i.v).filter(v => v != null);
    let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals); if (opts.max != null) hi = Math.max(hi, opts.max); if (hi === lo) hi = lo + 1;
    const x0 = lw, x1 = W - 60, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
    let s = '';
    for (const t of niceTicks(lo, hi, 4)) s += `<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${H - 18}" stroke="var(--grid)"/><text x="${X(t)}" y="${H - 4}" text-anchor="middle">${tickFmt(t, f)}</text>`;
    items.forEach((it, i) => {
      const y = i * rh + 3, v = it.v;
      s += `<text class="lbl" x="${lw - 8}" y="${y + 13}" text-anchor="end">${esc(it.label)}</text>`;
      if (v == null) { s += `<text x="${x0 + 4}" y="${y + 13}">no data</text>`; return; }
      const a = X(Math.min(0, v)), b = X(Math.max(0, v)), w = Math.max(1, b - a);
      s += `<rect x="${a}" y="${y + 2}" width="${w}" height="${rh - 8}" rx="3" fill="${it.color || 'var(--s1)'}"${tipAttr(it.tip || (it.label + ': ' + fmt(v, f) + (it.n != null ? '\n' + it.n + ' ' + (opts.unit || 'team-games') : '')))}/>`;
      s += `<text class="lbl" x="${b + 5}" y="${y + 13}">${fmt(v, f)}</text>` + (it.n != null ? `<text x="${W}" y="${y + 13}" text-anchor="end">n ${it.n}</text>` : '');
    });
    s += `<line x1="${X(0)}" x2="${X(0)}" y1="0" y2="${H - 18}" stroke="var(--tx2)" stroke-width="1"/>`;
    return `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  }
  // Histogram of numbers.
  function histogram(values, opts = {}) {
    if (!values.length) return '<p class="sd-note">No data for this filter.</p>';
    const W = 560, H = 190, l = 36, b = 22, lo0 = Math.min(...values), hi0 = Math.max(...values);
    const bw = opts.bin || Math.max(1, niceTicks(lo0, hi0, 12)[1] - niceTicks(lo0, hi0, 12)[0] || 1);
    const lo = Math.floor(lo0 / bw) * bw, nb = Math.max(1, Math.floor((hi0 - lo) / bw) + 1), cnt = new Array(nb).fill(0);
    for (const v of values) cnt[Math.min(nb - 1, Math.floor((v - lo) / bw))]++;
    const mx = Math.max(...cnt), X = i => l + i * (W - l - 4) / nb, Y = c => H - b - c / mx * (H - b - 10), bwpx = (W - l - 4) / nb;
    let s = '';
    for (const t of niceTicks(0, mx, 4).filter(Number.isInteger)) s += `<line x1="${l}" x2="${W}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--grid)"/><text x="${l - 5}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`;
    cnt.forEach((c, i) => {
      const a = lo + i * bw, h = H - b - Y(c);
      if (c) s += `<path d="M${X(i) + 1},${H - b} v${-(h - 3)} q0,-3 3,-3 h${Math.max(0, bwpx - 8)} q3,0 3,3 v${h - 3} z" fill="${opts.color || 'var(--s1)'}"${tipAttr((opts.label ? opts.label + ' ' : '') + (bw === 1 ? a : a + ' to ' + (a + bw - (Number.isInteger(bw) ? 1 : 0))) + ': ' + c + ' ' + (opts.unit || 'games'))}/>`;
    });
    for (const t of niceTicks(lo, lo + nb * bw, 6)) { const x = l + (t - lo) / (nb * bw) * (W - l - 4); s += `<text x="${x}" y="${H - 6}" text-anchor="middle">${t}</text>`; }
    if (opts.mark != null) { const x = l + (opts.mark - lo) / (nb * bw) * (W - l - 4); s += `<line x1="${x}" x2="${x}" y1="6" y2="${H - b}" stroke="var(--tx)" stroke-dasharray="3 3"/><text class="lbl" x="${x + 4}" y="14">${esc(opts.markLabel || '')}</text>`; }
    s += `<line x1="${l}" x2="${W}" y1="${H - b}" y2="${H - b}" stroke="var(--tx2)"/>`;
    return `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  }
  // Lines: series [{ name, color, pts: [[x, y, tip]] }], one y axis. Hover: crosshair + every series' value at that x.
  let lineCharts = [];
  function lines(series, opts = {}) {
    const all = series.flatMap(s => s.pts).filter(p => p[1] != null && isFinite(p[1]));
    if (!all.length) return '<p class="sd-note">No data for this filter.</p>';
    const W = opts.w || 760, H = opts.h || 250, l = 46, r = 90, t = 10, b = 24;
    let x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])); if (x1 === x0) x1 = x0 + 1;
    let y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])); if (opts.zero) { y0 = Math.min(0, y0); y1 = Math.max(0, y1); } if (opts.yMin != null) y0 = Math.min(y0, opts.yMin); if (opts.yMax != null) y1 = Math.max(y1, opts.yMax);
    const pad = (y1 - y0) * 0.08 || 1; y0 -= opts.zero && y0 === 0 ? 0 : pad; y1 += pad;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => t + (1 - (y - y0) / (y1 - y0)) * (H - t - b);
    let s = '';
    for (const v of niceTicks(y0, y1, 5)) s += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${tickFmt(v, opts.f)}</text>`;
    const intX = all.every(p => Number.isInteger(p[0]));
    for (const v of niceTicks(x0, x1, 8)) if (!intX || Number.isInteger(v)) s += `<text x="${X(v)}" y="${H - 6}" text-anchor="middle">${opts.xFmt ? opts.xFmt(v) : v}</text>`;
    if (opts.ref != null) s += `<line x1="${l}" x2="${W - r}" y1="${Y(opts.ref)}" y2="${Y(opts.ref)}" stroke="var(--tx2)" stroke-dasharray="4 4"/>`;
    const id = lineCharts.length; lineCharts.push({ series, X, Y, l, r, W, H, t, b, f: opts.f, xName: opts.xName || 'x', xFmt: opts.xFmt });
    const ends = [];
    for (const ser of series) {
      const p = ser.pts.filter(q => q[1] != null && isFinite(q[1]));
      if (!p.length) continue;
      s += `<path d="${p.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join('')}" fill="none" stroke="${ser.color}" stroke-width="2" stroke-linejoin="round"${ser.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
      if (p.length < 40 && !ser.dash) for (const q of p) s += `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="3.5" fill="${ser.color}" stroke="var(--panel)" stroke-width="2"/>`;
      const last = p[p.length - 1]; ends.push({ y: Y(last[1]), x: X(last[0]), name: ser.name });
    }
    // direct labels at the line ends (series are few), nudged apart
    ends.sort((a, b2) => a.y - b2.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
    if (series.length > 1 || opts.endLabel) for (const e of ends) s += `<text class="lbl" x="${e.x + 6}" y="${e.y + 4}">${esc(e.name)}</text>`;
    s += `<line class="sd-xh" x1="0" x2="0" y1="${t}" y2="${H - b}" stroke="var(--tx2)" visibility="hidden"/><rect class="sd-hit" data-line="${id}" x="${l}" y="${t}" width="${W - l - r}" height="${H - t - b}" fill="transparent"/>`;
    return `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  }
  const legend = items => '<div class="sd-legend">' + items.map(([name, color, ring]) => `<span><i class="${ring ? 'ring' : ''}" style="background:${color};border-color:${color}"></i>${esc(name)}</span>`).join('') + '</div>';

  /* ---------------- the court (FIBA half court, metres from the hoop) ---------------- */
  const CW = 15, BASE = -1.575, HALF = 14 - 1.575;
  function court(inner, opts = {}) {
    const S = 38, W = CW * S, H = (HALF - BASE) * S, X = x => (x + CW / 2) * S, Y = y => (HALF - y) * S;   // the basket at the bottom
    const L = `stroke="var(--line)" stroke-width="2" fill="none"`, cy = Math.sqrt(6.75 * 6.75 - 6.6 * 6.6);
    let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="var(--panel2)" rx="4"/>`;
    s += `<rect x="${X(-2.45)}" y="${Y(5.8 + BASE)}" width="${4.9 * S}" height="${5.8 * S}" ${L}/>`;
    s += `<circle cx="${X(0)}" cy="${Y(5.8 + BASE)}" r="${1.8 * S}" ${L}/>`;
    s += `<path d="M${X(-6.6)},${Y(BASE)} V${Y(cy)} A${6.75 * S},${6.75 * S} 0 0 1 ${X(6.6)},${Y(cy)} V${Y(BASE)}" ${L}/>`;
    s += `<path d="M${X(-1.25)},${Y(0)} A${1.25 * S},${1.25 * S} 0 0 1 ${X(1.25)},${Y(0)}" ${L}/>`;
    s += `<line x1="${X(-0.9)}" x2="${X(0.9)}" y1="${Y(-0.375)}" y2="${Y(-0.375)}" stroke="var(--tx2)" stroke-width="3"/><circle cx="${X(0)}" cy="${Y(0)}" r="${0.225 * S}" stroke="var(--acc)" stroke-width="2" fill="none"/>`;
    s += `<path d="M${X(-1.8)},${Y(HALF)} A${1.8 * S},${1.8 * S} 0 0 0 ${X(1.8)},${Y(HALF)}" ${L}/>`;
    s += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" ${L}/>`;
    return `<svg viewBox="0 0 ${W} ${H}" style="max-width:${opts.max || 560}px;margin:auto">${s}${inner(X, Y, S)}</svg>`;
  }
  // Shot chart: dots (made filled, missed as rings) or hexagons (FG%, or FG% minus the model's chance).
  function shotChart(shots, mode, colorBy) {
    shots = shots.filter(s => s.kind !== 'ft' && s.x != null && s.y != null && s.y < HALF);
    if (!shots.length) return '<p class="sd-note">No shots for this filter.</p>';
    if (mode === 'dots') {
      const lim = 4000, list = shots.length > lim ? shots.filter((_, i) => i % Math.ceil(shots.length / lim) === 0) : shots;
      return court((X, Y) => list.map(s => {
        const c = colorBy === 'team' ? (s.team === 'home' ? 'var(--home)' : 'var(--away)') : s.made ? 'var(--made)' : 'var(--miss)';
        const tip = (s.made ? 'Made' : 'Missed') + ' ' + (s.kind || '') + ', ' + (+s.d).toFixed(1) + ' m (' + (ZONE_LABEL[s.zone] || s.zone) + ')\nContest ' + fmt(s.contest, 'f2') + ', timing ' + (s.meter || '-') + ', chance ' + fmt(s.chance, 'pct') + (s.clock != null ? '\nShot clock ' + (+s.clock).toFixed(1) + ' s' : '') + (s.how ? '\n' + s.how : '');
        return s.made ? `<circle cx="${X(s.x)}" cy="${Y(s.y)}" r="4.5" fill="${c}" stroke="var(--panel2)" stroke-width="1.5"${tipAttr(tip)}/>` : `<circle cx="${X(s.x)}" cy="${Y(s.y)}" r="3.6" fill="none" stroke="${c}" stroke-width="2"${tipAttr(tip)}/>`;
      }).join('') + (list.length < shots.length ? `<text x="8" y="16">showing ${list.length} of ${shots.length} shots</text>` : ''));
    }
    // hex bins, 0.6 m; 'hex' compares each with the average of its shots' zones (so a three isn't cold for being a three)
    const zoneAvg = {}; for (const z of ZONES) { const sh = shots.filter(s => s.zone === z); zoneAvg[z] = sh.length ? sh.filter(s => s.made).length / sh.length : 0; }
    const R = 0.6, w = Math.sqrt(3) * R, bins = new Map();
    for (const s of shots) {
      const row = Math.round(s.y / (1.5 * R)), off = row & 1 ? w / 2 : 0, col = Math.round((s.x - off) / w), k = row + ',' + col;
      const b = bins.get(k) || { row, col, cx: col * w + off, cy: row * 1.5 * R, n: 0, m: 0, ch: 0, chN: 0, za: 0 }; b.n++; if (s.made) b.m++; if (s.chance != null) { b.ch += s.chance; b.chN++; } b.za += zoneAvg[s.zone] || 0; bins.set(k, b);
    }
    const tot = shots.length, mx = Math.max(...[...bins.values()].map(b => b.n));
    const col = d => { // diverging around 0, two arms of the same length, gray middle
      const t = Math.max(-1, Math.min(1, d / 0.2));
      return t >= 0 ? `color-mix(in oklab, var(--d-pos) ${Math.round(t * 100)}%, var(--d-mid))` : `color-mix(in oklab, var(--d-neg) ${Math.round(-t * 100)}%, var(--d-mid))`;
    };
    return court((X, Y, S) => [...bins.values()].filter(b => b.n >= Math.max(2, tot / 2000)).map(b => {
      const pct = b.m / b.n, exp = b.chN ? b.ch / b.chN : null, avg = b.za / b.n, d = mode === 'hexModel' ? (exp == null ? 0 : pct - exp) : pct - avg;
      const r = R * S * (0.45 + 0.55 * Math.sqrt(b.n / mx)), pts = [];
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push((X(b.cx) + r * Math.cos(a)).toFixed(1) + ',' + (Y(b.cy) + r * Math.sin(a)).toFixed(1)); }
      const tip = b.n + ' shots, ' + b.m + ' made: ' + fmt(pct, 'pct') + (exp != null ? '\nModel chance ' + fmt(exp, 'pct') + ' (' + (pct - exp >= 0 ? '+' : '') + (100 * (pct - exp)).toFixed(1) + ' pts)' : '') + '\nZone average: ' + fmt(avg, 'pct');
      return `<polygon points="${pts.join(' ')}" fill="${col(d)}" stroke="var(--panel2)" stroke-width="1.5"${tipAttr(tip)}/>`;
    }).join(''));
  }

  /* ---------------- state, filters ---------------- */
  const FILTERS = [
    ['source', 'Source', r => r.g.source || '-', v => SOURCE_NAME[v] || v],
    ['run', 'Run', r => r.g.run || '-', v => runLabel(v)],
    ['mode', 'Court', r => r.g.mode || '-', v => GROUPS.mode[2](v)],
    ['side', 'Team', null, null],
    ['build', 'Build', r => r.t.build || 'custom', v => BUILD_NAME[v] || v],
    ['iq', 'IQ', r => iqKey(r.t), v => IQ_NAME[v] || v],
    ['oppIq', 'Opponent IQ', r => r.o ? iqKey(r.o) : '-', v => IQ_NAME[v] || v],
    ['profile', 'Bot style', r => GROUPS.profile[1](r), v => GROUPS.profile[2](v)],
    ['since', 'When', null, null],
  ];
  const SIDE_OPTS = [['all', 'Both teams'], ['human', 'Human-played teams'], ['bot', 'Bot teams'], ['home', 'Home (blue)'], ['away', 'Away (red)']];
  const SINCE_OPTS = [['all', 'Any time'], ['1', 'Last 24 hours'], ['7', 'Last 7 days'], ['30', 'Last 30 days']];
  const VIEWS = [['overview', 'Overview'], ['shots', 'Shots'], ['compare', 'Compare'], ['bots', 'Bots'], ['trends', 'Trends'], ['games', 'Games'], ['data', 'Data']];

  function create(root, host) {
    const st = { view: 'overview', f: { source: 'all', run: 'all', mode: 'all', side: 'all', build: 'all', iq: 'all', oppIq: 'all', profile: 'all', since: 'all' },
      shotMode: 'dots', shotColor: 'made', shotZone: 'all', shotMeter: 'all', shotKind: 'all', cmpBy: 'build', cmpBy2: 'oppIq', cmpM: 'winPct', trendM: 'ppp', trendSeries: 'topFitness', botProf: null, botParam: 'w.three', botBy: 'profile', gamesSort: 'date', data: null, games: [], rows: [], gens: [] };
    root.classList.add('sd-root');
    if (!document.getElementById('sd-css')) { const c = document.createElement('style'); c.id = 'sd-css'; c.textContent = CSS; document.head.appendChild(c); }
    const tip = document.createElement('div'); tip.className = 'sd-tip'; document.body.appendChild(tip);

    function setData(d) {
      RUNS = {}; for (const r of d.runs || []) RUNS[r.id] = r;
      st.games = (d.games || []).filter(g => g && g.teams).map(prep).sort((a, b) => a._t - b._t);
      st.allRows = st.games.flatMap(rowsOf);
      st.gens = d.gens || []; st.tuners = d.tuners || [];
      // colour follows the entity: profiles in a fixed order across the whole data set
      st.profColor = {}; [...new Set([...st.gens.map(g => g.profile), ...st.tuners.map(t => t.profile), ...st.games.map(g => g.tags.profile)].filter(Boolean))].sort().forEach((p, i) => { st.profColor[p] = SERIES[i % 8]; });
      st.note = d.note || '';
      draw();
    }
    function filtered() {
      const f = st.f, now = Date.now();
      return st.allRows.filter(r => {
        for (const [k, , fn] of FILTERS) if (fn && f[k] !== 'all' && String(fn(r)) !== f[k]) return false;
        if (f.side === 'human' && !r.human) return false; if (f.side === 'bot' && r.human) return false;
        if ((f.side === 'home' || f.side === 'away') && r.side !== f.side) return false;
        if (f.since !== 'all' && (!r.g._t || now - r.g._t > +f.since * 864e5)) return false;
        return true;
      });
    }
    function filterBar() {
      return FILTERS.map(([k, label, fn, name]) => {
        let opts;
        if (k === 'side') opts = SIDE_OPTS; else if (k === 'since') opts = SINCE_OPTS;
        else { const vals = [...new Set(st.allRows.map(fn).map(String))].sort((a, b) => k === 'run' ? (RUNS[b] ? String(RUNS[b].started) : b).localeCompare(RUNS[a] ? String(RUNS[a].started) : a) : String(a).localeCompare(String(b))); opts = [['all', 'All'], ...vals.map(v => [v, name(v)])]; }
        return `<label>${label}<select data-f="${k}">${opts.map(([v, t]) => `<option value="${esc(v)}"${st.f[k] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
      }).join('');
    }
    function draw() {
      lineCharts = [];
      const rows = filtered(); st.rows = rows;
      const games = new Set(rows.map(r => r.g));
      let body;
      if (!st.games.length && !(st.view === 'bots' && st.tuners.length)) body = `<div class="sd-empty">No games yet.<br><span class="sd-note">${host.emptyText || ''}</span></div>${st.view === 'data' ? viewData() : ''}`;
      else body = ({ overview: viewOverview, shots: viewShots, compare: viewCompare, bots: viewBots, trends: viewTrends, games: viewGames, data: viewData })[st.view](rows);
      root.innerHTML = `<div class="sd-top"><div class="sd-head"><h1>ZBall <span>Stats</span></h1><div class="sd-tabs">${VIEWS.map(([k, t]) => `<button data-view="${k}" class="${st.view === k ? 'on' : ''}">${t}</button>`).join('')}</div>${host.close ? '<button class="sd-btn sd-close" data-act="close">Close (Esc / Circle)</button>' : ''}</div>
        <div class="sd-filters">${filterBar()}<span class="sd-count">${games.size} of ${st.games.length} games · ${rows.length} team-games</span></div></div>
        <div class="sd-body">${body}</div>`;
    }
    const card = (title, sub, inner, wide) => `<section class="sd-card${wide ? ' wide' : ''}"><h2>${esc(title)}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${inner}</section>`;
    const tile = (v, label, t) => `<div class="sd-tile"${t ? tipAttr(t) : ''}><b>${v}</b><span>${esc(label)}</span></div>`;
    const sel = (key, opts, label) => `<label class="sd-note">${label ? label + ' ' : ''}<select data-s="${key}">${opts.map(([v, t]) => `<option value="${esc(v)}"${st[key] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const measureOpts = Object.entries(MEASURES).map(([k, m]) => [k, m[0]]);

    /* ---- Overview ---- */
    function viewOverview(rows) {
      if (!rows.length) return '<div class="sd-empty">No games match these filters.</div>';
      const s = tally(rows);
      const tiles = [[s.gameN, 'Games'], [fmt(measure('ppp', s), 'f3'), 'Points per possession'], [fmt(measure('winPct', s), 'pct'), 'Win %'], [fmt(measure('fgPct', s), 'pct'), 'FG %'], [fmt(measure('threePct', s), 'pct'), '3P %'],
        [fmt(measure('threeRate', s), 'pct'), 'Shots from three'], [fmt(measure('tovPct', s), 'pct'), 'Turnovers per possession'], [fmt(measure('orebPct', s), 'pct'), 'Offensive rebound %'], [fmt(measure('chance', s), 'pct'), 'Average make chance'], [fmt(measure('contest', s), 'f2'), 'Average contest']];
      const boxRows = rows.filter(r => r.g.mode !== 'drill' && r.t.box && r.t.box.pts !== undefined);
      const pts = boxRows.map(r => r.t.box.pts), margin = boxRows.map(r => r.t.box.pts - (r.o.box.pts || 0)), poss = boxRows.map(r => r.t.box.poss - (r.t.box.skipped || 0));
      const zones = ZONES.map(z => { const sh = rows.flatMap(r => r.shots).filter(x => x.zone === z); const m = sh.filter(x => x.made).length; return { label: ZONE_LABEL[z], v: sh.length ? m / sh.length : null, n: sh.length }; });
      return card('At a glance', 'Every measure counts the teams the filters keep (a game has two). Hover any mark for its numbers.', `<div class="sd-tiles">${tiles.map(t => tile(t[0], t[1], MEASURES[Object.keys(MEASURES).find(k => MEASURES[k][0] === t[1])] ? MEASURES[Object.keys(MEASURES).find(k => MEASURES[k][0] === t[1])][3] : '')).join('')}</div>`, true)
        + card('Points per game', 'How many points a team scored, game by game.', histogram(pts, { mark: pts.reduce((a, b) => a + b, 0) / (pts.length || 1), markLabel: 'average ' + fmt(pts.reduce((a, b) => a + b, 0) / (pts.length || 1), 'f1'), unit: 'team-games', label: 'Points' }))
        + card('Winning margin', 'Points scored minus points allowed. Below zero is a loss.', histogram(margin, { mark: 0, markLabel: 'tie', unit: 'team-games', label: 'Margin' }))
        + card('Possessions per game', '', histogram(poss, { unit: 'team-games', label: 'Possessions', color: 'var(--s3)' }))
        + card('FG % by zone', 'Shots from the floor (no free throws).', hbars(zones, 'pct', { max: 1, unit: 'shots' }))
        + card('Latest games', '', gameTable([...games(rows)].slice(-8).reverse(), false), true);
    }
    const games = rows => new Set(rows.map(r => r.g));
    function gameTable(list, sortable) {
      if (!list.length) return '<p class="sd-note">No games.</p>';
      const tn = t => (t.ctrl === 'pad' || t.ctrl === 'remote' ? 'Human' : (IQ_NAME[t.iqLevel] || (t.iq != null ? 'IQ ' + t.iq : 'Bot'))) + ' · ' + (BUILD_NAME[t.build] || t.build || '');
      const th = (k, t) => `<th${sortable ? ` class="sort" data-sort="${k}"` : ''}>${t}${sortable && st.gamesSort === k ? ' ▾' : ''}</th>`;
      return `<table><thead><tr>${th('date', 'When')}${th('source', 'Source')}<th>Court</th><th>Home (blue)</th>${th('score', 'Score')}<th style="text-align:left">Away (red)</th>${th('shots', 'Shots')}</tr></thead><tbody>${list.map(g => `<tr class="click" data-game="${g._i}"><td>${g.at ? esc(g.at.slice(0, 16).replace('T', ' ')) : '-'}</td><td>${esc(SOURCE_NAME[g.source] || g.source)}</td><td>${esc(GROUPS.mode[2](g.mode))}</td><td>${esc(tn(g.teams.home))}</td><td><b>${g.mode === 'drill' ? '-' : g.final.home + ' : ' + g.final.away}</b></td><td style="text-align:left">${g.mode === 'drill' ? 'Defender' : esc(tn(g.teams.away))}</td><td>${g._shots.length}</td></tr>`).join('')}</tbody></table>`;
    }

    /* ---- Shots ---- */
    function viewShots(rows) {
      let shots = rows.flatMap(r => r.shots);
      const fts = shots.filter(s => s.kind === 'ft'); shots = shots.filter(s => s.kind !== 'ft');
      const all = shots;
      if (st.shotZone !== 'all') shots = shots.filter(s => s.zone === st.shotZone);
      if (st.shotMeter !== 'all') shots = shots.filter(s => (s.meter || 'none') === st.shotMeter);
      if (st.shotKind !== 'all') shots = shots.filter(s => s.kind === st.shotKind);
      const made = shots.filter(s => s.made).length;
      const controls = `<div class="sd-row">${sel('shotMode', [['dots', 'Every shot'], ['hex', 'Hexagons: FG % against the zone average'], ['hexModel', 'Hexagons: FG % against the model\'s chance']], 'Show')}${sel('shotColor', [['made', 'Made or missed'], ['team', 'Team']], 'Colour')}${sel('shotZone', [['all', 'All zones'], ...ZONES.map(z => [z, ZONE_LABEL[z]])], 'Zone')}${sel('shotMeter', [['all', 'Any timing'], ['green', 'Green'], ['early', 'Early'], ['late', 'Late'], ['none', 'No meter (finishes)']], 'Timing')}${sel('shotKind', [['all', 'Any kind'], ['jumper', 'Jump shot'], ['set', 'Set shot'], ['layup', 'Layup'], ['dunk', 'Dunk']], 'Kind')}</div>`;
      const leg = st.shotMode === 'dots' ? (st.shotColor === 'team' ? legend([['Home, made', 'var(--home)'], ['Home, missed', 'var(--home)', 1], ['Away, made', 'var(--away)'], ['Away, missed', 'var(--away)', 1]]) : legend([['Made', 'var(--made)'], ['Missed', 'var(--miss)', 1]]))
        : legend([['Colder than ' + (st.shotMode === 'hex' ? 'the zone average' : 'the model'), 'var(--d-neg)'], ['Even', 'var(--d-mid)'], ['Hotter', 'var(--d-pos)']]) + '<p class="sd-note">Bigger hexagon, more shots. The colour runs out at 20 points either way.</p>';
      const by = (key, list, order, label) => order.map(k => { const sh = list.filter(s => (s[key] ?? 'none') === k); return { label: label(k), v: sh.length ? sh.filter(s => s.made).length / sh.length : null, n: sh.length }; }).filter(i => i.n);
      const cBuckets = [[0, 0.2, 'Open (under 0.2)'], [0.2, 0.4, '0.2 to 0.4'], [0.4, 0.6, '0.4 to 0.6'], [0.6, 0.8, '0.6 to 0.8'], [0.8, 1.01, 'Smothered (0.8+)']];
      const byContest = cBuckets.map(([a, b, l]) => { const sh = shots.filter(s => s.contest != null && s.contest >= a && s.contest < b); return { label: l, v: sh.length ? sh.filter(s => s.made).length / sh.length : null, n: sh.length }; }).filter(i => i.n);
      // calibration: the model's chance against what went in
      const cal = []; for (let i = 0; i < 10; i++) { const sh = shots.filter(s => s.chance != null && s.chance >= i / 10 && s.chance < (i + 1) / 10); if (sh.length >= 5) cal.push([(i + 0.5) / 10, sh.filter(s => s.made).length / sh.length, sh.length]); }
      const clockSh = shots.filter(s => s.clock != null), cb = [[0, 4, '0-4 s'], [4, 8, '4-8 s'], [8, 12, '8-12 s'], [12, 16, '12-16 s'], [16, 20, '16-20 s'], [20, 99, '20+ s']];
      const byClock = cb.map(([a, b, l]) => { const sh = clockSh.filter(s => s.clock >= a && s.clock < b); return { label: l + ' left', v: clockSh.length ? sh.length / clockSh.length : null, n: sh.length, tip: l + ' left on the shot clock: ' + sh.length + ' shots, ' + fmt(sh.length ? sh.filter(s => s.made).length / sh.length : null, 'pct') + ' made' }; });
      const ftm = fts.filter(s => s.made).length;
      return card('Shot chart', `${shots.length} shots, ${made} made (${fmt(shots.length ? made / shots.length : null, 'pct')})${all.length !== shots.length ? ' of ' + all.length : ''}. Free throws: ${ftm}/${fts.length}. The basket is at the bottom.`, controls + leg + shotChart(shots, st.shotMode, st.shotColor), true)
        + card('FG % by zone', '', hbars(by('zone', shots, ZONES, z => ZONE_LABEL[z]), 'pct', { max: 1, unit: 'shots' }))
        + card('FG % by shot timing', 'The release against the meter\'s green window.', hbars(by('meter', shots, ['green', 'early', 'late', 'none'], k => k === 'none' ? 'No meter (finishes)' : k[0].toUpperCase() + k.slice(1)), 'pct', { max: 1, unit: 'shots' }))
        + card('FG % by contest', 'How closely the defender contested the shot.', hbars(byContest, 'pct', { max: 1, unit: 'shots' }))
        + card('FG % by kind', '', hbars(by('kind', shots, ['jumper', 'set', 'layup', 'dunk', 'oopLayup', 'oopDunk'], k => ({ jumper: 'Jump shot', set: 'Set shot', layup: 'Layup', dunk: 'Dunk', oopLayup: 'Alley-oop layup', oopDunk: 'Alley-oop dunk' })[k]), 'pct', { max: 1, unit: 'shots' }))
        + card('Does the shot model agree?', 'Shots grouped by the make chance the model rolled against (x), and how many went in (y). On the dashed line they agree.',
          lines([{ name: 'Made', color: 'var(--s1)', pts: cal.map(c => [c[0], c[1]]) }, { name: 'Model', color: 'var(--tx2)', dash: true, pts: [[0, 0], [1, 1]] }], { f: 'pct', yMin: 0, yMax: 1, xFmt: v => Math.round(v * 100) + '%', xName: 'Model chance', h: 300, w: 560 }))
        + card('When shots go up', 'Share of shots by time left on the shot clock.', hbars(byClock, 'pct', { unit: 'shots' }));
    }

    // Who a player is, in words: their slot on the team and who drives them.
    const playerName = (p, side) => (side === 'home' ? 'Blue ' : 'Red ') + (/2$/.test(p.id) ? '2' : '1') + ' (' + (p.ctrl === 'pad' ? 'you' : p.ctrl === 'remote' ? 'online friend' : p.ctrl === 'bot' ? 'bot' + (p.profile && p.profile !== 'hand' ? ' ' + p.profile : p.style ? ' ' + p.style : '') : p.ctrl) + ')';
    // Per-player box scores summed over the filtered team-games.
    function playersCard(rows) {
      const m = new Map();
      for (const r of rows) for (const p of r.t.players || []) {
        if (!p.box) continue;
        const k = playerName(p, r.side), s = m.get(k) || { n: 0, shots: 0, teamShots: 0 }; m.set(k, s); s.n++;
        for (const key in p.box) s[key] = (s[key] || 0) + p.box[key];
        s.teamShots += (r.t.box.fga || 0); s.shots += p.box.fga || 0;
      }
      if (!m.size) return '';
      const list = [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])), g = (s, k) => fmt(div(s[k] || 0, s.n), 'f1');
      return card('Players', 'Each player\'s own box score, per game, over the filtered games. In 2v2 a team has two. Shot share is the part of the team\'s field goal attempts that player took.',
        `<table><thead><tr><th>Player</th><th>Games</th><th>Pts</th><th>FG %</th><th>3P %</th><th>FT %</th><th>FGA</th><th>Shot share</th><th>OREB</th><th>DREB</th><th>STL</th><th>TOV</th><th>PF</th></tr></thead><tbody>${list.map(([k, s]) => `<tr><td>${esc(k)}</td><td>${s.n}</td><td>${g(s, 'pts')}</td><td>${fmt(div(s.fgm, s.fga), 'pct')}</td><td>${fmt(div(s.tpm, s.tpa), 'pct')}</td><td>${fmt(div(s.ftm, s.fta), 'pct')}</td><td>${g(s, 'fga')}</td><td>${fmt(div(s.shots, s.teamShots), 'pct')}</td><td>${g(s, 'oreb')}</td><td>${g(s, 'dreb')}</td><td>${g(s, 'stl')}</td><td>${g(s, 'tov')}</td><td>${g(s, 'pf')}</td></tr>`).join('')}</tbody></table>`, true);
    }

    /* ---- Compare ---- */
    function groupRows(rows, gk) {
      const fn = GROUPS[gk][1], m = new Map();
      for (const r of rows) { const k = String(fn(r)); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
      return [...m.entries()].sort((a, b) => { const x = sortKey(gk, a[0]), y = sortKey(gk, b[0]); return typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)); });
    }
    function viewCompare(rows) {
      if (!rows.length) return '<div class="sd-empty">No games match these filters.</div>';
      const gk = st.cmpBy, groups = groupRows(rows, gk), name = GROUPS[gk][2];
      const gopts = Object.entries(GROUPS).map(([k, g]) => [k, g[0]]);
      const pick = ['winPct', 'ppp', 'margin', 'fgPct', 'threePct', 'threeRate', 'rimRate', 'tovPct', 'orebPct', 'ftRate', 'chance', 'contest', 'greenPct'];
      const tallies = groups.map(([k, rs]) => [k, tally(rs)]);
      const table = `<table><thead><tr><th>${esc(GROUPS[gk][0])}</th><th>Team-games</th>${pick.map(k => `<th${tipAttr(MEASURES[k][3] || MEASURES[k][0])}>${MEASURES[k][0]}</th>`).join('')}</tr></thead><tbody>${tallies.map(([k, s]) => `<tr><td>${esc(name(k))}</td><td>${s.n}</td>${pick.map(m => `<td>${fmt(measure(m, s), MEASURES[m][2])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      const small = pick.slice(0, 8).map(m => card(MEASURES[m][0], MEASURES[m][3], hbars(tallies.map(([k, s]) => ({ label: name(k), v: measure(m, s), n: s.n })), MEASURES[m][2], { labelW: 170, max: MEASURES[m][2] === 'pct' && m !== 'tovPct' ? null : null }))).join('');
      // two-way grid
      const g2 = st.cmpBy2, rowsG = groupRows(rows, gk), colsG = groupRows(rows, g2), M = st.cmpM, f = MEASURES[M][2];
      const cells = rowsG.map(([rk, rs]) => colsG.map(([ck]) => { const sub = rs.filter(r => String(GROUPS[g2][1](r)) === ck); return sub.length ? { s: tally(sub), n: sub.length } : null; }));
      const vals = cells.flat().filter(Boolean).map(c => measure(M, c.s)).filter(v => v != null), lo = Math.min(...vals), hi = Math.max(...vals);
      const shade = v => v == null || !(hi > lo) ? 'transparent' : `color-mix(in oklab, var(--s1) ${Math.round(15 + 70 * (v - lo) / (hi - lo))}%, var(--panel))`;
      const grid = `<table><thead><tr><th>${esc(GROUPS[gk][0])} \\ ${esc(GROUPS[g2][0])}</th>${colsG.map(([ck]) => `<th>${esc(GROUPS[g2][2](ck))}</th>`).join('')}</tr></thead><tbody>${rowsG.map(([rk], i) => `<tr><td>${esc(name(rk))}</td>${cells[i].map((c, j) => { const v = c ? measure(M, c.s) : null; return `<td style="background:${shade(v)}"${c ? tipAttr(name(rk) + ' against ' + GROUPS[g2][2](colsG[j][0]) + '\n' + MEASURES[M][0] + ': ' + fmt(v, f) + '\n' + c.n + ' team-games') : ''}>${c ? fmt(v, f) + ' <span class="sd-note">(' + c.n + ')</span>' : '·'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
      return card('Compare', 'Pick what to group the teams by. Every bar counts team-games (n). Few games means a shaky number: look at n.', `<div class="sd-row">${sel('cmpBy', gopts, 'Group by')}</div>` + table, true)
        + playersCard(rows)
        + small
        + card('Two-way grid', 'One measure, split two ways: for example your build against the opponent\'s difficulty. Darker is higher; (n) is team-games.', `<div class="sd-row">${sel('cmpBy', gopts, 'Rows')}${sel('cmpBy2', gopts, 'Columns')}${sel('cmpM', measureOpts, 'Measure')}</div>` + grid, true);
    }

    /* ---- Trends ---- */
    function viewTrends(rows) {
      let out = '';
      const M = st.trendM, f = MEASURES[M][2];
      // any measure over the games kept, rolling
      const ordered = [...games(rows)].sort((a, b) => a._t - b._t), win = Math.max(5, Math.min(25, Math.round(ordered.length / 8)));
      if (ordered.length >= 3) {
        const byG = new Map(); for (const r of rows) { if (!byG.has(r.g)) byG.set(r.g, []); byG.get(r.g).push(r); }
        const pts = []; for (let i = 0; i < ordered.length; i++) { const sl = ordered.slice(Math.max(0, i - win + 1), i + 1).flatMap(g => byG.get(g)); pts.push([i + 1, measure(M, tally(sl))]); }
        out += card('Over your games', `The filtered games in the order they were played: each point is the last ${win} games. Use the Team filter (Human-played teams) to follow your own form.`, `<div class="sd-row">${sel('trendM', measureOpts, 'Measure')}</div>` + lines([{ name: MEASURES[M][0], color: 'var(--s1)', pts }], { f, xName: 'Game', xFmt: v => '#' + Math.round(v) }), true);
      }
      return out || '<div class="sd-empty">Nothing to trend yet. The bot tuner\'s generations are on the Bots tab.</div>';
    }

    /* ---- Bots: what the bots do, and what the tuner taught them ---- */
    function viewBots(rows) {
      let out = '';
      const T = st.tuners, profs = [...new Set([...T.map(t => t.profile), ...st.gens.map(g => g.profile)])].sort();
      const decKeys = [['shoot', 'Shoot'], ['drive', 'Drive'], ['attack', 'Attack (find a spot)'], ['pass', 'Pass'], ['reset', 'Reset']];
      // every bot in the filtered games: its choices and how it played
      const brows = rows.filter(r => r.t.decisions);
      if (brows.length) {
        const gk = st.botBy, groups = groupRows(brows, gk), name = GROUPS[gk][2];
        const cols = [['decShoot', 'Shoots'], ['decDrive', 'Drives'], ['decAttack', 'Attack moves'], ['decPass', 'Passes'], ['decReset', 'Resets']];
        const tl = groups.map(([k, rs]) => [k, tally(rs)]);
        const planShare = (s, p) => { const all = (s.dec['plan three'] || 0) + (s.dec['plan mid'] || 0) + (s.dec['plan rim'] || 0); return div(s.dec['plan ' + p] || 0, all); };
        const table = `<table><thead><tr><th>${esc(GROUPS[gk][0])}</th><th>Team-games</th>${cols.map(c => `<th${tipAttr(MEASURES[c[0]][3])}>${c[1]} / poss</th>`).join('')}<th${tipAttr('When it attacks, which shot it goes looking for.')}>Hunts 3 / mid / rim</th><th>Rim / mid / 3 shots</th><th>Pts / poss</th><th>Forced pick-ups</th><th>TOV %</th><th>OREB %</th><th>Win %</th></tr></thead><tbody>${tl.map(([k, s]) => `<tr><td>${esc(name(k))}</td><td>${s.n}</td>${cols.map(c => `<td>${fmt(measure(c[0], s), 'f2')}</td>`).join('')}<td>${['three', 'mid', 'rim'].map(p => fmt(planShare(s, p), 'pct')).join(' / ')}</td><td>${['rimRate', 'midRate', 'threeRate'].map(m => fmt(measure(m, s), 'pct')).join(' / ')}</td><td>${fmt(measure('ppp', s), 'f3')}</td><td>${fmt(measure('forcedPct', s), 'pct')}</td><td>${fmt(measure('tovPct', s), 'pct')}</td><td>${fmt(measure('orebPct', s), 'pct')}</td><td>${fmt(measure('winPct', s), 'pct')}</td></tr>`).join('')}</tbody></table>`;
        out += card('What the bots do', 'Every bot in the filtered games: how often it chose each option per possession, what shot it hunts, where its shots came from and how it went. Pick a Bot style filter above and open Shots for that bot\'s shot chart.', `<div class="sd-row">${sel('botBy', [['profile', 'Bot style'], ['iq', 'IQ'], ['build', 'Build'], ['tunerGen', 'Tuner generation'], ['tunerProfile', 'Tuner profile'], ['source', 'Source'], ['run', 'Run']], 'Group by')}</div>` + table, true);
        out += ['decDrive', 'decPass', 'decReset', 'forcedPct'].map(m => card(MEASURES[m][0], MEASURES[m][3], hbars(tl.map(([k, s]) => ({ label: name(k), v: measure(m, s), n: s.n })), MEASURES[m][2], { labelW: 170 }))).join('');
      } else out += card('What the bots do', '', '<p class="sd-note">No bot games in this filter yet. Sim games (npm run sim -- --rules half), the tuner and Watch bots all record what each bot chose.</p>', true);
      if (!profs.length) return out + card('Bot tuner', '', '<p class="sd-note">No tuner runs yet. <code>npm run tune</code> or <code>npm run tune:overnight</code> learns each style\'s decision values; this tab then shows the search, how each value moved, and how the tuned bots play, generation by generation.</p>', true);
      if (!st.botProf || !profs.includes(st.botProf)) st.botProf = profs[0];
      // where each search is
      out += card('Bot tuner: where each style is', 'From tune-runs/. Score is net rating (points per 100 possessions, minus the opponent\'s) less the realism penalty for straying from league numbers.',
        `<div class="sd-tiles">${T.map(t => tile(esc(t.profile), 'gen ' + (t.gen ?? '-') + ' · ' + (t.gamesPlayed || 0) + ' games · best gen ' + (t.best ? t.best.gen : '-') + ' (score ' + fmt(t.best && t.best.fitness, 'f1') + ', net ' + fmt(t.best && t.best.net, 'f1') + ')', 'Started ' + String(t.started || '').slice(0, 16) + '\nStep size ' + fmt(t.sigma, 'f2') + (t.baseline ? '\nHand-tuned start: score ' + fmt(t.baseline.fitness, 'f1') : ''))).join('')}</div>`, true);
      // the search's scores
      const gens = st.gens, SER = [['topFitness', 'Best candidate\'s score'], ['meanFitness', 'Average candidate\'s score'], ['validated', 'Validation score'], ['sigma', 'Step size (how far it still explores)']];
      const series = profs.map(p => ({ name: p, color: st.profColor[p] || 'var(--s1)', pts: gens.filter(g => g.profile === p && g[st.trendSeries] != null).sort((a, b) => a.gen - b.gen).map(g => [g.gen, g[st.trendSeries]]) }));
      out += card('The search, generation by generation', '', `<div class="sd-row">${sel('trendSeries', SER, 'Show')}</div>` + lines(series, { xName: 'Generation', xFmt: v => 'gen ' + v, endLabel: true }) + (profs.length > 1 ? legend(profs.map(p => [p, st.profColor[p]])) : ''), true);
      // how the decision values moved
      const t = T.find(x => x.profile === st.botProf);
      if (t && t.params) {
        const hist = gens.filter(g => g.profile === t.profile && g.vals).sort((a, b) => a.gen - b.gen);
        const steps = hist.length ? hist.map(g => ({ gen: g.gen, vals: g.vals, label: 'gen ' + g.gen })) : (t.hall || []).map(h => ({ gen: h.gen, vals: h.vals, label: 'best at gen ' + h.gen }));
        const cols = [{ gen: 0, vals: t.start, label: 'start' }, ...(steps.length > 14 ? steps.filter((_, i) => i % Math.ceil(steps.length / 14) === 0 || i === steps.length - 1) : steps)];
        if (t.best && t.best.vals) cols.push({ gen: t.best.gen, vals: t.best.vals, label: 'best (gen ' + t.best.gen + ')' });
        const pos = (v, i) => { const r = t.ranges && t.ranges[i]; return r ? (v - r[0]) / (r[1] - r[0]) : null; };
        const shade = q => q == null ? 'transparent' : `color-mix(in oklab, var(--s1) ${Math.round(10 + 75 * Math.max(0, Math.min(1, q)))}%, var(--panel))`;
        const heat = `<table><thead><tr><th>Value</th>${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${t.params.map((k, i) => `<tr><td${tipAttr(PARAM_HELP(k))}>${esc(k)}</td>${cols.map(c => { const v = c.vals && c.vals[i]; const q = pos(v, i); return `<td style="background:${shade(q)}"${tipAttr(k + ' at ' + c.label + ': ' + fmt(v, 'f2') + (t.ranges && t.ranges[i] ? '\nSearch range ' + t.ranges[i][0] + ' to ' + t.ranges[i][1] : '') + '\nStarted at ' + fmt(t.start[i], 'f2'))}>${fmt(v, 'f2')}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
        const pi = Math.max(0, t.params.indexOf(st.botParam));
        const pser = profs.map(p => { const tt = T.find(x => x.profile === p); if (!tt) return null; const j = tt.params.indexOf(t.params[pi]); const h = gens.filter(g => g.profile === p && g.vals).sort((a, b) => a.gen - b.gen); const pts = [[0, tt.start[j]], ...(h.length ? h.map(g => [g.gen, g.vals[j]]) : (tt.hall || []).map(x => [x.gen, x.vals[j]]))]; return { name: p, color: st.profColor[p] || 'var(--s1)', pts }; }).filter(Boolean);
        out += card('How the decision values moved', 'Each style\'s learned values (w: style weights, k: decision values, r: crash and sag), from where it started to the search\'s current guess. Darker is higher in the range the tuner may search. Hover a name for what it does.',
          `<div class="sd-row">${sel('botProf', profs.map(p => [p, p]), 'Style')}</div><div style="overflow:auto">${heat}</div>`, true);
        out += card('One value over the generations', 'All styles at once, so you can see them pull apart.', `<div class="sd-row">${sel('botParam', t.params.map(k => [k, k]), 'Value')}</div>` + lines(pser, { xName: 'Generation', xFmt: v => 'gen ' + v, endLabel: true, f: 'f2' }) + (pser.length > 1 ? legend(pser.map(p => [p.name, p.color])) : ''), true);
      }
      // how the tuned bot plays, generation by generation (validation games)
      const vrows = rows.filter(r => r.g.source === 'tune' && r.g.tags.tunedSide === r.side && ['validation', 'baseline'].includes(r.g.tags.phase));
      if (vrows.length) {
        const byGen = (p, fn) => { const m = new Map(); for (const r of vrows.filter(r2 => r2.g.tags.profile === p)) { const k = r.g.tags.gen; if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([gen, rs]) => [gen, fn(tally(rs))]); };
        const vp = [...new Set(vrows.map(r => r.g.tags.profile))].sort(), M = st.trendM, f = MEASURES[M][2];
        out += card('How the tuned bots play', 'Their validation games: the same seeds every time, against the hand-tuned bots, so generations compare.', `<div class="sd-row">${sel('trendM', measureOpts, 'Measure')}</div>` + lines(vp.map(p => ({ name: p, color: st.profColor[p] || 'var(--s1)', pts: byGen(p, s2 => measure(M, s2)) })), { f, xName: 'Generation', xFmt: v => 'gen ' + v, endLabel: true }) + (vp.length > 1 ? legend(vp.map(p => [p, st.profColor[p]])) : ''), true);
        const p = vp.includes(st.botProf) ? st.botProf : vp[0];
        out += card('Shot mix: ' + p, 'Share of its shots from each zone, by generation.', lines([['rimRate', 'Rim'], ['midRate', 'Mid-range'], ['threeRate', 'Three']].map(([m, n], i) => ({ name: n, color: SERIES[i], pts: byGen(p, s2 => measure(m, s2)) })), { f: 'pct', xName: 'Generation', xFmt: v => 'gen ' + v, yMin: 0, w: 560 }) + legend([['Rim', SERIES[0]], ['Mid-range', SERIES[1]], ['Three', SERIES[2]]]));
        out += card('Choices per possession: ' + p, 'What it decided to do, by generation.', lines(decKeys.map(([k, n], i) => ({ name: n.split(' ')[0], color: SERIES[i], pts: byGen(p, s2 => div(s2.dec[k] || 0, s2.decPoss)) })), { f: 'f2', xName: 'Generation', xFmt: v => 'gen ' + v, yMin: 0, w: 560 }) + legend(decKeys.map(([, n], i) => [n.split(' ')[0], SERIES[i]])));
        out += card('Efficiency and margin: ' + p, 'Points per possession, for and against.', lines([{ name: 'Its offence', color: SERIES[0], pts: byGen(p, s2 => measure('ppp', s2)) }, { name: 'Opponent', color: SERIES[1], pts: byGen(p, s2 => div(s2.opp, s2.poss)) }], { f: 'f2', xName: 'Generation', xFmt: v => 'gen ' + v, w: 560 }) + legend([['Its offence', SERIES[0]], ['Opponent', SERIES[1]]]));
        out += card('Ball security: ' + p, 'Turnovers and forced pick-ups per possession.', lines([{ name: 'Turnovers', color: SERIES[0], pts: byGen(p, s2 => measure('tovPct', s2)) }, { name: 'Forced pick-ups', color: SERIES[1], pts: byGen(p, s2 => measure('forcedPct', s2)) }], { f: 'pct', xName: 'Generation', xFmt: v => 'gen ' + v, yMin: 0, w: 560 }) + legend([['Turnovers', SERIES[0]], ['Forced pick-ups', SERIES[1]]]));
      }
      return out;
    }
    const PARAM_HELP = k => ({ 'w.shoot': 'How much it likes shooting', 'w.drive': 'How much it likes driving to the rim', 'w.three': 'Extra weight on threes', 'w.attack': 'How much it likes moving to a better spot', 'w.patience': 'Willingness to wait for a better shot', 'w.pass': 'How much it likes passing',
      'k.hysteresis': 'How much better a new option must be before it switches', 'k.driveBase': 'Base value of a drive', 'k.driveLane': 'Extra value of a drive per open lane', 'k.passBase': 'Base value of a pass', 'k.resetBase': 'Base value of backing out to reset',
      'k.mixThree': 'Share of attack plans that hunt a three', 'k.mixMid': 'Share that hunt a mid-range shot', 'k.mixRim': 'Share that hunt a rim shot', 'k.protectDist': 'How close the defender gets before it protects the ball (m)',
      'r.crash': 'How far from the rim it follows its own shot in (m)', 'r.crashRate': 'Share of its shots it follows in', 'r.sag': 'How far it sags off a driver on defence (m)' })[k] || k + ' (src/bot.js BOT_PARAMS, docs/bot-tuning.md)';

    /* ---- Games ---- */
    function viewGames(rows) {
      let list = [...games(rows)];
      const k = st.gamesSort;
      list.sort((a, b) => k === 'score' ? (b.final.home + b.final.away) - (a.final.home + a.final.away) : k === 'shots' ? b._shots.length - a._shots.length : k === 'source' ? String(a.source).localeCompare(String(b.source)) : b._t - a._t);
      const more = list.length > 300 ? `<p class="sd-note">Showing 300 of ${list.length}. Narrow the filters to see others.</p>` : '';
      return card('Games', 'Click a game for its box score, shot chart and score flow. Click a column to sort.', gameTable(list.slice(0, 300), true) + more, true);
    }
    function gameDetail(g) {
      const B = [['pts', 'Pts'], ['fgm', 'FGM'], ['fga', 'FGA'], ['tpm', '3PM'], ['tpa', '3PA'], ['ftm', 'FTM'], ['fta', 'FTA'], ['oreb', 'OREB'], ['dreb', 'DREB'], ['stl', 'STL'], ['tov', 'TOV'], ['pf', 'PF'], ['poss', 'Poss']];
      const teamLine = side => { const t = g.teams[side]; return `${side === 'home' ? 'Home (blue)' : 'Away (red)'}: ${t.ctrl === 'pad' ? 'You' : t.ctrl === 'remote' ? 'Online friend' : t.ctrl === 'bot' ? 'Bot' : t.ctrl}, ${BUILD_NAME[t.build] || t.build}${t.overall ? ' (' + t.overall + ' overall)' : ''}${t.iq != null ? ', IQ ' + t.iq + ' (' + (IQ_NAME[t.iqLevel] || 'custom') + ')' : ''}${t.profile ? ', style ' + (t.profile === 'hand' ? 'hand-tuned ' + t.style : t.profile) : ''}${t.defBuild ? ', defends as ' + t.defBuild : ''}`; };
      const pl = s => (g.teams[s].players || []).filter(p => p.box).map(p => `<tr><td>&nbsp;&nbsp;${esc(playerName(p, s))}</td>${B.map(b => `<td>${p.box[b[0]] ?? ''}</td>`).join('')}</tr>`).join('');
      const box = g.mode === 'drill' ? '<p class="sd-note">A shooting drill: no box score.</p>' : `<table><thead><tr><th>Team</th>${B.map(b => `<th>${b[1]}</th>`).join('')}</tr></thead><tbody>${['home', 'away'].map(s => `<tr><td><b>${s === 'home' ? 'Home' : 'Away'}</b></td>${B.map(b => `<td><b>${g.teams[s].box[b[0]] ?? '-'}</b></td>`).join('')}</tr>` + pl(s)).join('')}</tbody></table>`;
      // score flow: margin (home minus away) through the game
      const flow = []; let last = [0, 0];
      for (const p of g._poss) { flow.push([p.t, p.home - p.away]); last = [p.home, p.away]; }
      flow.push([g.secs || (flow.length ? flow[flow.length - 1][0] : 0), g.final.home - g.final.away]);
      const tags = Object.entries(g.tags || {}).filter(([, v]) => v != null && typeof v !== 'object').map(([k, v]) => k + ' ' + v).join(' · ');
      return `<div class="sd-top"><div class="sd-head"><h1>${g.mode === 'drill' ? 'Shooting drill' : `${g.final.home} : ${g.final.away}`}</h1><span class="sd-note">${esc(SOURCE_NAME[g.source] || g.source)} · ${esc(GROUPS.mode[2](g.mode))}${g.minutes ? ' · ' + g.minutes + ' min' : ''} · ${g.at ? esc(g.at.slice(0, 16).replace('T', ' ')) : ''}${g.seed != null ? ' · seed ' + g.seed : ''}</span><button class="sd-btn sd-close" data-act="closeGame">Back</button></div></div>
        <div class="sd-body">${card('Box score', esc(teamLine('home')) + '<br>' + esc(teamLine('away')) + (tags ? '<br>' + esc(tags) : '') + (g.run ? '<br>Run: ' + esc(runLabel(g.run)) : ''), box, true)}
        ${card('Shot chart', '', legend([['Home, made', 'var(--home)'], ['Home, missed', 'var(--home)', 1], ['Away, made', 'var(--away)'], ['Away, missed', 'var(--away)', 1]]) + shotChart(g._shots, 'dots', 'team'))}
        ${g.mode === 'drill' ? '' : card('Score flow', 'Home\'s lead through the game (below zero: away leads), at each change of possession.', lines([{ name: 'Home lead', color: 'var(--s1)', pts: flow }], { xName: 'Game time', xFmt: v => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0'), ref: 0, h: 300, w: 560 }))}
        ${g._poss.length ? card('Possessions', '', `<table><thead><tr><th>Clock</th><th>Ball to</th><th style="text-align:left">After</th><th>Score</th></tr></thead><tbody>${g._poss.slice(0, 200).map(p => `<tr><td>${p.game != null ? Math.floor(p.game / 60) + ':' + String(Math.floor(p.game % 60)).padStart(2, '0') : '-'}</td><td>${p.team === 'home' ? 'Home' : 'Away'}${p.skipped ? ' (skipped)' : ''}</td><td style="text-align:left">${esc(p.how)}</td><td>${p.home} : ${p.away}</td></tr>`).join('')}</tbody></table>`, true) : ''}</div>`;
    }

    /* ---- Data ---- */
    function viewData() {
      return card('Keep and move your stats', host.dataText || '', `<div class="sd-row">
          <button class="sd-btn" data-act="export">Export filtered games (.json)</button>
          <button class="sd-btn" data-act="csv">Shots as a spreadsheet (.csv)</button>
          ${host.importFile ? '<button class="sd-btn" data-act="import">Import an export…</button>' : ''}
          ${host.clear ? '<button class="sd-btn" data-act="clear">Forget this browser\'s games</button>' : ''}
          ${host.reload ? '<button class="sd-btn" data-act="reload">Reload</button>' : ''}</div>${st.note ? '<p class="sd-note">' + st.note + '</p>' : ''}`, true);
    }
    function download(name, text, type) {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
    const strip = g => { const o = {}; for (const k in g) if (k[0] !== '_') o[k] = g[k]; return o; };

    /* ---------------- events ---------------- */
    root.addEventListener('change', e => {
      const f = e.target.dataset.f, s = e.target.dataset.s;
      if (f) { st.f[f] = e.target.value; draw(); } else if (s) { st[s] = e.target.value; draw(); }
    });
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-view],[data-act],[data-game],[data-sort]'); if (!t) return;
      if (t.dataset.view) { st.view = t.dataset.view; draw(); return; }
      if (t.dataset.sort) { st.gamesSort = t.dataset.sort; draw(); return; }
      if (t.dataset.game) { openGame(st.games[+t.dataset.game]); return; }
      const a = t.dataset.act;
      if (a === 'close') api.close();
      else if (a === 'closeGame') closeGame();
      else if (a === 'export') { const list = [...games(st.rows)].map(strip); download('zball-stats-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ type: 'zball-stats-export', v: 1, exported: new Date().toISOString(), games: list }), 'application/json'); }
      else if (a === 'csv') {
        const cols = ['game', 'source', 'mode', 'team', 'build', 'iq', 'oppIq', 'kind', 'x', 'y', 'd', 'zone', 'three', 'contest', 'defDist', 'meter', 'meterAt', 'chance', 'made', 'how', 'clock', 'game_clock'];
        const lines2 = [cols.join(',')];
        for (const r of st.rows) for (const s of r.shots) lines2.push([r.g.id, r.g.source, r.g.mode, r.side, r.t.build, iqKey(r.t), r.o ? iqKey(r.o) : '', s.kind, s.x, s.y, s.d, s.zone, s.three, s.contest, s.defDist, s.meter, s.meterAt, s.chance, s.made, '"' + String(s.how || '').replace(/"/g, "'") + '"', s.clock, s.game].map(v => v == null ? '' : v).join(','));
        download('zball-shots-' + new Date().toISOString().slice(0, 10) + '.csv', lines2.join('\n') + '\n', 'text/csv');
      }
      else if (a === 'import' && host.importFile) {
        const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
        inp.onchange = () => { const file = inp.files[0]; if (!file) return; file.text().then(txt => host.importFile(txt, file.name)).then(d => d && setData(d)).catch(err => alertNote('Could not import: ' + err.message)); };
        inp.click();
      }
      else if (a === 'clear' && host.clear) { if (t.dataset.sure) { setData(host.clear()); } else { t.dataset.sure = '1'; t.textContent = 'Click again to forget them for good'; } }
      else if (a === 'reload' && host.reload) host.reload().then(setData);
    });
    function alertNote(msg) { st.note = esc(msg); draw(); }
    let modal = null;
    function openGame(g) { closeGame(); modal = document.createElement('div'); modal.className = 'sd-modal'; const inner = document.createElement('div'); inner.className = 'sd-root sd-page'; inner.style.cssText = 'position:relative;min-height:0'; modal.appendChild(inner); lineCharts = []; inner.innerHTML = gameDetail(g); root.appendChild(modal); modal.addEventListener('click', e => { if (e.target === modal) closeGame(); }); }
    function closeGame() { if (modal) { modal.remove(); modal = null; } }
    // tooltips and line crosshairs
    root.addEventListener('mousemove', e => {
      const el = e.target.closest('[data-tip]'), hit = e.target.closest('.sd-hit');
      let text = el ? el.dataset.tip : null;
      root.querySelectorAll('.sd-xh').forEach(x => x.setAttribute('visibility', 'hidden'));
      if (hit) {
        const ch = lineCharts[+hit.dataset.line], svg = hit.ownerSVGElement, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        let best = null; for (const s of ch.series) for (const q of s.pts) if (q[1] != null && (best === null || Math.abs(ch.X(q[0]) - p.x) < Math.abs(ch.X(best) - p.x))) best = q[0];
        if (best !== null) {
          const xh = svg.querySelector('.sd-xh'); xh.setAttribute('x1', ch.X(best)); xh.setAttribute('x2', ch.X(best)); xh.setAttribute('visibility', 'visible');
          text = (ch.xFmt ? ch.xFmt(best) : ch.xName + ' ' + best) + '\n' + ch.series.map(s => { const q = s.pts.find(q2 => q2[0] === best); return q ? s.name + ': ' + fmt(q[1], ch.f || 'f2') : null; }).filter(Boolean).join('\n');
        }
      }
      if (text) { tip.textContent = text; tip.style.display = 'block'; const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 16) + 'px'; } else tip.style.display = 'none';
    });
    root.addEventListener('mouseleave', () => { tip.style.display = 'none'; });

    const api = {
      setData, draw,
      next(d) { const i = VIEWS.findIndex(v => v[0] === st.view); st.view = VIEWS[(i + d + VIEWS.length) % VIEWS.length][0]; draw(); },
      back() { if (modal) { closeGame(); return true; } return false; },
      close() { tip.remove(); if (host.close) host.close(); },
    };
    return api;
  }
  return { create, tally, measure, MEASURES, GROUPS, prep, rowsOf };
})();

// The game's Stats screen: the dashboard over the game, with this browser's games. opts.onClose runs when it closes
// (the main menu comes back). Esc, Circle or the Close button close it; L1 / R1 switch views. The game is paused
// while it is open (src/loop.js reads statsView.open).
const statsView = { open: false, dash: null, el: null, pad: null, onClose: null };
function statsOpen(opts = {}) {
  if (statsView.open) return;
  statsView.open = true; statsView.onClose = opts.onClose || null;
  const el = document.createElement('div'); document.body.appendChild(el); statsView.el = el; document.body.classList.add('sd-open');
  const local = () => ({ games: typeof statsLoad === 'function' ? statsLoad() : [], runs: [], gens: [] });
  statsView.dash = StatsDash.create(el, {
    close: statsClose,
    emptyText: 'Finish a game with the rules on (half or full court), or turn on Watch bots, and it appears here. On a PC, npm run stats shows the sim and the bot tuner\'s games too.',
    dataText: 'This browser keeps your last ' + (typeof STATS_KEEP !== 'undefined' ? STATS_KEEP : 300) + ' finished games. Export saves them as a file: put it in the stats/ folder of the ZBall code and <code>npm run stats</code> shows it with the sim\'s games, or import it in another browser.',
    importFile: txt => { const o = JSON.parse(txt), list = o && o.type === 'zball-stats-export' ? o.games : Array.isArray(o) ? o : null; if (!list) throw new Error('not a ZBall stats export'); const have = statsLoad(), ids = new Set(have.map(g => g.id)); statsSave([...have, ...list.filter(g => !ids.has(g.id))].sort((a, b) => String(a.at).localeCompare(String(b.at)))); return local(); },
    clear: () => { statsClear(); return local(); },
  });
  statsView.dash.setData(local());
  statsView.key = e => {
    if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); if (!statsView.dash.back()) statsClose(); }
    else if (e.key === 'q' || e.key === 'Q') statsView.dash.next(-1); else if (e.key === 'e' || e.key === 'E') statsView.dash.next(1);
    e.stopPropagation();
  };
  window.addEventListener('keydown', statsView.key, true);
  // the pad: Circle backs out, L1 / R1 switch views (edges only, from the state when it opened)
  const pads = () => (navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []);
  const down = () => { const s = new Set(); for (const p of pads()) p.buttons.forEach((b, i) => { if (b.pressed) s.add(i); }); return s; };
  let was = down();
  const tick = () => {
    if (!statsView.open) return;
    const now = down();
    for (const i of now) if (!was.has(i)) { if (i === 1 || i === 9) { if (!statsView.dash.back()) { statsClose(); return; } } else if (i === 4) statsView.dash.next(-1); else if (i === 5) statsView.dash.next(1); }
    was = now; statsView.pad = requestAnimationFrame(tick);
  };
  statsView.pad = requestAnimationFrame(tick);
}
function statsClose() {
  if (!statsView.open) return;
  statsView.open = false;
  window.removeEventListener('keydown', statsView.key, true);
  cancelAnimationFrame(statsView.pad);
  if (statsView.el) statsView.el.remove();
  document.body.classList.remove('sd-open');
  document.querySelectorAll('.sd-tip').forEach(t => t.remove());
  statsView.el = statsView.dash = null;
  const cb = statsView.onClose; statsView.onClose = null;
  if (cb) cb();
}
