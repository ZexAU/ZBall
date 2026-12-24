// Steers the published page (a copy of it) letter by letter with keys, and saves stills. Knows nothing of who is behind a letter.
// node steer.js PAGE.html THREE.module.min.js OUT-DIR ball|free
const { chromium } = require('playwright'), fs = require('fs');
const [, , page, three, out] = process.argv;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const ball of process.argv[5] === 'free' ? [false] : [true]) for (const L of ['H', 'P', 'T']) {
    const p = await b.newPage({ viewport: { width: 760, height: 520 } }), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route('**/*', r => { const u = r.request().url(); if (/three\.module/.test(u)) return r.fulfill({ path: three, contentType: 'text/javascript' , headers: { 'access-control-allow-origin': '*' } }); if (/three\.core/.test(u)) return r.fulfill({ path: three.replace('module', 'core'), contentType: 'text/javascript' }); if (u === 'http://page.test/') return r.fulfill({ path: page, contentType: 'text/html' }); return r.abort(); });
    await p.addInitScript(() => { delete window.RTCPeerConnection; let t = 0, q = []; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.tick = n => { if (!t) t = performance.now(); for (let i = 0; i < n; i++) { t += 1000 / 60; const w = q; q = []; for (const f of w) f(t); } }; });
    await p.goto('http://page.test/'); await p.waitForFunction(() => window.sprintPage, null, { timeout: 30000, polling: 100 });
    await p.evaluate(() => { const g = HTMLCanvasElement.prototype.getContext; });
    await p.locator('#trial button', { hasText: new RegExp('^' + L + '$') }).click();
    await p.evaluate(() => tick(5)); if (!ball) await p.locator('#ball').click();
    await p.locator('#end').click();
    await p.evaluate(() => { document.querySelectorAll('#trial,#top,#pad,small,button').forEach(e => e.style.visibility = 'hidden'); const c = document.getElementById('c'); c.setPointerCapture = () => {}; c.hasPointerCapture = () => true; c.onpointermove({ pointerId: 1, movementX: 37.5, movementY: -45 }); c.hasPointerCapture = () => false; tick(60); });
    const log = [], shot = async n => { await p.evaluate(() => tick(1)); await p.screenshot({ path: `${out}/${ball ? 'ball' : 'free'}-${L}-${n}.jpg`, type: 'jpeg', quality: 80 }); log.push(await p.evaluate(() => { const s = sprintPage.now(); return s.man + ' ' + s.v.toFixed(1) + (s.sprinting ? 's' : '-') + (s.air || ''); })); };
    // 16 pictures of the start, 0.1 s apart; then 12 at full speed, 0.067 s apart; then the stick let go, 12 pictures, 0.12 s apart
    await p.keyboard.down('Shift'); await p.keyboard.down('KeyD');
    for (let i = 0; i < 16; i++) { await p.evaluate(() => tick(5)); await shot('a' + String(i).padStart(2, 0)); }
    await p.evaluate(() => tick(20));
    for (let i = 0; i < 12; i++) { await p.evaluate(() => tick(3)); await shot('b' + String(i).padStart(2, 0)); }
    await p.keyboard.up('KeyD'); await p.keyboard.up('Shift');
    for (let i = 0; i < 12; i++) { await p.evaluate(() => tick(6)); await shot('c' + String(i).padStart(2, 0)); }
    console.log(ball ? 'ball' : 'free', L, log.join(' | '), errs.join(';')); await p.close();
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
