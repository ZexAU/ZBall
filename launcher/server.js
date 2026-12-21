// launcher/server.js: the ZBall launcher (docs/launcher.md). Double-click ZBall.cmd, or `npm run launcher`.
//
// A small local web app on http://localhost:8770 with one button for each thing you do with ZBall: play, update,
// tune the bots overnight, export them, run sims, open the stats dashboard and the board. It also serves the game
// itself, so "Play" needs no other server. Plain Node, no packages, so it runs before `npm install` has.
//
// Only this PC can reach it (it listens on 127.0.0.1). Every action is a fixed command: nothing a page sends is run
// as typed.
//
// Options: --port N (default 8770), --no-open (don't open a window), --no-update (don't update on start).
// Exit code 3 asks ZBall.cmd to start it again: an update changed the launcher itself.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { spawn, execFile } = require('child_process');
const { makeRuns } = require('./runs.js');

const ROOT = path.resolve(__dirname, '..');
const UI = __dirname;
const WIN = process.platform === 'win32';
const RESTART_CODE = 3;
const LINKS = {
  online: 'https://zexau.github.io/ZBall/',
  board: 'https://github.com/zexau/zball/issues/82',
  repo: 'https://github.com/zexau/zball',
  stats: 'http://localhost:8790/', // npm run stats (tools/stats)
};

function parseArgs(argv) {
  const o = { port: Number(process.env.ZBALL_LAUNCHER_PORT) || 8770, open: true, update: true };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--port') o.port = Number(argv[++i]);
    else if (argv[i] === '--no-open') o.open = false;
    else if (argv[i] === '--no-update') o.update = false;
  }
  return o;
}
const OPTS = parseArgs(process.argv.slice(2));
const URL_BASE = 'http://localhost:' + OPTS.port;

/* ---------------- package.json scripts ---------------- */

function scripts() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).scripts || {}; } catch (_) { return {}; }
}

/* ---------------- jobs: one child process each, output kept for the page ---------------- */

const MAX_LOG = 400000; // characters of output kept per job
const jobs = {}; // name -> { name, title, state: 'running'|'done'|'failed'|'stopped', code, started, ended, log, proc, seq }
let jobSeq = 0;

function jobView(j) {
  return { name: j.name, title: j.title, state: j.state, code: j.code, started: j.started, ended: j.ended, seq: j.seq, size: j.log.length };
}
function append(j, text) {
  j.log += text;
  if (j.log.length > MAX_LOG) j.log = '…(older output trimmed)\n' + j.log.slice(j.log.length - MAX_LOG * 0.8);
}
function running(name) { return jobs[name] && jobs[name].state === 'running'; }
function anyRunning(except) { return Object.values(jobs).some(j => j.state === 'running' && j.name !== except); }

// Start `cmd args` as job `name`. On Windows the command goes through cmd.exe, which npm.cmd needs; every argument is
// checked against SAFE first, so nothing reaches the shell that could be read as more than one word.
const SAFE = /^[\w.,=:@\/\\+-]+$/;
function startJob(name, title, cmd, args, opts = {}) {
  if (running(name)) throw new Error(title + ' is already running.');
  if (!opts.direct) for (const a of [cmd, ...args]) if (!SAFE.test(a)) throw new Error('Refused an unsafe argument: ' + a);
  const j = { name, title, state: 'running', code: null, started: Date.now(), ended: null, log: '', proc: null, seq: ++jobSeq };
  jobs[name] = j;
  append(j, '> ' + [cmd, ...args].join(' ') + '\n');
  // opts.direct (runs.js): a program started by itself, without cmd.exe, with no input; its own folder and environment
  const proc = spawn(cmd, args, { cwd: opts.cwd || ROOT, shell: WIN && !opts.direct, windowsHide: true, env: { ...(opts.env || process.env), FORCE_COLOR: '0' }, detached: !WIN, stdio: [opts.direct ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
  j.proc = proc;
  proc.stdout.on('data', d => { append(j, d.toString()); if (opts.onData) opts.onData(j.log); });
  proc.stderr.on('data', d => append(j, d.toString()));
  proc.on('error', e => { append(j, '\n' + e.message + '\n'); });
  proc.on('close', code => {
    j.code = code; j.ended = Date.now(); j.proc = null;
    if (j.state === 'running') j.state = code === 0 ? 'done' : 'failed';
    append(j, '\n' + (j.state === 'stopped' ? 'Stopped.' : code === 0 ? 'Finished.' : 'Ended with code ' + code + '.') + '\n');
    if (opts.onExit) opts.onExit(j);
  });
  return j;
}
function npmJob(name, title, script, extra = [], opts) {
  if (!scripts()[script]) throw new Error('This copy of ZBall has no "' + script + '" command yet. Try Update.');
  return startJob(name, title, WIN ? 'npm.cmd' : 'npm', ['run', script, ...(extra.length ? ['--', ...extra] : [])], opts);
}
// Stop a job and everything it started (npm starts node, which starts workers).
function stopJob(name) {
  const j = jobs[name];
  if (!j || j.state !== 'running' || !j.proc) return false;
  j.state = 'stopped';
  const pid = j.proc.pid;
  if (WIN) execFile('taskkill', ['/pid', String(pid), '/T', '/F'], () => {});
  else { try { process.kill(-pid, 'SIGTERM'); } catch (_) { try { j.proc.kill('SIGTERM'); } catch (_) { /* gone */ } } }
  return true;
}

/* ---------------- keep the PC awake while the bots tune ---------------- */

// Windows sleeps an idle PC, which would stop a night's tuning. While a tuning job runs, a hidden PowerShell asks
// Windows to stay awake (SetThreadExecutionState, no admin needed); the screen may still turn off. It ends with the job.
// Training and a run (runs.js) each ask for it; it lasts until neither does.
let awake = null;
const awakeFor = new Set();
function keepAwake(want, who = 'tune') {
  if (want) awakeFor.add(who); else awakeFor.delete(who);
  const on = awakeFor.size > 0;
  if (!WIN) return;
  if (on && !awake) {
    const ps = "$s=Add-Type -PassThru -Name A -Namespace Z -MemberDefinition '[DllImport(\"kernel32.dll\")] public static extern uint SetThreadExecutionState(uint f);';" +
      '$s::SetThreadExecutionState([uint32]2147483649) | Out-Null; while ($true) { Start-Sleep 60 }';
    awake = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', ps], { windowsHide: true, stdio: 'ignore' });
    awake.on('close', () => { awake = null; });
  } else if (!on && awake) {
    try { awake.kill(); } catch (_) { /* gone */ }
    awake = null;
  }
}

/* ---------------- tuning progress, read from tune-runs/<profile>/state.json ---------------- */

function tuneProgress() {
  const dir = path.join(ROOT, 'tune-runs');
  const out = [];
  let names = [];
  try { names = fs.readdirSync(dir).filter(n => fs.existsSync(path.join(dir, n, 'state.json'))); } catch (_) { return out; }
  for (const n of names) {
    try {
      const f = path.join(dir, n, 'state.json');
      const st = JSON.parse(fs.readFileSync(f, 'utf8'));
      out.push({
        profile: n,
        generation: st.es && st.es.gen,
        games: st.gamesPlayed,
        start: st.baseline ? st.baseline.fitness : null,
        best: st.best && st.best.gen ? st.best.fitness : null,
        bestGen: st.best ? st.best.gen : 0,
        saved: fs.statSync(f).mtimeMs,
      });
    } catch (_) { /* a half-written file: next time */ }
  }
  return out;
}

// True when src/botprofiles.js here differs from the committed one: trained bots are in this PC's game.
const PROFILES_FILE = 'src/botprofiles.js';
let botsCache = { t: 0, v: false };
function botsChangedHere() {
  if (Date.now() - botsCache.t < 5000) return botsCache.v;
  botsCache.t = Date.now();
  execFile('git', ['status', '--porcelain', '--', PROFILES_FILE], { cwd: ROOT, windowsHide: true }, (err, out) => { botsCache.v = !err && String(out).trim() !== ''; });
  return botsCache.v;
}

/* ---------------- update: git + npm install, without ever losing anything ---------------- */

function git(args) {
  return new Promise(resolve => execFile('git', args, { cwd: ROOT, windowsHide: true, maxBuffer: 1 << 24 }, (err, stdout, stderr) =>
    resolve({ ok: !err, out: String(stdout).replace(/\s+$/, ''), err: String(stderr).trim() || (err && err.message) || '' })));
}
function hashFile(f) { try { return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); } catch (_) { return null; } }
const STAMP = path.join(ROOT, 'node_modules', '.zball-installed');
function needsInstall() {
  if (!fs.existsSync(path.join(ROOT, 'node_modules'))) return true;
  const want = hashFile(path.join(ROOT, 'package-lock.json')) || hashFile(path.join(ROOT, 'package.json'));
  let have = null; try { have = fs.readFileSync(STAMP, 'utf8').trim(); } catch (_) { /* never stamped */ }
  return want !== have;
}
function stampInstall() {
  try { fs.writeFileSync(STAMP, (hashFile(path.join(ROOT, 'package-lock.json')) || hashFile(path.join(ROOT, 'package.json'))) + '\n'); } catch (_) { /* fine */ }
}

let updateInfo = { checked: null, behind: null, head: null, message: null, restart: false };

async function checkForUpdate() {
  const f = await git(['fetch', '--quiet', 'origin', 'main']);
  const head = await git(['rev-parse', '--short', 'HEAD']);
  if (!head.ok) head.out = null;
  const behind = f.ok ? await git(['rev-list', '--count', 'HEAD..origin/main']) : { ok: false };
  updateInfo = { ...updateInfo, checked: Date.now(), head: head.out, behind: behind.ok ? Number(behind.out) : null, message: f.ok ? null : 'Could not reach GitHub: ' + f.err };
  return updateInfo;
}

// Bring this folder to the latest main. Anything changed here first is kept: changed files are copied to
// launcher-backups/<time>/, and commits made here stay on a branch named backup/<time>. Then npm install if the
// packages changed. Runs as the "update" job so its steps show on the page.
let updating = null; // the update going on: { ok, restart, broken, message } when it ends
function runUpdate(forRun) {
  if (running('update')) throw new Error('Already updating.');
  const busy = forRun ? [] : Object.values(jobs).filter(j => j.state === 'running').map(j => j.title);
  if (!forRun && runs.busy() && !busy.includes(runs.busy())) busy.push(runs.busy());
  if (busy.length) throw new Error('Stop what is running first (' + busy.join(', ') + '): updating changes the files it is using.');
  return (updating = doUpdate());
}
async function doUpdate() {
  const j = { name: 'update', title: 'Update', state: 'running', code: null, started: Date.now(), ended: null, log: '', proc: null, seq: ++jobSeq };
  jobs.update = j;
  const say = s => append(j, s + '\n');
  const finish = (ok, msg, broken) => { if (msg) say(msg); j.state = ok ? 'done' : 'failed'; j.code = ok ? 0 : 1; j.ended = Date.now(); return { ok, restart: !!updateInfo.restart, broken: !!broken, message: msg }; };
  try {
    say('Checking GitHub for a newer ZBall…');
    const f = await git(['fetch', 'origin', 'main']);
    if (!f.ok) return finish(false, 'Could not reach GitHub, so nothing changed. Check the internet connection and try again.\n' + f.err);
    const before = (await git(['rev-parse', 'HEAD'])).out;
    const target = (await git(['rev-parse', 'origin/main'])).out;
    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);

    // Files changed in this folder (say, src/botprofiles.js after Export): copy them somewhere safe first.
    const st = await git(['status', '--porcelain', '--untracked-files=no']);
    const changed = st.out ? st.out.split('\n').map(l => l.slice(3).replace(/^.* -> /, '').replace(/^"|"$/g, '')).filter(Boolean) : [];
    if (changed.length) {
      const dest = path.join(ROOT, 'launcher-backups', stamp);
      for (const rel of changed) {
        const src = path.join(ROOT, rel);
        if (!fs.existsSync(src)) continue;
        fs.mkdirSync(path.dirname(path.join(dest, rel)), { recursive: true });
        fs.copyFileSync(src, path.join(dest, rel));
      }
      say('Kept a copy of ' + changed.length + ' changed file(s) in ' + path.relative(ROOT, dest) + ' (' + changed.join(', ') + ').');
    }
    // Commits made here that main doesn't have: keep them on a branch.
    const ahead = await git(['rev-list', '--count', 'origin/main..HEAD']);
    if (ahead.ok && Number(ahead.out) > 0) {
      await git(['branch', 'backup/' + stamp, 'HEAD']);
      say('Kept ' + ahead.out + ' local commit(s) on the branch backup/' + stamp + '.');
    }
    const keepBots = changed.includes(PROFILES_FILE) && (await git(['diff', '--quiet', 'HEAD', 'origin/main', '--', PROFILES_FILE])).ok
      ? fs.readFileSync(path.join(ROOT, PROFILES_FILE)) : null;
    const co = await git(['checkout', '-f', '-B', 'main', 'origin/main']);
    if (!co.ok) return finish(false, 'Git could not switch to the latest version:\n' + co.err);
    await git(['branch', '--set-upstream-to=origin/main', 'main']);
    if (keepBots) { fs.writeFileSync(path.join(ROOT, PROFILES_FILE), keepBots); say('Kept the bots you trained here in your game (' + PROFILES_FILE + ').'); }
    else if (changed.includes(PROFILES_FILE)) say('The game\'s bots were updated on GitHub, so the newest ones are in use; the ones trained here are in the copy above.');

    if (before === target) say('Already up to date.');
    else {
      const log = await git(['log', '--oneline', '--no-decorate', '--no-merges', before + '..' + target]);
      const lines = log.out ? log.out.split('\n') : [];
      say('Updated: ' + lines.length + ' new change(s).');
      for (const l of lines.slice(0, 15)) say('  ' + l.replace(/^\w+ /, ''));
      if (lines.length > 15) say('  …and ' + (lines.length - 15) + ' more.');
    }

    if (needsInstall()) {
      say('\nInstalling packages (npm install)…');
      const code = await new Promise(resolve => {
        const p = spawn(WIN ? 'npm.cmd' : 'npm', ['install', '--no-audit', '--no-fund', '--no-update-notifier'], { cwd: ROOT, shell: WIN, windowsHide: true });
        j.proc = p;
        p.stdout.on('data', d => append(j, d.toString()));
        p.stderr.on('data', d => append(j, d.toString()));
        p.on('error', e => { say(e.message); resolve(1); });
        p.on('close', resolve);
      });
      j.proc = null;
      if (code !== 0) return finish(false, 'npm install failed (code ' + code + '). The code is updated; try Update again.', true);
      stampInstall();
    }

    // Changed by this update, or by something else since this launcher started (stall-hunt.cmd updates the folder too).
    const launcherChanged = launcherHash() !== STARTED_AS || (before !== target && (await git(['diff', '--name-only', before, target, '--', 'launcher', 'ZBall.cmd'])).out !== '');
    await checkForUpdate();
    if (launcherChanged) {
      updateInfo.restart = true;
      setTimeout(() => shutdown(RESTART_CODE), 800);
      return finish(true, '\nThe launcher itself changed, so it is restarting…');
    }
    return finish(true, '\nDone. ZBall is up to date.');
  } catch (e) {
    return finish(false, 'Update failed: ' + (e.stack || e));
  }
}

// The launcher's own program files, as they are on the disk.
function launcherHash() { return ['server.js', 'runs.js'].map(f => hashFile(path.join(UI, f))).join(); }
const STARTED_AS = launcherHash();

/* ---------------- runs for Claude (runs.js) ---------------- */

const runs = makeRuns({
  root: ROOT, win: WIN, startJob, stopJob, job: n => jobs[n],
  version: async () => (await git(['rev-parse', '--short', 'HEAD'])).out,
  update: async () => running('update') ? updating : runUpdate(true), // the one from opening the launcher counts
  others: () => { const j = Object.values(jobs).find(j => j.state === 'running' && j.name !== 'update' && j.name !== 'stats' && !j.name.startsWith('run-')); return j ? j.title : null; },
  keepAwake: on => keepAwake(on, 'run'),
  // The console window can't ask before it closes, so its title says what closing it would stop.
  title: t => { process.title = t ? 'ZBall: ' + t + ' is running. Closing this window stops it' : 'ZBall launcher'; if (t) console.log(t + ' is running: closing this window stops it. (Closing the ZBall window does not.)'); },
});

/* ---------------- actions the page can ask for ---------------- */

const num = (v, lo, hi, def) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def; };
const pick = (v, list, def) => list.includes(v) ? v : def;

const ACTIONS = {
  update: () => { runUpdate().catch(() => {}); },
  'run-start': b => runs.start(String(b.run), b.hours, b.setup === true, b.pace),
  'run-pace': b => runs.setPace(b.pace),
  'run-stop': () => { runs.stop(); },
  'tune-start': b => {
    const hours = num(b.hours, 1, 24, 9);
    const profile = pick(b.profile, ['all', 'balanced', 'gunner', 'slasher'], 'all');
    keepAwake(true);
    // The same run as `npm run tune:overnight`, with the hours and profile picked on the page.
    // When the run ends by itself (its hours are up, or every style is done), the new bots go into the game.
    npmJob('tune', 'Bot training', 'tune', ['--profile', profile, '--hours', String(hours)], { onExit: j => {
      if (j.state === 'done') { try { ACTIONS['tune-export'](); } catch (_) { /* nothing to export */ } }
      if (!running('tune-export')) keepAwake(false);
    } });
  },
  'tune-status': () => npmJob('tune-status', 'Tuning status', 'tune', ['--status']),
  'tune-export': () => {
    if (running('tune')) throw new Error('Stop the tuning first: Export uses every core too.');
    keepAwake(true);
    npmJob('tune-export', 'Use the new bots', 'tune:export', [], { onExit: () => { if (!running('tune')) keepAwake(false); } });
  },
  sim: b => {
    const kind = pick(b.kind, ['drill', 'half', 'full'], 'drill');
    const args = ['--matches', String(num(b.matches, 1, 100000, 100))];
    if (kind !== 'drill') args.push('--rules', kind);
    if (b.minutes) args.push('--minutes', String(num(b.minutes, 1, 48, 10)));
    args.push('--defender', pick(b.defender, ['small', 'average', 'big', 'elite', 'off'], 'average'));
    npmJob('sim', 'Sim', 'sim', args);
  },
  stats: () => npmJob('stats', 'Stats dashboard', 'stats'),
  script: b => {
    // Any other npm command, from "More": the name has to be one of package.json's scripts.
    const s = String(b.script || '');
    if (!scripts()[s] || ['serve', 'launcher'].includes(s)) throw new Error('No such command: ' + s);
    npmJob('script:' + s, 'npm run ' + s, s);
  },
  'open-folder': b => {
    const rel = pick(b.folder, ['.', 'tune-runs', 'src', 'launcher-backups', 'stats'], '.');
    const dir = path.join(ROOT, rel);
    fs.mkdirSync(dir, { recursive: true });
    openPath(dir);
  },
  quit: () => { setTimeout(() => shutdown(0), 300); },
};

/* ---------------- opening windows ---------------- */

function edgePath() {
  for (const base of [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA]) {
    if (!base) continue;
    const p = path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe');
    if (fs.existsSync(p)) return p;
  }
  return null;
}
// The launcher opens as its own app window (Edge's app mode, on every Windows PC), else in the default browser.
function openApp(url) {
  if (WIN) {
    const edge = edgePath();
    if (edge) spawn(edge, ['--app=' + url, '--window-size=1100,860'], { detached: true, stdio: 'ignore' }).unref();
    else spawn('cmd', ['/c', 'start', '""', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  } else openPath(url);
}
function openPath(p) {
  const [cmd, args] = WIN ? ['explorer', [p]] : process.platform === 'darwin' ? ['open', [p]] : ['xdg-open', [p]];
  try { spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); } catch (_) { /* no opener */ }
}

/* ---------------- the HTTP server ---------------- */

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function serveFile(res, base, rel) {
  const file = path.resolve(base, '.' + path.posix.normalize('/' + rel));
  if (!file.startsWith(base) || file.split(path.sep).some(p => p === '.git' || p === 'node_modules')) return send(res, 404, 'Not found', 'text/plain');
  let f = file;
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (_) { return send(res, 404, 'Not found', 'text/plain'); }
  fs.readFile(f, (err, data) => err ? send(res, 404, 'Not found', 'text/plain') : send(res, 200, data, TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream'));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > 1e5) { reject(new Error('Too big')); req.destroy(); } });
    req.on('end', () => { try { resolve(s ? JSON.parse(s) : {}); } catch (e) { reject(e); } });
  });
}

function state() {
  const sc = scripts();
  return {
    root: ROOT, platform: process.platform, links: LINKS, update: updateInfo,
    jobs: Object.fromEntries(Object.entries(jobs).map(([k, j]) => [k, jobView(j)])),
    has: { stats: !!sc.stats, tune: !!sc.tune, export: !!sc['tune:export'], sim: !!sc.sim },
    scripts: Object.keys(sc).filter(s => !['serve', 'launcher'].includes(s)),
    tune: tuneProgress(),
    runs: runs.state(),
    botsLocal: botsChangedHere(),
    installed: !needsInstall(),
  };
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, URL_BASE);
  const p = decodeURIComponent(u.pathname);
  try {
    if (p === '/api/ping') return send(res, 200, { zball: true });
    if (p === '/api/state') return send(res, 200, state());
    if (p === '/api/log') {
      const j = jobs[u.searchParams.get('job')];
      if (!j) return send(res, 200, { log: '', from: 0, seq: 0 });
      const from = Number(u.searchParams.get('seq')) === j.seq ? Math.min(Number(u.searchParams.get('from')) || 0, j.log.length) : 0;
      return send(res, 200, { log: j.log.slice(from), from, size: j.log.length, seq: j.seq, state: j.state });
    }
    if (p.startsWith('/api/')) {
      // Actions need POST and a header a plain web page from elsewhere can't send without asking first (CORS), so
      // another site open in the browser can't press these buttons.
      if (req.method !== 'POST' || req.headers['x-zball'] !== '1') return send(res, 403, { error: 'Forbidden' });
      const body = await readBody(req);
      if (p === '/api/run') {
        const a = ACTIONS[body.action];
        if (!a) return send(res, 400, { error: 'Unknown action' });
        await a(body);
        return send(res, 200, { ok: true });
      }
      if (p === '/api/stop') return send(res, 200, { ok: stopJob(String(body.job)) });
      return send(res, 404, { error: 'Not found' });
    }
    if (p === '/launcher' ) { res.writeHead(302, { Location: '/launcher/' }); return res.end(); }
    if (p.startsWith('/launcher/')) return serveFile(res, UI, p.slice('/launcher/'.length));
    // Everything else is the game, served from the repo the way `npm run serve` does.
    return serveFile(res, ROOT, p);
  } catch (e) {
    return send(res, 400, { error: e.message || String(e) });
  }
});

let shuttingDown = false;
function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  runs.closing(code === RESTART_CODE);
  for (const n of Object.keys(jobs)) stopJob(n);
  awakeFor.clear(); keepAwake(false);
  server.close();
  setTimeout(() => process.exit(code), 500);
}
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
process.on('SIGHUP', () => shutdown(0)); // the console window was closed

server.on('error', e => {
  if (e.code !== 'EADDRINUSE') { console.error(e); process.exit(1); }
  // Already running (the shortcut was clicked again): just open its window.
  http.get(URL_BASE + '/api/ping', r => {
    let s = ''; r.on('data', d => { s += d; }); r.on('end', () => {
      if (s.includes('zball')) { console.log('The ZBall launcher is already running: opening it.'); if (OPTS.open) openApp(URL_BASE + '/launcher/'); process.exit(0); }
      console.error('Port ' + OPTS.port + ' is used by another program. Set ZBALL_LAUNCHER_PORT to another number.'); process.exit(1);
    });
  }).on('error', () => { console.error('Port ' + OPTS.port + ' is busy.'); process.exit(1); });
});

server.listen(OPTS.port, '127.0.0.1', () => {
  console.log('ZBall launcher: ' + URL_BASE + '/launcher/  (keep this window open; close it to quit)');
  runs.resume();
  if (OPTS.update && !runs.busy()) runUpdate().catch(() => {});
  else checkForUpdate().catch(() => {});
  if (OPTS.open) openApp(URL_BASE + '/launcher/');
});

module.exports = { ACTIONS, state };
