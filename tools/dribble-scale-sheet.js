// dribble-scale-sheet.js (npm run sheet:dribblescale): a contact sheet of the in-game dribble across player heights: one row per
// height, one bounce cycle in 12 tiles, from the side (the arm and ball against the body) or from the front quarter.
// A look, not a check: the numbers are in tools/dribble-scale-check.js. Usage: node tools/dribble-scale-sheet.js [outfile.png] [side|front] [h h h ...]
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page.js');
const TILES = 12, W = 240, HT = 330;
(async () => {
  const out = process.argv[2] && /\.png$/.test(process.argv[2]) ? process.argv[2] : path.join(ROOT, 'dribble-scale.png');
  const view = process.argv.includes('front') ? 'front' : 'side';
  const hs = process.argv.slice(2).filter(a => /^\d\.\d+$/.test(a)).map(Number);
  const heights = hs.length ? hs : [1.75, 1.9, 2.08, 2.35];
  const browser = await launch();
  const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const b64 = await page.evaluate(async ({ TILES, W, HT, heights, view }) => {
    animViewOpen(); AV.loop = false; AV.cam = 'follow'; AV.zoom = 1.0;
    AV.azOff = view === 'side' ? Math.PI / 4 : -Math.PI / 4 + 0.35; AV.elOff = 0;
    const realRender = renderer.render.bind(renderer), noRender = () => {};
    const all = animViewItems(); let T = performance.now();
    const cv = document.createElement('canvas'); cv.width = TILES * W; cv.height = heights.length * HT; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
    let row = 0;
    for (const h of heights) {
      P.plHeight = h; P.plWingspan = h + 0.05; applyPlayerSize(); AV.zoom = 0.75 * h / 1.9 + 0.25;
      AV.idx = all.findIndex(i => i.id === 'walk'); avBegin(); AV.cp = null; renderer.render = noRender;
      for (let f = 0; f < 60 * 6; f++) { T += 1000 / 60; frame(T); }
      // find the start of a bounce: the next frame the ball is pushed down from the hand
      let guard = 0; while (ctl.phase !== 'hand' && guard++ < 200) { T += 1000 / 60; frame(T); }
      guard = 0; while (ctl.phase === 'hand' && guard++ < 200) { T += 1000 / 60; frame(T); }
      for (let tile = 0; tile < TILES; tile++) {
        for (let k = 0; k < 3; k++) { T += 1000 / 60; renderer.render = k === 2 ? realRender : noRender; frame(T); }
        const v = player.position.clone(); v.y += 0.0; v.project(activeCam);
        const sx = Math.max(0, Math.min(renderer.domElement.width - W, (v.x + 1) / 2 * renderer.domElement.width - W / 2)), sy = Math.max(0, Math.min(renderer.domElement.height - HT, (1 - v.y) / 2 * renderer.domElement.height - HT / 2));
        g.drawImage(renderer.domElement, sx, sy, W, HT, tile * W, row * HT, W, HT);
        g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(tile * W, row * HT, W, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif';
        g.fillText(h.toFixed(2) + ' m  ' + ctl.phase + '  ball ' + (ballBody.translation().y - (playerBody.translation().y - PLFEET)).toFixed(2), tile * W + 4, row * HT + 12);
      }
      row++;
    }
    return cv.toDataURL('image/png').split(',')[1];
  }, { TILES, W, HT, heights, view });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('wrote ' + out);
  await browser.close();
})();
