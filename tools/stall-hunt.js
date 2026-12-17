// stall-hunt.js: the overnight stall hunt (M60). Plays seeded full-court bot games on main's defaults, 2v2 and 5v5 in turn, in several
// processes at once until a time limit, and appends every game (its stalls, WARN lines and any exception) to stall-runs/<date>/ as it
// finishes, so a run cut short keeps what it has. In the morning: node tools/stall-hunt-sum.js stall-runs/<date>.
//
//   node tools/stall-hunt.js [--hours 8] [--procs N] [--sizes 2,5] [--from 1] [--to N] [--out stall-runs/<date>] [--update] [--builds average|default] [--no-repeat]
//
// --procs: processes at once (default: this PC's cores less one, at least 1). Process i plays seeds from + i, from + i + procs, ... so no
// two play the same seed; each seed is played at every size. A game starts only while the time limit has not passed (so the run ends at
// most one game after it). --update: first bring the folder to the latest main as the launcher's Update does (changed files copied to
// launcher-backups/<time>/, local commits kept on backup/<time>, npm install if the packages changed). Each game is one run of
// tools/stall-find.js (--jsonl), so one game that throws does not stop the rest. Close the window (or Ctrl+C) to stop.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const HOURS = +arg('--hours', 8), PROCS = Math.max(1, +arg('--procs', Math.max(1, os.cpus().length - 1))), SIZES = arg('--sizes', '2,5').split(',').map(Number);
const BUILDS = arg('--builds', 'default');   // M73: average = every seat one 75-overall build, the same bot (tools/stall-find.js)
const FROM = +arg('--from', 1), TO = +arg('--to', Infinity), DATE = new Date().toISOString().slice(0, 10);
const OUT = path.resolve(ROOT, arg('--out', path.join('stall-runs', DATE)));

function update() {
  const git = a => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();
  try {
    console.log('Updating from main...');
    git(['fetch', 'origin', 'main']);
    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19), before = git(['rev-parse', 'HEAD']);
    const changed = git(['status', '--porcelain', '--untracked-files=no']).split('\n').filter(Boolean).map(l => l.slice(3).replace(/^.* -> /, '').replace(/^"|"$/g, ''));
    for (const rel of changed) { const src = path.join(ROOT, rel); if (!fs.existsSync(src)) continue; const d = path.join(ROOT, 'launcher-backups', stamp, rel); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(src, d); }
    if (changed.length) console.log('Kept a copy of ' + changed.length + ' changed file(s) in launcher-backups/' + stamp);
    if (+git(['rev-list', '--count', 'origin/main..HEAD']) > 0) { git(['branch', 'backup/' + stamp, 'HEAD']); console.log('Kept local commits on backup/' + stamp); }
    const lockBefore = fs.existsSync(path.join(ROOT, 'package-lock.json')) ? fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8') : '';
    git(['checkout', '-f', '-B', 'main', 'origin/main']);
    const lockAfter = fs.existsSync(path.join(ROOT, 'package-lock.json')) ? fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8') : '';
    if (lockBefore !== lockAfter || !fs.existsSync(path.join(ROOT, 'node_modules'))) { console.log('Installing packages...'); execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--no-audit', '--no-fund'], { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' }); }
    console.log('Now at ' + git(['log', '-1', '--format=%h %s']).slice(0, 100) + (before === git(['rev-parse', 'HEAD']) ? ' (already up to date)' : ''));
  } catch (e) { console.log('Update failed, running on what is here: ' + String(e.message).split('\n')[0]); }
}

(async () => {
  if (args.includes('--update')) update();
  fs.mkdirSync(OUT, { recursive: true });
  const head = (() => { try { return execFileSync('git', ['log', '-1', '--format=%h %ci'], { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (_) { return '?'; } })();
  fs.writeFileSync(path.join(OUT, 'run-' + Date.now() + '.txt'), `commit ${head}\nhours ${HOURS}\nprocs ${PROCS} (cores ${os.cpus().length})\nsizes ${SIZES.join(',')}\nseeds from ${FROM}, process i plays from + i + k x procs\nbuilds ${BUILDS}\n`);
  const end = Date.now() + HOURS * 3600e3, t0 = Date.now();
  console.log(`Stall hunt on ${head}: ${PROCS} process(es) (${os.cpus().length} cores), ${HOURS} h, sizes ${SIZES.join(' and ')}, results in ${path.relative(ROOT, OUT)}`);
  let done = 0, stalls = 0, errors = 0;
  const one = (size, seed, file) => new Promise(res => {
    const p = spawn(process.execPath, [path.join(__dirname, 'stall-find.js'), '--sizes', String(size), '--seeds', seed + '-' + seed, '--jsonl', file, '--builds', BUILDS], { cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
    let err = ''; p.stderr.on('data', d => { err += d; });
    p.on('close', code => {
      const lines = err.split('\n').filter(l => /seed \d+:/.test(l));
      done++; for (const l of lines) { const m = l.match(/, (\d+) stalls/); if (m) stalls += +m[1]; if (/ERROR/.test(l)) errors++; }
      if (code !== 0 && !lines.length) { errors++; fs.appendFileSync(file, JSON.stringify({ size, seed, t: new Date().toISOString(), error: 'the process ended with code ' + code, stack: err.slice(-800) }) + '\n'); }
      res();
    });
  });
  const worker = async i => {
    const file = path.join(OUT, 'games-' + i + '.jsonl');
    for (let k = 0; ; k++) {
      const seed = FROM + i + k * PROCS; if (seed > TO) return;
      for (const size of SIZES) { if (Date.now() >= end) return; await one(size, seed, file); }
    }
  };
  const tick = setInterval(() => { const m = (Date.now() - t0) / 60e3; process.stdout.write(`\r${m.toFixed(0)} min: ${done} games, ${stalls} stalls, ${errors} errors, ${(done / Math.max(1, m) * 60).toFixed(0)} games an hour   `); }, 5000);
  // M75: seed 1 of each size played twice first, in two processes, into repeat-a/b.jsonl (not counted with the night's games): the summary
  // checks the two are the same, so a difference between runs is never read as a difference between settings
  if (!args.includes('--no-repeat')) for (const size of SIZES) {
    const pair = [one(size, 1, path.join(OUT, 'repeat-a.jsonl')), PROCS > 1 ? null : undefined].filter(Boolean);
    if (PROCS > 1) { pair.push(one(size, 1, path.join(OUT, 'repeat-b.jsonl'))); await Promise.all(pair); } else { await pair[0]; await one(size, 1, path.join(OUT, 'repeat-b.jsonl')); }
  }
  await Promise.all(Array.from({ length: PROCS }, (_, i) => worker(i)));
  clearInterval(tick);
  console.log(`\nDone: ${done} games, ${stalls} stalls, ${errors} errors. Summary: node tools/stall-hunt-sum.js ${path.relative(ROOT, OUT)}`);
})();
