// buglog.js: reads a bug log exported from the game (Export bug log; src/buglog.js, docs/bug-log.md).
//
//   node tools/buglog.js FILE                         the summary, what to look at, the marks, and the events around the first mark
//   node tools/buglog.js FILE --timeline [--from S --to S] [--types shot,foul]   every event in order (S = game seconds, the sim column)
//   node tools/buglog.js FILE --table --from S --to S [--hz 10] [--players h1,a1] [--cols x,z,vx,vz,state,ix,iy,btn]   the tick table
//   node tools/buglog.js FILE --replay [--tol 0.01] [--node]   play the window again (headless Chromium, or --node: the headless sim) and compare with the file
//   node tools/buglog.js FILE --sheet --from S --to S --out sheet.png [--panels 12]   a contact sheet (top-down) of a time range
//   node tools/buglog.js GUESTFILE --vs HOSTFILE      a guest's rows against the host's replay (within 1 cm)
// FILE may be gzipped or plain JSON, with any name (an upload may have lost its extension).
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { bugDecode } = require('../src/bugsummary');

const args = process.argv.slice(2), file = args[0] && !args[0].startsWith('--') ? args[0] : null;
const flag = k => args.includes('--' + k), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 || args[i + 1] === undefined || args[i + 1].startsWith('--') ? d : args[i + 1]; };
function load(f) {
  const raw = fs.readFileSync(f), d = JSON.parse((raw[0] === 0x1f && raw[1] === 0x8b ? zlib.gunzipSync(raw) : raw).toString('utf8'));
  if (d.zballBugLog !== 2) { console.log(d.zballBugLog ? 'This is a format ' + d.zballBugLog + ' bug log (before 15 Dec). Read it with the tools/buglog.js of that time (git log -- tools/buglog.js).' : 'Not a ZBall bug log.'); process.exit(1); }
  return { d, bytes: raw.length };
}
const f2 = (v, n = 2) => v == null || !Number.isFinite(v) ? '-' : v.toFixed(n);
const pad = (s, n) => String(s).padEnd(n);

function header(d, bytes) {
  const h = d.header, g = h.game, n = h.net;
  console.log('ZBall bug log (format 2), exported ' + d.exported + ' from ' + h.page + (h.commit ? ', commit ' + h.commit : ', commit unknown (not the GitHub Pages build)') + ', ' + Math.round(bytes / 1024) + ' KB on disk.');
  console.log('Window: ' + d.summary.seconds + ' s, ' + d.ticks.n + (d.hostRole === 'guest' ? ' rows of the host\'s game, as received, ' : ' physics steps at ' + d.hz + ' Hz, ') + d.frames.length + ' frames, ' + d.events.length + ' events, ' + d.checkpoints.length + ' state checkpoints (' + d.checkpoints.filter(c => c.why === 'external').length + ' after a menu/setting/key).');
  console.log((g.teamSize === 2 ? '2v2' : '1v1') + ', rules ' + g.rules + (g.watchBots ? ', watching bots' : '') + ', ' + (n.role === 'off' ? 'offline' : n.role + ' (' + n.mode + ')' + (n.linked ? ', round trip ' + n.rttMs + ' ms' : ', not linked')) + ', this screen plays ' + g.localPlayer + '.');
  for (const p of h.players) {
    const o = p.ratings && p.ratings.off || {}, df = p.ratings && p.ratings.def || {};
    console.log('  ' + p.col + ' = ' + pad(p.id, 5) + pad(p.team, 6) + pad(p.name, 12) + ' ctrl ' + pad(p.ctrl, 7) + (p.bot ? 'bot ' + [p.bot.style, p.bot.profile, p.bot.iq != null ? 'iq ' + p.bot.iq : ''].filter(Boolean).join(' ') + '  ' : '') + (p.on ? '' : '(off the floor) ') + (o.plHeight ? 'height ' + f2(o.plHeight) + ' m' : ''));
  }
}
function summary(d) {
  console.log('\nWHAT HAPPENED');
  for (const l of d.summary.lines) console.log('  ' + l);
  const A = d.summary.anomalies;
  if (A.length) {
    console.log('\nTO LOOK AT (' + A.filter(a => !a.why).length + ' without an obvious reason, ' + A.filter(a => a.why).length + ' with one)');
    for (const a of A.slice(0, 40)) console.log('  ' + pad('t ' + f2(a.t), 10) + pad(a.kind, 16) + (a.who ? a.who + ': ' : '') + a.text + (a.why ? '   [maybe fine: ' + a.why + ']' : ''));
    if (A.length > 40) console.log('  ... and ' + (A.length - 40) + ' more (--timeline shows every event; the anomaly list is in summary.anomalies)');
  }
}
function timeAt(D, tick) { const i = tick - D.tick0; return i >= 0 && i < D.n ? D.col('sim')[i] : NaN; }
function events(d, D, from, to, types) {
  return d.events.filter(e => { const t = timeAt(D, e[0]); return (!Number.isFinite(from) || t >= from) && (!Number.isFinite(to) || t <= to) && (!types || types.includes(e[2])); });
}
function printEvents(d, D, list) {
  for (const e of list) console.log('  ' + pad(f2(timeAt(D, e[0])), 8) + pad(e[2], 14) + pad(e[3], 8) + e[4]);
}

(async () => {
  if (!file) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 12).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }
  const { d, bytes } = load(file), D = bugDecode(d);
  const from = +opt('from', NaN), to = +opt('to', NaN);
  if (flag('replay')) {
    if (d.hostRole === 'guest') { console.log('A guest file has no simulation to replay. Give the host\'s file with --vs, or read it as it is.'); process.exit(1); }
    const { replay } = require('./buglog-replay');
    const t0 = Date.now(), r = await replay(d, { tol: +opt('tol', 0.01), engine: flag('node') ? 'node' : 'auto' });
    console.log('REPLAY of ' + file + ' in ' + r.engine + (r.fellBack ? ' (Chromium would not start: ' + r.fellBack + ')' : '') + ': ' + r.frames + ' frames, ' + r.ticks + ' steps (' + (r.ticks / d.hz).toFixed(1) + ' s of game) in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s.');
    console.log('Largest difference from the file: ' + (r.maxDev * 100).toFixed(3) + ' cm (limit ' + (r.tol * 100) + ' cm), rms ' + (r.rms * 100).toFixed(3) + ' cm. The file stores positions to 1 mm.');
    console.log('By who: ' + Object.entries(r.perPlayer).map(([k, v]) => k + ' ' + (v * 100).toFixed(3) + ' cm').join(', ') + '. Restarts from a checkpoint: ' + r.restores + ' (1 = the start only).');
    if (r.math) console.log('Math as in ' + r.math + ', where it was recorded.');
    if (r.exact.checkpoints) console.log('The whole state at the file\'s checkpoints: ' + r.exact.same + ' of ' + r.exact.checkpoints + ' the same to the last digit.' + (r.exact.first ? ' First that is not: tick ' + r.exact.first.tick + ', ' + r.exact.first.count + ' values, ' + r.exact.first.what.map(x => x[0] + ' file ' + x[1] + ' replay ' + x[2]).join('; ').slice(0, 400) + '.' : ''));
    if (r.feet.values) console.log('Drawn feet (' + r.feet.values + ' values): largest position difference ' + (r.feet.maxPos * 100).toFixed(3) + ' cm, slip difference ' + (r.feet.maxSlip * 100).toFixed(3) + ' cm, planted flags differing ' + r.feet.flagMismatch + ' of ' + r.feet.flags + '.');
    console.log('Random draws not in the file: ' + r.rndMismatch + ', frames with the wrong number of steps: ' + r.stepMismatch + '. Events in the file (after the start) ' + r.events.file + ', in the replay ' + r.events.replay + ', missing from the replay ' + r.events.missing + '.');
    if (r.first) console.log('FIRST OVER THE LIMIT: tick ' + r.first.tick + ' (game second ' + r.first.t + '), ' + r.first.col + ': file ' + f2(r.first.file, 3) + ', replay ' + f2(r.first.replay, 3) + '.');
    console.log(r.ok ? 'REPLAY MATCHES.' : 'REPLAY DOES NOT MATCH.');
    process.exit(r.ok ? 0 : 2);
  }
  if (opt('vs', null)) {
    const { replayGuest } = require('./buglog-replay'), r = await replayGuest(d, load(opt('vs')).d);
    console.log('GUEST vs HOST REPLAY: the host\'s file ' + (r.host.ok ? 'replays to its own file' : 'DOES NOT replay to its own file') + ' (max ' + (r.host.maxDev * 100).toFixed(3) + ' cm). The guest has ' + r.guestRows + ' rows; ' + r.rowsInWindow + ' fall inside the host window (' + r.outside + ' outside); ' + r.values + ' values compared.');
    console.log('Largest difference, a guest row against the host\'s replayed state at the same step: ' + (r.maxDev * 100).toFixed(3) + ' cm' + (r.worst ? ' (' + r.worst.col + ' at tick ' + r.worst.tick + ')' : '') + '.');
    console.log(r.ok ? 'GUEST REPLAY MATCHES.' : 'GUEST REPLAY DOES NOT MATCH.'); process.exit(r.ok ? 0 : 2);
  }
  if (flag('sheet')) { await require('./buglog-sheet').sheet(d, D, { from, to, out: opt('out', 'buglog-sheet.png'), panels: +opt('panels', 12) }); return; }
  header(d, bytes);
  if (flag('timeline')) { console.log('\nEVENTS (game seconds)'); printEvents(d, D, events(d, D, from, to, opt('types', '') ? opt('types').split(',') : null).filter(e => e[2] !== 'log' || flag('log'))); return; }
  if (flag('table')) {
    const hz = +opt('hz', 10), ids = opt('players', 'h1,a1,h2,a2').split(','), cols = opt('cols', 'x,z,vx,vz,state,ix,iy,btn').split(',');
    const t0 = Number.isFinite(from) ? from : D.col('sim')[Math.max(0, D.n - 5 * d.hz)], t1 = Number.isFinite(to) ? to : t0 + 5;
    const gl = ['hold', 'bstate', 'phase', 'owner', 'bx', 'bz', 'by', 'shotClock', 'scoreHome', 'scoreAway'];
    console.log('\nTICKS ' + f2(t0) + ' to ' + f2(t1) + ' s, a row every ' + (1 / hz).toFixed(2) + ' s');
    console.log('  ' + pad('sim', 8) + gl.map(c => pad(c, 9)).join('') + ids.map(id => pad(id + ': ' + cols.join(' '), 10 + cols.length * 7)).join(''));
    const sim = D.col('sim'); let next = -1e9;
    const W = {}; for (const c of [...gl, ...ids.flatMap(id => cols.map(c => id + '.' + c))]) W[c] = d.schema.columns.find(x => x.name === c).step === 'w' ? D.word(c) : D.col(c);
    for (let i = 0; i < D.n; i++) {
      if (sim[i] < t0 || sim[i] > t1 || sim[i] < next) continue; next = sim[i] + 1 / hz - 1e-6;
      console.log('  ' + pad(f2(sim[i], 3), 8) + gl.map(c => pad(typeof W[c][i] === 'string' ? W[c][i] : f2(W[c][i]), 9)).join('') + ids.map(id => pad(cols.map(c => { const v = W[id + '.' + c][i]; return typeof v === 'string' ? v : f2(v); }).join(' '), 10 + cols.length * 7)).join(''));
    }
    return;
  }
  summary(d);
  const m = d.marks[0], tm = m ? timeAt(D, m.tick) : NaN;
  if (m) { const t = Number.isFinite(tm) ? tm : D.col('sim')[D.n - 1]; console.log('\nEVENTS around the first mark (game second ' + f2(t) + (m.note ? ', "' + m.note + '"' : '') + '): 8 s before, 2 s after'); printEvents(d, D, events(d, D, t - 8, t + 2, null).filter(e => e[2] !== 'log')); }
  else console.log('\nNo mark. The last 8 s of events:'), printEvents(d, D, events(d, D, D.col('sim')[Math.max(0, D.n - 1)] - 8, NaN, null).filter(e => e[2] !== 'log'));
  console.log('\nNext: --timeline (all events; --log adds the session log lines), --table --from S --to S (every player and the ball), --replay, --sheet --from S --to S --out sheet.png.');
})().catch(e => { console.error(e); process.exit(1); });
