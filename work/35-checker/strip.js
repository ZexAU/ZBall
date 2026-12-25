// strip.js: pictures. node strip.js build|before shot|l2 FOLDER
'use strict';
const path = require('path'), fs = require('fs'), { ROOTS } = require('./common'), [, , which, what, OUT] = process.argv, { open, launch } = require(path.join(ROOTS[which], 'tools/page.js'));
(async () => { const browser = await launch(), { page } = await open(browser, ROOTS[which], { freeze: true, query: '?man=new', viewport: { width: 1280, height: 800 } }); fs.mkdirSync(OUT, { recursive: true });
  await page.evaluate(() => (0, eval)(`var __now = 1e6; Object.defineProperty(performance, 'now', { value: () => __now, configurable: true }); var __draw = renderer.render.bind(renderer), __P = { x: 0, y: 0, rs: { x: 0, y: 0, m: 0 } }; input.sample = () => __P;
    var __go = (n, f) => { renderer.render = () => {}; for (let i = 0; i < n; i++) { __P = f(i); if (i === n - 1) renderer.render = __draw; __now += 1000 / 60; frame(__now); } }; document.getElementById('help').style.display = 'none';
    var __w = (x, z) => { const k = Math.cos(camYaw), n = Math.sin(camYaw); return { x: x * k - z * n, y: -(x * n + z * k), rs: { x: 0, y: 0, m: 0 } }; };`));
  const at = () => page.evaluate(() => (0, eval)(`(() => { const p = playerBody.translation(), v = new THREE.Vector3(p.x, 1, p.z).project(activeCam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })()`));
  const snap = async n => { const [x, y] = await at(), W = 300, H = 380; await page.screenshot({ path: path.join(OUT, n + '.png'), clip: { x: Math.max(0, Math.min(1280 - W, x - W / 2)), y: Math.max(0, Math.min(800 - H, y - H / 2)), width: W, height: H } }); };
  const go = (n, body) => page.evaluate(([n, b]) => (0, eval)(`__go(${n}, i => { ${b} })`), [n, body]);
  if (what === 'shot') { await page.evaluate(() => (0, eval)('nmReset({ x: 2, z: 3, yaw: 1.2, ball: true })')); await go(75, 'return __w(0.9, -0.3)'); const up = 'return { ...__w(0, 0), rs: { x: 0, y: 1, m: 1 } }'; await snap('00-tilt'); for (let k = 1; k <= 13; k++) { await go(3, up); await snap(String(k).padStart(2, '0')); } }
  else { await page.evaluate(() => (0, eval)('nmReset({ x: 4, z: 2, yaw: 1.2, ball: true })')); await go(60, 'return __w(0.9, -0.3)'); await snap('00-press'); for (let k = 1; k <= 13; k++) { await go(9, `const g = 1.3 + (${k} * 9 + i) / 60 * 1.6; return { ...__w(Math.sin(g), Math.cos(g)), protect: true }`); await snap(String(k).padStart(2, '0')); } }
  await browser.close(); })().catch(e => { console.error(e); process.exit(1); });
