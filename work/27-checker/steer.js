// Steers the page "The sprint" as claude.ai shows it (a closed frame, no RTCPeerConnection), with its clock stepped by hand.
// node steer.js PAGE THREE.module.min.js OUTDIR
const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright'), fs = require('fs'), [PAGE, THREE, OUT] = process.argv.slice(2);
const html = fs.readFileSync(PAGE, 'utf8'), three = fs.readFileSync(THREE);
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await br.newPage({ viewport: { width: 1100, height: 620 } }), errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await pg.addInitScript(() => { delete window.RTCPeerConnection; delete window.webkitRTCPeerConnection; let q = [], t = 1000; performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.__step = n => { for (let i = 0; i < n; i++) { t += 1000 / 30; const r = q; q = []; for (const f of r) f(t); } }; });
  await pg.route('**/*', r => { const u = r.request().url(); if (u.includes('three.module')) return r.fulfill({ body: three, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }); if (u === 'https://page.test/') return r.fulfill({ body: '<body style="margin:0"><iframe sandbox="allow-scripts" src="https://in.test/" style="border:0;width:100vw;height:100vh"></iframe>', contentType: 'text/html' }); if (u === 'https://in.test/') return r.fulfill({ body: html, contentType: 'text/html' }); return r.abort(); });
  await pg.goto('https://page.test/'); const fr = await (async () => { for (;;) { const f = pg.frames().find(f => f.url().includes('in.test')); if (f && await f.evaluate(() => !!window.sprintPage).catch(() => 0)) return f; await new Promise(r => setTimeout(r, 200)); } })();
  const now = () => fr.evaluate(() => window.sprintPage.now()), step = n => fr.evaluate(n => window.__step(n), n), log = [];
  const say = (...a) => { console.log(...a); log.push(a.join(' ')); };
  const show = (d) => `${d.man} v ${d.v.toFixed(1)} ${d.sprinting ? 'SPRINT' : d.piece}${d.ball ? ' ball' : ''} at ${d.x.toFixed(1)},${d.z.toFixed(1)}`;
  await fr.click('canvas', { position: { x: 700, y: 500 } });
  const key = async (down, up = []) => { for (const k of up) await pg.keyboard.up(k); for (const k of down) await pg.keyboard.down(k); };
  // run to a corner on the left, stand, then the case
  const corner = async () => { await key([], ['a', 'd', 'w', 's', 'Shift']); await key(['a']); for (let i = 0; i < 20; i++) await step(15); await key([], ['a']); await step(45); };
  const film = async (name, frames, every, ev = {}) => { let k = 0; const vs = []; for (let i = 0; i < frames; i++) { if (ev[i]) await ev[i](); await step(1); if (i % every === 0) { await pg.screenshot({ path: `${OUT}/${name}-${String(k++).padStart(2, '0')}.png`, clip: { x: 330, y: 90, width: 440, height: 440 } }); } const d = await now(); if (i % 6 === 0) vs.push((d.sprinting ? '*' : '') + d.v.toFixed(1)); } say(name, 'speed each 0.2 s (* = in the sprint):', vs.join(' ')); };
  for (const m of ['K', 'L', 'M']) for (const ball of [0, 1]) {
    await fr.click(`[data-man=${m}]`); await step(2); if ((await now()).ball !== !!ball) { await fr.click('#ball'); await step(2); } say('---', show(await now()));
    const b = ball ? '-ball' : '';
    await corner(); await film(m + b + '-go', 84, 3, { 0: () => key(['Shift', 'd']), 63: () => key([], ['d']) });     // start, full speed, stop
    await corner(); await film(m + b + '-turn', 90, 3, { 0: () => key(['Shift', 'd']), 48: () => key(['w'], ['d']) }); // 90 degrees
    await corner(); await film(m + b + '-back', 90, 3, { 0: () => key(['Shift', 'd']), 45: () => key(['a'], ['d']) }); // right round
  }
  say('errors: ' + (errs.join(' | ') || 'none')); fs.writeFileSync(OUT + '/steer.txt', log.join('\n') + '\n'); await br.close();
})();
