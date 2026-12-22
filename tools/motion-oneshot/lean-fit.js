// lean-fit.js: node tools/motion-oneshot/lean-fit.js : how far the real player leans into a wide turn (M190; clips 102_06, 07, 02, 01), against what his speed and bend ask for, atan(speed x turning / 9.81).
// One value a stride (two steps, so that the swing from foot to foot falls out). Prints the shares that real-man.js uses (LEAN): a straight line through the strides, with his own standing tilt left free.
'use strict';
const M = require('./real-measure.js'), T = require('./real-tracks.js'), P = require('./steer.js'), DEG = 180 / Math.PI;
function strides(t, sel) {   // [{ v, turn (rad/s, + left), ask, legs, trunk, hips, head }] in degrees, + = to his left
  const st = M.steps(t), p = P.plan(t), n = t.length, dir = M.smooth(M.unwrap(p.vx.map((_, i) => Math.atan2(p.vx[i], p.vz[i]))), 0.25), land = st.filter(s => !s.open && (!sel || sel(s.i0))), out = [];
  const side = (i, a, b) => { const f = dir[i]; return Math.atan2((a.x - b.x) * Math.cos(f) - (a.z - b.z) * Math.sin(f), a.y - b.y) * DEG; };
  for (let k = 0; k + 2 < land.length; k++) { const i0 = land[k].i0, i1 = land[k + 2].i0, r = Array.from({ length: i1 - i0 }, (_, q) => i0 + q), avg = f => M.mean(r.map(f)), v = avg(i => Math.hypot(p.vx[i], p.vz[i])), turn = (dir[i1] - dir[i0]) / (i1 - i0) * 120;
    const legs = M.mean([k, k + 1].map(j => { const s = land[j]; let a = 0, c = 0; for (let i = s.i0; i < Math.min(n, s.i1); i++) { a += side(i, t[i].pelvis, t[i]['toe' + s.s]); c++; } return a / c; }));
    out.push({ v, turn, ask: Math.atan(v * turn / 9.81) * DEG, legs, trunk: avg(i => side(i, t[i].neck, t[i].pelvis)), hips: avg(i => -Math.asin((t[i].hipL.y - t[i].hipR.y) / Math.hypot(t[i].hipL.x - t[i].hipR.x, t[i].hipL.y - t[i].hipR.y, t[i].hipL.z - t[i].hipR.z)) * DEG), head: avg(i => side(i, t[i].head, t[i].neck)) }); }
  return out;
}
const line = (xs, ys) => { const mx = M.mean(xs), my = M.mean(ys), b = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0), c = my - b * mx; return { b, c, off: Math.max(...xs.map((x, i) => Math.abs(ys[i] - b * x - c))) }; };
module.exports = { strides, line };
if (require.main === module) {
  const all = []; for (const id of ['102_06', '102_07', '102_02', '102_01', '102_08']) for (const s of strides(T.clip(id), id === '102_01' ? i => i > 90 : null)) { all.push(s); console.log(id + '  ' + s.v.toFixed(1) + ' m/s, turns ' + (s.turn * DEG).toFixed(0).padStart(4) + '°/s (' + (s.v / Math.abs(s.turn)).toFixed(0) + ' m from the middle)   asks ' + s.ask.toFixed(0).padStart(4) + '°   legs ' + s.legs.toFixed(0).padStart(4) + '   trunk ' + s.trunk.toFixed(0).padStart(4) + '   hips ' + s.hips.toFixed(0).padStart(4) + '   head ' + s.head.toFixed(0).padStart(4)); }
  for (const k of ['legs', 'trunk', 'hips', 'head']) { const l = line(all.map(s => s.ask), all.map(s => s[k])); console.log(k.padEnd(6) + ' leans ' + l.b.toFixed(2) + ' of what the turn asks for; ' + l.c.toFixed(1) + '° of his own when going straight; furthest off the line ' + l.off.toFixed(1) + '°'); }
}
