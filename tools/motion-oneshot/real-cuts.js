// real-cuts.js: the starts, stops, the turn round and the stand of the steered real player (M191), cut out of CJ's clips for real-man.js.
//   RealCuts.make(bones, kit) -> { starts, stops, turns, stands }   every one a TRACK, and the same seen in a mirror, so that either foot can be first
//   a track: n pictures, 120 a second;  F[q] the bones (as in real-man.js) seen from a point that runs along his smoothed path and looks the way he goes (h);  v[q] that point's speed, seen the same way (x to his left, z ahead);
//            h[q] how far it has turned since picture 0;  foot[s][q] is that foot down;  at[s][q] where on the floor it is, seen from the point of picture 0;  land: his landings { q, s };  lift: the first foot to leave the floor { q, s }
// USED is the list of clips in use, with the seconds taken. A clip CJ turns down is taken out here and nowhere else.
'use strict';
const RealCuts = (() => {
  const node = typeof module !== 'undefined', M = node ? require('./real-measure.js') : RealMeasure, Tr = node ? require('./real-tracks.js') : RealTracks, SD = ['L', 'R'];
  const USED = {
    starts: [['104_06', 0, 2.5], ['104_08', 0.2, 2.5], ['143_42', 1.4, 4.0]],
    stops: [['127_20', 0, 1.8], ['127_18', 0, 1.9], ['16_08', 0, 1.95], ['143_42', 6.2, 8.2]],
    turns: [['143_42', 3.3, 6.7]],
    stands: [['143_42', 0, 1.4]]
  };
  const V = (x, y, z) => ({ x, y, z }), turn = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: p.x * c + p.z * s, z: p.z * c - p.x * s }; }, ease = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function track(kind, [id, t0, t1], kit) {
    const T0 = Tr.clip(id), i0 = Math.round(t0 * 120), i1 = Math.min(T0.length, Math.round(t1 * 120)), all = M.steps(T0), n = i1 - i0;
    // his path without the sway of a stride, and the way he goes: one straight line, but for the turn round, where it turns with his hips and shoulders
    const X = M.line(T0.map(J => J.pelvis.x), 0.2), Z = M.line(T0.map(J => J.pelvis.z), 0.2), yaw = (l, r) => Math.atan2(-(l.z - r.z), l.x - r.x), hy = M.unwrap(T0.map(J => yaw(J.hipL, J.hipR))), sy = T0.map(J => yaw(J.shL, J.shR)), face = M.smooth(M.smooth(hy.map((v, i) => v + M.wrap(sy[i] - v) / 2), 0.2), 0.2);
    const F0 = kind === 'stands' ? M.mean(face.slice(i0, i1)) : kind === 'turns' ? Math.atan2(X[i0 + 40] - X[i0], Z[i0 + 40] - Z[i0]) : Math.atan2(X[i1 - 1] - X[i0], Z[i1 - 1] - Z[i0]); let H = new Array(n).fill(F0);
    if (kind === 'turns') { const F1 = Math.atan2(X[i1 - 1] - X[i1 - 41], Z[i1 - 1] - Z[i1 - 41]), a = kit.from * 120 - i0, b = kit.to * 120 - i0, lo = face[i0 + a], hi = face[i0 + b], tot = hi > lo ? M.wrap(F1 - F0 - Math.PI) + Math.PI : M.wrap(F1 - F0 + Math.PI) - Math.PI; H = H.map((_, q) => q <= a ? F0 : q >= b ? F0 + tot : F0 + tot * Math.max(0, Math.min(1, (face[i0 + q] - lo) / (hi - lo)))); H = M.smooth(H, 0.1); }
    const at0 = p => turn({ x: p.x - X[i0], z: p.z - Z[i0] }, -F0), still = kind === 'stands';
    const cx = M.mean(X.slice(i0, i1)), cz = M.mean(Z.slice(i0, i1)), F = [], v = [], foot = { L: [], R: [] }, at = { L: [], R: [] };
    for (let q = 0; q < n; q++) { const i = i0 + q, J = T0[i], a = Math.max(0, i - 1), b = Math.min(T0.length - 1, i + 1), w = turn({ x: (X[b] - X[a]) * 120 / (b - a), z: (Z[b] - Z[a]) * 120 / (b - a) }, -H[q]); F.push(kit.bones(J, H[q], still ? cx : X[i], still ? cz : Z[i])); v.push(still ? { x: 0, z: 0 } : w); for (const s of SD) { foot[s].push(still || all.some(c => c.s === s && i >= c.i0 && i < c.i1)); at[s].push(at0(J['toe' + s])); } }
    // a sole that the capture puts under the floor (104, up to 5 cm: his floor marker) is lifted onto it, by one number a footfall, evened out over the swing
    for (const s of SD) { const cs = all.filter(c => c.s === s).map(c => ({ a: c.i0, b: c.i1, d: Math.max(0, -Math.min(...T0.slice(c.i0, c.i1).flatMap(J => [J['toe' + s].y, J['heel' + s].y]))) })); for (let q = 0; q < n; q++) { const i = i0 + q, p = cs.filter(c => c.a <= i).pop(), nx = cs.find(c => c.a > i), d = p && i < p.b ? p.d : p && nx ? p.d + (nx.d - p.d) * (i - p.b) / (nx.a - p.b) : (p || nx || { d: 0 }).d; F[q]['toe' + s] = V(F[q]['toe' + s].x, F[q]['toe' + s].y + d, F[q]['toe' + s].z); } }
    const land = still ? [] : all.filter(c => !c.open && c.i0 > i0 + 12 && c.i0 < i1 - 2).map(c => ({ q: c.i0 - i0, s: c.s }));
    // a nearly straight leg does not say which way its knee points: there it is taken from the pictures around it (as for the strides)
    for (const s of SD) { const K = 'kp' + s, L = p => Math.hypot(p.x, p.y, p.z), good = F.map(o => L(o[K]) > 0.04), O = F.map(o => o[K]); F.forEach((o, q) => { if (good[q]) return; let a = q, b = q; while (a >= 0 && !good[a]) a--; while (b < n && !good[b]) b++; const A = a < 0 ? O[Math.min(b, n - 1)] : O[a], Q = b >= n ? A : O[b], u = b > a ? (q - a) / (b - a) : 0, r = V(A.x + (Q.x - A.x) * u, A.y + (Q.y - A.y) * u, A.z + (Q.z - A.z) * u), l = L(r) || 1; o[K] = V(r.x * 0.04 / l, r.y * 0.04 / l, r.z * 0.04 / l); }); }
    if (kind === 'stops') for (let q = 0; q < n; q++) { const k = 1 - ease(n - 48, n - 6, q); v[q].x *= k; v[q].z *= k; }   // the last centimetres of a stop: down to nothing
    let F_ = F; if (still) { const d = {}; for (const k in F[0]) d[k] = V(F[n - 1][k].x - F[0][k].x, F[n - 1][k].y - F[0][k].y, F[n - 1][k].z - F[0][k].z); F_ = F.map((o, q) => { const r = {}, u = 0.5 - q / (n - 1); for (const k in o) r[k] = V(o[k].x + d[k].x * u, o[k].y + d[k].y * u, o[k].z + d[k].z * u); return r; }); }   // the stand goes round: its ends' difference spread over it
    return done({ kind, id, t0, n, F: F_, v, h: H.map(a => a - H[0]), foot, at, land, side: 1 });
  }
  function done(t) {
    t.vz = t.v.map(p => Math.hypot(p.x, p.z)); const f = SD.map(s => ({ s, q: t.foot[s].indexOf(false) })).filter(x => x.q > 0 && t.foot[x.s][0]).sort((a, b) => a.q - b.q)[0]; t.lift = f;
    // the picture at which each foot next comes down, from every picture
    t.next = {}; for (const s of SD) { const o = new Array(t.n).fill(Infinity); let nx = Infinity; for (let q = t.n - 1; q >= 0; q--) { o[q] = nx; if (t.land.some(l => l.s === s && l.q === q)) nx = q; } t.next[s] = o; }
    return t;
  }
  const flip = k => k.replace(/[LR]$/, c => c === 'L' ? 'R' : 'L');
  function mirror(t) {
    const F = t.F.map(o => { const r = {}; for (const k in o) { const p = o[k]; r[flip(k)] = k === 'cl' || k === 'hl' ? V(p.x, -p.y, -p.z) : V(-p.x, p.y, p.z); } return r; }), sw = o => ({ L: o.R, R: o.L }), mx = a => a.map(p => ({ x: -p.x, z: p.z }));
    return done({ kind: t.kind, id: t.id, t0: t.t0, n: t.n, F, v: mx(t.v), h: t.h.map(a => -a), foot: sw(t.foot), at: { L: mx(t.at.R), R: mx(t.at.L) }, land: t.land.map(l => ({ q: l.q, s: flip(l.s) })), side: -1 });
  }
  function make(kit) { const o = {}; for (const k in USED) o[k] = USED[k].flatMap(c => { const t = track(k, c, Object.assign({ from: 3.95, to: 5.75 }, kit)); if (kit.fix) kit.fix(t); return [t, mirror(t)]; }); return o; }
  return { make, USED };
})();
if (typeof module !== 'undefined') module.exports = RealCuts;
