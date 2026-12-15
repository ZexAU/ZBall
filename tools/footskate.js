// footskate.js (npm run check:footskate): how far planted feet slide along the floor, in live games. A DIAGNOSIS tool: it changes nothing in the game.
// Plays real scenarios in the real frame loop at 60 Hz (the animation viewer's scripted pad for the player, the game's own bots for everyone else,
// and watched bot games), records every figure's DRAWN toes each frame (the joints skelDraw puts on screen), cuts each foot's contact into
// stances (tools/footskate/lib.js) and reports how far each planted foot moved: net (start to end) and path (distance travelled), in cm for a 1.9 m body.
// tools/footskate/mocap.js runs the same rule on motion capture, for a real foot's own floor.
//   node tools/footskate.js [--quick] [--no-watch] [--out=FILE.json]
//   --quick     one height and speed per scenario (a smoke run). Default: 3 heights (1.65, 1.9, 2.25 m) x 2 sprint speeds (6.0, 7.9 m/s) for walking, running and
//               cutting; x 3 for the gather; plus two watched bot games (1v1 and 2v2).
// Writes every stance as JSON (default tools/footskate/last-run.json); tools/footskate/report.js turns it into the tables of docs/research/foot-skate.md.
'use strict';
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page.js');
const { segments, stats, cm } = require('./footskate/lib.js');
const quick = process.argv.includes('--quick'), noWatch = process.argv.includes('--no-watch');
const outFile = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6) || path.join(__dirname, 'footskate', 'last-run.json');
const HEIGHTS = quick ? [1.9] : [1.65, 1.9, 2.25], SPEEDS = quick ? [7.0] : [6.0, 7.9];
const LOCO = ['walk-line', 'jog-line', 'sprint-line', 'cut-sprint', 'reverse-jog', 'slide-guarded'];
const GATHER = ['dunk-sprint', 'layup-jog', 'layup-sprint', 'dunk-angle', 'layup-angle'];

// the body's own speed over a stance, m/s: how far the pelvis moved in it
function tagSeg(fr, s, H, who) {
  const rows = fr.slice(s.i0, s.i1 + 1), count = k => { const c = {}; for (const r of rows) c[r[k]] = (c[r[k]] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const sp = rows.reduce((a, r) => a + (r.sp || 0), 0) / rows.length;
  const first = fr[s.i0], last = fr[s.i1];
  return { phase: count('ph')[0][0], phases: count('ph').map(x => x.join(':')).join(','), gait: count('tag')[0] ? count('tag')[0][0] : '', speed: +sp.toFixed(2), bodyShare: +s.body.toFixed(3), u0: first.u == null ? null : first.u, plant: rows.some(r => r.plant) ? 1 : 0, pv: rows.some(r => r.pv) ? 1 : 0, off: +Math.max(...rows.map(r => s.side === 'L' ? r.offL : r.offR)).toFixed(3) };
}
(async () => {
  const browser = await launch(), all = [], t0 = Date.now();
  const { page, errors } = await open(browser, ROOT, { freeze: true });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'footskate', 'inpage.js'), 'utf8') });
  // the gather's own numbers, from the ball handler's frames: how far the planted feet moved while the gather ran (u 0 to 1, then the take-off)
  const THR = 0.003;   // a foot is DOWN when its toe is within 3 mm of the floor (a drawn planted toe sits exactly on it); swing frames never are
  const gatherSummary = (fr, H) => {
    const ys = side => fr.map(f => f[side].y).sort((a, b) => a - b), fl = { L: ys('L')[Math.floor(0.05 * (fr.length - 1))], R: ys('R')[Math.floor(0.05 * (fr.length - 1))] };
    const w = fr.map((f, i) => [f, i]).filter(([f]) => f.ph === 'gather'); if (w.length < 3) return null;
    let slide = 0, slideFr = 0, dbl = 0, peak = 0, last = null; const k = H / 1.9;
    for (const [f, i] of w) {
      if (i === 0) continue; const p = fr[i - 1]; let anySlide = false, planted = 0;
      for (const side of ['L', 'R']) {
        if (f[side].y - fl[side] <= THR && p[side].y - fl[side] <= THR) { planted++; const d = Math.hypot(f[side].x - p[side].x, f[side].z - p[side].z); slide += d; const v = d * 60; peak = Math.max(peak, v); if (v > 0.5) anySlide = true; }
      }
      if (anySlide) slideFr++; if (planted === 2 && anySlide) dbl++;
    }
    const a = w[0][0], b = w[w.length - 1][0];
    return { frames: w.length, ms: Math.round(w.length / 0.06), body_cm: +(Math.hypot(b.body.x - a.body.x, b.body.z - a.body.z) * 100).toFixed(0), spStart: a.sp, spEnd: b.sp, slide_cm: +(slide * 100 * 1.9 / H).toFixed(0), slideShare: +(slideFr / w.length).toFixed(2), doubleGlideFrames: dbl, peakPlantedSpeed: +peak.toFixed(2), gatherT0: +a.t.toFixed(3) };
  };
  const gathers = [];
  const take = (meta, res) => {
    if (GATHER.includes(meta.scen) && res.log.home1) { const g = gatherSummary(res.log.home1, meta.h); if (g) gathers.push(Object.assign({}, meta, g)); }
    for (const [id, fr] of Object.entries(res.log)) {
      const H = meta.h || 1.9;
      for (const s of segments(fr, H)) all.push(Object.assign({}, meta, { fig: id, side: s.side, t0: +s.t0.toFixed(3), dur: +s.dur.toFixed(3), body_cm: +cm(s.body).toFixed(2), net_cm: +cm(s.net).toFixed(2), path_cm: +cm(s.path).toFixed(2), dev_cm: +cm(s.dev).toFixed(2) }, tagSeg(fr, s, H)));
    }
  };
  const jobs = [];
  for (const n of LOCO) for (const h of HEIGHTS) for (const sp of SPEEDS) jobs.push({ n, h, sp });
  for (const n of GATHER) for (const h of HEIGHTS) for (const sp of (quick ? [7.0] : [6.0, 7.0, 7.9])) jobs.push({ n, h, sp });
  for (const j of jobs) {
    const res = await page.evaluate(({ n, h, sp }) => FS.run(n, h, sp), j);
    take({ scen: j.n, h: j.h, sp: j.sp }, res);
    process.stdout.write('.');
  }
  if (!noWatch) for (const size of [1, 2]) {
    const { page: pg } = await open(browser, ROOT, { freeze: true });
    await pg.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'footskate', 'inpage.js'), 'utf8') });
    const res = await pg.evaluate(({ size, sec }) => FS.watch(size, sec), { size, sec: quick ? 40 : 150 });
    take({ scen: 'watch-' + size + 'v' + size, h: 0, sp: 0 }, res);
    await pg.close(); process.stdout.write('w');
  }
  console.log('\n' + all.length + ' stances in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  if (errors.length) console.log('page errors:', errors.slice(0, 3));
  fs.writeFileSync(outFile, JSON.stringify({ stances: all, gathers }));
  // quick table: by scenario and phase
  const by = {}; for (const s of all) (by[s.scen + ' / ' + s.phase] = by[s.scen + ' / ' + s.phase] || []).push(s);
  for (const k of Object.keys(by).sort()) { const a = stats(by[k].map(s => s.net_cm)), b = stats(by[k].map(s => s.path_cm)); console.log(k.padEnd(34), 'n', String(a.n).padStart(4), 'net med', a.med.toFixed(1).padStart(5), 'p90', a.p90.toFixed(1).padStart(5), 'max', a.max.toFixed(1).padStart(5), '| path med', b.med.toFixed(1).padStart(5)); }
  await browser.close();
})();
