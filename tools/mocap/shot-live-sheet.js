// shot-live-sheet.js: contact sheets of LIVE shots (dribbled first, on the move, either hand) for looking at, next to the numbers of shot-live.js.
// One PNG per scenario in DIR: the follow camera, from the side and from the front, at fixed moments around the release.
//   node tools/mocap/shot-live-sheet.js DIR [build:hand:approach ...]     (defaults to a spread of four; needs python3 with pillow; CHROMIUM_PATH picks a browser)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { open, launch, ROOT } = require('../page');
const TIMES = [-0.45, -0.25, -0.1, 0.0, 0.12, 0.3, 0.6, 1.0, 1.4, 1.8];   // seconds from the release
const out = process.argv[2] || 'live-sheets', want = process.argv.slice(3).length ? process.argv.slice(3) : ['1.9:-1:stand', '2.08:1:run', '1.75:-1:side', '1.9:1:back'];
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await launch(), files = [];
  for (const w of want) for (const [view, azOff] of [['side', 0], ['front', 1.5708]]) {
    const [h, hand, mode] = w.split(':'), sc = { h: +h, hand: +hand, mode };
    const { page } = await open(browser, ROOT, { freeze: true });
    await page.setViewportSize({ width: 420, height: 520 });
    await page.evaluate(sc => {
      window.__ln = performance.now(); window.__step = () => frame(window.__ln += 1000 / 60);
      frame(window.__ln); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen(); { const st = document.createElement('style'); st.textContent = 'body > *:not(canvas){display:none !important}'; document.head.appendChild(st); }
      P.plHeight = sc.h; P.plWingspan = sc.h * 1.042; applyPlayerSize();
      AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.loop = false; avBegin(); AV.cam = 'follow';
      const Hh = HOOPS[0], dir = () => { const p = playerBody.translation(); return botStick(Hh.x - p.x, Hh.z - p.z); }; let d0 = null;
      const mv = () => { const d = d0 || (d0 = dir()); return sc.mode === 'run' ? d : sc.mode === 'side' ? { x: -d.y, y: d.x, m: d.m } : sc.mode === 'back' ? { x: -d.x, y: -d.y, m: d.m } : { x: 0, y: 0, m: 0 }; };
      AV.gen = (function* () {
        yield* avStart(avSpot(sc.mode === 'back' ? 4.5 : sc.mode === 'run' ? 11 : 7, 25), { def: false, rules: true });
        stance.hand = sc.hand; yield avPad({ dribble: true }); for (let i = 0; i < 20 && ctl.state !== 'dribble'; i++) yield AV_NEUTRAL;
        const t0 = simTime; while (simTime < t0 + 0.8) yield avPad(Object.assign({ sprint: sc.mode === 'run' }, mv()));
        const R = shooterRelease(pl), t1 = simTime + Math.max(0.05, R.fill * R.at); window.__rel = t1;
        while (simTime < t1) yield avPad(Object.assign({ rs: { x: 0, y: 1, m: 1 } }, mv()));
        const t2 = simTime + 4; while (simTime < t2) yield avPad(mv());
      })();
    }, sc);
    await page.evaluate(az => { window.__view = az; }, view);
    let k = 0; const rels = [];
    for (let i = 0; i < 1500 && k < TIMES.length; i++) {
      const r = await page.evaluate(next => { window.__step(); { const p = playerBody.translation(), y = pl.yaw, fx = Math.sin(y), fz = Math.cos(y), rx = -fz, rz = fx, c = activeCam, sd = window.__view === 'side'; c.position.set(p.x + (sd ? rx : fx) * 4.2, p.y + 0.4, p.z + (sd ? rz : fz) * 4.2); c.lookAt(p.x, p.y + 0.55, p.z); c.updateMatrixWorld(); renderer.render(scene, c); } const rl = ctl.lastRelease && ctl.lastRelease.kind === 'shot' ? ctl.lastRelease.t : window.__rel; if (rl == null) return null; return simTime - rl; }, 0);
      if (r == null || r < TIMES[k] - 1e-6) continue;
      const f = path.join(out, `f_${w.replace(/[:.]/g, '_')}_${view}_${k}.png`); await page.screenshot({ path: f }); files.push(f); rels.push(r); k++;
    }
    await page.close();
  }
  await browser.close();
  execFileSync('python3', ['-I', '-c', `
import sys, glob
from PIL import Image, ImageDraw
out, times, want = sys.argv[1], [${TIMES.join(',')}], sys.argv[2:]
for w in want:
    key = w.replace(':', '_').replace('.', '_')
    for view in ('side', 'front'):
        ims = [Image.open(f'{out}/f_{key}_{view}_{k}.png').convert('RGB') for k in range(len(times))]
        cw, ch = 210, 260; cols = 5; rows = 2
        sheet = Image.new('RGB', (cw * cols, ch * rows), (20, 20, 24))
        for k, im in enumerate(ims):
            w0, h0 = im.size; crop = im.resize((cw, int(cw * h0 / w0)))
            sheet.paste(crop, ((k % cols) * cw, (k // cols) * ch)); d = ImageDraw.Draw(sheet); d.text(((k % cols) * cw + 6, (k // cols) * ch + 4), f'{times[k]:+.2f}s', fill=(255, 230, 120))
        sheet.save(f'{out}/sheet_{key}_{view}.png')
`, out, ...want], { stdio: 'inherit' });
  console.log('sheets in ' + out);
})();
