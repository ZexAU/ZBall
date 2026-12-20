// launcher/runs.js: "Runs for Claude" (M134, docs/launcher.md): the long runs on CJ's PC, started, followed and stopped from the launcher's page.
//
// What a run does is written in one place, its .cmd file in tools/: the command is read from that file each time, so the button and the
// double-click cannot differ. Three differences, on purpose: the hours and how many games at once (calm or full, M148) come from the page, and `--update` is left out because the launcher
// has just updated itself (and restarted if it changed). launcher/runs.json says whether the learning night may start: "learn": "ready".
//
// stall-runs/latest.txt gets one line a finished run (for the Mediator); stall-runs/launcher.json is this file's own memory (the last answer
// of each run, the run going on, a run waiting for the launcher to restart, the last choice of calm or full).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');

/* ---------------- reading a .cmd file ---------------- */

// The programs a .cmd starts: [{ exe, args, cwd, env }], exe 'node' or a full path. It follows set, cd /d, %~dp0, %CD%, %NAME%, %1 and simple
// `if ... set` lines, which is all our files use; `for` lines are left out. `set /p` (a question) is answered with argv[0].
// P is path.win32 on Windows; the test asks for it on Linux too.
function readCmd(text, dir, argv = [], P = path) {
  const env = {}, out = [];
  let cwd = dir;
  const expand = s => s.replace(/%~dp0/gi, () => dir + P.sep)
    .replace(/%~?([1-9])/g, (_, n) => argv[n - 1] == null ? '' : String(argv[n - 1]))
    .replace(/%(\w+)%/g, (m, n) => { const k = n.toUpperCase(); return k === 'CD' ? cwd : k in env ? env[k] : m; });
  const native = s => P.sep === '/' ? s.replace(/\\/g, '/') : s;
  const full = s => P.resolve(cwd, native(s));
  const set = l => {
    let m = l.match(/^set\s+"(\w+)=(.*)"$/i) || l.match(/^set\s+(\w+)=(.*)$/i);
    if (m) { env[m[1].toUpperCase()] = m[2]; return; }
    m = l.match(/^set\s+\/p\s+"?(\w+)=/i);
    if (m && argv[0] != null) env[m[1].toUpperCase()] = String(argv[0]);
  };
  for (const raw of text.split(/\r?\n/)) {
    let l = raw.trim().replace(/^@/, '');
    if (!l || /^(rem\b|::|:|for\b)/i.test(l)) continue;
    l = expand(l);
    let m = l.match(/^if\s+(not\s+)?"([^"]*)"\s*==\s*"([^"]*)"\s+(set\s.*)$/i);
    if (m) { if ((m[2] === m[3]) !== !!m[1]) set(m[4]); continue; }
    m = l.match(/^if\s+(not\s+)?defined\s+(\w+)\s+(set\s.*)$/i);
    if (m) { if (!!env[m[2].toUpperCase()] !== !!m[1]) set(m[3]); continue; }
    if (/^set\s/i.test(l)) { set(l); continue; }
    m = l.match(/^cd\s+\/d\s+"?([^"]+)"?$/i);
    if (m) { cwd = full(m[1]); continue; }
    if (/^node\s/i.test(l) || /^"[^"]*python\.exe"\s/i.test(l)) {
      const w = (l.match(/"[^"]*"|[^\s"]+/g) || []).map(x => x.replace(/^"|"$/g, ''));
      // a full path with .. in it (from %~dp0..) is written out; everything else stays as it is in the file
      const tidy = x => P.isAbsolute(native(x)) ? P.normalize(native(x)) : native(x);
      out.push({ exe: tidy(w[0]), args: w.slice(1).map(tidy), cwd, env: { ...env } });
    }
  }
  return out;
}

const CMD = { games: 'stall-hunt.cmd', bench: 'court-bench.cmd', learn: 'court-night.cmd', setup: 'court-setup.cmd' };
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch (_) { return null; } };

// M148: how many games at once. Calm is a third of the PC's threads (the .cmd by itself works out the same), full all of them but one.
const PACES = ['calm', 'full'];
const procsFor = (pace, threads) => Math.max(1, pace === 'full' ? threads - 1 : Math.floor(threads / 3));

// The command a button runs: its .cmd's last program that plays or learns, the hours and the games at once put in, `--update` taken out. null if the file is not there or cannot be read.
function commandFor(root, id, hours, P = path, text = read(path.join(root, 'tools', CMD[id])), procs = null) {
  if (text == null) return null;
  const c = readCmd(text, P.join(root, 'tools'), hours == null ? [] : [hours], P).filter(x => !x.args.includes('-c') && !/stall-hunt-sum\.js$/.test(x.args[0])).pop(); // not a check, nor the games' summary (go() makes it itself)
  if (!c) return null;
  const args = c.args.filter(a => a !== '--update'), i = args.indexOf('--hours'), n = args.indexOf('--procs');
  if (i >= 0 && hours != null) args[i + 1] = String(hours);
  if (n >= 0 && procs != null) args[n + 1] = String(procs);
  return { ...c, args, hours: i >= 0 ? Number(args[i + 1]) || 8 : null };
}

/* ---------------- words ---------------- */

const n0 = n => Number(n).toLocaleString('en-US');
const some = (n, one, many) => n0(n) + ' ' + (n === 1 ? one : many);
const mins = m => { m = Math.max(0, Math.round(m)); return m < 1 ? 'under a minute' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); };
const when = t => { const d = new Date(t), p = x => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
const lastLines = (log, n) => log.split(/[\r\n]+/).map(s => s.trim()).filter(Boolean).slice(-n).join(' · ').slice(0, 300);

const TITLE = { games: 'Play games', bench: 'Graphics card test', learn: 'Learning night' };
const WHAT = {
  games: 'The bots play full 5v5 games, for the next learning. Calm runs cooler and leaves most of the PC free; Full uses nearly all of it.',
  bench: 'How fast your graphics card plays the small court. About four minutes; close other games first.',
  learn: 'The bots learn on your graphics card, from points alone.',
};

/* ---------------- the runs ---------------- */

// env: { root, win, version(), update() -> { ok, restart, message }, startJob, stopJob, job(name), others() -> title or null, keepAwake(on) }
function makeRuns(E) {
  const { root } = E, DIR = path.join(root, 'stall-runs'), STORE = path.join(DIR, 'launcher.json'), LATEST = path.join(DIR, 'latest.txt');
  const COURT = path.join(root, 'tools', 'court'), READY = path.join(COURT, '.python', 'ready.txt');
  // The tests' setting (launcher/runs-test.js): a JSON file that shortens the runs and stands in for what only Windows has.
  const TEST = process.env.ZBALL_RUNS_TEST ? JSON.parse(fs.readFileSync(process.env.ZBALL_RUNS_TEST, 'utf8')) : {};

  let store = { last: {} };
  try { store = { last: {}, ...JSON.parse(fs.readFileSync(STORE, 'utf8')) }; } catch (_) { /* first time */ }
  const save = () => { try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(STORE + '.tmp', JSON.stringify(store, null, 1)); fs.renameSync(STORE + '.tmp', STORE); } catch (e) { console.error('Could not write ' + STORE + ': ' + e.message); } };

  let cur = null; // { run, hours, procs, phase: 'update'|'setup'|'run'|'sum', started, job, note, stop, count }

  const threads = TEST.threads || os.cpus().length, pace = () => PACES.includes(store.pace) ? store.pace : 'calm';

  const config = () => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'runs.json'), 'utf8')); } catch (_) { return {}; } };
  const notYet = id => id === 'learn' && config().learn !== 'ready' ? 'Not yet: ' + (config().learnWaitsFor || 'waiting for Claude') + '.' : null;

  // The first-time setup of the fast court, in the words and sizes court-setup.cmd itself gives.
  function setupText(id) {
    if (id === 'games' || fs.existsSync(READY)) return null;
    const t = read(path.join(root, 'tools', CMD.setup)) || '', get = (t.match(/Download: about ([\d.]+ GB)/) || [])[1], disk = (t.match(/On the disk: about ([\d.]+ GB)/) || [])[1], free = (t.match(/and ([\d.]+ GB) free/) || [])[1];
    return { size: get || 'a few GB', text: 'The first time, this downloads ' + (get || 'a few GB') + ' (its own Python and PyTorch)' + (disk ? ', which take ' + disk + ' on the disk' : '') + (free ? ' and need ' + free + ' free while installing' : '') + '. Then it goes on by itself.' };
  }

  /* counting the games of this run: each finished game is a line in games-N.jsonl; only what was added since the start counts */
  const gameFiles = dir => { try { return fs.readdirSync(dir).filter(f => /^games-\d+\.jsonl$/.test(f)); } catch (_) { return []; } };
  function openCount(folder) {
    const at = {}; for (const f of gameFiles(path.join(root, folder))) at[f] = fs.statSync(path.join(root, folder, f)).size;
    return { folder, at, games: 0, frozen: 0, errors: 0, from: null, last: null };
  }
  function count(c) {
    for (const f of gameFiles(path.join(root, c.folder))) {
      const file = path.join(root, c.folder, f), from = c.at[f] || 0, size = fs.statSync(file).size;
      if (size <= from) continue;
      const b = Buffer.alloc(size - from), fd = fs.openSync(file, 'r'); let got;
      try { got = fs.readSync(fd, b, 0, b.length, from); } finally { fs.closeSync(fd); }
      const end = b.lastIndexOf(10, got - 1) + 1; if (!end) continue; // half a line: next time
      c.at[f] = from + end;
      for (const l of b.toString('utf8', 0, end).split('\n')) {
        if (!l) continue;
        let g; try { g = JSON.parse(l); } catch (_) { c.errors++; continue; }
        if (g.error) c.errors++; else { c.games++; c.last = Math.max(c.last || 0, Date.parse(g.t) || 0); if (g.frozen != null) c.frozen++; }
      }
    }
    return c;
  }
  // Games an hour: from when the hunt has played its check games (two at once, not counted) to the last game that ended. Two rounds of games first, or the number is only noise.
  const rateText = (c, procs) => c.from && c.last > c.from && c.games >= 2 * procs ? n0(Math.round(c.games / (c.last - c.from) * 3600e3)) + ' games an hour' : 'games an hour: too early to say';
  const countText = c => some(c.games, 'game', 'games') + ', ' + n0(c.frozen) + ' frozen, ' + some(c.errors, 'error', 'errors');

  /* one plain line: how it is going */
  function going() {
    const log = (E.job(cur.job) || {}).log || '', ran = (Date.now() - cur.started) / 60e3;
    if (cur.stop) return 'Stopping…';
    if (cur.phase === 'update') return 'Getting the newest version first…';
    if (cur.phase === 'setup') return 'First-time setup: downloading and installing, ' + mins(ran) + ' so far. This can take a while.';
    if (cur.phase === 'sum') return 'Finished playing, adding it up…';
    const left = cur.hours ? cur.hours * 60 - ran : null, time = left == null ? mins(ran) + ' so far' : left > 0.5 ? mins(left) + ' left' : 'finishing the last ones';
    if (cur.run === 'games') {
      const at = ' · ' + n0(cur.procs) + ' at once';
      if (!cur.count) return time + at + ' · starting…';
      if (Date.now() - (cur.counted || 0) > 4000) { cur.counted = Date.now(); try { count(cur.count); } catch (_) { /* a file in use: next time */ } }
      return time + at + ' · ' + rateText(cur.count, cur.procs) + ' · ' + countText(cur.count);
    }
    if (cur.run === 'bench') {
      const r = [...log.matchAll(/run (\d+): ([\d,]+) possessions a second/g)].pop(), of = (log.match(/(\d+) runs of/) || [])[1] || 3;
      return r ? 'Run ' + r[1] + ' of ' + of + ' done: ' + r[2] + ' possessions a second' : 'Testing, ' + mins(ran) + ' so far…';
    }
    return time + (log.includes('\n') ? ' · ' + lastLines(log.slice(log.indexOf('\n') + 1), 1) : '');
  }

  /* the answer when it has ended */
  function answer(how, log) {
    if (cur.run === 'games') {
      if (cur.count) { try { count(cur.count); } catch (_) { /* what was counted so far */ } }
      const c = cur.count, t = c ? countText(c) : 'no game was played';
      if (how === 'failed') return t + '. It broke off: ' + lastLines(log.replace(/\nEnded with code.*\s*$/, ''), 1);
      return t;
    }
    if (how === 'stopped') return cur.run === 'bench' ? 'no answer: it has to run to the end' : lastLines(log.replace(/\nStopped\.\s*$/, ''), 1) || 'nothing yet';
    const tail = log.replace(/\n(Finished\.|Ended with code.*)\s*$/, '');
    if (how === 'failed') return 'It broke off: ' + lastLines(tail, 2);
    if (cur.run === 'bench') {
      const m = log.match(/^([\d,]+) possessions a second, the lowest of (\d+): ([\d,]+) times last night \((\d+) a second\)\. (.*), ([\d,]+) games at once/m);
      if (m) return m[1] + ' possessions a second on ' + m[5] + ' (the lowest of ' + m[2] + ' runs), ' + m[3] + ' times the real game' + (/^No graphics card/m.test(log) ? '. It found no graphics card it can use, so this is the plain processor' : '');
    }
    return lastLines(tail, 2);
  }

  function end(how, text, folder) {
    const c = cur, at = Date.now(); cur = null; delete store.current; delete store.pending;
    const full = text + (c.note ? '. ' + c.note : '');
    store.last[c.run] = { how, at, ran: at - c.started, answer: full, folder: folder || '', version: c.version || '' };
    save();
    const line = [when(at), TITLE[c.run], how, folder || '-', (c.hours ? c.hours + ' h asked, ' : '') + 'ran ' + mins((at - c.started) / 60e3) + ', version ' + (c.version || '?'), full].map(s => String(s).replace(/[\r\n|]+/g, ' ')).join(' | ');
    try { fs.appendFileSync(LATEST, line + '\n'); } catch (e) { console.error('Could not write ' + LATEST + ': ' + e.message); }
    E.keepAwake(false);
    console.log(TITLE[c.run] + ' ' + how + ': ' + full); E.title(null);
  }

  // Run one program as a job and wait for it: { how, log }
  const job = (name, title, c, onData) => new Promise((res, rej) => {
    cur.job = name;
    const env = {}; // an empty `set "NAME="` in a .cmd takes the variable away
    for (const [k, v] of Object.entries(process.env)) if (!(k.toUpperCase() in c.env)) env[k] = v;
    for (const [k, v] of Object.entries(c.env)) if (v !== '') env[k] = v;
    env.PYTHONUNBUFFERED = '1'; // its lines come as they are printed
    try { E.startJob(name, title, c.exe, c.args, { direct: true, cwd: c.cwd, env, onData, onExit: j => res({ how: j.state === 'done' ? 'ended' : j.state, log: j.log }) }); } catch (e) { rej(e); }
  });

  async function go() {
    const { run, hours } = cur;
    const no = notYet(run); if (no) throw new Error(no);
    if (setupText(run)) {
      cur.phase = 'setup'; cur.started = Date.now();
      const s = TEST.setup || (E.win && ['cmd.exe', ['/d', '/c', CMD.setup]]);
      if (!s) throw new Error('The first-time setup only runs on Windows.');
      // its "press a key" lines are answered by the empty input every job has
      const r = await job('run-setup', 'First-time setup', { exe: s[0], args: s[1], cwd: path.join(root, 'tools'), env: {} });
      if (cur.stop || r.how === 'stopped') return end('stopped', 'Stopped during the first-time setup; the next start goes on with it');
      if (r.how !== 'ended' || !fs.existsSync(READY)) {
        const m = r.log.match(/The step that failed: .*/) || r.log.match(/Everything is here, but .*?\./);
        return end('failed', 'The first-time setup did not finish. ' + (m ? m[0].trim() : lastLines(r.log, 2)));
      }
    }
    if (run === 'games') cur.procs = procsFor(pace(), threads);
    const c = commandFor(root, run, hours, undefined, undefined, cur.procs);
    if (!c) throw new Error('Could not read tools/' + CMD[run] + '.');
    if (c.exe === 'node') c.exe = process.execPath; else if (TEST.python) c.exe = TEST.python;
    c.args = c.args.concat((TEST.args || {})[run] || []);
    const o = c.args.indexOf('--out'); let folder = o >= 0 ? path.relative(root, path.resolve(c.cwd, c.args[o + 1])) : run === 'games' ? '' : path.relative(root, c.cwd);
    cur.phase = 'run'; cur.started = Date.now(); cur.hours = c.hours; cur.folder = folder; cur.version = await E.version();
    if (cur.stop) return end('stopped', 'Stopped before it began');
    const keep = () => { store.current = { run, hours: cur.hours, started: cur.started, folder, version: cur.version, note: cur.note, count: cur.count }; save(); };
    keep();
    const r = await job('run-' + run, TITLE[run], c, log => {
      if (run !== 'games') return;
      const m = !cur.count && log.match(/results in (.+?)\r?\n/); if (m) { folder = cur.folder = m[1]; cur.count = openCount(folder); keep(); }
      if (cur.count && !cur.count.from && log.includes('disk estimate:')) cur.count.from = Date.now(); // stall-hunt.js says this when its check games are over, behind its counting line (no line break)
    });
    if (run === 'games' && r.how === 'ended') { // what the .cmd does at its end too; kept where stall-hunt-summary.cmd keeps it
      cur.phase = 'sum';
      const s = await job('run-sum', 'Summary of the games', { exe: process.execPath, args: [path.join('tools', 'stall-hunt-sum.js'), folder], cwd: root, env: {} });
      if (s.how === 'ended') try { fs.writeFileSync(path.join(root, folder, 'summary.txt'), s.log.replace(/^> .*\n/, '').replace(/\nFinished\.\n$/, '')); } catch (_) { /* the games are there */ }
    }
    if (cur) end(r.how, answer(r.how, r.log), folder);
  }
  const begin = () => { go().catch(e => { if (cur) end('failed', e.message); }); };

  return {
    busy: () => cur ? TITLE[cur.run] : null,

    // Calm or full, kept as soon as it is chosen; a run going on is not touched.
    setPace(p) { if (!PACES.includes(p)) throw new Error('No such choice.'); store.pace = p; save(); },

    start(id, hours, setupOk, p) {
      if (!TITLE[id]) throw new Error('No such run.');
      if (cur) throw new Error(TITLE[cur.run] + ' is running, and only one run goes at a time. ' + TITLE[id] + ' can start when it has ended, or when you stop it.');
      const other = E.others(); if (other) throw new Error(other + ' is running and uses the PC too. Stop it first, then start ' + TITLE[id] + '.');
      const no = notYet(id); if (no) throw new Error(TITLE[id] + ': ' + no);
      const c = commandFor(root, id); if (!c) throw new Error(TITLE[id] + ' is not in this copy of ZBall yet. Try Update.');
      const need = setupText(id); if (need && !setupOk) throw new Error(need.text);
      const h = c.hours == null ? null : TEST.hours || Math.min(24, Math.max(1, Math.round(Number(hours)) || c.hours));
      cur = { run: id, hours: h, phase: 'update', started: Date.now() };
      const mine = cur;
      if (id === 'games' && PACES.includes(p)) store.pace = p;
      store.pending = { run: id, hours: h, at: Date.now() }; save();
      E.keepAwake(true); E.title(TITLE[id]);
      E.update().catch(e => ({ ok: false, message: e.message })).then(u => {
        if (cur !== mine) return; // stopped meanwhile
        if (u.restart) { store.pending.at = Date.now(); save(); return; } // the new launcher starts it (resume)
        delete store.pending; save();
        if (!u.ok) { if (u.broken) return end('failed', 'Not started: ' + u.message); cur.note = 'It could not update first, so it ran on the version already here'; }
        begin();
      });
    },

    // At the launcher's start: a run that was asked for just before the launcher updated itself starts now, once; one the launcher was closed on is put down as stopped.
    resume() {
      const p = store.pending, c = store.current;
      if (c) { cur = { ...c }; end('stopped', answer('stopped', '') + ' (the launcher was closed)', c.folder); }
      if (!p) return;
      delete store.pending; save();
      if (cur || !TITLE[p.run] || Date.now() - p.at > 10 * 60e3) return;
      cur = { run: p.run, hours: p.hours, phase: 'update', started: Date.now() };
      E.keepAwake(true); E.title(TITLE[p.run]);
      begin();
    },

    stop() {
      if (!cur || cur.stop) return false;
      if (cur.phase === 'update') { end('stopped', 'Stopped before it began'); return true; }
      cur.stop = true; E.stopJob(cur.job); return true;
    },

    // The launcher is closing: write down what there is, at once.
    closing(restart) {
      if (!cur || restart) return;
      const j = E.job(cur.job);
      end('stopped', cur.phase === 'run' ? answer('stopped', j ? j.log : '') + ' (the launcher was closed)' : 'Stopped: the launcher was closed', cur.folder);
    },

    state() {
      const other = E.others();
      return {
        current: cur && { run: cur.run, line: going(), stopping: !!cur.stop },
        rows: Object.keys(TITLE).map(id => {
          const c = commandFor(root, id); if (!c) return null;
          const L = store.last[id], need = setupText(id), hours = c.hours == null ? null : id === 'games' ? [1, 2, 8] : [...new Set([1, 2, 4, 8, c.hours])].sort((a, b) => a - b);
          return {
            id, title: TITLE[id], what: WHAT[id], hours, hour: id === 'games' ? 1 : c.hours,
            paces: id === 'games' ? PACES.map(p => ({ id: p, title: p === 'full' ? 'Full' : 'Calm', procs: procsFor(p, threads) })) : null, pace: pace(), notYet: notYet(id),
            setup: need && need.text, setupSize: need && need.size,
            waits: cur && cur.run !== id ? 'Waits for ' + TITLE[cur.run] + ': one run at a time.' : !cur && other ? 'Waits for ' + other + '.' : null,
            last: L && { how: L.how, when: when(L.at), ran: mins(L.ran / 60e3), answer: L.answer },
          };
        }).filter(Boolean),
      };
    },
  };
}

module.exports = { makeRuns, readCmd, commandFor, procsFor, CMD };
