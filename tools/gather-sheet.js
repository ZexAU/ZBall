// gather-sheet.js (npm run sheet:gather): a contact sheet of the gather, frame by frame. One row per entry (dunk, layup, a dunk and
// layup with a defender back), TILES frames from 0.3 s before the gather to the top of the jump, every STRIDE frames, in the side camera,
// so a person can look at the run, the sink, the plant and the take-off. check:gather has the numbers; this is the look.
// Usage: node tools/gather-sheet.js [outdir]   (default /mnt/project-files/gather-sheets or ./gather-sheets)
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page.js');
const TILES = 14, STRIDE = 5, W = 260, H = 240;
(async () => {
  const out = process.argv[2] || (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/gather-sheets' : path.join(ROOT, 'gather-sheets'));
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const sheets = await page.evaluate(async ({ TILES, STRIDE, W, H }) => {
    animViewOpen(); AV.loop = false; AV.cam = 'follow'; AV.zoom = 2.2;
    const realRender = renderer.render.bind(renderer), noRender = () => {}, items = animViewItems();
    const ids = ['dunk', 'layup', 'block-layup'], res = []; let T = performance.now();
    for (const id of ids) {
      const it = items.find(x => x.id === id); if (!it) continue;
      // pass 1: find the frame the gather starts and the frame of the apex
      renderer.render = noRender; AV.idx = items.indexOf(it); avBegin(); AV.cp = null;
      let gs = -1, ap = -1, f = 0;
      for (; f < 60 * 25 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) { T += 1000 / 60; frame(T); if (gs < 0 && pl.finGather) gs = f; if (gs >= 0 && ap < 0 && !pl.grounded && pl.vy <= 0) ap = f; }
      if (gs < 0) { console.log("no gather in " + id); continue; }
      const first = Math.max(0, gs - 4), picks = []; for (let i = 0; i < TILES; i++) picks.push(first + i * STRIDE);
      const cv = document.createElement('canvas'); cv.width = TILES * W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, H);
      avBegin(); AV.cp = null; let tile = 0;
      for (let k = 0; k < Math.max(...picks) + 1; k++) {
        T += 1000 / 60; const grab = picks.includes(k); renderer.render = grab ? realRender : noRender; frame(T);
        if (grab) {
          const v = player.position.clone(); v.y += 0.9; v.project(activeCam);
          const sx = Math.max(0, Math.min(renderer.domElement.width - W, (v.x + 1) / 2 * renderer.domElement.width - W / 2)), sy = Math.max(0, Math.min(renderer.domElement.height - H, (1 - v.y) / 2 * renderer.domElement.height - H / 2));
          g.drawImage(renderer.domElement, sx, sy, W, H, tile * W, 0, W, H);
          g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(tile * W, 0, W, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif';
          g.fillText(id + ' ' + (pl.finGather ? 'gather u=' + Math.max(0, pl.finGather.t / pl.finGather.dur).toFixed(2) : pl.grounded ? 'run/land' : 'air vy=' + pl.vy.toFixed(1)) + ' ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s', tile * W + 4, 12); tile++;
        }
      }
      res.push({ id, png: cv.toDataURL('image/png').split(',')[1] });
    }
    return res;
  }, { TILES, STRIDE, W, H });
  for (const s of sheets) fs.writeFileSync(path.join(out, 'gather-' + s.id + '.png'), Buffer.from(s.png, 'base64'));
  console.log('wrote ' + sheets.map(s => s.id).join(', ') + ' to ' + out);
  await browser.close();
})();
