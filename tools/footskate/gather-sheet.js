// gather-sheet.js (npm run sheet:footskate): the gather of live examples, frame by frame. For each example: a contact sheet (tools in the fixed viewer camera, a ring left on
// the floor where each foot first came down, a label per tile with each foot's speed over the floor while it is down), and a per-frame CSV of the same numbers.
// A planted foot that is sliding walks out of its ring. Diagnosis only: nothing here changes the game.
//   node tools/footskate/gather-sheet.js [outdir]     (default /mnt/project-files/foot-skate when it exists, else ./foot-skate-sheets)
'use strict';
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('../page.js');
const EX = [   // id, scenario, viewer entry whose camera frames it, height, sprint speed
  { id: 'dunk-sprint-1.90m', n: 'dunk-sprint', cam: 'dunk', h: 1.9, sp: 7.0, note: 'A sprint down the lane and a dunk. 1.90 m, speed 7.0 m/s.' },
  { id: 'layup-jog-1.65m', n: 'layup-jog', cam: 'follow', h: 1.65, sp: 6.0, note: 'A jog drive and a layup. 1.65 m, speed 6.0 m/s.' },
  { id: 'dunk-angle-2.25m', n: 'dunk-angle', cam: 'dunk', h: 2.25, sp: 7.0, note: 'A sprint at an angle and a dunk. 2.25 m, speed 7.0 m/s.' },
  { id: 'layup-sprint-1.90m', n: 'layup-sprint', cam: 'follow', h: 1.9, sp: 7.9, note: 'A sprint drive finished with a layup. 1.90 m, speed 7.9 m/s.' },
];
(async () => {
  const out = process.argv[2] || (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/foot-skate' : path.join(ROOT, 'foot-skate-sheets'));
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const csvs = {};
  for (const e of EX) {
    const { page } = await open(browser, ROOT, { freeze: true });   // a fresh page each: the drawing buffer is only readable in the frame it was drawn
    await page.setViewportSize({ width: 1280, height: 1000 });
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'inpage.js'), 'utf8') });
    const picks = []; for (let i = -6; i < 26; i += 2) picks.push(i);
    const r = await page.evaluate(({ e, picks }) => FS.sheet(e.n, e.cam, e.h, e.sp, { picks, cols: 8, W: 300, H: 330 }), { e, picks });
    fs.writeFileSync(path.join(out, 'gather-' + e.id + '.png'), Buffer.from(r.png, 'base64'));
    const fr = r.log.home1, rows = ['frame,t,phase,u,body_m_s,pelvis_y,L_toe_y,L_down,L_m_s,R_toe_y,R_down,R_m_s'], f0 = fr.findIndex(f => f.ph === 'gather'), fl = Math.min(...fr.map(f => Math.min(f.L.y, f.R.y))) + 0.003;
    for (let i = Math.max(1, f0 - 12); i < fr.length && i < f0 + 36; i++) {
      const a = fr[i], p = fr[i - 1], v = s => Math.hypot(a[s].x - p[s].x, a[s].z - p[s].z) * 60;
      rows.push([i - f0, a.t, a.ph, a.u == null ? '' : a.u, (Math.hypot(a.body.x - p.body.x, a.body.z - p.body.z) * 60).toFixed(2), a.py.toFixed(3), a.L.y.toFixed(3), a.L.y <= fl ? 1 : 0, v('L').toFixed(2), a.R.y.toFixed(3), a.R.y <= fl ? 1 : 0, v('R').toFixed(2)].join(','));
    }
    fs.writeFileSync(path.join(out, 'gather-' + e.id + '.csv'), rows.join('\n') + '\n');
    await page.close();
    console.log(e.id, 'gather starts at frame', r.f0a, '/', r.f0b, '(two passes), tiles', r.tiles.length);
  }
  await browser.close();
})();
