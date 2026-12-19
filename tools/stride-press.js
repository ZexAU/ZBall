// stride-press.js (M147): a dunk or layup pressed from 3 to 8 m out, half a metre apart, straight at the rim: where the ball is picked up, the two strides, where he leaves the floor, what it became.
// Bodies of 1.75, 1.98 and 2.20 m at 4, 6 and 8 m/s, nobody near. Headless, deterministic, the real game's own press (finishFor, requestFinish).
//   node tools/stride-press.js [--set finStride=0] [--all]      --all: every press; else one line a body, speed and finish (the press whose strides are whole), and the worst step backwards
// Checks (exit 1): each of the two strides, where there is room for them, within 10% of the reference for that body and speed (data/reference/dunk-approach.json: 1.66 m at 6.7 m/s for
// 1.80 m, carried by the cadence law; the second 1/1.16 of the first); and pressed from further out he never leaves the floor nearer the rim (slack: two physics steps of travel, since the run-in and the strides each end on one: 7 cm at 4 m/s, 13 at 8).
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), SET = TS.fromArgs(args).settings, ALL = args.includes('--all');
const RUN = `(function (c) {
  Object.assign(P, PLAYER_PRESETS.balanced, { plHeight: c.h, plWingspan: c.h * 1.06, jogSpeed: c.v, sprintSpeed: Math.max(7, c.v), rateDunk: 90 }, c.set);
  P.jumpSpeed = +(4.6 + (Math.min(99, ratingCeiling('vertical', c.h)) - 75) / VERT_PTS).toFixed(3); setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false);
  const H = HOOPS[0], dt = 1 / P.hz, out = [];
  const stick = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, x = dx * rx + dz * rz, y = dx * fx + dz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const step = (x, y, sprint, e) => { frameInput = { x, y, sprint, protect: false }; if (e) Object.assign(handleInput, e); stepPhysics(dt); };
  for (let at = 3; at <= 8.01; at += 0.5) {
    if (typeof fatReset === 'function') fatReset();
    playerBody.setTranslation({ x: H.x - H.s * (at + 2.5), y: PLFEET, z: H.z }, true); pl.vx = pl.vz = pl.vy = 0; pl.finGather = null; ctl.pending = null; pl.facingLock = false;
    setState('free', 'reset'); placeBall(1, 1); { const p = playerBody.translation(); ballBody.setTranslation({ x: p.x, y: 1, z: p.z }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); }
    for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
    const d = () => { const p = playerBody.translation(); return Math.hypot(H.x - p.x, H.z - p.z); }, s = stick(H.s, 0);
    for (let i = 0; i < 600 && (d() > at || ctl.state !== 'dribble'); i++) { step(s[0], s[1], c.dunk); if (pl.grounded) { pl.vx = H.s * c.v; pl.vz = 0; } if (d() < 1) break; }
    const r = { at, press: d(), v: Math.hypot(pl.vx, pl.vz) };
    stickShot.held = true; step(s[0], s[1], c.dunk, { stickShot: true }); stickShot.held = false;
    const g = pl.finGather; if (!g) { r.got = ctl.pending ? ctl.pending.finish || 'shot' : 'none'; out.push(r); for (let i = 0; i < 400 && (ctl.pending || !pl.grounded); i++) step(0, 0, false); continue; }
    r.asked = g.kind; r.dur = g.dur; r.pre = g.pre; r.v0 = Math.hypot(g.vx0, g.vz0); let half = null, st = ctl.state; r.drib = 0;
    while (pl.finGather) { if (g.t >= 0 && r.pick === undefined) r.pick = d(); if (g.t < 0 && ctl.state === 'dribble') r.drib++; if (g.t >= 0.5 * g.dur && half === null) half = d(); step(0, 0, c.dunk); }
    const pd = ctl.pending; r.off = pd && pd.plan ? pd.plan.d : d(); r.got = pd ? pd.finish || pd.kind : 'none'; r.edge = pd && pd.plan ? pd.plan.edge : null; r.s1 = r.pick - half; r.s2 = half - r.off;
    r.ref = typeof finStrideTime === 'function' ? finStrideTime(r.v0) / P.finStrideLen * r.v0 : 0; r.far = pd && pd.plan && pd.plan.window ? pd.plan.window.far : null;
    const sc = [score.home, score.away].join(); for (let i = 0; i < 500 && (ctl.pending || !pl.grounded || i < 150); i++) step(0, 0, false); out.push(r);
  }
  return JSON.stringify(out);
})`;
(async () => {
  let bad = 0; const f = (x, n = 2) => x === undefined || x === null ? '-' : x.toFixed(n);
  for (const dunk of [true, false]) for (const h of [1.75, 1.98, 2.2]) for (const v of [4, 6, 8]) {
    const g = await createContext({ seed: 7, settings: {} }), R = JSON.parse(g.run(RUN)({ h, v, dunk, set: SET })), L = R.filter(r => r.dur), on = !(SET.finStride === 0);
    const off = r => Math.max(Math.abs(r.s1 / r.ref - 1), Math.abs(r.s2 / (r.ref / 1.16) - 1)), whole = L.filter(r => Math.abs(r.dur - Math.max(...L.map(q => q.dur))) < 0.02).sort((a, b) => off(a) - off(b))[0] || L[0];
    let back = 0; for (let i = 1; i < L.length; i++) if (L[i].got === L[i - 1].got) back = Math.max(back, L[i - 1].off - L[i].off);
    const show = r => '  pressed ' + f(r.press) + ' picked up ' + f(r.pick) + ' left the floor ' + f(r.off) + ' | strides ' + f(r.s1) + ' + ' + f(r.s2) + ' m in ' + (1000 * r.dur).toFixed(0) + ' ms (ran in ' + (1000 * r.pre).toFixed(0) + ') | reference ' + f(r.ref) + ' + ' + f(r.ref / 1.16) + ' | ' + r.asked + ' -> ' + r.got + (r.edge ? ' ' + r.edge : '');
    console.log((dunk ? 'dunk  ' : 'layup ') + h.toFixed(2) + ' m, ' + v + ' m/s | worst step back ' + (100 * back).toFixed(0) + ' cm | no finish pressed from ' + (R.filter(r => !r.dur).map(r => r.at).join(', ') || '-'));
    for (const r of ALL ? L : whole ? [whole] : []) console.log(show(r));
    if (on && (!whole || off(whole) > 0.1 || back > 2 * v / 120 + 0.005)) { bad++; console.log('  MISSED'); }
  }
  process.exit(on0() && bad ? 1 : 0); function on0() { return !(SET.finStride === 0); }
})();
