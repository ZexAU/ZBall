// offball-check.js (M52): a seeded Watch game in the browser page, stepped by frame() from a frame clock at 0 (repeatable drawing). Per drawn
// frame, per player on the floor, by role (on the ball = the 'att' seat, off-ball attackers, defenders; '_ph' = 5v5's placeholder seats): the
// drawn pelvis drop below the build's standing hip height (count over 20% of height: the gait's own dips stay under 20%, skelPose's
// legacy crouch is 40%), knee flexion, and head caps drawn (cap and every ancestor visible) while the body view is stick.
//   node tools/offball-check.js ROOT BUILD_DIR 5|2 SECONDS   (BUILD_DIR: a copy of the repo with 'node tools/test-settings.js apply DIR' run on it)
// M52 probe: seeded, frozen page stepped by frame(T); per drawn frame, per player on the floor: drawn pelvis drop below the build's
// standing hip height (skelBuild/sbSkel hipY), by role; head caps drawn (cap and every ancestor visible) while the body view is stick.
const { open, launch } = require(require('path').resolve(process.argv[2]) + '/tools/page');
const MODE = process.argv[4], SECS = Number(process.argv[5] || 60);
(async () => {
  const b = await launch(); const { page, errors } = await open(b, process.argv[3], { freeze: true });
  const out = await page.evaluate(([MODE, SECS]) => {
    __reseed();
    if (MODE === '5') { P.fiveOn = 1; fiveWatch(); } else { P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true); }
    __reseed();
    const LP = new Map(); const sp = skelPose;
    skelPose = f => { const r = sp(f); r.__f = f; return r; };
    const sd = skelDraw; skelDraw = (r, pose) => { LP.set(r, pose); return sd(r, pose); };
    const shown = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    const K = {}, PH = {}; const C = { offAtk: [], onBall: [], def: [] }, caps = {}, capFr = { offAtk: 0, onBall: 0, def: 0, total: 0 }, ex = [];
    last = 0; acc = 0; let T = 0, fr = 0;   // the frame clock from 0, so the drawing is repeatable
    const t0 = simTime;
    while (simTime - t0 < SECS && fr < SECS * 60 + 10) {
      T += 1000 / 60; frame(T); fr++;
      const ph = rules.phase;
      const atk = roles.pl;
      for (const p of players.filter(playerOn)) {
        const role = p.team !== atk ? 'def' : (p.role === 'att' ? 'onBall' : 'offAtk');
        const pose = LP.get(p.skel);
        if (pose && pose.__f && p.skel.g.visible) {
          const f = pose.__f, k = (typeof sbOn === 'function' && sbOn() ? sbSkel : skelBuild)(f.H, f.W);
          const drop = k.hipY - (pose.J.pelvis.y - f.feetY);
          C[role].push(drop / f.H);
          const J = pose.J, ang = (a, b, c) => { const u = [a.x-b.x,a.y-b.y,a.z-b.z], v = [c.x-b.x,c.y-b.y,c.z-b.z]; const d = u[0]*v[0]+u[1]*v[1]+u[2]*v[2], l = Math.hypot(...u)*Math.hypot(...v); return 180 - Math.acos(Math.max(-1, Math.min(1, d / l))) * 180 / Math.PI; };
          const kf = (ang(J.hipL, J.kneeL, J.ankleL) + ang(J.hipR, J.kneeR, J.ankleR)) / 2; const key = role + (p.role === 'spot' ? '_ph' : ''); (K[key] = K[key] || []).push(kf / 100);
          if (role === 'offAtk' && drop / f.H > 0.2) { PH[ph] = (PH[ph] || 0) + 1; } if (role === 'offAtk' && drop / f.H > 0.2 && ex.length < 6) ex.push({ t: +simTime.toFixed(2), who: p.name, prole: p.role, crouch: f.crouch, anim: !!f.anim, drop: +(drop*100).toFixed(1), ph, seat: p.f && p.f.mesh ? 'f' : '' });
        }
        if (VIEW.body === 'stick') for (const g of [p.o.mesh && p.o.mesh.player, p.d.mesh && p.d.mesh.defGroup, p.f && p.f.mesh && p.f.mesh.mateGroup].filter(Boolean)) {
          const c = g.userData.headCap; if (c && shown(c)) { capFr[role]++; capFr.total++; caps[p.name] = (caps[p.name] || 0) + 1; }
        }
      }
      LP.clear();
    }
    const q = (a, x) => { if (!a.length) return null; const s = a.slice().sort((u, v) => u - v); return +(s[Math.min(s.length - 1, Math.floor(x * s.length))] * 100).toFixed(1); };
    const stat = a => ({ n: a.length, p50: q(a, 0.5), p90: q(a, 0.9), max: q(a, 1), over20: a.filter(v => v > 0.2).length });
    return JSON.stringify({ frames: fr, sim: +(simTime - t0).toFixed(1), view: VIEW.body, gait: typeof AP !== 'undefined' ? AP.animGait : '?', pelvisDropPctH: { offAtk: stat(C.offAtk), onBall: stat(C.onBall), def: stat(C.def) }, kneeFlexDeg100: Object.fromEntries(Object.entries(K).map(([k, a]) => [k, stat(a)])), capFrames: capFr, offAtkCrouchByPhase: PH, capsBy: caps, ex }, null, 1);
  }, [MODE, SECS]);
  console.log(out); console.log(errors.filter(e => !/Failed to load/.test(e)).slice(0, 3)); await b.close();
})();
