// crossover-hand-check.js (npm run check:crossover): the hand that takes the ball on a hand change meets the ball (docs/crossover-hand.md).
// Live game frame loop (the real handling, skeleton and ball), drawn palm against the ball, every crossover of a sweep: build heights, both ball
// hands, standing and on the move, several phases of the dribble when the move is called. Per move it reads, in metres on the horizontal floor plane:
//   hang      the receiving palm below its own shoulder at the push and at the bounce (reference: the arm hangs straight down, -0.51 to -0.54 m on a 1.77 m skeleton)
//   lead      how long before contact the palm is, and stays, within 10 cm of where it is at contact (reference 50 to 83 ms; fails if earlier than 150 ms)
//   contact   the first frame the hand has it: palm centre to ball centre (reference 0.15 to 0.18 m) and the palm angle (-90 = on top; reference -58 to -16)
//   reach     every frame of the run, both arms: the drawn palm and the point the hand is sent to stay within the arm's length (upper + fore + half a hand) of the shoulder
//   step      the most either drawn palm moves in one frame, from 12 frames before the call to the first frame after the catch (the pose never snaps)
//   hit       every frame from 12 before the call to the catch: no forearm or hand segment of either arm goes into the ball (more than 3 cm) or the torso capsule
//             (radius 0.17 m at 1.9 m, data/reference/dribble-control.json minClearance note, less 2 cm), the call frame included
// Reference: BallPlay-M (ball and hands tracked together, 12 hand switches, one performer) as measured in docs/crossover-hand.md; the step limit is the largest receiving-palm step in the 12 BallPlay-M hand switches (tools/mocap/ballplay-palm-speed.py)
// (data/reference/dribble-crossover-hand.json). Single-subject in both cases.
// Usage: node tools/crossover-hand-check.js [--move cross] [--reps 4] [--json out.json] [--heights 1.75,1.95,2.15] [--no-fail]
const fs = require('fs');
const { open, launch, ROOT } = require('./page.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const MOVE = arg('--move', 'cross'), REPS = +arg('--reps', 5), HEIGHTS = arg('--heights', '1.75,1.95,2.15').split(',').map(Number);
const REF = JSON.parse(fs.readFileSync(ROOT + '/data/reference/dribble-crossover-hand.json', 'utf8'));
(async () => {
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const raw = await page.evaluate(async D => {
    renderer.render = () => {}; animViewOpen(); AV.speed = 1; AV.loop = false;
    const out = []; let T = performance.now();
    const sl = []; for (const ds of [0.42, 0.30]) for (const hh of [1.9, 2.15]) { P.dribbleSide = ds; P.plHeight = hh; P.plWingspan = hh + 0.03; applyPlayerSize(); sl.push({ ds, h: hh, side: Math.abs(ANCHORS.dribbleMove ? (() => { const m0 = ctl.move; ctl.move = { type: D.move, from: 1, phase: 'cross' }; const a = plAnchor('dribbleMove', { x: 0, y: PLFEET, z: 0 }, 0); ctl.move = m0; return a.x; })() : 0) }); }
    P.dribbleSide = 0.42;
    const hd = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    for (const h of D.heights) for (const mode of ['stand', 'move']) for (const hand of [1, -1]) for (let rep = 0; rep < D.reps; rep++) {
      P.plHeight = h; P.plWingspan = h + 0.03; applyPlayerSize();
      animViewRegister({ id: 'xh', group: 'test', label: 'xh', note: '', run: function* () {
        yield* avStart(avSpot(mode === 'move' ? 11 : 7, 20), {});
        const to = avSpot(3, 0), go = k => { const p = playerBody.translation(); return avPad(botStick(to.x - p.x, to.z - p.z, k)); };
        if (mode === 'stand') { const t0 = simTime + 0.7; while (simTime < t0) yield go(0.3); yield* avWait(0.8); }
        stance.hand = hand;
        const t1 = simTime + 1.0 + rep * 0.06;                      // a different phase of the dribble each repetition: the move is called with the ball in the hand or in the air
        while (simTime < t1) yield mode === 'move' ? go(0.6) : AV_NEUTRAL;
        requestMove(D.move, 'viewer');
        const t2 = simTime + 1.4;
        while (simTime < t2) yield mode === 'move' ? go(0.6) : AV_NEUTRAL;
      } });
      AV.idx = animViewItems().findIndex(i => i.id === 'xh'); window.__log.clear(); avBegin();
      const rec = { h, mode, hand, rep, move: D.move, fr: [] }; let on = false, prevPalm = null, prevRel = null, catchPt = null, recvSide = null, offSide = null; rec.fr0 = [];
      for (let f = 0; f < 60 * 6 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
        T += 1000 / 60; frame(T);
        const m = ctl.move, b = ballBody.translation();
        if (!recvSide) offSide = stance.hand > 0 ? 'L' : 'R';              // before the call the arm that will take the ball is the one without it
        if (m && !recvSide) recvSide = m.from > 0 ? 'L' : 'R';
        const J = n => skel.you.joints[SKEL_JOINTS.indexOf(n)].position, hk = skelBuild(P.plHeight, P.plWingspan).hand * 0.5;
        const palmOf = sd => { const w = J('wrist' + sd), e = J('elbow' + sd), l = d3(w, e) || 1; return { x: w.x + (w.x - e.x) * hk / l, y: w.y + (w.y - e.y) * hk / l, z: w.z + (w.z - e.z) * hk / l }; };   // the palm: half a hand beyond the wrist, along the forearm
        const palm = palmOf(recvSide || offSide), bodyP = playerBody.translation(), relPalm = { x: palm.x - bodyP.x, y: palm.y - bodyP.y, z: palm.z - bodyP.z };   // in the body's frame: walking is not the hand moving
        const segD = (p, q, c) => { const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, t = Math.max(0, Math.min(1, ((c.x - p.x) * dx + (c.y - p.y) * dy + (c.z - p.z) * dz) / (dx * dx + dy * dy + dz * dz || 1))); return d3({ x: p.x + dx * t, y: p.y + dy * t, z: p.z + dz * t }, c); };
        const segSeg = (p1, q1, p2, q2) => { let best = 1e9; for (let i = 0; i <= 10; i++) { const t = i / 10, c = { x: p1.x + (q1.x - p1.x) * t, y: p1.y + (q1.y - p1.y) * t, z: p1.z + (q1.z - p1.z) * t }; best = Math.min(best, segD(p2, q2, c)); } return best; };   // sampled along the first segment: enough for centimetres
        const bc = { x: b.x, y: b.y, z: b.z }, torR = 0.17 * P.plHeight / 1.9 - 0.02; let hit = 0;
        for (const sd of ['L', 'R']) for (const [p, q] of [[J('elbow' + sd), J('wrist' + sd)], [J('wrist' + sd), palmOf(sd)]]) {
          hit = Math.max(hit, P.ballRadius - 0.03 - segD(p, q, bc), torR - segSeg(p, q, J('pelvis'), J('chest')));
        }
        { const kb = skelBuild(P.plHeight, P.plWingspan), armLen = kb.upper + kb.fore + kb.hand * 0.5, sh = sd => J('sh' + sd);   // every frame of the run, both arms: the drawn palm and the point the hand is sent to stay within the arm's length of its own shoulder
          for (const sd of ['L', 'R']) rec.reachDrawn = Math.max(rec.reachDrawn || -9, d3(sh(sd), palmOf(sd)) - armLen);
          const tg = []; if (ctl.state === 'dribble') { if (ctl.recv) tg.push([ctl.recv.hand > 0 ? 'R' : 'L', ctl.recv.p]); tg.push([skelMarkerSide(playerBody.translation().x, playerBody.translation().z, pl.yaw, handMesh.position, stance.hand), handMesh.position]); }
          for (const [sd, q] of tg) rec.reachTarget = Math.max(rec.reachTarget || -9, d3(sh(sd), q) - armLen); }
        rec.fr0 = rec.fr0 || []; rec.fr0.push({ st: prevRel ? d3(relPalm, prevRel) : 0, hit, m: !!m, ph: m ? m.phase : null }); prevRel = relPalm; rec.nTotal = (rec.nTotal || 0) + 1;
        if (m && m.phase === 'cross') {
          const pp = playerBody.translation();
          if (!on) { on = true; rec.call = m.at; rec.pushAt = simTime; const a = plAnchor(playerDribbleAnchor(), pp, pl.yaw); catchPt = a; rec.push = hd(palm, a); rec.pushY = palm.y - a.y; rec.lead = simTime - m.at; rec.fr = []; }
          rec.fr.push({ t: simTime, palm: relPalm, by: b.y - (pp.y - PLFEET), up: palm.y - J('sh' + recvSide).y });
        } else if (on) {                                                // the first frame after the catch
          rec.contactHd = hd(palm, b); rec.contactGap = d3(palm, b) - P.ballRadius; { const v = ballBody.linvel(), pv = playerBody.linvel(); rec.contactV = Math.hypot(v.x - pv.x, v.y - pv.y, v.z - pv.z) / 60; }
          rec.cpalm = relPalm; rec.contactD = d3(palm, b); { const sh = J('sh' + recvSide), dx = palm.x - sh.x, dz = palm.z - sh.z, hs = recvSide === 'R' ? 1 : -1; rec.cOut = (-Math.cos(pl.yaw) * dx + Math.sin(pl.yaw) * dz) * hs; rec.cFwd = Math.sin(pl.yaw) * dx + Math.cos(pl.yaw) * dz; rec.cUp = palm.y - sh.y; } rec.contactAng = Math.atan2(b.y - palm.y, hd(palm, b)) * 180 / Math.PI;
          { const fr = rec.fr; let i = fr.length; while (i > 0 && d3(fr[i - 1].palm, relPalm) <= 0.10) i--; rec.leadMs = (simTime - fr[i].t) * 1000; rec.near = i; }   // the palm is within 10 cm of where it is at contact from here on
          rec.dur = simTime - rec.pushAt; on = false; rec.done = true; break;
        }
        prevPalm = palm;
      }
      if (rec.done) { const k0 = rec.fr0.findIndex(q => q.m), win = rec.fr0.slice(Math.max(1, k0 - 12), rec.fr0.findIndex((q, i) => i > k0 && !q.m) + 1); rec.maxStep = Math.max(...win.map(q => q.st)); rec.maxHit = Math.max(...win.map(q => q.hit)); rec.callStep = rec.fr0[k0].st; { const mi = win.findIndex(q => q.st === rec.maxStep); rec.stepAt = mi - (k0 - Math.max(1, k0 - 12)); rec.stepPh = win[mi].ph; } rec.winLen = win.length; }
      if (rec.done) {
        const fr = rec.fr, bi = fr.reduce((a, q, i) => q.by < fr[a].by ? i : a, 0);
        rec.hangPush = fr[0].up; rec.dPush = d3(fr[0].palm, rec.cpalm); rec.dBounce = d3(fr[bi].palm, rec.cpalm); rec.hangBounce = fr[bi].up; rec.nf = fr.length;
      } else rec.failed = true;
      delete rec.fr; delete rec.fr0; out.push(rec);
    }
    return { rows: out, slider: sl };
  }, { heights: HEIGHTS, reps: REPS, move: MOVE });
  await browser.close();
  const res = raw.rows; res.slider = raw.slider;
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(res, null, 1));
  const slider = res.slider || []; console.log('catch point sideways (m) at dribbleSide / height: ' + slider.map(q => q.ds + ' / ' + q.h + ' m: ' + q.side.toFixed(3)).join(';  ')); const sliderBad = slider.some(q => Math.abs(q.side - (0.27/0.42) * q.ds * q.h / 1.9) > 0.01);
  const ok = res.filter(r => !r.failed), f = x => (x * 100).toFixed(0), rng = (s, k) => f(Math.min(...s.map(r => r[k]))) + '..' + f(Math.max(...s.map(r => r[k])));
  console.log(MOVE + ': ' + ok.length + ' of ' + res.length + ' moves measured');
  const fails = []; if (sliderBad) fails.push('the catch point does not follow dribbleSide and the body scale');
  const mm = (s, k, sc = 100, d = 0) => (Math.min(...s.map(r => r[k])) * sc).toFixed(d) + '..' + (Math.max(...s.map(r => r[k])) * sc).toFixed(d);
  for (const h of HEIGHTS) for (const mode of ['stand', 'move']) {
    const s = ok.filter(r => r.h === h && r.mode === mode); if (!s.length) continue;
    console.log(h.toFixed(2) + ' m ' + mode.padEnd(5) + ' n=' + String(s.length).padStart(2) + '  hang push/bounce ' + mm(s, 'hangPush') + '/' + mm(s, 'hangBounce') + ' cm below shoulder, ' + mm(s, 'dPush') + '/' + mm(s, 'dBounce') + ' cm from the contact palm  lead ' + mm(s, 'leadMs', 1) + ' ms  contact palm-ball ' + mm(s, 'contactD') + ' cm, angle ' + mm(s, 'contactAng', 1) + ' deg (palm from shoulder fwd/out/up ' + mm(s, 'cFwd') + '/' + mm(s, 'cOut') + '/' + mm(s, 'cUp') + ' cm), surface gap ' + mm(s, 'contactGap') + ' cm  arm reach (excess over arm length, drawn palm/target) ' + mm(s, 'reachDrawn', 100, 1) + '/' + mm(s, 'reachTarget', 100, 1) + ' cm  max step/frame ' + mm(s, 'maxStep') + ' (call frame ' + mm(s, 'callStep') + ')  deepest hit ' + f(Math.max(...s.map(r => r.maxHit))) + ' cm');
    for (const r of s) {
      if (r.maxHit > 0) fails.push(h + ' m ' + mode + ' a forearm or hand goes ' + f(r.maxHit) + ' cm into the ball or torso');
      if (r.contactD < 0.15 || r.contactD > 0.18) fails.push(h + ' m ' + mode + ' palm to ball centre ' + f(r.contactD) + ' cm at contact (reference 15 to 18)');
      if (r.contactAng < -58 || r.contactAng > -16) fails.push(h + ' m ' + mode + ' palm angle ' + r.contactAng.toFixed(0) + ' deg at contact (reference -58 to -16)');
      if (r.leadMs > 150) fails.push(h + ' m ' + mode + ' palm within 10 cm of its catch point ' + r.leadMs.toFixed(0) + ' ms before contact (reference 50 to 83, limit 150)');
      if (r.hangPush > -0.40 * h / 1.77 || r.hangBounce > -0.40 * h / 1.77) fails.push(h + ' m ' + mode + ' the receiving palm is only ' + f(-Math.max(r.hangPush, r.hangBounce)) + ' cm below its shoulder at the push or bounce (reference 51 to 54 on 1.77 m)');
      if (r.reachDrawn > 0.001 || r.reachTarget > 0.001) fails.push(h + ' m ' + mode + ' the hand reaches ' + f(Math.max(r.reachDrawn, r.reachTarget)) + ' cm past the length of its arm (drawn palm ' + f(r.reachDrawn) + ', target ' + f(r.reachTarget) + ')');
      if (r.maxStep > REF.stepMax * h / REF.subjectHeight) fails.push(h + ' m ' + mode + ' palm moved ' + f(r.maxStep) + ' cm in one frame (max ' + f(REF.stepMax * h / REF.subjectHeight) + ')');
    }
  }
  if (errors.length) console.log('page errors:', errors.slice(0, 3));
  if (MOVE !== 'cross' && fails.length) { console.log('(information only: the reference is the front crossover; ' + fails.length + ' values outside it for ' + MOVE + ')'); fails.length = 0; }
  if (fails.length) { console.log('FAIL (' + fails.length + '):'); [...new Set(fails)].slice(0, 12).forEach(x => console.log('  ' + x)); if (!process.argv.includes('--no-fail')) process.exit(1); } else console.log('crossover hand: PASS');
})();
