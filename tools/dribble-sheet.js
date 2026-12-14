// dribble-sheet.js (npm run sheet:dribble): contact sheets of the dribble demo, so a person can LOOK at every move.
// One row per move, 12 frames evenly through the clip, side and three-quarter cameras. Usage: node tools/dribble-sheet.js [outdir] [move-id ...]
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const args = process.argv.slice(2), out = args[0] && args[0].includes('/') ? args[0] : (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/dribble-sheets' : path.join(__dirname, '..', 'dribble-sheets'));
  const only = args.filter(a => /^[a-z]+$/.test(a));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), page = await browser.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.goto('file://' + path.join(__dirname, '..', 'demo', 'dribble', 'index.html'));
  const ids = await page.evaluate(() => Object.keys(ZM.MOVES));
  const TILES = 12, cams = [['side', Math.PI / 2, 0.12, 3.2], ['three', 0.9, 0.28, 3.6]];
  for (const id of ids) {
    if (only.length && !only.includes(id)) continue;
    for (const [cn, az, el, dist] of cams) {
      const tiles = [];
      for (let i = 0; i < TILES; i++) {
        const png = await page.evaluate(({ id, i, TILES, az, el, dist }) => {
          const d = window.__demo; document.getElementById('move').value = id; d.S.t = 0; d.load(); d.S.playing = false; d.S.az = az; d.S.el = el; d.S.dist = dist;
          d.S.t = i / (TILES - 1) * (d.S.baked.dur - 0.05); d.draw();
          const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d');
          g.drawImage(document.getElementById('cv'), 0, 0, 400, 300); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(id + ' ' + d.S.t.toFixed(2) + 's', 8, 18);
          return c.toDataURL('image/png').split(',')[1];
        }, { id, i, TILES, az, el, dist });
        tiles.push(png);
      }
      // stitch in the page: 6 columns x 2 rows
      const sheet = await page.evaluate(async tiles => {
        const c = document.createElement('canvas'); c.width = 6 * 400; c.height = 2 * 300; const g = c.getContext('2d');
        for (let i = 0; i < tiles.length; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + tiles[i]; await im.decode(); g.drawImage(im, (i % 6) * 400, Math.floor(i / 6) * 300); }
        return c.toDataURL('image/png').split(',')[1];
      }, tiles);
      fs.writeFileSync(path.join(out, id + '-' + cn + '.png'), Buffer.from(sheet, 'base64'));
      console.log('wrote', path.join(out, id + '-' + cn + '.png'));
    }
  }
  await browser.close();
  if (errs.length) { console.log('page errors:', errs); process.exit(1); }
})();
