// steer.js THREE.min.js PAGE.html OUTDIR [case ...]: opens the page as a person would, real keys, the page's clock stepped by 1/60 s, a picture every so often.
const [three, page_, out, ...only] = process.argv.slice(2), fs = require('fs');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const K = { W: 'KeyW', A: 'KeyA', S: 'KeyS', D: 'KeyD', c: 'ShiftLeft' };
const T = 2.4; // the throw back
// name, [second, keys], from, to, every
const base = {
  plain: [[[1, 'W'], [T, 'S']], T, T + 2.0, 0.1],
  early_side: [[[1, 'W'], [T, 'S'], [T + 0.2, 'D']], T, T + 1.5, 0.1],
  early_ahead: [[[1, 'W'], [T, 'S'], [T + 0.2, 'W']], T, T + 1.5, 0.1],
  late_side: [[[1, 'W'], [T, 'S'], [T + 0.55, 'D']], T + 0.3, T + 1.8, 0.1],
  late_other: [[[1, 'W'], [T, 'S'], [T + 0.55, 'A']], T + 0.3, T + 1.8, 0.1],
  late_ahead: [[[1, 'W'], [T, 'S'], [T + 0.55, 'W']], T + 0.3, T + 1.8, 0.1],
  letgo: [[[1, 'W'], [T, 'S'], [T + 0.55, '']], T + 0.3, T + 1.8, 0.1],
  crouch: [[[1, 'W'], [T, 'S'], [T + 0.55, 'c']], T + 0.3, T + 1.8, 0.1]
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  fs.mkdirSync(out, { recursive: true });
  for (const way of process.env.WAYS || 'ABC') for (const [n0, [keys, from, to, every]] of Object.entries(base)) {
    if (only.length && !only.includes(n0)) continue;
    const name = way + '_' + n0, p = await b.newPage({ viewport: { width: 640, height: 480 } });
    p.on('pageerror', e => console.log(name, 'ERROR', e.message));
    await p.route('**/*', r => r.request().url().includes('three.module.min.js') ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(three) }) : r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await p.addInitScript(() => { let t = 0, q = []; performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.__tick = ms => { t += ms; const w = q; q = []; w.forEach(f => f(t)); return w.length; }; });
    await p.goto('file://' + page_); await p.waitForTimeout(900);
    await p.keyboard.press('Digit' + ('ABC'.indexOf(way) + 1));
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
