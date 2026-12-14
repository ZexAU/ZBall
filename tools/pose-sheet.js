// pose-sheet.js (npm run sheet): renders a CONTACT SHEET of the animation viewer: a strip of frames for every entry over a full
// loop plus the restart, so a person can LOOK at every move. check:pose only tests numbers; a collapsed or odd-looking figure
// still needs eyes. An animation PR looks at these sheets before merging and attaches them to its report (CLAUDE.md).
// Usage: [HEIGHT=2.2] node tools/pose-sheet.js [outdir] [entry-id ...]   (HEIGHT: your build's height in m, to look at a tall or short body)   (default outdir: /mnt/project-files/pose-sheets or ./pose-sheets)
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page.js');
const TILES = 12, W = 300, H = 200, ROWS_PER_SHEET = 6;
(async () => {
  const out = process.argv[2] && !/^[a-z0-9-]+$/.test(process.argv[2]) ? process.argv[2] : (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/pose-sheets' : path.join(ROOT, 'pose-sheets'));
  const only = process.argv.slice(2).filter(a => /^[a-z0-9-]+$/.test(a));
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const sheets = await page.evaluate(async ({ only, TILES, W, H, ROWS, process_h }) => {
    if (process_h) { P.plHeight = process_h; P.plWingspan = process_h + 0.05; applyPlayerSize(); }
    animViewOpen(); AV.loop = false; AV.cam = 'follow'; AV.zoom = 2.4;   // the follow camera, pulled back, keeps the whole figure in the tile
    const realRender = renderer.render.bind(renderer), noRender = () => {};
    const items = animViewItems().filter(it => !only.length || only.includes(it.id));
    const all = animViewItems(), res = [];
    let T = performance.now(), cv = null, g = null, row = 0;
    const newSheet = () => { cv = document.createElement('canvas'); cv.width = TILES * W; cv.height = ROWS * H; g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height); row = 0; };
    const flush = () => { if (cv && row) { const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = row * H; c2.getContext('2d').drawImage(cv, 0, 0); res.push(c2.toDataURL('image/png').split(',')[1]); } cv = null; };
    for (const it of items) {
      if (!cv) newSheet();
      AV.idx = all.indexOf(it); avBegin();
      // one full run, then the restart (the second run's first frames are where a teleport used to leave the figure on the floor)
      // pass 1 (nothing drawn): how long one run is. pass 2: play it again drawing only the tiles: evenly through the first run,
      // then the first frames after the restart, which is where a teleport used to leave the figure on the floor.
      renderer.render = noRender;
      const lens = [];
      for (let run = 0; run < 2; run++) { avBegin(); AV.cp = null; let f = 0; for (; f < 60 * 25 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) { T += 1000 / 60; frame(T); } lens.push(f); }
      const picks = [];   // [run, frame]
      for (let i = 0; i < 7; i++) picks.push([0, Math.floor(i * (lens[0] - 1) / 6)]);
      for (const f of [0, 6, 20, 45]) picks.push([1, f]);
      picks.push([1, lens[1] - 1]);
      let tile = 0;
      for (let run = 0; run < 2; run++) { avBegin(); AV.cp = null; for (let f = 0; f < lens[run]; f++) {
        T += 1000 / 60;
        const grab = picks.some(q => q[0] === run && q[1] === f); renderer.render = grab ? realRender : noRender; frame(T);
        if (grab && tile < TILES) {
          const v = player.position.clone(); v.y += 0.9; v.project(activeCam);   // crop round the player (the camera is the viewer's own for this entry)
          const sx = Math.max(0, Math.min(renderer.domElement.width - W, (v.x + 1) / 2 * renderer.domElement.width - W / 2)), sy = Math.max(0, Math.min(renderer.domElement.height - H, (1 - v.y) / 2 * renderer.domElement.height - H / 2));
          g.drawImage(renderer.domElement, sx, sy, W, H, tile * W, row * H, W, H);
          g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(tile * W, row * H, W, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif';
          g.fillText(it.id + '  ' + (run ? 'restart +' : '') + (f / 60).toFixed(1) + 's', tile * W + 4, row * H + 12); tile++;
        }
      } }
      row++; if (row === ROWS) { flush(); }
    }
    flush();
    return res;
  }, { only, TILES, W, H, ROWS: ROWS_PER_SHEET, process_h: +process.env.HEIGHT || 0 });
  sheets.forEach((b, i) => fs.writeFileSync(path.join(out, 'sheet-' + (i + 1) + '.png'), Buffer.from(b, 'base64')));
  console.log('wrote ' + sheets.length + ' sheets to ' + out);
  await browser.close();
})();
