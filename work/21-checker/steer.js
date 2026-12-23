// steer.js THREE.min.js PAGE OUTDIR: the checker's own turn at the stick of Trial A2: real keys, the page's clock stepped, a picture every 0.12 s
const [three, page, out] = process.argv.slice(2), fs = require('fs'), { chromium } = require('/opt/node22/lib/node_modules/playwright');
const C = { WthenS: [[1, 'KeyW'], [2.7, 'KeyS']], DthenA: [[1, 'KeyD'], [2.7, 'KeyA']], side06: [[1, 'KeyD'], [1.6, 'KeyA'], [2.2, 'KeyD'], [2.8, 'KeyA'], [3.4, 'KeyD']], letgo: [[1, 'KeyW'], [2.7, null]] };
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(out, { recursive: true });
  for (const [n, k] of Object.entries(C)) { const p = await b.newPage({ viewport: { width: 420, height: 420 } }); p.on('pageerror', e => console.log(n, e.message));
    await p.route('**/*', r => r.request().url().includes('three.module') ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(three) }) : r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await p.addInitScript(() => { let t = 0, q = []; performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.__tick = ms => { t += ms; const w = q; q = []; w.forEach(f => f(t)); }; });
    await p.goto('file://' + page); await p.waitForFunction(() => window.man, null, { timeout: 60000, polling: 100 }); let i = 0, held = null, z = 0;
    for (let f = 0; f < 60 * 4.3; f++) { while (i < k.length && k[i][0] <= f / 60) { if (held) await p.keyboard.up(held); held = k[i++][1]; if (held) await p.keyboard.down(held); } await p.evaluate(() => __tick(1000 / 60)); if (f / 60 >= 2.6 && (f - 156) % 7 === 0 && z < 14) await p.screenshot({ path: `${out}/${n}-${String(z++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); } await p.close(); }
  await b.close(); })();
