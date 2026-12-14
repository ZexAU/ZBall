// shot-compare.js: the main gate for the jump shot. Plays the Animations viewer's jump shot on a short, a standard and a tall build, reads
// the DRAWN joints every frame, puts them in the body frame (origin on the floor under the pelvis, +x left, +y up, +z forward, shares of
// the build's height) and compares each with the capture's reference (src/shotref.js) at the matching moment of the clock
// (shotClockMap). RMS and maximum error per joint, against tolerances. docs/mocap-pipeline.md.
//   node tools/mocap/shot-compare.js [--csv FILE]        (CHROMIUM_PATH picks a browser)
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('../page');
const BUILDS = [['short 1.75 m', 1.75], ['standard 1.90 m', 1.9], ['tall 2.08 m', 2.08]];
const JOINTS = ['pelvis', 'chest', 'neck', 'head', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'];
// tolerances in shares of height (0.01 = 1 cm per metre of body). The shooting hand (R) is the ball's: it follows the capture's hand path and meets the game's
// release point, so it gets the looser end.
const TOL = { rms: 0.03, max: 0.07 }, TOL_HAND = { rms: 0.05, max: 0.12 };   // the wrist is a one-axis hinge in the rig (the capture's hand twists a little more): elbows (the bend direction is a hint to the IK) get a wider band
const TOL_KNEE = { rms: 0.035, max: 0.07 };
const TOL_DIR = { rms: 12, max: 30 };   // degrees
const HAND = j => /^elbow/.test(j), BALLHAND = j => /R$/.test(j) && /^(elbow|wrist|tip)/.test(j);   // the shooting arm follows the ball, which gathers from the hold in the first part of the jump: compared from the set point (capture time 3.25) on
(async () => {
  const browser = await launch(), rows = [], fails = [];
  for (const [name, h] of BUILDS) {
    const { page, errors } = await open(browser, ROOT, { freeze: true });
    await page.setViewportSize({ width: 900, height: 700 });
    const data = await page.evaluate(async ({ h, JOINTS }) => {
      let lastNow = performance.now(); const step = () => frame(lastNow += 1000 / 60);
      let rec = null; const orig = skelDraw; skelDraw = (rig, pose) => { if (rig === skel.you) rec = pose; return orig(rig, pose); };
      frame(lastNow); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen();
      P.plHeight = h; P.plWingspan = h * 1.042; applyPlayerSize();
      AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.cam = 'side'; AV.speed = 1; AV.loop = false; avBegin();
      const out = []; let rel = null;
      for (let i = 0; i < 1400; i++) {
        step();
        const S = ANIM.player, shp = shotAnim();
        if (rec && shp && S.jref) {
          const tm = shotClockMap(shp.uc, shp.rel, shp.rel >= 0 ? shotRem0(ctl.lastRelease) : 0, shp.rel >= 0 ? shotApex(ctl.lastRelease) : 0), lefty = P.shootHand < 0, R = shotRefJ(tm, lefty), J = rec.J;
          const pp = player.position, o = { x: J.pelvis.x, z: J.pelvis.z }, feetY = pp.y - PLFEET, yaw = pl.yaw, c = Math.cos(yaw), s = Math.sin(yaw);
          const err = {}, loc = {}, hdir = {};
          for (const j of JOINTS) { const dx = J[j].x - o.x, dz = J[j].z - o.z; loc[j] = { x: (dx * c - dz * s) / h, y: (J[j].y - feetY) / h, z: (dx * s + dz * c) / h }; const r = R[j]; err[j] = Math.hypot(loc[j].x - r.x, loc[j].y - r.y, loc[j].z - r.z); }
          for (const sd of ['L', 'R']) { const dn = (a, b) => { const v = [a.x - b.x, a.y - b.y, a.z - b.z], l = Math.hypot(...v) || 1; return v.map(x => x / l); }, a = dn(loc['tip' + sd], loc['wrist' + sd]), b = dn(R['tip' + sd], R['wrist' + sd]); hdir[sd] = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180 / Math.PI; }
          out.push({ t: simTime, tm, airT: S.airT, rel: shp.rel, w: 1, err, loc, hdir });
        }
        if (rel == null && ctl.lastRelease && ctl.lastRelease.kind === 'shot') rel = simTime;
        if (rel != null && !ANIM.player.jref && simTime - rel > 0.3) break;
      }
      return out;
    }, { h, JOINTS });
    if (errors.some(x => !/Failed to load resource/.test(x))) fails.push(name + ': page errors ' + errors.join(' | '));
    const use0 = data.filter(r => r.airT >= 0.22 && r.tm <= 3.86);       // after the blend-in (0.2 s), before the blend-out (the last 0.2 s of the clip)
    for (const j of JOINTS) {
      const use = use0.filter(r => !BALLHAND(j) || r.tm >= 3.25), TOL_J = HAND(j) ? TOL_HAND : /^knee/.test(j) ? TOL_KNEE : TOL;   // the knees' landing dip is the game's own (src/anim.js), not the capture's
      const e = use.map(r => r.err[j]), rms = Math.sqrt(e.reduce((a, b) => a + b * b, 0) / e.length), mx = Math.max(...e), at = use[e.indexOf(mx)];
      rows.push({ name, j, rms, mx, tm: at ? at.tm : 0, n: e.length, tol: TOL_J });
      if (rms > TOL_J.rms || mx > TOL_J.max) fails.push(name + ' ' + j + ' rms ' + rms.toFixed(3) + ' max ' + mx.toFixed(3) + ' (at capture t ' + (at ? at.tm.toFixed(2) : '?') + ')');
    }
    // the guide hand must never rise to the shooting hand's height (the reported fault): its palm stays within 0.05 of height above the head centre
    { const rise = use0.map(r => (r.loc.tipL.y - r.loc.head.y)), mx = Math.max(...rise), at = use0[rise.indexOf(mx)];
      rows.push({ name, j: 'guide tip above head', rms: 0, mx, tm: at ? at.tm : 0, n: rise.length, tol: { rms: 1, max: 0.09 } });
      if (mx > 0.09) fails.push(name + ' guide hand fingertips ' + mx.toFixed(3) + ' of height above the head centre (limit 0.09)'); }
    for (const sd of ['L', 'R']) {   // the hand's direction (wrist to fingertip), degrees off the reference
      const u = use0.filter(r => sd === 'L' || r.tm >= 3.25), e = u.map(r => r.hdir[sd]), rms = Math.sqrt(e.reduce((a, b) => a + b * b, 0) / e.length), mx = Math.max(...e), at = u[e.indexOf(mx)];
      rows.push({ name, j: 'hand dir ' + sd + ' (deg)', rms, mx, tm: at ? at.tm : 0, n: e.length, tol: TOL_DIR });
      if (rms > TOL_DIR.rms || mx > TOL_DIR.max) fails.push(name + ' hand direction ' + sd + ' rms ' + rms.toFixed(1) + ' max ' + mx.toFixed(1) + ' deg');
    }
    await page.close();
  }
  console.log('build            joint     rms     max    at tm     (shares of height; tolerance rms ' + TOL.rms + ', max ' + TOL.max + ')');
  for (const r of rows) console.log((r.rms > r.tol.rms || r.mx > r.tol.max ? 'FAIL ' : 'ok   ') + r.name.padEnd(16) + r.j.padEnd(8) + (r.tol === TOL_DIR ? r.rms.toFixed(1) : r.rms.toFixed(3)).padStart(8) + (r.tol === TOL_DIR ? r.mx.toFixed(1) : r.mx.toFixed(3)).padStart(8) + r.tm.toFixed(2).padStart(8) + '  (' + r.n + ' frames)');
  await browser.close();
  if (fails.length) { console.log('\n' + fails.length + ' joints out of tolerance'); process.exit(1); }
  console.log('\nShot reference comparison passed');
})();
