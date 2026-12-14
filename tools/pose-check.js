// pose-check.js (npm run check:pose): plays every Tools > Animations entry through a few loops in the real frame loop at fixed
// 60 Hz steps (restarts included) and tests the skeleton on EVERY frame, so a collapsed or stretched body can't slip through
// the way it did when checks only looked at scores and event poses. It does not replace looking: run npm run sheet too. Rules, per frame:
//   hips     the pelvis stays above HIP_MIN of its standing height (the figure never sits on the floor)
//   floor    no joint goes through the floor
//   bones    no bone stretches or shrinks more than BONE_TOL from its length
// Only rules that hold for any move: no style rules, so a legitimate move is never blocked.
// Fails with the entry, the loop, the frame and the rule broken. Usage: node tools/pose-check.js [entry-id ...]
const { open, launch, ROOT } = require('./page.js');
const HIP_MIN = 0.45, BONE_TOL = 0.08, FLOOR_TOL = 0.03, LOOPS = 3, MAX_LOOP_S = 25;

(async () => {
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const only = process.argv.slice(2);
  const res = await page.evaluate(async ({ only, K }) => {
    renderer.render = () => {};
    animViewOpen();
    AV.speed = 1; AV.loop = false;
    const items = animViewItems(), fails = [], stat = {};
    let T = performance.now();
    const BONES = [['pelvis', 'chest'], ['shL', 'elbowL'], ['elbowL', 'wristL'], ['shR', 'elbowR'], ['elbowR', 'wristR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR']];
    const J = n => skel.you.joints[SKEL_JOINTS.indexOf(n)].position;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    let standHip = 0;
    for (const it of items) {
      if (only.length && !only.includes(it.id)) continue;
      AV.idx = items.indexOf(it); window.__log.clear();
      let worst = { hip: 9 };
      for (let loop = 0; loop < K.LOOPS; loop++) {
        avBegin();
        let f = 0;
        const lens = {};
        const bad = (rule, msg) => { if (fails.filter(x => x.id === it.id && x.rule === rule).length < 1) fails.push({ id: it.id, loop: loop + 1, frame: f, rule, msg }); };
        for (; f < 60 * K.MAX_LOOP_S && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
          T += 1000 / 60; frame(T);
          const pp = playerBody.translation(), floor = pp.y - PLFEET, H = P.plHeight;
          const pel = J('pelvis'), body = { x: pp.x, z: pp.z };
          if (!standHip) standHip = 0.5 * H;
          const hip = pel.y - floor;
          worst.hip = Math.min(worst.hip, hip);
          if (hip < K.HIP_MIN * standHip) bad('hips', 'gait ' + ANIM.player.pose.gait + ' crouch ' + (ANIM.player.crouch || 0).toFixed(2) + ' landT ' + ANIM.player.landT.toFixed(2) + ' ctl ' + ctl.state + ': pelvis ' + hip.toFixed(2) + ' m above the floor (stands at ' + standHip.toFixed(2) + ')');
          for (const n of SKEL_JOINTS) if (J(n).y < -K.FLOOR_TOL + (floor < 0.05 ? 0 : 0)) bad('floor', n + ' at y=' + J(n).y.toFixed(2));
          for (const [a, b] of BONES) {
            const d = dist(J(a), J(b)), k = a + b;
            if (lens[k] === undefined) lens[k] = d; else if (Math.abs(d - lens[k]) / lens[k] > K.BONE_TOL) bad('bones', a + '-' + b + ' is ' + d.toFixed(2) + ' m, was ' + lens[k].toFixed(2));
          }
        }
      }
      stat[it.id] = [+worst.hip.toFixed(2)];
    }
    return { fails, stat, standHip };
  }, { only, K: { HIP_MIN, BONE_TOL, FLOOR_TOL, LOOPS, MAX_LOOP_S } });
  await browser.close();
  if (process.env.V) console.log(Object.entries(res.stat).map(([k, v]) => k + ' ' + v.join('/')).join('\n'), 'standing hip', res.standHip);
  for (const f of res.fails) console.log('FAIL ' + f.id + ' loop ' + f.loop + ' frame ' + f.frame + ': ' + f.rule + ': ' + f.msg);
  if (errors.filter(e => !/ERR_FAILED/.test(e)).length) console.log('page errors:', errors.slice(0, 5));
  console.log(res.fails.length || errors.filter(e => !/ERR_FAILED/.test(e)).length ? 'pose check FAILED: ' + res.fails.length + ' rule breaks' : 'pose check passed');
  process.exit(res.fails.length || errors.filter(e => !/ERR_FAILED/.test(e)).length ? 1 : 0);
})();
