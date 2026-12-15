// lib.js: the foot skate metric, shared by the game recorder (tools/footskate.js) and the motion-capture reference (tools/footskate/mocap.js).
// A foot is IN CONTACT while its toe (the ball of the foot: the heel may roll up in a push-off, the toe stays) is within CONTACT_H of the lowest it gets (a share of standing height), and a CONTACT SEGMENT is
// an unbroken run of contact frames, less TRIM frames at each end, lasting at least MIN_S seconds. Skate is how far the planted foot moves along the floor in a segment:
//   net   straight-line distance from where the foot landed to where it left (a planted foot: 0)
//   path  the length of the path it took (catches a foot that goes out and comes back)
// Both are returned in shares of standing height, and as cm for a 1.9 m body (the game's default), so a mocap subject and a game figure compare.
'use strict';
const CONTACT_H = 0.02, MIN_S = 0.10, TRIM = 2;   // the foot's low point within 2% of height (3.8 cm at 1.9 m) of the floor (the 5th percentile of that foot's low point over the recording: a capture's floor is noisy); a step shorter than 0.1 s is a touch, not a stance
const REF_H = 1.9;
// frames: [{ t, L:{x,y,z}, R:{x,y,z}, body:{x,z}, ...tags }] in metres or any consistent unit; H = standing height in that unit.
function segments(frames, H, opts) {
  opts = opts || {}; const out = [];
  for (const side of ['L', 'R']) {
    const ys = frames.map(f => f[side].y).sort((a, b) => a - b); let floor = ys[Math.floor(0.05 * (ys.length - 1))];
    if (opts.floor != null) floor = opts.floor;
    let seg = null;
    const close = i => {
      if (!seg) return;
      seg.i0 += TRIM; seg.i1 -= TRIM;   // touch-down and lift-off are transitions (the foot is still rolling on or off): measure the stance between them
      if (seg.i1 <= seg.i0) { seg = null; return; }
      const a = frames[seg.i0], b = frames[seg.i1], dur = b.t - a.t;
      if (dur >= MIN_S) {
        let path = 0, mx = 0;
        for (let k = seg.i0 + 1; k <= seg.i1; k++) path += Math.hypot(frames[k][side].x - frames[k - 1][side].x, frames[k][side].z - frames[k - 1][side].z);
        for (let k = seg.i0; k <= seg.i1; k++) mx = Math.max(mx, Math.hypot(frames[k][side].x - a[side].x, frames[k][side].z - a[side].z));
        const net = Math.hypot(b[side].x - a[side].x, b[side].z - a[side].z);
        // body travel over the same time: how far the hips moved while this foot was down
        const bt = Math.hypot(b.body.x - a.body.x, b.body.z - a.body.z);
        out.push({ side, i0: seg.i0, i1: seg.i1, t0: a.t, dur, net: net / H, path: path / H, dev: mx / H, body: bt / H, tag: seg.tags });
      }
      seg = null;
    };
    for (let i = 0; i < frames.length; i++) {
      const low = frames[i][side].y - floor <= CONTACT_H * H;
      const jumped = i > 0 && (Math.hypot(frames[i].body.x - frames[i - 1].body.x, frames[i].body.z - frames[i - 1].body.z) > 0.4 * H / 1.9 || Math.hypot(frames[i][side].x - frames[i - 1][side].x, frames[i][side].z - frames[i - 1][side].z) > 0.4 * H / 1.9);   // a teleport (a scenario's restart) is not a slide: cut the stance there
      if (jumped) close(i);
      if (low) { if (!seg) seg = { i0: i, i1: i, tags: {} }; seg.i1 = i; const g = frames[i].tag; if (g) seg.tags[g] = (seg.tags[g] || 0) + 1; }
      else close(i);
    }
    close(frames.length);
  }
  return out.sort((a, b) => a.t0 - b.t0);
}
const cm = share => share * REF_H * 100;
function stats(xs) {
  if (!xs.length) return null;
  const s = xs.slice().sort((a, b) => a - b), q = p => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))];
  return { n: s.length, mean: s.reduce((a, b) => a + b, 0) / s.length, med: q(0.5), p90: q(0.9), max: s[s.length - 1] };
}
module.exports = { segments, stats, cm, CONTACT_H, MIN_S, REF_H };
