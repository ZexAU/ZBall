// mocap.js: foot skate in the CMU basketball capture (subject 124), measured with the SAME rule as the game (lib.js), so "real" and "drawn" compare.
// A capture is not perfect either (the feet float a centimetre or two), so this is the floor the game is judged against: a real planted foot moves this much.
// Usage: node tools/footskate/mocap.js [dir with 124_NN.bvh (default /tmp/mocap or /tmp/cmu/z)] [--json]
'use strict';
const fs = require('fs'), path = require('path');
const bvh = require('../mocap/bvh.js'), { segments, stats, cm } = require('./lib.js');
const dir = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || ['/tmp/mocap', '/tmp/cmu/z'].find(d => fs.existsSync(d));
const out = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.bvh')).sort()) {
  const b = bvh.parse(path.join(dir, f)), step = Math.max(1, Math.round((1 / 60) / b.dt)), fr = [];
  const p0 = bvh.pose(b, 0), leg = Math.hypot(...['x', 'y', 'z'].map((_, k) => p0.LeftUpLeg[k] - p0.LeftFoot[k])), H = leg / 0.49;   // the game's thigh + shin is 0.49 of height
  for (let i = 0; i < b.frames; i += step) {
    const p = bvh.pose(b, i);
    fr.push({ t: i * b.dt, L: { x: p.LeftToeBase[0], y: Math.min(p.LeftToeBase[1], p.LeftToeBase_end[1]), z: p.LeftToeBase[2] }, R: { x: p.RightToeBase[0], y: Math.min(p.RightToeBase[1], p.RightToeBase_end[1]), z: p.RightToeBase[2] }, body: { x: p.Hips[0], z: p.Hips[2] }, hipY: p.Hips[1] });
  }
  // body speed in shares of height per second, smoothed over 0.25 s
  const sp = fr.map((_, i) => { const a = fr[Math.max(0, i - 7)], c = fr[Math.min(fr.length - 1, i + 7)]; return Math.hypot(c.body.x - a.body.x, c.body.z - a.body.z) / Math.max(1e-6, c.t - a.t) / H; });
  const segs = segments(fr, H).filter(s => s.body / s.dur / H > -1);
  // keep the stances while the body travels (a stance with the body above 0.4 H/s = 0.8 m/s at 1.9 m) apart from standing ones
  for (const s of segs) s.v = (fr[s.i0 === 0 ? 0 : s.i0].body && sp[Math.floor((s.i0 + s.i1) / 2)]) * 1.9;
  const moving = segs.filter(s => s.v >= 0.8), still = segs.filter(s => s.v < 0.8);
  const row = { clip: f, secs: +(b.frames * b.dt).toFixed(1), H: +H.toFixed(1), moving: moving.length, still: still.length,
    net_cm: stats(moving.map(s => cm(s.net))), path_cm: stats(moving.map(s => cm(s.path))), still_net_cm: stats(still.map(s => cm(s.net))), mean_speed: +(sp.reduce((a, c) => a + c, 0) / sp.length * 1.9).toFixed(2), max_speed: +(Math.max(...sp) * 1.9).toFixed(2) };
  out.push(row);
}
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else for (const r of out) console.log(r.clip, r.secs + 's', 'v mean/max', r.mean_speed + '/' + r.max_speed, 'm/s (1.9 m body)', '| moving stances', r.moving, r.net_cm ? 'net med ' + r.net_cm.med.toFixed(1) + ' p90 ' + r.net_cm.p90.toFixed(1) + ' max ' + r.net_cm.max.toFixed(1) + ' cm; path med ' + r.path_cm.med.toFixed(1) : '', '| still', r.still, r.still_net_cm ? 'net med ' + r.still_net_cm.med.toFixed(1) + ' max ' + r.still_net_cm.max.toFixed(1) : '');
