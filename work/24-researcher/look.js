// look.js PAGE OUT: opens the page in Chromium with the frame loop as it is off, plays sticks through the game's own steps, takes pictures.
const GAME = process.env.GAME || '/home/user/game', { chromium } = require(GAME + '/node_modules/playwright'), fs = require('fs'), path = require('path');
const [PAGE, OUT] = process.argv.slice(2), NM = GAME + '/node_modules/', PRE = { 'https://cdn.jsdelivr.net/npm/three@0.170.0/': 'three/', 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/': '@dimforge/rapier3d-compat/', 'https://cdn.jsdelivr.net/npm/lil-gui@0.20.0/': 'lil-gui/' };
const ty = f => /\.m?js$/.test(f) ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html';
const open = async (o = {}) => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await b.newPage({ viewport: o.view || { width: 960, height: 600 } }), errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', r => { const u = r.request().url().split('?')[0]; for (const k in PRE) if (u.startsWith(k)) return r.fulfill({ path: NM + PRE[k] + u.slice(k.length), contentType: ty(u) });
    if (u.startsWith('http://in1.test/')) { const f = path.join(PAGE, u.slice(16) || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: ty(f), headers: o.csp ? { 'content-security-policy': o.csp } : {} }) : r.fulfill({ status: 404, body: '' }); } return r.abort(); });
  await page.addInitScript(f => { if (f) window.requestAnimationFrame = () => 0; }, o.live ? false : true);
  await page.goto('http://in1.test/index.html'); await page.waitForFunction(() => window.__in1, null, { timeout: 15000, polling: 100 }).catch(e => { console.log(errors); throw e; }); return { b, page, errors };
};
module.exports = { open };
if (require.main === module) (async () => { const { b, page, errors } = await open(); console.log('started', errors);
  fs.mkdirSync(OUT, { recursive: true });
  // name, then [seconds, x, y, more] pieces; a picture at each listed time
  const SETS = JSON.parse(process.argv[4] || '[["run",[[0.5,0,0],[1.6,1,0],[1.6,-1,0],[1,0,0]],[0.4,0.7,0.9,1.3,1.8,2.2,2.3,2.4,2.6,3.0,4.0,4.6]]]');
  await page.evaluate(() => { window.__sc = null; const own = input.sample.bind(input); input.sample = () => Object.assign(own(), { rs: { x: 0, y: 0, m: 0 } }, window.__sc || {}); window.__T = 1000; last = 1000; const real = renderer.render.bind(renderer); window.__draw = false; renderer.render = (s, c) => { if (window.__draw) real(s, c); };
    window.__go = (n, inp, more) => { for (let k = 0; k < n; k++) { __sc = Object.assign({}, inp, k === 0 ? more : {}); __T += 1000 / 60; __draw = k === n - 1; frame(__T); } const t = playerBody.translation(); return [t.x, t.z, pl.vx, pl.vz, pl.yaw, stance.mode, !!(CTX.att.man && CTX.att.man.act)].map(v => typeof v === 'number' ? +v.toFixed(2) : v).join(' '); }; });
  for (const [name, plan, at, sets] of SETS) { let t = 0, i = 0; await page.evaluate(sets => { window.__before = 1; Object.assign(P, { manIn: 1, isoZoom: 9, manNoBall: 1 }, sets || {}); const y = playerBody.translation().y, q = { x: 0, y, z: (sets || {}).z0 || 0 }; playerBody.setTranslation(q, true); playerBody.setNextKinematicTranslation(q); Object.assign(pl, { vx: 0, vz: 0, yaw: 0 }); CTX.att.man = null; if (P.manNoBall === 0) { ballMesh.visible = true; pl.finGather = null; ctl.pending = null; recallBall(); } if (window.__before) eval((sets || {}).run || ''); __go(30, { x: 0, y: 0 }); }, sets);
    for (const [d, x, y, more] of plan) { let left = Math.round(d * 60), first = true; while (left > 0) { const next = i < at.length ? Math.max(1, Math.round((at[i] - t) * 60)) : left, n = Math.min(left, next);
      const st = await page.evaluate(([n, inp, more]) => __go(n, inp, more), [n, { x, y }, first ? more || {} : {}]); first = false; left -= n; t += n / 60;
      if (i < at.length && t >= at[i] - 1e-6) { i++; const f = `${OUT}/${name}-${String(i).padStart(2, '0')}.jpg`; const c = await page.evaluate(() => { const v = player.position.clone(); v.y = 0.2; v.project(activeCam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
        await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip: { x: Math.max(0, Math.min(960 - 240, c[0] - 120)), y: Math.max(0, Math.min(600 - 270, c[1] - 160)), width: 240, height: 270 } }); console.log(name, i, t.toFixed(2), st); } } } }
  console.log('errors', errors);
  await b.close(); })();
