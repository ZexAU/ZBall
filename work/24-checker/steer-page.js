// steer-page.js GAME PAGE OUT: opens "In the game 1" (PAGE, built by make-page.py; the published files are the same byte for byte) and Trial A2's own page,
// presses the same keys at the same moments in both, 60 pictures a second of page time, and writes where each man is and pictures side by side.
const [GAME, PG, OUT] = process.argv.slice(2), fs = require('fs'), path = require('path'), { chromium } = require(GAME + '/node_modules/playwright');
const NM = GAME + '/node_modules/', A2 = path.join(__dirname, '../20-researcher/trial-a2.html');
const type = f => /js$/.test(f) ? 'text/javascript' : /css$/.test(f) ? 'text/css' : 'text/html';
// [from s, to s, keys]
const PLAN = [[1, 2.4, 'KeyD'], [2.4, 3.8, 'KeyA'], [3.8, 5, ''], [5, 5.45, 'KeyD'], [5.45, 5.9, 'KeyA'], [5.9, 6.35, 'KeyD'], [6.35, 6.8, 'KeyA'], [6.8, 8, ''], [8, 9, 'KeyW'], [9, 10, 'KeyD'], [10, 11, 'KeyS'], [11, 12, 'KeyA'], [12, 13.2, '']];
const clock = () => { let t = 0, q = [], id = 0; performance.now = () => t; window.requestAnimationFrame = f => { q.push(f); return ++id; }; window.__tick = ms => { t += ms; const r = q; q = []; for (const f of r) f(t); }; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (root, url) => { const p = await b.newPage({ viewport: { width: 640, height: 480 } }); p.on('pageerror', e => console.log('error', String(e))); await p.addInitScript(clock);
    await p.route('**/*', r => { const u = r.request().url().split('?')[0]; for (const [a, d] of [['three@0.170.0/', 'three/'], ['@dimforge/rapier3d-compat@0.21.0/', '@dimforge/rapier3d-compat/'], ['lil-gui@0.20.0/', 'lil-gui/']]) { const i = u.indexOf('npm/' + a); if (i > 0) return r.fulfill({ path: NM + d + u.slice(i + 4 + a.length), contentType: 'text/javascript' }); }
      if (u.startsWith('http://t.test/')) { const f = u.endsWith('/a2.html') ? A2 : path.join(root, u.slice(14)); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: type(f) }) : r.fulfill({ status: 404, body: '' }); } return r.abort(); });
    await p.goto('http://t.test/' + url); return p; };
  const res = {};
  for (const [name, url, ready, pos] of [['a2', 'a2.html', 'window.man', '[man.x,man.z,man.yaw,man.x,man.z]'], ['new', 'index.html', 'window.__in1', '(()=>{const t=playerBody.translation(),m=pl_man();return [t.x,t.z,pl.yaw,m.x,m.z]})()'], ['today', 'index.html', 'window.__in1', '(()=>{const t=playerBody.translation();return [t.x,t.z,pl.yaw,t.x,t.z]})()']]) {
    const p = await open(PG, url); await p.waitForFunction(ready, null, { timeout: 90000, polling: 100 });
    if (name !== 'a2') await p.addScriptTag({ content: 'function pl_man(){return CTX.att.man&&CTX.att.man.m||{x:NaN,z:NaN}}' + (name === 'today' ? ';document.querySelector("#in1 [data-m=\'0\']").click();' : '') });
    const rows = []; let down = '';
    for (let f = 0; f < 13.2 * 60; f++) { const t = f / 60, k = (PLAN.find(q => t >= q[0] && t < q[1]) || [0, 0, ''])[2];
      if (k !== down) { if (down) await p.keyboard.up(down); if (k) await p.keyboard.down(k); down = k; }
      rows.push([t, ...await p.evaluate(e => { window.__tick(1000 / 60); return (0, eval)(e); }, pos)]);
      if (f % 6 === 0) await p.screenshot({ path: `${OUT}/${name}-${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 80 }); }
    res[name] = rows; await p.close(); }
  fs.writeFileSync(OUT + '/steer.json', JSON.stringify(res)); await b.close();
  const at = (r, t) => r[Math.round(t * 60)], say = (n, f) => console.log(n.padEnd(46), ['a2', 'new', 'today'].map(k => f(res[k]).toFixed(2).padStart(8)).join(''));
  console.log(''.padEnd(46), '      a2     new   today');
  const path_ = (r, a, z) => { let s = 0; for (let i = Math.round(a * 60) + 1; i <= z * 60 && i < r.length; i++) s += Math.hypot(r[i][1] - r[i - 1][1], r[i][2] - r[i - 1][2]); return s; };
  for (const q of PLAN) say(`${q[0]}-${q[1]} s ${q[2] || 'nothing'}: metres run`, r => path_(r, q[0], q[1]));
  // screen-right is (cos45, -sin45) with the camera at 45 degrees
  const R = (r, t) => { const a = at(r, t); return (a[1] - a[2]) * Math.SQRT1_2; };
  say('thrown right back at 2.4: runs on, m', r => { let m = 0; for (let t = 2.4; t < 3.8; t += 1 / 60) m = Math.max(m, R(r, t) - R(r, 2.4)); return m; });
  say('body to drawn man, most, m', r => Math.max(...r.slice(5).map(a => Math.hypot(a[1] - a[4], a[2] - a[5]))));
})();
