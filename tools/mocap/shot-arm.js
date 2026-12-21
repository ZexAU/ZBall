// shot-arm.js (M157): the jump shot on every body a player can have, not only the three shot-live.js has a recording of. 48 live shots, each played twice from the same seed, with
// Animation > "Jump shot fits the body" (AP.shotBody) off and on: short, middle and tall, short, usual and long arms, either shooting hand, standing and running at the rim. Prints, off and on:
//   bend   the shooting elbow's angle against the recording's put on that body by build-shot.js (not by the game), from the release to the end of the clip: rms / max, degrees
//   pull   how far the shooting shoulder is drawn from its place on the trunk, from the release on: cm
//   jump   the biggest change of an arm joint's speed in one picture, from the release to 2.2 s after it: body heights a second (shot-live.js EXIT)
//   go     the same over the pictures round the release itself. Not judged: the shots here are let go before the arm is out, and then the ball and the hand are put at the release point at once
//   palm   the shooting palm from its place on the ball up to the release: cm, the most
// A left-handed shooter (P.shootHand -1, a slider only): the game brings the ball up on the right for him too, so till the release his right hand has it (palm, go), as before M157. Mending that
// moves the ball. His bend is measured from 0.15 s after the release, when his left arm is up.
// and fails when the ball is not at the same place to the last digit in every physics step, or when a body is worse than shot-live.js allows (bend 12/30, jump 7).
//   node tools/mocap/shot-arm.js [--quick]   (--quick: the four corners only)
'use strict';
const { execFileSync } = require('child_process'), path = require('path'), { open, launch, ROOT } = require('../page');
const quick = process.argv.includes('--quick'), CASES = [];
for (const h of quick ? [1.75, 2.25] : [1.75, 1.9, 2.08, 2.25]) for (const a of quick ? [0.98, 1.12] : [0.98, 1.042, 1.12]) for (const hand of [1, -1]) for (const mode of ['stand', 'run']) CASES.push({ h, a, hand, mode });
const LIM = { bend: { rms: 12, max: 30 }, jump: 7 };   // shot-live.js's
const play = ({ c, on, ref }) => {
  renderer.render = () => {}; AP.shotBody = on;
  let now = 1000; performance.now = () => now; last = now; acc = 0.5 / P.hz;
  const TR = Object.fromEntries(Object.entries(ref.tracks).map(([j, ax]) => [j, ax.map(ks => ks.map(k => ({ t: k[0], v: k[1], m: k[2] })))])), at = (j, t) => ({ x: trackAt(TR[j][0], t), y: trackAt(TR[j][1], t), z: trackAt(TR[j][2], t) });
  let rec = null; const orig = skelDraw; skelDraw = (rig, pose) => { if (rig === skel.you) rec = pose; return orig(rig, pose); };
  const balls = [], ws = world.step.bind(world); world.step = (...a) => { const r = ws(...a), b = ballBody.translation(), v = ballBody.linvel(); balls.push(b.x, b.y, b.z, v.x, v.y, v.z); return r; };
  frame(now); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen();
  P.plHeight = c.h; P.plWingspan = c.h * c.a; P.shootHand = c.hand; applyPlayerSize();
  AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.loop = false; avBegin();
  const Hh = HOOPS[0]; let d0 = null; const mv = () => { if (c.mode !== 'run') return { x: 0, y: 0, m: 0 }; if (!d0) { const p = playerBody.translation(); d0 = botStick(Hh.x - p.x, Hh.z - p.z); } return d0; };
  AV.gen = (function* () {
    yield* avStart(avSpot(c.mode === 'run' ? (c.h > 2.1 ? 13 : 11) : 7, 25), { def: false, rules: true }); stance.hand = c.hand;
    yield avPad({ dribble: true }); for (let i = 0; i < 20 && ctl.state !== 'dribble'; i++) yield AV_NEUTRAL;
    const t0 = simTime; while (simTime < t0 + 0.8) yield avPad(Object.assign({ sprint: c.mode === 'run' }, mv()));
    const R = shooterRelease(pl), t1 = simTime + Math.max(0.05, R.fill * R.at); while (simTime < t1) yield avPad(Object.assign({ rs: { x: 0, y: 1, m: 1 } }, mv()));
    const t2 = simTime + 4; while (simTime < t2) yield avPad(mv());
  })();
  const s = c.hand > 0 ? 'R' : 'L', ang = (a, b, d) => { const u = vnorm(vsub(a, b)), v = vnorm(vsub(d, b)); return Math.acos(Math.max(-1, Math.min(1, vdot(u, v)))) * 180 / Math.PI; };
  const out = { bend: [], pull: 0, jump: 0, jumpAt: '', go: 0, palm: 0, step: 0 }, post = []; let rel = null, started = false, wasPalm = null;
  for (let i = 0; i < 1800; i++) {
    frame(now += 1000 / 60);
    const pd = ctl.pending && ctl.pending.kind === 'shot'; started = started || pd; if (rel == null && ctl.lastRelease && ctl.lastRelease.kind === 'shot') rel = ctl.lastRelease.t;
    if (!started || !rec) continue;
    const J = rec.J, k = rec.k, S = ANIM.player, shp = shotAnim(), H = c.h;
    if (pd && S.airT >= 0.2) { const want = playerHandPos(player.position, player.rotation.y, ballMesh.position); out.palm = Math.max(out.palm, vlen(vsub(J['palm' + s], want)) * 100); }
    if (shp && S.jref && S.airT >= 0.22) { const tm = shotClockMap(shp.uc, shp.rel, shp.rel >= 0 ? shotRem0(ctl.lastRelease) : 0, shp.rel >= 0 ? shotApex(ctl.lastRelease) : 0); if (shp.rel >= (c.hand < 0 ? 0.15 : 0) && tm <= 3.86) out.bend.push(ang(J['sh' + s], J['elbow' + s], J['wrist' + s]) - ang(at('shR', tm), at('elbowR', tm), at('wristR', tm))); }
    const t = rel == null ? -1 : simTime - rel; if (t > 2.2) break;
    if (rel != null) out.pull = Math.max(out.pull, Math.abs(vlen(vsub(J['sh' + s], J.chest)) - k.shHalf) * 100);
    const hx = J.hipL.x - J.hipR.x, hz = J.hipL.z - J.hipR.z, l = Math.hypot(hx, hz) || 1, cs = hx / l, sn = -hz / l, fy = player.position.y - PLFEET, L = {};
    for (const j of ['elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR']) { const x = J[j].x - J.pelvis.x, z = J[j].z - J.pelvis.z; L[j] = { x: (x * cs - z * sn) / H, y: (J[j].y - fy) / H, z: (x * sn + z * cs) / H }; }
    post.push({ t, T: simTime, L }); if (rel == null && post.length > 3) post.shift();   // the last three pictures before the release too: letting go is no jump either
  }
  for (const j in post[0].L) { let pv = null; for (let i = 1; i < post.length; i++) { const dt = post[i].T - post[i - 1].T; if (dt > 0.05 || dt < 1e-4) { pv = null; continue; } const v = vlen(vsub(post[i].L[j], post[i - 1].L[j])) / dt; if (pv != null && post[i - 2].t < 0) out.go = Math.max(out.go, Math.abs(v - pv)); else if (pv != null && Math.abs(v - pv) > out.jump) { out.jump = Math.abs(v - pv); out.jumpAt = j + ' ' + post[i].t.toFixed(2); } pv = v; } }
  const e = out.bend; out.n = e.length; out.rms = Math.sqrt(e.reduce((a, b) => a + b * b, 0) / e.length); out.max = Math.max(...e.map(Math.abs)); delete out.bend;
  return { out, balls, height: rec.k.H, W: rec.k.W, seen: rel != null };
};
(async () => {
  const browser = await launch(), fails = [], rows = [], f1 = x => x.toFixed(1).padStart(5); let steps = 0, same = 0;
  console.log('height wing  hand  mode  |  bend off        on          | pull off    on | jump off    on (where)        |   go off    on | palm off   on');
  for (const c of CASES) {
    const ref = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'build-shot.js'), '--one=' + c.h + ':' + c.a], { encoding: 'utf8' })), r = [];
    for (const on of [0, 1]) { const { page, errors } = await open(browser, ROOT, { freeze: true }); r.push(await page.evaluate(play, { c, on, ref })); if (errors.some(x => !/Failed to load resource/.test(x))) fails.push(errors.join(' | ')); await page.close(); }
    const name = c.h.toFixed(2) + '  ' + c.a.toFixed(3) + '  ' + (c.hand > 0 ? 'R' : 'L') + '  ' + c.mode.padEnd(6), [a, b] = r.map(x => x.out), eq = r[0].balls.length === r[1].balls.length && r[0].balls.every((x, i) => x === r[1].balls[i]);
    if (!r[0].seen || !r[1].seen || !(b.n > 10)) fails.push(name + ': no shot'); if (Math.abs(r[1].height - c.h) > 1e-9 || Math.abs(r[1].W - c.h * c.a) > 1e-9) fails.push(name + ': another body was drawn');
    steps += r[0].balls.length / 6; if (eq) same++; else fails.push(name + ': the ball is not the same');
    rows.push({ c, name, a, b });
    console.log(name + ' |' + f1(a.rms) + '/' + f1(a.max) + ' ' + f1(b.rms) + '/' + f1(b.max) + '   |  ' + f1(a.pull) + ' ' + f1(b.pull) + '   |  ' + f1(a.jump) + ' ' + f1(b.jump) + ' (' + b.jumpAt + ')  | ' + f1(a.go) + ' ' + f1(b.go) + ' | ' + f1(a.palm) + ' ' + f1(b.palm));
  }
  await browser.close();
  for (const { name, b } of rows) { if (b.rms > LIM.bend.rms || b.max > LIM.bend.max) fails.push(name + ': bend ' + b.rms.toFixed(1) + '/' + b.max.toFixed(1)); if (b.jump > LIM.jump) fails.push(name + ': jump ' + b.jump.toFixed(1) + ' at ' + b.jumpAt); }
  for (const [g, t] of [['1.75 to 2.08 m, usual arms', r => r.c.a === 1.042 && r.c.h < 2.2], ['all the others', r => !(r.c.a === 1.042 && r.c.h < 2.2)]]) { const R = rows.filter(t); if (R.length) console.log('worst, ' + g + ': ' + ['rms', 'max', 'pull', 'jump', 'go', 'palm'].map(k => k + ' ' + Math.max(...R.map(r => r.a[k])).toFixed(1) + ' -> ' + Math.max(...R.map(r => r.b[k])).toFixed(1)).join(', ')); }
  console.log('ball the same to the last digit, off and on: ' + same + ' of ' + rows.length + ' shots (' + steps + ' physics steps, place and speed)');
  if (fails.length) { console.log(fails.length + ' failures'); for (const x of fails) console.log('FAIL ' + x); process.exit(1); }
  console.log('Shot arm check passed');
})();
