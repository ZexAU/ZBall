// steer.js THREE.min.js TRIAL-A.html OUTDIR: opens the page as a person would, presses real keys, steps the page's clock and keeps pictures.
const [three, page_, out] = process.argv.slice(2), fs = require('fs');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const K = { W: 'KeyW', A: 'KeyA', S: 'KeyS', D: 'KeyD' };
// each: name, [second, keys held], from, to, every (seconds of pictures)
const CASES = [
  ['stand', [], 1, 3.4, 0.2],
  ['startD', [[1, 'D']], 0.95, 2.05, 0.1],
  ['startS', [[1, 'S']], 0.95, 2.05, 0.1],
  ['WthenS', [[1, 'W'], [2.6, 'S']], 2.55, 4.3, 0.15],
  ['WthenD', [[1, 'W'], [2.6, 'D']], 2.55, 3.65, 0.1],
  ['letgo', [[1, 'W'], [2.6, '']], 2.55, 4.3, 0.15],
  ['side03', [[1, 'D'], [1.3, 'A'], [1.6, 'D'], [1.9, 'A'], [2.2, 'D'], [2.5, 'A'], [2.8, 'D'], [3.1, 'A']], 1.6, 2.8, 0.1],
  ['side06', [[1, 'D'], [1.6, 'A'], [2.2, 'D'], [2.8, 'A'], [3.4, 'D'], [4, 'A']], 2.2, 3.4, 0.1],
  ['side1', [[1, 'D'], [2, 'A'], [3, 'D'], [4, 'A'], [5, 'D']], 3, 4.9, 0.16]
];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  fs.mkdirSync(out, { recursive: true });
  for (const [name, keys, from, to, every] of CASES) {
    const p = await b.newPage({ viewport: { width: 900, height: 620 } });
    p.on('pageerror', e => console.log(name, 'ERROR', e.message));
    await p.route('**/*', r => r.request().url().includes('three.module.min.js') ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(three) }) : r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await p.addInitScript(() => { let t = 0, q = []; performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.__tick = ms => { t += ms; const w = q; q = []; w.forEach(f => f(t)); return w.length; }; });
    await p.goto('file://' + page_); await p.waitForTimeout(1200);
    let held = '', next = from, k = 0, n = 0;
    for (let i = 0; i <= Math.round(to * 60); i++) {
      const s = i / 60;
      while (k < keys.length && keys[k][0] <= s + 1e-6) { for (const c of held) await p.keyboard.up(K[c]); held = keys[k][1]; for (const c of held) await p.keyboard.down(K[c]); k++; }
      const ran = await p.evaluate(() => __tick(1000 / 60)); if (!ran && !i) console.log(name, 'no frame asked for');
      if (s >= next - 1e-6) { await p.screenshot({ path: `${out}/${name}-${String(n++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85 }); next += every; }
    }
    console.log(name, n, 'pictures'); await p.close();
  }
  await b.close();
})();
