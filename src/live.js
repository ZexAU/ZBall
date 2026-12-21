// live.js: the live stats panel (game menu: Live stats). On while you watch bots, and optional in your own games to
// scout the bot. It shows, as the game runs:
//   - a box score per player (the same numbers the game record keeps, src/stats.js);
//   - shot quality: every shot's make chance, contest and timing grade as it goes up, and each team's expected points
//     (the sum of its shots' make chances times their worth) against the points those shots really scored;
//   - what the bot on the ball is thinking: its current intent, and the value of every option it is weighing
//     (src/bot.js decide), in the panel and as a small bubble over its head; the defender's bot gets a one-word tag;
//     while watching, d-pad right, I or the pause menu's Decisions row choose whose decisions show (M140, liveWho): nobody, on the ball, on and off it, everybody;
//   - three graphs: the score, a simple win chance, and how long each bot took to act on a better option.
//
// Presentation only, like src/fx.js: it reads the game once per drawn frame (liveFrame, called from src/loop.js) and
// never writes it, never logs and never calls Math.random, so the regression check (which draws no frames) and the
// headless sim (which never starts the frame loop) are untouched. Nothing is built until the panel is first shown.
'use strict';

const LIVE_STORE = 'zball.live';
const LIVE_COL = { home: '#5b8cff', away: '#f0574a' };   // the teams' colours on the dark panel (checked for colour-blind separation)
const LIVE = { mode: 'watch', on: false, el: null, t: 9, tg: 9, gameT0: null, samples: [], dec: [], seen: {}, lastShot: null, flashT: 0, err: false };
try { const m = localStorage.getItem(LIVE_STORE); if (m === 'always' || m === 'off') LIVE.mode = m; } catch (e) {}
function liveSet(m) { LIVE.mode = m; LIVE.t = LIVE.tg = 9; try { if (m === 'watch') localStorage.removeItem(LIVE_STORE); else localStorage.setItem(LIVE_STORE, m); } catch (e) {} }
const liveWanted = () => rules.on && net.role !== 'guest' && !gameMenu.backdrop && (LIVE.mode === 'always' || (LIVE.mode === 'watch' && watch.on));

// M140: WHOSE DECISIONS SHOW over their heads while you watch bots: 0 nobody, 1 the man with the ball and his defender, 2 also the ball side's other men, 3 everybody.
// null: never chosen: as before M140, the two on the ball with the live stats panel and nobody without it. Once chosen it no longer asks about the panel. A game you play is always as before.
const LIVE_WHO_STORE = 'zball.live.who', LIVE_WHO = ['Off', 'On ball', 'On and off ball', 'Whole floor'];
Object.assign(LIVE, { who: null, whoT: -1e9, men: {}, said: {}, line: null });
try { const w = localStorage.getItem(LIVE_WHO_STORE); if (/^[0-3]$/.test(w || '')) LIVE.who = +w; } catch (e) {}
const liveWatching = () => watch.on && rules.on && net.role !== 'guest' && !gameMenu.backdrop && !animView.open;
const liveWho = () => !liveWatching() ? (liveWanted() ? 1 : 0) : LIVE.who !== null ? LIVE.who : LIVE.mode === 'off' ? 0 : 1;
function liveWhoSet(n) { LIVE.who = n; LIVE.whoT = performance.now(); try { localStorage.setItem(LIVE_WHO_STORE, String(n)); } catch (e) {} }

const liveEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const liveOn = team => players.filter(p => p.team === team && playerOn(p));
// A player's name on the panel: the team's name (Blue, Red while watching), numbered when there are two.
function liveName(p) {
  const mates = liveOn(p.team);
  if (!watch.on) return p.name;
  return TEAM_NAME[p.team] + (mates.length > 1 ? ' ' + (mates.indexOf(p) + 1) : '');
}
const liveById = id => players.find(p => p.id === id);
const liveBot = p => p && p.ctrl === 'bot' && p.bot ? p.bot : null;
const liveIQ = b => b && b._iq ? b._iq.overall : null;   // read, never built here (building one draws random numbers)

function liveBuild() {
  const el = document.createElement('div'); el.id = 'live';
  el.innerHTML = '<section class="lv-box"></section><section class="lv-shots"></section><section class="lv-think"></section>';
  const g = document.createElement('div'); g.id = 'livegraphs';
  const bub = document.createElement('div'); bub.id = 'livebub'; bub.className = 'lv-bub';
  const tag = document.createElement('div'); tag.id = 'livetag'; tag.className = 'lv-bub small';
  const lab = document.createElement('div'); lab.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:4;pointer-events:none'; lab.append(bub, tag);   // the labels, under the panels; their own order inside
  document.body.append(el, g, lab);
  Object.assign(LIVE, { el, box: el.children[0], shots: el.children[1], think: el.children[2], graphs: g, lab, bub, tag, v: new THREE.Vector3() });
}
function liveShow(on) {
  LIVE.on = on;
  document.body.classList.toggle('live-on', on); if (!on) document.body.classList.remove('live-watch', 'live-gui');
  for (const k of ['el', 'graphs', 'bub', 'tag']) LIVE[k].style.display = on && (k === 'el' || k === 'graphs') ? '' : 'none';
}

/* ---------------- what the bots are doing ---------------- */
// The bot on the ball: its intent in a few words, from the choice it made (src/bot.js).
function liveIntent(bot) {
  const st = ctl.state, inHand = st === 'held' || st === 'dribble', c = bot.choice;
  if (rules.phase === 'ft') return 'Free throw';
  if (bot.shot || ctl.pending) return 'Shooting';
  if (!inHand) {
    if (track && track.kind === 'shot') return bot.crashT === track ? (bot.crashing ? 'Crashing the glass' : 'Getting back') : 'Watching the shot';
    return st === 'mate' ? 'Off the ball' : 'Chasing the ball';
  }
  if (!c) return 'Reading the floor';
  if (c.k === 'attack') return bot.plan === 'three' ? 'Hunting a three' : bot.plan === 'mid' ? 'Hunting a mid-range look' : bot.plan === 'rim' ? 'Looking to drive' : 'Sizing up';
  if (c.k === 'drive') return 'Driving, lane ' + (c.f.lane > 0.6 ? 'open' : c.f.lane < 0.35 ? 'shut' : 'tight');
  if (c.k === 'reset') return c.f.clear ? 'Taking it back out' : 'Resetting, lane shut';
  if (c.k === 'pass') return 'Passing';
  if (c.k === 'hold') return 'Holding, dribble used';
  return 'Shooting';
}
const LIVE_OPT = { shoot: 'Shoot', drive: 'Drive', attack: 'Find a spot', pass: 'Pass', reset: 'Reset', hold: 'Hold' };
// The options it is weighing right now (none while a shot is under way or the ball is loose).
function liveOpts(bot) {
  const inHand = ctl.state === 'held' || ctl.state === 'dribble';
  return inHand && !bot.shot && !ctl.pending && bot.choice && bot.opts && rules.phase === 'live' ? bot.opts : null;
}
const liveRethink = bot => !!(bot.pend && simTime < bot.pend);
// The defender's bot: one or two words.
function liveDefTag() {
  if (track && track.kind === 'shot') return def.boxing ? 'Boxing out' : !def.grounded ? 'Contesting' : null;
  if (ctl.pending && ctl.pending.kind === 'shot') return def.grounded ? null : 'Contesting';
  if (ctl.state === 'free') return 'Chasing the ball';
  const t = defBody.translation(), p = playerBody.translation();
  return 'Guarding, ' + Math.hypot(t.x - p.x, t.z - p.z).toFixed(1) + ' m';
}

/* ---------------- the numbers ---------------- */
// Expected and real points from a team's shots this game (free throws count one). A shot with no chance (p null: a dunk by physics, M116) is in neither.
function liveShotSums() {
  const out = { home: { x: 0, pts: 0, n: 0, ch: 0, chN: 0 }, away: { x: 0, pts: 0, n: 0, ch: 0, chN: 0 } };
  for (const s of STATS.shots) {
    const o = out[s.team]; if (!o || s.p == null || (s.fouled && !s.ft)) continue;
    const worth = s.ft ? 1 : s.three ? 3 : 2;
    o.x += s.p * worth; o.n++; if (s.made && !s.noBasket) o.pts += worth;
    if (!s.ft) { o.ch += s.p; o.chN++; }
  }
  return out;
}
// A simple win chance for home: the lead against how much the score can still swing, with each possession left worth
// about 1.25 points of spread, and half a point for holding the ball. Even teams are assumed.
function liveWinProb(h, a, left) {
  if (rules.phase === 'over' || left <= 0) return h > a ? 1 : a > h ? 0 : 0.5;
  const el = P.gameMinutes * 60 - left, n = STATS.poss.length, per = n >= 4 && el > 20 ? Math.max(6, Math.min(24, el / n)) : 13;
  const m = h - a + (rules.poss === 'home' ? 0.5 : -0.5), sd = 1.25 * Math.sqrt(Math.max(0.25, left / per));
  return 0.5 * (1 + botErf(m / (sd * Math.SQRT2)));
}
function liveSample() {
  if (LIVE.gameT0 !== STATS.gameT0) {      // a new game: start the graphs again
    LIVE.gameT0 = STATS.gameT0; LIVE.samples = []; LIVE.dec = []; LIVE.lastShot = null;
    for (const p of players) LIVE.seen[p.id] = p.bot ? p.bot.trailN : 0;
  }
  const total = P.gameMinutes * 60, left = rules.game, t = Math.max(0, total - left), h = rules.box.home.pts, a = rules.box.away.pts;
  const S = LIVE.samples, last = S[S.length - 1], step = Math.max(1, total / 240);
  if (!last || h !== last.h || a !== last.a || t - last.t >= step || (rules.phase === 'over' && !last.over))
    S.push({ t, h, a, wp: liveWinProb(h, a, left), over: rules.phase === 'over' });
  if (S.length > 1200) S.splice(0, S.length - 1200);
  // each bot's changes of mind since the last frame
  for (const p of players) {
    const b = p.bot; if (!b || !b.trail) continue;
    const seen = LIVE.seen[p.id] || 0;
    if (b.trailN > seen) { for (const d of b.trail) if (d.n > seen && p.ctrl === 'bot') LIVE.dec.push({ t: d.t, k: d.k, from: d.from, lag: d.lag, team: p.team, id: p.id }); LIVE.seen[p.id] = b.trailN; }
  }
  if (LIVE.dec.length > 600) LIVE.dec.splice(0, LIVE.dec.length - 600);
}

/* ---------------- the panel ---------------- */
const livePct = (m, a) => a ? Math.round(100 * m / a) + '%' : '-';
function liveBoxHtml() {
  let h = '<h3>Box score</h3><table><tr><th></th><th>PTS</th><th>FG</th><th>3P</th><th>FT</th><th>REB</th><th>STL</th><th>TO</th></tr>';
  const row = (cls, name, b, chip) => '<tr class="' + cls + '"><td>' + (chip ? '<i style="background:' + chip + '"></i>' : '') + liveEsc(name) + '</td><td class="pts">' + b.pts + '</td><td>' + b.fgm + '-' + b.fga + '</td><td>' + b.tpm + '-' + b.tpa +
    '</td><td>' + b.ftm + '-' + b.fta + '</td><td>' + (b.oreb + b.dreb) + '</td><td>' + b.stl + '</td><td>' + b.tov + '</td></tr>';
  for (const team of ['home', 'away']) {
    const ps = liveOn(team), tb = rules.box[team];
    h += row('team', TEAM_NAME[team], tb, LIVE_COL[team]);
    if (ps.length > 1) for (const p of ps) h += row('', liveName(p), statsPlayerBox(p.id));
  }
  const hb = rules.box.home, ab = rules.box.away;
  return h + '</table><p class="lv-note">FG ' + livePct(hb.fgm, hb.fga) + ' ' + liveEsc(TEAM_NAME.home) + ', ' + livePct(ab.fgm, ab.fga) + ' ' + liveEsc(TEAM_NAME.away) + '</p>';
}
const LIVE_KIND = { ft: 'Free throw', dunk: 'Dunk', layup: 'Layup' };
const LIVE_METER = { green: 'Green', early: 'Early', late: 'Late' };
function liveShotLine(s, air) {
  const p = liveById(s.player), kind = LIVE_KIND[s.kind] || (s.three ? 'Three' : 'Jumper');
  const res = air ? '<b class="air">In the air</b>' : s.made && !s.noBasket ? '<b class="make">Make</b>' : '<b class="miss">' + (s.how === 'blocked' ? 'Blocked' : s.how === 'stuffed' ? 'Stuffed' : 'Miss') + '</b>';
  return '<li><i style="background:' + LIVE_COL[s.team] + '"></i><span>' + liveEsc(p ? liveName(p) : s.team) + ' · ' + kind + (s.ft ? '' : ' ' + s.d.toFixed(1) + ' m') + '<small>' +
    [s.p != null ? Math.round(s.p * 100) + '% chance' : null, !s.ft && s.contest > 0.02 ? 'contest ' + s.contest.toFixed(2) : !s.ft ? 'open' : null, LIVE_METER[s.meter] ? LIVE_METER[s.meter] + ' release' : null].filter(Boolean).join(' · ') + '</small></span>' + res + '</li>';
}
function liveShotsHtml() {
  const sums = liveShotSums();
  let h = '<h3>Shot quality' + (P.dunkPhysics > 0 ? '<span>dunks left out</span>' : '') + '</h3><table><tr><th></th><th>Expected</th><th>Scored</th><th>Diff</th><th>Avg look</th></tr>';
  for (const team of ['home', 'away']) {
    const o = sums[team], d = o.pts - o.x;
    h += '<tr class="team"><td><i style="background:' + LIVE_COL[team] + '"></i>' + liveEsc(TEAM_NAME[team]) + '</td><td>' + o.x.toFixed(1) + '</td><td class="pts">' + o.pts + '</td><td>' + (o.n ? (d >= 0 ? '+' : '') + d.toFixed(1) + (d >= 3 ? ' <em class="hot">Hot</em>' : d <= -3 ? ' <em class="cold">Cold</em>' : '') : '-') +
      '</td><td>' + (o.chN ? Math.round(100 * o.ch / o.chN) + '%' : '-') + '</td></tr>';
  }
  h += '</table><ul class="lv-feed' + (performance.now() < LIVE.flashT ? ' flash' : '') + '">';
  if (STATS.cur) h += liveShotLine(STATS.cur, true);
  for (const s of STATS.shots.slice(STATS.cur ? -2 : -3).reverse()) h += liveShotLine(s, false);
  if (!STATS.cur && !STATS.shots.length) h += '<li class="none">No shots yet</li>';
  return h + '</ul>';
}
function liveLagOf(id) { let n = 0, s = 0; for (const d of LIVE.dec) if (d.id === id && d.lag > 0) { n++; s += d.lag; } return n ? s / n : null; }
function liveThinkHtml() {
  const p = CTX.att, bot = liveBot(p);
  if (!bot || rules.phase === 'over') return '<h3>On the ball</h3><p class="lv-note">' + (rules.phase === 'over' ? 'Final' : liveEsc(p ? liveName(p) : '') + ': a person has the ball') + '</p>';
  const iq = liveIQ(bot), lag = liveLagOf(p.id), opts = liveOpts(bot), max = opts ? Math.max(1.5, ...opts.map(o => o.s)) : 1.5;
  let h = '<h3>On the ball<span>' + liveEsc(liveName(p)) + (iq !== null ? ' · IQ ' + iq : '') + '</span></h3>' +
    '<p class="lv-intent"><i style="background:' + LIVE_COL[p.team] + '"></i>' + liveIntent(bot) + (liveRethink(bot) ? '<em>Sees something better</em>' : '') + '</p><ul class="lv-opts">';
  if (opts) for (const o of opts.slice(0, 5)) {
    const on = o.k === bot.choice.k, f = o.f || {};
    const why = o.k === 'shoot' ? Math.round((f.make || 0) * 100) + '% make, contest ' + (f.contest || 0).toFixed(2) : o.k === 'drive' ? 'lane ' + Math.round((f.lane || 0) * 100) + '% open' : o.k === 'pass' ? 'teammate open' : o.k === 'reset' ? (f.clear ? 'must clear the arc' : 'stuck inside') : o.k === 'attack' ? 'a better look' : '';
    h += '<li class="' + (on ? 'on' : '') + '"><span>' + (LIVE_OPT[o.k] || o.k) + '<small>' + why + '</small></span><div><b style="width:' + Math.max(2, Math.min(100, 100 * o.s / max)).toFixed(0) + '%"></b></div><u>' + o.s.toFixed(2) + '</u></li>';
  }
  else h += '<li class="none">Nothing to weigh right now</li>';
  return h + '</ul><p class="lv-note">Value: roughly the points it expects from each option.' + (lag !== null ? ' It takes ' + lag.toFixed(2) + ' s on average to act on a better one.' : '') + '</p>';
}

/* ---------------- the graphs (inline SVG) ---------------- */
const LIVE_W = 236, LIVE_H = 96, LIVE_PAD = { l: 26, r: 30, t: 6, b: 16 };
function liveSvg(inner) { return '<svg viewBox="0 0 ' + LIVE_W + ' ' + LIVE_H + '" role="img">' + inner + '</svg>'; }
const liveClock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function liveAxes(yTicks, yOf, xLabels) {
  const x0 = LIVE_PAD.l, x1 = LIVE_W - LIVE_PAD.r;
  let h = '';
  for (const [v, text] of yTicks) h += '<line class="grid" x1="' + x0 + '" x2="' + x1 + '" y1="' + yOf(v).toFixed(1) + '" y2="' + yOf(v).toFixed(1) + '"/><text class="ax" x="' + (x0 - 4) + '" y="' + (yOf(v) + 3).toFixed(1) + '" text-anchor="end">' + text + '</text>';
  h += '<text class="ax" x="' + x0 + '" y="' + (LIVE_H - 3) + '">' + xLabels[0] + '</text><text class="ax" x="' + x1 + '" y="' + (LIVE_H - 3) + '" text-anchor="end">' + xLabels[1] + '</text>';
  return h;
}
function liveGraphsHtml() {
  const S = LIVE.samples, total = P.gameMinutes * 60, x0 = LIVE_PAD.l, x1 = LIVE_W - LIVE_PAD.r, y0 = LIVE_H - LIVE_PAD.b, y1 = LIVE_PAD.t;
  const xOf = t => x0 + (x1 - x0) * Math.min(1, t / total), last = S[S.length - 1] || { t: 0, h: 0, a: 0, wp: 0.5 };
  // 1. the score: a step line per team, named and valued at its end
  const top = Math.max(10, Math.ceil(Math.max(last.h, last.a) / 10) * 10), yS = v => y0 - (y0 - y1) * v / top;
  const step = k => { let d = 'M' + x0 + ' ' + yS(0).toFixed(1); for (const s of S) d += 'H' + xOf(s.t).toFixed(1) + 'V' + yS(s[k]).toFixed(1); return d; };
  let ha = yS(last.h), aa = yS(last.a); if (Math.abs(ha - aa) < 10) { const m = (ha + aa) / 2, up = last.h >= last.a ? -5 : 5; ha = m + up; aa = m - up; }
  const xe = xOf(last.t);
  const g1 = liveAxes([[0, '0'], [top / 2, top / 2], [top, top]], yS, ['0:00', liveClock(total)]) +
    '<path class="ln" stroke="' + LIVE_COL.away + '" d="' + step('a') + '"/><path class="ln" stroke="' + LIVE_COL.home + '" d="' + step('h') + '"/>' +
    '<circle cx="' + xe.toFixed(1) + '" cy="' + yS(last.h).toFixed(1) + '" r="3" fill="' + LIVE_COL.home + '"/><rect x="' + (xe - 2.6).toFixed(1) + '" y="' + (yS(last.a) - 2.6).toFixed(1) + '" width="5.2" height="5.2" fill="' + LIVE_COL.away + '"/>' +
    '<text class="end" x="' + (xe + 6).toFixed(1) + '" y="' + (ha + 3.5).toFixed(1) + '">' + last.h + '</text><text class="end" x="' + (xe + 6).toFixed(1) + '" y="' + (aa + 3.5).toFixed(1) + '">' + last.a + '</text>';
  // 2. win chance: one line for home's chance, the halfway line marked, each team's side named
  const yW = v => y0 - (y0 - y1) * v;
  let dW = ''; S.forEach((s, i) => { dW += (i ? 'L' : 'M') + xOf(s.t).toFixed(1) + ' ' + yW(s.wp).toFixed(1); });
  const wp = last.wp, lead = wp >= 0.5 ? 'home' : 'away';
  const g2 = liveAxes([[0, '0'], [0.5, '50'], [1, '100']], yW, ['0:00', liveClock(total)]) +
    '<text class="side" x="' + (x0 + 3) + '" y="' + (y1 + 9) + '">' + liveEsc(TEAM_NAME.home) + ' wins</text><text class="side" x="' + (x0 + 3) + '" y="' + (y0 - 3) + '">' + liveEsc(TEAM_NAME.away) + ' wins</text>' +
    (dW ? '<path class="ln ink" d="' + dW + '"/><circle cx="' + xe.toFixed(1) + '" cy="' + yW(wp).toFixed(1) + '" r="3" class="inkdot"/>' : '') +
    '<text class="end" x="' + (xe + 6).toFixed(1) + '" y="' + (yW(wp) + 3.5).toFixed(1) + '">' + Math.round(wp * 100) + '%</text>';
  // 3. reaction time: every change of mind in the last 60 s that had to wait, by team (circle home, square away)
  const WIN = 60, D = LIVE.dec.filter(d => d.lag > 0 && simTime - d.t <= WIN), mx = Math.max(0.6, Math.ceil(Math.max(0, ...D.map(d => d.lag)) * 5) / 5), yD = v => y0 - (y0 - y1) * v / mx, xD = t => x1 - (x1 - x0) * (simTime - t) / WIN;
  let g3 = liveAxes([[0, '0'], [mx / 2, (mx / 2).toFixed(1)], [mx, mx.toFixed(1)]], yD, ['60 s ago', 'now']);
  for (const d of D) {
    const x = xD(d.t), y = yD(d.lag), tip = '<title>' + liveEsc((liveById(d.id) ? liveName(liveById(d.id)) : d.team) + ': ' + (d.from ? (LIVE_OPT[d.from] || d.from) + ' to ' : '') + (LIVE_OPT[d.k] || d.k) + ', ' + d.lag.toFixed(2) + ' s') + '</title>';
    g3 += d.team === 'home' ? '<circle class="dot" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.2" fill="' + LIVE_COL.home + '">' + tip + '</circle>' : '<rect class="dot" x="' + (x - 2.9).toFixed(1) + '" y="' + (y - 2.9).toFixed(1) + '" width="5.8" height="5.8" fill="' + LIVE_COL.away + '">' + tip + '</rect>';
  }
  const avg = team => { let n = 0, s = 0; for (const d of LIVE.dec) if (d.team === team && d.lag > 0) { n++; s += d.lag; } return n ? 'avg ' + (s / n).toFixed(2) + ' s' : '-'; };
  const key = (team, sq) => '<span><i class="' + (sq ? 'sq' : '') + '" style="background:' + LIVE_COL[team] + '"></i>' + liveEsc(TEAM_NAME[team]) + '</span>';
  return '<figure><figcaption>Score<span class="key">' + key('home') + key('away', 1) + '</span></figcaption>' + liveSvg(g1) + '</figure>' +
    '<figure><figcaption>Win chance<span class="key"><b>' + liveEsc(TEAM_NAME[lead]) + ' ' + Math.round(100 * Math.max(wp, 1 - wp)) + '%</b></span></figcaption>' + liveSvg(g2) + '</figure>' +
    '<figure><figcaption>Reaction<span class="key"><span><i style="background:' + LIVE_COL.home + '"></i>' + avg('home') + '</span><span><i class="sq" style="background:' + LIVE_COL.away + '"></i>' + avg('away') + '</span></span></figcaption>' + liveSvg(g3) + '</figure>';
}

/* ---------------- bubbles over the players ---------------- */
function livePlace(el, cam, x, y, z) {
  const v = LIVE.v.set(x, y, z).project(cam);
  if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight;
  el.style.transform = 'translate(' + sx.toFixed(0) + 'px,' + sy.toFixed(0) + 'px) translate(-50%,-100%)';
  return { el, x: sx, y: sy };
}
// M140: what a man off the ball, or not guarding it, last chose, in plain words. In 5v5 the names are the CHOICE log's own (src/offball.js, src/offdef.js).
const LIVE_OFF = { move: 'Moving to a new spot', cut: 'Cutting to the rim', come: 'Coming for the ball', stay: 'Holding his spot', call: 'Calling for the ball', rest: 'Resting', crash: 'Crashing the glass', back: 'Getting back' };
const LIVE_DEF = { guard: 'Guarding his man', help: 'Helping', switch: 'Switching men', rim: 'Protecting the rim', back: 'Running back', box: 'Boxing out', glass: 'Going for the rebound', leak: 'Leaking out', sag: 'Sagging off', lane: 'In the passing lane', move: 'Moving over', stay: 'Staying put' };
const LIVE_SPOT = { arc: 'Spacing the floor', mid: 'Spacing the floor', cut: 'Cutting to the rim', near: 'Getting open', 'throw-in': 'Getting open' };   // 2v2, and any throw-in: src/teammate.js mate.spot
// The CHOICE lines written since the last look. A defender's choice is said here and not read off p.od: the name there is worked out again at every look, also when he has not changed his mind.
function liveReadChoices() {
  const L = window.__log.lines(); let i = L.length - 1; while (i >= 0 && L[i] !== LIVE.line) i--;
  for (i++; i < L.length; i++) if (L[i].startsWith('CHOICE ', 10)) { const w = L[i].slice(17).split(' '); LIVE.said[w[0]] = { side: w[1], k: w[2] }; }
  LIVE.line = L[L.length - 1];
}
// Null when he is not doing something he chose: running onto a pass thrown to him, stepping back in from out of bounds, just told to trade men, or no choice made yet since he had the ball or the sides changed.
function liveDoing(p) {
  if (p.ctrl !== 'bot') return null;
  const t = fivePos(p); if (rules.mode === 'full' && isOut(t.x, t.z, 0.3)) return null;
  if (p === CTX.off && mate.receiving) return null;
  if (ctl.state === 'free' && simTime - (p.goesT ?? -9) < 0.02) return 'Chasing the ball';   // his own call on a loose ball (fiveChase, the log's CHASE line)
  if (p.team === roles.pl) {
    if (p === CTX.off && (!offFreeOn() || inboundWaits())) return mate.spot ? LIVE_SPOT[mate.spot.kind] || null : null;
    const S = p.offS, s = LIVE.said[p.id]; return offFreeOn() && s && s.side === 'off' && S && S.to && S.team === p.team && S.poss === roles.pl ? LIVE_OFF[S.to.k] || null : null;
  }
  if (offDefOn()) {
    const s = LIVE.said[p.id]; if (!p.od || !s || s.side !== 'def') return null;
    return offDefOpenOn() && !p.od.said && s.k !== 'switch' ? null : LIVE_DEF[s.k] || null;
  }
  const h = p.h; return p !== CTX.help ? null : h.rimFirst ? LIVE_DEF.rim : h.runBack ? LIVE_DEF.back : h.helping ? LIVE_DEF.help : LIVE_DEF.guard;
}
// The labels of the men who are neither on the ball nor guarding it, the nearest to the ball first. first: the labels already placed ({ el, x, y }), the ball's own in front: it never moves.
// One that would cover a label nearer the ball steps above or below it; with no room near its man it goes behind.
function liveMenLabels(cam, who, first, dt) {
  for (const id in LIVE.men) LIVE.men[id].on = false;
  if (who > 1) {
    liveReadChoices();
    const b = ballBody.translation(), far = p => { const t = fivePos(p); return Math.hypot(t.x - b.x, t.z - b.z); };
    if (rules.phase === 'live') for (const p of players.filter(p => playerOn(p) && p !== CTX.att && p !== CTX.dfn && (who > 2 || p.team === CTX.att.team)).sort((a, c) => far(a) - far(c))) {
      const say = liveDoing(p); if (!say) continue;
      let m = LIVE.men[p.id]; if (!m) { m = LIVE.men[p.id] = { el: document.createElement('div') }; m.el.className = 'lv-bub small far'; LIVE.lab.append(m.el); }
      const html = '<b><i style="background:' + LIVE_COL[p.team] + '"></i>' + say + '</b>'; if (m.html !== html) { m.html = html; m.el.innerHTML = html; }
      const o = dirAt(p).position, at = livePlace(m.el, cam, o.x, fiveHigh(p) + bodySize(p).h + 0.3, o.z);
      if (at) { m.on = true; first.push(at); }
    }
    const done = [];
    first.forEach((q, n) => {
      const w = q.el.offsetWidth / 2, h = q.el.offsetHeight, hits = y => done.some(r => Math.abs(q.x - r.x) < w + r.w + 2 && y > r.y - r.h - 2 && y - h < r.y + 2);
      let y = q.y; const was = q.el._dy || 0;
      if (n && hits(y)) {
        let best = Infinity;
        for (const r of done) for (const c of [r.y - r.h - 2, r.y + h + 2]) { const d = c - q.y, cost = (d > 0 ? 1.5 * d : -d) + (was && d * was < 0 ? 15 : 0); if (Math.abs(d) <= 80 && cost < best && !hits(c)) { best = cost; y = c; } }
      }
      const dy = q.el._dy = was + (y - q.y - was) * (1 - Math.exp(-15 * dt));
      if (n) q.el.style.transform = 'translate(' + q.x.toFixed(0) + 'px,' + (q.y + dy).toFixed(0) + 'px) translate(-50%,-100%)';
      q.el.style.zIndex = 20 - n; done.push({ x: q.x, y, w, h });
    });
  } else for (const q of first) { q.el._dy = 0; q.el.style.zIndex = ''; }
  for (const id in LIVE.men) if (!LIVE.men[id].on) { LIVE.men[id].el.style.display = 'none'; LIVE.men[id].el._dy = 0; }
}
function liveBubbles(cam, pp, who, dt) {
  const first = [];
  const p = CTX.att, bot = liveBot(p), live = rules.phase === 'live' || rules.phase === 'ft';
  if (bot && live && who) {
    const opts = liveOpts(bot);
    let h = '<b><i style="background:' + LIVE_COL[p.team] + '"></i>' + liveIntent(bot) + (liveRethink(bot) ? '<em>…</em>' : '') + '</b>';
    if (opts) h += '<span>' + opts.slice(0, 3).map(o => '<u class="' + (o.k === bot.choice.k ? 'on' : '') + '">' + (LIVE_OPT[o.k] || o.k) + ' ' + o.s.toFixed(2) + '</u>').join('') + '</span>';
    if (LIVE.bubH !== h) { LIVE.bubH = h; LIVE.bub.innerHTML = h; }
    first.push(livePlace(LIVE.bub, cam, pp.x, pp.y - PLFEET + P.plHeight + 0.45, pp.z));
  } else LIVE.bub.style.display = 'none';
  const d = CTX.dfn, dtag = who && def.on && d && d.ctrl === 'bot' && d.botDefends && rules.phase === 'live' ? liveDefTag() : null;
  if (dtag) {
    const h = '<b><i style="background:' + LIVE_COL[d.team] + '"></i>' + dtag + '</b>';
    if (LIVE.tagH !== h) { LIVE.tagH = h; LIVE.tag.innerHTML = h; }
    const t = defBody.translation(); first.push(livePlace(LIVE.tag, cam, t.x, t.y - FEET + 2.35, t.z));
  } else LIVE.tag.style.display = 'none';
  liveMenLabels(cam, who, first.filter(Boolean), dt);
}

/* ---------------- every drawn frame ---------------- */
function liveFrame(dt, cam, pp) {
  try { liveFrameInner(dt, cam, pp); }
  catch (e) { if (!LIVE.err) { LIVE.err = true; log('ERROR', 'Live stats (live.js): ' + (e && e.message || e)); } }
}
function liveFrameInner(dt, cam, pp) {
  const want = liveWanted(), who = liveWho();
  if (!want && LIVE.on) liveShow(false);
  if (!want && !who) { if (LIVE.el) liveBubbles(cam, pp, 0, dt); return; }
  if (!LIVE.el) { liveBuild(); if (!want) liveShow(false); }
  if (!want) { liveBubbles(cam, pp, who, dt); return; }   // M140: the labels without the panel
  if (!LIVE.on) { liveShow(true); LIVE.t = LIVE.tg = 9; }
  document.body.classList.toggle('live-watch', watch.on); document.body.classList.toggle('live-gui', !gui._hidden);
  liveSample();
  const s = STATS.cur || STATS.shots[STATS.shots.length - 1] || null;
  if (s !== LIVE.lastShot) { LIVE.lastShot = s; LIVE.flashT = performance.now() + 900; LIVE.t = 9; }
  LIVE.t += dt; LIVE.tg += dt;
  if (LIVE.t >= 0.2) { LIVE.t = 0; LIVE.box.innerHTML = liveBoxHtml(); LIVE.shots.innerHTML = liveShotsHtml(); LIVE.think.innerHTML = liveThinkHtml(); }
  if (LIVE.tg >= 0.5) { LIVE.tg = 0; LIVE.graphs.innerHTML = liveGraphsHtml(); }
  liveBubbles(cam, pp, who, dt);
}
