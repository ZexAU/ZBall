// buglog.js: reads a bug log exported from the game (Export bug log; src/buglog.js) and prints what a thread needs
// to see around a glitch: who was playing what, the events and session log lines, a table of each player's state over
// time, and things that look wrong (a drawn height that is not the build's, a guest that disagrees with the host).
// docs/bug-log.md explains the columns.
//
//   node tools/buglog.js FILE                 summary, then the first marked moment (or the last 8 s if none)
//   node tools/buglog.js FILE --part 2        pick a part by number (parts are listed in the summary)
//   node tools/buglog.js FILE --at 123.4      centre on a time (the t column, the session log's clock)
//   node tools/buglog.js FILE --host          a guest's file: the tables from the host's rows (what the host's game said)
//   node tools/buglog.js FILE --before 10 --after 3 --hz 20 --players a1,h2 --cols role,speed,cap,crouch
const fs = require('fs');
const args = process.argv.slice(2), file = args[0] && !args[0].startsWith('--') ? args[0] : null;   // any name: an upload may have lost its extension
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
if (!file) { console.log('Usage: node tools/buglog.js FILE.json.gz [--part N] [--at T] [--before S] [--after S] [--hz N] [--players h1,a1] [--cols a,b]'); process.exit(1); }
const raw = fs.readFileSync(file), D = JSON.parse((raw[0] === 0x1f && raw[1] === 0x8b ? require('zlib').gunzipSync(raw) : raw).toString('utf8'));   // gzipped or plain
if (!D.zballBugLog) { console.log('Not a ZBall bug log.'); process.exit(1); }
const C = {}; D.cols.forEach((c, i) => { C[c] = i; });
const f = (v, d = 2) => v == null ? '-' : typeof v === 'number' ? v.toFixed(d) : String(v);
const pad = (s, n) => String(s).padEnd(n);

console.log('ZBall bug log, exported ' + D.exported + ' from ' + D.page);
console.log('Online: ' + (D.net.role === 'off' ? 'no' : D.net.role + ' (' + D.net.mode + '), ' + (D.net.linked ? 'linked, round trip ' + f(D.net.rttMs, 0) + ' ms' : 'not linked')) +
  ' | ' + (D.game.teamSize === 2 ? '2v2' : '1v1') + ', rules ' + D.game.rules + (D.game.watchBots ? ', watching bots' : '') + ', this screen plays ' + D.game.localPlayer);
for (const p of D.players) console.log('  ' + p.col + ' = ' + pad(p.id, 6) + pad(p.team, 5) + pad(p.name, 12) + ' ctrl ' + pad(p.ctrl, 7) + ' role ' + pad(p.role, 5) + (p.on ? '' : ' (off the floor)') +
  (p.kit.off.plHeight || p.kit.def.defHeight ? ' height ' + f(p.kit.off.plHeight) + ' attacking, ' + f(p.kit.def.defHeight) + ' defending' : ''));
console.log('Parts:');
D.segments.forEach((s, i) => console.log('  ' + (i + 1) + '. ' + pad(s.name, 10) + ' t ' + f(s.from, 1) + ' to ' + f(s.to, 1) + ', ' + s.rows.length + ' rows' + (s.hostRows.length ? ', ' + s.hostRows.length + ' host rows' : '') +
  ', ' + s.events.length + ' events' + (s.marks.length ? ', marked at ' + s.marks.map(m => f(m.t, 2) + ' by ' + m.by).join(', ') : '')));

const partN = +opt('part', 0) || (D.segments.findIndex(s => s.marks.length) + 1) || D.segments.length;
const S = D.segments[partN - 1];
if (!S || !S.rows.length) { console.log('\nPart ' + partN + ' has no rows.'); process.exit(0); }
const mark = S.marks.length ? S.marks[0].t : null;
const at = +opt('at', mark == null ? S.to - 2 : mark), before = +opt('before', 6), after = +opt('after', 2), hz = +opt('hz', 10);
const t0 = at - before, t1 = at + after, rel = t => (t - at >= 0 ? '+' : '') + (t - at).toFixed(2);
console.log('\nPART ' + partN + ' (' + S.name + '), from ' + before + ' s before to ' + after + ' s after t = ' + f(at) + (mark != null && at === mark ? ' (the mark)' : '') + '. Times below are relative to it.');

console.log('\nEVENTS');
for (const e of S.events) if (e.t >= t0 && e.t <= t1) console.log('  ' + pad(rel(e.t), 7) + pad(e.type, 9) + e.msg);
console.log('\nSESSION LOG (without the 1 s snapshots)');
for (const l of S.log) { const t = parseFloat(l); if (t >= t0 && t <= t1 && !/^\s*[\d.]+s SNAP /.test(l)) console.log('  ' + pad(rel(t), 7) + l.replace(/^\s*[\d.]+s /, '').slice(0, 230)); }

// the table: one block per player on the floor, a line every 1 / hz seconds
const want = opt('players', '').split(',').filter(Boolean), ids = ['h1', 'a1', 'h2', 'a2'].filter(id => want.length ? want.includes(id) : S.rows.some(r => r[C[id + '.on']]));
const cols = opt('cols', 'role,ctrl,stance,l2,crouch,speed,moved,cap,kitH,drawnH,inX,inY,inL2,inR2').split(',');
const useHost = args.includes('--host') && S.hostRows.length;   // host rows carry their arrival time in front
const rows = (useHost ? S.hostRows.map(h => [h[0]].concat(h.slice(2))) : S.rows).filter(r => r[0] >= t0 && r[0] <= t1);
if (S.hostRows.length) console.log('\n' + (useHost ? 'Tables below are the HOST\'s rows as they reached this guest.' : 'This is a guest\'s file: the tables below are what this screen had. Add --host for what the host\'s game said (controllers and inputs of the other players are only there).'));
// the ball handler's hold (logs from 15 Dec on): caught = a live ball, Circle starts a dribble; dead = a picked-up dribble; pivot = the planted foot
const holdText = r => C.hCaught === undefined || r[C.hCaught] == null ? '-' : (r[C.hDead] ? 'dead' : r[C.hCaught] ? 'caught' : '') + (r[C.hPivot] != null ? ' ' + ({ '-1': 'L', 0: 'both', 1: 'R' }[r[C.hPivot]]) : '');
const BTN = D.padBtnBits || [];
console.log('\nGLOBAL (ball: who has it as the ball handler sees it; pad: this screen\'s own pad)');
console.log('  ' + pad('t', 8) + ['poss', 'ball', 'phase', 'frameMs', 'snapN', 'snapAgeMs', 'padX', 'padY', 'padL2', 'padR2'].map(c => pad(c, 10)).join('') + pad('hold', 12));
let next = -1e9;
for (const r of rows) { if (r[0] < next) continue; next = r[0] + 1 / hz - 1e-3; console.log('  ' + pad(rel(r[0]), 8) + ['poss', 'ball', 'phase', 'frameMs', 'snapN', 'snapAgeMs', 'padX', 'padY', 'padL2', 'padR2'].map(c => pad(f(r[C[c]], c === 'frameMs' || c === 'snapAgeMs' || c === 'snapN' ? 0 : 2), 10)).join('') + pad(holdText(r), 12)); }
console.log('\nBUTTON PRESSES (every row with a press, none skipped; hold = the ball handler\'s hold)');
{ let any = false; for (const r of rows) { const b = r[C.padBtn]; if (!b) continue; any = true; console.log('  ' + pad(rel(r[0]), 8) + pad(BTN.filter((k, n) => b & (1 << n)).join('+'), 20) + pad(r[C.ball], 9) + holdText(r)); }
  if (!any) console.log('  none' + (BTN.includes('dribble') ? '' : ' (this log predates the Circle bit: a dribble press is not in it)')); }
for (const id of ids) {
  console.log('\nPLAYER ' + id + ' (moved: speed measured from positions over game time, m/s)');
  console.log('  ' + pad('t', 8) + cols.map(c => pad(c, 8)).join(''));
  let prev = null; next = -1e9;
  for (const r of rows) {
    if (r[0] < next) continue; next = r[0] + 1 / hz - 1e-3;
    const g = c => r[C[id + '.' + c]];
    const moved = prev && r[C.sim] > prev[C.sim] ? Math.hypot(g('x') - prev[C[id + '.x']], g('z') - prev[C[id + '.z']]) / (r[C.sim] - prev[C.sim]) : null;
    console.log('  ' + pad(rel(r[0]), 8) + cols.map(c => pad(f(c === 'moved' ? moved : g(c), /^(l2|inL2|inR2|air|on)$/.test(c) ? 0 : 2), 8)).join(''));
    prev = r;
  }
}

// things that look wrong, over the whole part
console.log('\nCHECKS over the whole part');
const flags = [];
const span = (label, test) => {   // runs of rows where test is true
  let from = null, n = 0, last = null;
  const end = () => { if (from != null && n >= 3) flags.push(rel(from) + ' to ' + rel(last) + ': ' + label); from = null; n = 0; };
  for (const r of S.rows) { if (test(r)) { if (from == null) from = r[0]; last = r[0]; n++; } else end(); }
  end();
};
for (const id of ['h1', 'a1', 'h2', 'a2']) {
  const g = (r, c) => r[C[id + '.' + c]];
  for (const role of ['att', 'dfn', 'off', 'help']) {
    span(id + ' as ' + role + ' is drawn at a height that is not the one the game uses (drawnH against kitH)', r => g(r, 'on') && g(r, 'role') === role && g(r, 'drawnH') != null && g(r, 'kitH') != null && Math.abs(g(r, 'drawnH') - g(r, 'kitH')) > 0.02);
    span(id + ' as ' + role + ' moves faster than the cap (speed against cap)', r => g(r, 'on') && g(r, 'role') === role && g(r, 'cap') != null && !g(r, 'air') && g(r, 'speed') > g(r, 'cap') + 0.5);
  }
}
if (S.hostRows.length) {   // guest file: compare each host row with the guest's own row at the moment it arrived
  let k = 0; const bad = {};
  for (const h of S.hostRows) {
    while (k < S.rows.length - 1 && S.rows[k][0] < h[0]) k++;
    const r = S.rows[k]; if (!r || Math.abs(r[0] - h[0]) > 0.1) continue;
    for (const id of ['h1', 'a1', 'h2', 'a2']) for (const c of ['on', 'role', 'kitH', 'capsuleH']) {
      const a = r[C[id + '.' + c]], b = h[C[id + '.' + c] + 1], same = typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 0.02 : a === b;
      if (!same) { const key = id + '.' + c; (bad[key] = bad[key] || { n: 0, first: h[0], ex: 'guest ' + f(a) + ', host ' + f(b) }).n++; }
    }
  }
  for (const key in bad) if (bad[key].n >= 3) flags.push('guest and host disagree on ' + key + ' in ' + bad[key].n + ' of ' + S.hostRows.length + ' snapshots, first at ' + rel(bad[key].first) + ' (' + bad[key].ex + ')');
}
console.log(flags.length ? flags.map(x => '  ' + x).join('\n') : '  nothing flagged');
