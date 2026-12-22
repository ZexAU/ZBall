// game-check.js: node tools/motion-oneshot/game-check.js [--size 2|5] [--seed 91] [--secs 60]
// The real test of "adaptable to the game": plays one of the game's own watched bot games in headless Chromium, writes down what the game knows about every man at every
// 120 Hz step (position, velocity, facing, on the floor or not, his plant, pivot and gather) and the legs it draws, then puts the same bodies through Motion.pose and measures
// both with the same rules. Nothing in src/ is touched. Needs npm i (and CHROMIUM_PATH if Playwright's own browser is not there).
'use strict';
const Motion = require('./motion.js'), { max, med, segDist } = require('./check.js'), skate = require('../footskate/lib.js'), { open, launch, ROOT } = require('../page');
const av = process.argv.slice(2), opt = (k, d) => { const i = av.indexOf('--' + k); return i < 0 ? d : +av[i + 1]; }, size = opt('size', 2), seed = opt('seed', 91), secs = opt('secs', 60), DT = 1 / 120, hyp = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const REC = `(() => { let s = ${seed} >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  gameMenu.stopBackdrop(); gameMenu.close(); ${size === 5 ? 'fiveWatch();' : "P.rulesMode = 'half'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
  renderer.render = () => {}; const steps = [], pics = [], figs = new Map(), sd = skelDraw, so = stepOnce, JN = ['pelvis', 'hipL', 'kneeL', 'ankleL', 'toeL', 'hipR', 'kneeR', 'ankleR', 'toeR'], n4 = v => +v.toFixed(4), xz = v => v && { x: n4(v.x), z: n4(v.z) };
  skelDraw = (rig, pose) => { const o = {}; for (const n of JN) o[n] = { x: n4(pose.J[n].x), y: n4(pose.J[n].y), z: n4(pose.J[n].z) }; figs.set(rig, { J: o, H: pose.k.H, W: pose.k.W }); return sd(rig, pose); };
  stepOnce = h => { so(h); const f = []; for (const p of players) { if (!playerOn(p)) continue; const m = roleMotion(p), q = p.body.translation(), r = m.rp, att = p.role === 'att', g = att && m.finGather, pv = att && footBound() ? ctl.pivot : null, st = att ? p.o.stance : null, z = bodySize(p);
      f.push([p.id, n4(z.h), n4(z.ws), n4(q.x), n4(Math.max(0, q.y - p.feet)), n4(q.z), n4(m.vx), n4(m.vy || 0), n4(m.vz), n4(m.yaw), m.grounded ? 1 : 0, r ? { phase: r.phase, ang: r.ang, ux: r.ux, uz: r.uz, entry: r.entry, dur: r.dur, t: r.t, vin: xz(r.vin), vout: xz(r.vout) } : 0,
        pv && pv.foot ? { foot: pv.foot, x: n4(pv.x), z: n4(pv.z) } : 0, g && g.t >= 0 ? { t: g.t, dur: g.dur, hold: g.hold || 0, brake: P.finGatherBrake, vx0: g.vx0, vz0: g.vz0 } : 0, att ? ((st.mode === 'square' || st.mode === 'protect') && !st.open ? 0.6 : 0) : p.role === 'dfn' ? (m.stance === 'open' ? 0 : 1) : p.role === 'help' ? (p.h.crouch || 0) : 0, att && ctl.state === 'held' ? 1 : 0]); }
    steps.push(f); };
  let clock = performance.now() + 1000; for (let k = 0; k < ${secs} * 60; k++) { frame(clock += 1000 / 60); const f = []; for (const p of players) { const g = p.skel && figs.get(p.skel); if (playerOn(p) && g) f.push({ id: p.id, H: g.H, J: g.J }); } figs.clear(); pics.push({ n: steps.length, f }); }
  return { steps, pics }; })()`;
(async () => {
  const b = await launch(), { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true }), rec = await page.evaluate(REC); await b.close(); if (errors.length) console.log('page errors:', errors.slice(0, 2));
  // the module, on the same bodies
  const men = {}, ours = [], strict = [], at = new Set(rec.pics.map(p => p.n)), limb = []; let ms = 0, n = 0; const stance = {};
  rec.steps.forEach((f, i) => {
    const now = f.map(a => { const S = men[a[0]] || (men[a[0]] = { id: a[0] }), h0 = S.H; Object.assign(S, { H: a[1], W: a[2], x: a[3], y: a[4], z: a[5], vx: a[6], vy: a[7], vz: a[8], yaw: a[9], grounded: !!a[10], plant: a[11] || null, pivot: a[12] || null, gather: a[13] || null, crouch: a[14], hold: !!a[15], decel: 6 }); return S; });
    for (const S of now) S.near = now.filter(o => o !== S && Math.hypot(o.x - S.x, o.z - S.z) < 2);
    const t0 = process.hrtime.bigint(), pic = now.map(S => { const m0 = S.mem, J = Motion.pose(S, DT); return { id: S.id, H: S.H, J, S, fresh: S.mem !== m0 }; }); ms += Number(process.hrtime.bigint() - t0) / 1e6; n += now.length;
    for (const p of pic) for (const [s, k] of [[1, 'L'], [-1, 'R']]) { const F = p.J.feet[s], key = p.id + k, st = stance[key], heel = F.toe > 1e-3, q = p.J[(heel ? 'heel' : 'toe') + k]; if (p.fresh || F.st !== 'plant') { if (st) strict.push(st.d); stance[key] = null; } else if (!st) stance[key] = { x: q.x, z: q.z, heel, d: 0 }; else if (st.heel !== heel) Object.assign(st, { x: q.x, z: q.z, heel }); else st.d = Math.max(st.d, hyp(q, st) * 100);
      if (F.st === 'plant') for (const c of ['hip', 'knee', 'ankle']) if (!isFinite(p.J[c + k].x)) throw new Error('NaN step ' + i); }
    if (at.has(i + 1)) ours.push({ f: pic.map(p => ({ id: p.id, H: p.H, J: p.J, x: p.S.x, z: p.S.z })) });
  });
  rec.pics.forEach(p => p.f.forEach(q => { const a = (rec.steps[p.n - 1] || []).find(s => s[0] === q.id); q.x = a ? a[3] : q.J.pelvis.x; q.z = a ? a[5] : q.J.pelvis.z; }));
  const judge = (pics, name) => {   // the same rules for both
    const track = {}, reach = [], leg = []; let cross = 0, sec = 0; const open = {};
    pics.forEach((p, i) => { for (const q of p.f) { (track[q.id] = track[q.id] || { H: q.H, f: [] }).f.push({ t: i / 60, L: q.J.toeL, R: q.J.toeR, body: { x: q.x, z: q.z } }); for (const k of ['L', 'R']) { reach.push(hyp(q.J['ankle' + k], q.J.pelvis) / q.H); const a = q.J['ankle' + k], h = q.J['hip' + k]; leg.push(Math.hypot(a.x - h.x, a.y - h.y, a.z - h.z) / q.H); } }
      for (let a = 0; a < p.f.length; a++) for (let c = a + 1; c < p.f.length; c++) { const A = p.f[a], B = p.f[c]; if (hyp(A, B) > 2.5) continue; const w = 0.055 * (A.H + B.H) / 2; let hit = false;
        for (const [X, Y] of [[A, B], [B, A]]) for (const s of ['L', 'R']) for (const u of ['L', 'R']) for (const [m, o] of [['ankle', 'toe'], ['knee', 'ankle'], ['hip', 'knee']]) if (segDist(X.J['ankle' + s], X.J['toe' + s], Y.J[m + u], Y.J[o + u]) < w) hit = true;
        const key = A.id + B.id; if (hit) { sec += 1 / 60; if (open[key] === undefined || i - open[key] > 3) { cross++; if (process.env.V && name === 'Motion.pose') console.log('  legs', key, (i / 60).toFixed(2), 'apart', hyp(A, B).toFixed(2)); } open[key] = i; } } });
    const sk = Object.values(track).flatMap(t => skate.segments(t.f, t.H, {}).map(s => skate.cm(s.net))).sort((a, b) => a - b), q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))]; reach.sort((a, b) => a - b); leg.sort((a, b) => a - b); const min = pics.length / 3600; if (process.env.V && name === 'Motion.pose') for (const [id, t] of Object.entries(track)) for (const g of skate.segments(t.f, t.H, {})) if (skate.cm(g.net) > 5) { const k = rec.pics[g.i0].n, a = rec.steps[k - 1].find(x => x[0] === id); console.log('  skate', id, g.side, g.t0.toFixed(2), 's', g.dur.toFixed(2), 'cm', skate.cm(g.net).toFixed(1), 'v', Math.hypot(a[6], a[8]).toFixed(1), 'air', !a[10], 'plant', a[11] && a[11].phase, 'piv', !!a[12], 'cr', a[14]); }
    console.log(name.padEnd(18), `${sk.length}`.padEnd(9), `${q(sk, 0.5).toFixed(1)} / ${q(sk, 0.9).toFixed(1)} / ${q(sk, 1).toFixed(1)}`.padEnd(24), `${(sk.filter(x => x > 5).length / sk.length * 100).toFixed(0)}%`.padEnd(11), `${q(reach, 0.99).toFixed(3)} / ${q(reach, 1).toFixed(3)}`.padEnd(26), `${q(leg, 1).toFixed(3)}`.padEnd(14), `${(cross / min).toFixed(1)}`.padEnd(14), (sec / min).toFixed(2));
  };
  console.log(`${size}v${size} watched bot game, seed ${seed}, ${secs} s, ${rec.steps.length} steps, the same bodies drawn twice\n` + 'drawn by          stances   skate cm med / p90 / max  over 5 cm   ankle from pelvis H p99/max  leg used H     legs meet/min  seconds of it/min');
  judge(rec.pics, 'the game today'); judge(ours, 'Motion.pose'); console.log(`Motion.pose at every step: ${strict.length} stances, planted foot moved at most ${max(strict).toFixed(2)} cm; ${(ms / n).toFixed(3)} ms a man a step`);
})();
