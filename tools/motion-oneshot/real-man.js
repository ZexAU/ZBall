// real-man.js: the real player under your stick: his jog (M190), start, stop, turn round and stand (M191). body.js moves the body as before; this file draws the man on it from the recordings CJ picked for a jog.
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
//   6. A start, a stop, the turn round and the stand are whole recordings (real-cuts.js), cut at their landings. His own steps carry the body then (drive, called by body.js); in the jog the game's body moves as before.
//   7. CJ's rule for a step (FEEL, sliders on the page): in the first 25% of a step a change of the stick counts at once; after that the step goes on, at 70% the next move is picked by the stick as it is then (choose:
//      the landing of the foot that is on its way whose speed and picture are nearest his), the blend into it begins there, 1.2 times as fast, and ends at its landing. Bending his run by under 30 degrees and pushing more or less are free.
//      With both feet down and hardly moving he can do anything at once. A blend too short to be more than a jump (SHORT) waits for the first moment of the next step.
//   8. A bend in the jog starts off the outside foot, which comes down as far out as he will lean; the last foot in it comes down as if it were over (drive, "grip"; pose, "wide"). That is what keeps a flicked stick from crossing his feet.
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
  /* 6. STARTS, STOPS, THE TURN ROUND AND THE STAND (M191; real-cuts.js) */
  const FEEL = { moment: 0.25, commit: 0.7, hurry: 1.2, atOnce: false, start: 7, brake: 6, turn: 2.5 };   // CJ's rule for a step (docs/DECISIONS.md, "The new body"), first values are guesses; start: how hard he gets going (m/s2, CJ 21 Dec), brake: how hard he stops, turn: how many times faster than recorded he turns over his feet (CJ 23 Dec 15:18: "he looks like he's being really polite at a restaurant", "much much faster")
  const C = (node ? require('./real-cuts.js') : RealCuts).make({ bones, fix: t => { const T = TILT[t.id.split('_')[0]]; if (!T) return; const a = T.trunk / DEG, h = T.head / DEG, c = Math.cos(a), s = Math.sin(a), hc = Math.cos(h), hs = Math.sin(h); for (const b of t.F) { for (const k of [...TRUNK, ...SD.flatMap(S => ARM.map(x => x + S))]) b[k] = roll(b[k], c, s); b.headV = roll(b.headV, hc, hs); b.noseV = roll(b.noseV, hc, hs); } } });
  // TUNE, found by sweeps over flicked sticks (go-check.js 2 and 3): long, stretch: how much longer than recorded a step may get;  over, gain: how fast his body goes back over his feet;  inner: the grip (m/s2) a bend has off the inside foot;  wide, ends, win: 8. above;
  // sharp: more than this off his way a slow man turns round over his feet;  soon: what a second of a longer stop costs in the choice, twist: a degree of shoulder, brakeFirst: a braking step before a turn (all in cm of picture);  up: how near his speed a start must be to end in the jog;  lot: choices this close are drawn by lot;  cadence, kin, tsoon: he brakes into a turn in two long steps, not four short ones (CJ 23 Dec 15:34: "dainty little steps"): the braking steps no more than cadence times as fast, up to kin times as long, the turn's later landings first;  letgo, hop: a planted foot his leg is this far (m) from reaching is taken up and set down again under him, in this many seconds;  refit: a start or turn follows how far the stick is pushed within about this many seconds;  tbrake, tpush: brake and start in a turn over the sliders';  slow, snap: under this speed a new way in a turn begins from the feet he has, in this many seconds
  const STAND = C.stands[0].F[0], STILL = 0.35, SHARP = 60 / DEG, BEND = 30 / DEG, RUNS = 2.2, FREE = 0.22, SETTLE = 0.3, MOST = 3.4, SHORT = 0.07, TUNE = { long: 1.4, over: 1, gain: 5, exit: 140, inner: 3, wide: 0.5, ends: 1, win: 30, sharp: 0.5, soon: 10, twist: 1, brakeFirst: 1000, stretch: 1.25, push: 1, run: 0, slowest: 1, up: 1, lot: 4, tbrake: 1.5, tpush: 1.3, slow: 2.2, snap: 0.1, tsoon: 80, kin: 2.1, cadence: 1.3, letgo: 0.04, hop: 0.16, refit: 0.08 };   // TUNE.long: a step of his turn gets no longer than this over the recorded one; he gets to a higher speed with the next. STILL: under this speed, with both feet down, he can do anything at once. SHARP: more than this off his way is a sharp turn. BEND: less than this is steering, free as ever. RUNS: from this speed on he jogs. MOST: the fastest the real one turns (143_42, 197 degrees a second). SHORT: a blend shorter than this is a jump; so late in a short step the change waits for the first moment of the next. FREE, SETTLE: seconds from the stand into a move, and back
  const top = t => Math.max(...t.vz), acc = (t, a, b) => { const v = t.vz, i = v.findIndex((x, q) => q >= a && x > 0.8), j = v.findIndex((x, q) => q > i && x > 0.75 * Math.max(...v.slice(a, b))); return (v[j] - v[i]) / (j - i) * 120; };
  for (const t of C.starts) { t.ref = M.mean(t.land.slice(1).map(l => t.vz[l.q])); t.acc = acc(t, 0, t.n); }
  for (const t of C.stops) { t.stop = t.vz.findIndex(x => x < 0.6); const v = t.vz, hi = v[t.land[0].q], i = v.findIndex(x => x < 0.85 * hi), j = v.findIndex(x => x < 0.25 * hi); t.acc = (v[i] - v[j]) / (j - i) * 120; }
  for (const t of C.turns) { t.mid = t.v.findIndex((_, q) => Math.abs(t.h[q]) > 80 / DEG); t.set = t.land.filter(l => l.q < t.mid).pop().q; const out = t.land.filter(l => l.q > t.mid); t.ref = t.vz[out[2].q]; t.acc = acc(t, t.mid, t.n); const a = t.land[0].q, b = t.vz.findIndex((x, q) => q > a && x < 1); t.brk = (t.vz[a] - t.vz[b]) / (b - a) * 120; }
  const lerp = (a, b, r) => V(a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r, a.z + (b.z - a.z) * r), at = (F, q, k) => { const i = clamp(Math.floor(q), 0, F.length - 1), j = Math.min(i + 1, F.length - 1), r = clamp(q - i, 0, 1); return lerp(F[i][k], F[j][k], r); };
  // a source: what draws him. { t: 'jog' } the strides above, { t: 'stand', q } the stand, { t: 'cut', c, q, k, kR, kL } a track at picture q, k: his speed over the recorded one, kR its rate, kL its length of step; { t: 'snap', b } the picture he was in, when a change comes in the middle of a blend
  const next = (c, q) => { const l = c.land.find(l => l.q > q + 1e-6); return l || null; }, last = (c, q) => { let o = null; for (const l of c.land) if (l.q <= q + 1e-6) o = l; return o; };
  const step = m => { const s = m.A; if (s.t === 'jog') { const h = m.u < 0.5 ? m.u * 2 : m.u * 2 - 1; return { p: h, s: m.u < 0.5 ? 'R' : 'L', left: (1 - h) / 2 / (m.du || 1) }; } if (s.t !== 'cut') return null; const n = next(s.c, s.q); if (!n) return null; const l = last(s.c, s.q), a = l ? l.q : s.c.lift ? s.c.lift.q : 0; return { p: clamp((s.q - a) / (n.q - a), 0, 1), s: n.s, left: (n.q - s.q) / 120 / s.kR }; };
  const bothDown = m => m.feet.L.down && m.feet.R.down;
  // how far two pictures of him are apart, cm: trunk, head, arms, and the feet
  const PICK = ['spine', 'neck', 'cl', 'hl', 'headV', 'uaL', 'uaR', 'faL', 'faR', 'toeL', 'toeR', 'pel'], gap = (a, b) => M.mean(PICK.map(k => len(sub(a(k), b(k))) * (k === 'cl' || k === 'hl' ? 20 : 100)));
  const startRate = s => clamp(Math.max(FEEL.start / (s.c.acc * s.k), s.k / TUNE.stretch), 0.85, 1.15);
  function source(t, q, v, V_, m) {   // a track entered at picture q by a man who goes at v and wants V_
    const vr = Math.max(t.vz[Math.min(t.n - 1, Math.round(q))], 0.15), s = { t: 'cut', c: t, q };
    if (t.kind === 'stops') { s.k = clamp(v / vr, 0.6, 1.5); s.kR = clamp(FEEL.brake / (t.acc * s.k), TUNE.slowest, 1.2); }
    else if (t.kind === 'starts') { s.k = V_ / t.ref; s.kR = startRate(s); }
    else { s.kin = clamp(v / vr, 0, TUNE.kin); s.k = V_ / t.ref; s.kR = s.kbr = clamp(TUNE.tbrake * FEEL.brake / (t.brk * Math.max(s.kin, 0.5)), 0.9, Math.max(1.2, Math.min(TUNE.cadence, FEEL.turn))); s.kout = clamp(FEEL.start / (t.acc * s.k), 0.85, 1.2); }
    s.kL = s.k / s.kR; return s;
  }
  const kindOf = s => s.t === 'cut' ? s.c.kind : s.t;
  // the bones of a source at this moment; a foot's place is made longer or shorter with his step
  function draw(m, s, q) {
    if (s.t === 'snap') return k => s.b[k]; if (s.t === 'stand') return k => at(C.stands[0].F, s.q, k);
    if (s.t === 'jog') { const a = m.go; return k => { const b = blend(m.w, q === undefined ? m.u : q, k), o = a > 0.999 ? b : lerp(STAND[k], b, a); return /^toe/.test(k) ? V(o.x, o.y, o.z * (a * (m.kL || 1) + 1 - a)) : o; }; }
    const p = q === undefined ? s.q : q, a = s.c.kind === 'stops' ? 1 : clamp(s.k / 0.7, 0, 1); return k => { let b = at(s.c.F, p, k); if (/^toe/.test(k)) b = V(b.x, b.y, b.z * (s.c.kind === 'turns' ? 1 : s.kL)); return a > 0.999 ? b : lerp(STAND[k], b, a); };
  }
  const yawOf = p => Math.atan2(-p.z, p.x);
  const jogAt = (m, u) => k => blend(m.to, u, k);
  /* WHAT COMES NEXT for the foot S that lands next (or has just landed): of all landings of that foot in the clips that do what the stick asks, the one whose speed and picture are nearest his */
  function choose(m, B, S, I) {
    const v = Math.hypot(B.vx, B.vz), way = v > 0.6 ? Math.atan2(B.vx, B.vz) : m.h, d = wrap(I.th - way); let set;
    const from = m.A.t === 'jog' ? jogAt(m, S === 'L' ? 0 : 0.5) : m.A.t === 'cut' ? (() => { const n = next(m.A.c, m.A.q); return draw(m, m.A, n && n.s === S ? n.q : m.A.q); })() : draw(m, m.A);
    if (!I.V) set = C.stops; else if (Math.abs(d) > (v > Math.min(RUNS, 0.7 * I.V) ? SHARP : TUNE.sharp)) set = v > 5 ? C.stops : C.turns; else if (v > Math.min(RUNS, 0.7 * I.V)) return { t: 'jog' }; else set = C.starts;
    // a turn round may begin with a braking step out of a stop, where the turn's own landing on that foot comes too late for his speed
    const list = set.map(t => [t, 0]); if (set === C.turns && v > 3) list.push(...C.stops.map(t => [t, TUNE.brakeFirst]));
    const all = []; for (const [t, more] of list) for (const l of t.land) { if (l.s !== S) continue; let vr = t.vz[l.q]; const turn = t.kind === 'turns', stop = t.kind === 'stops'; if (t.kind === 'starts') vr *= I.V / t.ref; if (turn && (l.q > t.mid || (Math.abs(d) < 2.8 && Math.sign(d) !== t.side * Math.sign(C.turns[0].h[C.turns[0].n - 1])))) continue; if (stop && I.V && vr < 2.4) continue;
      const k_ = Math.log(Math.max(v, 0.3) / Math.max(vr, 0.3)), c = more + 25 * Math.abs(k_) + gap(from, k => at(t.F, l.q, k)) + TUNE.twist * Math.abs(wrap(yawOf(from('cl')) - yawOf(at(t.F, l.q, 'cl')))) * DEG + (stop ? TUNE.soon * (t.stop - l.q) / 120 : turn ? TUNE.tsoon * (t.mid - l.q) / 120 : 0); all.push({ c, t, q: l.q }); }
    all.sort((a, b) => a.c - b.c); const near = all.filter(x => x.c < all[0].c + TUNE.lot); if (near.length > 1) m.seed = m.seed * 16807 % 2147483647; const best = near.length ? near[m.seed % near.length] : null;   // as good as the best: by lot, so that he does not do the same stop every time
    if (!best) return m.A.t === 'jog' ? { t: 'jog' } : null;
    const o = source(best.t, best.q, v, I.V || 1, m); o.ask = d; return o;
  }
  // from a stand (or as good as one): a start with the foot that is free, or the turn round from where both his feet are down
  function fromStand(m, B, I, quickly) {
    if (!I.V) return { t: 'stand', q: m.A.t === 'stand' ? m.A.q : 0 };
    const d = wrap(I.th - m.h), side = Math.abs(d) > 0.2 ? Math.sign(d) : 0, f = m.feet, c = Math.cos(m.h), s = Math.sin(m.h), z = S => (f[S].wx - B.x) * s + (f[S].wz - B.z) * c;
    if (Math.abs(d) > 0.9) { const t = C.turns.find(t => Math.sign(t.h[t.n - 1]) === Math.sign(d)), tot = Math.abs(t.h[t.n - 1]), both = t.foot.L.map((x, q) => x && t.foot.R[q] && q < t.mid + 24), a = both.indexOf(true), b = both.lastIndexOf(true); let q = b - (quickly ? 6 : 24); while (q > a && tot - Math.abs(t.h[q]) < Math.abs(d)) q--; const o = source(t, q, 0, I.V, m); o.kin = 0; o.free = true; return o; }
    const S = !f.L.down ? 'L' : !f.R.down ? 'R' : side ? (side > 0 ? 'L' : 'R') : z('L') < z('R') ? 'L' : 'R', all = C.starts.filter(t => t.lift.s === S).map(t => { const o = source(t, 0, 0, I.V, m); return { o, c: Math.abs(FEEL.start - t.acc * o.k * o.kR) }; }).sort((a, b) => a.c - b.c), o = all[0].o; o.q = f.L.down && f.R.down ? Math.max(0, o.c.lift.q - (quickly ? 0.1 : FREE) * 120 * o.kR) : o.c.lift.q + 2; return o;
  }
  // from here to there: secs long, and, if it leads to a landing (S), the new one is set back so that both land together
  function go(m, N, secs, land) {
    if (m.N) m.A = { t: 'snap', b: Object.fromEntries(KEYS.map(k => [k, m.seen[k]])), kind: 'snap' };
    if (N.t === 'jog') { if (land) { m.uTo = land === 'L' ? 1 : 0.5; m.u = m.uTo - Math.min(0.24, secs * LINE(Math.max(m.v, 1)) / 2); } m.go = ease(0.25, 2, m.v); m.picks = 0; pick(m, m.v); m.w = m.from = m.to; }
    else if (land && m.A.t === 'jog') m.uTo = land === 'L' ? 1 : 0.5;
    if (land && N.t === 'cut') { m.qTo = N.q; N.q = Math.max(0, N.q - secs * 120 * N.kR); }
    if (m.A.th === undefined) m.A.th = m.thA === undefined ? m.th : m.thA; N.th = undefined; m.aim = m.th; m.N = N; m.left = m.secs = secs; m.land = land || null; m.p0 = undefined; m.changes++;
  }
  const same = (m, S, I, B) => { const k = kindOf(m.A), v = m.v; if (k === 'stops') return !I.V || (Math.abs(wrap(I.th - Math.atan2(B.vx, B.vz))) > SHARP && v > 5); if (!I.V) return k === 'stand'; if (k === 'turns') return Math.abs(wrap(I.th - m.aim)) < SHARP; if (k === 'starts' || k === 'jog') return Math.abs(wrap(I.th - (v > 0.6 ? Math.atan2(B.vx, B.vz) : m.h))) < SHARP; return false; };
  // the end of a start or a turn: he jogs on from the first landing at which he is up to it
  const upTo = (m, s) => { const n = next(s.c, s.q); if (!n) return true; if (s.c.kind === 'turns' && n.q < s.c.mid + TUNE.exit) return false; return (s.c.vz[n.q] * s.k > (s.c.kind === 'turns' ? 0.82 : TUNE.up) * m.V && m.v > TUNE.run * m.V) || !next(s.c, n.q); };

  /* THE BODY UNDER HIS STEPS: called by body.js before it moves the body. Gives back the stick a jog may hear, or nothing when his steps have carried the body themselves */
  function drive(B, c, dt) {
    const m = B.rm, mg = Math.min(1, Math.hypot(c.x || 0, c.z || 0)), full = c.walk || (c.sprint ? 7 : 4.5) * (c.ball === false ? 1 : 0.9), V0 = mg * full, I = { V: V0 < 0.25 ? 0 : V0, th: V0 < 0.25 ? m.th : Math.atan2(c.x, c.z) }, F = FEEL; m.v = Math.hypot(B.vx, B.vz);
    const st = m.N ? null : step(m), free = bothDown(m) && m.v < STILL && (m.A.t !== 'cut' || !m.N), k = kindOf(m.N || m.A), jog = !m.N && m.A.t === 'jog';
    const steer = I.V && m.V && Math.abs(wrap(I.th - m.th)) < BEND; if (steer) { m.th = I.th; m.V = I.V; } if (!m.N && m.V && Math.abs(wrap(m.th - m.aim)) < BEND) m.aim = m.th;   // bending his run, pushing a little more or less: always free
    const changed = !steer && (!!I.V !== !!m.V || (I.V && Math.abs(wrap(I.th - m.th)) >= BEND));
    const take = () => { m.thA = m.th; m.V = I.V; m.th = I.th; };
    const lean = m.N && !m.land && bothDown(m) && kindOf(m.A) === 'stand' && 1 - m.left / m.secs < F.commit;   // from the stand his weight goes first: till that is 70% on its way he can still stay
    // in a turn he hears the stick all the time (CJ 23 Dec 15:18: "he has to circle at the same speed and wont start the new one until the repeated loop has finished"): more of the same turn, or a little less, is only a new place to look to; anything else starts now, from the feet he has
    if (changed && k === 'turns' && !(m.N && m.secs - m.left < 0.05)) {
      take(); const s = m.N || m.A, c_ = s.c, tot = c_.h[c_.n - 1], left = Math.abs(tot - c_.h[clamp(Math.round(s.q), 0, c_.n - 1)]), want = wrap(m.th - m.h), on = m.V && (Math.sign(want) === Math.sign(tot) || Math.abs(want) > 2.6) && Math.abs(want) < 1.7 * left + 0.2;
      if (on) m.aim = m.th;
      else if (m.v < TUNE.slow) { const N = fromStand(m, B, m, true); go(m, N, N.t === 'stand' ? 0.2 : TUNE.snap); }
      else { const e = step(m), S0 = e && e.p > 0.5 ? e.s : e ? (e.s === 'L' ? 'R' : 'L') : 'L', N = choose(m, B, S0, m); if (N && e) { if (N.t === 'jog') { if (e.p > 0.5) go(m, N, Math.max(0.05, e.left / F.hurry), S0); else { m.u = (S0 === 'L' ? 0 : 0.5) + e.p * 0.5; go(m, N, 0.09); } } else if (e.p > 0.5) go(m, N, Math.max(0.05, e.left / F.hurry), S0); else { const n = next(N.c, N.q), len_ = n ? n.q - N.q : 30; N.q += e.p * len_; go(m, N, Math.min(0.09, len_ / 120 / N.kR * (1 - e.p) * 0.9)); } } }
    }
    else if (bothDown(m) && (m.v < STILL || lean) && !m.land) { if (changed || (k === 'stand' && m.V)) { take(); const t = kindOf(m.N || m.A), N = fromStand(m, B, m); if (!(N.t === 'stand' && t === 'stand')) go(m, N, N.t === 'stand' ? SETTLE : FREE); } }
    else if (m.N && m.land && changed && m.N.t !== 'jog' && F.atOnce) { /* the blend runs on to its landing */ }
    else if (st) {
      const early = st.p <= (F.atOnce ? 0.55 : F.moment), was = m.p0 !== undefined && m.pS === st.s ? m.p0 : -1, room = st.left / F.hurry >= SHORT, late = st.p >= F.commit && was < F.commit && room;
      if (changed && early) {   // a change that counts at once: the step he has just begun becomes the first of the new move
        take(); const S0 = st.s === 'L' ? 'R' : 'L'; if (!same(m, st.s, m, B)) { const N = choose(m, B, S0, m); if (N && N.t === 'cut') { const n = next(N.c, N.q), len_ = n ? n.q - N.q : 30; N.q += st.p * len_; const all = len_ / 120 / N.kR; go(m, N, Math.min(all * (1 - st.p) * 0.9, Math.max(0.33, all) * (1 - F.commit) / F.hurry)); } else if (N && N.t === 'jog' && m.A.t !== 'jog') { m.u = (S0 === 'L' ? 0 : 0.5) + st.p * 0.5; go(m, N, Math.max(SHORT, (1 - F.commit) / LINE(Math.max(m.v, 1)) / F.hurry)); } }
      } else if (late || (changed && F.atOnce && room)) {   // the next move is picked by the stick as it is now
        take(); const s = m.A, on = same(m, st.s, m, B) && !(s.t === 'cut' && s.c.kind !== 'stops' && upTo(m, s)) && !(s.t === 'cut' && s.c.kind === 'stops' && m.V && m.v < 5);
        if (!on) { const N = choose(m, B, st.s, m); if (N) go(m, N, Math.max(0.03, st.left / F.hurry), st.s); }
      }
    }
    { const t = m.N || m.A; m.standin = t.t === 'cut' && t.c.kind === 'turns' && t.kin > 0.3 && Math.abs(t.ask) < 2.4; }
    m.p0 = st ? st.p : undefined; m.pS = st ? st.s : undefined;
    if (!m.N && m.A.t === 'cut' && !next(m.A.c, m.A.q) && m.A.q >= m.A.c.n - 1 - SETTLE * 120 * m.A.kR) go(m, { t: 'stand', q: 0 }, SETTLE);
    // a start or a turn goes as fast as the stick asks now, not as it asked in the first 1/120 s: a pad's stick takes about a tenth of a second to go all the way over, and he was left with the baby steps of its first touch (CJ 23 Dec 22:51)
    if (m.V) for (const s of [m.A, m.N]) if (s && s.t === 'cut' && s.c.kind !== 'stops') { const to = m.V / s.c.ref; if (Math.abs(to - s.k) < 1e-6) continue; s.k += (to - s.k) * Math.min(1, dt / TUNE.refit); if (s.c.kind === 'starts') s.kR = startRate(s); else s.kout = clamp(F.start / (s.c.acc * s.k), 0.85, 1.2); s.kL = s.k / s.kR; }
    // the body
    if (m.A.t === 'jog' && !m.N) {
      // a bend starts off the outside foot: on the inside one he can only bring his lean along, or the next foot would have to land across it. pend: how far he still has to turn
      const d = m.V && m.v > 1 ? wrap(m.th - Math.atan2(B.vx, B.vz)) : 0, side = Math.sign(d), last = m.u < 0.5 ? 'L' : 'R', outer = d > 0 ? 'R' : 'L'; m.pend = Math.abs(d) > 0.12 ? d : 0;
      const grip = TUNE.inner && m.pend && last !== outer ? clamp(G * Math.tan(Math.max(0, side * m.lean)) + TUNE.inner, 0, 10) : 10;
      return m.V ? { x: Math.sin(m.th), z: Math.cos(m.th), walk: m.V, ball: false, accel: F.start, free: true, grip } : { ball: false };
    }
    m.pend = 0;
    const w = m.N ? ease(0, 1, 1 - m.left / m.secs) : 0;
    const one = s => { if (s.t === 'stand') return { x: 0, z: 0, h: 0 }; if (s.t === 'snap') return { x: B.vx, z: B.vz, h: 0 }; if (s.t === 'jog') { const u = Math.max(0, m.v + clamp(m.V - m.v, -F.brake * 0.1, F.start * 0.1)), t = m.V ? m.th : m.h; return { x: Math.sin(t) * u, z: Math.cos(t) * u, h: 0 }; } const th = s.th === undefined ? m.th : s.th, c_ = s.c, i = clamp(Math.floor(s.q), 0, c_.n - 1), j = Math.min(i + 1, c_.n - 1), r = clamp(s.q - i, 0, 1), vx = c_.v[i].x + (c_.v[j].x - c_.v[i].x) * r, vz = c_.v[i].z + (c_.v[j].z - c_.v[i].z) * r; let k_ = s.k, dh = 0;
      if (c_.kind === 'turns') { const tot = c_.h[c_.n - 1], u = ease(0.15, 0.6, Math.abs(c_.h[i] / tot)); k_ = s.kin + (s.k - s.kin) * u; const left = tot - c_.h[i]; let want = wrap(th - m.h); if (Math.sign(want) !== Math.sign(tot) && Math.abs(want) > 2.4) want += Math.sign(tot) * 2 * Math.PI; const e = Math.abs(left) > 0.02 ? want / left : 0, slow = Math.max(0.6, Math.abs(e)); let R_ = clamp(FEEL.turn / slow, 0.6, 1.4 * FEEL.turn); if (s.kin > 0.3) R_ += (s.kbr - R_) * (1 - ease(0.1, 0.25, Math.abs(c_.h[i] / tot))); if (s.q > c_.mid) R_ += (s.kout - R_) * (1 - ease(0.1, 0.6, Math.abs(left))); if (s.q < c_.set) R_ = Math.min(R_, TUNE.cadence); s.kR += (R_ - s.kR) * Math.min(1, dt / 0.05); if (s.q > c_.mid) k_ = Math.min(k_, s.kR * TUNE.long); dh = Math.abs(left) > 0.02 ? (c_.h[j] - c_.h[i]) * 120 * s.kR * e : want * 8; { const top_ = MOST * Math.max(1, FEEL.turn); dh = clamp(dh, -top_, top_); } }
      else if (c_.kind === 'starts') dh = clamp(wrap(th - m.h) * 7, -MOST, MOST) * ease(c_.lift.q - 20, c_.lift.q + 10, s.q);
      const cs = Math.cos(m.h), sn = Math.sin(m.h); return { x: (vx * cs + vz * sn) * k_, z: (vz * cs - vx * sn) * k_, h: dh }; };
    // he stands over his feet as the recorded one does: where the feet that are down lie otherwise under him than in the recording, his body goes there (from a stand his feet are side by side, in the clip they are not)
    let ox = 0, oz = 0; if (m.A.t === 'cut' || (m.N && m.N.t === 'cut')) { const d = SD.filter(S => m.feet[S].down); for (const S of d) { ox += m.feet[S].off.x * TUNE.gain / d.length; oz += m.feet[S].off.z * TUNE.gain / d.length; } const l = Math.hypot(ox, oz), c_ = l > TUNE.over ? TUNE.over / l : 1, q = m.A.t !== 'cut' ? w : m.N && m.N.t !== 'cut' ? 1 - w : 1; ox *= c_ * q; oz *= c_ * q; }
    const a = one(m.A), b = m.N ? one(m.N) : a, tx = a.x + (b.x - a.x) * w + ox, tz = a.z + (b.z - a.z) * w + oz, ex = tx - B.vx, ez = tz - B.vz, el = Math.hypot(ex, ez), mx = (tx * tx + tz * tz > m.v * m.v ? Math.min(14, F.start * (kindOf(m.N || m.A) === 'turns' ? TUNE.tpush : TUNE.push)) : 14) * dt, kk = el > mx ? mx / el : 1; B.vx += ex * kk; B.vz += ez * kk; m.h += (a.h + (b.h - a.h) * w) * dt; B.x += B.vx * dt; B.z += B.vz * dt; B.yaw = m.h; return null;
  }

  /* EVERY STEP */
  // the clock of the jog: how fast it runs and how long its steps are at the speed v
  function clock(m, v) {
    let secs = 0, dist = 0, full = 0; m.w.forEach((x, i) => { const s = STRIDES[i], q = s.slope(m.u) / 120; secs += x * q; dist += x * s.v * q; full += x * s.n / 120; });
    const mv = dist / secs, k = v / mv, own = Math.pow(Math.max(k, 1e-6), SHARE), to = LINE(Math.max(v, 0.5)) * full / 2 / own, kR = own * clamp(to, 0.98, 1.02); m.kL = Math.max(k, 1e-6) / kR; m.k = k;
    const far = SD.some(S => { const f = m.feet[S]; return !f.down || Math.hypot(f.off.x, f.off.z) > 0.09; }), rate = Math.max(kR, v < 0.6 && far ? 0.9 : 0); m.du = v < 0.05 && !far ? 0 : rate / secs;
  }
  function pose(B, dt) {
    const v = Math.hypot(B.vx, B.vz); let m = B.rm;
    if (!m) { m = B.rm = { u: 0.05, w: STRIDES.map((_, i) => i ? 0 : 1), last: [], seed: B.lot || 4711, picks: 0, go: v > 1 ? 1 : 0, h: v > 0.5 ? Math.atan2(B.vx, B.vz) : B.yaw, turn: 0, lean: 0, leanV: 0, vs: v, way: 0, ways: [0], feet: {}, gave: { n: 0, most: 0, heel: 0 }, t: 0 }; m.from = m.to = m.w; pick(m, v); m.w = m.from = m.to; for (const S of SD) m.feet[S] = { down: false, off: V(0, 0, 0) };
      const run = v > 1; Object.assign(m, { A: run ? { t: 'jog' } : { t: 'stand', q: 0 }, N: null, V: run ? v : 0, th: m.h, aim: m.h, pend: 0, v, drive, seen: {}, changes: 0, hoff: 0, hp: m.h, left: 0, secs: 1 }); }
    m.t += dt; m.v = v;
    // 7. the clocks. In a blend that leads to a landing both sides reach it together
    let ended = null; if (m.N) { const f = Math.min(1, dt / m.left); for (const s of [m.A, m.N]) { if (s.t === 'stand') s.q = (s.q + dt * 120) % (C.stands[0].n - 1); else if (s.t === 'jog') { clock(m, v); if (m.land) m.u += (m.uTo - m.u) * f; else m.u = (m.u + m.du * dt) % 1; } else if (s.t === 'cut') { const n = m.land && (s === m.N ? { q: m.qTo } : next(s.c, s.q)); s.q = Math.min(s.c.n - 1, s.q + (n ? (n.q - s.q) * f : dt * 120 * s.kR)); } }
      m.left -= dt; if (m.left < 1e-6) { ended = m.N; m.A = m.N; m.N = null; if (m.A.t === 'jog') { m.u %= 1; m.hoff = 0; m.hp = undefined; if (m.land) { m.w = m.to.slice(); pick(m, v); } } m.p0 = undefined; } }
    else if (m.A.t === 'stand') m.A.q = (m.A.q + dt * 120) % (C.stands[0].n - 1); else if (m.A.t === 'cut') m.A.q = Math.min(m.A.c.n - 1, m.A.q + dt * 120 * m.A.kR);
    const jog = m.A.t === 'jog' && !m.N, w = m.N ? ease(0, 1, 1 - m.left / m.secs) : 0;
    // the way he goes: his path's while he jogs, the body's facing when he hardly moves; in a start, a stop and a turn what his steps have made of it (drive)
    let h = m.h, om = 0; if (jog) { const k0 = ease(0.4, 1.4, v), vy = v > 0.05 ? Math.atan2(B.vx, B.vz) : B.yaw, raw = B.yaw + wrap(vy - B.yaw) * k0; if (m.hp === undefined) { m.hoff = wrap(m.h - raw); m.hp = raw; } om = clamp(wrap(raw - m.hp) / dt, -8, 8); m.hp = raw; m.hoff *= Math.exp(-dt / 0.08); h = raw + m.hoff; m.h = h; } m.turn += (om - m.turn) * (1 - Math.exp(-dt / 0.06));
    // the lean: the rule was measured over whole strides (lean-fit.js), so what counts is how far he has turned in the last stride (0.7 s), and no more than he is turning now: when the turn is over, so is the lean. A quick change of direction is no long curve (CJ 23 Dec: "tilts 45 degrees immediately")
    m.way += om * dt; m.ways.push(m.way); const back = Math.min(m.ways.length - 1, Math.round(LEANOVER * 120)); if (m.ways.length > 400) m.ways.splice(0, 200); const all = (m.way - m.ways[m.ways.length - 1 - back]) / LEANOVER, ask = Math.atan(v * (all * m.turn > 0 ? Math.sign(all) * Math.min(Math.abs(all), Math.abs(m.turn)) : 0) / G), W = 14; m.leanV += (W * W * (ask - m.lean) - 2 * W * m.leanV) * dt; m.lean += m.leanV * dt;
    const bend = jog && v > 0.6 ? clamp(m.turn / v, -0.8, 0.8) : 0;
    if (m.A.t === 'jog' || (m.N && m.N.t === 'jog')) m.go += clamp(ease(0.25, 2, v) - m.go, -dt / 0.25, dt / 0.25);
    // 2, 3. the jog's clock
    if (m.A.t === 'jog' || (m.N && m.N.t === 'jog')) { const half = m.u < 0.5 ? m.u * 2 : m.u * 2 - 1, r = ease(0, 1, half); m.w = m.from.map((a, i) => a + (m.to[i] - a) * r); }
    if (jog && !ended) { clock(m, v); const was = m.u; let u = was + m.du * dt; const land = (was < 0.5 && u >= 0.5) || u >= 1; if (u >= 1) u -= 1; m.u = u; if (land) { m.w = m.to.slice(); pick(m, v); } }
    // the bones at this moment
    const gA = draw(m, m.A), gN = m.N && draw(m, m.N), sn = {}; for (const k of KEYS) sn[k] = gN ? lerp(gA(k), gN(k), w) : gA(k); m.seen = sn; const g = k => sn[k], gov = m.N && (w >= 0.5 || m.A.t === 'snap') ? m.N : m.A;
    const ch = Math.cos(h), sh = Math.sin(h), place = (x, z) => { const q = bend * z, f = Math.abs(bend) < 1e-4 ? z : Math.sin(q) / bend, l = (Math.abs(bend) < 1e-4 ? 0 : (1 - Math.cos(q)) / bend) + x * Math.cos(q), fz = f - x * Math.sin(q); return V(B.x + l * ch + fz * sh, 0, B.z - l * sh + fz * ch); };   // a spot beside his path, the path bent as he is turning
    const J = { D, headR: D.headR, falls: [], feet: {} }, up = (b, share) => { const t = share * m.lean; return turnY(roll(b, Math.cos(t), Math.sin(t)), ch, sh); }, out = Math.sin(LEAN.legs * m.lean);
    const p = g('pel'), P0 = turnY(V(p.x, 0, p.z), ch, sh); J.pelvis = V(B.x + P0.x, p.y - (1 - Math.cos(LEAN.legs * m.lean)) * p.y + (B.y || 0), B.z + P0.z);
    const bone = (k, l, share) => up(long(g(k), l), share), T = LEAN.trunk; J.spine = add(J.pelvis, bone('spine', D.spineB, T)); J.mid = add(J.spine, bone('mid', D.lumbar, T)); J.neck = add(J.mid, bone('neck', D.thor, T)); J.chest = add(J.mid, up(g('chest'), T)); J.head = add(J.neck, up(g('headV'), LEAN.head)); J.nose = add(J.head, up(g('noseV'), LEAN.head));
    const cl = bone('cl', 1, T), hl = bone('hl', 1, LEAN.hips); J.chestLeft = cl; J.hipLeft = hl; J.hipYaw = Math.atan2(-hl.z, hl.x);
    m.gaveNow = false;
    const ph_ = S => S === 'L' ? m.u : (m.u + 0.5) % 1; { m.ths = m.ths || []; const l = m.ths.length; m.ths.push(l ? m.ths[l - 1] + wrap(m.th - m.ths[l - 1]) : m.th); if (l > 300) m.ths.splice(0, 200); const k = Math.min(m.ths.length - 1, TUNE.win); m.rate = k ? (m.ths[m.ths.length - 1] - m.ths[m.ths.length - 1 - k]) / (k * dt) : 0; }   // rate: how fast the stick itself goes round, over a step
    const isOn = (s, S, f) => s.t === 'jog' ? (S === 'L' ? m.u : (m.u + 0.5) % 1) < 0.25 : s.t === 'stand' ? true : s.t === 'snap' ? f.down : s.c.foot[S][clamp(Math.round(s.q), 0, s.c.n - 1)];
    const until = (s, S) => { if (s.t === 'jog') { const ph = S === 'L' ? m.u : (m.u + 0.5) % 1; return (1 - ph) / Math.max(m.du, 0.3); } if (s.t !== 'cut') return 0.2; const q = clamp(Math.round(s.q), 0, s.c.n - 1), n = s.c.next[S][q]; return n === Infinity ? 0.2 : (n - s.q) / 120 / s.kR; };
    const track = (s, S) => { if (s.t !== 'cut') return null; const q = clamp(Math.round(s.q), 0, s.c.n - 1), tp = s.c.F[q]['tip' + S]; return { p: s.c.at[S][q], h: s.c.h[q], y: s.c.h[q] + Math.atan2(tp.x, tp.z) }; };   // where the recording has a planted foot, and which way it points
    for (const S of SD) { const sg = S === 'L' ? 1 : -1, f = m.feet[S], hip = add(J.pelvis, hl, sg * D.hipW); J['sh' + S] = add(J.chest, cl, sg * D.shW); J['elbow' + S] = add(J['sh' + S], bone('ua' + S, D.ua, T)); J['wrist' + S] = add(J['elbow' + S], bone('fa' + S, D.fa, T)); const hd = bone('hd' + S, D.hand, T); J['tip' + S] = add(J['wrist' + S], hd); J['palm' + S] = add(J['wrist' + S], hd, 0.5);
      // 4. the foot: where the recording has it beside his path; planted, where it came down plus the recorded slide
      // before a bend the outside foot comes down as far out as his lean will be when he is in it
      let wide = 0; if (jog && !f.down) { const lean_ = w_ => Math.sin(LEAN.legs * clamp(Math.atan(v * w_ / G), -0.45, 0.45)), si = Math.sign(sg * m.pend < 0 && m.pend ? m.pend : out), outer = sg * si < 0; wide = outer ? (m.pend ? si * Math.max(0, (lean_(m.pend * TUNE.wide / 0.35) - out) * si) : 0) : TUNE.ends ? si * Math.min(0, Math.max(0, lean_(m.rate + m.pend / 0.35) * si) - out * si) : 0; wide *= ease(0, 0.8, f.g === undefined ? clamp((ph_(S) - 0.25) / 0.75, 0, 1) : f.g); }
      f.wide = f.down ? 0 : (f.wide || 0) + (wide - (f.wide || 0)) * Math.min(1, dt / 0.04); const out_ = out + f.wide;
      const rel = g('toe' + S), z = rel.z, spot = place(rel.x - out_ * (0.93 + D.pad - rel.y), z), turned = h + bend * z, ph = S === 'L' ? m.u : (m.u + 0.5) % 1, on = !(f.loose = f.loose && f.loose + dt < TUNE.hop && isOn(gov, S, f) ? f.loose + dt : 0) && (f.down || m.N ? f.down && isOn(gov, S, f) : isOn(gov, S, f)), a = gov.t === 'jog' ? m.go : 1;
      const slide = q => { let o = V(0, 0, 0); m.w.forEach((x, i) => { if (x < 1e-6) return; const s = STRIDES[i], u0 = S === 'L' ? 0 : 0.5, now = frame(s, m.u, 'toe' + S), at0 = frame(s, u0, 'toe' + S), run = (s.at(u0 + ph) - s.at(u0) + s.n) % s.n / 120 * s.v; o = add(o, V(now.x - at0.x, 0, now.z - at0.z + run), x); }); return o; };
      const tr = track(gov, S), base = () => { f.src = gov; f.x = f.wx; f.z = f.wz; f.h = f.yaw; f.x0 = gov.t === 'jog' ? slide() : null; f.tr = tr; };
      if (on && !f.down) { f.down = true; f.yaw = f.yaw === undefined ? turned : f.yaw; f.wx = f.wx === undefined ? spot.x : spot.x + f.off.x; f.wz = f.wz === undefined ? spot.z : spot.z + f.off.z; base(); f.fall = true; f.clean = jog; }
      else if (on && f.src !== gov) { base(); f.clean = false; }
      let wx, wz, yaw;
      if (on) { let q = V(0, 0, 0); yaw = f.h; if (gov.t === 'jog') { const s = slide(); q = turnY(V((s.x - f.x0.x) * a, 0, (s.z - f.x0.z) * a), Math.cos(f.h), Math.sin(f.h)); } else if (tr && f.tr) { const t = f.h - f.tr.h; q = turnY(V(tr.p.x - f.tr.p.x, 0, tr.p.z - f.tr.p.z), Math.cos(t), Math.sin(t)); }
        if (!f.clean) { const tp = g('tip' + S), d = tr && f.tr2 && f.src === f.src2 ? wrap(tr.y - f.tr2.y) : 0; if (f.fy !== undefined && !f.fall) yaw = f.fy + d - Math.atan2(tp.x, tp.z); f.tr2 = tr; f.src2 = gov; }   // a planted foot points where it points, whichever recording draws the leg, and turns only as the recorded one does
        wx = f.x + q.x; wz = f.z + q.z; f.off = V(wx - spot.x, 0, wz - spot.z); f.oy = wrap(yaw - turned); }
      else { if (f.down) { f.down = false; f.o0 = f.off; f.y0 = f.oy; f.g = 0; } let e; if (jog && f.g === undefined) { e = 1 - ease(0.25, 1, ph); } else { const g_ = f.g || 0, on2 = m.N && isOn(m.N, S, f), tl = f.loose ? Math.max(dt, TUNE.hop - f.loose) : Math.max(dt, m.N && (m.land || on2) ? (S === m.land || on2 ? m.left : m.left + until(m.N, S)) : until(gov, S)); f.g = Math.min(1, g_ + (1 - g_) * dt / tl); e = 1 - ease(0, 1, f.g); }
        const o = f.o0 || V(0, 0, 0); f.off = V(o.x * e, 0, o.z * e); wx = spot.x + f.off.x; wz = spot.z + f.off.z; yaw = turned + (f.y0 || 0) * e; }
      f.wx = wx; f.wz = wz; f.yaw = yaw; { const tp = g('tip' + S); f.fy = yaw + Math.atan2(tp.x, tp.z); }
      let y = D.pad + (rel.y - D.pad) * Math.cos(LEAN.legs * m.lean);
      if (!on && jog && a < 0.999) y += (1 - a) * 0.07 * Math.sin(Math.PI * clamp((ph - 0.25) / 0.75, 0, 1)) * clamp(len(f.o0 || f.off) / 0.15, 0, 1);   // under 2 m/s the feet hardly leave the floor: not judged yet (M190)
      if (f.loose) y += 0.07 * Math.sin(Math.PI * clamp(f.loose / TUNE.hop, 0, 1));
      const cy = Math.cos(yaw), sy = Math.sin(yaw), fv = (k, l) => turnY(long(g(k + S), l), cy, sy), AL = Math.hypot(D.ball, D.up); let toe = V(wx, y + (B.y || 0), wz), an = fv('ank', AL), he = fv('heel', D.ball + D.heel), ti = fv('tip', D.toe); let ank = add(toe, an); const most = D.leg * 0.9995;
      const L0 = len(sub(ank, hip)), S0 = D.leg * 0.98, want = L0 < S0 ? L0 : S0 + (most - S0) * (1 - Math.exp(-(L0 - S0) / (most - S0)));   // the last 2 in 100 of a leg are used up gently, so that the knee does not snap straight
      if (L0 - want > 0.0005) {   // the heel comes up over the ball of the foot, as far as 15 degrees; after that the foot gives way
        const q = sub(hip, toe), ax = long(V(an.y * q.z - an.z * q.y, an.z * q.x - an.x * q.z, an.x * q.y - an.y * q.x), 1), spin = (b, t) => { const c = Math.cos(t), s = Math.sin(t), d = dot(ax, b) * (1 - c); return V(b.x * c + (ax.y * b.z - ax.z * b.y) * s + ax.x * d, b.y * c + (ax.z * b.x - ax.x * b.z) * s + ax.y * d, b.z * c + (ax.x * b.y - ax.y * b.x) * s + ax.z * d); }; let t = 0; while (t < 0.26 && len(sub(add(toe, spin(an, t)), hip)) > want) t += 0.002; an = spin(an, t); he = spin(he, t); ank = add(toe, an); m.gave.heel = Math.max(m.gave.heel, t * DEG);
        const d = sub(ank, hip), L = len(d); if (L > most) { const pull = add(add(hip, d, most / L), ank, -1); toe = add(toe, pull); ank = add(ank, pull); if (on) { m.gave.n++; m.gaveNow = true; m.gave.most = Math.max(m.gave.most, L - most); if (L - most > TUNE.letgo) f.loose = dt; }   // further than that he takes the foot up and sets it down again under him: a short step, not a drag
          } }
      J['toe' + S] = toe; J['ankle' + S] = ank; J['heel' + S] = add(toe, he); J['tiptoe' + S] = add(toe, ti); J['hip' + S] = hip;
      const d = sub(ank, hip), L = Math.max(0.2, Math.min(len(d), most)), n = long(d, 1), cs = clamp((D.thigh * D.thigh + L * L - D.shin * D.shin) / (2 * D.thigh * L), -1, 1); let kp = up(g('kp' + S), LEAN.legs); kp = add(kp, n, -dot(kp, n)); if (len(kp) < 1e-4) { kp = V(sh, 0, ch); kp = add(kp, n, -dot(kp, n)); } J['knee' + S] = add(add(hip, n, D.thigh * cs), long(kp, 1), D.thigh * Math.sqrt(1 - cs * cs));
      const fy = Math.atan2(toe.x - J['heel' + S].x, toe.z - J['heel' + S].z); J.feet[sg] = { s: sg, st: on ? 'plant' : 'swing', yaw: fy, toe: 0 };
      if (f.fall) { f.fall = false; J.falls.push({ s: sg, x: toe.x, z: toe.z, yaw: fy }); } }
    return J;
  }
  return { bones, pose, FEEL, TUNE, CUTS: C, straighten, STRIDES, LEFT_OUT, TILT, LEAN, SHARE, RANGE, MIXES, frame, D, KEYS };
})();
if (typeof module !== 'undefined') module.exports = RealMan;
