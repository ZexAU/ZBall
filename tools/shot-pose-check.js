// shot-pose-check.js: reads the DRAWN skeleton at each named event of the jump shot and compares joint angles and the ball's
// place to the targets in docs/movement-animation.md ("Jump shot targets"), on a short, a standard and a tall build.
//   npm run check:shot     (needs playwright; CHROMIUM_PATH picks a browser)
// Angles are included joint angles in degrees (180 = straight).
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page');
const STRIP = null;
const BUILDS = [['short 1.75 m', 1.75], ['standard 1.90 m', 1.9], ['tall 2.08 m', 2.08]];

// The motion-capture comparison (tools/mocap/shot-compare.js) is the main gate for the jump shot; these event bands stay as a second look and are widened where the capture (a real shooter) sits outside a lab average.
// TARGETS: event -> measure -> [min, max, source]. Sources: OR18 Okazaki and Rodacki 2018 (adults, 1.86 m), C22 Cabarkapa et al. 2022,
// COACH = a coaching standard with no published number (ball above the forehead on the shooting side), RIG = a limit of this game's rig.
const T = {
  dip:      {   // the first frame of the jump: the lowest the hips get (the dip is shown over the first 0.14 s only, the jump starts on the press)
    knee: [100, 130, 'OR18 min 108 +-9, C22 104-110'], hip: [125, 160, 'OR18 min 151 +-12, C22 129-137'] },
  drive:    { knee: [145, 180, 'OR18 max 172 +-3; capture 124_05 about 151 (the capture subject keeps the knees bent in the air)'], hip: [165, 180, 'OR18 max 180'], tilt: [0, 14, 'COACH body near vertical (deg off vertical); capture 124_05 about 11'] },
  set:      { wrist: [125, 170, 'OR18 minimum 144 +-16 (cocked back)'], guideSide: [-0.03, 0.2, 'COACH guide hand on its own side of the midline (share of height; negative = past the midline)'], elbow: [55, 100, 'C22 60 +-14; COACH about 90'], shoulder: [55, 110, 'C22 68-82; capture 124_05 about 104 (the release point is fixed, so the arm is higher than lab)'], ballAbove: [0.05, 0.25, 'COACH ball centre above the head centre (share of height)'],
              ballSide: [0.04, 0.22, 'COACH ball on the shooting side, close to the body (share of height)'], ballFwd: [-0.02, 0.2, 'COACH at or ahead of the forehead (share of height)'] },
  release:  { wrist: [150, 205, 'OR18 188 +-11; capture 124_05 about 166 at the release mark'], guideSide: [-0.03, 0.2, 'COACH guide hand on its own side'], knee: [145, 180, 'OR18 169 +-4; capture 124_05 about 152'], hip: [160, 180, 'OR18 178 +-8; capture 124_05 about 166'], elbow: [115, 175, 'OR18 135 +-8 (max 161); RIG: the release point is fixed, so the arm is longer than lab'], shoulder: [100, 150, 'OR18 119 +-7'] },
  follow:   { wrist: [180, 235, 'OR18 maximum 217 +-16 (snapped over, held); capture 124_05 about 192'], guideSide: [-0.03, 0.25, 'COACH guide hand held on its own side'], guideSpeed: [0, 2.5, 'COACH no snap: the guide hand moves at most 2.5 m/s relative to the body in the air after the release'], elbow: [110, 180, 'OR18 max 161; capture 124_05 about 126 (the arm eases down)'], knee: [145, 180, 'COACH body stays tall in the air; capture 124_05 about 150'] },
  land:     { knee: [105, 150, 'COACH knees absorb (no published angle; OR18 landing force 5.6 BW)'] }
};
const ang = (a, b, c) => { const u = [a.x - b.x, a.y - b.y, a.z - b.z], v = [c.x - b.x, c.y - b.y, c.z - b.z], d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], m = Math.hypot(...u) * Math.hypot(...v); return Math.acos(Math.max(-1, Math.min(1, d / m))) * 180 / Math.PI; };

(async () => {
  const browser = await launch(), fails = [], rows = [];
  for (const [name, h] of BUILDS) {
    const { page, errors } = await open(browser, ROOT, { freeze: true });
    await page.setViewportSize({ width: 900, height: 700 });
    const shots = [];
    for (const cam of STRIP ? ['side', 'front'] : ['side']) {
      await page.reload(); await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000, polling: 100 });
      const ev = await page.evaluate(async ({ h, cam, strip }) => {
        const ang = (a, b, c) => { const u = [a.x - b.x, a.y - b.y, a.z - b.z], v = [c.x - b.x, c.y - b.y, c.z - b.z], d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], m = Math.hypot(...u) * Math.hypot(...v); return Math.acos(Math.max(-1, Math.min(1, d / m))) * 180 / Math.PI; };
        let lastNow = performance.now(); const step = () => frame(lastNow += 1000 / 60);
        let rec = null; const orig = skelDraw; skelDraw = (rig, pose) => { if (rig === skel.you) rec = pose; return orig(rig, pose); };
        frame(lastNow); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen();
        document.querySelectorAll('#menu,.menu,#title').forEach(e => e.style.display = 'none');
        P.plHeight = h; P.plWingspan = h * 1.042; applyPlayerSize();
        AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.cam = cam; AV.speed = 1; AV.loop = false; avBegin();
        const out = {}, want = ['dip', 'drive', 'set', 'release', 'follow', 'land'], snap = (n, extra) => { if (out[n] || !rec) return; const J = rec.J, arm = stance.hand > 0 ? 'R' : 'L', c = p => ({ x: p.x, y: p.y, z: p.z });
          const b = ballMesh.position, fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), rx = -fz * (stance.hand > 0 ? 1 : -1), rz = fx * (stance.hand > 0 ? 1 : -1), H = rec.k.H;
                    out[n] = { t: simTime, J: Object.fromEntries(Object.entries(J).map(([a, p]) => [a, c(p)])), arm, H, ball: c(b), right: { x: rx, z: rz }, fwd: { x: fx, z: fz }, extra };
          if (strip) out[n].img = n; };
        const series = []; let t0 = null, marks = null, rel = null, land = null, minKnee = 1e9, landShot = null; const shotsOut = [];
        for (let i = 0; i < 1400; i++) {
          step();
          if (rec && (ctl.pending && ctl.pending.kind === 'shot' || rel != null)) { const J = rec.J, G = stance.hand > 0 ? 'L' : 'R', fz = Math.cos(pl.yaw), fx = Math.sin(pl.yaw), l = { x: J['palm' + G].x - J.pelvis.x, y: J['palm' + G].y - J.pelvis.y, z: J['palm' + G].z - J.pelvis.z }; series.push({ t: simTime, rel, air: !pl.grounded, l, side: (l.x * -fz + l.z * fx) * (G === 'R' ? 1 : -1) / rec.k.H }); }
          const pd = ctl.pending, lr = ctl.lastRelease;
          if (pd && pd.kind === 'shot') { if (!marks && pd.move) { marks = pd.move.marks; t0 = simTime - pd.t; }
            if (marks) { if (!out.dip) snap('dip'); if (pd.t >= marks.set && !out.set) snap('set'); if (pd.t >= marks.dip + 0.16 && !out.drive) snap('drive'); } }
          if (!pd && lr && lr.kind === 'shot' && !lr.finish) { if (rel == null) { rel = lr.t; if (!out.release) snap('release'); } if (simTime - rel >= 0.15 && !out.follow) snap('follow'); }
          if (rel != null && pl.grounded && simTime - rel > 0.3) { if (land == null) land = simTime; if (rec) { const J = rec.J; const kn = (ang(J.hipL, J.kneeL, J.ankleL) + ang(J.hipR, J.kneeR, J.ankleR)) / 2; if (kn < minKnee) { minKnee = kn; delete out.land; snap('land'); } } if (simTime - land > 0.45) break; }
          if (strip && rec) { for (const n of want) if (out[n] && out[n].t === simTime) { window.__stripAt = n; } }
          if (strip && window.__stripAt) { const n = window.__stripAt; window.__stripAt = null; await window.__shot(n); }
        }
        out.__series = series; return out;
      }, { h, cam, strip: !!STRIP });
      shots.push(ev);
      void ev;
    }
    const ev = shots[0], arm = ev.set ? ev.set.arm : 'R', res = {}, series = ev.__series; delete ev.__series;
    for (const [n, e] of Object.entries(ev)) {
      const J = e.J, a = arm, m = {};
      const kn = (ang(J.hipL, J.kneeL, J.ankleL) + ang(J.hipR, J.kneeR, J.ankleR)) / 2;
      const tu = { x: J.chest.x - J.pelvis.x, y: J.chest.y - J.pelvis.y, z: J.chest.z - J.pelvis.z }, hip = 180 - ['L', 'R'].map(S => ang(tu, { x: 0, y: 0, z: 0 }, { x: J['hip' + S].x - J['knee' + S].x, y: J['hip' + S].y - J['knee' + S].y, z: J['hip' + S].z - J['knee' + S].z })).reduce((a, b) => a + b) / 2;   // trunk to thigh: straight = 180
      m.knee = kn; m.hip = hip;
      m.elbow = ang(J['sh' + a], J['elbow' + a], J['wrist' + a]);
      const dn = { x: J.pelvis.x - J.chest.x, y: J.pelvis.y - J.chest.y, z: J.pelvis.z - J.chest.z }, ua = { x: J['elbow' + a].x - J['sh' + a].x, y: J['elbow' + a].y - J['sh' + a].y, z: J['elbow' + a].z - J['sh' + a].z };
      m.shoulder = ang({ x: dn.x, y: dn.y, z: dn.z }, { x: 0, y: 0, z: 0 }, ua);
      m.tilt = ang({ x: J.chest.x - J.pelvis.x, y: J.chest.y - J.pelvis.y, z: J.chest.z - J.pelvis.z }, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
      const d = { x: e.ball.x - J.head.x, y: e.ball.y - J.head.y, z: e.ball.z - J.head.z };
      m.ballAbove = d.y / e.H; m.ballSide = (d.x * e.right.x + d.z * e.right.z) / e.H; m.ballFwd = (d.x * e.fwd.x + d.z * e.fwd.z) / e.H;
      // the guide hand's side: lateral place of its palm from the pelvis, positive toward its own side
      const G = a === 'R' ? 'L' : 'R', gp = J['palm' + G], pm = J.pelvis;
      m.guideSide = ((gp.x - pm.x) * -e.fwd.z + (gp.z - pm.z) * e.fwd.x) * (G === 'R' ? 1 : -1) / e.H;
      // the wrist: included angle at the wrist, 180 straight; over 180 = flexed (fingers toward the front), under = cocked back
      { const sub = (p, q) => ({ x: p.x - q.x, y: p.y - q.y, z: p.z - q.z }), dot = (p, q) => p.x * q.x + p.y * q.y + p.z * q.z, fo = sub(J['wrist' + a], J['elbow' + a]), ha = sub(J['tip' + a], J['wrist' + a]);
        const fl = Math.hypot(fo.x, fo.y, fo.z), fu = { x: fo.x / fl, y: fo.y / fl, z: fo.z / fl }, hp = { x: ha.x - fu.x * dot(ha, fu), y: ha.y - fu.y * dot(ha, fu), z: ha.z - fu.z * dot(ha, fu) };
        const dev = 180 - ang(J['elbow' + a], J['wrist' + a], J['tip' + a]); m.wrist = 180 + (dot(hp, { x: e.fwd.x, y: 0, z: e.fwd.z }) >= 0 ? dev : -dev); }
      if (n === 'follow' && series) { let mx = 0; for (let i = 1; i < series.length; i++) { const A1 = series[i - 1], B1 = series[i]; if (A1.rel == null || !B1.air) continue; const dt = B1.t - A1.t; if (dt > 0) mx = Math.max(mx, Math.hypot(B1.l.x - A1.l.x, B1.l.y - A1.l.y, B1.l.z - A1.l.z) / dt); } m.guideSpeed = mx; }
      res[n] = m;
      for (const [k, [lo, hi, src]] of Object.entries(T[n] || {})) {
        const v = m[k], ok = v >= lo && v <= hi; rows.push([name, n, k, v, lo, hi, ok, src]);
        if (!ok) fails.push(name + ' ' + n + ' ' + k + ' ' + v.toFixed(2) + ' outside ' + lo + ' to ' + hi);
      }
    }
    if (errors.some(x => !/Failed to load resource/.test(x))) fails.push(name + ': page errors ' + errors.join(' | '));
    await page.close();
  }
  console.log('build            event    measure    value   target        source');
  for (const [b, n, k, v, lo, hi, ok, s] of rows) console.log((ok ? 'ok  ' : 'FAIL') + ' ' + b.padEnd(16) + n.padEnd(8) + ' ' + k.padEnd(9) + v.toFixed(2).padStart(7) + '   ' + (lo + ' to ' + hi).padEnd(12) + s);
  await browser.close();
  if (fails.length) { console.log('\n' + fails.length + ' out of range'); process.exit(1); }
  console.log('\nShot pose check passed');
})();
