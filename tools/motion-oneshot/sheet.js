// sheet.js: node tools/motion-oneshot/sheet.js [drill ...] : a contact sheet of each drill, drawn by the sandbox page itself in headless Chromium, into tools/motion-oneshot/sheets/.
// Needs playwright and three (npm i), or PLAYWRIGHT, THREE_FILE and CHROMIUM pointing at them.   --win a,b  --n 10  --views close,side,front,top  --out dir
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'); const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const three = process.env.THREE_FILE || path.join(__dirname, '../../node_modules/three/build/three.module.min.js'), Body = require('./body.js');
const V = { close: [45, 20, 2.7], side: [270, 4, 2.5], front: [0, 6, 2.5], back: [180, 12, 2.5], top: [90, 86, 2.6], q: [135, 15, 2.6] };
(async () => {
  const av = process.argv.slice(2), opt = (k, d) => { const i = av.indexOf('--' + k); return i < 0 ? d : av.splice(i, 2)[1]; }, win = opt('win'), n = +opt('n', 10), views = opt('views'), out = opt('out', path.join(__dirname, 'sheets')), ids = av.length ? av : Object.keys(Body.DRILLS); fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, path.basename(q.url.split('?')[0]) || 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(fs.readFileSync(f)); }).listen(0); await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1280, height: 760 } }); p.on('pageerror', e => { console.error('page:', e.message); process.exitCode = 1; });
  await p.route(/^https:/, r => /three/.test(r.request().url()) ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(three) }) : r.abort());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => window.SB); await p.evaluate(() => SB.hold(true));
  for (const id of ids) { const two = !!Body.DRILLS[id].starts, vs = views ? views.split(',').map(v => V[v]) : /ivot|Spot/.test(id) ? [V.close, V.top] : /pair/.test(id) ? [V.close, V.front] : /slide/.test(id) ? [V.close, V.front] : /finish|jump/.test(id) ? [[45, 20, 3.7, 1.35], [270, 4, 3.4, 1.4]] : [V.close, V.side]; const u = await p.evaluate(([id, n, vs, w]) => SB.strip(id, n, vs, 210, 250, w), [id, n, vs, win ? win.split(',').map(Number) : null]); const f = path.join(out, id + '.jpg'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(f); }
  await b.close(); srv.close();
})();
