// crossover-hand-sheet.js (npm run sheet:crossover): contact sheets of the crossover in the live game, so a person can LOOK at the receiving hand.
// One row per sample (build height, standing or on the move, ball hand, when the move is called), 12 tiles each: just before the call, the call, just before the
// push, the push, a quarter / half / three quarters of the way to the catch, the last frame before it, the catch, then 5, 12 and 24 frames after. The tile
// is cropped round the player with the game's own follow camera. Usage: node tools/crossover-hand-sheet.js [outdir] [--move cross] [--heights 1.75,1.95,2.15]
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(ROOT, 'crossover-sheets');
const MOVE = arg('--move', 'cross'), HEIGHTS = arg('--heights', '1.75,1.95,2.15').split(',').map(Number);
const W = 280, H = 330, TILES = 12;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const sheets = await page.evaluate(async D => {
    animViewOpen(); AV.speed = 1; AV.loop = false; AV.cam = 'follow'; AV.zoom = 0.95;
    const realRender = renderer.render.bind(renderer), noRender = () => {};
    const samples = [];
    for (const h of D.heights) for (const mode of ['stand', 'move']) samples.push({ h, mode, hand: 1, rep: 0 });
    samples.push({ h: D.heights[1], mode: 'stand', hand: -1, rep: 3 }, { h: D.heights[1], mode: 'move', hand: -1, rep: 2 }, { h: D.heights[0], mode: 'move', hand: -1, rep: 4 }, { h: D.heights[2], mode: 'stand', hand: -1, rep: 1 });
    const cv = document.createElement('canvas'); cv.width = D.TILES * D.W; cv.height = samples.length * D.H; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
    let T = performance.now();
    const play = (s, picks) => {
      P.plHeight = s.h; P.plWingspan = s.h + 0.03; applyPlayerSize();
      animViewRegister({ id: 'xhs', group: 'test', label: 'xhs', note: '', run: function* () {
        yield* avStart(avSpot(s.mode === 'move' ? 11 : 7, 20), {});
        const to = avSpot(3, 0), go = k => { const p = playerBody.translation(); return avPad(botStick(to.x - p.x, to.z - p.z, k)); };
        if (s.mode === 'stand') { const t0 = simTime + 0.7; while (simTime < t0) yield go(0.3); yield* avWait(0.8); }
        stance.hand = s.hand;
        const t1 = simTime + 1.0 + s.rep * 0.06; while (simTime < t1) yield s.mode === 'move' ? go(0.6) : AV_NEUTRAL;
        requestMove(D.move, 'viewer');
        const t2 = simTime + 1.4; while (simTime < t2) yield s.mode === 'move' ? go(0.6) : AV_NEUTRAL;
      } });
      AV.idx = animViewItems().findIndex(i => i.id === 'xhs'); window.__log.clear(); if (window.__reseed) window.__reseed(); avBegin();
      const ev = { call: -1, push: -1, end: -1 }; const crops = {};
      for (let f = 0; f < 60 * 6 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
        T += 1000 / 60;
        const grab = picks && f >= picks.from && f <= picks.to; renderer.render = grab ? realRender : noRender; frame(T);
        const m = ctl.move;
        if (m && ev.call < 0) ev.call = f; if (m && m.phase === 'cross' && ev.push < 0) ev.push = f; if (ev.push >= 0 && !m && ev.end < 0) ev.end = f;
        if (grab) {   // every frame of the window is kept as a small crop; the tiles are chosen once the call, push and catch frames are known
          const v = player.position.clone(); v.y += 0.5; v.project(activeCam); const CW = D.W * 1.6, CH = D.H * 1.6;   // a window 1.6 times the tile, scaled down
          const sx = Math.max(0, Math.min(renderer.domElement.width - CW, (v.x + 1) / 2 * renderer.domElement.width - CW / 2)), sy = Math.max(0, Math.min(renderer.domElement.height - CH, (1 - v.y) / 2 * renderer.domElement.height - CH / 2));
          const c = document.createElement('canvas'); c.width = D.W; c.height = D.H; c.getContext('2d').drawImage(renderer.domElement, sx, sy, CW, CH, 0, 0, D.W, D.H);
          crops[f] = { c, ph: m ? m.phase : ev.end >= 0 ? 'after ' + (f - ev.end) : 'before' };
        }
      }
      ev.crops = crops; return ev;
    };
    const info = [];
    for (const s of samples) {
      const e = play(s, null);                                           // pass 1: nothing drawn, where the call falls
      const e2 = play(s, { from: e.call - 20, to: e.call + 130 });        // pass 2: the same run with the window drawn
      const q = (a, b, k) => Math.round(a + (b - a) * k);
      const picks = [e2.call - 6, e2.call + 1, e2.push - 3, e2.push + 1, q(e2.push, e2.end, 0.25), q(e2.push, e2.end, 0.5), q(e2.push, e2.end, 0.75), e2.end - 1, e2.end + 1, e2.end + 5, e2.end + 12, e2.end + 24];
      picks.forEach((f, i) => { const cr = e2.crops[f]; if (!cr) return; g.drawImage(cr.c, i * D.W, samples.indexOf(s) * D.H);
        g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(i * D.W, samples.indexOf(s) * D.H, D.W, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif';
        g.fillText(s.h.toFixed(2) + ' m ' + s.mode + ' ' + (s.hand > 0 ? 'R' : 'L') + '  ' + cr.ph + '  f' + (f - e2.call), i * D.W + 4, samples.indexOf(s) * D.H + 12); });
      info.push({ s, e: { call: e2.call, push: e2.push, end: e2.end }, same: e2.call === e.call });
    }
    return { png: cv.toDataURL('image/png').split(',')[1], info };
  }, { heights: HEIGHTS, move: MOVE, W, H, TILES });
  const file = path.join(out, 'crossover-' + MOVE + '.png');
  fs.writeFileSync(file, Buffer.from(sheets.png, 'base64'));
  console.log('wrote ' + file); for (const i of sheets.info) console.log(JSON.stringify(i.s), JSON.stringify(i.e), i.same ? '' : 'PASS 2 DID NOT REPEAT PASS 1');
  await browser.close();
})();
