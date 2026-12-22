// real-measure.js: the same measures on any man on this skeleton, taken from his joints alone (M188). He does not say which foot is down: the judge looks, for the real player and for ours in the same way.
//   RealMeasure.steps(track)            the contacts: { s, t0, t1, x, z } (a foot is down while its heel or the ball of it is near the floor and not moving along it)
//   RealMeasure.measure(track, o)       { line: [values, one a step or a stride] }   o: { side: true for a slide, win: [a, b] seconds, floor }
// track: [J, ...] at 120 a second. Lengths in cm on the 1.90 m man, angles in degrees, times in seconds.
'use strict';
const RealMeasure = (() => {
  const DT = 1 / 120, DEG = 180 / Math.PI, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const q = (a, p) => { const s = a.slice().sort((x, y) => x - y), k = p * (s.length - 1), i = Math.floor(k); return s.length ? s[i] + (s[Math.min(i + 1, s.length - 1)] - s[i]) * (k - i) : NaN; };
  const smooth = (v, sec) => { const n = Math.max(1, Math.round(sec / DT / 2)); return v.map((_, i) => { const a = Math.max(0, i - n), b = Math.min(v.length - 1, i + n); let s = 0; for (let j = a; j <= b; j++) s += v[j]; return s / (b - a + 1); }); };
  const line = (v, sec) => { const n = v.length, p = 60, g = i => i < 0 ? 2 * v[0] - v[Math.min(n - 1, -i)] : i >= n ? 2 * v[n - 1] - v[Math.max(0, 2 * n - 2 - i)] : v[i]; return smooth(smooth(Array.from({ length: n + 2 * p }, (_, i) => g(i - p)), sec), sec).slice(p, p + n); };   // smoothed twice, and straight on past both ends
  const unwrap = v => { const o = [v[0]]; for (let i = 1; i < v.length; i++) o.push(o[i - 1] + wrap(v[i] - v[i - 1])); return o; };
  const pads = J => ({ L: [J.heelL, J.toeL], R: [J.heelR, J.toeR] });
  function steps(T, o = {}) {
    const near = o.near || 0.045, slow = o.slow || 1.1, out = [];
    for (const s of ['L', 'R']) {
      const down = T.map((J, i) => { const a = T[Math.max(0, i - 2)], b = T[Math.min(T.length - 1, i + 2)], n = Math.min(T.length - 1, i + 2) - Math.max(0, i - 2); return ['heel', 'toe'].some(k => J[k + s].y < near && Math.hypot(b[k + s].x - a[k + s].x, b[k + s].z - a[k + s].z) / (n * DT) < slow); });
      for (let i = 0; i < down.length; i++) if (!down[i]) { let j = i; while (j < down.length && !down[j]) j++; if (i > 0 && j < down.length && j - i < 5) for (let k = i; k < j; k++) down[k] = true; i = j; }   // a gap under 0.04 s is the judge blinking
      for (let i = 0; i < down.length; i++) if (down[i]) { let j = i; while (j < down.length && down[j]) j++; if (j - i >= 7) { const m = T[Math.min(j - 1, i + Math.round((j - i) * 0.4))]['toe' + s]; out.push({ s, t0: i * DT, t1: j * DT, i0: i, i1: j, x: m.x, z: m.z, open: i === 0, cut: j === down.length }); } i = j; }
    }
    return out.sort((a, b) => a.t0 - b.t0);
  }
  const SHOE = 10;   // cm: a step lands across the other foot when it comes down more than a shoe's width past it
  const LINES = {   // key: [label, unit, digits]
    lean: ['Trunk leans forward', '°', 0], side: ['Trunk leans sideways', '°', 0], hip: ['Hips above the floor', 'cm', 0], bob: ['Hips rise and fall', 'cm', 1], knee: ['Knee comes up to', 'cm', 0], heel: ['Heel comes up to', 'cm', 0],
    twist: ['Shoulders turn against hips', '°', 0], arm: ['Hands swing, front to back', 'cm', 0], step: ['Step length', 'cm', 0], rate: ['Steps a second', '', 1], wide: ['Feet land apart, side to side', 'cm', 0], nod: ['Head nods in a stride', '°', 1], look: ['Head turns in a stride', '°', 1], cross: ['Steps that land across the other foot', '%', 0], across: ['The furthest a step lands across', 'cm', 0], crossT: ['Time with the feet crossed', '%', 0], down: ['A foot stays down', 's', 2]
  };
  function measure(T, o = {}) {
    const n = T.length, w = o.win || [0, n * DT], a = Math.max(0, Math.round(w[0] / DT)), b = Math.min(n - 1, Math.round(w[1] / DT)), R = Object.fromEntries(Object.keys(LINES).map(k => [k, []]));
    const hy = unwrap(T.map(J => Math.atan2(-(J.hipL.z - J.hipR.z), J.hipL.x - J.hipR.x))), cy = unwrap(T.map(J => Math.atan2(-(J.shL.z - J.shR.z), J.shL.x - J.shR.x))), face = smooth(hy.map((v, i) => v + wrap(cy[i] - v) / 2), 0.35);   // the way he faces, without the swing of a stride
    const px = line(T.map(J => J.pelvis.x), 0.22), pz = line(T.map(J => J.pelvis.z), 0.22), dir = i => { const u = Math.max(0, i - 12), v = Math.min(n - 1, i + 12); return Math.atan2(px[v] - px[u], pz[v] - pz[u]); }, spd = i => { const u = Math.max(0, i - 12), v = Math.min(n - 1, i + 12); return Math.hypot(px[v] - px[u], pz[v] - pz[u]) / ((v - u) * DT); };
    const tilt = J => { const x = J.neck.x - J.pelvis.x, y = J.neck.y - J.pelvis.y, z = J.neck.z - J.pelvis.z; return { x, y, z }; };
    const st = steps(T, o), land = st.filter(s => !s.open), inW = i => i >= a && i <= b;
    // one value a step: from each landing to the next one
    const L = land.map(s => s.i0).filter((v, i, z) => !i || v - z[i - 1] > 3), cuts = o.whole ? [a] : [...new Set([...L.filter(inW)])]; if (!cuts.length || cuts[0] - a > 20) cuts.unshift(a); if (b - cuts[cuts.length - 1] > 20) cuts.push(b);
    for (let c = 0; c + 1 < cuts.length; c++) { const i0 = cuts[c], i1 = cuts[c + 1]; if (i1 - i0 < 8) continue; const seg = T.slice(i0, i1 + 1);
      R.lean.push(mean(seg.map((J, k) => { const v = tilt(J), f = face[i0 + k]; return Math.atan2(v.x * Math.sin(f) + v.z * Math.cos(f), v.y) * DEG; }))); R.side.push(Math.abs(mean(seg.map((J, k) => { const v = tilt(J), f = face[i0 + k]; return Math.atan2(v.x * Math.cos(f) - v.z * Math.sin(f), v.y) * DEG; }))));
      const ys = seg.map(J => J.pelvis.y * 100); R.hip.push(mean(ys)); if (i1 - i0 < 80) R.bob.push(Math.max(...ys) - Math.min(...ys)); }
    // the top and bottom of a swing need a whole stride (two steps, as long as his middle step is): one value every half step
    const gaps = L.slice(1).map((v, i) => v - L[i]).filter(v => v > 12 && v < 90), str = Math.round(2 * (gaps.length ? q(gaps, 0.5) : 42)); for (let i0 = a; i0 + str <= b; i0 += Math.round(str / 4)) { const i1 = i0 + str, tw = [], hand = { L: [], R: [] }, nod = [], look = [];
      for (let i = i0; i <= i1; i++) { const J = T[i], hx = J.nose.x - J.head.x, hz = J.nose.z - J.head.z; tw.push(wrap(cy[i] - hy[i]) * DEG); nod.push(Math.atan2(J.nose.y - J.head.y, Math.hypot(hx, hz)) * DEG); look.push(wrap(Math.atan2(hx, hz) - face[i]) * DEG); for (const s of ['L', 'R']) hand[s].push(((J['palm' + s].x - J.chest.x) * Math.sin(face[i]) + (J['palm' + s].z - J.chest.z) * Math.cos(face[i])) * 100); }
      R.twist.push(Math.max(...tw) - Math.min(...tw)); R.nod.push(Math.max(...nod) - Math.min(...nod)); R.look.push(Math.max(...look) - Math.min(...look)); for (const s of ['L', 'R']) R.arm.push(Math.max(...hand[s]) - Math.min(...hand[s])); }
    // the swinging leg: from a foot's lifting to its next landing; the standing leg: while it is down
    for (const s of ['L', 'R']) { const f = st.filter(x => x.s === s), sw = f.slice(1).map((c, i) => [f[i].i1, c.i0]); if (f.length) sw.push([0, f[0].i0], [f[f.length - 1].i1, n]);   // a swing the clip starts or ends in counts if its highest point is in it
      for (const [u, v] of sw) { if (v - u < 8 || u < a || v > b + 1) continue; const g = T.slice(u, v), edge = u === 0 || v === n; for (const k of ['knee', 'heel']) { const y = g.map(J => J[k + s].y), m = Math.max(...y), at = y.indexOf(m); if (!edge || (at > 3 && at < y.length - 4)) R[k].push(m * 100); } }
      for (const c of f) { if (!inW(c.i0) || !inW(c.i1 - 1)) continue; if (!c.open && !c.cut) R.down.push(c.t1 - c.t0); } }
    // the footfalls: how far apart, side to side, the feet are set down. Running on: this one against the last. In a slide: against where the other foot is at that moment
    for (let i = 0; i + 1 < st.length; i++) { const p = st[i], c = st[i + 1]; if (p.s === c.s || c.open || !inW(c.i0)) continue; const d = o.side ? face[c.i0] : dir(Math.round((p.i0 + c.i0) / 2)), g = c.s === 'L' ? 1 : -1, J = T[c.i0], q0 = o.side ? J['ankle' + p.s] : p, q1 = o.side ? J['ankle' + c.s] : c, lat = ((q1.x - q0.x) * Math.cos(d) - (q1.z - q0.z) * Math.sin(d)) * g * 100;
      if (spd(c.i0) > 0.6) { R.step.push(Math.hypot(c.x - p.x, c.z - p.z) * 100); if (!p.open && c.i0 > p.i0 + 5) R.rate.push(1 / (c.t0 - p.t0)); } R.wide.push(lat); if (!o.side) { R.cross.push(lat < -SHOE ? 100 : 0); R.across.push(Math.max(0, -lat)); } }
    if (o.side) { let c = 0; for (let i = a; i <= b; i++) { const J = T[i], f = face[i]; if ((J.ankleL.x - J.ankleR.x) * Math.cos(f) - (J.ankleL.z - J.ankleR.z) * Math.sin(f) < 0) c++; } R.crossT.push(100 * c / (b - a + 1)); }
    R.speed = [mean(Array.from({ length: b - a + 1 }, (_, i) => spd(a + i)))];
    return R;
  }
  return { steps, measure, LINES, mean, q, smooth, line, unwrap, wrap };
})();
if (typeof module !== 'undefined') module.exports = RealMeasure;
