// dunk-jump.js: the jump a bot's dunk takes, scripted and open (M66). Builds x run-ups and take-off spots x angles, nobody else on the floor;
// each is played twice, dunkJumpMax 0 (the jump the dunk needs) and 1 (as high as he can), and twice as a person (M176): dunkJumpMaxYou 0
// (must equal needed) and 1 with the bots' switch off (must equal high: the same jump as a bot's, by the person's own switch).
//
//   node tools/dunk-jump.js [--rows] [--set k=v,...] [--mirror 1]
//
// share: the rise over the full jump's (plan.vert / window.vMax). over: the palm over the rim when the swing starts, as it was flown.
// body top: the highest the feet got. off: the ball from the rim's centre as it leaves the hand.
'use strict';
const { createContext } = require('../sim/context');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SET = {}; for (const kv of (arg('--set', '') || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SET[k] = +v; }
const BUILDS = ['balanced', 'slasher', 'big', 'unicorn'];
const RUN = `(function (build, max, ctrl, sets) {
  Object.assign(P, PLAYER_PRESETS[build], sets); P.dunkJumpMax = max; setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false); CTX.att.ctrl = ctrl;
  const Hf = HOOPS[0], out = [];
  const stickTo = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const step = (x, y, sprint, edges) => { frameInput = { x, y, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(1 / P.hz); };
  for (const run of [true, false]) for (const at of run ? [1.4, 1.8, 2.2, 2.6, 5] : [0.6, 0.9, 1.2, 1.5]) for (const ang of [-60, -30, 0, 30, 60]) {
    const a = ang * Math.PI / 180, ox = -Hf.s * Math.cos(a), oz = Math.sin(a), start = run ? Math.max(6, at + 4) : at;
    playerBody.setTranslation({ x: Hf.x + ox * start, y: PLFEET, z: Hf.z + oz * start }, true); pl.vx = pl.vz = pl.vy = 0;
    for (const p of players) if (p.fat) { p.fat.s = 1; p.fat.c = 1; }
    setState('free', 'reset'); placeBall(1.0, 1.0); const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true);
    for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
    if (ctl.state === 'free') continue;
    let plan = null, trig = false, over = null, vy0 = null, top = 0, off = null, rel = null, n0 = score.makes, why = '', hit = 0;
    for (let i = 0; i < 1100; i++) {
      const p = playerBody.translation(), d = Math.hypot(Hf.x - p.x, Hf.z - p.z), s2 = stickTo(Hf.x - p.x, Hf.z - p.z);
      if (trig && !plan) { if (ctl.pending && ctl.pending.finish) { plan = ctl.pending.plan; vy0 = plan.vy; if (ctl.pending.finish !== 'dunk') { plan = null; break; } } else if (!pl.finGather) break; }
      if (!trig && !plan && run && pl.grounded && ctl.state !== 'free' && (at === 5 ? finishFor() === 'dunk' || (frameInput.sprint = true, finishFor() === 'dunk') : d - finishGatherTravel(approach()) < at + 0.02)) {
        stickShot.held = true; step(s2[0], s2[1], true, { stickShot: true }); stickShot.held = false; trig = true; continue;
      }
      const v0 = Math.hypot(pl.vx, pl.vz), pend = ctl.pending;
      step(trig || plan ? 0 : run ? s2[0] : 0, trig || plan ? 0 : run ? s2[1] : 0, true);
      if (plan && rel === null) { top = Math.max(top, playerBody.translation().y - PLFEET); if (pend && ctl.pending && Math.hypot(pl.vx, pl.vz) < v0 - 0.3) hit = 1;
        if (ctl.pending && ctl.pending.slam && over === null) over = ctl.pending.out.from.y + P.ballRadius * 0.7 - Hf.y;
        if (!ctl.pending) { const r = ctl.lastRelease; rel = i; off = Math.hypot(r.x - Hf.x, r.z - Hf.z); } }
      if (!run && !trig && !plan && i > 5) { stickShot.held = true; step(s2[0] * 0.3, s2[1] * 0.3, true, { stickShot: true }); stickShot.held = false; trig = true; }
      if (rel !== null && i > rel + 300) break;
    }
    if (!plan) continue;
    out.push({ build, run, at, ang, d: plan.d, share: plan.window && plan.window.ok ? plan.vert / plan.window.vMax : null, vert: plan.vert, vy: vy0, edge: plan.edge, got: plan.high && plan.high.got, carry: plan.carry, c: plan.window && plan.window.c, tA: plan.tA, tUp: plan.tUp, over, top, off, hit, made: score.makes > n0 });
  }
  return JSON.stringify(out);
})`;
(async () => {
  const q = (a, f) => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(f * (a.length - 1))] : NaN; };
  let bad = 0;
  console.log('Build      mode    dunks  share med/p10   rise med   palm over rim med   carry/run med   below the leeway   body touched   off med/max    made');
  for (const b of BUILDS) { const R = {};
    for (const [m, max, ctrl, you] of [['needed', 0, 'bot', 1], ['high', 1, 'bot', 0], ['you off', 1, 'pad', 0], ['you on', 0, 'pad', 1]]) {
      const g = await createContext({ seed: 7, settings: {} }), r = R[m] = JSON.parse(g.run(RUN)(b, max, ctrl, { dunkJumpMaxYou: you, ...SET })), w = r.filter(x => x.share != null);
      if (m === 'you off' || m === 'you on') { const to = m === 'you off' ? 'needed' : 'high', same = JSON.stringify(r) === JSON.stringify(R[to]); if (!same) bad++; console.log(b.padEnd(11) + m.padEnd(8) + (same ? 'the same as ' + to + ', every dunk' : 'DIFFERS from ' + to)); if (same || !args.includes('--rows')) continue; }
      console.log(b.padEnd(11) + m.padEnd(8) + String(r.length).padStart(4) + (q(w.map(x => x.share), .5).toFixed(2) + ' / ' + q(w.map(x => x.share), .1).toFixed(2)).padStart(15) + q(r.map(x => x.vert), .5).toFixed(2).padStart(10) + q(r.map(x => x.over), .5).toFixed(2).padStart(17) + q(w.map(x => x.carry / x.c), .5).toFixed(2).padStart(17) +
        String(m === 'high' ? r.filter(x => x.got === 'the needed jump').length : '-').padStart(16) + String(r.filter(x => x.hit).length).padStart(16) + (q(r.map(x => x.off), .5).toFixed(2) + ' / ' + q(r.map(x => x.off), 1).toFixed(2)).padStart(18) + (r.filter(x => x.made).length + '/' + r.length).padStart(9));
      if (args.includes('--rows')) for (const x of r) console.log('   ' + (x.run ? 'run ' : 'stand ') + x.at + ' m ' + x.ang + ' deg: off the floor ' + x.d.toFixed(2) + ' m out at ' + x.vy.toFixed(2) + ' m/s up, rise ' + x.vert.toFixed(2) + ' (' + (x.share || 0).toFixed(2) + '), feet top ' + x.top.toFixed(2) + ', ' + x.edge + ' ' + (x.got || '') + ', carry ' + x.carry.toFixed(1) + ' of ' + (x.c || 0).toFixed(1) + ', dunk at ' + (x.tA * 1000).toFixed(0) + ' ms (top ' + (x.tUp * 1000).toFixed(0) + '), palm ' + (x.over === null ? '-' : x.over.toFixed(2)) + ' over, let go ' + (x.off === null ? '-' : x.off.toFixed(2)) + ' off, ' + (x.hit ? 'TOUCHED, ' : '') + (x.made ? 'made' : 'MISSED'));
    } }
  if (bad) { console.error('FAIL: a person\'s dunk is not the jump its switch asks for'); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
