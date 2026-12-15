// dribble-scale-check.js (npm run check:dribblescale): the in-game dribble scales with the player. For each build height (and a
// long-armed and a short-armed one) a standing dribble is played in the real frame loop and measured on the drawn skeleton:
//   apex      the ball centre at the top of the dribble, as a share of height: waist to hip (DATA.apexH)
//   contact   the drawn palm is on the ball while the hand has it (palm to ball surface gap), at every height
//   hipRel    the ball centre at contact against the hip joint, in heights (the ball is at the hip, not at the knee or the chest)
//   elbow     the elbow's included angle over the whole dribble: never nearly straight (maxElbow), bent at the top (topElbow)
//   stance    the protect, guarded and sprint dribbles peak at the hip too, not at the knee (stanceH)
//   scale     the numbers above in heights do not depend on the build: the spread over builds stays small
// Sources: data/reference/dribble-control.json (catchHeight 0.8 to 1.0 m for a 1.88 m player = 0.43 to 0.53 H, COACH).
const { open, launch, ROOT } = require('./page.js');
const DATA = { apexH: [0.42, 0.56], hipRelH: [-0.06, 0.09], gap: 0.04, maxElbow: 150, topElbow: [60, 125], spreadH: 0.03, stanceH: [0.36, 0.66], palmSpeed: 14,
  builds: [[1.6, 1.65], [1.75, 1.8], [1.9, 1.95], [2.08, 2.2], [2.2, 2.2], [2.35, 2.4], [1.9, 1.85], [1.9, 2.1]] };
(async () => {
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true, noTitle: true });
  let res = await page.evaluate(async D => {
    renderer.render = () => {}; animViewOpen(); AV.speed = 1; AV.loop = false;
    const J = n => skel.you.joints[SKEL_JOINTS.indexOf(n)].position, d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    let T = performance.now(); const rows = [];
    for (const [h, w] of D.builds) {
      P.plHeight = h; P.plWingspan = w; applyPlayerSize();
      AV.idx = animViewItems().findIndex(i => i.id === 'walk'); window.__log.clear(); avBegin();
      const r = { h, w, apex: 0, gap: 0, hip: [], top: [], maxElbow: 0, n: 0 };
      for (let f = 0; f < 60 * 9; f++) {
        T += 1000 / 60; frame(T);
        if (f < 60 * 4 || ctl.state !== 'dribble' || Math.hypot(pl.vx, pl.vz) > 0.1) continue;
        const pp = playerBody.translation(), floor = pp.y - PLFEET, b = ballBody.translation(), s = stance.hand > 0 ? 'R' : 'L';
        const sh = J('sh' + s), el = J('elbow' + s), wr = J('wrist' + s);
        const ang = Math.acos(((sh.x - el.x) * (wr.x - el.x) + (sh.y - el.y) * (wr.y - el.y) + (sh.z - el.z) * (wr.z - el.z)) / (d3(sh, el) * d3(wr, el))) * 180 / Math.PI;
        r.n++; r.maxElbow = Math.max(r.maxElbow, ang); r.apex = Math.max(r.apex, (b.y - floor) / h);
        if (ctl.phase === 'hand') { r.gap = Math.max(r.gap, d3(handMesh.position, b) - P.ballRadius); r.hip.push((b.y - J('pelvis').y) / h); r.top.push(ang); }
      }
      r.hipMin = Math.min(...r.hip), r.hipMax = Math.max(...r.hip); r.topMax = Math.max(...r.top); r.topMin = Math.min(...r.top); r.hand = r.hip.length;
      delete r.hip; delete r.top; rows.push(r);
    }
    // the guarded and protect dribbles peak at the hip too (CJ, 14 Dec: normal height for every state): ball centre at the hand, per stance
    const st = [];
    const spd = [];
    for (const h of [1.75, 2.25]) for (const id of ['protect', 'guard', 'sprint', 'catch-run', 'cut']) {
      P.plHeight = h; P.plWingspan = h + 0.05; applyPlayerSize(); AV.idx = animViewItems().findIndex(i => i.id === id); window.__log.clear(); avBegin();
      const m = {}; let lastPa = null, lastP = null, lastHand = 0, top = 0, lastW = null, topW = 0;
      for (let f = 0; f < 60 * 25 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
        T += 1000 / 60; frame(T);
        { const hk = skelBuild(h, h + 0.05).hand * 0.5, pm = sd => { const w = J('wrist' + sd), e = J('elbow' + sd), l = d3(w, e) || 1; return { x: w.x + (w.x - e.x) * hk / l, y: w.y + (w.y - e.y) * hk / l, z: w.z + (w.z - e.z) * hk / l }; };   // each arm's palm, not the one marker: on a hand change the marker moves to the other (already waiting) arm
          const pa = { L: pm('L'), R: pm('R') }; if (lastPa && ctl.state === 'dribble') for (const q of ['L', 'R']) top = Math.max(top, d3(pa[q], lastPa[q]) * 60); lastPa = ctl.state === 'dribble' ? pa : null; }
        { const w = { L: { ...J('wristL') }, R: { ...J('wristR') } }; if (lastW && ctl.state === 'dribble') for (const q of ['L', 'R']) topW = Math.max(topW, d3(w[q], lastW[q]) * 60); lastW = ctl.state === 'dribble' ? w : null; }
        lastP = ctl.state === 'dribble' ? { x: handMesh.position.x, y: handMesh.position.y, z: handMesh.position.z } : null; lastHand = stance.hand;
        if (ctl.state !== 'dribble' || ctl.phase !== 'hand' || ctl.move) continue;
        const k = stance.mode, b = (ballBody.translation().y - (playerBody.translation().y - PLFEET)) / h;
        const o = m[k] = m[k] || { n: 0, lo: 9, hi: 0 }; o.n++; o.lo = Math.min(o.lo, b); o.hi = Math.max(o.hi, b);
      }
      spd.push({ h, id, top: Math.max(top, topW), wrist: topW > top });   // guard and cut change hands (crossovers): the hand sweeps across, it does not jump
      for (const k in m) if (m[k].n >= 5) st.push({ h, id, mode: k, n: m[k].n, lo: m[k].lo, hi: m[k].hi });
    }
    return { rows, st, spd };
  }, DATA);
  await browser.close();
  const fails = [], stRows = res.st, spdRows = res.spd; res = res.rows;
  for (const r of spdRows) if (r.top > DATA.palmSpeed * r.h / 1.9) fails.push(r.h.toFixed(2) + ' m ' + r.id + ': the drawn ' + (r.wrist ? 'wrist' : 'palm') + ' moves ' + r.top.toFixed(1) + ' m/s in a frame (max ' + (DATA.palmSpeed * r.h / 1.9).toFixed(1) + ' at this height): a pop');
  for (const r of stRows) if (r.lo < DATA.stanceH[0] || r.hi > DATA.stanceH[1]) fails.push(r.h.toFixed(2) + ' m ' + r.id + ' (' + r.mode + ' stance): ball at the hand ' + r.lo.toFixed(2) + '..' + r.hi.toFixed(2) + ' H outside ' + DATA.stanceH + ': the dribble sits too low or high for the body');
  for (const r of res) {
    const t = r.h.toFixed(2) + ' m / ' + r.w.toFixed(2) + ' m span';
    if (r.n < 60 || r.hand < 5) fails.push(t + ': the dribble did not run (' + r.n + ' frames, ' + r.hand + ' in hand)');
    if (r.apex < DATA.apexH[0] || r.apex > DATA.apexH[1]) fails.push(t + ': ball apex ' + r.apex.toFixed(2) + ' H outside ' + DATA.apexH);
    if (r.hipMin < DATA.hipRelH[0] || r.hipMax > DATA.hipRelH[1]) fails.push(t + ': ball at contact ' + r.hipMin.toFixed(2) + '..' + r.hipMax.toFixed(2) + ' H from the hip, outside ' + DATA.hipRelH);
    if (r.gap > DATA.gap) fails.push(t + ': the palm is ' + r.gap.toFixed(3) + ' m off the ball while the hand has it (max ' + DATA.gap + ')');
    if (r.maxElbow > DATA.maxElbow) fails.push(t + ': elbow reaches ' + r.maxElbow.toFixed(0) + ' deg: the arm is nearly straight (max ' + DATA.maxElbow + ')');
    if (r.topMin < DATA.topElbow[0] || r.topMax > DATA.topElbow[1]) fails.push(t + ': elbow at contact ' + r.topMin.toFixed(0) + '..' + r.topMax.toFixed(0) + ' deg outside ' + DATA.topElbow);
    if (process.env.V) console.log(t, JSON.stringify(r));
  }
  const ap = res.map(r => r.apex), sp = Math.max(...ap) - Math.min(...ap);
  if (sp > DATA.spreadH) fails.push('apex share of height varies ' + sp.toFixed(3) + ' H across builds (max ' + DATA.spreadH + '): the dribble does not scale');
  const real = errors.filter(e => !/ERR_FAILED/.test(e));
  for (const f of fails) console.log('FAIL ' + f);
  if (real.length) console.log('page errors:', real.slice(0, 5));
  console.log(fails.length || real.length ? 'dribble scale check FAILED' : 'dribble scale check passed (' + res.length + ' builds)');
  process.exit(fails.length || real.length ? 1 : 0);
})();
