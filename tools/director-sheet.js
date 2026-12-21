// director-sheet.js (M110): stills of the director's camera in Watch 5v5, from the real page: the six views (both baskets), a close follow, frozen at a quarter speed, and the clean picture.
//   node tools/director-sheet.js OUTDIR [--w 1920 --h 1080]
'use strict';
const fs = require('fs'), path = require('path'), { open, launch, ROOT } = require('./page');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, OUT = process.argv[2], W = +arg('--w', 1280), H = +arg('--h', 720);
const SHOTS = [['1-game', "dirDo('v1','pad')"], ['1b-game-zoomed', "dirZoom(2.2)"], ['2-sideline', "dirDo('v2','keys')"], ['3-behind-the-basket', "dirDo('v3','keys')"], ['3b-the-other-basket', "dirDo('v3','keys')"], ['4-overhead', "dirDo('v4','keys')"],
  ['5-follow', "dirFollow(CTX.dfn)"], ['5b-follow-close', "dirZoom(2.4); dirTurn(0.5, -6)"], ['6-free', "dirDo('v6','keys'); DIR.pos.set(9, 0.9, 5.5); DIR.fa = 2.2 - Math.PI / 2 - 0.9; DIR.fe = 0"], ['7-frozen-slow-clean', "dirFollow(CTX.att); watch.speed = 0.25; DIR.frozen = true"], ['8-clean', "dirDo('clean','keys')"]];
(async () => {
  const b = await launch(), { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true, viewport: { width: W, height: H } }); fs.mkdirSync(OUT, { recursive: true });
  await page.evaluate(() => { let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); window.__go = n => { const r = renderer.render; for (let i = 0; i < n; i++) { if (i < n - 1) renderer.render = () => {}; else renderer.render = r; now += 1000 / 60; frame(now); } renderer.render = r; };
    gameMenu.stopBackdrop(); gameMenu.close(); fiveWatch(); __go(60 * 14); });
  for (const [n, js] of SHOTS) { await page.evaluate(js + '; __go(8); void 0'); await page.screenshot({ path: path.join(OUT, n + '.png') }); }
  console.log(errors.filter(e => !/ERR_FAILED/.test(e)).join('\n') || 'no page errors'); await b.close();
})();
