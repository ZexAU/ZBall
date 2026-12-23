// steer.js THREE.min.js PAGE.html OUTDIR [part parts]: opens Ball trial C as a person would, presses real keys, steps its clock at 60 pictures a second, keeps pictures.
const [three, page_, out, part = 0, parts = 1] = process.argv.slice(2), fs = require('fs'), { chromium } = require('/opt/node22/lib/node_modules/playwright');
const K = { W: 'KeyW', A: 'KeyA', S: 'KeyS', D: 'KeyD' };
// name, [second, keys held], [seconds at which Space is pressed], from, to, every
const CASES = [
  ['stand', [], [], 1, 2.5, 0.1],
  ['stand-swap', [], [1.5], 1.4, 2.9, 0.1],
  ['run-D', [[1, 'D']], [], 2.2, 3.7, 0.1],
  ['run-A', [[1, 'A']], [], 2.2, 3.7, 0.1],
  ['start-W', [[1, 'W']], [], 0.95, 2.45, 0.1],
  ['W-then-D', [[1, 'W'], [2.6, 'D']], [], 2.5, 4, 0.1],
  ['W-then-A', [[1, 'W'], [2.6, 'A']], [], 2.5, 4, 0.1],
  ['W-then-S', [[1, 'W'], [2.6, 'S']], [], 2.5, 4, 0.1],
  ['W-then-A-swap', [[1, 'W'], [2.6, 'A']], [2.6], 2.5, 4, 0.1],
  ['W-then-D-swap', [[1, 'W'], [2.6, 'D']], [2.6], 2.5, 4, 0.1],
  ['side045', [[1, 'D'], [1.45, 'A'], [1.9, 'D'], [2.35, 'A'], [2.8, 'D'], [3.25, 'A'], [3.7, 'D']], [], 1.9, 3.4, 0.1],
  ['side08', [[1, 'D'], [1.8, 'A'], [2.6, 'D'], [3.4, 'A'], [4.2, 'D']], [], 2.4, 3.9, 0.1],
  ['let-go', [[1, 'W'], [2.6, '']], [], 2.5, 4, 0.1]
];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(out, { recursive: true });
  for (const [name, keys, swaps, from, to, every] of CASES.filter((_, i) => i % parts == part)) {
    const p = await b.newPage({ viewport: { width: 640, height: 640 } }); p.on('pageerror', e => console.log(name, 'ERROR', e.message));
    await p.route('**/*', r => r.request().url().includes('three.module.min.js') ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(three) }) : r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await p.addInitScript(() => { let t = 0, q = []; performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.__tick = ms => { t += ms; const w = q; q = []; w.forEach(f => f(t)); return w.length; }; });
    await p.goto('file://' + page_); await p.waitForFunction(() => window.ball, null, { polling: 100 });
    let held = '', k = 0, n = 0, w = 0, next = from;
    for (let i = 0; i <= Math.round(to * 60); i++) { const s = i / 60;
      while (k < keys.length && keys[k][0] <= s + 1e-6) { for (const c of held) await p.keyboard.up(K[c]); held = keys[k][1]; for (const c of held) await p.keyboard.down(K[c]); k++; }
      while (w < swaps.length && swaps[w] <= s + 1e-6) { await p.keyboard.press('Space'); w++; }
      const shot = s >= next - 1e-6 && n < 15;
      const url = await p.evaluate(shot => { __tick(1000 / 60); return shot ? document.getElementById('c').toDataURL('image/jpeg', 0.9) : 0; }, shot);
      if (shot) { fs.writeFileSync(`${out}/${name}-${String(n++).padStart(2, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64')); next += every; } }
    console.log(name, n, 'pictures'); await p.close(); }
  await b.close();
})();
