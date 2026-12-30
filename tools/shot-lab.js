// shot-lab.js (M213): the shooting court (?try=shots, src/shotlab.js) checked. Shots are asked for with the right stick, as a person does, through the court's own steps.
//   node tools/shot-lab.js table [--n 400]    how often what goes in: the chances from the game's own makeChance, Now and New, and shot through the real game (green and just outside; 40, 75, 99; nobody near and a hand held at 0.35)
//   node tools/shot-lab.js guards [--n 50]    the nine guards in "Guard in front" and "Closeout": how much the hand bothers the 75's greens (middle), makes, blocks
//   node tools/shot-lab.js page [--url https://zexau.github.io/ZBall/] [--shots FOLDER]    the visit in a real page with a made-up pad: every choice says something else and the next shot has it
'use strict';
const { createContext, bootFiles, ROOT } = require('../sim/context'), M = require('../src/shotmodel'), fs = require('fs'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, MODE = process.argv[2] || 'table', pc = v => (100 * v).toFixed(0).padStart(3);
async function court(seed) {
  const g = await createContext({ seed, log: false, files: [...bootFiles(), 'shotlab'] });
  // one shot by the choices in pick: let go on the first step at or past `at` ('green': the middle, 'edge': the first step past the green), as soon as he has the ball
  g.run(`var __shoot = (pick, at) => { Object.assign(SL.pick, pick); SL.run = null; SL.last = null; let up = false; const A = r => ({ ...BOT_NEUTRAL, rs: r ? { x: 0, y: 1, m: 1 } : { x: 0, y: 0, m: 0 } });
    for (let i = 0; i < 1200 && !SL.last; i++) { const pd = ctl.pending; let hold = i > 6 && !up; if (hold && pd && pd.held) { const R = shooterRelease(pl), m = Math.max(0, simTime + 1 / P.hz - pd.start) / R.fill; if (m >= (at === 'edge' ? R.at + R.size / 2 + 0.001 : typeof at === 'number' ? R.at + Math.sign(at) * (R.size / 2 + Math.abs(at) / R.fill) : R.at)) { up = true; hold = false; } }
      controlFrame(A(hold), simTime * 1000); stepPhysics(1 / P.hz); readCur(); } return SL.last && { ...SL.last }; };`);
  return g;
}
const PICK = { shooter: { 40: 0, 75: 1, 99: 2 } }, EDGE = { result: 'late', bad: 0 }, GREEN = { result: 'green', bad: 0 };
const say = (r, c, meter, elite) => M.makeChance({ dist: 7.2, three: true, ratings: { three: r }, contest: c, meter }, { shotElite: elite }).p;
async function table() {
  const N = +arg('--n', 400);
  for (const e of [0, 1]) { console.log(e ? 'New' : 'Now', '        40   60   75   90   99'); for (const [t, c, m] of [['green, open ', 0, GREEN], ['outside, open', 0, EDGE], ['green, 0.35 ', 0.35, GREEN], ['green, 0.65 ', 0.65, GREEN]]) console.log(t.padEnd(14), [40, 60, 75, 90, 99].map(r => pc(say(r, c, m, e))).join('  ')); }
  const g = await court(4242); let off = 0;
  for (const e of [0, 1]) { let bad = 0, n = 0; for (const r of e ? [99] : [40, 75, 99]) for (const c of [0, 0.35]) for (const at of ['green', 'edge']) {
    g.run(`defContest = function () { shotContest = ${c}; }; defContestLive = function () { return ${c}; };`); let made = 0, all = 0, odd = 0, p = 0;
    for (let i = 0; i < N; i++) { const q = g.run(`__shoot({ set: 0, shooter: ${PICK.shooter[r]}, model: ${e} }, '${at}')`); if (!q || (q.meter === 'green') !== (at === 'green')) { odd++; continue; } all++; made += q.made; p += q.p; }
    const want = say(r, c, at === 'green' ? GREEN : EDGE, e), got = made / all, ok = Math.abs(got - want) <= 0.07; n++; if (!ok) bad++;
    console.log((e ? 'New ' : 'Now ') + String(r).padEnd(3), (at === 'green' ? 'green        ' : 'just outside ') + 'hand ' + c.toFixed(2), 'table' + pc(want), ' shot' + pc(got), ' the game said' + pc(p / all), ' of', all, odd ? '(' + odd + ' not as asked)' : '', ok ? '' : '  <- more than 7 off'); }
    console.log((e ? 'New: ' : 'Now: ') + bad + ' of ' + n + ' cells more than 7 in 100 off'); if (bad > (e ? 0 : 1)) off = 1; }
  // the steps of New, by how many seconds off the green he lets go (30 Dec), and what Now makes of the same release
  const T = [-0.22, -0.1, -0.045, -0.015, 0.015, 0.045, 'end']; console.log('\nNew, seconds off the green: chance on Now > New, made of ' + N + ' on New');
  for (const r of [40, 75, 99]) for (const c of [0, 0.35]) { g.run(`defContest = function () { shotContest = ${c}; }; defContestLive = function () { return ${c}; };`); const out = [];
    for (const t of T) { let made = 0, p = 0, all = 0; for (let i = 0; i < N; i++) { const q = g.run(`__shoot({ set: 0, shooter: ${PICK.shooter[r]}, model: 1 }, ${t === 'end' ? 9 : t})`); if (!q) continue; all++; made += q.made; p += q.p; } p /= all; if (Math.abs(made / all - p) > 0.07) off = 1;
      const e = t === 'end' ? 0.6 - 0.48 - 0.3 * M.greenWindow(0.12, r, c) : Math.abs(t); out.push(t + ':' + pc(say(r, c, { result: 'late', bad: Math.min(1, e / 0.18) }, 0)) + ' >' + pc(p) + ' (' + Math.round(100 * made / all) + ')'); } console.log(String(r).padEnd(3), 'hand ' + c.toFixed(2), ' ', out.join('   ')); }
  if (off) process.exitCode = 1;
}
async function guards() {
  const N = +arg('--n', 50), g = await court(77);
  for (const set of [2, 3]) for (const tall of [0, 1, 2]) for (const hops of [0, 1, 2]) {
    const Q = []; for (let i = 0; i < N * 2 && Q.length < N; i++) { const q = g.run(`__shoot({ set: ${set}, shooter: 1, tall: ${tall}, hops: ${hops}, model: 0 }, 'green')`); if (q && q.meter === 'green') Q.push(q); }
    const c = Q.map(q => q.contest).sort((a, b) => a - b); console.log(g.run('SL_SETS[' + set + '].name').padEnd(15), g.run('SL_ITEMS[2].text() + ", " + SL_ITEMS[3].text()').padEnd(58), 'hand', c[c.length >> 1].toFixed(2), '(' + c[0].toFixed(2) + ' to ' + c[c.length - 1].toFixed(2) + ')', ' made', Q.filter(q => q.made).length, ' blocked', Q.filter(q => q.why === 'blocked').length, ' of', Q.length);
  }
}
async function page() {
  const { launch } = require('./page'), URL_ = arg('--url', ''), OUT = arg('--shots', ''), NM = path.join(ROOT, 'node_modules'), CDN = { 'https://cdn.jsdelivr.net/npm/three@0.170.0/': NM + '/three/', 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/': NM + '/@dimforge/rapier3d-compat/', 'https://cdn.jsdelivr.net/npm/lil-gui@0.20.0/': NM + '/lil-gui/' };
  const type = f => /\.m?js$/.test(f) ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html', browser = await launch(); let bad = 0; const tell = (t, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + t); if (!ok) bad++; };
  const open = async query => { const p = await browser.newPage({ viewport: { width: 1440, height: 810 } }), errors = [], asked = [], base = URL_ || 'http://game.test/'; p.on('pageerror', e => errors.push(String(e))); p.on('request', r => { if (/shotlab/.test(r.url())) asked.push(r.url()); });
    if (!URL_) await p.route('http://game.test/**', r => { const f = path.join(ROOT, r.request().url().slice(17).split('?')[0] || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: type(f) }) : r.fulfill({ status: 404, body: '' }); });
    await p.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); for (const [a, d] of Object.entries(CDN)) if (u.startsWith(a)) return r.fulfill({ path: d + u.slice(a.length), contentType: type(u) }); return r.continue(); }); await p.route('https://fonts.g*/**', r => r.abort());
    await p.addInitScript(() => { const g = window.__gp = { connected: true, id: 'made up', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [g]; });
    await p.goto(base + query); await p.waitForFunction(() => window.__ready === true, null, { timeout: 90000 }); await p.waitForTimeout(400); return { p, errors, asked }; };
  { const { p, errors, asked } = await open(''); const q = await p.evaluate(() => (0, eval)('({ e: P.shotElite, t: gameMenu.title, l: !!document.getElementById("slline") })')); tell('a plain visit: the main menu, none of it asked for, the switch ' + q.e + ', ' + errors.length + ' errors', !asked.length && q.e === 0 && q.t && !q.l && !errors.length); await p.close(); }
  const { p, errors } = await open('?try=shots'), run = c => p.evaluate(c => (0, eval)(c), c); let k = 0;
  await run(`(() => { let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); const R = renderer.render.bind(renderer); let draw = false; window.requestAnimationFrame = () => 0; renderer.render = (s, c) => { if (draw) R(s, c); }; window.__f = (n, d) => { for (let i = 0; i < n; i++) { draw = d && i === n - 1; now += 1000 / 60; frame(now); } }; })()`);
  const f = n => p.evaluate(([n, d]) => __f(n, d), [n, !!OUT]), still = async t => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: path.join(OUT, String(k++).padStart(2, '0') + '-' + t + '.png') }); } };
  const btn = async i => { for (const on of [true, false]) { await p.evaluate(([i, on]) => { __gp.buttons[i] = { pressed: on, value: +on }; }, [i, on]); await f(2); } }, stick = y => p.evaluate(y => { __gp.axes[3] = y; }, y), line = () => p.evaluate(() => [...document.querySelectorAll('#slline span')].map(e => e.textContent));
  // a shot let go in the green, then what the game had on its men as it left
  const shoot = async t => { await f(20); await still(t + '-start'); await run('SL.last = null'); await stick(-1); for (let i = 0; i < 200; i++) { await f(1); if (await run('!!(ctl.pending && ctl.pending.held && shotMeterValue(ctl.pending) >= P.meterGreenAt - 0.03)')) break; } await stick(0); await f(4); await still(t + '-shot');
    const r = await run('({ three: P.rateThree, h: P.defHeight, ws: P.defWingspan, v: P.defVertical, b: P.defBlock, pe: P.defPerim, e: P.shotElite, on: def.on, set: SL.run.set.id })'); for (let i = 0; i < 300 && !await run('!!SL.last'); i++) await f(2); await still(t + '-end'); return { ...r, last: await run('SL.last'), said: await run('SL.said'), board: await p.evaluate(() => document.getElementById('slboard').innerText.split('\n').filter(Boolean).slice(0, 3).join(' / ')) }; };
  tell('it opens on the court: ' + (await line()).join(' | '), (await line()).join() === 'Open three,Shooter 75,Guard medium,Block and vertical medium,Now' && !await run('gameMenu.open'));
  const seen = async (t, key, want) => { const r = await shoot(t); tell(t + ': ' + JSON.stringify(r[key]) + ', ' + r.said + ' | ' + r.board, r[key] === want && !!r.last); };
  await seen('open three', 'set', 'open'); for (const id of ['elbow', 'front', 'close', 'live']) { await btn(12); await seen((await line())[0], 'set', id); }
  await btn(13); await btn(13);   // back to the guard in front
  await btn(15); for (const v of [99, 40, 75]) { await btn(12); await seen((await line())[1], 'three', v); }
  await btn(15); for (const v of [2.15, 1.8, 1.98]) { await btn(12); await seen((await line())[2], 'h', v); }
  await btn(15); for (const v of [95, 30, 60]) { await btn(12); await seen((await line())[3], 'b', v); }
  await btn(15); await btn(12); await seen((await line())[4] + ' with a 75', 'e', 1); await btn(14); await btn(14); await btn(14); await btn(12); await seen((await line())[4] + ' with a 99', 'e', 1);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp'); await f(2); await seen('keyboard, ' + (await line())[4], 'e', 0);
  { const q = await run('({ n: Object.values(SL.book).flat().length, keys: Object.keys(SL.book).length, stored: Object.values(JSON.parse(localStorage.getItem(SL_BOOK))).flat().length, ok: Object.values(SL.book).flat().every(q => [q.e, q.g, q.c, q.p, q.in, q.b, q.v, q.a, q.k, q.r, q.d, q.h].every(Number.isFinite)), text: slText().length })'); tell('the book: ' + JSON.stringify(q), q.n > 15 && q.keys > 10 && q.stored === q.n && q.ok);
    const at = await run('slKey(SL.two)'), had = await run('SL.book[slKey(SL.two)].length'); await p.click('#slboard button[data-do=clear]'); await f(2); const z = await run('({ gone: !SL.book[slKey(SL.two)], n: Object.values(SL.book).flat().length })'); tell('Clear this takes ' + had + ' of ' + at + ', the rest stays: ' + z.n, z.gone && z.n === q.n - had); }
  await btn(9); await f(2); const L = (await line()).join(); await btn(12); tell('the pause menu is open: the D-pad chooses there, not here', await run('gameMenu.open') && (await line()).join() === L); await btn(9);
  await run('gameMenu.toTitle()'); await f(4); tell('to the main menu: the court is closed, ' + JSON.stringify(await run('({ on: SL.on, e: P.shotElite, three: P.rateThree })')), !await run('SL.on') && !await p.$('#slline')); tell(errors.length + ' errors ' + errors.join(' | '), !errors.length);
  await browser.close(); console.log(bad ? 'THE COURT FAILED' : 'The court works'); if (bad) process.exitCode = 1;
}
({ table, guards, page })[MODE]();
