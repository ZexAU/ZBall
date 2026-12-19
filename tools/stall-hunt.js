// stall-hunt.js: the overnight stall hunt (M60). Plays seeded full-court bot games on main's defaults, 2v2 and 5v5 in turn, in several
// processes at once until a time limit, and appends every game (its stalls, WARN lines and any exception) to stall-runs/<date>/ as it
// finishes, so a run cut short keeps what it has. In the morning: node tools/stall-hunt-sum.js stall-runs/<date>.
//
//   node tools/stall-hunt.js [--hours 8] [--procs N] [--sizes 2,5] [--from 1] [--to N] [--out stall-runs/<date>] [--update] [--builds average|default] [--no-repeat] [--explore X]
//
// --procs: processes at once (default: this PC's cores less one, at least 1). Process i plays seeds from + i, from + i + procs, ... so no
// two play the same seed; each seed is played at every size. A game starts only while the time limit has not passed (so the run ends at
// most one game after it). --update: first bring the folder to the latest main as the launcher's Update does (changed files copied to
// launcher-backups/<time>/, local commits kept on backup/<time>, npm install if the packages changed). Each game is one run of
// tools/stall-find.js (--jsonl), so one game that throws does not stop the rest. Close the window (or Ctrl+C) to stop.
// --explore X (M100): the even seeds are played with the setting `explore` at X (5v5 bots sometimes take another choice than their favourite), the odd ones at 0;
// the summary sets the two halves side by side. It changes nothing in 2v2.
// --explore a,b,c,... (M106): a list of levels played in turn by seed: seed s at the ((s - 1) mod n)-th (0,0.2,0.5,0.5: seed 1 at 0, 2 at 0.2, 3 and 4 at 0.5, 5 at 0, ...);
// the summary prints a column a level. A single X is the M100 pair 0,X.
// --no-track (M106): every 5v5 game otherwise keeps where everyone was and what came of it (tools/stall-find.js --track) in track/, gzipped, with a README.md.
// --fine N (M137, default 30): those files also hold N rows a second round every shot, pass, rebound, loose ball and poke (stall-find.js --track-fine). When the night would come to more than
// --max-gb (10), only every n-th group of four seeds gets them (four, so that each explore level has as many), and the run's txt says which; 0: none.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const HOURS = +arg('--hours', 8), PROCS = Math.max(1, +arg('--procs', Math.max(1, os.cpus().length - 1))), SIZES = arg('--sizes', '2,5').split(',').map(Number);
const BUILDS = arg('--builds', 'default');   // M73: average = every seat one 75-overall build, the same bot (tools/stall-find.js)
// M100, M106: the explore level of each seed, from a list played in turn by seed (a single X is 0,X: the even seeds at X); the game's record keeps the value
const EXPLORES = (() => { const L = String(arg('--explore', '0')).split(',').map(Number); if (L.some(x => !(x >= 0 && x <= 1))) { console.error('--explore: levels from 0 to 1, e.g. 0,0.2,0.5,0.5'); process.exit(1); } return L.length === 1 ? [0, L[0]] : L; })();
const exploreOf = seed => EXPLORES[((seed - 1) % EXPLORES.length + EXPLORES.length) % EXPLORES.length], EXPLORE = Math.max(...EXPLORES);
const TRACK = !args.includes('--no-track');   // M106: 5v5 games keep their track
const FINE = +arg('--fine', 30), MAX_GB = +arg('--max-gb', 10); let fineEvery = 1; const fineOf = seed => Math.floor((seed - 1) / 4) % fineEvery === 0 ? FINE : 0;   // M137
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
  fs.writeFileSync(path.join(OUT, 'run-' + Date.now() + '.txt'), `commit ${head}\nhours ${HOURS}\nprocs ${PROCS} (cores ${os.cpus().length})\nsizes ${SIZES.join(',')}\nseeds from ${FROM}, process i plays from + i + k x procs\nbuilds ${BUILDS}\n${EXPLORE > 0 ? `explore levels by seed in turn (seed 1 first): ${EXPLORES.join(', ')}\n` : ''}${TRACK ? 'track: every 5v5 game, track/game-5v5-<seed>.tsv.gz (README.md there)\n' : ''}`);
  // M82: the raw material: every game's stats record (stats/hunt-N.jsonl, the stats store's format: a run line, then one game a line; the
  // dashboard reads it with --stats-dir stall-runs/<date>/stats) and every game's whole log, gzipped (logs/game-<size>v<size>-<seed>.txt.gz)
  fs.mkdirSync(path.join(OUT, 'stats'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'logs'), { recursive: true });
  const statsFile = f => { const sf = path.join(OUT, 'stats', path.basename(f).replace(/^games-/, 'hunt-').replace(/^repeat-/, 'repeat-'));
    if (!fs.existsSync(sf)) fs.writeFileSync(sf, JSON.stringify({ type: 'run', v: 1, id: path.basename(OUT) + '-' + path.basename(sf, '.jsonl'), source: 'hunt', label: 'stall hunt ' + path.basename(sf, '.jsonl'), started: new Date().toISOString(), config: { sizes: SIZES, builds: BUILDS, from: FROM } }) + '\n');
    return sf; };
  fs.appendFileSync(path.join(OUT, fs.readdirSync(OUT).filter(f => /^run-/.test(f)).sort().pop()), `stats records: every game, ${path.join('stats', 'hunt-N.jsonl')}\nlogs: every game, gzipped, logs/\n`);
  const end = Date.now() + HOURS * 3600e3, t0 = Date.now();
  console.log(`Stall hunt on ${head}: ${PROCS} process(es) (${os.cpus().length} cores), ${HOURS} h, sizes ${SIZES.join(' and ')}, results in ${path.relative(ROOT, OUT)}`);
  let done = 0, stalls = 0, errors = 0; let LOG_UNTIL = Infinity;   // M82: every game's log, unless the estimate is over 25 GB (then seeds 1 to 20)
  const one = (size, seed, file) => new Promise(res => {
    const p = spawn(process.execPath, [path.join(__dirname, 'stall-find.js'), '--sizes', String(size), '--seeds', seed + '-' + seed, '--jsonl', file, '--builds', BUILDS, ...(exploreOf(seed) > 0 ? ['--set', 'explore=' + exploreOf(seed)] : []), ...(TRACK && size === 5 ? ['--track', path.join(OUT, 'track', 'game.gz'), '--track-fine', String(fineOf(seed))] : []), '--stats', statsFile(file), ...(seed <= LOG_UNTIL ? ['--log', path.join(OUT, 'logs', 'game.gz')] : [])], { cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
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
  { // M82: the disk the night will use, from the repeat games (or the first game) so far: bytes a game x games an hour x hours
    const du = d => fs.existsSync(d) ? fs.readdirSync(d).reduce((a, f) => a + fs.statSync(path.join(d, f)).size, 0) : 0;
    const LD = path.join(OUT, 'logs'), nLog = fs.existsSync(LD) ? Math.max(1, fs.readdirSync(LD).length) : 1, n = Math.max(1, done), min = Math.max(0.1, (Date.now() - t0) / 60e3);
    const TD = path.join(OUT, 'track'), nTrk = fs.existsSync(TD) ? Math.max(1, fs.readdirSync(TD).filter(f => /\.tsv/.test(f)).length) : 1, trkGame = du(TD) / nTrk;   // M106: the track, one file a 5v5 game (README.md counted in, a few kB)
    const perGame = du(LD) / nLog + trkGame + (du(path.join(OUT, 'stats')) + du(OUT)) / n;   // the repeat pair writes one log file per size (same name), so logs are counted per file
    const perHour = n / min * 60 * Math.max(1, PROCS / 2), est = perGame * perHour * HOURS / 1e9, bytes = perGame * n;
    const line = `disk estimate: ${(bytes / n / 1e6).toFixed(2)} MB a game x about ${perHour.toFixed(0)} games an hour x ${HOURS} h = ${est.toFixed(2)} GB (limit 25 GB)` + (est > 25 ? ': OVER, logs kept for seeds 1 to 20 only' : '') +
      (TRACK && SIZES.includes(5) ? `; of it the track (M106): ${(trkGame / 1e6).toFixed(2)} MB a 5v5 game, ${(trkGame * 6000 / 1e9).toFixed(2)} GB at 6,000 games` : '');
    console.log(line); fs.appendFileSync(path.join(OUT, fs.readdirSync(OUT).filter(f => /^run-/.test(f)).sort().pop()), line + '\n');
    if (est > 25) LOG_UNTIL = 20;
    if (TRACK && FINE && SIZES.includes(5)) {   // M137: what of it is the finer rows (the F and f lines), and every how many games get them so that the night stays under --max-gb
      let all = 0, fine = 0; const zlib = require('zlib'), TG = fs.existsSync(TD) ? fs.readdirSync(TD).filter(f => /\.tsv\.gz$/.test(f)) : [];
      for (const f of TG) { const t = zlib.gunzipSync(fs.readFileSync(path.join(TD, f))).toString('utf8').split('\n'); all += fs.statSync(path.join(TD, f)).size; fine += zlib.gzipSync(t.filter(l => /^[Ff]\t/.test(l)).join('\n')).length; }
      const share = TG.length ? fine / TG.length / SIZES.length : 0, rest = perGame - share, games = perHour * HOURS, room = MAX_GB * 1e9 / games - rest;   // bytes a game, all sizes alike; the 5v5 games are one in SIZES.length
      fineEvery = share > room ? Math.max(1, Math.ceil(share / Math.max(1, room))) : 1; if (fineEvery > 1000) fineEvery = 1000;
      const l2 = `finer rows (M137): ${(share / 1e6).toFixed(2)} MB a game of the ${(perGame / 1e6).toFixed(2)}; ${fineEvery === 1 ? 'every 5v5 game gets them' : `one group of four seeds in ${fineEvery} gets them (seeds 1 to 4, ${4 * fineEvery + 1} to ${4 * fineEvery + 4}, ...)`}, the night about ${((rest + share / fineEvery) * games / 1e9).toFixed(2)} GB (limit ${MAX_GB} GB)`;
      console.log(l2); fs.appendFileSync(path.join(OUT, fs.readdirSync(OUT).filter(f => /^run-/.test(f)).sort().pop()), l2 + '\n'); }
  }
  await Promise.all(Array.from({ length: PROCS }, (_, i) => worker(i)));
  clearInterval(tick);
  console.log(`\nDone: ${done} games, ${stalls} stalls, ${errors} errors. Summary: node tools/stall-hunt-sum.js ${path.relative(ROOT, OUT)}`);
})();
