// crossover-hand-check.js (npm run check:crossover): the hand that takes the ball on a hand change meets the ball (docs/crossover-hand.md).
// Live game frame loop (the real handling, skeleton and ball), drawn palm against the ball, every crossover of a sweep: build heights, both ball
// hands, standing and on the move, several phases of the dribble when the move is called. Per move it reads, in metres on the horizontal floor plane:
//   push      the ball leaves the releasing hand: receiving palm to its catch point (the ball's landing point)
//   bounce    the ball at the floor: receiving palm to the ball
//   mid       half way up the rise: receiving palm to the ball
//   pre       the last frame before the hand has the ball again: receiving palm to the ball
//   contact   the first frame the hand has it (palm to ball, 3D surface gap)
//   step      the most the drawn palm moves in one frame (the pose never snaps)
// Reference: data/reference/dribble-crossover-hand.json (CMU Mocap subject 06 trials 12 and 14, tools/mocap/crossover-ref.js), scaled by build height.
// Usage: node tools/crossover-hand-check.js [--move cross] [--reps 4] [--json out.json] [--heights 1.75,1.95,2.15] [--no-fail]
const fs = require('fs');
const { open, launch, ROOT } = require('./page.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const MOVE = arg('--move', 'cross'), REPS = +arg('--reps', 5), HEIGHTS = arg('--heights', '1.75,1.95,2.15').split(',').map(Number);
const REF = JSON.parse(fs.readFileSync(ROOT + '/data/reference/dribble-crossover-hand.json', 'utf8'));
(async () => {
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const res = await page.evaluate(async D => {
    renderer.render = () => {}; animViewOpen(); AV.speed = 1; AV.loop = false;
    const out = []; let T = performance.now();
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
      const rec = { h, mode, hand, rep, move: D.move, fr: [] }; let on = false, prevPalm = null, prevRel = null, catchPt = null, recvSide = null; rec.allSteps = [];
      for (let f = 0; f < 60 * 6 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
        T += 1000 / 60; frame(T);
        const m = ctl.move, b = ballBody.translation();
        if (m && !recvSide) recvSide = m.from > 0 ? 'L' : 'R';          // the arm that takes the ball: the one opposite the ball hand when the move is called
        const J = n => skel.you.joints[SKEL_JOINTS.indexOf(n)].position, palmOf = sd => { const w = J('wrist' + sd), e = J('elbow' + sd), l = d3(w, e) || 1, k = skelBuild(P.plHeight, P.plWingspan).hand * 0.5 / l; return { x: w.x + (w.x - e.x) * k, y: w.y + (w.y - e.y) * k, z: w.z + (w.z - e.z) * k }; };   // the palm: half a hand beyond the wrist, along the forearm
        const palm = recvSide ? palmOf(recvSide) : { x: handMesh.position.x, y: handMesh.position.y, z: handMesh.position.z };
        const bodyP = playerBody.translation(), relPalm = { x: palm.x - bodyP.x, y: palm.y - bodyP.y, z: palm.z - bodyP.z };   // the palm in the body's frame: walking is not the hand moving
        if (m && !rec.calledIn) rec.calledIn = m.phase;
        if (m || on) { const st = prevRel ? d3(relPalm, prevRel) : 0; rec.allSteps.push(st); if (st > (rec.stepMax || 0)) { rec.stepMax = st; rec.stepAt = (m ? m.phase : 'after') + ' ' + (simTime - (rec.call || simTime)).toFixed(2); } }
        prevRel = relPalm;
        if (m && m.phase === 'cross') {
          const pp = playerBody.translation();
          if (!on) { on = true; rec.call = m.at; rec.pushAt = simTime; const a = plAnchor(playerDribbleAnchor(), pp, pl.yaw); catchPt = a; rec.push = hd(palm, a); rec.pushY = palm.y - a.y; rec.lead = simTime - m.at; rec.fr = []; }
          rec.fr.push({ t: simTime - rec.pushAt, hd: hd(palm, b), g: d3(palm, b) - P.ballRadius, by: b.y - (pp.y - PLFEET), step: prevPalm ? d3(palm, prevPalm) : 0 });
        } else if (on) {                                                // the first frame after the catch
          rec.contactHd = hd(palm, b); rec.contactGap = d3(palm, b) - P.ballRadius; rec.contactStep = 0; rec.dur = simTime - rec.pushAt; on = false; rec.done = true; break;
        }
        prevPalm = palm;
      }
      if (rec.done) {
        const fr = rec.fr, bi = fr.reduce((a, q, i) => q.by < fr[a].by ? i : a, 0), mi = Math.floor((bi + fr.length - 1) / 2);
        rec.bounce = fr[bi].hd; rec.mid = fr[mi].hd; rec.pre = fr[fr.length - 1].hd; rec.preGap = fr[fr.length - 1].g; rec.maxStep = Math.max(...rec.allSteps.slice(1)); rec.nf = fr.length;
      } else rec.failed = true;
      delete rec.fr; delete rec.allSteps; out.push(rec);
    }
    return out;
  }, { heights: HEIGHTS, reps: REPS, move: MOVE });
  await browser.close();
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(res, null, 1));
  const ok = res.filter(r => !r.failed), f = x => (x * 100).toFixed(0), rng = (s, k) => f(Math.min(...s.map(r => r[k]))) + '..' + f(Math.max(...s.map(r => r[k])));
  console.log(MOVE + ': ' + ok.length + ' of ' + res.length + ' moves measured; horizontal palm-to-ball (cm), reference range in [brackets] scaled to each height');
  const fails = [];
  for (const h of HEIGHTS) for (const mode of ['stand', 'move']) {
    const s = ok.filter(r => r.h === h && r.mode === mode); if (!s.length) continue;
    const sc = h / REF.subjectHeight, R = k => '[' + f(REF[k][0] * sc) + '..' + f(REF[k][1] * sc) + ']';
    console.log(h.toFixed(2) + ' m ' + mode.padEnd(5) + ' n=' + String(s.length).padStart(2) + '  push->catch pt ' + rng(s, 'push') + ' ' + R('push') + '  bounce ' + rng(s, 'bounce') + ' ' + R('bounce') + '  mid ' + rng(s, 'mid') + ' ' + R('mid') + '  pre ' + rng(s, 'pre') + '  contact ' + rng(s, 'contactHd') + ' gap ' + rng(s, 'contactGap') + '  max step/frame ' + rng(s, 'maxStep'));
    for (const r of s) for (const [k, ref] of [['push', 'push'], ['bounce', 'bounce'], ['mid', 'mid']]) if (r[k] > REF[ref][1] * sc * REF.slack) fails.push(h + ' m ' + mode + ' ' + k + ' ' + f(r[k]) + ' cm over ' + f(REF[ref][1] * sc * REF.slack) + ' cm');
    for (const r of s) if (r.contactHd > REF.contactMax * sc) fails.push(h + ' m ' + mode + ' contact ' + f(r.contactHd) + ' cm over ' + f(REF.contactMax * sc));
    for (const r of s) if (r.maxStep > REF.stepMax * h / REF.subjectHeight) fails.push(h + ' m ' + mode + ' palm moved ' + f(r.maxStep) + ' cm in one frame (max ' + f(REF.stepMax * h / REF.subjectHeight) + ')');
  }
  if (errors.length) console.log('page errors:', errors.slice(0, 3));
  if (MOVE !== 'cross' && fails.length) { console.log('(information only: the reference is the front crossover; ' + fails.length + ' values outside it for ' + MOVE + ')'); fails.length = 0; }
  if (fails.length) { console.log('FAIL (' + fails.length + '):'); [...new Set(fails)].slice(0, 12).forEach(x => console.log('  ' + x)); if (!process.argv.includes('--no-fail')) process.exit(1); } else console.log('crossover hand: PASS');
})();
