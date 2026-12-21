// dunk-window-sheet.js (npm run sheet:dunkwindow): T13, the look of a dunk taken from outside. One row per body (a guard, the
// slasher, the big, a very long big), the 'dunk-far' viewer entry (a sprint down the lane, R2 and the stick pushed as early as
// the game reads a dunk), TILES frames from the gather's last steps to the landing, in the follow camera (whole view, scaled), so
// the take-off spot, the flight and the slam onto the rim are in view. Each tile says the phase, the distance to the rim and
// the body's height and speed. check:dunk (dunk-window-check.js) has the numbers; this is the look.
// Usage: node tools/dunk-window-sheet.js [outdir] [--entry dunk] [--set k=v,...] [--person] [--body id]   (--entry: the viewer entry, M66; default /mnt/project-files/dunk-window or ./dunk-window)
// --person (M176): the viewer's dunker is a bot; this plans his finish as a person's (finishPlan asked with the pad's ctrl), so dunkJumpMaxYou decides it. --body: one row only.
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page.js');
const argOf = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, ENTRY = argOf('--entry', 'dunk-far'), PERSON = process.argv.includes('--person'), ONE = argOf('--body', null);
const SET = {}; for (const kv of argOf('--set', '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SET[k] = +v; }
const TILES = 12, W = 300, H = 280;
const ALL = [
  { id: 'guard-1.85', label: 'Guard 1.85 m, ws 1.95, quick jumper', set: { plHeight: 1.85, plWingspan: 1.95, plWeight: 84, jumpSpeed: 5.3, sprintSpeed: 7.6 } },
  { id: 'slasher', label: 'Slasher preset (1.96 m, ws 2.06)', preset: 'slasher' },
  { id: 'big', label: 'Big preset', preset: 'big' },
  { id: 'long-2.21', label: 'Very long big 2.21 m, ws 2.43', set: { plHeight: 2.21, plWingspan: 2.43, plWeight: 100, jumpSpeed: 4.8, sprintSpeed: 7.2 } },
];
const BODIES = ONE ? ALL.filter(b => b.id === ONE) : ALL;
(async () => {
  const out = (process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null) || (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/dunk-window' : path.join(ROOT, 'dunk-window'));
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const sheets = await page.evaluate(async ({ TILES, W, H, BODIES, ENTRY, SET, PERSON }) => {
    const res = []; let T = performance.now();
    if (PERSON) { const fp = finishPlan; finishPlan = k => { const a = CTX.att, c = a.ctrl; a.ctrl = 'pad'; try { return fp(k); } finally { a.ctrl = c; } }; }
    const realRender = renderer.render.bind(renderer), noRender = () => {};
    for (const b of BODIES) {
      Object.assign(P, b.preset ? PLAYER_PRESETS[b.preset] : PLAYER_PRESETS.balanced, b.set || {}, SET); setQuick(P.accel); applyPlayerSize();
      animViewOpen();
      Object.assign(P, b.preset ? PLAYER_PRESETS[b.preset] : PLAYER_PRESETS.balanced, b.set || {}, SET); setQuick(P.accel); if (CTX.att) { CTX.att.kit.off = pickKeys(OFF_KEYS); kitSize(CTX.att, 'off'); } applyPlayerSize();   // M176: the viewer opens on the balanced body (animview.js), and a seat plays its kit (M144): the body goes in after it opens, into the kit too
      AV.loop = false; AV.cam = 'follow'; AV.zoom = 1.25;
      const items = animViewItems(), it = items.find(x => x.id === ENTRY);
      // pass 1: the frames of the gather's start and the landing
      renderer.render = noRender; AV.idx = items.indexOf(it); avBegin(); AV.cp = null;
      let gs = -1, land = -1, air = false, f = 0, info = '';
      for (; f < 60 * 25 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
        T += 1000 / 60; frame(T);
        if (gs < 0 && !pl.grounded && ctl.pending && ctl.pending.plan) gs = Math.max(0, f - 14);
        if (gs >= 0 && !pl.grounded) air = true;
        if (air && land < 0 && pl.grounded) land = f + 6;
        const pd = ctl.pending; if (pd && pd.plan && pd.plan.window && !info) { const p = pd.plan, w = p.window; info = 'took off ' + p.d.toFixed(2) + ' m out (window ' + w.near.toFixed(2) + ' to ' + w.far.toFixed(2) + ' m), jump ' + Math.round(p.vert * 100) + ' of ' + Math.round(w.vMax * 100) + ' cm, palm at the rim ' + Math.round((p.tA - p.tUp) * 1000) + ' ms after the top'; }
      }
      if (gs < 0 || land < 0) { res.push({ id: b.id, err: 'no dunk (gather ' + gs + ', land ' + land + ')' }); continue; }
      const picks = []; for (let i = 0; i < TILES; i++) picks.push(Math.round(gs + (land - gs) * i / (TILES - 1)));
      const cv = document.createElement('canvas'); cv.width = TILES * W; cv.height = H + 22; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
      g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(b.label + ': ' + (info || 'no window (planned as before)'), 6, 16);
      avBegin(); AV.cp = null; AV.azOff = Math.PI / 4; AV.elOff = -10; let tile = 0;   // side on to the run (follow sits 45° off it)
      const Hf = HOOPS[0];
      for (let k = 0; k <= picks[picks.length - 1]; k++) {
        T += 1000 / 60; const grab = picks.includes(k); renderer.render = grab ? realRender : noRender; frame(T);
        if (grab) {
          const pp = playerBody.translation(), cw = renderer.domElement.width, ch = renderer.domElement.height, shh = ch * 0.62, sw = Math.min(cw, shh * W / H);
          g.drawImage(renderer.domElement, (cw - sw) / 2, ch * 0.08, sw, shh, tile * W, 22, W, H);   // the upper middle of the view: the body and the rim
          const d = Math.hypot(Hf.x - pp.x, Hf.z - pp.z), ph = pl.finGather ? 'gather' : pl.grounded ? (ctl.pending ? 'take-off' : 'run/land') : (ctl.pending && ctl.pending.slam ? 'slam' : pl.vy > 0 ? 'rising' : 'falling');
          g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(tile * W, 22, W, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif';
          g.fillText(ph + ' ' + d.toFixed(2) + ' m, feet ' + Math.round((pp.y - PLFEET) * 100) + ' cm, ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s', tile * W + 4, 34); tile++;
        }
      }
      res.push({ id: b.id, png: cv.toDataURL('image/png').split(',')[1], info });
    }
    return res;
  }, { TILES, W, H, BODIES, ENTRY, SET, PERSON });
  for (const s of sheets) { if (s.err) { console.log(s.id + ': ' + s.err); continue; } fs.writeFileSync(path.join(out, ENTRY + '-' + s.id + (PERSON ? '-person' : '') + (Object.keys(SET).length ? '-' + Object.entries(SET).map(([k, v]) => k + v).join('-') : '') + '.png'), Buffer.from(s.png, 'base64')); console.log(s.id + ': ' + s.info); }
  console.log('wrote to ' + out);
  await browser.close();
})();
