// M45 evidence: the put-back air dunk (animation viewer 'dunk-air') close up: 12 tiles, every 4th frame from 4 frames before
// the press (the FINISH "Dunk in the air" log line) on, drawn and cropped as tools/pose-sheet.js does. Run from the repo root.
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require(path.resolve('tools/page.js'));
const TILES = 12, W = 300, H = 220, STEP = 4;
(async () => {
  const b = await launch(); const { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  const png = await page.evaluate(({ TILES, W, H, STEP }) => {
    animViewOpen(); AV.loop = false; AV.cam = 'follow'; AV.zoom = 2.4;
    const realRender = renderer.render.bind(renderer), noRender = () => {};
    const all = animViewItems(); AV.idx = all.findIndex(i => i.id === 'dunk-air');
    // pass 1: the frame of the press
    renderer.render = noRender; window.__log.clear(); avBegin(); AV.cp = null; let T = performance.now(), press = -1;
    for (let f = 0; f < 60 * 25 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) { T += 1000 / 60; frame(T); if (press < 0 && /Dunk in the air/.test(window.__log.text())) press = f; }
    // pass 2: draw from 4 frames before it
    const cv = document.createElement('canvas'); cv.width = TILES * W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
    window.__log.clear(); avBegin(); AV.cp = null; let tile = 0;
    for (let f = 0; f < 60 * 25 && tile < TILES; f++) {
      T += 1000 / 60; const grab = f >= press - STEP && (f - press + STEP) % STEP === 0; renderer.render = grab ? realRender : noRender; frame(T);
      if (grab) {
        const v = player.position.clone(); v.y += 1.2; v.project(activeCam);
        const sx = Math.max(0, Math.min(renderer.domElement.width - W, (v.x + 1) / 2 * renderer.domElement.width - W / 2)), sy = Math.max(0, Math.min(renderer.domElement.height - H, (1 - v.y) / 2 * renderer.domElement.height - H / 2));
        g.drawImage(renderer.domElement, sx, sy, W, H, tile * W, 0, W, H);
        g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(tile * W, 0, W, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif';
        g.fillText('dunk-air  ' + ((f - press) >= 0 ? '+' : '') + (f - press) + ' frames from the press', tile * W + 4, 12); tile++;
      }
    }
    renderer.render = realRender;
    return cv.toDataURL('image/png').split(',')[1];
  }, { TILES, W, H, STEP });
  const out = process.argv[2] || 'air-dunk-strip.png'; fs.writeFileSync(out, Buffer.from(png, 'base64')); console.log('wrote ' + out); await b.close();
})();
