// report.js: node tools/diagnose/report.js DIR   (DIR holds the .jsonl files from collect.js)
// Prints the tables in docs/research/shooting-diagnosis.md as markdown. Pure arithmetic over the recorded shots and pick-ups.
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2]; if (!dir) { console.error('usage: node tools/diagnose/report.js DIR'); process.exit(2); }
const blankBox = () => ({ poss: 0, skipped: 0, pts: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, tov: 0, tovViol: 0, forced: 0 });
const load = n => { const f = path.join(dir, n + '.jsonl'); if (!fs.existsSync(f)) return null; const G = fs.readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse);
  // the tuning run's schedule: only the tuned bot's side counts (tools/tune-bots.js), the hand-tuned bot is the opponent
  return /^mix-/.test(n) ? G.map(g => { const t = g.tunedSide, o = t === 'home' ? 'away' : 'home'; return { ...g, box: { home: g.box[t], away: blankBox() }, shots: g.shots.filter(s => s.team === t), pickups: g.pickups.filter(p => p.team === t), oppBox: g.box[o] }; }) : G; };
const pct = (a, b, d = 1) => b ? (100 * a / b).toFixed(d) + '%' : '-';
const f = (x, d = 2) => x === null || x === undefined || !isFinite(x) ? '-' : x.toFixed(d);
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
const sd = a => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const ci = (m, n) => n ? (196 * Math.sqrt((m / n) * (1 - m / n) / n)).toFixed(1) : '-';
const logit = p => Math.log(p / (1 - p)), sig = x => 1 / (1 + Math.exp(-x));
const row = c => '| ' + c.join(' | ') + ' |';
const table = (head, rows) => [row(head), row(head.map((h, i) => i ? '---:' : '---')), ...rows.map(row)].join('\n');
const threes = games => games.flatMap(g => g.shots.map(s => ({ ...s, seed: g.seed }))).filter(s => s.three && !s.ft);

// the outcome of one shot, in the classes the brief's mechanics sections use
function outcome(s) {
  if (s.why === 'blocked') return 'Blocked';
  if (s.made) return !s.rim && !s.board ? 'Swish' : s.board && s.boardFirst && !s.rim ? 'Bank shot' : 'Rim in (rim or glass first)';
  if (!s.rim && !s.board) return 'Airball (touched nothing)';
  if (!s.rim) return 'Off the board only';
  const o = s.closeOff; if (!o) return 'Rim out (direction unknown)';
  return Math.abs(o.along) >= Math.abs(o.side) ? (o.along < 0 ? 'Rim out, short' : 'Rim out, long') : (o.side < 0 ? 'Rim out, left' : 'Rim out, right');
}
const OUT_ORDER = ['Swish', 'Bank shot', 'Rim in (rim or glass first)', 'Rim out, short', 'Rim out, long', 'Rim out, left', 'Rim out, right', 'Rim out (direction unknown)', 'Off the board only', 'Airball (touched nothing)', 'Blocked'];

function summaryRow(name, S) {
  const n = S.length, m = S.filter(s => s.made).length, fo = S.filter(s => s.fouled).length, cn = n - fo;
  return [name, n, m, pct(m, n) + ' ±' + ci(m, n), fo ? pct(fo, n) : '0%', fo ? pct(m, cn) + ' ±' + ci(m, cn) : '-', pct(mean(S.map(s => s.chance ?? s.pChance ?? 0)) * n, n), pct(S.filter(s => s.meter === 'green').length, n), f(mean(S.map(s => s.contest || 0))), pct(S.filter(s => s.why === 'blocked').length, n)];
}
const SUM_HEAD = ['Scenario', 'Threes released', 'Made', '3P% of releases (95% CI)', 'Fouled on a miss', '3P% as the game counts it (a fouled miss is free throws, no attempt)', 'Model chance', 'Green', 'Avg contest', 'Blocked'];

function outcomeTable(sets) {
  const head = ['Outcome', ...sets.map(([n]) => n)];
  const cnt = sets.map(([, S]) => { const c = {}; for (const s of S) c[outcome(s)] = (c[outcome(s)] || 0) + 1; return c; });
  return table(head, [...OUT_ORDER.filter(k => cnt.some(c => c[k])).map(k => [k, ...cnt.map((c, i) => pct(c[k] || 0, sets[i][1].length))]), ['Shots', ...sets.map(([, S]) => S.length)]]);
}
function meterTable(sets) {
  const rows = [];
  for (const [n, S] of sets) for (const m of ['green', 'early', 'late']) { const T = S.filter(s => s.meter === m); if (T.length) rows.push([n, m, T.length, pct(T.length, S.length), pct(T.filter(s => s.made).length, T.length), pct(mean(T.map(s => s.chance)) * T.length, T.length)]); }
  return table(['Scenario', 'Meter', 'Shots', 'Share', '3P%', 'Model chance'], rows);
}
// the make chance model's log-odds parts, summed per shot: what took the open green's 95% down to the shot's chance
function partsTable(sets) {
  const rows = [];
  for (const [n, S] of sets) {
    const keys = ['contest', 'meter', 'drift', 'rating', 'deep'], agg = {}; for (const k of keys) agg[k] = [];
    for (const s of S) { const g = {}; for (const [w, l] of s.parts || []) { const k = /^contest/.test(w) ? 'contest' : /^meter/.test(w) ? 'meter' : /^drift/.test(w) ? 'drift' : /rating/.test(w) ? 'rating' : /^deep/.test(w) ? 'deep' : null; if (k) g[k] = (g[k] || 0) + l; } for (const k of keys) agg[k].push(g[k] || 0); }
    const base = S.map(s => Math.min(0.99, Math.max(0.01, s.pChance ?? s.chance))), mk = fn => pct(mean(S.map((s, i) => sig(logit(base[i]) - fn(i)))) * S.length, S.length);
    const sum = (i, ks) => ks.reduce((a, k) => a + agg[k][i], 0);
    rows.push([n, pct(mean(base) * S.length, S.length), mk(i => sum(i, ['contest'])), mk(i => sum(i, ['meter'])), mk(i => sum(i, ['drift'])), mk(i => sum(i, ['contest', 'meter', 'drift'])), ...['contest', 'meter', 'drift'].map(k => f(mean(agg[k])))]);
  }
  return table(['Scenario', 'Model chance (mean)', 'If no contest', 'If every release green', 'If no drift', 'If none of the three', 'Mean contest logit', 'Mean meter logit', 'Mean drift logit'], rows);
}
function planTable(sets) {
  const rows = sets.map(([n, S]) => { const U = S.filter(s => s.why !== 'blocked' && s.planned !== undefined && s.planned !== null), mm = U.filter(s => s.planned && !s.made).length, mx = U.filter(s => !s.planned && s.made).length;
    return [n, U.length, pct(U.filter(s => s.planned).length, U.length), pct(U.filter(s => s.made).length, U.length), mm + ' (' + pct(mm, U.length) + ')', mx + ' (' + pct(mx, U.length) + ')']; });
  return table(['Scenario', 'Unblocked shots', 'Rolled as a make', 'Went in', 'Rolled make, missed', 'Rolled miss, went in'], rows);
}
function releaseTable(sets) {
  const rows = [];
  for (const [n, S] of sets) {
    const W = S.filter(s => s.speed !== null && s.vIdeal !== null);
    const dv = W.map(s => s.speed - s.vIdeal), dvM = W.filter(s => s.planned).map(s => s.speed - s.vIdeal), da = W.map(s => s.angle - s.aIdeal), lat = W.map(s => Math.atan2(s.aimSide, s.dh) * 180 / Math.PI);
    rows.push([n, W.length, f(mean(W.map(s => s.speed))) + ' ± ' + f(sd(W.map(s => s.speed))), f(mean(W.map(s => s.angle)), 1) + ' ± ' + f(sd(W.map(s => s.angle)), 1), f(mean(W.map(s => s.release))) + ' ± ' + f(sd(W.map(s => s.release))),
      f(mean(dv), 3) + ' / ' + f(sd(dv), 3), f(mean(dvM), 3) + ' / ' + f(sd(dvM), 3), f(sd(da), 2), f(sd(lat), 2), f(mean(W.map(s => s.aimLong)), 2) + ' / ' + f(sd(W.map(s => s.aimLong)), 2), f(mean(W.map(s => s.aimSide)), 2) + ' / ' + f(sd(W.map(s => s.aimSide)), 2)]);
  }
  return table(['Scenario', 'Shots', 'Release speed m/s (mean ± sd)', 'Release angle ° (mean ± sd)', 'Release height m', 'Aim speed error m/s (mean / sd), all', 'same, rolled makes only', 'Angle error sd °', 'Side error sd °', 'Aim long m (mean / sd)', 'Aim side m (mean / sd)'], rows);
}
function missTable(sets) {   // where the ball is when it is closest to the rim centre, for shots that touched the rim, by rolled result
  const rows = [];
  for (const [n, S] of sets) for (const pl of [true, false]) {
    const M = S.filter(s => s.why !== 'blocked' && !!s.planned === pl && s.closeOff);
    if (!M.length) continue;
    rows.push([n, pl ? 'rolled make' : 'rolled miss', M.length, pct(M.filter(s => s.made).length, M.length), f(mean(M.map(s => s.closeOff.along)), 3), f(sd(M.map(s => s.closeOff.along)), 3), f(mean(M.map(s => s.closeOff.side)), 3), f(sd(M.map(s => s.closeOff.side)), 3), f(mean(M.map(s => s.closest)), 3)]);
  }
  return table(['Scenario', 'Roll', 'Shots', 'Went in', 'Closest-point long m (mean)', 'sd', 'side m (mean)', 'sd', 'Closest approach m'], rows);
}
function defTable(S, name) {
  const B = [['0 to 0.6 m (0-2 ft)', 0, 0.6], ['0.6 to 1.2 m (2-4 ft)', 0.6, 1.2], ['1.2 to 1.8 m (4-6 ft)', 1.2, 1.8], ['1.8 m and more (6+ ft)', 1.8, 99]];
  const rows = B.map(([l, a, b]) => { const T = S.filter(s => s.defDist !== null && s.defDist >= a && s.defDist < b); return [l, T.length, pct(T.length, S.length), pct(T.filter(s => s.made).length, T.length), pct(mean(T.map(s => s.chance)) * T.length, T.length), f(mean(T.map(s => s.contest))), pct(T.filter(s => s.meter === 'green').length, T.length)]; });
  return '**' + name + '**\n\n' + table(['Defender distance at release', 'Threes', 'Share', '3P%', 'Model chance', 'Avg contest', 'Green'], rows);
}
function gatherTable(S, name) {
  const keys = [...new Set(S.map(s => (s.grounded ? 'set' : 'jump') + ' / ' + (s.gather || '?')))];
  const rows = keys.sort().map(k => { const T = S.filter(s => (s.grounded ? 'set' : 'jump') + ' / ' + (s.gather || '?') === k); return [k, T.length, pct(T.length, S.length), pct(T.filter(s => s.made).length, T.length), f(mean(T.map(s => s.drift))), pct(mean(T.map(s => s.chance)) * T.length, T.length)]; });
  return '**' + name + '**\n\n' + table(['Release', 'Threes', 'Share', '3P%', 'Mean drift m/s', 'Model chance'], rows);
}
function distTable(sets) {
  const B = [['corner (6.6 to 7.2 m)', s => s.zone === 'corner3'], ['6.75 to 7.5 m, above the break', s => s.zone === 'three' && s.d < 7.5], ['7.5 m and more', s => s.zone === 'three' && s.d >= 7.5]];
  const rows = []; for (const [n, S] of sets) for (const [l, fn] of B) { const T = S.filter(fn); if (T.length) rows.push([n, l, T.length, pct(T.filter(s => s.made).length, T.length), pct(mean(T.map(s => s.chance)) * T.length, T.length)]); }
  return table(['Scenario', 'Where', 'Threes', '3P%', 'Model chance'], rows);
}

/* ---------------- dead dribbles ---------------- */
function possOf(box) { const t = x => x.poss - x.skipped; return t(box.home) + t(box.away); }
function dribbleSummary(sets) {
  const rows = sets.map(([n, G]) => {
    const poss = G.reduce((a, g) => a + possOf(g.box), 0), forcedBox = G.reduce((a, g) => a + g.box.home.forced + g.box.away.forced, 0), P = G.flatMap(g => g.pickups), fo = P.filter(p => p.forced), ends = P.length;
    const possWith = G.reduce((a, g) => { const s = new Set(g.pickups.filter(p => p.forced).map(p => p.poss)); return a + s.size; }, 0);
    const tov = G.reduce((a, g) => a + g.box.home.tov + g.box.away.tov, 0), travel = G.reduce((a, g) => a + g.box.home.tovViol + g.box.away.tovViol, 0);
    return [n, G.length, poss, forcedBox, fo.length, pct(forcedBox, poss), pct(possWith, poss), ends, pct(fo.length, ends), pct(tov, poss), pct(travel, poss)];
  });
  return table(['Scenario', 'Games', 'Possessions', 'Forced (box)', 'Forced (probe)', 'Forced per possession', 'Possessions with 1+ forced', 'Dribbles ended by a pick-up', 'of those forced', 'Turnovers per possession', 'Violations per possession'], rows);
}
function pickupReasons(G) {
  const P = G.flatMap(g => g.pickups), c = {};
  for (const p of P) { const k = p.forced ? 'forced pick-up (defender crowd)' : p.why.replace(/[0-9.]+/g, '#').replace(/ at #.*/, ''); c[k] = (c[k] || 0) + 1; }
  return table(['Why the dribble ended', 'Count', 'Share'], Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v, pct(v, P.length)]));
}
function afterTable(sets) {
  const keys = new Set(), cnt = sets.map(([, G]) => { const c = {}; for (const p of G.flatMap(g => g.pickups).filter(p => p.forced)) { const k = p.after.replace(/ \(.*\)$/, m => /three|two/.test(m) ? m : ''); c[k] = (c[k] || 0) + 1; keys.add(k); } return c; });
  const tot = cnt.map(c => Object.values(c).reduce((a, b) => a + b, 0));
  return table(['What the bot did in the 2 s after a forced pick-up', ...sets.map(([n]) => n)], [...[...keys].sort().map(k => [k, ...cnt.map((c, i) => pct(c[k] || 0, tot[i]))]), ['Forced pick-ups', ...tot]]);
}
function contextTable(sets) {
  const rows = sets.map(([n, G]) => { const F = G.flatMap(g => g.pickups).filter(p => p.forced); if (!F.length) return [n, 0]; const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
    return [n, F.length, f(mean(F.map(p => p.bounceToDef))) + ' (limit ' + f(F[0].lim) + ')', f(mean(F.map(p => p.dDef))), f(mean(F.map(p => p.cosD))), pct(F.filter(p => p.cosD > 0.8).length, F.length), f(mean(F.map(p => p.speed))), f(q(F.map(p => p.dur), 0.5)), f(mean(F.map(p => p.dRim))), pct(F.filter(p => p.stance === 'protect').length, F.length), pct(F.filter(p => p.cleared === false).length, F.length)]; });
  return table(['Scenario', 'Forced', 'Bounce to defender m', 'Handler to defender m', 'Cosine handler-defender vs handler-rim', 'Defender in the lane to the rim (cos > 0.8)', 'Handler speed m/s', 'Median dribble length s', 'Distance to rim m', 'In the protect stance', 'Before the clear'], rows);
}


// the meter: how far from the green's centre the release was, in ms, and what the make chance would be with that offset moved
const SM = require('../../src/shotmodel.js'), TUNE = fs.readFileSync(path.join(__dirname, '../../src/tuning.js'), 'utf8');
const tun = k => +new RegExp('\\b' + k + ':\\s*([0-9.]+)').exec(TUNE)[1];
const FILL = tun('meterFill'), AT = tun('meterGreenAt'), SIZE = tun('meterGreenSize'), FALL = tun('meterFalloff');
function chanceWith(s, shiftMs) {   // the shot's make chance if its release had been shiftMs earlier (negative: later), same rating, contest and spot
  const m = s.meterAt - shiftMs / 1000 / FILL, half = SM.greenWindow(SIZE, s.rating, s.contest || 0) / 2, off = m - AT, err = Math.max(0, Math.abs(off) - half);
  const meter = err === 0 ? { result: 'green', bad: 0 } : { result: off < 0 ? 'early' : 'late', bad: Math.min(1, err / FALL) };
  return SM.makeChance({ dist: s.d, three: s.three, ratings: { three: s.rating, mid: s.rating, close: s.rating }, meter, contest: s.contest || 0, drift: s.drift || 0 }).p;
}
function timingTable(sets) {
  const rows = sets.map(([n, S]) => { const W = S.filter(s => s.meterAt !== null && s.meterAt !== undefined), e = W.map(s => (s.meterAt - AT) * FILL * 1000), bias = mean(e);
    const nb = W.map(s => chanceWith(s, bias)), hold = W.filter(s => s.bot && s.bot.hold !== null).map(s => s.meterAt * FILL * 1000 - s.bot.hold);
    return [n, W.length, f(bias, 1) + ' / ' + f(sd(e), 1), pct(W.filter(s => s.meter === 'early').length, W.length) + ' / ' + pct(W.filter(s => s.meter === 'green').length, W.length) + ' / ' + pct(W.filter(s => s.meter === 'late').length, W.length), hold.length ? f(mean(hold), 1) + ' (n ' + hold.length + ')' : '-', pct(mean(W.map(s => s.chance)) * W.length, W.length), pct(mean(nb) * W.length, W.length)]; });
  return table(['Scenario', 'Releases', 'Offset from the green centre, ms (mean / sd)', 'Early / green / late', 'Meter reading minus the bot\'s planned hold, ms', 'Model chance', 'Model chance with the mean offset removed'], rows);
}
function contestPartsTable(sets) {
  const rows = sets.map(([n, S]) => { const C = S.filter(s => s.cm); if (!C.length) return [n, 0]; const m = k => mean(C.map(s => s.cm[k]));
    return [n, C.length, f(m('c')), f(m('near')), f(m('front')), f(m('high')), f(m('effort')), f(m('rating')), f(m('closeout')), f(m('d')), f(m('ang'), 0), pct(C.filter(s => s.cm.c > 0.5).length, C.length), pct(C.filter(s => s.cm.c < 0.1).length, C.length)]; });
  return table(['Scenario', 'Threes', 'Contest', 'near (hand distance)', 'front (angle)', 'high (ball above hand)', 'effort', 'rating', 'closeout', 'Defender m', 'Angle off the line °', 'Contest over 0.5', 'Contest under 0.1'], rows);
}
function selectTable(sets) {
  const rows = sets.map(([n, S]) => { const B = S.filter(s => s.bot && s.bot.make !== null); if (!B.length) return [n, 0];
    const gap = B.map(s => { const o = s.bot.opts; return o && o.length > 1 ? o[0][1] - o[1][1] : NaN; }).filter(x => isFinite(x));
    const second = {}; for (const s of B) { const o = s.bot.opts; const k = o && o.length > 1 ? o[1][0] : 'none'; second[k] = (second[k] || 0) + 1; }
    return [n, B.length, pct(mean(B.map(s => s.bot.make)) * B.length, B.length), pct(mean(B.map(s => s.chance)) * B.length, B.length), pct(B.filter(s => s.made).length, B.length), f(mean(B.map(s => s.bot.contest))), f(mean(B.map(s => s.contest || 0))), f(mean(gap)), Object.entries(second).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + pct(v, B.length, 0)).join(', ')]; });
  return table(['Scenario', 'Threes with a plan', 'Bot\'s expected make (at the decision)', 'Model chance at release', 'Actual', 'Contest the bot expected', 'Contest at release', 'Score lead over the next option', 'Next best option'], rows);
}
function startTable(sets) {
  const rows = sets.map(([n, G]) => { const F = G.flatMap(g => g.pickups).filter(p => p.forced && p.start); if (!F.length) return [n, 0]; const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
    const k = {}; for (const p of F) { const b = p.bot && p.bot.k || 'none'; k[b] = (k[b] || 0) + 1; }
    return [n, F.length, pct(F.filter(p => p.start.caught).length, F.length), f(mean(F.map(p => p.start.dDef))), f(q(F.map(p => p.start.dDef), 0.5)), pct(F.filter(p => p.start.dDef < 1.3).length, F.length), f(mean(F.map(p => p.start.cos))), pct(F.filter(p => p.dur < 0.6).length, F.length), f(q(F.map(p => p.dur), 0.5)), pct(F.filter(p => p.dDef < 1.0 && p.start.dDef < 1.3).length, F.length), Object.entries(k).sort((a, b) => b[1] - a[1]).map(([a, v]) => a + ' ' + pct(v, F.length, 0)).join(', ')]; });
  return table(['Scenario', 'Forced', 'Dribble began from a caught ball', 'Defender distance when the dribble began, m (mean)', 'median', 'Under the 1.3 m guard distance', 'Cosine (defender in the lane to the rim)', 'Pick-up within 0.6 s of the dribble starting', 'Median dribble length s', 'Defender was already within 1.3 m at the start', 'Bot\'s choice at the pick-up'], rows);
}

// threes at the restart (the check ball, 7.6 m from the rim, in the first second of a possession) against the rest
const isCheck = s => s.sincePoss !== undefined && s.sincePoss < 1.0 && Math.abs(s.d - 7.6) < 0.15;
function checkTable(sets) {
  const rows = [];
  for (const [n, S] of sets) for (const [lab, T] of [['at the restart (check ball, first second)', S.filter(isCheck)], ['all other threes', S.filter(s => !isCheck(s))]]) {
    if (!T.length) continue; const A = T.filter(s => s.ss);
    rows.push([n, lab, T.length, pct(T.length, S.length), pct(T.filter(s => s.made).length, T.length), pct(mean(T.map(s => s.chance)) * T.length, T.length), f(mean(T.map(s => s.contest || 0))),
      A.length ? f(mean(A.map(s => s.ss.dDef))) : '-', A.length ? f(mean(A.map(s => s.ss.est))) : '-', A.length ? f(mean(A.map(s => s.ss.now))) : '-', f(mean(T.map(s => s.defDist ?? NaN)))]);
  }
  return table(['Scenario', 'Threes', 'Count', 'Share', '3P%', 'Model chance', 'Contest at release', 'Defender the bot saw when it began the shot, m', 'Contest the bot expected', 'True contest when it began', 'Defender at release, m'], rows);
}
function pickupTime(sets) {
  const rows = sets.map(([n, G]) => { const F = G.flatMap(g => g.pickups).filter(p => p.forced && p.sincePoss !== undefined); if (!F.length) return [n, 0];
    const b = (a, c) => pct(F.filter(p => p.sincePoss >= a && p.sincePoss < c).length, F.length); return [n, F.length, b(0, 1), b(1, 2), b(2, 4), b(4, 8), b(8, 999)]; });
  return table(['Scenario', 'Forced pick-ups', 'In the first second of a possession', '1 to 2 s', '2 to 4 s', '4 to 8 s', 'Later than 8 s'], rows);
}

// Every forced pick-up gets one cause, by the first rule that fits (the rules are stated in the report):
//   restart       the possession is under a second old (a check ball or an inbound: both players are placed by src/rules.js)
//   drive         the bot's choice was drive and the defender stood in the lane to the rim when the dribble began (cosine over 0.8)
//   walk          the bot's choice was attack or reset (a walk to a spot past the defender)
//   other         anything else
function classifyForced(p) {
  if (p.sincePoss !== undefined && p.sincePoss < 1.0) return 'restart: the possession is under a second old';
  const k = p.bot && p.bot.k;
  if (k === 'drive' && p.start && p.start.cos > 0.8) return 'drive at a defender standing in the lane';
  if (k === 'attack' || k === 'reset') return 'walk to a spot past the defender (attack or reset)';
  return 'other';
}
function causeTable(sets) {
  const keys = ['restart: the possession is under a second old', 'drive at a defender standing in the lane', 'walk to a spot past the defender (attack or reset)', 'other'];
  const cnt = sets.map(([, G]) => { const c = {}; for (const p of G.flatMap(g => g.pickups).filter(p => p.forced)) { const k = classifyForced(p); c[k] = (c[k] || 0) + 1; } return c; });
  const tot = cnt.map(c => Object.values(c).reduce((a, b) => a + b, 0));
  return table(['Cause of the forced pick-up', ...sets.map(([n]) => n)], [...keys.map(k => [k, ...cnt.map((c, i) => pct(c[k] || 0, tot[i]))]), ['Forced pick-ups', ...tot]]);
}
// geometry at the pick-up for restarts: where the handler walked against where the defender stood (needs the geo field)
function geoTable(sets) {
  const rows = sets.map(([n, G]) => { const F = G.flatMap(g => g.pickups).filter(p => p.forced && p.geo && p.sincePoss < 1); if (!F.length) return [n, 0];
    const ang = (ax, az, bx, bz) => Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz)) * 180 / Math.PI;
    const a = F.map(p => ang(p.geo.bx - p.geo.px, p.geo.bz - p.geo.pz, p.geo.tx - p.geo.px, p.geo.tz - p.geo.pz)), bd = F.map(p => Math.hypot(p.geo.bx - p.geo.px, p.geo.bz - p.geo.pz)), dsp = F.map(p => Math.hypot(p.geo.dvx, p.geo.dvz));
    return [n, F.length, f(mean(F.map(p => p.start.dDef))), f(mean(F.map(p => p.dDef))), f(mean(F.map(p => p.dur)), 2), f(mean(bd)), f(mean(a), 0), f(mean(F.map(p => p.bounceToDef))), f(mean(dsp)), f(mean(F.map(p => p.speed)))]; });
  return table(['Scenario', 'Restart pick-ups', 'Defender distance at the dribble start m', 'at the pick-up m', 'Dribble length s', 'Ball landed from the handler m', 'Angle between ball and defender °', 'Ball to defender m', 'Defender speed m/s', 'Handler speed m/s'], rows);
}

// the box score's own three-point line (what the tuner's threePct reads: made over attempts, fouled misses not counted)
function boxTable(sets) {
  const rows = [];
  for (const [n, G] of sets) {
    const groups = /^mix-/.test(n) ? [['half', G.filter(g => g.court === 'half')], ['full', G.filter(g => g.court === 'full')], ['both', G]] : [['', G]];
    for (const [lab, H] of groups) { if (!H.length) continue; let tpa = 0, tpm = 0, fga = 0, poss = 0, pts = 0;
      for (const g of H) for (const t of ['home', 'away']) { const b = g.box[t]; tpa += b.tpa; tpm += b.tpm; fga += b.fga; poss += b.poss - b.skipped; pts += b.pts; }
      rows.push([n + (lab ? ' (' + lab + ')' : ''), H.length, poss, fga, pct(tpa, fga, 0), tpa, tpm, pct(tpm, tpa) + ' ±' + ci(tpm, tpa), f(pts / Math.max(1, poss), 3)]); }
  }
  return table(['Scenario', 'Games', 'Possessions', 'Field goal attempts', 'Threes share of attempts', 'Three attempts', 'Threes made', '3P% (the box score, as the tuner reads it)', 'Points per possession'], rows);
}
function foulTable(sets) {
  const rows = [];
  for (const [n, S] of sets) for (const [lab, T] of [['restart (first second)', S.filter(isCheck)], ['other threes', S.filter(s => !isCheck(s))]]) { if (!T.length) continue; const fo = T.filter(s => s.fouled), un = T.filter(s => !s.made);
    rows.push([n, lab, T.length, un.length, fo.length, pct(fo.length, T.length), pct(fo.length, un.length), pct(T.filter(s => s.made).length, T.length)]); }
  return table(['Scenario', 'Threes', 'Released', 'Missed', 'Fouled on the miss', 'of all released', 'of all misses', '3P% of releases'], rows);
}

const GAMES = ['mix-hand', 'mix-gunner', 'mix-slasher', 'games-half', 'games-full', 'games-gunner', 'games-slasher', 'games-hand-gunner', 'games-half-histfix', 'games-gunner-histfix', 'games-slasher-histfix', 'games-full-histfix', 'games-half-crowd0', 'games-half-nocrowd', 'games-half-histfix-nocrowd'], DRILLS = ['stat75', 'stat75-t45', 'stat75-t0', 'stat75-avgdef', 'stat75-r50', 'stat75-r99'];
const out = [], P = s => out.push(s + '\n');
const D = DRILLS.map(n => [n, load(n)]).filter(x => x[1]).map(([n, g]) => [n, threes(g)]);
const G = GAMES.map(n => [n, load(n)]).filter(x => x[1]);
const GT = G.map(([n, g]) => [n, threes(g)]);
P('## A. Stationary shooter (the shooting drill, no rules)\n');
P(table(SUM_HEAD, D.map(([n, S]) => summaryRow(n, S)))); P(timingTable(D)); P(outcomeTable(D)); P(meterTable(D)); P(partsTable(D)); P(planTable(D)); P(releaseTable(D)); P(missTable(D)); P(distTable(D));
if (G.length) {
  P('## B. Bot games\n'); P(boxTable(G)); P(foulTable(GT)); P(table(SUM_HEAD, GT.map(([n, S]) => summaryRow(n, S)))); P(timingTable(GT)); P(checkTable(GT)); P(contestPartsTable(GT)); P(selectTable(GT)); P(outcomeTable(GT)); P(meterTable(GT)); P(partsTable(GT)); P(planTable(GT)); P(releaseTable(GT)); P(missTable(GT)); P(distTable(GT));
  for (const [n, S] of GT) { P(defTable(S, n)); P(gatherTable(S, n)); }
  P('## C. Dead dribbles\n'); P(dribbleSummary(G)); P(afterTable(G)); P(causeTable(G)); P(contextTable(G)); P(startTable(G)); P(pickupTime(G)); P(geoTable(G));
  for (const [n, g] of G) { P('**Why dribbles ended: ' + n + '**\n'); P(pickupReasons(g)); }
}
console.log(out.join('\n'));
