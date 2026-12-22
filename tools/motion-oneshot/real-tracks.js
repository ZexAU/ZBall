// real-tracks.js: one clip out of real-data.js as the joints Motion.pose would return, so that the page draws it and the judge measures it like our own man (M188).
'use strict';
const RealTracks = (() => {
  const node = typeof module !== 'undefined', DATA = node ? require('./real-data.js') : REAL_DATA, Motion_ = node ? require('./motion.js') : Motion, M = node ? require('./real-measure.js') : RealMeasure, D = Motion_.dims(1.9, 1.9 * 1.06), made = {};
  const bytes = s => node ? new Uint8Array(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), c => c.charCodeAt(0));
  function clip(id) {
    if (made[id]) return made[id]; const c = DATA.clips[id], a = new Int16Array(bytes(c.d).buffer), K = DATA.keys, T = []; let k = 0;
    for (let i = 0; i < c.n; i++) { const J = { headR: D.headR, D, falls: [], feet: {} }; for (const j of K) { J[j] = { x: a[k] / 1000, y: a[k + 1] / 1000, z: a[k + 2] / 1000 }; k += 3; } for (const s of ['L', 'R']) { const w = J['wrist' + s], t = J['tip' + s]; J['palm' + s] = { x: (w.x + t.x) / 2, y: (w.y + t.y) / 2, z: (w.z + t.z) / 2 }; const h = J['heel' + s], b = J['toe' + s]; J.feet[s === 'L' ? 1 : -1] = { st: 'swing', yaw: Math.atan2(b.x - h.x, b.z - h.z) }; } T.push(J); }
    for (const st of M.steps(T)) { const s = st.s === 'L' ? 1 : -1; for (let i = st.i0; i < st.i1; i++) T[i].feet[s].st = 'plant'; if (!st.open) { const i = Math.min(st.i1 - 1, st.i0 + Math.round((st.i1 - st.i0) * 0.4)); T[st.i0].falls.push({ s, x: st.x, z: st.z, yaw: T[i].feet[s].yaw }); } }
    return made[id] = T;
  }
  return { clip };
})();
if (typeof module !== 'undefined') module.exports = RealTracks;
