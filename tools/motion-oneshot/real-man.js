// real-man.js: the real player under your stick, his jog (M190). body.js moves the body as before; this file draws the man on it from the recordings CJ picked for a jog.
//   const J = RealMan.pose(B, dt)     call it once every 120 Hz step after the body has moved, like Motion.pose; it reads B and writes only B.rm, its own memory
//   RealMan.STRIDES, RealMan.LEFT_OUT  the strides in use and the ones left out, with how far apart their ends were;   B.rm.gave  how often a foot had to give way
// How it works
//   1. STRIDES: from one landing of a foot to its next, cut out of the middle of a clip. Every bone is kept as recorded, against a point that runs along his path at his mean speed. What the two ends of a stride
//      differ by is spread over it (for a foot: over its swing only, so that a planted foot keeps exactly its recorded small slide). Nothing else is touched but one person's crooked back (TILT).
//   2. All strides share one clock: left foot lands 0, lifts 1/4, right foot lands 1/2, lifts 3/4. So two of them can be mixed at the same moment of the stride. Alone and at its own speed a stride runs at its recorded time, within 2 in 100 (LINE).
//   3. At every landing the mix for the next step is picked by his speed, not twice the same one, and reached by the next landing. What is left between the mix's speed and his is shared between step length and step rate
//      the way the five clips share it, and drawn by up to 2 in 100 toward the step rate that the five clips together show at that speed.
//   4. A planted foot stays where it came down and moves only by the recorded slide. The leg is worked out to it. A leg that would have to be longer than it is lets the heel come up, then the foot gives way (counted).
//   5. In a curve the line of his steps is bent like his path, his legs lean what the turn asks for, his trunk, hips and head a share of it (LEAN, from lean-fit.js).
//   6. Standing, and the fade between standing and jogging, are NOT made yet: one still picture of a start (102_32) and a plain fade.
'use strict';
const RealMan = (() => {
  const node = typeof module !== 'undefined', Mo = node ? require('./motion.js') : Motion, M = node ? require('./real-measure.js') : RealMeasure, Tr = node ? require('./real-tracks.js') : RealTracks;
  const D = Mo.dims(1.9, 1.9 * 1.06), G = 9.81, DEG = 180 / Math.PI, SD = ['L', 'R'], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), long = (a, l) => { const k = l / (len(a) || 1e-9); return V(a.x * k, a.y * k, a.z * k); };
  const turnY = (a, c, s) => V(a.x * c + a.z * s, a.y, a.z * c - a.x * s), roll = (a, c, s) => V(a.x * c + a.y * s, a.y * c - a.x * s, a.z);   // roll: about the way he goes, + = to his left (x)
  const CLIPS = ['16_35', '16_36', '09_01', '16_45', '16_46'], LEANOVER = 0.7, LEAN = { legs: 1.03, trunk: 0.57, hips: 0.63, head: 0.65 };
  const TILT = { 16: 1 };   // person 16's back and head hang to his right in all six of his clips, standing still too (3 and 10 degrees): his own back or the markers, not the jog. Taken out as one fixed turn
  // the bones: every one is a joint seen from the joint before it, with its length
  const LEN = { spine: D.spineB, mid: D.lumbar, neck: D.thor, chest: 0, headV: 0, noseV: 0, cl: 1, hl: 1 }, TRUNK = ['spine', 'mid', 'neck', 'chest', 'cl'], ARM = ['ua', 'fa', 'hd'], FOOT = ['ank', 'heel', 'tip'];
  for (const s of SD) { LEN['ua' + s] = D.ua; LEN['fa' + s] = D.fa; LEN['hd' + s] = D.hand; }
  const KEYS = ['pel', 'spine', 'mid', 'neck', 'chest', 'cl', 'hl', 'headV', 'noseV', ...SD.flatMap(s => [...ARM, 'toe', ...FOOT, 'kp'].map(k => k + s))];
  // one picture of a track as bones, seen by a man who looks along f from the point (ox, oz)
  function bones(J, f, ox, oz) {
    const c = Math.cos(f), s = Math.sin(f), v = (a, b) => { const x = a.x - b.x, z = a.z - b.z; return V(x * c - z * s, a.y - b.y, x * s + z * c); }, O = V(ox, 0, oz), B = { pel: v(J.pelvis, O), spine: v(J.spine, J.pelvis), mid: v(J.mid, J.spine), neck: v(J.neck, J.mid), chest: v(J.chest, J.mid), cl: v(J.shL, J.shR), hl: v(J.hipL, J.hipR), headV: v(J.head, J.neck), noseV: v(J.nose, J.head) };
    for (const S of SD) { B['ua' + S] = v(J['elbow' + S], J['sh' + S]); B['fa' + S] = v(J['wrist' + S], J['elbow' + S]); B['hd' + S] = v(J['tip' + S], J['wrist' + S]); B['toe' + S] = v(J['toe' + S], O); B['ank' + S] = v(J['ankle' + S], J['toe' + S]); B['heel' + S] = v(J['heel' + S], J['toe' + S]); B['tip' + S] = v(J['tiptoe' + S], J['toe' + S]);
      const a = v(J['knee' + S], J['hip' + S]), u = long(v(J['ankle' + S], J['hip' + S]), 1); B['kp' + S] = add(a, u, -dot(a, u)); }   // which way the knee points off the line from hip to ankle
    return B;
  }
  // a whole picture with that person's tilt taken out, for the check: what hangs on his pelvis is turned about it, across the way he goes (f)
  function straighten(J, f, t) { const O = J.pelvis, c = Math.cos(f), s = Math.sin(f), r = (p, q, a) => { const v = sub(p, q), l = roll(V(v.x * c - v.z * s, v.y, v.x * s + v.z * c), Math.cos(a), Math.sin(a)); return add(q, turnY(l, c, s)); }, o = Object.assign({}, J), n = J.neck; for (const k of ['spine', 'mid', 'neck', 'chest', ...SD.flatMap(S => ['sh', 'elbow', 'wrist', 'tip', 'palm'].map(j => j + S))]) o[k] = r(J[k], O, t.trunk / DEG); o.head = add(o.neck, sub(r(J.head, n, t.head / DEG), n)); o.nose = add(o.neck, sub(r(J.nose, n, t.head / DEG), n)); return o; }
  const seen = (J, f, mirror) => { const c = Math.cos(f), s = Math.sin(f), o = {}; for (const k in J) if (J[k] && J[k].x !== undefined) { const x = (J[k].x - J.pelvis.x) * c - (J[k].z - J.pelvis.z) * s; o[mirror ? k.replace(/[LR]$/, q => q === 'L' ? 'R' : 'L') : k] = V(mirror ? -x : x, J[k].y, (J[k].x - J.pelvis.x) * s + (J[k].z - J.pelvis.z) * c); } return o; };
  const apart = (a, b) => { const e = Object.keys(a).map(k => [len(sub(a[k], b[k])) * 100, k]); return { mean: M.mean(e.map(x => x[0])), most: Math.max(...e.map(x => x[0])), at: e.sort((x, y) => y[0] - x[0])[0][1] }; };

  /* 1. THE STRIDES */
  const STRIDES = [], LEFT_OUT = [];
  (() => { for (const id of CLIPS) {
    const T = Tr.clip(id), st = M.steps(T), land = st.filter(s => !s.open), fa = T[land[0].i0].pelvis, fb = T[land[land.length - 1].i0].pelvis, way = Math.atan2(fb.x - fa.x, fb.z - fa.z);
    const two = Math.min(...land.slice(1).map((s, i) => apart(seen(T[land[i].i0], way), seen(T[s.i0], way, true)).mean));   // how far two steps of this jog are from each other: one landing against the next, seen in a mirror
    for (let k = 0; k + 2 < land.length; k++) {
      const i0 = land[k].i0, i1 = land[k + 2].i0, n = i1 - i0, A = T[i0].pelvis, Z = T[i1].pelvis, dist = Math.hypot(Z.x - A.x, Z.z - A.z), f = Math.atan2(Z.x - A.x, Z.z - A.z), gap = apart(seen(T[i0], f), seen(T[i1], f)), v = dist / n * 120, seg = T.slice(i0, i1), mx = M.mean(seg.map((J, q) => J.pelvis.x - Math.sin(f) * dist * q / n)), mz = M.mean(seg.map((J, q) => J.pelvis.z - Math.cos(f) * dist * q / n));
      const yaw = (l, r) => wrap(Math.atan2(-(l.z - r.z), l.x - r.x) - f) * DEG, B = Array.from({ length: n + 1 }, (_, q) => bones(T[i0 + q], f, mx + Math.sin(f) * dist * q / n, mz + Math.cos(f) * dist * q / n)), side = (b, k) => Math.atan2(b[k].x, b[k].y) * DEG, tr = b => add(add(b.spine, b.mid), b.neck);
      const s = { id, from: i0, to: i1, n, v, rate: 240 / n, step: dist / 2, gap, two, lean: M.mean(B.map(b => Math.atan2(tr(b).x, tr(b).y) * DEG)), turn: M.mean(seg.map(J => (yaw(J.hipL, J.hipR) + yaw(J.shL, J.shR)) / 2)), head: M.mean(B.map(b => side(b, 'headV'))), first: land[k].s, B, ev: [0, land[k].i1 - i0, land[k + 1].i0 - i0, Math.min(land[k + 1].i1, T.length) - i0, n] };
      const why = gap.mean > two ? 'its ends are ' + gap.mean.toFixed(1) + ' cm apart, two steps of that jog only ' + two.toFixed(1) : Math.abs(s.turn) > 5 ? 'he turns ' + s.turn.toFixed(0) + '° to one side' : ''; if (why) { s.why = why; LEFT_OUT.push(s); } else STRIDES.push(s);
    } }
    // person 16's tilt: one fixed turn for all his strides, trunk and head
    for (const p in TILT) { const mine = STRIDES.filter(s => s.id.split('_')[0] === p), t = M.mean(mine.map(s => s.lean)) / DEG, h = M.mean(mine.map(s => s.head)) / DEG; TILT[p] = { trunk: -t * DEG, head: -h * DEG };
      for (const s of mine) { s.leanWas = s.lean; s.lean -= t * DEG; for (const b of s.B) { const c = Math.cos(-t), sn = Math.sin(-t), hc = Math.cos(-h), hs = Math.sin(-h); for (const k of [...TRUNK, ...SD.flatMap(S => ARM.map(a => a + S))]) b[k] = roll(b[k], c, sn); b.headV = roll(b.headV, hc, hs); b.noseV = roll(b.noseV, hc, hs); } } }
    for (const s of STRIDES) {   // the join: what the ends differ by, spread over the stride; a foot's over its own swing
      const { B, n, ev } = s, a = B[0], z = B[n], other = s.first === 'L' ? 'R' : 'L'; const lift = { [s.first]: ev[1], [other]: ev[3] };
      const d = Object.fromEntries(KEYS.map(k => [k, sub(z[k], a[k])]));
      for (const S of SD) { const c0 = lift[S], c1 = S === s.first ? n : n + ev[2]; d['w' + S] = q => S === s.first ? ease(c0, c1, q) : q < ev[2] ? ease(c0 - n, ev[2], q) - 1 : q >= c0 ? ease(c0, n + ev[2], q) : 0; }
      s.F = Array.from({ length: n }, (_, q) => { const o = {}; for (const k of KEYS) o[k] = add(B[q][k], d[k], /^toe/.test(k) ? -d['w' + k.slice(-1)](q) : 0.5 - q / n); return o; });
      // a leg that is nearly straight does not say which way its knee points (the sideways part is under 4 cm, a few of them the recording's own noise): there the way is taken from the pictures before and after
      for (const S of SD) { const K = 'kp' + S, good = s.F.map(o => len(o[K]) > 0.04), at = d => q => { for (let i = 1; i < n; i++) if (good[(q + d * i + n * i) % n]) return i; return 0; }; const F0 = s.F.map(o => o[K]); s.F.forEach((o, q) => { if (good[q]) return; const a = at(-1)(q), b = at(1)(q), A = long(F0[(q - a + n) % n], 1), Z = long(F0[(q + b) % n], 1); o[K] = long(add(V(A.x * b, A.y * b, A.z * b), Z, a), 0.04); }); }
      const P = 1 / 4, half = s.first === 'L' ? 0 : 0.5; s.at = u => { let w = u - half; w -= Math.floor(w); const i = Math.min(3, Math.floor(w / P)), r = (w - i * P) / P; return ev[i] + r * (ev[i + 1] - ev[i]); }; s.slope = u => { let w = u - half; w -= Math.floor(w); const i = Math.min(3, Math.floor(w / P)); return (ev[i + 1] - ev[i]) / P; };
      delete s.B;
    } })();
  const frame = (s, u, k) => { const q = s.at(u) % s.n, i = Math.floor(q), r = q - i, a = s.F[i][k], b = s.F[(i + 1) % s.n][k]; return V(a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r, a.z + (b.z - a.z) * r); };
  const blend = (w, u, k) => { let o = V(0, 0, 0); for (let i = 0; i < w.length; i++) if (w[i] > 1e-6) o = add(o, frame(STRIDES[i], u, k), w[i]); return o; };
  // the five clips: how step rate and step length share a change of speed (rate ~ speed^SHARE), and the least and most of each
  const ALL = [...STRIDES, ...LEFT_OUT], SHARE = (() => { const x = ALL.map(s => Math.log(s.v)), y = ALL.map(s => Math.log(s.rate)), a = M.mean(x), b = M.mean(y); return x.reduce((t, q, i) => t + (q - a) * (y[i] - b), 0) / x.reduce((t, q) => t + (q - a) ** 2, 0); })();
  const RANGE = { rate: [Math.min(...ALL.map(s => s.rate)), Math.max(...ALL.map(s => s.rate))], step: [Math.min(...ALL.map(s => s.step)), Math.max(...ALL.map(s => s.step))] }, SLOW = Math.min(...STRIDES.map(s => s.v)), FAST = Math.max(...ALL.map(s => s.v));
  // the step rate of the five clips at any speed (a line through them, by powers)
  const LINE = v => Math.exp(M.mean(ALL.map(s => Math.log(s.rate))) + SHARE * (Math.log(v) - M.mean(ALL.map(s => Math.log(s.v)))));
  const mixOf = w => { let t = 0, d = 0; w.forEach((x, i) => { t += x * STRIDES[i].n; d += x * STRIDES[i].v * STRIDES[i].n; }); return { v: d / t, rate: 240 / t, step: d / 240 }; };

  /* 3. WHICH STRIDE, picked at a landing: every one alone, and pairs of the same person in quarters (two people's arms and shoulders mixed swing less than either's), whose own speed is near his; one of them by lot, not one of the last two */
  const NEAR = 0.08, HALF = 0.5;   // persons 16 and 09 hold their heads 9 degrees apart: from one landing to the next he goes at most half way from the one to the other, or his head would bob
  const LEAST = 17.5;   // a mix whose shoulders turn less against the hips than in any of his jogs (18 degrees) is a flat average of two men: not used. A stride alone is as recorded, whatever it does
  const twistOf = w => { const t = Array.from({ length: 60 }, (_, i) => { const c = blend(w, i / 60, 'cl'), h = blend(w, i / 60, 'hl'); return wrap(Math.atan2(-c.z, c.x) - Math.atan2(-h.z, h.x)) * DEG; }); return Math.max(...t) - Math.min(...t); };
  const MIXES = (() => { const o = [], N = STRIDES.length; for (let i = 0; i < N; i++) { o.push([[i, 1]]); for (let j = i + 1; j < N; j++) if (STRIDES[i].id.split('_')[0] === STRIDES[j].id.split('_')[0] || Math.abs(STRIDES[i].v - STRIDES[j].v) < 0.7) for (const q of [0.25, 0.5, 0.75]) o.push([[i, q], [j, 1 - q]]); } return o.map((p, id) => { const w = new Array(N).fill(0); for (const [i, q] of p) w[i] += q; return Object.assign({ id, w, twist: twistOf(w) }, mixOf(w)); }).filter(x => x.w.includes(1) || x.twist > LEAST).map((x, id) => Object.assign(x, { id })); })();
  function pick(m, v) {
    const u = clamp(v, SLOW, FAST), all = MIXES.filter(x => { const k = u / x.v, r = x.rate * Math.pow(k, SHARE), l = x.step * Math.pow(k, 1 - SHARE); return Math.abs(Math.log(k)) < NEAR && r > RANGE.rate[0] * 0.98 && r < RANGE.rate[1] * 1.02 && l > RANGE.step[0] * 0.98 && l < RANGE.step[1] * 1.02; });
    const man = w => w.reduce((t, x, i) => t + (STRIDES[i].id.startsWith('09') ? x : 0), 0), ok = m.picks ? all.filter(x => Math.abs(man(x.w) - man(m.w)) <= HALF) : all, one = ok.filter(x => x.w.includes(1)); let c = (one.length > 2 ? one : ok).filter(x => !m.last.includes(x.id)); if (!c.length) c = ok.length ? ok : [MIXES.slice().sort((a, b) => Math.abs(Math.log(u / a.v)) - Math.abs(Math.log(u / b.v)))[0]];
    m.seed = m.seed * 16807 % 2147483647; const x = c[m.seed % c.length]; m.last = [x.id, m.last[0]]; m.from = m.w.slice(); m.to = x.w; m.picks++;
  }
  // 6. NOT MADE YET: standing is one picture of a man about to start (102_32), his feet level
  const STAND = (() => { const J = Tr.clip('102_32')[14], f = Math.atan2(-(J.hipL.z - J.hipR.z), J.hipL.x - J.hipR.x), b = bones(J, f, J.pelvis.x, J.pelvis.z); for (const S of SD) b['toe' + S].y = D.pad; return b; })();

  /* EVERY STEP */
  function pose(B, dt) {
    const v = Math.hypot(B.vx, B.vz); let m = B.rm;
    if (!m) { m = B.rm = { u: 0.05, w: STRIDES.map((_, i) => i ? 0 : 1), last: [], seed: B.lot || 4711, picks: 0, go: v > 1 ? 1 : 0, h: v > 0.5 ? Math.atan2(B.vx, B.vz) : B.yaw, turn: 0, lean: 0, leanV: 0, vs: v, way: 0, ways: [0], feet: {}, gave: { n: 0, most: 0, heel: 0 }, t: 0 }; m.from = m.to = m.w; pick(m, v); m.w = m.from = m.to; for (const S of SD) m.feet[S] = { down: false, off: V(0, 0, 0) }; }
    m.t += dt;
    // the way he goes: his path's while he moves, the body's facing when he hardly does
    const k0 = ease(0.4, 1.4, v), vy = v > 0.05 ? Math.atan2(B.vx, B.vz) : B.yaw, h = B.yaw + wrap(vy - B.yaw) * k0, om = clamp(wrap(h - m.h) / dt, -8, 8); m.h = h; m.turn += (om - m.turn) * (1 - Math.exp(-dt / 0.06));
    // the lean: the rule was measured over whole strides (lean-fit.js), so what counts is how far he has turned in the last stride (0.7 s), and no more than he is turning now: when the turn is over, so is the lean. A quick change of direction is no long curve (CJ 23 Dec: "tilts 45 degrees immediately")
    m.way += om * dt; m.ways.push(m.way); const back = Math.min(m.ways.length - 1, Math.round(LEANOVER * 120)); if (m.ways.length > 400) m.ways.splice(0, 200); const all = (m.way - m.ways[m.ways.length - 1 - back]) / LEANOVER, ask = Math.atan(v * (all * m.turn > 0 ? Math.sign(all) * Math.min(Math.abs(all), Math.abs(m.turn)) : 0) / G), W = 14; m.leanV += (W * W * (ask - m.lean) - 2 * W * m.leanV) * dt; m.lean += m.leanV * dt;
    const bend = v > 0.6 ? clamp(m.turn / v, -0.8, 0.8) : 0;
    m.go += clamp(ease(0.25, 2, v) - m.go, -dt / 0.25, dt / 0.25);
    // 2, 3. the clock
    const half = m.u < 0.5 ? m.u * 2 : m.u * 2 - 1, r = ease(0, 1, half); m.w = m.from.map((a, i) => a + (m.to[i] - a) * r);
    let secs = 0, dist = 0, full = 0; m.w.forEach((x, i) => { const s = STRIDES[i], q = s.slope(m.u) / 120; secs += x * q; dist += x * s.v * q; full += x * s.n / 120; });
    const mv = dist / secs, k = v / mv, own = Math.pow(Math.max(k, 1e-6), SHARE), to = LINE(Math.max(v, 0.5)) * full / 2 / own, kR = own * clamp(to, 0.98, 1.02), kL = Math.max(k, 1e-6) / kR, a = m.go; m.k = k;
    const far = SD.some(S => { const f = m.feet[S]; return !f.down || Math.hypot(f.off.x, f.off.z) > 0.09; }), rate = Math.max(kR, v < 0.6 && far ? 0.9 : 0), was = m.u; let u = was + rate / secs * dt; if (v < 0.05 && !far) u = was;
    const landed = {}, lifted = {}; if (was < 0.5 && u >= 0.5) landed.R = true; if (u >= 1) { u -= 1; landed.L = true; } if (was < 0.25 && u >= 0.25) lifted.L = true; if (was < 0.75 && was >= 0.5 && u >= 0.75) lifted.R = true; m.u = u;
    if (landed.L || landed.R) { m.w = m.to.slice(); pick(m, v); }
    // the bones at this moment
    const g = k => { const b = blend(m.w, m.u, k); return a > 0.999 ? b : add(V(STAND[k].x * (1 - a), STAND[k].y * (1 - a), STAND[k].z * (1 - a)), b, a); };
    const ch = Math.cos(h), sh = Math.sin(h), place = (x, z) => { const q = bend * z, f = Math.abs(bend) < 1e-4 ? z : Math.sin(q) / bend, l = (Math.abs(bend) < 1e-4 ? 0 : (1 - Math.cos(q)) / bend) + x * Math.cos(q), fz = f - x * Math.sin(q); return V(B.x + l * ch + fz * sh, 0, B.z - l * sh + fz * ch); };   // a spot beside his path, the path bent as he is turning
    const J = { D, headR: D.headR, falls: [], feet: {} }, up = (b, share) => { const t = share * m.lean; return turnY(roll(b, Math.cos(t), Math.sin(t)), ch, sh); }, out = Math.sin(LEAN.legs * m.lean);
    const p = g('pel'), P0 = turnY(V(p.x, 0, p.z), ch, sh); J.pelvis = V(B.x + P0.x, p.y - (1 - Math.cos(LEAN.legs * m.lean)) * p.y + (B.y || 0), B.z + P0.z);
    const bone = (k, l, share) => up(long(g(k), l), share), T = LEAN.trunk; J.spine = add(J.pelvis, bone('spine', D.spineB, T)); J.mid = add(J.spine, bone('mid', D.lumbar, T)); J.neck = add(J.mid, bone('neck', D.thor, T)); J.chest = add(J.mid, up(g('chest'), T)); J.head = add(J.neck, up(g('headV'), LEAN.head)); J.nose = add(J.head, up(g('noseV'), LEAN.head));
    const cl = bone('cl', 1, T), hl = bone('hl', 1, LEAN.hips); J.chestLeft = cl; J.hipLeft = hl; J.hipYaw = Math.atan2(-hl.z, hl.x);
    m.gaveNow = false;
    for (const S of SD) { const sg = S === 'L' ? 1 : -1, f = m.feet[S], hip = add(J.pelvis, hl, sg * D.hipW); J['sh' + S] = add(J.chest, cl, sg * D.shW); J['elbow' + S] = add(J['sh' + S], bone('ua' + S, D.ua, T)); J['wrist' + S] = add(J['elbow' + S], bone('fa' + S, D.fa, T)); const hd = bone('hd' + S, D.hand, T); J['tip' + S] = add(J['wrist' + S], hd); J['palm' + S] = add(J['wrist' + S], hd, 0.5);
      // 4. the foot: where the recording has it beside his path; planted, where it came down plus the recorded slide
      const rel = g('toe' + S), z = rel.z * (a * kL + 1 - a), spot = place(rel.x - out * (0.93 + D.pad - rel.y), z), turned = h + bend * z, ph = S === 'L' ? m.u : (m.u + 0.5) % 1, on = ph < 0.25;
      const slide = q => { let o = V(0, 0, 0); m.w.forEach((x, i) => { if (x < 1e-6) return; const s = STRIDES[i], u0 = S === 'L' ? 0 : 0.5, now = frame(s, m.u, 'toe' + S), at0 = frame(s, u0, 'toe' + S), run = (s.at(u0 + ph) - s.at(u0) + s.n) % s.n / 120 * s.v; o = add(o, V(now.x - at0.x, 0, now.z - at0.z + run), x); }); return o; };
      if (on && !f.down) { f.down = true; f.h = f.yaw === undefined ? turned : f.yaw; f.x = f.wx === undefined ? spot.x : spot.x + f.off.x; f.z = f.wz === undefined ? spot.z : spot.z + f.off.z; f.x0 = slide(); f.fall = true; }
      let wx, wz, yaw;
      if (on) { const s = slide(), q = turnY(V((s.x - f.x0.x) * a, 0, (s.z - f.x0.z) * a), Math.cos(f.h), Math.sin(f.h)); wx = f.x + q.x; wz = f.z + q.z; yaw = f.h; f.off = V(wx - spot.x, 0, wz - spot.z); f.oy = wrap(yaw - turned); }
      else { if (f.down) { f.down = false; f.o0 = f.off; f.y0 = f.oy; } const e = 1 - ease(0.25, 1, ph), o = f.o0 || V(0, 0, 0); f.off = V(o.x * e, 0, o.z * e); wx = spot.x + f.off.x; wz = spot.z + f.off.z; yaw = turned + (f.y0 || 0) * e; }
      f.wx = wx; f.wz = wz; f.yaw = yaw;
      let y = D.pad + (rel.y - D.pad) * Math.cos(LEAN.legs * m.lean); if (!on && a < 0.999) y += (1 - a) * 0.07 * Math.sin(Math.PI * (ph - 0.25) / 0.75) * clamp(len(f.o0 || f.off) / 0.15, 0, 1);   // stepping into the stance: not made yet
      const cy = Math.cos(yaw), sy = Math.sin(yaw), fv = (k, l) => turnY(long(g(k + S), l), cy, sy), AL = Math.hypot(D.ball, D.up); let toe = V(wx, y + (B.y || 0), wz), an = fv('ank', AL), he = fv('heel', D.ball + D.heel), ti = fv('tip', D.toe); let ank = add(toe, an); const most = D.leg * 0.9995;
      const L0 = len(sub(ank, hip)), S0 = D.leg * 0.98, want = L0 < S0 ? L0 : S0 + (most - S0) * (1 - Math.exp(-(L0 - S0) / (most - S0)));   // the last 2 in 100 of a leg are used up gently, so that the knee does not snap straight
      if (L0 - want > 0.0005) {   // the heel comes up over the ball of the foot, as far as 15 degrees; after that the foot gives way
        const q = sub(hip, toe), ax = long(V(an.y * q.z - an.z * q.y, an.z * q.x - an.x * q.z, an.x * q.y - an.y * q.x), 1), spin = (b, t) => { const c = Math.cos(t), s = Math.sin(t), d = dot(ax, b) * (1 - c); return V(b.x * c + (ax.y * b.z - ax.z * b.y) * s + ax.x * d, b.y * c + (ax.z * b.x - ax.x * b.z) * s + ax.y * d, b.z * c + (ax.x * b.y - ax.y * b.x) * s + ax.z * d); }; let t = 0; while (t < 0.26 && len(sub(add(toe, spin(an, t)), hip)) > want) t += 0.002; an = spin(an, t); he = spin(he, t); ank = add(toe, an); m.gave.heel = Math.max(m.gave.heel, t * DEG);
        const d = sub(ank, hip), L = len(d); if (L > most) { const pull = add(add(hip, d, most / L), ank, -1); toe = add(toe, pull); ank = add(ank, pull); if (on) { m.gave.n++; m.gaveNow = true; m.gave.most = Math.max(m.gave.most, L - most); } } }
      J['toe' + S] = toe; J['ankle' + S] = ank; J['heel' + S] = add(toe, he); J['tiptoe' + S] = add(toe, ti); J['hip' + S] = hip;
      const d = sub(ank, hip), L = Math.max(0.2, Math.min(len(d), most)), n = long(d, 1), cs = clamp((D.thigh * D.thigh + L * L - D.shin * D.shin) / (2 * D.thigh * L), -1, 1); let kp = up(g('kp' + S), LEAN.legs); kp = add(kp, n, -dot(kp, n)); if (len(kp) < 1e-4) { kp = V(sh, 0, ch); kp = add(kp, n, -dot(kp, n)); } J['knee' + S] = add(add(hip, n, D.thigh * cs), long(kp, 1), D.thigh * Math.sqrt(1 - cs * cs));
      const fy = Math.atan2(toe.x - J['heel' + S].x, toe.z - J['heel' + S].z); J.feet[sg] = { s: sg, st: on ? 'plant' : 'swing', yaw: fy, toe: 0 };
      if (f.fall) { f.fall = false; J.falls.push({ s: sg, x: toe.x, z: toe.z, yaw: fy }); } }
    return J;
  }
  return { pose, straighten, STRIDES, LEFT_OUT, TILT, LEAN, SHARE, RANGE, MIXES, frame, D, KEYS };
})();
if (typeof module !== 'undefined') module.exports = RealMan;
