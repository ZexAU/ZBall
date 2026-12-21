// shot-strips.js: renders the jump shot from a TRUE side (az 90), front (az 180) and top view at matched capture moments, and the capture's
// reference skeleton at the same moments, into DIR as side.png, front.png, top.png (top row: the game, bottom row: the reference).
//   node tools/mocap/shot-strips.js DIR        (needs python3 with matplotlib and pillow; CHROMIUM_PATH picks a browser)
// The third-opinion step (docs/mocap-pipeline.md) hands these images, and a one-line description of the form, to a reviewer who has not seen the code.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { open, launch, ROOT } = require('../page');
const TIMES = [3.12, 3.22, 3.32, 3.40, 3.50, 3.62, 3.74, 3.95];      // capture seconds: take-off, rising, set, release, follow-through, apex of the fall, landing, recovery
const VIEWS = [['side', 90, 5], ['front', 180, 5], ['top', 90, 88]];
(async () => {
  const out = process.argv[2] || 'strips'; fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  for (const [view, az, el] of VIEWS) {
    const { page } = await open(browser, ROOT, { freeze: true });
    await page.setViewportSize({ width: 900, height: 700 });
    await page.evaluate(({ az, el, view }) => {
      AV_CAM_SET.jumper = { at: [5, 20], az, el, dist: view === 'top' ? 7 : 5.6 }; window.__ln = performance.now(); window.__step = () => frame(window.__ln += 1000 / 60);
      frame(window.__ln); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen(); document.querySelectorAll('#menu,.menu,#title').forEach(e => e.style.display = 'none');
      AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.cam = 'set'; AV.speed = 1; AV.loop = false; avBegin(); window.__next = 0; }, { az, el, view });
    for (let i = 0; i < 1400 && true; i++) {
      const k = await page.evaluate(TIMES => { __step(); const shp = shotAnim(), S = ANIM.player; if (!shp || !S.jref) return -1;
        const tm = shotClockMap(shp.uc, shp.rel, shp.rel >= 0 ? shotRem0(ctl.lastRelease) : 0, shp.rel >= 0 ? shotApex(ctl.lastRelease) : 0); if (__next < TIMES.length && tm >= TIMES[__next] - 1e-6) return __next++; return -1; }, TIMES);
      if (k >= 0) await page.screenshot({ path: `${out}/game_${view}_${k}.png`, clip: { x: 230, y: 0, width: 440, height: 560 } });
      if (k === TIMES.length - 1) break;
    }
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(out, 'times.json'), JSON.stringify(TIMES));
  execFileSync('python3', [path.join(__dirname, 'compose_strips.py'), out, path.join(__dirname, 'shot-ref-joints.json')], { stdio: 'inherit' });
})();
