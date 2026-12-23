// steer.js: the checker's own hand on the researcher's page. Real key events go into the page; its clock is stepped so that a slow
// software renderer does not change what the man does. Contact sheets go to steer/.   NODE_PATH=<with three, playwright-core> node steer.js [name]
const { chromium } = require('playwright-core'), fs = require('fs'), path = require('path');
const three = fs.readFileSync(path.join(path.dirname(require.resolve('three')), 'three.module.min.js'), 'utf8');
const H = (k, t) => [k, t], rep = (a, n) => Array.from({ length: n }, () => a).flat();
const RUNS = {
  walkabout: [H('', 1), H('W', 1.5), H('', 1.2), H('D', 1.2), H('A', 1.4), H('S', 1.2), H('W', 1.4), H('', 1)],
  side03: [H('', 1), ...rep([H('D', .3), H('A', .3)], 5), H('D', 1.6)],
  side05: [H('', 1), ...rep([H('D', .5), H('A', .5)], 4), H('D', 1.6)],
  jogside05: [H('', .5), H('W', 1.6), ...rep([H('D', .5), H('A', .5)], 4), H('D', 1.4)],
  jogside03: [H('', .5), H('W', 1.6), ...rep([H('D', .3), H('A', .3)], 5), H('', 1.2)],
  taps: [H('', 1), ...rep([H('D', .12), H('', .5)], 3), ...rep([H('A', .12), H('', .5)], 3), H('', 1)],
  round: [H('', .5), ...rep(['W', 'WD', 'D', 'DS', 'S', 'SA', 'A', 'AW'].map(k => H(k, .2)), 2), H('', 1)],
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const log = [];
  for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(RUNS)) {
    const p = await b.newPage({ viewport: { width: 250, height: 250 } }); p.on('pageerror', e => log.push(name + ' page error ' + e.message));
    await p.route('**/*', r => { const u = r.request().url(); return u.includes('jsdelivr') ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: three }) : u.startsWith('file:') ? r.continue() : r.abort(); });
    await p.goto('file://' + path.resolve(__dirname, '../12-researcher/trial-b.html')); await p.waitForFunction(() => window.TRIAL);
    await p.evaluate(() => { TRIAL.hold(true); TRIAL.view(45, 18, 3.4); });
    const r = await p.evaluate(async ({ run }) => {
      const src = document.getElementById('c'), W = 180, sheet = document.createElement('canvas'), n = Math.ceil(run.reduce((a, b) => a + b[1], 0) * 10) + 1, C = 14; sheet.width = C * W; sheet.height = Math.ceil(n / C) * (W + 14); const g = sheet.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, sheet.width, sheet.height); g.font = '12px sans-serif';
      let i = 0, k = 0, held = ''; const path = [];
      for (const [keys, sec] of run) { for (const c of 'WASD') { const w = held.includes(c), h = keys.includes(c); if (w !== h) dispatchEvent(new KeyboardEvent(h ? 'keydown' : 'keyup', { code: 'Key' + c })); } held = keys;
        for (let q = 0; q < Math.round(sec * 120); q++, i++) { TRIAL.tick(); if (i % 12 === 0) { TRIAL.render(1, true); const x = k % C * W, y = Math.floor(k / C) * (W + 14); g.drawImage(src, x, y + 14, W, W); g.fillStyle = '#000'; g.fillText((i / 120).toFixed(1) + ' ' + (keys || '-'), x + 4, y + 11); k++; const P = TRIAL.man; path.push([+(i / 120).toFixed(2), keys, +P.x.toFixed(2), +P.z.toFixed(2)]); } } }
      return { img: sheet.toDataURL('image/jpeg', .8), path };
    }, { run: RUNS[name] });
    fs.writeFileSync(path.join(__dirname, 'steer', name + '.jpg'), Buffer.from(r.img.split(',')[1], 'base64')); log.push(name + ' ok, ' + r.path.length + ' pictures'); await p.close();
  }
  console.log(log.join('\n')); await b.close();
})();
