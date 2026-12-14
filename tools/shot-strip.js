// shot-strip.js: renders the jump shot at each event (dip, drive, set, release, follow, land) from a true side-on view (az 90) and a true front view (az 180)
// by setting the Animations viewer entry camera (AV_CAM_SET), saving PNGs to the directory given: node tools/shot-strip.js DIR   (CHROMIUM_PATH picks a browser)
const { open, launch, ROOT } = require('./page');
(async () => {
  const browser = await launch(); const out = process.argv[2] || 'strip'; require('fs').mkdirSync(out, { recursive: true });
  for (const cam of ['side', 'front']) { const AZ = cam === 'side' ? 90 : 180;
    const { page } = await open(browser, ROOT, { freeze: true });
    await page.setViewportSize({ width: 900, height: 700 });
    await page.evaluate(({ cam, AZ }) => { AV_CAM_SET.jumper = { at: [5, 20], az: AZ, el: 5, dist: 5.6 }; window.__ln = performance.now(); window.__step = () => frame(window.__ln += 1000 / 60);
      frame(window.__ln); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen(); document.querySelectorAll('#menu,.menu,#title').forEach(e => e.style.display = 'none');
      AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.cam = 'set'; AV.speed = 1; AV.loop = false; avBegin(); window.__done = {}; window.__rel = null; window.__land = { k: 1e9 }; }, { cam, AZ });
    for (let i = 0; i < 1400; i++) {
      const ev = await page.evaluate(() => { __step(); const pd = ctl.pending, lr = ctl.lastRelease, m = pd && pd.move && pd.move.marks, D = __done;
        if (pd && pd.kind === 'shot' && m) { if (!D.dip) return D.dip = 'dip'; if (pd.t >= m.set && !D.set) return D.set = 'set'; if (pd.t >= m.dip + 0.16 && !D.drive) return D.drive = 'drive'; }
        if (!pd && lr && lr.kind === 'shot' && !lr.finish) { if (__rel == null) { __rel = lr.t; return D.release = 'release'; } if (simTime - __rel >= 0.15 && !D.follow) return D.follow = 'follow'; if (pl.grounded && simTime - __rel > 0.6 && !D.land) return D.land = 'land'; }
        return null; });
      if (ev) await page.screenshot({ path: `${out}/${cam}_${ev}.png`, clip: { x: 230, y: 0, width: 440, height: 560 } });
      if (ev === 'land') break;
    }
    await page.close();
  }
  await browser.close();
})();
