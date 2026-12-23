// the page built by make-page.py, opened with its frame loop stopped and three, Rapier and lil-gui served from GAME/node_modules
const fs = require('fs'), path = require('path');
module.exports = async (GAME, PG) => { const { chromium } = require(path.resolve(GAME, 'node_modules/playwright')), NM = path.resolve(GAME, 'node_modules') + '/';
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 560 } }); p.on('pageerror', e => console.log('page error', String(e)));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.route('**/*', r => { const u = r.request().url().split('?')[0]; for (const [a, d] of [['three@0.170.0/', 'three/'], ['@dimforge/rapier3d-compat@0.21.0/', '@dimforge/rapier3d-compat/'], ['lil-gui@0.20.0/', 'lil-gui/']]) { const i = u.indexOf('npm/' + a); if (i > 0) return r.fulfill({ path: NM + d + u.slice(i + 4 + a.length), contentType: 'text/javascript' }); }
    if (u.startsWith('http://t.test/')) { const f = path.join(PG, u.slice(14)); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: /js$/.test(f) ? 'text/javascript' : /css$/.test(f) ? 'text/css' : 'text/html' }) : r.fulfill({ status: 404, body: '' }); } return r.abort(); });
  await p.goto('http://t.test/index.html'); await p.waitForFunction('window.__in1', null, { timeout: 90000, polling: 100 }); return { b, p }; };
