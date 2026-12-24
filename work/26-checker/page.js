// page.js: the built page in Chromium as claude.ai serves it (no WebRTC), an Xbox-like pad that I move, pictures stepped by hand. const { open } = require('./page')
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
exports.open = async (GAME, PAGE, o = {}) => {
  const { chromium } = require(GAME + '/node_modules/playwright'), M = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
  const srv = http.createServer((q, r) => { const f = path.join(PAGE, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': M[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(k => srv.listen(0, k));
  const exe = fs.readdirSync('/opt/pw-browsers').filter(d => /^chromium-/.test(d)).map(d => `/opt/pw-browsers/${d}/chrome-linux64/chrome`)[0], br = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await br.newPage({ viewport: { width: o.w || 900, height: o.h || 560 } }), errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.route('**/*', r => { const u = r.request().url(); if (u.includes('/three@')) return r.fulfill({ path: GAME + '/node_modules/three/build/three.module.js', contentType: 'text/javascript' }); if (u.includes('rapier3d')) return r.fulfill({ path: GAME + '/node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs', contentType: 'text/javascript' }); if (u.includes('lil-gui')) return r.fulfill({ path: GAME + '/node_modules/lil-gui/dist/lil-gui.esm.min.js', contentType: 'text/javascript' }); return u.includes('localhost') ? r.continue() : r.abort(); });
  await pg.addInitScript(() => { delete window.RTCPeerConnection; delete window.webkitRTCPeerConnection; const B = i => ({ pressed: false, value: 0 }); window.__p = { connected: true, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping: 'standard', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, B) }; navigator.getGamepads = () => [window.__p, null, null, null];
    const raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.requestAnimationFrame = f => window.__hold ? (window.__next = f, 0) : raf(f); });
  await pg.goto(`http://localhost:${srv.address().port}/`); await pg.waitForFunction(() => window.__ready === true && !document.getElementById('loading'), null, { timeout: 120000 }); await pg.evaluate(() => { window.__hold = true; }); await pg.waitForTimeout(500);
  await pg.evaluate(() => { window.__now = performance.now(); last = window.__now;
    window.__set = p => { const g = window.__p; g.axes = [p.x || 0, -(p.y || 0), p.rs ? p.rs.x : 0, p.rs ? -p.rs.y : 0]; for (const [i, v] of [[0, p.jump], [6, p.protect]]) g.buttons[i] = { pressed: !!v, value: v ? 1 : 0 }; };
    const R = renderer.render.bind(renderer); window.__draw = false; renderer.render = (s, c) => { if (window.__draw) R(s, c); };
    window.__pics = (n, f) => { for (let i = 0; i < n; i++) { if (f) window.__set(f()); window.__draw = i === n - 1; window.__now += 1000 / 30; const k = window.__next || frame; k(window.__now); } }; });
  return { pg, errs, shot: async (n, clip) => pg.screenshot({ path: n, type: 'jpeg', quality: 80, clip }), end: async () => { await br.close(); srv.close(); } };
};
