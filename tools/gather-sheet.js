// gather-sheet.js (npm run sheet:gather): a contact sheet of the gather, frame by frame, from the side, the whole body and the feet in view. One picture per
// entry (CJ's case of M65: a 1.93 m man, layup, 4.3 m/s, 3.35 m out; the viewer's dunk and layup; a layup with a defender back), two rows: gatherSteps off above,
// on below (M68). TILES frames, every STRIDE frames, from just before the gather to the first frames of the jump; a line across the floor at each metre, so a
// foot that stands still keeps its place between them. check:gather and tools/gather-steps.js have the numbers; this is the look.
// --stride (M147): finStride off above, on below instead, CJ's case of 20 Dec (a dunk from way out: 1.98 m, 6.2 m/s, pressed at 6.6 m) and a layup.
// Usage: node tools/gather-sheet.js [outdir] [--stride]   (default /mnt/project-files/gather-sheets or ./gather-sheets)
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page.js');
const SW = process.argv.includes('--stride'), TILES = SW ? 11 : 12, STRIDE = SW ? 5 : 3, W = 230, H = 300;
(async () => {
  const out = process.argv.slice(2).find(a => !a.startsWith('--')) || (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/gather-sheets' : path.join(ROOT, 'gather-sheets'));
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  for (const id of SW ? ['far-dunk', 'far-layup'] : ['cj-layup', 'dunk', 'layup', 'block-layup']) {
    const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
    const png = await page.evaluate(async ({ id, TILES, STRIDE, W, H, SW }) => {
      const real = renderer.render.bind(renderer), none = () => {}; let T = performance.now();
      animViewOpen(); AV.loop = false; AV.speed = 1; const items = animViewItems(), cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 100), cv0 = renderer.domElement;
      const lines = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ffffff' }); lines.visible = false; scene.add(lines); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 3), m); b.position.z = i; b.rotation.y = Math.PI / 2; lines.add(b); }
      const cj = function* () { P.plHeight = 1.93; P.plWingspan = 2.01; applyPlayerSize(); P.jogSpeed = 4.9; yield* avStart(avSpot(8.4, 30), {}); yield* avWait(0.3); const Hp = HOOPS[0];   // a jog that makes 4.3 m/s with the ball at the press
        for (;;) { const p = playerBody.translation(), dx = Hp.x - p.x, dz = Hp.z - p.z; if (Math.hypot(dx, dz) - Math.hypot(pl.vx, pl.vz) * (P.flickWindow + 0.01) <= 3.35) break; yield avPad(botStick(dx, dz)); }
        const t1 = simTime + P.flickWindow + 0.05, p = playerBody.translation(), mv = botStick(Hp.x - p.x, Hp.z - p.z); while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 }, x: mv.x, y: mv.y }); const t2 = simTime + 1; while (simTime < t2) yield avPad({}); };
      const far = function* (dunk) { P.plHeight = 1.98; P.plWingspan = 2.1; applyPlayerSize(); P.jogSpeed = 5.6; P.sprintSpeed = 7; const at = dunk ? 6.6 : 4.1; yield* avStart(avSpot(10.5, 30), {}); yield* avWait(0.3); const Hp = HOOPS[0];
        for (;;) { const p = playerBody.translation(), dx = Hp.x - p.x, dz = Hp.z - p.z; if (Math.hypot(dx, dz) - Math.hypot(pl.vx, pl.vz) * (P.flickWindow + 0.01) <= at) break; yield avPad(Object.assign(botStick(dx, dz), { sprint: dunk })); }
        const t1 = simTime + P.flickWindow + 0.05, p = playerBody.translation(), mv = botStick(Hp.x - p.x, Hp.z - p.z); while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 }, x: mv.x, y: mv.y, sprint: dunk }); const t2 = simTime + 2; while (simTime < t2) yield avPad({}); };
      const start = () => { AV.cp = null; AV.idx = items.findIndex(x => x.id === (id === 'cj-layup' || SW ? 'idle' : id)); avBegin(); AV.tries = 99; if (id === 'cj-layup') { AV.gen = cj(); AV.endAt = 0; } if (SW) { AV.gen = far(id === 'far-dunk'); AV.endAt = 0; } };
      const cv = document.createElement('canvas'); cv.width = TILES * W; cv.height = 2 * (H + 18); const g = cv.getContext('2d'); g.font = '12px sans-serif';
      for (const on of [0, 1]) {
        if (SW) P.finStride = on; else AP.gatherSteps = on; start(); let gs = null, dir = null, tile = 0, v0 = 0, d0 = 0; const hist = [];
        for (let f = 0; f < 60 * 20 && tile < TILES && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
          T += 1000 / 60; renderer.render = none; frame(T);
          if (gs === null && pl.finGather) { gs = f; const L = Math.hypot(pl.vx, pl.vz); dir = { x: pl.vx / L, z: pl.vz / L, ox: player.position.x, oz: player.position.z }; v0 = L; d0 = approach().rimDist; lines.position.set(dir.ox - dir.x * 2, 0.012, dir.oz - dir.z * 2); lines.rotation.y = Math.atan2(dir.x, dir.z); }
          if (gs === null || (f - gs) % STRIDE) continue;
          const fl = player.position.y - PLFEET, c = player.position; cam.position.set(c.x - dir.z * 6.4, 1.15, c.z + dir.x * 6.4); cam.lookAt(c.x, 0.98, c.z);
          const hid = []; for (const o of scene.children) if (o.isSprite) { if (o.visible) hid.push(o); o.visible = false; }
          lines.visible = true; const vp = new THREE.Vector4(), sz = new THREE.Vector2(); renderer.getViewport(vp); renderer.getSize(sz); cam.aspect = sz.x / sz.y; cam.updateProjectionMatrix(); real(scene, cam); lines.visible = false; for (const o of hid) o.visible = true;
          const k = cv0.height / H, sw = W * k; g.drawImage(cv0, (cv0.width - sw) / 2, 0, sw, cv0.height, tile * W, on * (H + 18) + 18, W, H);
          const G = pl.finGather; g.fillStyle = on ? '#143d22' : '#4a1a1a'; g.fillRect(tile * W, on * (H + 18), W, 18); g.fillStyle = '#fff';
          g.fillText(tile ? (G ? (1000 * (G.t - G.dur)).toFixed(0) + ' ms to the jump, ' : 'in the air, ') + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s' : (on ? 'ON ' : 'OFF ') + id + ' ' + v0.toFixed(1) + ' m/s, ' + d0.toFixed(2) + ' m out', tile * W + 4, on * (H + 18) + 13); tile++;
        }
      }
      return cv.toDataURL('image/png').split(',')[1];
    }, { id, TILES, STRIDE, W, H, SW });
    fs.writeFileSync(path.join(out, 'gather-' + id + '.png'), Buffer.from(png, 'base64')); await page.close();
  }
  console.log('wrote the sheets to ' + out);
  await browser.close();
})();
