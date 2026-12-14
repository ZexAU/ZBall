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
