// steer-blind.js THREE.min.js OUTDIR [seed cases]: opens both pages (Trial A and Trial A2) with the title hidden, presses real keys, steps the page's clock.
// Which page is X and which is Y is drawn by chance for EACH case and written to OUTDIR/key.json, to be opened only after judging. One strip a case and side.
const [three, out] = process.argv.slice(2), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const W = path.resolve(__dirname, '..'), PAGES = { A: W + '/11-researcher/trial-a.html', A2: W + '/20-researcher/trial-a2.html' };
const K = { W: 'KeyW', A: 'KeyA', S: 'KeyS', D: 'KeyD' };
const side = (t, n) => Array.from({ length: n }, (_, i) => [1 + i * t, i % 2 ? 'A' : 'D']);
const CASES = [ // name, [second, keys held], from, to, seconds between pictures
  ['stand', [], 1, 3.2, 0.2], ['startD', [[1, 'D']], 0.95, 2.05, 0.1], ['startS', [[1, 'S']], 0.95, 2.05, 0.1],
  ['WthenS', [[1, 'W'], [2.6, 'S']], 2.55, 4.0, 0.12], ['WthenS-b', [[1, 'W'], [2.85, 'S']], 2.8, 4.25, 0.12], ['WthenS-c', [[1, 'W'], [3.05, 'S']], 3.0, 4.45, 0.12],
  ['DthenA', [[1, 'D'], [2.7, 'A']], 2.65, 4.1, 0.12],
  ['WthenD', [[1, 'W'], [2.6, 'D']], 2.55, 3.75, 0.1], ['WthenAS', [[1, 'W'], [2.6, 'AS']], 2.55, 4.0, 0.12], ['letgo', [[1, 'W'], [2.6, '']], 2.55, 4.0, 0.12],
  ['side03', side(0.3, 8), 1.6, 2.8, 0.1], ['side06', side(0.6, 6), 2.2, 3.4, 0.1], ['side08', side(0.8, 6), 2.6, 4.2, 0.13], ['side1', side(1, 5), 3, 5, 0.17]
];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), key = {}; fs.mkdirSync(out + '/raw', { recursive: true });
  const one = async ([name, keys, from, to, every]) => {
    const flip = crypto.randomInt(2); key[name] = flip ? { X: 'A2', Y: 'A' } : { X: 'A', Y: 'A2' };
    for (const L of ['X', 'Y']) {
      const p = await b.newPage({ viewport: { width: 520, height: 520 } }); p.on('pageerror', e => console.log(name, L, 'ERROR', e.message));
      await p.route('**/*', r => r.request().url().includes('three.module.min.js') ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(three) }) : r.request().url().startsWith('file:') ? r.continue() : r.abort());
      await p.addInitScript(() => { let t = 0, q = []; performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.__tick = ms => { t += ms; const w = q; q = []; w.forEach(f => f(t)); return w.length; }; });
      await p.goto('file://' + PAGES[key[name][L]]); await p.addStyleTag({ content: 'h1,p,#pad{display:none!important}' }); await p.waitForFunction(() => window.man, null, { timeout: 60000, polling: 100 });
      let held = '', next = from, k = 0, n = 0;
      for (let i = 0; i <= Math.round(to * 60); i++) {
        const s = i / 60;
        while (k < keys.length && keys[k][0] <= s + 1e-6) { for (const c of held) await p.keyboard.up(K[c]); held = keys[k][1]; for (const c of held) await p.keyboard.down(K[c]); k++; }
        await p.evaluate(() => __tick(1000 / 60));
        if (s >= next - 1e-6) { await p.screenshot({ path: `${out}/raw/${name}-${L}-${String(n++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85 }); next += every; }
      }
      await p.close();
    }
    console.log(name, 'done');
  };
  { const q = [...CASES]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); })); }
  fs.writeFileSync(out + '/key.json', JSON.stringify(key)); await b.close();
})();
