// stall-hunt-sum.js: the morning summary of an overnight stall hunt (M60).
//
//   node tools/stall-hunt-sum.js stall-runs/<date>
//   node tools/stall-hunt-sum.js --selftest   (M93: the choices table against a made-up log worked out by hand)
//
// Reads every games-*.jsonl in the folder (tools/stall-hunt.js). Prints: games played (by size, how many reached the final horn), the stalls
// by kind (stall-find.js: loose, held, mate) and by cause (the line that kept it going: a bot letting a loose ball go, the rules line at its
// start), errors by message and WARN lines by text, each with the seeds and sim times to replay it
// (node tools/stall-find.js --sizes S --seeds N-N), and (M62) the placements (a body moved more than 0.5 m in one physics step) by kind.
'use strict';
const fs = require('fs'), path = require('path');
// M93: THE CHOICES TABLE. The game logs one line per bot choice (M90 writes the first; off-ball and defence follow):
//   CHOICE <player id> off|def|ball <action> <x>,<z> <score> top|drawn of <action>=<score>,...
// (id as home3; x and z in metres, x along the court's length; "top" if it was the best-scored option, "drawn" if picked while exploring.)
// stall-find.js reads them with the possession each falls in (choiceCollect, one game) and keeps the sums; this file adds the games
// (choiceMerge) and prints: per action how often, by which seats, points per possession in which it was chosen against possessions in which
// it was open (in a choice's list) but not chosen, chosen top against drawn; where on the floor it goes (a grid, both basket ends folded
// together); and choices offered but never made. A CHOICE line it cannot read is counted (bad), never dropped in silence.
// The points are those of the team with the ball in that possession (for a def choice: the points scored against the side that chose it).
// node tools/stall-hunt-sum.js --selftest checks it against a made-up log worked out by hand (M93 pass line 1).
const CHOICE_RE = /^\s*([\d.]+)s (?:CHOICE|\w+\s+CHOICE)\s+(.*)$/;
const choiceParse = text => {
  const m = String(text).trim().match(/^(\S+) (off|def|ball) (\S+) (-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) (top|drawn|kept) of (\S+)$/); if (!m) return null;
  const opts = m[8].split(',').map(o => o.match(/^([^=,\s]+)=(-?\d+(?:\.\d+)?)$/)); if (opts.some(o => !o)) return null;
  return { id: m[1], kind: m[2], action: m[3], x: +m[4], z: +m[5], score: +m[6], how: m[7], opts: opts.map(o => ({ a: o[1], s: +o[2] })) };
};
const CH_ROWS = 7, CH_COLS = 5;   // grid: |x| (metres from the centre line, both ends folded) in 2 m rows; z across the 15 m width in 3 m columns
const chCell = (x, z) => Math.min(CH_ROWS - 1, Math.floor(Math.abs(x) / 2)) + ',' + Math.max(0, Math.min(CH_COLS - 1, Math.floor((z + 7.5) / 3)));
const chAct = () => ({ n: 0, top: 0, drawn: 0, seats: {}, grid: {}, chosen: { n: 0, pts: 0 }, open: { n: 0, pts: 0 }, chosenTop: { n: 0, pts: 0 }, chosenDrawn: { n: 0, pts: 0 } });
// one game: lines = its log lines (any; only CHOICE lines are read), poss = STATS.poss ({ t, team, home, away }: the score at its start), end = the final score
function choiceCollect(lines, poss, end) {
  const agg = { games: 1, lines: 0, bad: 0, badSample: [], noPoss: 0, acts: {}, offered: {} };
  const P = (poss || []).slice().sort((a, b) => a.t - b.t), pts = P.map((a, i) => ((P[i + 1] || end || {})[a.team] || 0) - (a[a.team] || 0));
  const per = P.map(() => ({ chosen: new Set(), top: new Set(), drawn: new Set(), offered: new Set() }));
  const act = k => agg.acts[k] = agg.acts[k] || chAct();
  for (const l of lines || []) {
    const m = String(l).match(CHOICE_RE); if (!m) continue; agg.lines++;
    const c = choiceParse(m[2]); if (!c) { agg.bad++; if (agg.badSample.length < 3) agg.badSample.push(String(l).trim().slice(0, 160)); continue; }
    const t = +m[1], k = c.kind + ' ' + c.action, a = act(k);
    a.n++; a[c.how] = (a[c.how] || 0) + 1;   // M95: 'kept' = he stayed with it though another scored a little more
    a.seats[c.id] = (a.seats[c.id] || 0) + 1; const cell = chCell(c.x, c.z); a.grid[cell] = (a.grid[cell] || 0) + 1;
    for (const o of c.opts) { const ok = c.kind + ' ' + o.a; act(ok); agg.offered[ok] = (agg.offered[ok] || 0) + 1; }
    let i = -1; for (let j = 0; j < P.length && P[j].t <= t; j++) i = j;
    if (i < 0) { agg.noPoss++; continue; }
    per[i].chosen.add(k); if (c.how !== 'kept') per[i][c.how].add(k); for (const o of c.opts) per[i].offered.add(c.kind + ' ' + o.a);
  }
  per.forEach((s, i) => {
    const add = (o, k) => { o.n++; o.pts += pts[i]; };
    for (const k of s.chosen) add(agg.acts[k].chosen, k);
    for (const k of s.top) add(agg.acts[k].chosenTop, k);
    for (const k of s.drawn) add(agg.acts[k].chosenDrawn, k);
    for (const k of s.offered) if (!s.chosen.has(k)) add(agg.acts[k].open, k);
  });
  return agg;
}
// add games' sums (objects of numbers, nested); badSample keeps the first three
function choiceMerge(list) {
  const sum = (a, b) => { for (const [k, v] of Object.entries(b)) { if (typeof v === 'number') a[k] = (a[k] || 0) + v; else if (v && typeof v === 'object' && !Array.isArray(v)) sum(a[k] = a[k] || {}, v); } return a; };
  const out = { games: 0, lines: 0, bad: 0, badSample: [], noPoss: 0, acts: {}, offered: {} };
  for (const g of list) { if (!g) continue; sum(out, { games: g.games, lines: g.lines, bad: g.bad, noPoss: g.noPoss, acts: g.acts, offered: g.offered }); for (const s of g.badSample || []) if (out.badSample.length < 3) out.badSample.push(s); }
  return out;
}
function choicePrint(agg) {
  const L = [], pp = o => o && o.n ? (o.pts / o.n).toFixed(2) + ' (' + o.n + ')' : '- (0)', pct = (n, d) => d ? (100 * n / d).toFixed(0) + '%' : '-';
  L.push(`${agg.lines} CHOICE lines in ${agg.games} games; unreadable ${agg.bad}` + (agg.badSample.length ? ' (e.g. ' + agg.badSample.join(' | ') + ')' : '') + `; before the first possession ${agg.noPoss}`);
  const K = Object.keys(agg.acts).sort((a, b) => agg.acts[b].n - agg.acts[a].n || (a < b ? -1 : 1)), made = K.filter(k => agg.acts[k].n > 0);
  const tot = made.reduce((s, k) => s + agg.acts[k].n, 0);
  L.push('Points per possession: the team with the ball (a def choice: scored against the side that chose it). Open = in a choice\'s list, not chosen in that possession.');
  L.push('| Choice | Times (share) | Top / drawn (the rest kept) | Offered | Seats (times) | Pts/poss chosen (poss) | Pts/poss open, not chosen (poss) | Chosen top | Chosen drawn |');
  L.push('|---|---|---|---|---|---|---|---|---|');
  for (const k of made) { const a = agg.acts[k], seats = Object.entries(a.seats).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([s, n]) => s + ' ' + n).join(', ');
    L.push(`| ${k} | ${a.n} (${pct(a.n, tot)}) | ${a.top} / ${a.drawn} | ${agg.offered[k] || 0} | ${seats} | ${pp(a.chosen)} | ${pp(a.open)} | ${pp(a.chosenTop)} | ${pp(a.chosenDrawn)} |`); }
  const never = K.filter(k => agg.acts[k].n === 0);
  L.push(`Offered but never chosen: ${never.length ? never.map(k => `${k} (offered ${agg.offered[k] || 0}, pts/poss open ${pp(agg.acts[k].open)})`).join(', ') : 'none'}`);
  L.push(`Where each choice goes: rows are metres from the centre line (both ends folded, so the bottom row is at the baskets' end), columns the court's width in 3 m bands (z -7.5 to 7.5)`);
  for (const k of made) { const g = agg.acts[k].grid, rows = [];
    for (let r = 0; r < CH_ROWS; r++) rows.push(`${(2 * r + '-' + (2 * r + 2) + (r === CH_ROWS - 1 ? '+' : '')).padStart(6)} m: ` + Array.from({ length: CH_COLS }, (_, c) => String(g[r + ',' + c] || 0).padStart(5)).join(''));
    L.push(`- ${k}:`); for (const r of rows) L.push('    ' + r); }
  return L;
}
// M93: every end-line throw-in after a make (M81), from the game's RULES lines, as the Mediator counted it on 90e62e2 (M89): lost = intercepted
// ("Throw-in touched in ... (intercepted)"); out or a violation before anyone inside touched it, the ball to the team that scored ("out"); or caught
// inside and then out or a violation within 1.5 s, the ball to the team that scored. Kept after going out: out with the ball staying with the
// inbounding team (last touched by the defence). Steals within 1.5 s of the touch are counted beside it, not as lost.
function endLineLost(lines) {
  const R = []; for (const l of lines || []) { const m = String(l).match(/^\s*([\d.]+)s RULES\s+(.*)$/); if (m) R.push({ t: +m[1], x: m[2].replace(/\s+/g, ' ').trim() }); }
  const out = { makes: 0, passed: 0, inter: 0, out: 0, caughtLost: 0, keptOut: 0, kept: 0, notPassed: 0, steal15: 0 };
  for (let i = 0; i < R.length; i++) {
    const m = R[i].x.match(/^After the made (?:basket|free throw): the ball is dead under the basket\. .*?\((blue|red), /); if (!m) continue;
    out.makes++; const O = m[1] === 'blue' ? 'red' : 'blue'; let pass = null, touch = null, res = null;
    for (let j = i + 1; j < R.length && !res; j++) { const { t, x } = R[j];
      if (/^After the made |^Throw-in for |^Final:/.test(x)) break;
      const to = (x.match(/Ball to (blue|red)\.$/) || [])[1];
      if (pass == null) { if (/^Throw-in pass/.test(x)) pass = t; else if (to) res = to === O ? 'out' : 'keptOut'; continue; }
      if (touch == null) { if (/^Throw-in touched in/.test(x)) { if (/\(intercepted\)/.test(x)) res = 'inter'; else touch = t; } else if (to) res = to === O ? 'out' : 'keptOut'; continue; }
      if (t > touch + 1.5) break;
      if (to) res = to === O ? 'caughtLost' : 'keptOut'; else if (/^Steal by/.test(x)) out.steal15++;
    }
    if (!res) res = touch != null ? 'kept' : 'notPassed';
    if (pass != null) out.passed++; out[res]++;
  }
  out.lost = out.inter + out.out + out.caughtLost;
  return out;
}
// M96 (CJ: "sequences of back to back turn overs"): every throw-in, after a make or not, and whether it was lost, by endLineLost's rule (intercepted; out or a
// violation before a touch inside; caught, then out or a violation within 1.5 s). A throw-in lost right after a lost one: the next throw-in in the list, begun within 3 s
// of that loss. run: the longest unbroken row of lost ones joined that way.
function throwInRuns(lines) {
  const R = []; for (const l of lines || []) { const m = String(l).match(/^\s*([\d.]+)s RULES\s+(.*)$/); if (m) R.push({ t: +m[1], x: m[2].replace(/\s+/g, ' ').trim() }); }
  const start = x => (x.match(/^Throw-in for (blue|red) /) || x.match(/^After the made (?:basket|free throw): the ball is dead under the basket\. .*?\((blue|red), /) || [])[1];
  const out = { n: 0, lost: 0, inter: 0, after: 0, run: 0 }; let prev = null, row = 0;
  for (let i = 0; i < R.length; i++) {
    const me = start(R[i].x); if (!me) continue;
    out.n++; const O = me === 'blue' ? 'red' : 'blue'; let touch = null, lost = null;
    for (let j = i + 1; j < R.length; j++) { const { t, x } = R[j]; if (start(x) || /^Final:/.test(x)) break;
      const to = (x.match(/Ball to (blue|red)\.$/) || [])[1];
      if (touch == null && /^Throw-in touched in/.test(x)) { if (/\(intercepted\)/.test(x)) { lost = t; out.inter++; break; } touch = t; continue; }
      if (touch != null && t > touch + 1.5) break;
      if (to) { if (to === O) lost = t; break; } }
    if (lost != null) { out.lost++; if (prev != null && R[i].t - prev <= 3) { out.after++; row++; } else row = 1; out.run = Math.max(out.run, row); }
    prev = lost;
  }
  return out;
}
// M106: one row an action, a group of columns an explore level: times a game and points a possession when chosen; at a level above 0 also as the favourite / drawn and
// points a possession when drawn. (A top line is also written when what is on offer changes, so drawn / top is not the share of decisions: that is counted by the game, EXPLORED.)
function choiceLevels(C) {
  const z = chAct(), pp = o => o.n ? (o.pts / o.n).toFixed(2) + ' (' + o.n + ')' : '- (0)', per = (n, g) => g ? (n / g).toFixed(1) : '-';
  const head = C.flatMap(c => c.x > 0 ? [`${c.x}: times a game`, `${c.x}: pts/poss (poss)`, `${c.x}: favourite / drawn`, `${c.x}: pts/poss drawn`] : [`${c.x}: times a game`, `${c.x}: pts/poss (poss)`]);
  const L = ['| Choice | ' + head.join(' | ') + ' |', '|---|' + head.map(() => '---|').join('')], last = C[C.length - 1].m;
  for (const k of [...new Set(C.flatMap(c => Object.keys(c.m.acts)))].sort((x, y) => (last.acts[y] || z).n - (last.acts[x] || z).n || (x < y ? -1 : 1)))
    L.push('| ' + k + ' | ' + C.flatMap(c => { const A = c.m.acts[k] || z; return c.x > 0 ? [per(A.n, c.m.games), pp(A.chosen), A.top + ' / ' + A.drawn, pp(A.chosenDrawn)] : [per(A.n, c.m.games), pp(A.chosen)]; }).join(' | ') + ' |');
  L.push('A def choice: points scored AGAINST the side that chose it (lower is better for it). "Drawn" = tried in place of the favourite. One possession holds many choices, so its points count for each of them.');
  return L;
}
const M93_SELFTEST = () => {
  const lines = ['    0.20s CHOICE away2 def stay 0.00,0.00 0.40 top of stay=0.40,help=0.30',
    '    1.00s CHOICE home1 ball pass 10.00,2.00 0.80 top of pass=0.80,shoot=0.50',
    '    2.00s CHOICE home2 ball shoot -11.00,-1.00 0.60 drawn of shoot=0.60,pass=0.70',
    '    3.00s RULES  Two-pointer for blue: +2. Blue 2, Red 0',
    '   12.00s CHOICE away1 ball shoot 13.50,7.00 0.90 top of shoot=0.90,pass=0.40,drive=0.30',
    '   13.00s BOT    CHOICE home1 def help 12.00,0.00 0.55 top of help=0.55,stay=0.20',
    '   21.00s CHOICE home1 ball pass 1.00,-7.60 0.70 drawn of pass=0.70,shoot=0.75',
    '   22.00s CHOICE home1 ball garbage'];
  const poss = [{ t: 0.5, team: 'home', home: 0, away: 0 }, { t: 10, team: 'away', home: 2, away: 0 }, { t: 20, team: 'home', home: 2, away: 3 }], end = { home: 2, away: 3 };
  const z = () => ({ n: 0, pts: 0 }), A = (n, top, drawn, seats, grid, chosen, open, chosenTop, chosenDrawn) => ({ n, top, drawn, seats, grid, chosen, open, chosenTop, chosenDrawn });
  // worked out by hand: possession points home 2 (0.5 to 10 s), away 3 (10 to 20 s), home 0 (20 s to the end); grid cell = row min(6, |x| div 2), column (z + 7.5) div 3 clamped
  const want = { games: 1, lines: 7, bad: 1, badSample: ['22.00s CHOICE home1 ball garbage'], noPoss: 1,
    acts: { 'def stay': A(1, 1, 0, { away2: 1 }, { '0,2': 1 }, z(), { n: 1, pts: 3 }, z(), z()),
      'def help': A(1, 1, 0, { home1: 1 }, { '6,2': 1 }, { n: 1, pts: 3 }, z(), { n: 1, pts: 3 }, z()),
      'ball pass': A(2, 1, 1, { home1: 2 }, { '5,3': 1, '0,0': 1 }, { n: 2, pts: 2 }, { n: 1, pts: 3 }, { n: 1, pts: 2 }, { n: 1, pts: 0 }),
      'ball shoot': A(2, 1, 1, { home2: 1, away1: 1 }, { '5,2': 1, '6,4': 1 }, { n: 2, pts: 5 }, { n: 1, pts: 0 }, { n: 1, pts: 3 }, { n: 1, pts: 2 }),
      'ball drive': A(0, 0, 0, {}, {}, z(), { n: 1, pts: 3 }, z(), z()) },
    offered: { 'def stay': 2, 'def help': 2, 'ball pass': 4, 'ball shoot': 4, 'ball drive': 1 } };
  const got = choiceCollect(lines, poss, end), canon = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v);
  const ok = canon(got) === canon(want), two = choiceMerge([got, got]), ok2 = two.games === 2 && two.lines === 14 && two.acts['ball shoot'].chosen.pts === 10 && two.badSample.length === 2;
  const bad = canon(choiceCollect(lines, poss, { home: 3, away: 3 })) !== canon(want);   // a known-bad case: one point more at the end must show
  console.log(choicePrint(got).join('\n'));
  console.log(`\nM93 self-test: one game ${ok ? 'EXACTLY as worked out by hand' : 'DIFFERS\n got  ' + canon(got) + '\n want ' + canon(want)}; two games merged ${ok2 ? 'add up' : 'DO NOT add up'}; a known-bad case (one point more at the end) ${bad ? 'is caught' : 'IS NOT CAUGHT'}`);
  return ok && ok2 && bad;
};
module.exports = { choiceCollect, choiceMerge, choicePrint, choiceParse, endLineLost, throwInRuns };
if (require.main !== module) return;
if (process.argv[2] === '--selftest') process.exit(M93_SELFTEST() ? 0 : 1);
const dir = process.argv[2];
if (!dir || !fs.existsSync(dir)) { console.log('Usage: node tools/stall-hunt-sum.js stall-runs/<date>'); process.exit(1); }
const G = [];
for (const f of fs.readdirSync(dir).filter(f => /^games-.*\.jsonl$/.test(f)).sort())
  for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) if (l.trim()) { try { G.push(JSON.parse(l)); } catch (_) { /* a line cut off by a stop */ } }
for (const f of fs.readdirSync(dir).filter(f => /^run-.*\.txt$/.test(f)).sort()) console.log(fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').join(' | '));
const strip = s => String(s || '').replace(/^\s*[\d.]+s\s+/, '').replace(/\s+/g, ' ').trim();
const norm = s => strip(s).replace(/-?\d+(\.\d+)?/g, '#').slice(0, 150);
// the line that kept a stall going: a bot letting the loose ball go, else the last rules / bot line at its start
const causeOf = s => (s.letGo && s.letGo[0]) ? strip(s.letGo[0]) : (s.logs || []).map(strip).filter(l => /^(RULES|BOT|DEFEND|MATE|HELP)/.test(l)).slice(-1)[0] || '(no line)';
const where = (size, seed, t) => `${size}v${size} seed ${seed}${t != null ? ' at ' + t + ' s' : ''}`;
const list = a => a.slice(0, 8).join('; ') + (a.length > 8 ? '; +' + (a.length - 8) + ' more' : '');
// M73: which builds the games used; an average run lists its one build once
{ const modes = [...new Set(G.map(g => (g.builds && g.builds.mode) || 'default'))], A = G.find(g => g.builds && g.builds.mode === 'average');
  console.log('\nBuilds: ' + modes.join(' and ') + (A ? ` (every seat one build, overall ${A.builds.overall} (${A.builds.exact}); ${G.filter(g => g.builds && g.builds.mode === 'average' && !(g.builds.sameKit && g.builds.sameBot)).length} games with a seat that differs)` : ' (today\'s builds)'));
  if (A) { const b = A.builds.build; console.log(`  ${b.plHeight} m, wingspan ${b.plWingspan} m, ${b.plWeight} kg; ` + Object.entries(A.builds.ratings).filter(([k]) => !['height', 'wingspan', 'weight'].includes(k)).map(([k, v]) => k + ' ' + v).join(', ') + `; sprint ${b.sprintSpeed} m/s, take-off ${b.jumpSpeed} m/s, accel ${b.accel} m/s²; bots: ${A.builds.bots.join('; ')}`); } }
// M75: IS IT REAL? First whether the night's own numbers can be trusted (the box against the shot record; two runs of one seed), then the
// signs of one play or one player taking over, against the NBA where a sourced figure exists (data/reference/nba-dunks.json).
{
  const A = G.filter(g => g.audit && g.frozen == null), sum = f => A.reduce((a, g) => a + f(g), 0), pct = (n, d) => d ? (100 * n / d).toFixed(1) + '%' : '-';
  console.log(`\n## Is it real? (${A.length} games` + (G.some(g => g.frozen != null) ? `; ${G.filter(g => g.frozen != null).length} frozen games left out, listed under Stalls)` : ')'));
  const boxN = sum(g => g.audit.box.fga), logN = sum(g => g.audit.logFga), badG = A.filter(g => g.audit.box.fga !== g.audit.logFga);
  const kinds = [...new Set(A.flatMap(g => Object.keys(g.audit.log).concat(Object.keys(g.audit.recFga))))].filter(k => k !== 'ft');
  console.log(`Attempts: box ${boxN}, shot record (every shot the log saw leave the hand, free throws out) ${logN}, difference ${logN - boxN}` +
    (badG.length ? ` in ${badG.length} games (${badG.slice(0, 6).map(g => where(g.size, g.seed)).join('; ')}): EVERY RATE BELOW IS BIASED` : ', the rates below can be trusted on this count'));
  console.log('  by kind, shot record against the box-counted stats rows: ' + kinds.map(k => `${k} ${sum(g => g.audit.log[k] || 0)} / ${sum(g => g.audit.recFga[k] || 0)}`).join(', '));
  // (f) seed 1 of each size played twice at the start of the night (repeat-a.jsonl, repeat-b.jsonl): the two must be the same
  const rd = f => { try { return fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(l => l.trim()).map(l => { const o = JSON.parse(l); delete o.t; return o; }); } catch (_) { return null; } };
  const ra = rd('repeat-a.jsonl'), rb = rd('repeat-b.jsonl');
  if (!ra || !rb) console.log('Identical runs: not played this night (no repeat-a/b.jsonl)');
  else { const diff = []; for (const a of ra) { const b = rb.find(x => x.size === a.size && x.seed === a.seed); const sa = JSON.stringify(a), sb = b && JSON.stringify(b);
      if (!b) diff.push(`${a.size}v${a.size}: second run missing`); else if (sa !== sb) { let i = 0; while (sa[i] === sb[i]) i++; diff.push(`${a.size}v${a.size} seed ${a.seed}: differ from character ${i} (${sa.slice(Math.max(0, i - 40), i + 40)} | ${sb.slice(Math.max(0, i - 40), i + 40)})`); } }
    console.log(`Identical runs (seed 1 of each size, twice): ` + (diff.length ? 'DIFFERENT: ' + diff.join('; ') : `${ra.length} pairs, no difference (score ${ra.map(a => a.size + 'v' + a.size + ' ' + a.score.join('-')).join(', ')})`)); }
  const biased = badG.length ? ' (biased)' : '';
  for (const size of [...new Set(A.map(g => g.size))].sort()) {
    const S = A.filter(g => g.size === size), s = f => S.reduce((a, g) => a + f(g), 0), fga = s(g => g.audit.mix.fga), min = s(g => g.audit.mix.minutes);
    const rim = s(g => g.audit.mix.rimK != null ? g.audit.mix.rimK : g.audit.mix.rim);
    const pl = S.flatMap(g => [g.audit.plays.home, g.audit.plays.away]).filter(x => x != null).sort((a, b) => a - b);
    const L = s(g => g.audit.possLen.n), U = s(g => g.audit.possLen.under5), med = S.map(g => g.audit.possLen.median).filter(x => x != null).sort((a, b) => a - b);
    const shares = S.flatMap(g => ['home', 'away'].flatMap(t => { const u = g.audit.usage.filter(x => x.team === t), F = u.reduce((a, x) => a + x.fga, 0), T = u.reduce((a, x) => a + x.tov, 0);
      return u.map(x => ({ at: where(g.size, g.seed) + ' ' + x.id, f: F ? x.fga / F : 0, t: T ? x.tov / T : 0 })); }));
    const top = shares.slice().sort((a, b) => b.f - a.f)[0];
    console.log(`\n### ${size}v${size}${biased}`);
    console.log(`- Plays in use (exp of the entropy of each team's first-choice mix): median ${pl.length ? pl[Math.floor(pl.length / 2)] : '-'}, lowest ${pl[0] ?? '-'}, highest ${pl[pl.length - 1] ?? '-'} (of ${pl.length} team-games)`);
    console.log(`- Shot mix of ${fga} attempts: at the rim (dunks, layups, or within 0.91 m) ${pct(rim, fga)} (NBA 22.6%, 0-3 ft, bbr-nba-2025); dunks ${pct(s(g => g.audit.mix.dunk), fga)} (NBA 6.1%, bbr-nba-2025); threes ${pct(s(g => g.audit.mix.three), fga)}; other twos ${pct(fga - rim - s(g => g.audit.mix.three), fga)}`);
    console.log(`- Pace: ${(fga / 2 / Math.max(1e-9, min)).toFixed(2)} attempts per team per game minute (NBA 1.86: 7318 FGA a team-season / 82 / 48, bbr-nba-2025); ${(s(g => g.audit.mix.poss) / Math.max(1e-9, min)).toFixed(2)} possessions and ${(s(g => g.audit.mix.pts) / Math.max(1e-9, min)).toFixed(2)} points a game minute (both teams)`);
    console.log(`- Possession length (sim seconds): median of games ${med.length ? med[Math.floor(med.length / 2)] : '-'} s, under 5 s ${pct(U, L)}`);
    console.log(`- Usage: largest share of a team's attempts ${top ? (100 * top.f).toFixed(0) + '% (' + top.at + ')' : '-'}; largest share of a team's turnovers ${(() => { const t = shares.slice().sort((a, b) => b.t - a.t)[0]; return t ? (100 * t.t).toFixed(0) + '% (' + t.at + ')' : '-'; })()}; an even split is ${(100 / (size)).toFixed(0)}% a seat${size === 5 ? ' (the placeholders never shoot: 50% for each of the two bots on a team)' : ''}`);
  }
  console.log('No sourced NBA figure in the repo, so not compared: three share, mid-range share, possessions and points a minute, possession length, usage.');
}
console.log('\n## Games');
for (const size of [...new Set(G.map(g => g.size))].sort()) {
  const g = G.filter(x => x.size === size);
  console.log(`${size}v${size}: ${g.length} games, ${g.filter(x => x.over).length} reached the final horn, ${g.filter(x => x.frozen != null).length} frozen, ${g.filter(x => !x.error && !x.over && x.frozen == null).length} did not (2400 s cap), ${g.filter(x => x.error).length} threw`);
}
// M64: THE BOTS' CHOICES (tools/stall-find.js "choices"): every decision a bot logs, per seat; each possession's first choice and its points.
const KINDS = ['offence: attack', 'offence: drive', 'offence: shoot', 'offence: pass', 'offence: hold', 'offence: reset', 'offence: cuts after the pass',
  'offence: no finish, keeps driving', 'offence: cut back', 'shot: dunk', 'shot: layup', 'shot: three', 'shot: two', 'shot: finish dropped before the shot', 'rebound: spins round the box-out', 'off the ball: call for it',
  'after a shot: crash the glass', 'after a shot: get back', 'loose ball: go', 'loose ball: let go', 'defence: reach in', 'defence: run back',
  'defence: protect the rim', 'defence: leave the rim (to the ball)', 'defence: leave the rim (to guarding)', 'defence: help',
  'defence: go up at a finish', 'defence: stay down at a finish'];
const CG = G.filter(g => g.choices && g.frozen == null);   // M78: frozen games left out (listed under Stalls)
if (CG.length) {
  console.log(`\n## Choices: ${CG.length} games` + (G.some(g => g.frozen != null) ? ', frozen games left out' : '') + ` (what the bots chose, from their log lines; kinds the code does not log are listed in docs/launcher.md)`);
  const pct = (n, t) => t ? (100 * n / t).toFixed(0) + '%' : '-';
  const group = (label, keyOf) => {
    const K = {};
    for (const g of CG) {
      for (const st of g.choices.seats) { const k = keyOf(g, st); if (k == null) continue; const e = K[k] = K[k] || { kinds: {}, first: {}, seats: 0 }; e.seats++;
        for (const [c, n] of Object.entries(st.kinds)) e.kinds[c] = (e.kinds[c] || 0) + n; }
      for (const p of g.choices.poss) { const k = keyOf(g, null, p); if (k == null) continue; const e = K[k] = K[k] || { kinds: {}, first: {}, seats: 0 };
        const f = e.first[p.first] = e.first[p.first] || { n: 0, pts: 0 }; f.n++; f.pts += p.pts; }
    }
    console.log(`\n### By ${label}`);
    for (const [k, e] of Object.entries(K).sort()) {
      const mix = side => { const a = Object.entries(e.kinds).filter(([c]) => c.startsWith(side)), t = a.reduce((s, [, n]) => s + n, 0);
        return a.sort((x, y) => y[1] - x[1]).map(([c, n]) => c.slice(side.length + 2) + ' ' + pct(n, t)).join(', ') || '-'; };
      console.log(`- ${k} (${e.seats} seats): offence ${mix('offence')}; shots ${mix('shot')}; defence ${mix('defence')}; loose ball ${mix('loose ball')}; rebound ${mix('rebound')}`);
      const F = Object.entries(e.first).sort((x, y) => y[1].n - x[1].n);
      if (F.length) console.log(`  points per possession by first choice: ` + F.map(([c, f]) => `${c.replace(/^offence: |^shot: /, '')} ${(f.pts / f.n).toFixed(2)} (${f.n})`).join(', '));
    }
  };
  group('size', (g) => g.size + 'v' + g.size);
  group('profile and IQ', (g, st, p) => st ? st.style + ', IQ ' + st.iq : p.by);
  const S = CG.flatMap(g => g.choices.seats.filter(st => st.style !== 'placeholder').map(st => { const v = Object.values(st.kinds), t = v.reduce((a, n) => a + n, 0);
    const top = Object.entries(st.kinds).sort((x, y) => y[1] - x[1])[0];
    return { at: `${g.size}v${g.size} seed ${g.seed} ${st.id} (${st.style}, IQ ${st.iq}, ${st.h} m)`, kinds: v.length, t, top: top ? top[0] + ' ' + pct(top[1], t) : '-' }; })).filter(x => x.t > 0)
    .sort((a, b) => a.kinds - b.kinds || b.t - a.t);
  const row = x => `- ${x.at}: ${x.kinds} kinds of ${KINDS.length}, ${x.t} choices, most used ${x.top}`;
  console.log('\n### Least varied seats'); S.slice(0, 3).forEach(x => console.log(row(x)));
  console.log('\n### Most varied seats'); S.slice(-3).reverse().forEach(x => console.log(row(x)));
  const seen = new Set(CG.flatMap(g => g.choices.seats.flatMap(st => Object.keys(st.kinds))));
  const never = KINDS.filter(k => !seen.has(k));
  console.log(`\n### Never chosen by any bot: ${never.length ? never.join(', ') : 'none'}`);
  const none = CG.reduce((a, g) => a + g.choices.poss.filter(p => p.first === '(none logged)').length, 0), all = CG.reduce((a, g) => a + g.choices.poss.length, 0);
  console.log(`Possessions with no logged first choice (a quick shot, a steal or the clock first): ${none} of ${all}`);
}
// M93: the choices table (CHOICE lines), the fatigue at the shot, each seat's share of attempts, throw-ins after a make lost. A run made before M93
// has none of these fields and says so; every line above is unchanged.
{
  const NF = G.filter(g => g.frozen == null && !g.error), sizes = [...new Set(NF.map(g => g.size))].sort();
  const CA = NF.filter(g => g.choiceAgg);
  console.log(`\n## Choices made (CHOICE lines, one per bot choice; frozen games left out)`);
  if (!CA.length) console.log('Not recorded in these games (tools/stall-find.js before M93).');
  else if (!CA.some(g => g.choiceAgg.lines)) console.log(`None in ${CA.length} games: the game writes no CHOICE line yet (M90 writes the first).`);
  else for (const size of sizes) { const A = choiceMerge(CA.filter(g => g.size === size).map(g => g.choiceAgg)); if (!A.games) continue; console.log(`\n### ${size}v${size}`); for (const l of choicePrint(A)) console.log(l); }
  // M100, M106: A COLUMN A LEVEL: the games at each explore level (--explore, the game's record keeps the value), side by side, the normal games (0) first
  for (const size of sizes) {
    const ALL = G.filter(g => g.size === size), xs = [...new Set(ALL.filter(g => !g.error).map(g => +(g.explore || 0)))].sort((a, b) => a - b); if (size !== 5 || !xs.some(x => x > 0)) continue;
    const ok = L => L.filter(g => g.frozen == null && !g.error), sum = (L, f) => L.reduce((a, g) => a + (f(g) || 0), 0), q = L => { const O = ok(L), n = sum(O, g => g.possN); return [`${O.length}`, `${L.filter(g => g.frozen != null).length}`, `${L.filter(g => g.error).length}`, n ? (sum(O, g => g.pts) / n).toFixed(3) + ` (${n})` : '-', O.length ? (sum(O, g => (g.lowShots || []).length) / O.length).toFixed(1) : '-']; };
    const at = x => ALL.filter(g => +(g.explore || 0) === x), cols = xs.map(x => ({ x, L: at(x), q: q(at(x)), m: choiceMerge(ok(at(x)).map(g => g.choiceAgg)) })), name = x => x > 0 ? `Trying ${x}` : 'Normal (0)';
    console.log(`\n## Trying other choices, ${size}v${size}: a column an explore level (${xs.join(', ')})\n| | ${cols.map(c => name(c.x)).join(' | ')} |\n|---|${cols.map(() => '---|').join('')}`);
    ['Games finished', 'Frozen games', 'Games with an error', 'Points a possession (possessions)', 'Shots at 5% or less a game'].forEach((n, i) => console.log(`| ${n} | ${cols.map(c => c.q[i]).join(' | ')} |`));
    for (const l of choiceLevels(cols.map(c => ({ x: c.x, m: c.m })))) console.log(l);
    for (const c of cols.filter(c => c.x > 0)) { const T = {}; for (const g of ok(c.L)) for (const [k, v] of Object.entries(g.explored || {})) { const t = T[k] = T[k] || { n: 0, d: 0 }; t.n += v.n; t.d += v.d; }
      console.log(`At ${c.x}: new decisions with more than one option, and how many took another than the favourite: ` + Object.entries(T).map(([k, t]) => `${k} ${t.d} of ${t.n} (${(100 * t.d / t.n).toFixed(1)}%)`).join(', ')); }
  }
  console.log(`\n## Fatigue at the shot (fatShots: the shooter's bar and maximum the step a shot or finish leaves the hand, free throws out; frozen games left out)`);
  const FS = NF.filter(g => Array.isArray(g.fatShots) && g.fatShots.length);
  if (!FS.length) console.log('Not recorded in these games (fatigue off, or games before M77).');
  else for (const size of sizes) { const S = FS.filter(g => g.size === size).flatMap(g => g.fatShots); if (!S.length) continue;
    const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)].toFixed(2) : '-'; }, kinds = {}; for (const q of S) kinds[q.kind] = (kinds[q.kind] || 0) + 1;
    const low = S.filter(q => q.bar < 0.5).length;
    console.log(`- ${size}v${size}: ${S.length} shots and finishes (${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', ')}); bar at the release median ${med(S.map(q => q.bar))}, under half a bar ${(100 * low / S.length).toFixed(1)}% (${low}); maximum median ${med(S.map(q => q.max))}, lowest ${Math.min(...S.map(q => q.max)).toFixed(2)}`); }
  console.log(`\n## Each seat's share of its team's attempts (field-goal attempts, the box; frozen games left out)`);
  for (const size of sizes) { const U = NF.filter(g => g.size === size && g.audit && g.audit.usage).flatMap(g => g.audit.usage); if (!U.length) continue;
    const seat = {}, team = {}; for (const u of U) { seat[u.id] = (seat[u.id] || 0) + u.fga; team[u.team] = (team[u.team] || 0) + u.fga; }
    const tm = {}; for (const u of U) tm[u.id] = u.team;
    console.log(`- ${size}v${size}: ` + Object.keys(seat).sort().map(id => `${id} ${team[tm[id]] ? (100 * seat[id] / team[tm[id]]).toFixed(0) : '-'}% (${seat[id]})`).join(', ')); }
  console.log(`\n## Throw-ins after a make (M81's count: lost = intercepted, out or a violation before a touch inside, or caught then out or a violation within 1.5 s; frozen games left out)`);
  const EL = NF.filter(g => g.endLineLost);
  if (!EL.length) console.log('Not recorded in these games (tools/stall-find.js before M93).');
  else for (const size of sizes) { const L = EL.filter(g => g.size === size).map(g => g.endLineLost); if (!L.length) continue; const t = k => L.reduce((a, x) => a + (x[k] || 0), 0);
    console.log(`- ${size}v${size}: ${t('makes')} makes, lost ${t('lost')} (${t('makes') ? (100 * t('lost') / t('makes')).toFixed(1) : '-'}%): intercepted ${t('inter')}, out or a violation before a touch inside ${t('out')}, caught then out or a violation within 1.5 s ${t('caughtLost')}; kept after going out ${t('keptOut')}; reached a team-mate who kept it 1.5 s ${t('kept')}; not passed in (the game's end) ${t('notPassed')}; steals within 1.5 s of the catch ${t('steal15')} (not counted as lost)`); }
}
const S = G.flatMap(g => (g.stalls || []).map(s => ({ g, s })));
console.log(`\n## Stalls: ${S.length} in ${new Set(S.map(x => x.g.size + '/' + x.g.seed)).size} games, ${S.reduce((a, x) => a + x.s.len, 0).toFixed(0)} s stalled`);
// M78: frozen games (one stall past 120 s of sim time: the game was ended there), first
{ const FZ = G.filter(g => g.frozen != null);
  console.log(`Frozen games (ended after ${FZ.length ? FZ[0].frozenAfter : 120} s in one stall): ${FZ.length}`);
  for (const g of FZ) { const s = (g.stalls || []).find(x => x.frozen) || {}; console.log(`- ${where(g.size, g.seed, g.frozen)}: ${s.kind || '?'} | ${norm(causeOf(s))}`); } }
const by = {};
for (const { g, s } of S) { const k = s.kind + ' | ' + norm(causeOf(s)); (by[k] = by[k] || []).push({ g, s }); }
for (const [k, L] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`- ${L.length}x, ${L.reduce((a, x) => a + x.s.len, 0).toFixed(0)} s: ${k}`);
  console.log('    ' + list(L.map(x => where(x.g.size, x.g.seed, x.s.start.sim) + ' (' + x.s.len + ' s)')));
}
const E = {};
for (const g of G.filter(x => x.error)) (E[g.error] = E[g.error] || []).push(g);
console.log(`\n## Errors: ${G.filter(x => x.error).length}`);
for (const [m, L] of Object.entries(E).sort((a, b) => b[1].length - a[1].length)) { console.log(`- ${L.length}x: ${m}`); console.log('    ' + list(L.map(g => where(g.size, g.seed)))); const st = L[0].stack && L[0].stack.split('\n').slice(1, 3).map(s => s.trim()).join(' / '); if (st) console.log('    ' + st); }
const W = {};
for (const g of G) for (const [k, v] of Object.entries(g.warns || {})) { (W[k] = W[k] || { n: 0, at: [] }).n += v.n; W[k].at.push(where(g.size, g.seed, v.first)); }
console.log(`\n## WARN and ERROR log lines: ${Object.keys(W).length} kinds`);
for (const [k, v] of Object.entries(W).sort((a, b) => b[1].n - a[1].n)) { console.log(`- ${v.n}x in ${v.at.length} games: ${k}`); console.log('    ' + list(v.at)); }
// M62: placements (stall-find.js: a body moved more than 0.5 m in one physics step), by kind: at a restart (an inbound or check ball given
// in that step, and what it was for) or in play (then the last RULES line before it), the role (and a role change in that step), with seeds
// and sim times
const PL = G.flatMap(g => (g.places || []).map(q => ({ g, q }))), plN = G.reduce((a, g) => a + (g.placeN || 0), 0);
console.log(`\n## Placements over 0.5 m in one step: ${plN} in ${G.filter(g => g.placeN).length} games (${G.reduce((a, g) => a + (g.placeInPlay || 0), 0)} in play, the rest at restarts), largest ${G.reduce((a, g) => Math.max(a, g.placeMax || 0), 0).toFixed(2)} m` + (plN > PL.length ? ` (${PL.length} listed: at most 40 a game are kept, those in play first)` : ''));
const PK = {};
for (const { g, q } of PL) { const k = (q.restart ? 'at a restart (' + norm(q.restart).replace(/ at #, #$/, '') + ')' : 'in play, no restart') + (q.afterMake ? ', ball free after a make' : '') + ' | ' + (q.rolePrev !== q.role ? 'role ' + q.rolePrev + ' to ' + q.role : 'role ' + q.role) + (q.restart ? '' : ' | after: ' + norm(q.after)); (PK[k] = PK[k] || []).push({ g, q }); }
for (const [k, L] of Object.entries(PK).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`- ${L.length}x, largest ${Math.max(...L.map(x => x.q.d)).toFixed(2)} m: ${k}`);
  console.log('    ' + list(L.map(x => where(x.g.size, x.g.seed, x.q.sim) + ' ' + x.q.id + ' ' + x.q.d + ' m' + (x.q.sinceMake != null && x.q.sinceMake < 30 ? ' (' + x.q.sinceMake + ' s after a make)' : ''))));
}
console.log('\nReplay one: node tools/stall-find.js --sizes S --seeds N-N --out FILE.json (the stall\'s state and log lines are in the file).');
