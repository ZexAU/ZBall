// node m157-bots.js GAMEDIR SEED SECONDS: a watched 2v2 bot game in the page, played with AP.shotBody 0 and then 1 from the same seed.
// Prints: is every step's ball and every body the same; and for each jump shot, by who took it, the drawn shooting elbow's angle at 0.25 to 0.4 s after the release,
// how far the shoulder is drawn from where the chest has it (cm), and the biggest change of a hand's speed in one picture (body heights a second).
const path = require('path'), [dir, seed, secs] = [process.argv[2], +process.argv[3], +process.argv[4]];
const { open, launch, ROOT } = require(path.resolve(dir, 'tools/page.js'));
const play = ({ on, seed, secs }) => {
  renderer.render = () => {}; AP.shotBody = on; let now = 1000; performance.now = () => now; last = now; acc = 0.5 / P.hz;
  let h = 7, n = 0; const F = new Float64Array(1), U = new Uint32Array(F.buffer), add = v => { F[0] = v; h = Math.imul(h ^ U[0], 16777619); h = Math.imul(h ^ U[1] ^ h >>> 13, 16777619); };
  const ws = world.step.bind(world); world.step = (...a) => { const r = ws(...a), b = ballBody.translation(); n++; add(b.x); add(b.y); add(b.z); for (const p of players) if (playerOn(p)) { const t = fivePos(p); add(t.x); add(t.z); } return r; };
  let rec = null; const orig = skelDraw; skelDraw = (rig, pose) => { if (rig === skel.you) rec = pose; return orig(rig, pose); };
  frame(now); gameMenu.stopBackdrop(); gameMenu.close();
  P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true); __reseed(); for (let i = 0; i < seed * 37; i++) Math.random();   // the page has one fixed seed: another game is made by drawing some numbers first
  const shots = []; let s = null, lr0 = null;
  while (n < secs * P.hz) { frame(now += 1000 / 60); const lr = ctl.lastRelease;
    if (lr && lr !== lr0) { lr0 = lr; if (lr.kind === 'shot' && !lr.finish && ANIM.player.jref) { s = { who: CTX.att.name, me: CTX.att, t: lr.t, ang: [], pull: 0, jump: 0, H: P.plHeight }; s.hist = {}; shots.push(s); } }
    if (s && rec && CTX.att === s.me && simTime - s.t < 1.2) { const J = rec.J, t = simTime - s.t, u = vnorm(vsub(J.shR, J.elbowR)), v = vnorm(vsub(J.wristR, J.elbowR)), a = Math.acos(Math.max(-1, Math.min(1, vdot(u, v)))) * 180 / Math.PI;
      if (t > 0.25 && t < 0.4) s.ang.push(a); if (t < 0.9) s.pull = Math.max(s.pull, Math.abs(vlen(vsub(J.shR, J.chest)) - rec.k.shHalf) * 100);
      for (const j of ['tipL', 'tipR', 'wristL', 'wristR']) { const p = vsub(J[j], J.pelvis), q = s.hist[j]; if (q && simTime > q.t) { const sp = vlen(vsub(p, q.p)) / (simTime - q.t) / s.H; if (q.sp != null && Math.abs(sp - q.sp) > s.jump) { s.jump = Math.abs(sp - q.sp); s.jumpAt = j + ' ' + t.toFixed(2); } s.hist[j] = { p, t: simTime, sp }; } else if (!q) s.hist[j] = { p, t: simTime }; } }
  }
  return { hash: (h >>> 0).toString(16), n, shots: shots.map(x => ({ who: x.who, t: x.t, H: x.H, k: x.ang.length, lo: Math.min(...x.ang), hi: Math.max(...x.ang), pull: x.pull, jump: x.jump, at: x.jumpAt })) };
};
(async () => { const b = await launch(), R = [];
  for (const on of [0, 1]) { const { page, errors } = await open(b, ROOT, { freeze: true }); await page.setViewportSize({ width: 320, height: 240 }); R.push(await page.evaluate(play, { on, seed, secs })); if (errors.length) console.log('page errors', errors.slice(0, 3)); await page.close(); }
  await b.close(); console.log('seed ' + seed + ': ' + R[0].n + ' steps, ball and bodies off ' + R[0].hash + ', on ' + R[1].hash + ': ' + (R[0].hash === R[1].hash ? 'the same' : 'DIFFER'));
  R[0].shots.forEach((x, i) => { const y = R[1].shots[i]; if (x.k && y) console.log(x.who.padEnd(8), x.H.toFixed(2), 'elbow off', x.lo.toFixed(0) + '-' + x.hi.toFixed(0), 'on', y.lo.toFixed(0) + '-' + y.hi.toFixed(0), '| shoulder off', x.pull.toFixed(1), 'on', y.pull.toFixed(1), 'cm | hand speed jump off', x.jump.toFixed(1), x.at, 'on', y.jump.toFixed(1), y.at); });
})();
