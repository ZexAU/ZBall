// gather-steps.js (M68): the drawn feet through a layup's or dunk's gather, in numbers. Planted gait, the real page, 60 drawn frames a second.
// Scripted drives from many starting spots (so the gather starts at every point of the stride), CJ's case first (M65: 1.93 m, layup, 4.3 m/s, 3.35 m out),
// then watched bot games. Per gather, from its start (the run-in included) to the last frame on the floor:
//   slide   cm a frame, the most a foot that is on the floor on two frames in a row moved: the drawn ankle below 2 cm (M65's measure), or the drawn toe within
//           1 cm of the floor (so a foot rolled onto its ball counts too); the lesser of what its ankle and its toe moved, so a foot turning on its ball or rolling up is no slide. Whatever the gait calls the foot: a dragged swinging foot counts.
//   coming down   frames in which a foot over its spot, on its last way straight down (F.down, M125), moved over 2 cm along the floor with its ankle in the last 5 cm above it; and the most it moved. again: gathers with the extra quick step (the same foot down twice in a row)
//   kick    cm, the highest drawn ankle of a foot behind the hips. all: from the gather's first frame (the running stride's own heel may still be up); last half: from halfway on.
//   plant   is a foot that the gait calls planted drawn on the floor (heel, by the ankle below 2 cm, or toe) on the last frame before the take-off? downs: feet that came down during the gather
// node tools/gather-steps.js [--off] [--quick] [--no-watch | --watch-only] [--seed N] [--json FILE] [--check]   --off: AP.gatherSteps = 0; --check: exit 1 when the M68 limits are broken
'use strict';
const fs = require('fs');
const { open, launch, ROOT } = require('./page.js');
const has = a => process.argv.includes(a), off = has('--off'), quick = has('--quick'), seed = +(process.argv[process.argv.indexOf('--seed') + 1 || 1e9] || 7);
const CASES = [
  { n: "CJ's case: layup 4.3 m/s", h: 1.93, jog: 4.9, dunk: false, at: 3.4 }, { n: 'layup 3.0 m/s', h: 1.9, jog: 3.0, dunk: false, at: 2.6 },
  { n: 'layup 5.2 m/s, short man', h: 1.75, jog: 5.2, dunk: false, at: 3.6 }, { n: 'layup close in 4.3 m/s', h: 1.93, jog: 4.3, dunk: false, at: 1.9 },
  { n: 'dunk flat out 9 m/s', h: 1.9, jog: 4.5, sprint: 10.2, dunk: true, at: 5.2 },
  { n: 'dunk sprint 6.0 m/s', h: 2.0, jog: 4.5, sprint: 6.0, dunk: true, at: 4.2 }, { n: 'dunk sprint 7.9 m/s', h: 1.98, jog: 4.5, sprint: 7.9, dunk: true, at: 4.8 }, { n: 'dunk, tall man 6.5 m/s', h: 2.2, jog: 4.5, sprint: 6.5, dunk: true, at: 4.5 },
];
(async () => {
  const browser = await launch(), { page, errors } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const install = off => {
    if (AP.animGait !== 'planted') throw new Error('planted gait only'); if (off) AP.gatherSteps = 0;
    renderer.render = () => {}; const poses = {}, draw0 = skelDraw; skelDraw = (rig, pose) => { const p = players.find(q => q.skel === rig); if (p) poses[p.id] = pose; return draw0(rig, pose); };
    window.GS = { out: [], cur: null, frame(tag) {
      const p = CTX.att, S = p && p.anim, po = p && poses[p.id], g = pl.finGather; if (!S || !po || !S.feetW) return;
      // the last foot that came down, before a gather too: step lengths are measured from it (--strides)
      S.feetW.forEach((w, i) => { const st = S.pf && S.pf[i].st; if (st === 'plant' && this.was && this.was[i] !== 'plant' && !(g && g.t >= 0)) this.lastDown = { x: w.x, z: w.z, t: simTime }; }); this.was = S.pf ? S.pf.map(F => F.st) : null;
      const fin = () => { const c = this.cur; this.cur = null; if (!c) return; c.took = !pl.grounded; c.off = ctl.pending && ctl.pending.plan ? { d: ctl.pending.plan.d, kind: ctl.pending.finish, edge: ctl.pending.plan.edge } : null; c.t1 = simTime; delete c.prev; this.out.push(c); };
      if (this.cur && (!g || this.cur.id !== p.id)) fin(); if (!g) return;
      if (this.cur && g.t < 0) this.cur.foot0 = this.lastDown; if (this.cur && g.t >= 0 && !this.cur.pick) { const q = playerBody.translation(); this.cur.pick = { d: approach().rimDist, x: q.x, z: q.z }; }
      const c = this.cur || (this.cur = { tag, id: p.id, kind: g.kind, v: Math.hypot(g.vx0, g.vz0), dur: g.dur, pre: g.pre, t0: simTime, d0: approach().rimDist, slide: 0, over: 0, drop: 0, dropMax: 0, kick: 0, kickLate: 0, downs: 0, n: 0, prev: null, steps: [], rows: [], ox: playerBody.translation().x, oz: playerBody.translation().z, foot0: this.lastDown });
      const fy = player.position.y - PLFEET, J = po.J, hp = J.pelvis, ux = g.vx0 / (c.v || 1), uz = g.vz0 / (c.v || 1), now = ['L', 'R'].map((s, i) => { const w = S.feetW[i], t = J['toe' + s]; return { x: w.x, y: w.y, z: w.z, tx: t.x, ty: t.y - fy, tz: t.z, st: S.pf ? S.pf[i].st : '?', dn: !!(S.pf && S.pf[i].st === 'swing' && S.pf[i].down), back: -((w.x - hp.x) * ux + (w.z - hp.z) * uz) }; });
      const tf = 0.0296 * P.plHeight / 1.9 + 0.01; c.n++; c.last = now.some(f => f.st === 'plant' && (f.y < 0.02 || f.ty < tf)); const row = [+(g.t / g.dur).toFixed(2), +(hp.y - fy).toFixed(3)], bp = playerBody.translation(), bo = c.bo; c.bo = { x: bp.x, z: bp.z }; row.push('body' + (bo ? (100 * Math.hypot(bp.x - bo.x, bp.z - bo.z)).toFixed(0) : '-') + ' want' + (100 * Math.hypot(pl.vx, pl.vz) / 60).toFixed(0));   // cm the body moved this frame, and what its speed says it should have
      now.forEach((f, i) => { const q = c.prev && c.prev[i]; let m = 0;
        if (q) { if ((f.y < 0.02 && q.y < 0.02) || (f.ty < tf && q.ty < tf)) m = Math.min(Math.hypot(f.x - q.x, f.z - q.z), Math.hypot(f.tx - q.tx, f.tz - q.tz)); c.slide = Math.max(c.slide, m); if (m > 0.02) c.over++; const mw = Math.min(Math.hypot(f.x - q.x, f.z - q.z), Math.hypot(f.tx - q.tx, f.tz - q.tz)); if (q.dn && (f.dn || f.st === 'plant') && f.y < 0.05 && q.y < 0.05 && mw > 0.02) { c.drop++; c.dropMax = Math.max(c.dropMax, mw); f.mw = mw; } if (f.st === 'plant' && q.st !== 'plant') { c.downs++; c.steps.push([i ? 'R' : 'L', +(g.dur - g.t).toFixed(3), +(-f.back).toFixed(2), +((f.x - c.ox) * ux + (f.z - c.oz) * uz).toFixed(3)]); } }
        if (f.back > 0) { c.kick = Math.max(c.kick, f.y); if (g.t > 0.5 * g.dur) c.kickLate = Math.max(c.kickLate, f.y); } const F = S.pf && S.pf[i]; row.push((i ? 'R ' : 'L ') + f.st[0] + (F && F.st === 'swing' ? Math.min(1, F.t).toFixed(2) + (F.down ? 'd' : '') + ' ' + F.why : '') + ' toe' + ((f.ty - tf + 0.01) * 100).toFixed(1) + ' y' + (f.y * 100).toFixed(0) + ' b' + (f.back * 100).toFixed(0) + (m > 0.02 ? ' SLIDE' + (m * 100).toFixed(1) : '') + (f.mw ? ' DROP' + (f.mw * 100).toFixed(1) : '')); });
      c.rows.push(row); c.prev = now; } };
  };
  await page.evaluate(install, off);
  const tags = has('--watch-only') ? [] : quick ? CASES.slice(0, 1) : CASES;
  for (const c of tags) await page.evaluate(({ c, N }) => {
    let T = window.__gsT || performance.now(); animViewOpen(); P.plHeight = c.h; P.plWingspan = c.h * 1.042; applyPlayerSize(); P.jogSpeed = c.jog; P.sprintSpeed = c.sprint || 7;
    for (let k = 0; k < N; k++) {
      animViewOpen(); AV.loop = false; AV.speed = 1; AV.cp = null; AV.idx = animViewItems().findIndex(i => i.id === 'idle'); AV.endAt = 0;
      AV.gen = (function* () { const a = c.angle || 30; yield* avStart(avSpot(8 + k * 0.17, a), {}); yield* avWait(0.3); const H = HOOPS[0];
        for (;;) { const p = playerBody.translation(), dx = H.x - p.x, dz = H.z - p.z, v = Math.hypot(pl.vx, pl.vz); if (Math.hypot(dx, dz) - v * (P.flickWindow + 0.02) <= c.at || ctl.state === 'free') break; yield avPad(Object.assign(botStick(dx, dz), { sprint: c.dunk })); }
        const t1 = simTime + P.flickWindow + 0.05, p = playerBody.translation(), mv = botStick(H.x - p.x, H.z - p.z); while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 }, x: mv.x, y: mv.y, sprint: c.dunk }); const t2 = simTime + 1.5; while (simTime < t2) yield avPad({}); })();
      for (let f = 0; f < 60 * 10 && AV.gen; f++) { T += 1000 / 60; frame(T); GS.frame(c.n); }
    }
    window.__gsT = T;
  }, { c, N: quick ? 4 : 10 });
  const res = await page.evaluate(() => GS.out);
  if (!has('--no-watch') && !quick) for (const five of [false, true]) {   // watched bots: real approaches, angles, bodies and contact, 4 minutes each
    const { page: pg, errors: e2 } = await open(browser, ROOT, { freeze: true, noTitle: true }); await pg.evaluate(install, off);
    res.push(...await pg.evaluate(({ five, seed }) => {
      let s = seed; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      gameMenu.stopBackdrop(); gameMenu.close(); if (five) fiveWatch(); else { teamSizeSet(2); watchSet(true, true); P.rulesMode = 'full'; rulesStart(); }
      let T = performance.now() + 1000; frame(T); for (let k = 0; k < 60 * 240; k++) { T += 1000 / 60; frame(T); GS.frame(five ? 'watched 5v5' : 'watched 2v2'); }
      return GS.out.map(r => ({ ...r, ball: ballBody.translation().x }));
    }, { five, seed })); errors.push(...e2); await pg.close();
  }
  const by = {}; for (const r of res) (by[r.tag] = by[r.tag] || []).push(r);
  let bad = 0; const f1 = x => (100 * x).toFixed(1);
  console.log((off ? 'gatherSteps OFF' : 'gatherSteps on') + ', ' + res.length + ' gathers');
  for (const k in by) { const L = by[k], mx = f => Math.max(...L.map(f)), sum = f => L.reduce((a, r) => a + f(r), 0), nd = L.filter(r => r.took && !r.last).length;
    console.log(k.padEnd(28) + ' n ' + String(L.length).padStart(3) + ' | ' + L[0].kind + ' ' + (1000 * L[0].dur).toFixed(0) + ' ms + ' + (1000 * L[0].pre).toFixed(0) + ' at ' + L[0].v.toFixed(1) + ' m/s, ' + L[0].d0.toFixed(2) + ' m | slide max ' + f1(mx(r => r.slide)).padStart(5) + ' cm, frames over 2: ' + String(sum(r => r.over)).padStart(3) + ', coming down: ' + sum(r => r.drop) + ' (max ' + f1(mx(r => r.dropMax)) + '), again: ' + L.filter(r => r.steps.some((a, j) => j && a[0] === r.steps[j - 1][0])).length + ' | ankle behind hips max ' + f1(mx(r => r.kick)).padStart(5) + ', last half ' + f1(mx(r => r.kickLate)).padStart(5) + ' cm | no plant foot at take-off: ' + nd + ' of ' + L.filter(r => r.took).length + ' | feet down in it: ' + (sum(r => r.downs) / L.length).toFixed(1) + (L[0].ball !== undefined ? ' | ball ends at ' + L[0].ball.toFixed(4) : ''));
    bad += nd + sum(r => r.over); }
  const i = process.argv.indexOf('--json'); if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(res));
  const pe = errors.filter(e => !/ERR_FAILED/.test(e)); if (pe.length) console.log('page errors:', pe.slice(0, 4));
  await browser.close(); process.exit(has('--check') && (bad || pe.length) ? 1 : 0);
})();
