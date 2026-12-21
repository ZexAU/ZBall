// moves.js: A small keyframed-move system. A MOVE is a set of named curves over time plus named marks (events), built
// once from a plan so that anything can ask "where is the hand / ball at time t" and "when is the release". The dunk
// (src/finishing.js) is the first move; layups, jumpers, blocks and the rest of the animation overhaul can adopt it later.
'use strict';

/* ============================================================
   TRACK: keyframes { t, v, m } for one number. t is the time (or any parameter), v the value, m the slope (units per t)
   at that key. A cubic Hermite curve runs between keys, so a track is continuous and has no corners wherever the slopes
   match. A key with no m takes a smooth (Catmull-Rom) slope from its neighbours; the first and last default to 0, which
   means ease in and ease out. Before the first key and after the last it holds the end value.
   MOVE: { dur, tracks: { name: track }, marks: { name: t } }. moveAt(mv, name, t) samples a track; moveMark gives an event time.
   Pure: no game state, no randomness, safe in the sim and the browser.
   ============================================================ */
function trackMake(keys) {
  const k = keys.map(a => Object.assign({}, a)), n = k.length;
  for (let i = 0; i < n; i++) {
    if (k[i].m !== undefined) continue;
    if (i === 0 || i === n - 1) { k[i].m = 0; continue; }
    k[i].m = (k[i + 1].v - k[i - 1].v) / ((k[i + 1].t - k[i - 1].t) || 1);
  }
  return k;
}
function trackAt(tr, t) {
  const n = tr.length;
  if (t <= tr[0].t) return tr[0].v;
  if (t >= tr[n - 1].t) return tr[n - 1].v;
  let i = 0; while (t > tr[i + 1].t) i++;
  const a = tr[i], b = tr[i + 1], h = b.t - a.t, s = (t - a.t) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * a.v + (s3 - 2 * s2 + s) * h * a.m + (-2 * s3 + 3 * s2) * b.v + (s3 - s2) * h * b.m;
}
function moveMake(dur, tracks, marks) {
  const t = {}; for (const k in tracks) t[k] = trackMake(tracks[k]);
  return { dur, tracks: t, marks: marks || {} };
}
const moveAt = (mv, name, t) => trackAt(mv.tracks[name], t);
const moveMark = (mv, name) => mv.marks[name];


/* ============================================================
   THE RAISED ARM (a block or a contest). The arm does not appear at full reach: it comes up from the ready position
   (hand at the chest, a little ahead) to the fingertips over armRaiseTime, fast first and settling at the top. DRAWN ONLY:
   the contact and the block check keep the full-reach arm (src/defender.js, src/pdefense.js), so no outcome changes; by the
   time a shot is released the arm is long up. armRaiseTip(shoulder, tip, k) is the hand at raise weight k (0 to 1): the arm's
   direction turns from the ready pose to the tip's, at the full arm length, so it never stretches or shrinks.
   ============================================================ */
const ARM_RAISE = moveMake(1, { k: [{ t: 0, v: 0, m: 2.2 }, { t: 1, v: 1, m: 0 }] }, { up: 1 });
const armRaiseState = {};
function armRaiseK(who, up) {                              // the weight of the raise now; cosmetic state only
  const r = armRaiseState[who] || (armRaiseState[who] = { up: false, t0: -1e9 });
  if (up && !r.up) r.t0 = simTime;
  r.up = up;
  return up ? moveAt(ARM_RAISE, 'k', (simTime - r.t0) / Math.max(0.02, P.armRaiseTime)) : 0;
}
function armRaiseTip(a, b, k) {
  if (k >= 1) return b;
  const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, uz = (b.z - a.z) / L;
  const hz = Math.hypot(ux, uz) || 1, lx = ux / hz * 0.55, lz = uz / hz * 0.55, ly = -0.45;   // ready: forward and down from the shoulder
  let dx = lx + (ux - lx) * k, dy = ly + (uy - ly) * k, dz = lz + (uz - lz) * k; const dl = Math.hypot(dx, dy, dz) || 1;
  return { x: a.x + dx / dl * L, y: a.y + dy / dl * L, z: a.z + dz / dl * L };
}
// The block arm over time for a defender who jumps: { tip(t) } with t seconds from the take-off at vy (m/s), the arm already
// coming up. The pure read a block or a contest can ask: where is the hand t seconds into the jump.
function blockTimeline(arm, vy, g, rise) {
  return { tip: t => { const q = armRaiseTip(arm.a, arm.b, moveAt(ARM_RAISE, 'k', t / Math.max(0.02, rise))), dy = vy * t - 0.5 * g * t * t; return { x: q.x, y: q.y + dy, z: q.z }; } };
}
