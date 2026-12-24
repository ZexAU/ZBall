// newman-page.js (M178): the visit ?man=new in a real page (Chromium), from this folder or from a web address.
//   node tools/newman-page.js [--url https://zexau.github.io/ZBall/] [--shots FOLDER]    he is on (read back from the game), a made-up pad: dribble, X, right stick, O; the row changes him and back; errors; and a plain visit asks for no byte of his (line 5)
'use strict';
const { launch, ROOT } = require('./page'), fs = require('fs'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, URL_ = arg('--url', ''), OUT = arg('--shots', '');
const NM = path.join(ROOT, 'node_modules'), CDN = { 'https://cdn.jsdelivr.net/npm/three@0.170.0/': NM + '/three/', 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/': NM + '/@dimforge/rapier3d-compat/', 'https://cdn.jsdelivr.net/npm/lil-gui@0.20.0/': NM + '/lil-gui/' };
const type = f => /\.m?js$/.test(f) ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.wasm') ? 'application/wasm' : 'text/html';
async function open(browser, query, w = 1280, h = 800) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, ignoreHTTPSErrors: false }), errors = [], asked = [], base = URL_ || 'http://game.test/';
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('request', r => { if (/newman/.test(r.url())) asked.push(r.url()); });
  if (!URL_) await page.route('http://game.test/**', r => { const f = path.join(ROOT, r.request().url().slice(17).split('?')[0] || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: type(f) }) : r.fulfill({ status: 404, body: 'nf' }); });
  await page.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); for (const [a, d] of Object.entries(CDN)) if (u.startsWith(a)) return r.fulfill({ path: d + u.slice(a.length), contentType: type(u) }); return r.continue(); });
  await page.addInitScript(() => { const g = window.__gp = { connected: true, id: 'made up', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [g]; });
  await page.goto(base + query); await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 }); return { page, errors, asked };
}
const pad = (page, axes, buttons = []) => page.evaluate(([a, b]) => { __gp.axes = a; __gp.buttons.forEach((q, i) => { q.pressed = b.includes(i); q.value = q.pressed ? 1 : 0; }); }, [axes, buttons]);
const state = page => page.evaluate(() => (0, eval)(`(() => { const p = playerBody.translation(), b = ballBody.translation(); return { on: nmOn(), who: NM && NM.who, his: !!(NM && NM.b), ctl: ctl.state, pend: ctl.pending ? ctl.pending.kind : null, hand: stance.hand, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), v: +Math.hypot(pl.vx, pl.vz).toFixed(2), ball: [b.x, b.y, b.z].map(v => +v.toFixed(2)), t: +simTime.toFixed(2), menu: gameMenu.open }; })()`));
async function main() {
  const browser = await launch(); let ok = true; const say = (t, g) => { console.log((g ? 'ok   ' : 'FAIL ') + t); if (!g) ok = false; };
  { const { page, errors, asked } = await open(browser, ''); await page.waitForTimeout(1500); say('a plain visit: ' + asked.length + ' of his files asked for, switch ' + await page.evaluate(() => (0, eval)('P.newMan')) + ', ' + errors.length + ' errors ' + errors.join(' | '), !asked.length && !errors.length); await page.close(); }
  const { page, errors, asked } = await open(browser, '?man=new'); let n = 0; const shot = async t => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, String(n++).padStart(2, '0') + '-' + t + '.png') }); } };
  await page.waitForTimeout(1500); let s = await state(page); say('?man=new: he is on, Practice, ' + JSON.stringify(s), s.on && s.who === 'man' && s.his && !s.menu && asked.length > 5); await shot('stand');
  await pad(page, [0, -1, 0, 0]); await page.waitForTimeout(1200); const a = await state(page); say('left stick: he runs, ' + JSON.stringify(a), a.v > 1.5); await shot('run');
  const h0 = a.hand; await pad(page, [0, 0, 0, 0], [0]); await page.waitForTimeout(250); await pad(page, [0, 0, 0, 0]); await page.waitForTimeout(1200); const b = await state(page); say('X: the other hand, ' + h0 + ' > ' + b.hand, b.hand === -h0);
  await pad(page, [0, 0, 0, -1]); let sh = null; for (let i = 0; i < 40 && !sh; i++) { await page.waitForTimeout(50); const q = await state(page); if (q.pend === 'shot') { sh = q; await shot('shot'); } } await page.waitForTimeout(350); await pad(page, [0, 0, 0, 0]); await page.waitForTimeout(500); const c = await state(page); say('right stick: a shot, then ' + JSON.stringify(c), !!sh && c.ctl === 'free'); await shot('after');
  await pad(page, [0, 0, 0, 0], [1]); await page.waitForTimeout(200); await pad(page, [0, 0, 0, 0]); await page.waitForTimeout(1500); const d = await state(page); say('O: nothing breaks, he has his body again, ' + JSON.stringify(d), d.who === 'man');
  await pad(page, [0, 0, 0, 0], [9]); await page.waitForTimeout(150); await pad(page, [0, 0, 0, 0]); await page.waitForTimeout(400); await shot('menu'); const text = await page.evaluate(() => document.getElementById('menu').innerText); say('the pause menu has the row' , /Trial A5/.test(text));
  await pad(page, [0, 0, 0, 0], [13]); await page.waitForTimeout(120); await pad(page, [0, 0, 0, 0]); await page.waitForTimeout(200); await shot('menu-row'); const row = await page.evaluate(() => document.getElementById('menu').innerText); say('the credits stand there', /ACCAD/.test(row) && /SkillMimic/.test(row));
  await pad(page, [0, 0, 0, 0], [15]); await page.waitForTimeout(120); await pad(page, [0, 0, 0, 0]); await page.waitForTimeout(200); const e = await state(page); say('the row: today\'s man', !e.on);
  await pad(page, [0, 0, 0, 0], [14]); await page.waitForTimeout(120); await pad(page, [0, 0, 0, 0]); await page.waitForTimeout(200); const f = await state(page); say('and him again', f.on);
  await page.keyboard.press('Escape'); say(errors.length + ' errors ' + errors.join(' | '), !errors.length); await browser.close(); console.log(ok ? 'The visit works' : 'THE VISIT FAILED'); if (!ok) process.exitCode = 1;
}
module.exports = { open, pad, state };
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
