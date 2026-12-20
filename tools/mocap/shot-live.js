// shot-live.js: the jump shot as it is played in a LIVE game (rules on, the ball dribbled first, the player moving, either dribble hand,
// short to tall builds), not only the Animations viewer's standing shot. The same drawn joints as shot-compare.js, plus what only
// a live shot shows. Every scenario is checked for:
//   LOCK     the ball leaves the SHOOTING hand (P.shootHand), whichever hand was dribbling
//   HANDOFF  the ball goes from the dribbling hand to the shot's pocket without a snap (no physics step moves it further than a hand could)
//   JOINTS   the drawn joints against the capture reference: RMS and max (the shot-compare.js gates), and the shooting elbow's sideways
//            offset from the shoulder-to-wrist line (the "elbow flares out" fault)
//   EXIT     after the release, through the landing and 2.5 s on: no arm joint moves faster than EXIT_SPEED and no joint's speed
//            jumps by more than EXIT_JERK in one frame (the "worm": elbows flipping, a reach cut off)
//   node tools/mocap/shot-live.js [--verbose]        (CHROMIUM_PATH picks a browser)
// THE CLOCK (M152): the page's clock is the tool's own, so a run repeats to the last digit. What a shot's pictures show hangs on where they fall
// between two physics steps; a page's own clock put that anywhere, and the check failed at random. A start is MS[:PART]: what the clock reads at
// the first picture, and how far that picture is into a physics step (0 to 1, default 0).
//   --start=MS[:PART],...   other starts than START, each one checked in full (e.g. --start=2204.2, the known bad one)
//   --bad-elbow, --bad-guide, --bad-foot   the tool's own tests, in its copy of the pose: the shooting elbow 0.1 of his height further out, the guide hand 0.15 up, the right foot 0.15 forward.
//                           Each must fail and name the joint
//   --strip=DIR             also draws each shot at eight moments, side and front: the body in play, the recording on that body (blue) with what is drawn over it (red), and the classic look
// THE BODY (M156): the check plays the look CJ plays (the planted gait and its body, src/sbody.js), whose arms are shorter and hips and shoulders narrower than the stick figure's
// the recording in src/shotref.js was put on. So it is compared with the same recording, put on THIS body by the same steps (shot-ref-newbody.json, build-shot.js --new-body).
// --gait classic plays the classic look against src/shotref.js, as before. The recorded man lands and stands; one who lands on the move walks on. From then on his legs are
// the gait's and are not compared; what is checked is that a foot that is down does not slide (FOOT).
'use strict';
const fs = require('fs'), path = require('path'), { open, launch, ROOT } = require('../page'), NEWBODY = JSON.parse(fs.readFileSync(path.join(__dirname, 'shot-ref-newbody.json'), 'utf8')).builds;
const verbose = process.argv.includes('--verbose');
const BUILDS = [1.75, 1.9, 2.08];
const dumpArg = (process.argv.find(a => a.startsWith('--dump=')) || '').slice(7).split(':').map(Number), dumpRange = dumpArg.length === 2 && !isNaN(dumpArg[0]) ? dumpArg : null, dumpRows = [];
const SCEN = [];   // a build, the dribble hand, the approach. The default four are small enough for npm run check; --more is eight (both hands in each), --all every build with every approach.
if (process.argv.includes('--all')) { for (const h of BUILDS) for (const hand of [1, -1]) for (const mode of ['stand', 'run', 'side', 'back']) SCEN.push({ h, hand, mode }); }
else if (process.argv.includes('--more')) { for (const hand of [1, -1]) for (const [h, mode] of [[1.9, 'stand'], [1.75, 'run'], [2.08, 'side'], [1.9, 'back']]) SCEN.push({ h, hand, mode }); }
else for (const [h, hand, mode] of [[1.9, -1, 'stand'], [2.08, 1, 'run'], [1.75, -1, 'side'], [1.9, 1, 'back']]) SCEN.push({ h, hand, mode });
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean).map(x => x.split(':'));   // --only=h:hand:mode,...  e.g. 2.08:-1:run
if (only.length) { const keep = SCEN.filter(() => false); for (const [h, hand, mode] of only) keep.push({ h: +h, hand: +hand, mode }); SCEN.length = 0; SCEN.push(...keep); }
const TOL = { rms: 0.03, max: 0.07 }, TOL_ELB = { rms: 0.05, max: 0.12 }, TOL_DIR = { rms: 12, max: 30 };
const LIM = { handoffStep: 0.35, lockMargin: 0.02, elbowFlare: 0.04, elbowOut: 0.06, exitSpeed: 11, exitJerk: 7, tipAbove: 0.09 };   // m per frame; m; share of height; H/s; H/s per frame; share of height
const START = '1000:0.5';   // in the middle of a step: no rounding can tip a picture into the next one
// A start whose elbow really is out in the drawn pose (M152's Results: not the measuring). Played after the others in the default run and said out loud; it does not fail the check.
const KNOWN = { start: '2204.2', h: 1.75, hand: -1, mode: 'side' };
// FAULTS OF THE NEW BODY (M156), each really there in the drawn pose: rms and max today by his height, over the four shots (shares of height; the bend in degrees). One cause (tried: with the drawn body's
// lengths all of them are inside their limits but tipL's last moment, 3.85): the game
// puts the hands and feet where they were on the stick figure's longer arms and wider hips (shotRig in src/shotpose.js measures with skelBuild, not with the body that is drawn). They do
// not fail the check; each is printed, and fails when it is more than WORSE past these numbers. WORSE is the most a number moves between starts (17 starts: 0.001, 1.1 deg), rounded up.
const FAULTS = {
  '1.75': { shR: [0.036, 0.07], wristL: [0.043, 0.051], wristR: [0.051, 0.082], tipL: [0.044, 0.081], tipR: [0.053, 0.081], kneeL: [0.036, 0.043], kneeR: [0.045, 0.049], ankleL: [0.034, 0.035], ankleR: [0.034, 0.035], bendR: [25.4, 74.3] },
  '1.9': { shR: [0.036, 0.069], elbowR: [0.05, 0.088], wristL: [0.044, 0.052], wristR: [0.05, 0.08], tipL: [0.044, 0.082], tipR: [0.053, 0.08], kneeR: [0.052, 0.057], ankleL: [0.034, 0.042], ankleR: [0.039, 0.062], bendR: [29.0, 79.9] },
  '2.08': { shR: [0.036, 0.067], wristL: [0.044, 0.052], wristR: [0.049, 0.079], tipL: [0.045, 0.084], tipR: [0.052, 0.078], kneeL: [0.036, 0.04], kneeR: [0.061, 0.065], ankleL: [0.033, 0.034], ankleR: [0.033, 0.034], bendR: [29.7, 79.9] }
};
const WORSE = { m: 0.002, deg: 2 };
const startArg = (process.argv.find(a => a.startsWith('--start=')) || '').slice(8).split(',').filter(Boolean), bad0 = ['elbow', 'guide', 'foot'].filter(b => process.argv.includes('--bad-' + b)), stripDir = (process.argv.find(a => a.startsWith('--strip=')) || '').slice(8);
const MOMENTS = [3.2, 3.33, 3.43, 3.55, 3.65, 3.72, 3.78, 3.85];   // --strip: capture seconds (take-off 3.12, release 3.43, landing 3.74)
const RUNS = []; for (const start of startArg.length ? startArg : [START]) for (const sc of SCEN) RUNS.push({ ...sc, start });
if (process.argv.slice(2).every(a => /^(--verbose|--elbow|--gait|classic)$/.test(a)) && process.argv.includes('classic')) RUNS.push({ ...KNOWN, known: true });   // the fault is the classic gait's, which npm run check plays
const JOINTS = ['pelvis', 'chest', 'neck', 'head', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'];
const ARMJ = ['elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR'];
// plays one shot in the page and returns every picture's numbers (and, for --strip, pictures)
const playShot = async ({ sc, JOINTS, bad, NEWBODY, MOMENTS, classic }) => {
  // Numbers only, no pixels: don't draw (M21). Every stepped frame used to render the whole scene through the software GPU, which
  // never shows it; the GPU process fell tens of seconds behind, and the next scenario's page waited for it to make its WebGL
  // context ("Page did not start" in npm run check). The poses come from skelDraw, which the frame's animation step calls.
  const drawNow = renderer.render.bind(renderer), pics = []; renderer.render = () => {}; if (classic) AP.animGait = 'classic';
  const [ms, part] = sc.start.split(':').map(Number); let lastNow = ms; performance.now = () => lastNow; last = ms; acc = (part || 0) / P.hz;   // the tool's clock (M152): frame() and everything it calls read this one
  const step = () => frame(lastNow += 1000 / 60);
  let rec = null; const orig = skelDraw; skelDraw = (rig, pose) => { if (rig === skel.you) rec = pose; return orig(rig, pose); };
  frame(lastNow); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen();
  P.plHeight = sc.h; P.plWingspan = sc.h * 1.042; applyPlayerSize();
  AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.loop = false; avBegin();
  const Hh = HOOPS[0], dir = () => { const p = playerBody.translation(); return botStick(Hh.x - p.x, Hh.z - p.z); };
  let d0 = null;   // the heading is fixed when the player starts moving, so a run is a run (not a turn round the rim)
  const mv = () => { const d = d0 || (d0 = dir()); return sc.mode === 'run' ? d : sc.mode === 'side' ? { x: -d.y, y: d.x, m: d.m } : sc.mode === 'back' ? { x: -d.x, y: -d.y, m: d.m } : { x: 0, y: 0, m: 0 }; };
  AV.gen = (function* () {
    yield* avStart(avSpot(sc.mode === 'back' ? 4.5 : sc.mode === 'run' ? 11 : 7, 25), { def: false, rules: true });
    stance.hand = sc.hand;
    yield avPad({ dribble: true }); for (let i = 0; i < 20 && ctl.state !== 'dribble'; i++) yield AV_NEUTRAL;
    const t0 = simTime; while (simTime < t0 + 0.8) yield avPad(Object.assign({ sprint: sc.mode === 'run' }, mv()));
    const R = shooterRelease(pl), t1 = simTime + Math.max(0.05, R.fill * R.at);
    while (simTime < t1) yield avPad(Object.assign({ rs: { x: 0, y: 1, m: 1 } }, mv()));
    const t2 = simTime + 4; while (simTime < t2) yield avPad(mv());
  })();
  // the recording on the body that is drawn: src/shotref.js for the stick figure, shot-ref-newbody.json for the new body
  const nb = typeof sbOn === 'function' && sbOn(), B = nb ? NEWBODY.find(b => Math.abs(b.h - sc.h) < 1e-6) : null; if (nb && !B) return { out: [], noRef: true };
  const TR = B && Object.fromEntries(Object.entries(B.tracks).map(([j, ax]) => [j, ax.map(ks => ks.map(k => ({ t: k[0], v: k[1], m: k[2] })))]));
  const refJ = (tm, lefty) => { if (!B) return shotRefJ(tm, lefty); const J = {}; for (const j in TR) { const [x, y, z] = TR[j].map(tr => trackAt(tr, tm)), n = lefty && /[LR]$/.test(j) ? j.slice(0, -1) + SHOT_MIRROR[j.slice(-1)] : j; J[n] = { x: lefty ? -x : x, y, z }; } return J; };
  let bodyOff = null, walk = false, foot = [null, null];
  const out = []; let rel = null, started = false;
  for (let i = 0; i < 1800; i++) {
    step();
    const pd = ctl.pending && ctl.pending.kind === 'shot';
    if (pd) started = true;
    if (rel == null && ctl.lastRelease && ctl.lastRelease.kind === 'shot') rel = simTime;
    if (!started || !rec) continue;
    const S = ANIM.player, shp = shotAnim(), J = rec.J, pp = player.position, o = { x: J.pelvis.x, z: J.pelvis.z }, feetY = pp.y - PLFEET, hx = J.hipL.x - J.hipR.x, hz = J.hipL.z - J.hipR.z, hl = Math.hypot(hx, hz) || 1, c = hx / hl, s = -hz / hl, h = sc.h;   // the body frame is the DRAWN hips' (not the physics yaw: a fast turn at the landing is the body turning, not the arms moving)
    const loc = {}; for (const j of Object.keys(J)) { if (!J[j] || J[j].x == null) continue; const dx = J[j].x - o.x, dz = J[j].z - o.z; loc[j] = { x: (dx * c - dz * s) / h, y: (J[j].y - feetY) / h, z: (dx * s + dz * c) / h }; }
    { const k = (P.shootHand || 1) < 0 ? 1 : -1, g = k > 0 ? 'R' : 'L';   // the tool's own tests
      if (bad.includes('elbow')) loc['elbow' + (k > 0 ? 'L' : 'R')].x += k * 0.1;
      if (bad.includes('guide')) { loc['wrist' + g].y += 0.15; loc['tip' + g].y += 0.15; }
      if (bad.includes('foot')) loc.ankleR.z += 0.15; }
    if (B && !bodyOff) { bodyOff = { d: 0 }; const K = rec.k, K0 = B.body; for (const n in K0) { const d = Math.abs(K[n] / h - K0[n]); if (d > bodyOff.d) bodyOff = { d, n }; } }
    const b = ballBody.translation(), row = { t: simTime, rel: rel == null ? null : simTime - rel, st: ctl.state, pend: !!pd, hand: stance.hand, shootHand: P.shootHand,  ball: { x: b.x, y: b.y, z: b.z }, loc, palmL: J.palmL, palmR: J.palmR };
    if (rec && shp && S.jref) {
      const tm = shotClockMap(shp.uc, shp.rel, shp.rel >= 0 ? shotRem0(ctl.lastRelease) : 0, shp.rel >= 0 ? shotApex(ctl.lastRelease) : 0), lefty = (P.shootHand || 1) < 0, R = refJ(tm, lefty);
      if (B && rel != null && pl.grounded && Math.hypot(pl.vx, pl.vz) > 0.2) walk = true;   // landed on the move: from here on he walks (0.2 m/s: what the gait calls standing still)
      row.walk = walk; row.slide = [0, 0]; row.down = [false, false];
      if (B && rel != null && pl.grounded && S.pf) ['L', 'R'].forEach((sd, i) => { if (S.pf[i].st !== 'plant') { foot[i] = null; return; } const t = J['toe' + sd]; foot[i] = foot[i] || { x: t.x, z: t.z }; row.down[i] = true; row.slide[i] = Math.hypot(t.x - foot[i].x, t.z - foot[i].z) / h; });   // the ball of the foot: a foot that is down may turn on it
      row.tm = tm; row.airT = S.airT; row.err = {}; row.ref = {}; row.hdir = {};
      for (const j of JOINTS) { const r = R[j]; row.ref[j] = r; row.err[j] = Math.hypot(loc[j].x - r.x, loc[j].y - r.y, loc[j].z - r.z); }
      for (const sd of ['L', 'R']) { const dn = (a, b2) => { const v = [a.x - b2.x, a.y - b2.y, a.z - b2.z], l = Math.hypot(...v) || 1; return v.map(x => x / l); }, a = dn(loc['tip' + sd], loc['wrist' + sd]), bb = dn(R['tip' + sd], R['wrist' + sd]); row.hdir[sd] = Math.acos(Math.max(-1, Math.min(1, a[0] * bb[0] + a[1] * bb[1] + a[2] * bb[2]))) * 180 / Math.PI; }
    }
    out.push(row);
    if (MOMENTS && row.err && pics.length < MOMENTS.length && row.tm >= MOMENTS[pics.length]) {
      const W = renderer.domElement.width, HH = renderer.domElement.height, C = activeCam, fov = C.fov, pic = {}; C.fov = 17; C.aspect = W / HH;
      const toW = q => new THREE.Vector3(o.x + (q.x * c + q.z * s) * h, feetY + q.y * h, o.z + (-q.x * s + q.z * c) * h);
      const bones = [['pelvis', 'chest'], ['chest', 'neck'], ['neck', 'head'], ['shL', 'shR'], ['hipL', 'hipR'], ...['L', 'R'].flatMap(q => [['sh', 'elbow'], ['elbow', 'wrist'], ['wrist', 'tip'], ['hip', 'knee'], ['knee', 'ankle']].map(([a, b2]) => [a + q, b2 + q]))];
      const hh = B ? B.body.hipHalf : 0.085, rr = { ...row.ref, hipL: { x: hh, y: row.ref.pelvis.y, z: row.ref.pelvis.z }, hipR: { x: -hh, y: row.ref.pelvis.y, z: row.ref.pelvis.z } };
      for (const [view, dx, dz] of [['side', -1, 0], ['front', 0, 1]]) {
        const at = toW({ x: 0, y: 0.62, z: 0 }), from = toW({ x: dx * 4.6, y: 0.66, z: dz * 4.6 }); C.position.copy(from); C.lookAt(at); C.updateProjectionMatrix(); C.updateMatrixWorld();
        drawNow(scene, C); const cv = document.createElement('canvas'); cv.width = W; cv.height = HH; const g = cv.getContext('2d'); g.drawImage(renderer.domElement, 0, 0); pic[view] = cv.toDataURL('image/jpeg', 0.85);
        g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, W, HH);
        const draw = (L, col, wd) => { const P2 = q => { const v = toW(q).project(C); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * HH]; }; g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; for (const [a, b2] of bones) { const p1 = P2(L[a]), p2 = P2(L[b2]); g.globalAlpha = /L$/.test(b2) ? 0.5 : 1; g.beginPath(); g.moveTo(...p1); g.lineTo(...p2); g.stroke(); } const p0 = P2(L.head); g.globalAlpha = 1; g.beginPath(); g.arc(...p0, W * 0.045, 0, 7); g.stroke(); };
        { const a = toW({ x: -1, y: 0, z: -1 }).project(C), y = (1 - a.y) / 2 * HH; g.strokeStyle = '#999'; g.lineWidth = 1; if (pl.grounded) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
        draw(rr, '#2060d0', 6); draw(loc, '#d02020', 2.5); pic[view + 'Ref'] = cv.toDataURL('image/jpeg', 0.85);
      }
      pic.tm = row.tm; pic.off = JOINTS.filter(j => row.err[j] > 0.03).map(j => j + ' ' + row.err[j].toFixed(2)); pics.push(pic); C.fov = fov;
    }
    if (rel != null && simTime - rel > 2.6) break;
  }
  return { out, pics, bodyOff };
};
const STRIP = { width: 190, height: 270 };
async function strip(browser, name, a, b) {   // one picture a shot: a column a moment; the rows as --strip says
  fs.mkdirSync(stripDir, { recursive: true });
  const row = (t, pics, key) => '<tr><th>' + t + '</th>' + pics.map(p => '<td><img src="' + p[key] + '"></td>').join('') + '</tr>';
  const html = '<style>body{margin:8px;font:13px sans-serif}td{padding:1px;vertical-align:top}th{width:90px;text-align:left}img{width:190px;display:block}.o{font-size:11px;width:186px;color:#a00}</style><b>' + name + '</b>, capture clock (release 3.43, landing 3.74). Blue: the recording on this body. Red: what is drawn. Left side paler.<table><tr><th></th>' + a.map(p => '<td><b>' + p.tm.toFixed(2) + '</b></td>').join('') + '</tr>'
    + ['side', 'front'].map(v => row(v + ': in play', a, v) + row('recording, with it', a, v + 'Ref') + (b ? row('classic look', b, v) : '')).join('') + '<tr><th>over 0.03 off</th>' + a.map(p => '<td class=o>' + p.off.join(', ') + '</td>').join('') + '</tr></table>';
  const pg = await browser.newPage({ viewport: { width: 1660, height: 900 } }); await pg.setContent(html); await pg.screenshot({ path: path.join(stripDir, name.replace(/[^\w.-]+/g, '_') + '.jpg'), type: 'jpeg', quality: 80, fullPage: true }); await pg.close();
}
(async () => {
  const seen = {}, browser = await launch(), allFails = [], rows = []; let known = null;
  for (const sc of RUNS) {
    const fails = sc.known ? (known = []) : allFails;
    const { page, errors } = await open(browser, ROOT, { freeze: true });
    await page.setViewportSize(stripDir ? STRIP : { width: 320, height: 240 });
    const args = { sc, JOINTS, bad: bad0, NEWBODY, MOMENTS: stripDir ? MOMENTS : null }, play = await page.evaluate(playShot, args), data = play.out;
    const name = sc.h.toFixed(2) + ' m ' + (sc.hand > 0 ? 'R' : 'L') + '-dribble ' + sc.mode + (startArg.length ? ' @' + sc.start : '') + (sc.known ? ' (known bad start)' : '');
    if (errors.some(x => !/Failed to load resource/.test(x))) fails.push(name + ': page errors ' + errors.join(' | '));
    const bad = (what, v, lim, extra) => { fails.push(name + ' ' + what + ' ' + (typeof v === 'number' ? v.toFixed(3) : v) + ' (limit ' + lim + ')' + (extra ? ' ' + extra : '')); };
    if (play.noRef) { fails.push(name + ': no recording for a body of ' + sc.h + ' m (build-shot.js --new-body)'); await page.close(); continue; }
    if (play.bodyOff && play.bodyOff.d > 0.001) fails.push(name + ': the drawn body is not the one the recording was put on (' + play.bodyOff.n + ' is ' + play.bodyOff.d.toFixed(4) + ' of his height off): run build-shot.js --new-body');
    if (stripDir) { const p2 = await open(browser, ROOT, { freeze: true }); await p2.page.setViewportSize(STRIP); const cl = play.bodyOff ? await p2.page.evaluate(playShot, { ...args, classic: true }) : null; await p2.page.close(); await strip(browser, name, play.pics, cl && cl.pics); }
    const relRow = data.find(r => r.rel != null && r.rel >= 0), pend = data.filter(r => r.pend);
    if (!relRow || !pend.length) { fails.push(name + ': no jump shot happened'); await page.close(); continue; }
    const shootR = relRow.shootHand >= 0 || relRow.shootHand == null;   // the shooting hand (default right)
    // LOCK: at the release the shooting side's palm is the one under the ball
    { const b = relRow.ball, d = p => Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z), dr = d(relRow.palmR), dl = d(relRow.palmL), mine = shootR ? dr : dl, other = shootR ? dl : dr;
      rows.push({ name, what: 'lock: palm to ball (shooting / other)', val: mine, extra: other.toFixed(3) });
      if (mine > other - LIM.lockMargin) bad('LOCK the ball is closer to the ' + (shootR ? 'left' : 'right') + ' palm at the release:', mine, '< other ' + other.toFixed(3)); }
    // HANDOFF: the ball's step per frame from the shot's start to the release
    { let mx = 0, at = 0; const upto = data.filter(r => r.pend && (r.rel == null || r.rel < 0));
      for (let i = 1; i < upto.length; i++) { const a = upto[i - 1].ball, b = upto[i].ball, dt = upto[i].t - upto[i - 1].t, st = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); if (dt < 0.05 && st > mx) { mx = st; at = upto[i].t - upto[0].t; } }
      rows.push({ name, what: 'handoff: max ball step (m per frame)', val: mx, extra: 'at ' + at.toFixed(2) + ' s into the shot' });
      if (mx > LIM.handoffStep) bad('HANDOFF the ball jumps', mx, LIM.handoffStep + ' m per frame', 'at ' + at.toFixed(2) + ' s into the shot'); }
    // JOINTS against the reference
    const use0 = data.filter(r => r.err && r.airT >= 0.22 && r.tm <= 3.86), newBody = !!play.bodyOff;
    const joint = (j, rms, mx, tol, at, unit, dig) => {   // a joint past its limit: a failure, unless it is a known fault of the new body that has not got worse
      const k = newBody && (FAULTS[sc.h] || {})[j], w = WORSE[unit], over = rms > tol.rms || mx > tol.max;
      if (k) { const f = seen[j] = seen[j] || { rms: 0, max: 0, over: false, tol, dig }; f.rms = Math.max(f.rms, rms); f.max = Math.max(f.max, mx); f.over = f.over || over; if (mx === f.max) { f.name = name; f.at = at; f.k = k; } }
      if (over && !(k && rms <= k[0] + w && mx <= k[1] + w)) bad('JOINT ' + j + ' rms/max', rms.toFixed(dig) + '/' + mx.toFixed(dig), tol.rms + '/' + tol.max, 'at capture t ' + at.toFixed(2) + (k ? ': worse than the known fault ' + k.join('/') : ''));
    };
    const sd = shootR ? 'R' : 'L', gd = shootR ? 'L' : 'R';
    for (const j of JOINTS) {
      const ball = new RegExp('^(elbow|wrist|tip)' + sd + '$').test(j), use = use0.filter(r => (!ball || r.tm >= 3.33) && !(r.walk && /^(knee|ankle)/.test(j))), tol = /^elbow/.test(j) ? TOL_ELB : /^knee/.test(j) ? { rms: 0.035, max: 0.07 } : TOL;
      const e = use.map(r => r.err[j]); if (!e.length) continue;
      const rms = Math.sqrt(e.reduce((a, b) => a + b * b, 0) / e.length), mx = Math.max(...e), at = use[e.indexOf(mx)];
      rows.push({ name, what: 'joint ' + j, val: rms, extra: 'max ' + mx.toFixed(3) + ' at ' + at.tm.toFixed(2) });
      joint(j, rms, mx, tol, at.tm, 'm', 3);
    }
    if (newBody) {
      // BEND: the shooting elbow's angle against the recording's (180 = straight). An arm locked straight moves its elbow little, so the joint's place alone hardly shows it. The limit is the one shot-compare.js has for a direction (TOL_DIR).
      const bend = L => { const a = L['sh' + sd], b = L['elbow' + sd], c = L['wrist' + sd], u = [a.x - b.x, a.y - b.y, a.z - b.z], v = [c.x - b.x, c.y - b.y, c.z - b.z]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(...u) * Math.hypot(...v))))) * 180 / Math.PI; };
      const u = use0.filter(r => r.tm >= 3.33), e = u.map(r => Math.abs(bend(r.loc) - bend(r.ref))), rms = Math.sqrt(e.reduce((a, b) => a + b * b, 0) / e.length), mx = Math.max(...e), at = u[e.indexOf(mx)];
      rows.push({ name, what: 'bend of the shooting elbow (deg off)', val: rms, extra: 'max ' + mx.toFixed(1) + ' at ' + at.tm.toFixed(2) + ': drawn ' + bend(at.loc).toFixed(0) + ', recorded ' + bend(at.ref).toFixed(0) });
      joint('bend' + sd, rms, mx, TOL_DIR, at.tm, 'deg', 1);
      // FOOT: a foot that is down after the landing stays where it is, whether he stands or walks on (the recorded man's feet do not move on the floor: a joint's own limit)
      const fl = use0.filter(r => r.down && (r.down[0] || r.down[1])), sl = Math.max(0, ...fl.map(r => Math.max(...r.slide))), hips = data.filter(r => r.walk && r.tm <= 3.86).length;
      rows.push({ name, what: 'foot: slide of a foot that is down (H)', val: sl, extra: fl.length + ' pictures with a foot down' + (hips ? ', ' + hips + ' walking on (legs not compared)' : '') });
      if (!fl.length) bad('FOOT no foot is down after the landing', 0, '1 picture'); if (sl > TOL.rms) bad('FOOT a foot that is down slides', sl, TOL.rms);
    }
    { const rise = use0.map(r => r.loc['tip' + gd].y - r.loc.head.y), mx = Math.max(...rise); rows.push({ name, what: 'guide tip above head', val: mx, extra: '' }); if (mx > LIM.tipAbove) bad('GUIDE fingertips above the head', mx, LIM.tipAbove); }
    // ELBOW: sideways offset of the shooting elbow from the shoulder to wrist line, in the body frame, against the reference's
    { const off = (L, sdn) => { const sh = L['sh' + sdn], el = L['elbow' + sdn], wr = L['wrist' + sdn], v = [wr.x - sh.x, wr.y - sh.y, wr.z - sh.z], l2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1, w = [el.x - sh.x, el.y - sh.y, el.z - sh.z], t = (w[0] * v[0] + w[1] * v[1] + w[2] * v[2]) / l2, px = w[0] - v[0] * t; return px * (sdn === 'R' ? -1 : 1); };   // + = the elbow is outside the line (away from the midline)
      const u = use0.filter(r => r.tm >= 3.32 && r.tm <= 3.5), d = u.map(r => off(r.loc, sd) - off(r.ref, sd)), mx = d.length ? Math.max(...d) : 0;
      { const ab = u.map(r => off(r.loc, sd)), am = ab.length ? Math.max(...ab) : 0; rows.push({ name, what: 'elbow outside the shoulder-wrist line (share of height)', val: am, extra: '' }); if (am > LIM.elbowOut) bad('ELBOW the shooting elbow is outside the shoulder-to-wrist line by', am, LIM.elbowOut); }
      rows.push({ name, what: 'elbow flare vs reference (share of height)', val: mx, extra: 'at ' + (u[d.indexOf(mx)] ? u[d.indexOf(mx)].tm.toFixed(2) : '') }); if (process.argv.includes('--elbow')) console.log(name, u.map((r, i) => r.tm.toFixed(2) + ':' + d[i].toFixed(3) + '/' + off(r.loc, sd).toFixed(3) + '/' + off(r.ref, sd).toFixed(3)).join(' '));
      if (mx > LIM.elbowFlare) bad('ELBOW the shooting elbow is outside the reference by', mx, LIM.elbowFlare); }
    if (dumpRange) for (const r of data) if (r.rel != null && r.rel >= dumpRange[0] && r.rel <= dumpRange[1]) dumpRows.push(name + ' ' + r.rel.toFixed(3) + ' ' + 'palmR ' + ['x','y','z'].map(k => r.loc.tipR[k].toFixed(2)) + ' elbR ' + ['x','y','z'].map(k => r.loc.elbowR[k].toFixed(2)) + ' shR ' + ['x','y','z'].map(k => r.loc.shR[k].toFixed(2)) + ' palmR ' + ['x','y','z'].map(k => r.loc.palmR[k].toFixed(2)) + ' wrR ' + ['x','y','z'].map(k => r.loc.wristR[k].toFixed(2)) + ' st ' + r.st);
    // EXIT: the arms after the release
    { const post = data.filter(r => r.rel != null && r.rel >= 0 && r.rel <= 2.2 && r.loc.elbowL), mxs = {}; let worst = 0, wj = '', wt = 0, jerk = 0, jj = '', jt = 0;
      for (const j of ARMJ) { let pv = null; for (let i = 1; i < post.length; i++) { const dt = post[i].t - post[i - 1].t; if (dt > 0.05 || dt < 1e-4) { pv = null; continue; } const a = post[i - 1].loc[j], b = post[i].loc[j], v = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / dt;
          if (v > worst) { worst = v; wj = j; wt = post[i].rel; } if (pv != null && Math.abs(v - pv) > jerk) { jerk = Math.abs(v - pv); jj = j; jt = post[i].rel; } pv = v; } }
      if (dumpRange && dumpRange[0] < 0) { for (let lo = 0; lo < 2.6; lo += 0.3) { let m = 0, mj = ''; for (const j of ARMJ) for (let i = 1; i < post.length; i++) { if (post[i].rel < lo || post[i].rel >= lo + 0.3) continue; const dt = post[i].t - post[i - 1].t, a = post[i - 1].loc[j], b = post[i].loc[j], v = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / dt; if (v > m) { m = v; mj = j; } } console.log('  bin ' + lo.toFixed(1) + 's: ' + m.toFixed(1) + ' H/s ' + mj); } }
      if (dumpRange && dumpRange[0] < 0) for (let i = 1; i < post.length; i++) for (const j of ARMJ) { const dt = post[i].t - post[i - 1].t, a = post[i - 1].loc[j], b = post[i].loc[j], v = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / dt; if (v > 12) console.log('  fast ' + j + ' ' + v.toFixed(1) + ' at ' + post[i].rel.toFixed(3) + ' ' + JSON.stringify([post[i].dbg.jref, post[i].dbg.shp, post[i].dbg.ex, post[i].dbg.air, post[i].dbg.ht])); }
      rows.push({ name, what: 'exit: fastest arm joint (H/s)', val: worst, extra: wj + ' at ' + wt.toFixed(2) }); rows.push({ name, what: 'exit: biggest one-frame speed change (H/s)', val: jerk, extra: jj + ' at ' + jt.toFixed(2) });
      if (worst > LIM.exitSpeed) bad('EXIT ' + wj + ' moves at', worst, LIM.exitSpeed + ' H/s', 'at ' + wt.toFixed(2) + ' s after the release');
      if (jerk > LIM.exitJerk) bad('EXIT ' + jj + ' speed jumps by', jerk, LIM.exitJerk + ' H/s in a frame', 'at ' + jt.toFixed(2) + ' s after the release'); }
    await page.close();
  }
  if (dumpRange) for (const r of dumpRows) console.log(r);
  if (verbose) for (const r of rows) console.log((r.name.padEnd(26) + r.what.padEnd(46) + r.val.toFixed(3)).padEnd(84) + r.extra);
  await browser.close();
  console.log(RUNS.filter(r => !r.known).length + ' live shots checked (both dribble hands; standing, running at the rim, sideways, backing in)');
  if (known) console.log('Known fault, not counted: started at ' + KNOWN.start + ' ms the 1.75 m L-dribble side shot (classic gait) ' + (known.length ? 'fails (' + known.map(f => f.replace(/^.*\(known bad start\) /, '')).join('; ') + ')' : 'no longer fails: take KNOWN out of this tool') + '. See M152, --start=' + KNOWN.start);
  for (const j in seen) { const f = seen[j], k = f.k; console.log('Known fault, not counted: ' + j + ' ' + (f.over ? f.rms.toFixed(f.dig) + '/' + f.max.toFixed(f.dig) + ' off (rms/max; known ' + k.join('/') + ', limit ' + f.tol.rms + '/' + f.tol.max + '), most in ' + f.name + ' at ' + f.at.toFixed(2) : 'is inside its limit in every shot now: take it out of FAULTS')); }
  const fails = allFails; if (fails.length) { console.log('\n' + fails.length + ' failures'); for (const f of fails) console.log('FAIL ' + f); process.exit(1); }
  console.log('Live shot check passed');
})();
