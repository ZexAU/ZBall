// launcher/runs-test.js: checks the runs of the launcher (M134), on Linux. node launcher/runs-test.js [--only cmd] [--shot FILE.png]
//   1. The command lines the buttons build for Windows equal the .cmd files' own, and no setting of a run is written in launcher/.
//   2. In a copy of this folder with its own "GitHub": each run started, followed, ended, read after a reload and after the launcher started again,
//      stopped without leaving a process, refused while another goes; an update that changes the launcher, then the run once, on the new version.
// Games are the real ones (two, 5v5). The graphics card test is the real one, on the processor, when ZBALL_TEST_PY is a Python that has PyTorch
// (else a stand-in that prints the same lines, for the learning night too). The first-time setup is always a stand-in.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const { spawn, execFileSync } = require('child_process');
const W = path.win32, ROOT = path.join(__dirname, '..'), { commandFor, procsFor, CMD } = require('./runs.js');
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
let bad = 0; const ok = (c, what, more) => { if (!c) bad++; console.log((c ? 'ok    ' : 'WRONG ') + what + (more ? ': ' + more : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const cmdText = id => { try { return fs.readFileSync(path.join(ROOT, 'tools', CMD[id]), 'utf8'); } catch (_) { return null; } };

/* 1. the command lines, against the .cmd's own line read in another, plainer way: the raw text with Windows' own replacements done by hand */
function commandLines() {
  const R = 'C:\\Games\\Claude\\ZBall', T = R + '\\tools\\';
  const raw = (id, start) => cmdText(id).split('\r\n').filter(l => l.startsWith(start)).pop();
  const show = c => [c.exe, ...c.args].join(' ');
  // M148: calm and full on his 24 threads, and on small PCs; the .cmd by itself is calm, and takes its folder's date before the games, not after
  ok([24, 16, 8, 4, 2, 1].map(t => procsFor('calm', t) + '/' + procsFor('full', t)).join() === '8/23,5/15,2/7,1/3,1/1,1/1', 'games at once, calm/full, on 24, 16, 8, 4, 2 and 1 threads', [24, 16, 8, 4, 2, 1].map(t => procsFor('calm', t) + '/' + procsFor('full', t)).join());
  const L = cmdText('games').split('\r\n'), at = s => L.findIndex(l => l.startsWith(s)), hunt = at('node tools\\stall-hunt.js');
  ok(L.includes('set /a PROCS=%NUMBER_OF_PROCESSORS%/3') && at('set /a PROCS') < hunt && at('if %PROCS% LSS 1 set PROCS=1') < hunt && / --procs %PROCS% /.test(L[hunt]), 'stall-hunt.cmd by itself: calm too');
  ok(/toISOString.*set "NIGHT=%%d"$/.test(L[at('for /f')]) && at('for /f') < hunt && L[at('node tools\\stall-hunt-sum.js')] === 'node tools\\stall-hunt-sum.js stall-runs\\%NIGHT%', 'stall-hunt.cmd takes its folder\'s date before the games');
  let want = raw('games', 'node tools\\stall-hunt.js').replace('%PROCS%', '8'), got = commandFor(R, 'games', 8, W, cmdText('games'), 8);
  ok(show(got) === want.replace(' --update', ''), 'Play games, 8 hours = stall-hunt.cmd (but --update, which the launcher does itself)', show(got));
  ok(got.cwd === R, 'Play games: folder', got.cwd);
  got = commandFor(R, 'games', 1, W, cmdText('games'), 23); ok(show(got) === want.replace(' --update', '').replace('--hours 8', '--hours 1').replace('--procs 8', '--procs 23'), 'Play games, 1 hour, full', show(got));
  want = raw('bench', '"%PY%"'); got = commandFor(R, 'bench', null, W, cmdText('bench'));
  ok(show(got) === want.replace('"%PY%"', T + 'court\\.python\\tools\\python.exe').replace('"%~dp0..\\stall-runs\\court"', R + '\\stall-runs\\court'), 'Graphics card test = court-bench.cmd', show(got));
  ok(got.cwd === T + 'court', 'Graphics card test: folder', got.cwd);
  ok(got.env.PYTHONHOME === '' && got.env.PYTHONPATH === '' && got.env.PYTHONNOUSERSITE === '1', 'Graphics card test: PYTHONHOME and PYTHONPATH empty, PYTHONNOUSERSITE 1');
  if (cmdText('learn') == null) console.log('--    Learning night: tools/court-night.cmd is not in yet');
  else { got = commandFor(R, 'learn', 3, W, cmdText('learn')); ok(got && !show(got).includes('%') && /\.py\b/.test(show(got)), 'Learning night: court-night.cmd can be read', got && show(got)); }
  const src = ['runs.js', 'server.js', 'index.html', 'runs.json'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
  ok(!/--builds|--sizes|--explore|0,0\.2/.test(src), 'no setting of the games is written in launcher/');
}

/* 2. the launcher itself */
const git = (dir, ...a) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@test', ...a], { cwd: dir, encoding: 'utf8' }).trim();
const alive = dir => fs.readdirSync('/proc').filter(p => /^\d+$/.test(p)).map(p => { try { return [+p, fs.readlinkSync('/proc/' + p + '/cwd'), fs.readFileSync('/proc/' + p + '/cmdline', 'utf8').split('\0').join(' ').trim()]; } catch (_) { return null; } })
  .filter(x => x && x[1].startsWith(dir) && !/launcher\/server\.js|^ZBall |^git |^\S*\/git/.test(x[2]));   // the launcher itself and its own quick look at git left out

(async () => {
  commandLines();
  if (arg('--only') !== 'cmd') {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zball-runs-')), hub = path.join(tmp, 'hub'), pc = path.join(tmp, 'pc'), PORT = 8795, U = 'http://localhost:' + PORT;
    let page, browser, proc = null, want = false, starts = 0, out = '';
    try {
      // "GitHub": this folder's files as they are now; the PC: a clone of it
      fs.mkdirSync(hub); git(hub, 'init', '-q', '-b', 'main');
      for (const f of execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(f => f && fs.existsSync(path.join(ROOT, f)))) { fs.mkdirSync(path.dirname(path.join(hub, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(hub, f)); }
      if (cmdText('learn') == null) {
        fs.writeFileSync(path.join(hub, 'tools', CMD.learn), cmdText('bench').replace(/"%PY%" bench\.py.*/, 'set "HOURS=%~1"\r\nif "%HOURS%"=="" set "HOURS=8"\r\n"%PY%" learn-stand-in.py --hours %HOURS% --out "%~dp0..\\stall-runs\\court\\night"'));
        fs.writeFileSync(path.join(hub, 'tools', 'court', 'learn-stand-in.py'), 'import time\nfor i in range(4): print(f"{i} min: {i * 1000} possessions learned from"); time.sleep(1)\nprint("Learned 1.02 points a possession, the copied bots 0.88")\n');
      }
      const commit = m => { git(hub, 'add', '-A', '-f', '.'); git(hub, 'commit', '-q', '-m', m); };
      commit('start'); git(tmp, 'clone', '-q', hub, pc);
      fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(pc, 'node_modules'));
      const torch = process.env.ZBALL_TEST_PY, py = torch || 'python3', ready = 'tools/court/.python/ready.txt';
      fs.writeFileSync(path.join(tmp, 'bench.py'), 'import time\nprint("CARD, 64 games at once. 3 runs of 1 s.")\nfor i in range(3): time.sleep(1); print(f"  run {i+1}: 1,00{i} possessions a second (x)")\nprint("\\n1,000 possessions a second, the lowest of 3: 59 times last night (17 a second). CARD, 64 games at once, PyTorch 0")\n');
      const cfg = path.join(tmp, 'test.json'), conf = o => fs.writeFileSync(cfg, JSON.stringify({
        threads: 6, python: py, args: { games: ['--to', '2'], bench: ['--games', '64', '--seconds', '3'] },
        setup: ['python3', ['-c', 'import os,time; print("Getting PyTorch"); time.sleep(3); os.makedirs("court/.python",exist_ok=True); open("court/.python/ready.txt","w").write("ok")']], ...o }));
      conf({}); if (!torch) { fs.copyFileSync(path.join(tmp, 'bench.py'), path.join(hub, 'tools/court/bench.py')); fs.writeFileSync(path.join(hub, 'tools/court/judge.py'), 'import time\nfor i in range(3): print(f"{i} min: {i * 1000} possessions"); time.sleep(1)\nprint("Learned 1.02 points a possession, the copied bots 0.88")\n'); commit('stand-ins'); }

      // ZBall.cmd: start, and start again (no window, no update) whenever it ends with code 3
      const launch = (...more) => { want = true; starts++; proc = spawn(process.execPath, ['launcher/server.js', '--no-open', '--port', String(PORT), ...more], { cwd: pc, env: { ...process.env, ZBALL_RUNS_TEST: cfg } });
        proc.stdout.on('data', d => { out += d; }); proc.stderr.on('data', d => { out += d; }); proc.on('exit', c => { proc = null; if (want && c === 3) launch('--no-update'); }); };
      const st = () => new Promise(r => http.get(U + '/api/state', q => { let s = ''; q.on('data', d => { s += d; }); q.on('end', () => r(JSON.parse(s))); }).on('error', () => r(null)));
      const until = async (f, s, what) => { for (const t = Date.now(); Date.now() - t < s * 1000; await sleep(250)) { const x = await st(); if (x && f(x)) return x; } throw new Error('waited ' + s + ' s for: ' + what + '\n' + out.slice(-1500)); };
      const quit = async sig => { want = false; const p = proc; if (p) { p.kill(sig); await new Promise(r => p.on('exit', r)); } };
      const idle = x => !x.runs.current && !(x.jobs.update && x.jobs.update.state === 'running');
      const post = b => page.evaluate(b => post('/api/run', b).then(() => 'started', e => e.message), b);
      const text = async id => (await page.locator('#run-' + id).innerText()).replace(/\s+/g, ' ');
      const line = id => page.locator('#run-' + id + ' .now').innerText(), last = id => page.locator('#run-' + id + ' .last').innerText();
      const latest = () => { try { return fs.readFileSync(path.join(pc, 'stall-runs', 'latest.txt'), 'utf8').trim().split('\n'); } catch (_) { return []; } };
      const ended = (id, s) => until(x => idle(x) && x.runs.rows.find(r => r.id === id).last, s, id + ' to end');

      launch(); await until(idle, 60, 'the first update');
      browser = await require('playwright').chromium.launch(process.env.ZBALL_CHROME ? { executablePath: process.env.ZBALL_CHROME } : {}); page = await browser.newPage({ viewport: { width: 1100, height: 860 } }); const errs = []; page.on('pageerror', e => errs.push(e.message));
      const open = async () => { await page.goto(U + '/launcher/'); await page.waitForSelector('#run-games'); await sleep(300); };
      await open();

      const waits = JSON.parse(fs.readFileSync(path.join(ROOT, 'launcher/runs.json'), 'utf8')).learnWaitsFor;
      ok((await text('learn')).includes('Not yet: ' + waits) && !await page.locator('#run-learn .primary').isVisible(), 'Learning night waits for the Mediator', await text('learn'));
      ok((await post({ action: 'run-start', run: 'learn' })).includes(waits), 'and is refused if asked for anyway');
      ok(await page.locator('#run-games .hours').inputValue() === '1', 'Play games: 1 hour is the choice it opens with');
      const pace = () => page.locator('#run-games .pace').inputValue(), hunts = () => alive(pc).filter(x => /stall-find\.js .*[\\/]games-\d+\.jsonl/.test(x[2])).length, asked = () => (alive(pc).map(x => x[2].match(/stall-hunt\.js .*--procs (\d+)/)).find(Boolean) || [])[1];
      // the most game processes seen at one moment; the two check games before them (repeat-a, repeat-b) are not counted
      const most = async n => { let m = 0; for (const t = Date.now(); Date.now() - t < 300e3 && m < n; await sleep(200)) m = Math.max(m, hunts()); for (let i = 0; i < 25; i++) { m = Math.max(m, hunts()); await sleep(200); } return m; };
      ok(await pace() === 'calm' && /Calm: 2 at once · Full: 5 at once/.test(await text('games')) && !await page.locator('#run-bench .pace').isVisible(), 'Play games: calm is the choice it opens with, and only that row has it', await text('games'));

      // Play games: two real games; a second run refused
      await page.click('#run-games .primary'); await until(x => x.runs.current && / game/.test(x.runs.current.line), 60, 'games under way'); await sleep(2100);
      ok(/left · 2 at once · games an hour: too early to say · \d+ games?, \d+ frozen, \d+ errors?/.test(await line('games')), 'Play games: how it is going', await line('games'));
      if (arg('--shot')) await page.screenshot({ path: arg('--shot').replace(/(\.\w+)$/, '-running$1') });
      const no = await post({ action: 'run-start', run: 'bench', setup: true }); ok(/only one run goes at a time/.test(no), 'a second run is refused', no);
      ok(await page.locator('#run-bench .primary').isDisabled() && /Waits for Play games/.test(await text('bench')), 'and its button says why it waits', await page.locator('#run-bench .hint').innerText());
      const up = await post({ action: 'update' }); ok(/Stop what is running first \(Play games\)/.test(up) && proc, 'Update is refused meanwhile, and the launcher lives', up);
      await page.goto('about:blank'); await ended('games', 400); await open(); // closing the page stops nothing
      const g = await last('games'); ok(/^2 games, \d+ frozen, 0 errors\. /.test(g), 'Play games: the answer, after the page was closed and opened', g);
      const dir = path.join(pc, 'stall-runs', new Date().toISOString().slice(0, 10)); ok(fs.existsSync(path.join(dir, 'summary.txt')) && /5v5/.test(fs.readFileSync(path.join(dir, 'summary.txt'), 'utf8')), 'the summary is in the folder of the day');
      const run = fs.readFileSync(path.join(dir, fs.readdirSync(dir).find(f => /^run-/.test(f))), 'utf8'); ok(/sizes 5\n/.test(run) && /in turn \(seed 1 first\): 0, 0\.2, 0\.5, 0\.5/.test(run) && /builds average/.test(run), 'the games were played with stall-hunt.cmd\'s settings');

      // Graphics card test, with the first-time setup by the same button
      ok(/downloads 2\.8 GB/.test(await text('bench')) && /Download 2\.8 GB and start/.test(await text('bench')), 'first-time setup: says how much first', await page.locator('#run-bench .hint').innerText());
      ok(/downloads 2\.8 GB/.test(await post({ action: 'run-start', run: 'bench' })), 'and does not start without that having been said');
      await page.click('#run-bench .primary'); await until(x => x.runs.current && /First-time setup/.test(x.runs.current.line), 30, 'the setup');
      const b1 = await until(x => x.runs.current && /^Run \d of 3 done/.test(x.runs.current.line), 120, 'a run of the test'); ok(true, 'Graphics card test: how it is going', b1.runs.current.line);
      await ended('bench', 120); await page.reload(); await page.waitForSelector('#run-bench .last span'); const b = await last('bench'); ok(/^[\d,]+ possessions a second on /.test(b) && fs.existsSync(path.join(pc, ready)), 'Graphics card test: the answer' + (torch ? '' : ' (stand-in)'), b);

      // the launcher closed and started again: both answers still there
      await quit('SIGTERM'); launch(); await until(idle, 60, 'the launcher again'); await open();
      ok(await last('games') === g && await last('bench') === b, 'both answers are there after the launcher was closed and started again');

      // Stop: no process left
      conf({ args: { games: [], bench: ['--games', '64', '--seconds', '3'] } }); await quit('SIGTERM'); launch(); await until(idle, 60, 'the launcher'); await open();
      await page.click('#run-games .primary'); await until(x => x.runs.current && / game/.test(x.runs.current.line), 60, 'games'); await sleep(4000);
      const calm = await most(2); ok(calm === 2 && asked() === '2', 'Calm: 2 games at once on 6 threads', calm + ' game processes, --procs ' + asked());
      const rate = await until(x => x.runs.current && /\d games an hour/.test(x.runs.current.line), 600, 'games an hour'); ok(/ · 2 at once · [\d,]+ games an hour · \d+ games, /.test(rate.runs.current.line), 'the row says how many at once and games an hour', rate.runs.current.line);
      { // the same number from the times written in the game files: after the last check game
        const D = path.join(pc, 'stall-runs', fs.readdirSync(path.join(pc, 'stall-runs')).filter(f => /^\d{4}-/.test(f)).sort().pop()), T = re => fs.readdirSync(D).filter(f => re.test(f)).flatMap(f => fs.readFileSync(path.join(D, f), 'utf8').trim().split('\n').map(l => Date.parse(JSON.parse(l).t)));
        const from = Math.max(...T(/^repeat-.*jsonl$/)), t = T(/^games-.*jsonl$/).filter(x => x > from), want = t.length / (Math.max(...t) - from) * 3600e3, said = +rate.runs.current.line.match(/([\d,]+) games an hour/)[1].replace(/,/g, '');
        ok(Math.abs(said - want) <= 0.05 * want, 'games an hour agrees with the times in the game files', said + ' said, ' + want.toFixed(1) + ' there'); }
      if (arg('--shot')) { await sleep(2100); await page.screenshot({ path: arg('--shot').replace(/(\.\w+)$/, '-rate$1') }); }
      const n = alive(pc).length; await page.click('#run-games .stop'); await ended('games', 20); await sleep(500);
      ok(n >= 3 && alive(pc).length === 0, 'Stop leaves no process behind', n + ' before, ' + (alive(pc).map(x => x[2]).join(' // ') || 0) + ' after'); await sleep(2100); ok(/^Stopped: /.test(await last('games')), 'and says so', await last('games'));

      // Full: chosen, still there after the launcher was closed and opened, five at once, none left after Stop; calm again after that
      await page.selectOption('#run-games .pace', 'full'); await sleep(500); await quit('SIGTERM'); launch(); await until(idle, 60, 'the launcher again'); await open();
      ok(await pace() === 'full', 'the choice is still there after the launcher was closed and opened', await pace());
      if (arg('--shot')) await page.screenshot({ path: arg('--shot').replace(/(\.\w+)$/, '-full$1') });
      await page.click('#run-games .primary'); await until(x => x.runs.current && / game/.test(x.runs.current.line), 60, 'games');
      const full = await most(5); ok(full === 5 && asked() === '5' && / · 5 at once · /.test(await line('games')), 'Full: 5 games at once on 6 threads', full + ' game processes, --procs ' + asked() + ', ' + await line('games'));
      ok(await page.locator('#run-games .pace').isDisabled(), 'it cannot be changed while the games run');
      await page.click('#run-games .stop'); await until(idle, 20, 'the stop'); await sleep(500); ok(alive(pc).length === 0, 'Full: Stop leaves no process behind', full + ' game processes before, ' + alive(pc).length + ' after');
      await sleep(2100); await page.selectOption('#run-games .pace', 'calm'); await sleep(500); await page.reload(); await page.waitForSelector('#run-games'); await sleep(300); ok(await pace() === 'calm', 'and back to calm');

      // the launcher's window closed in the middle of a run
      await page.click('#run-games .primary'); await until(x => x.runs.current && / game/.test(x.runs.current.line), 60, 'games'); await sleep(2000);
      await quit('SIGHUP'); await sleep(1000); ok(alive(pc).length === 0 && /launcher was closed/.test(latest().pop()), 'closing the launcher in a run: nothing left running, written down', latest().pop());

      // killed outright: the next start writes it down
      launch(); await until(idle, 60, 'the launcher'); await open(); await page.click('#run-games .primary'); await until(x => x.runs.current && / game/.test(x.runs.current.line), 60, 'games'); await sleep(1500);
      const before = latest().length, left = alive(pc); await quit('SIGKILL'); for (const p of left) try { process.kill(p[0], 'SIGKILL'); } catch (_) { /* gone */ }
      launch(); const k = await until(idle, 60, 'the launcher'); ok(latest().length === before + 1 && /launcher was closed/.test(k.runs.rows[0].last.answer), 'the launcher killed in a run: the next start puts it down as stopped');

      // an update that changes the launcher, and makes the learning night ready, while a run is asked for
      await open(); const L = latest().length, s0 = starts;
      const C = JSON.parse(fs.readFileSync(path.join(hub, 'launcher/runs.json'), 'utf8')); fs.writeFileSync(path.join(hub, 'launcher/runs.json'), JSON.stringify({ ...C, learn: 'ready' }));
      fs.appendFileSync(path.join(hub, 'launcher/runs.js'), '\n// a newer launcher\n'); commit('a newer launcher'); const head = git(hub, 'rev-parse', '--short', 'HEAD');
      await page.click('#run-bench .primary'); await until(x => starts > s0 && x.runs.current && x.update, 60, 'the restart'); await until(x => idle(x) && latest().length > L, 120, 'the run'); await sleep(3000);
      const v = latest().slice(L); ok(starts === s0 + 1 && v.length === 1 && v[0].includes('version ' + head), 'an update that changes the launcher: started again once, the run once, on the new version', v.join(' // '));
      await page.waitForSelector('#run-learn .primary:visible', { timeout: 10000 }); ok(await page.locator('#run-bench .last span').count() === 1, 'the open page found the new launcher by itself');

      // the folder updated behind its back (stall-hunt.cmd): the launcher notices it is the old one
      fs.appendFileSync(path.join(hub, 'launcher/server.js'), '\n// newer still\n'); commit('newer still'); git(pc, 'pull', '-q'); const s1 = starts;
      await sleep(2500); await page.click('#run-learn .primary'); await until(x => idle(x) && starts > s1 && x.runs.rows.find(r => r.id === 'learn').last, 120, 'the learning night'); await sleep(2500);
      ok(starts === s1 + 1, 'a folder updated by something else: the launcher starts again before the run'); ok(/ended/.test(latest().pop()), 'Learning night: ended, with an answer', await last('learn'));

      // no internet
      git(pc, 'remote', 'set-url', 'origin', path.join(tmp, 'nowhere')); await page.click('#run-bench .primary'); await until(x => idle(x) && /could not update/.test(x.runs.rows.find(r => r.id === 'bench').last.answer), 120, 'a run without internet'); ok(true, 'without internet it runs on what is here, and says so');

      ok(!errs.length, 'no error on the page', errs.join('; '));
      if (arg('--shot')) { await sleep(2100); await page.screenshot({ path: arg('--shot') }); }
      console.log('\nstall-runs/latest.txt:\n' + latest().join('\n'));
      await quit('SIGTERM'); await sleep(300); ok(alive(pc).length === 0, 'nothing left running at the end');
    } catch (e) { bad++; console.log('WRONG ' + (e.stack || e)); want = false; if (proc) proc.kill('SIGTERM'); } finally {
      if (browser) await browser.close(); await sleep(700); fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  console.log(bad ? '\n' + bad + ' WRONG' : '\nALL OK'); process.exit(bad ? 1 : 0);
})();
