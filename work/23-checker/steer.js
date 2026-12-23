// steer.js THREE.min.js PAGE.html OUTDIR LETTER: opens the page as a person would, picks the letter with its key, presses real keys, steps the clock 60 pictures a second, keeps pictures.
const [three, page_, out, letter] = process.argv.slice(2), fs = require('fs'), { chromium } = require('/opt/node22/lib/node_modules/playwright');
const K = { W: 'KeyW', A: 'KeyA', S: 'KeyS', D: 'KeyD' };
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647; const mash = [], mashSwap = [];
for (let t = 1; t < 9;) { mash.push([t, 'WASD'[Math.floor(R() * 4)]]); t += 0.3 + 0.5 * R(); } for (let t = 1.2; t < 9;) { mashSwap.push(t); t += 0.3 + 0.5 * R(); }
const zig = (dt, n) => Array.from({ length: n }, (_, i) => [1 + i * dt, i % 2 ? 'A' : 'D']);
// name, [second, keys held], [seconds at which Space is pressed], from, every, pictures
const CASES = [
  ['stand', [], [], 1, 1 / 15, 16], ['stand-swap', [], [1.5], 1.4, 1 / 12, 16], ['run-D', [[1, 'D']], [], 2.4, 1 / 15, 16],
  ['W-then-D', [[1, 'W'], [2.6, 'D']], [], 2.5, 1 / 12, 16], ['W-then-A', [[1, 'W'], [2.6, 'A']], [], 2.5, 1 / 12, 16], ['W-then-S', [[1, 'W'], [2.6, 'S']], [], 2.5, 1 / 12, 16],
  ['W-then-A-swap', [[1, 'W'], [2.6, 'A']], [2.6], 2.5, 1 / 12, 16], ['side045', zig(0.45, 8), [], 1.9, 1 / 15, 32], ['side08', zig(0.8, 6), [], 2.4, 1 / 15, 32],
  ['let-go', [[1, 'W'], [2.6, '']], [], 2.5, 1 / 12, 16], ['mash', mash, mashSwap, 2, 1 / 12, 80]];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(out, { recursive: true });
  for (const [name, keys, swaps, from, every, count] of CASES) {
    const p = await b.newPage({ viewport: { width: 420, height: 420 } }); p.on('pageerror', e => console.log(name, 'ERROR', e.message));
    await p.route('**/*', r => r.request().url().includes('three.module.min.js') ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(three) }) : r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await p.addInitScript(() => { let t = 0, q = []; performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.__tick = (ms, draw) => { t += ms; const w = q; q = []; w.forEach(f => f(t)); }; });
    await p.goto('file://' + page_); await p.waitForFunction(() => window.ball, null, { polling: 100 }); await p.keyboard.press('Key' + letter);
    const picked = await p.evaluate(() => document.querySelector('#which [aria-pressed=true]').textContent);
    let k = 0, w = 0, n = 0, held = '';
    for (let i = 0; n < count; i++) { const s = i / 60;
      while (k < keys.length && keys[k][0] <= s + 1e-6) { for (const c of held) await p.keyboard.up(K[c]); held = keys[k][1]; for (const c of held) await p.keyboard.down(K[c]); k++; }
      while (w < swaps.length && swaps[w] <= s + 1e-6) { await p.keyboard.press('Space'); w++; }
      const shot = s >= from + n * every - 1e-6;
      const url = await p.evaluate(shot => { __tick(1000 / 60); return shot ? document.getElementById('c').toDataURL('image/jpeg', 0.9) : 0; }, shot);
      if (shot) fs.writeFileSync(`${out}/${name}-${String(n++).padStart(2, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64')); }
    console.log(picked, name, n, 'pictures'); await p.close(); }
  await b.close();
})();
