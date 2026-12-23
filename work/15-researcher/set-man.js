// set-man.js : a recorded set move (the 180) in the middle of the real player's jog, and three ways out of it (topic 15).
//   const m = SetMan.make('A' | 'B' | 'C', o);  m.step(stick, dt) -> joints     stick: { x, z, crouch }, length 0..1, in the world
//   real-man.js and body.js (motion-oneshot at 2e70826) do the jog, the starts, the stops and the stand, untouched. This file only decides who draws him, and joins one to the other.
// The 180: ACCAD Male1 C17 (o.clip 'f1': Female1 C17), and its mirror picture for the other foot. 0 % = the leg passes the hips on its way out; 100 % = the push foot leaves the floor.
// Before 15 % (EARLY) and from 70 % (LATE) the ways differ:
//   A  fade: the old picture and the new one are mixed for 0.25 s, nothing holds the feet.  Early: the leg finishes as an ordinary step of the jog, and only then the jog hears the stick.
//   B  the leftover dies out: the next move takes over at once, what the two differ by halves every 0.1 s; a planted foot is held.  Early: the same, and the jog is bent to the new way at once.
//   C  a planned step: from where he is, the place and time of the next landing are worked out; the free foot goes there, hips and arms are led to the next move's own picture at that landing; the planted foot pushes till then. Early: the same.
'use strict';
const SetMan = (() => {
  const node = typeof module !== 'undefined', env = node ? (process.env.GAME || '/home/user/oneshot') + '/tools/motion-oneshot/' : '', R = node ? require(env + 'real-man.js') : RealMan, Bo = node ? require(env + 'body.js') : Body, DATA = node ? require('./set-data.js') : SET_DATA;
  const D = R.D, KEYS = R.KEYS, SD = ['L', 'R'], TAU = 2 * Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => add(a, b, -1), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), long = (a, l) => { const k = l / (len(a) || 1e-9); return V(a.x * k, a.y * k, a.z * k); }, lerp = (a, b, r) => V(a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r, a.z + (b.z - a.z) * r);
  const turn = (a, t) => { const c = Math.cos(t), s = Math.sin(t); return V(a.x * c + a.z * s, a.y, a.z * c - a.x * s); }, yawOf = p => Math.atan2(-p.z, p.x), head = p => Math.atan2(p.x, p.z), other = S => S === 'L' ? 'R' : 'L';
  // a picture W: every bone as a vector in the world; pel, toeL, toeR are places
  const PLACE = k => k === 'pel' || k === 'toeL' || k === 'toeR', wb = J => R.bones(J, 0, 0, 0);
  const about = (W, t, o) => { if (Math.abs(t) < 1e-7) return W; const r = {}; for (const k in W) r[k] = PLACE(k) ? add(o, turn(sub(W[k], o), t)) : turn(W[k], t); return r; };   // the whole picture turned about a place
  const shift = (W, d) => Object.assign({}, W, { pel: add(W.pel, d), toeL: add(W.toeL, d), toeR: add(W.toeR, d) });

  /* THE RECORDINGS */
  function track(id) {
    const c = DATA[id], raw = node ? new Uint8Array(Buffer.from(c.d, 'base64')) : Uint8Array.from(atob(c.d), x => x.charCodeAt(0)), a = new Int16Array(raw.buffer), T = []; let k = 0;
    for (let i = 0; i < c.n; i++) { const J = {}; for (const j of c.keys) { J[j] = V(a[k] / 1000, a[k + 1] / 1000, a[k + 2] / 1000); k += 3; } J.chest = J.chest || J.neck; for (const s of SD) J['palm' + s] = lerp(J['wrist' + s], J['tip' + s], 0.5); T.push(J); }
    const W = T.map(wb); for (const s of SD) { const K = 'kp' + s, good = W.map(w => len(w[K]) > 0.04), O = W.map(w => w[K]); W.forEach((w, q) => { if (good[q]) return; let i = q, j = q; while (i >= 0 && !good[i]) i--; while (j < W.length && !good[j]) j++; const A = i < 0 ? O[Math.min(j, W.length - 1)] : O[i], Z = j >= W.length ? A : O[j]; w[K] = long(lerp(A, Z, j > i ? (q - i) / (j - i) : 0), 0.04); }); }
    return done({ id, n: c.n, W, foot: Object.fromEntries(SD.map(s => [s, W.map((_, q) => c.steps.some(z => z.s === s && q >= z.i0 && q < z.i1))])), land: c.steps.filter(z => z.i0 > 3).map(z => ({ s: z.s, q: z.i0 })) });
  }
  function done(t) { const n = t.n, p = t.W.map(w => w.pel), at = q => p[clamp(q, 0, n - 1)]; t.v = p.map((_, q) => { const a = Math.max(0, q - 6), b = Math.min(n - 1, q + 6); return V((p[b].x - p[a].x) * 120 / (b - a || 1), 0, (p[b].z - p[a].z) * 120 / (b - a || 1)); }); return t; }
  const flip = t => done({ id: t.id + ' mirrored', n: t.n, W: t.W.map(w => { const r = {}; for (const k in w) { const m = k.replace(/[LR]$/, q => q === 'L' ? 'R' : 'L'), p = w[k]; r[m] = k === 'cl' || k === 'hl' ? V(p.x, -p.y, -p.z) : V(-p.x, p.y, p.z); } return r; }), foot: { L: t.foot.R, R: t.foot.L }, land: t.land.map(l => ({ s: other(l.s), q: l.q })), mirror: true });
  // the marks of a set move, in pictures of its track: from, land, stop, to (tenths.txt), join: the landing at which he jogs on
  const MARK = { m1: { plant: 'L', from: 148, land: 185, stop: 217, to: 248, join: 282 }, f1: { plant: 'L', from: 172, land: 192, stop: 244, to: 342, join: 388 } };
  const MOVES = {}; for (const id in MARK) { const t = track(id), m = MARK[id], both = [t, flip(t)]; for (const x of both) { x.m = Object.assign({}, m, { plant: x.mirror ? other(m.plant) : m.plant }); const v = x.v[m.from]; x.way = head(v); } MOVES[id] = { L: both.find(x => x.m.plant === 'L'), R: both.find(x => x.m.plant === 'R') }; }
  const CROUCH = (() => { const t = track('crouch'), W = t.W[2]; const f = head(W.tipL) / 2 + head(W.tipR) / 2; return about(shift(W, V(-W.pel.x, 0, -W.pel.z)), -yawOf(W.hl) , V(0, 0, 0)); })();
  const at = (F, q) => { const i = clamp(Math.floor(q), 0, F.length - 1), j = Math.min(i + 1, F.length - 1), r = clamp(q - i, 0, 1), o = {}; for (const k of KEYS) o[k] = lerp(F[i][k], F[j][k], r); return o; };

  /* FROM A PICTURE TO JOINTS, the legs worked out to the feet */
  function build(W, on, st) {
    const J = { D, headR: D.headR, falls: [], feet: {} }, b = (k, l) => long(W[k], l); J.pelvis = W.pel; J.spine = add(J.pelvis, b('spine', D.spineB)); J.mid = add(J.spine, b('mid', D.lumbar)); J.neck = add(J.mid, b('neck', D.thor)); J.chest = add(J.mid, W.chest); J.head = add(J.neck, W.headV); J.nose = add(J.head, W.noseV);
    const cl = b('cl', 1), hl = b('hl', 1); J.chestLeft = cl; J.hipLeft = hl; J.hipYaw = yawOf(hl);
    for (const S of SD) { const sg = S === 'L' ? 1 : -1, hip = add(J.pelvis, hl, sg * D.hipW); J['sh' + S] = add(J.chest, cl, sg * D.shW); J['elbow' + S] = add(J['sh' + S], b('ua' + S, D.ua)); J['wrist' + S] = add(J['elbow' + S], b('fa' + S, D.fa)); const hd = b('hd' + S, D.hand); J['tip' + S] = add(J['wrist' + S], hd); J['palm' + S] = add(J['wrist' + S], hd, 0.5);
      let toe = W['toe' + S], an = b('ank' + S, Math.hypot(D.ball, D.up)), he = b('heel' + S, D.ball + D.heel); const ti = b('tip' + S, D.toe), most = D.leg * 0.9995; toe = V(toe.x, Math.max(toe.y, D.pad * 0.98), toe.z); let ank = add(toe, an);
      if (len(sub(ank, hip)) > most) { const q = sub(hip, toe), ax = long(V(an.y * q.z - an.z * q.y, an.z * q.x - an.x * q.z, an.x * q.y - an.y * q.x), 1), spin = (v, t) => { const c = Math.cos(t), s = Math.sin(t), d = dot(ax, v) * (1 - c); return V(v.x * c + (ax.y * v.z - ax.z * v.y) * s + ax.x * d, v.y * c + (ax.z * v.x - ax.x * v.z) * s + ax.y * d, v.z * c + (ax.x * v.y - ax.y * v.x) * s + ax.z * d); }; let t = 0; while (t < 0.9 && len(sub(add(toe, spin(an, t)), hip)) > most) t += 0.01; an = spin(an, t); he = spin(he, t); ank = add(toe, an); const d = sub(ank, hip), L = len(d); if (L > most) { const pull = add(add(hip, d, most / L), ank, -1); toe = add(toe, pull); ank = add(ank, pull); if (on[S]) st.gave[S] = L - most; } }
      J['toe' + S] = toe; J['ankle' + S] = ank; J['heel' + S] = add(toe, he); J['tiptoe' + S] = add(toe, ti); J['hip' + S] = hip; const d = sub(ank, hip), L = clamp(len(d), 0.2, most), n = long(d, 1), cs = clamp((D.thigh ** 2 + L * L - D.shin ** 2) / (2 * D.thigh * L), -1, 1); let kp = add(W['kp' + S], n, -dot(W['kp' + S], n)); if (len(kp) < 1e-4) { const f = turn(hl, -Math.PI / 2); kp = add(f, n, -dot(f, n)); } J['knee' + S] = add(add(hip, n, D.thigh * cs), long(kp, 1), D.thigh * Math.sqrt(1 - cs * cs));
      J.feet[sg] = { s: sg, st: on[S] ? 'plant' : 'swing', yaw: head(sub(toe, J['heel' + S])), toe: 0 }; }
    return J;
  }

  /* THE JOIN: what is drawn = who draws him now + what is left of the last change */
  function layer(hl) {
    const F = { L: { down: false, t: 9, T: 0.1, o: V(0, 0, 0) }, R: { down: false, t: 9, T: 0.1, o: V(0, 0, 0) } }; const L = { F, W: null, vel: null, off: null, gave: { L: 0, R: 0 }, hops: 0, hl, free: false };
    L.cut = hl_ => { L.pend = true; L.half = hl_ || hl; };
    // W: the picture of the one who draws him; on: which feet he has down; eta: seconds till each lands
    L.draw = (W, on, eta, dt) => {
      const back = W; let first = false;
      if (L.pend && L.W) { L.pend = false; const was = L.W; if (L.vel) { L.W = Object.assign({}, was); for (const k of KEYS) if (!(k.startsWith('toe') && F[k.slice(-1)].down)) L.W[k] = add(was[k], L.vel[k], dt); } L.psi = wrap(yawOf(L.W.hl) - yawOf(W.hl)); const w = about(W, L.psi, W.pel); L.off = {}; for (const k of KEYS) L.off[k] = { x: sub(L.W[k], w[k]), v: V(0, 0, 0) }; L.t = 0; L.y = 2 * Math.LN2 / L.half * 0.84; first = true; for (const S of SD) { const f = F[S]; if (!f.down) { f.o = sub(L.W['toe' + S], W['toe' + S]); f.t = 0; f.T = on[S] ? 0.06 : clamp(eta[S], 0.05, 0.3); } else { f.yb = head(W['tip' + S]); f.yaw = head(L.W['tip' + S]); } } }
      else if (L.pend) { L.pend = false; L.off = null; }
      let O = W; if (L.off) { if (!first) L.t += dt; const e = Math.exp(-L.y * L.t), s = (1 + L.y * L.t) * e; O = about(W, L.psi * s, W.pel); if (L.second) { L.second = false; for (const k of KEYS) { const d = add(L.velWas[k], sub(O[k], L.srcWas[k]), -1 / dt), m = PLACE(k) ? 1.5 : 4, l = len(d); L.off[k].v = l > m ? long(d, m) : d; } }
        L.srcWas = O; const r = {}; for (const k of KEYS) { const q = L.off[k]; r[k] = V(O[k].x + e * (q.x.x + (q.v.x + L.y * q.x.x) * L.t), O[k].y + e * (q.x.y + (q.v.y + L.y * q.x.y) * L.t), O[k].z + e * (q.x.z + (q.v.z + L.y * q.x.z) * L.t)); } if (first) { L.second = true; L.velWas = L.vel || Object.fromEntries(KEYS.map(k => [k, V(0, 0, 0)])); } O = r; if (L.t > 1) L.off = null; } else O = Object.assign({}, W);
      const isOn = {}; for (const S of SD) { const f = F[S], k = 'toe' + S, src = back[k]; if (L.free) { f.down = on[S] && O[k].y < 0.05; if (f.down) { f.x = O[k].x; f.z = O[k].z; f.yaw = f.yb = head(O['tip' + S]); } else { f.o = V(0, 0, 0); f.t = 9; } isOn[S] = f.down; continue; }
        { const o_ = F[other(S)]; f.off = f.down && on[S] && o_.down && on[other(S)] && Math.hypot(f.x - src.x, f.z - src.z) > 0.12 && L.stand ? (f.off || 0) + dt : 0; }   // standing on two feet with one far from where the stand has it: after 0.15 s he steps it in
        if (f.down && (!on[S] || L.gave[S] > 0.04 || f.off > 0.15)) { f.down = false; f.t = 0; f.hop = on[S]; if (f.hop) L.hops++; f.o = V(f.x - src.x, L.W[k].y - src.y, f.z - src.z); f.T = f.hop ? 0.16 : clamp(eta[S], 0.12, 0.35); }
        if (!f.down) { f.t += dt; const u = ease(f.t / f.T); O[k] = add(src, f.o, 1 - u); if (f.hop) O[k].y += 0.07 * Math.sin(Math.PI * clamp(f.t / f.T, 0, 1)); if (on[S] && f.t >= f.T * 0.8 && O[k].y < 0.045) { f.down = true; f.hop = false; f.x = O[k].x; f.z = O[k].z; f.yaw = head(O['tip' + S]); f.yb = head(back['tip' + S]); f.fell = true; } }
        if (f.down) { O[k] = V(f.x, Math.min(O[k].y, 0.12), f.z); const y = f.yaw + wrap(head(back['tip' + S]) - f.yb), t = wrap(y - head(O['tip' + S])); for (const v of ['ank', 'heel', 'tip', ]) O[v + S] = turn(O[v + S], t); } isOn[S] = f.down; }
      if (L.W) { const p = L.Wp || L.W; L.vel = {}; for (const k of KEYS) { const d = sub(O[k], p[k]); L.vel[k] = V(d.x / dt, d.y / dt, d.z / dt); } }
      L.W = L.Wp = O; L.gave = { L: 0, R: 0 }; const J = build(O, isOn, L); for (const S of SD) if (F[S].fell) { F[S].fell = false; J.falls.push({ s: S === 'L' ? 1 : -1, x: J['toe' + S].x, z: J['toe' + S].z, yaw: J.feet[S === 'L' ? 1 : -1].yaw }); } J.on = isOn; return J;
    };
    return L;
  }

  const DEF = { clip: 'm1', early: 0.15, late: 0.7, half: 0.1, fade: 0.25, lean: 0, small: false, brake: 3.2, push: 8, gap: 0.08 };
  function make(way = 'C', opt = {}) {
    const o = Object.assign({}, DEF, opt), M = { way, o, mode: 'run', t: 0, log: [], pct: null }, L = M.L = layer(o.half); let B = M.B = Bo.make({ x: o.x || 0, z: o.z || 0, vz: o.v === undefined ? 0 : o.v, yaw: 0 }), set = null, plan = null, hold = null, fade = null, turnTo = null;
    const note = (e, x) => M.log.push(Object.assign({ t: M.t, e }, x)); let lastTh = 0;
    // who draws him: the real player under the stick
    const rmOn = J => ({ L: J.feet[1].st === 'plant', R: J.feet[-1].st === 'plant' }), rmEta = () => { const m = M.B.rm, s = m.N || m.A, r = {}; for (const S of SD) { if (s.t === 'jog') r[S] = (1 - (S === 'L' ? m.u : (m.u + 0.5) % 1)) / Math.max(m.du || 1, 0.5); else if (s.t === 'cut') { const n = s.c.next[S][clamp(Math.round(s.q), 0, s.c.n - 1)]; r[S] = n === Infinity ? 0.2 : (n - s.q) / 120 / s.kR; } else r[S] = 0.16; } return r; };
    const run = (I, dt) => { const m = Math.hypot(I.x, I.z); Bo.step(B, { x: I.x, z: I.z, ball: false, walk: I.walk }, dt); const J = R.pose(B, dt); return { W: wb(J), on: rmOn(J), eta: rmEta(), v: V(B.vx, 0, B.vz) }; };
    // the real player taken over at a picture of our choice: init(m) puts his memory there. His pelvis is put where the drawn one is
    function hand(vel, yaw, init, pel) { const p = pel || L.W.pel; let d = V(0, 0, 0); for (let i = 0; i < 2; i++) { B = M.B = Bo.make({ x: p.x + d.x, z: p.z + d.z, vx: vel.x, vz: vel.z, yaw }); R.pose(B, 1e-6); const m = B.rm; for (const S of SD) m.feet[S] = { down: false, off: V(0, 0, 0) }; init(m); const J = R.pose(B, 1e-6); if (!i) d = V(p.x - J.pelvis.x, 0, p.z - J.pelvis.z); } M.mode = 'run'; set = plan = null; M.pct = null; }
    const jogAt = (vel, u, I) => { const v = Math.hypot(vel.x, vel.z), h = head(vel); hand(v < 1.05 ? long(vel.x || vel.z ? vel : V(I.x, 0, I.z), 1.06) : vel, h, m => { m.A = { t: 'jog' }; m.u = u; m.go = 1; m.h = h; m.V = I.V || v; m.th = I.V ? I.th : h; m.aim = m.th; }); };
    const startAt = (vel, th, c, q, VV) => hand(vel, th, m => { const k = VV / c.ref, kR = clamp(Math.max(R.FEEL.start / (c.acc * k), k / R.TUNE.stretch), 0.85, 1.15); m.A = { t: 'cut', c, q, k, kR, kL: k / kR, th }; m.V = VV; m.th = m.aim = th; m.h = th; m.go = 1; });
    const standAt = (yaw, pel) => hand(V(0, 0, 0), yaw, m => { m.A = { t: 'stand', q: 0 }; m.V = 0; m.h = m.th = m.aim = yaw; m.go = 0; }, pel);
    // the recorded start whose landing on foot S is nearest to the picture he is in, seen the way th
    const pic = W => about(shift(W, V(-W.pel.x, 0, -W.pel.z)), 0, V(0, 0, 0)), PICK = ['spine', 'neck', 'cl', 'hl', 'headV', 'uaL', 'uaR', 'faL', 'faR', 'toeL', 'toeR', 'pel'];
    const apart = (a, b) => PICK.reduce((t, k) => t + len(sub(a[k], b[k])) * (k === 'cl' || k === 'hl' ? 20 : 100), 0) / PICK.length;
    const trackPic = (c, q, th) => { const w = at(c.F, q); return about(shift(w, V(-w.pel.x, 0, -w.pel.z)), th, V(0, 0, 0)); };
    function start(S, th) { const me = pic(L.W); let best = null; for (const c of R.CUTS.starts) { const l = c.land.find(l => l.s === S); if (!l || c.land.indexOf(l) > 1) continue; const g = apart(me, trackPic(c, Math.max(0, l.q - 30), th)); if (!best || g < best.g) best = { g, c, l }; } return best; }
    // the stand, or the crouch, as a picture with the middle of the hips over 0
    const standPic = yaw => trackPic(R.CUTS.stands[0], 0, yaw), crouchPic = yaw => about(CROUCH, yaw, V(0, 0, 0));

    function enter(foot, vel) {   // into the set move, foot: the one he kicks down
      const T = MOVES[o.clip][foot], q = T.m.from, A = wrap(head(vel) - T.way), W0 = about(T.W[q], A, V(0, 0, 0)), P = V(L.W.pel.x - W0.pel.x, 0, L.W.pel.z - W0.pel.z), tv = turn(T.v[q], A);
      set = M.set = { T, q, A, P, ex: V(vel.x - tv.x, 0, vel.z - tv.z), t: 0, Tx: (T.m.land - q) / 120 + 0.08, way: head(vel), bump: V(0, 0, 0), leanNow: 0 }; M.mode = 'set'; L.cut(o.half); note('in', { foot }); }
    function setPic(dt) { const s = set, T = s.T; s.q = Math.min(T.n - 1, s.q + dt * 120); s.t += dt; const k = 1 - ease(s.t / s.Tx); s.P = add(add(s.P, s.ex, k * dt), s.bump, dt); { const l = len(s.bump), c = Math.max(0, l - 6 * dt); s.bump = l > 1e-6 ? long(s.bump, c) : s.bump; } const W = shift(about(at(T.W, s.q), s.A, V(0, 0, 0)), s.P), i = Math.round(s.q), on = { L: T.foot.L[i], R: T.foot.R[i] }, eta = {}; for (const S of SD) { const n = T.land.find(l => l.s === S && l.q > s.q); eta[S] = n ? (n.q - s.q) / 120 : 0.3; } const tv = turn(T.v[i], s.A); return { W, on, eta, v: V(tv.x + s.ex.x * k + s.bump.x, 0, tv.z + s.ex.z * k + s.bump.z) }; }
    M.share = () => set ? (set.q - set.T.m.from) / (set.T.m.to - set.T.m.from) : null;

    // C: the planned step. next(t): the picture of the next move t seconds before its landing, hips over 0;  S: the foot that lands;  then: who draws him afterwards
    function step(S, T, v0, v1, pT, next, on1, then, stay) { T = Math.round(T * 120) / 120; const p0 = L.W.pel, W1 = next(0), to = pT || V(p0.x + (v0.x + v1.x) / 2 * T, 0, p0.z + (v0.z + v1.z) / 2 * T); plan = { S, T, t: 0, p0, v0, v1, pT: to, next, then, on1, W0: L.W, foot: V(to.x + W1['toe' + S].x, W1['toe' + S].y, to.z + W1['toe' + S].z), from: L.W['toe' + S], keep: stay, src: M.mode === 'set' ? set : null, yaw0: yawOf(L.W.hl), dy: null }; let d = wrap(yawOf(W1.hl) - plan.yaw0); if (set && Math.abs(d) > 2.4) { const s = Math.sign(wrap(yawOf(set.T.W[set.T.m.to].hl) - yawOf(set.T.W[set.T.m.from].hl))); if (Math.sign(d) !== s) d += s * TAU; } plan.dy = d; M.mode = 'plan'; L.cut(o.half); note('plan', { S, T }); }
    function planPic(dt) {
      const p = plan; p.t += dt; const u = p.t > p.T - 1e-6 ? 1 : p.t / p.T, w = ease(u), lead = ease(Math.min(1, u * 1.25)), h = (a, b, va, vb) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * p.T * va + (3 * u2 - 2 * u3) * b + (u3 - u2) * p.T * vb; }, dh = (a, b, va, vb) => { const u2 = u * u; return ((6 * u2 - 6 * u) * a + (6 * u - 6 * u2) * b) / p.T + (3 * u2 - 4 * u + 1) * va + (3 * u2 - 2 * u) * vb; };
      const pel = V(h(p.p0.x, p.pT.x, p.v0.x, p.v1.x), 0, h(p.p0.z, p.pT.z, p.v0.z, p.v1.z)), v = V(dh(p.p0.x, p.pT.x, p.v0.x, p.v1.x), 0, dh(p.p0.z, p.pT.z, p.v0.z, p.v1.z)); let old = p.W0; if (p.src) { const s = p.src; s.q = Math.min(s.T.n - 1, s.q + dt * 120); old = about(at(s.T.W, s.q), s.A, V(0, 0, 0)); }
      const N = p.next(p.T - p.t), O0 = V(0, 0, 0), y0 = yawOf(old.hl), y1 = yawOf(N.hl), a = about(shift(old, V(-old.pel.x, 0, -old.pel.z)), -y0, O0), b = about(N, -y1, O0), yaw = p.yaw0 + p.dy * lead, r = {}; for (const k of KEYS) r[k] = lerp(a[k], b[k], w); let W = about(r, yaw, O0); W = shift(W, pel); W.pel = V(pel.x, r.pel.y, pel.z);
      const sw = ease(clamp((u - 0.05) / 0.95, 0, 1)), k = 'toe' + p.S; W[k] = V(p.from.x + (p.foot.x - p.from.x) * sw, 0, p.from.z + (p.foot.z - p.from.z) * sw); const far = Math.hypot(p.foot.x - p.from.x, p.foot.z - p.from.z); W[k].y = p.from.y + (p.foot.y - p.from.y) * sw + Math.min(0.16, 0.05 + 0.12 * far) * Math.sin(Math.PI * sw); for (const q of ['ank', 'heel', 'tip', 'kp']) W[q + p.S] = turn(W[q + p.S], 0);
      const other_ = other(p.S), on = { [p.S]: false, [other_]: true }; return { W, on, eta: { L: p.T - p.t, R: p.T - p.t }, v, end: u >= 1 };
    }
    const vNow = r => r.v, keepLean = () => { if (M.leanK > 0.003 && M.leaned) { const d = sub(M.leaned.pel, L.W.pel); L.W = L.Wp = Object.assign({}, L.W, { pel: M.leaned.pel, spine: M.leaned.spine, mid: M.leaned.mid, neck: M.leaned.neck }); if (set) set.P = add(set.P, d); } M.leanK = 0; if (set) set.leanNow = 0; };   // the lean he already has is his from now on
    // the ways out
    function out(I, r) {   // from 70 %: the stick is not back the way he came
      keepLean();
      const free = other(set.T.m.plant), v = vNow(r), pct = M.share(); note('out', { pct, kind: I.crouch ? 'crouch' : I.V ? 'go' : 'stop', speed: Math.hypot(v.x, v.z) });
      const yaw = yawOf(L.W.hl), plant = L.F[set.T.m.plant], pk = 'toe' + set.T.m.plant;
      if (I.crouch || !I.V) { const P = I.crouch ? crouchPic : standPic, done_ = pel => { if (I.crouch) { hold = { W: shift(P(yaw), V(pel.x, 0, pel.z)) }; M.mode = 'hold'; set = plan = null; } else standAt(yaw, pel); };
        if (M.way === 'C') { const W1 = P(yaw), pT = V(plant.x - W1[pk].x, 0, plant.z - W1[pk].z), T = clamp(0.3 + 0.35 * Math.hypot(pT.x - L.W.pel.x, pT.z - L.W.pel.z), 0.3, 0.5); step(free, T, v, V(0, 0, 0), pT, () => W1, null, () => done_(pT)); return; }
        const pel = V(L.W.pel.x + v.x * 0.1, 0, L.W.pel.z + v.z * 0.1); const old = set; done_(pel); join(old); return; }
      const s = start(free, I.th), c = s.c, k = I.V / c.ref, kR = clamp(Math.max(R.FEEL.start / (c.acc * k), k / R.TUNE.stretch), 0.85, 1.15); note('next', { clip: c.id, gap: s.g });
      if (M.way === 'C') { const rel = wrap(I.th - head(sub(V(L.W.pel.x, 0, L.W.pel.z), V(plant.x, 0, plant.z)))), T = 0.28 + 0.14 * ease((Math.abs(rel) - 1) / 1.6), full = c.vz[s.l.q] * k, v1 = long(V(Math.sin(I.th), 0, Math.cos(I.th)), Math.min(full, o.push * T * 0.8)); step(free, T, v, v1, null, t => trackPic(c, s.l.q - t * 120 * kR, I.th), null, () => startAt(v1, I.th, c, s.l.q + 0.5, I.V)); return; }
      const old = set; startAt(v, I.th, c, Math.max(0, s.l.q - 0.25 * 120 * kR), I.V); join(old);
    }
    function join(old) { if (M.way === 'A') { fade = { s: old, t: 0 }; L.free = true; L.off = null; } else L.cut(o.half); }
    function early(I, r) {   // before 15 %: the leg is on its way out
      const S = set.T.m.plant, v = vNow(r), h = head(v), pct = M.share(), u0 = S === 'L' ? 0.5 : 0, u = (u0 + 0.12 + 0.13 * clamp(pct / 0.15, 0, 1.4)) % 1, sp = Math.hypot(v.x, v.z), d = I.V ? wrap(I.th - h) : 0; note('early', { pct, kind: I.V ? 'go' : 'stop', speed: sp });
      if (M.way === 'A') { jogAt(v, u, { V: Math.max(sp, 2.2), th: h }); L.cut(o.half); return; }
      if (M.way === 'B') { if (I.V) jogAt(v, u, I); else jogAt(v, u, { V: Math.max(sp, 2.2), th: h }); L.cut(o.half); return; }
      const T = 0.2 + 0.06 * Math.abs(d);
      if (I.V) { const a = clamp(d, -1, 1), th = h + a * 0.55, sp1 = clamp(sp + 6 * T * Math.cos(d), 1.4, I.V), i = R.STRIDES.reduce((b, s, i) => Math.abs(s.v - sp1) < Math.abs(R.STRIDES[b].v - sp1) ? i : b, 0), sj = R.STRIDES[i], uL = S === 'L' ? 1 : 0.5, v1 = V(Math.sin(th) * sp1, 0, Math.cos(th) * sp1), kz = Math.pow(sp1 / sj.v, 0.7);
        const next = t => { const w = {}; for (const k of KEYS) w[k] = R.frame(sj, uL - t * sj.rate / 2, k); for (const q of ['toeL', 'toeR']) w[q] = V(w[q].x, w[q].y, w[q].z * kz); return about(shift(w, V(-w.pel.x, 0, -w.pel.z)), th, V(0, 0, 0)); };
        step(S, T, v, v1, null, next, null, () => jogAt(v1, (uL + 0.004) % 1, I)); return; }
      let best = null; for (const c of R.CUTS.stops) for (const l of c.land) if (l.s === S) { const g = apart(pic(L.W), trackPic(c, Math.max(0, l.q - 24), h)) + 25 * Math.abs(Math.log(sp * 0.9 / Math.max(0.3, c.vz[l.q]))); if (!best || g < best.g) best = { g, c, l }; }
      const v1 = V(v.x * 0.85, 0, v.z * 0.85); step(S, 0.2, v, v1, null, t => trackPic(best.c, best.l.q - t * 120, h), null, () => hand(v1, h, m => { const c = best.c, k = clamp(Math.hypot(v1.x, v1.z) / c.vz[best.l.q], 0.6, 1.5), kR = clamp(R.FEEL.brake / (c.acc * k), 1, 1.2); m.A = { t: 'cut', c, q: best.l.q + 0.5, k, kR, kL: k / kR, th: h }; m.V = 0; m.th = m.aim = m.h = h; m.go = 1; }));
    }
    let lastI = null, gone = 0, pend = null, asked = false, lookA = 0, was = null;
    M.bump = (x, z) => { M.hit = V(x, 0, z); };
    M.step = (stick, dt) => {
      L.stand = M.mode === 'hold' || (M.mode === 'run' && !!B.rm && !B.rm.N && B.rm.A.t === 'stand');
      M.t += dt; const mag = Math.min(1, Math.hypot(stick.x || 0, stick.z || 0)); let I = { x: stick.x || 0, z: stick.z || 0, V: mag < 0.06 ? 0 : 4.5 * mag, th: mag < 0.06 ? lastTh : head(stick), crouch: !!stick.crouch }; if (I.V) { lastTh = I.th; lastI = I; gone = 0; } else if (lastI && !I.crouch && (gone += dt) < o.gap) I = lastI; let r;   // a stick on its way over passes the middle: he waits 0.08 s before he takes it for let go
      if (M.mode === 'run') {
        const v = Math.hypot(B.vx, B.vz), h = head(V(B.vx, 0, B.vz)), m = B.rm, jog = m && !m.N && m.A.t === 'jog';
        if (!pend && jog && v > (o.min || 2.8) && I.V > 1.5 && Math.abs(wrap(I.th - h)) > 2.4) { pend = { th: h, t: 0 }; note('ask'); }
        if (pend && (!I.V || Math.abs(wrap(I.th - pend.th)) < 1.2 || !jog)) pend = null;
        if (pend) { pend.t += dt; r = run({ x: Math.sin(pend.th), z: Math.cos(pend.th), walk: o.brake }, dt); const w = M.B.rm.u, a = [0.60, 0.10].findIndex(x => w >= x && w < x + 0.06); if (a >= 0 && L.W) { const J = L.draw(r.W, r.on, r.eta, dt); enter(a ? 'R' : 'L', r.v); note('wait', { s: pend.t }); pend = null; return finish(J, r, I, dt); } }
        else r = run(I, dt);
        if (M.hit) { B.vx += M.hit.x; B.vz += M.hit.z; M.hit = null; }
      } else if (M.mode === 'set') {
        r = setPic(dt); if (mag >= 0.06) set.gone = undefined; else if (set.gone === undefined) set.gone = M.share();   /* where he let go: that is what counts for the 15 % */ const p = M.share(), turned = I.V ? Math.abs(wrap(I.th - set.way)) : 0, back = I.V && turned > 2.4 && !I.crouch;
        if (M.hit) { const b = M.hit; M.hit = null; note('hit', { pct: p }); set.bump = add(set.bump, b); if (len(b) > 0.7 ) set.push = 0.06; }
        if (set.push !== undefined) { set.push -= dt; if (set.push <= 0) { r = Object.assign({}, r); const J = L.draw(r.W, r.on, r.eta, dt), v = r.v, th = head(v), sp = Math.hypot(v.x, v.z), S = other(L.F.L.down && !L.F.R.down ? 'L' : L.F.R.down && !L.F.L.down ? 'R' : ((L.F.L.x - L.W.pel.x) * v.x + (L.F.L.z - L.W.pel.z) * v.z) > ((L.F.R.x - L.W.pel.x) * v.x + (L.F.R.z - L.W.pel.z) * v.z) ? 'L' : 'R'), face = yawOf(L.W.hl), v1 = V(v.x * 0.45, 0, v.z * 0.45), W1 = standPic(face), dirn = V(Math.sin(th), 0, Math.cos(th)), wide = Object.assign({}, W1, { ['toe' + S]: add(W1['toe' + S], dirn, 0.28), pel: V(0, W1.pel.y - 0.08, 0) }); note('catch', { S }); step(S, 0.24, v, v1, null, () => wide, null, () => { if (I0.V) { const s = start(other(S), I0.th); startAt(v1, I0.th, s.c, Math.max(0, s.l.q - 34), I0.V); } else standAt(face); L.cut(0.12); }); return finish(J, r, I, dt); } }
        else if (!back && (p <= o.early + 1e-6 || (!I.V && set.gone !== undefined && set.gone <= o.early + 1e-6))) { early(I, r); r = M.mode === 'plan' ? planPic(dt) : run(I, dt); }
        else if (p >= o.late && !back && set.q < set.T.m.join - 1 && !(M.gone)) { out(I, r); r = M.mode === 'plan' ? planPic(dt) : M.mode === 'hold' ? { W: hold.W, on: { L: true, R: true }, eta: { L: 0.16, R: 0.16 }, v: V(0, 0, 0) } : run(I, dt); }
        else if (set.q >= set.T.m.join) { const S = set.T.land.find(l => l.q === set.T.m.join).s, v = r.v; note('join', { speed: Math.hypot(v.x, v.z) }); keepLean(); jogAt(v, S === 'L' ? 0.004 : 0.504, I); L.cut(o.half); r = run(I, dt); }
      } else if (M.mode === 'plan') { r = planPic(dt); if (r.end) { const J = L.draw(r.W, { L: true, R: true }, r.eta, dt); I0 = I; plan.then(); note('landed'); L.cut(o.half); return finish(J, r, I, dt); } }
      else { r = { W: hold.W, on: { L: true, R: true }, eta: { L: 0.16, R: 0.16 }, v: V(0, 0, 0) }; if (!I.crouch) { standAt(yawOf(hold.W.hl), hold.W.pel); L.cut(0.15); r = run(I, dt); } }
      I0 = I;
      if (fade) { fade.t += dt; const s = fade.s; s.q += dt * 120; const a = shift(about(at(s.T.W, s.q), s.A, V(0, 0, 0)), s.P), w = clamp(fade.t / o.fade, 0, 1), W = {}; for (const k of KEYS) W[k] = lerp(a[k], r.W[k], w); W.pel = V(r.W.pel.x, W.pel.y, r.W.pel.z); r = { W, on: r.on, eta: r.eta, v: r.v }; if (w >= 1) { fade = null; L.free = false; } }
      return finish(L.draw(r.W, r.on, r.eta, dt), r, I, dt);
    };
    let I0 = { V: 0, th: 0 };
    // the small answer inside the lock: head and shoulders toward the stick, his weight a little that way (o.small); o.lean: from 40 %, in m
    function finish(J, r, I, dt) { M.v = r.v; M.pct = M.share(); let want = 0, lx = 0, lz = 0; const face = yawOf(L.W.hl), chest = yawOf(L.W.cl); if (o.small && (M.mode === 'set' || pend) && I.V) { const d = wrap(I.th - chest); let T = set && set.T; if (pend) { const u = M.B.rm.u; T = MOVES[o.clip][u >= 0.16 && u < 0.66 ? 'L' : 'R']; } want = Math.abs(d) > 2 && T ? 1.1 * Math.sign(wrap(yawOf(T.W[T.m.to].hl) - yawOf(T.W[T.m.from].hl))) : clamp(d, -1.1, 1.1); }   /* straight behind him: the way this turn goes round */ lookA += (want - lookA) * (1 - Math.exp(-dt / 0.07)); if (set && o.lean && M.pct > 0.4 && I.V && !I.crouch) { set.leanNow = Math.min(1, set.leanNow + dt / 0.2); }
      const k = set && M.mode === 'set' ? ease(set.leanNow) : 0; M.leanK = (M.leanK || 0) + (k - (M.leanK || 0)) * (1 - Math.exp(-dt / 0.05)); if (Math.abs(lookA) > 0.003 || M.leanK > 0.003) { const W = Object.assign({}, L.W), sh = lookA * 0.22; for (const q of ['cl', 'uaL', 'uaR', 'faL', 'faR', 'hdL', 'hdR', 'chest']) W[q] = turn(W[q], sh); for (const q of ['headV', 'noseV']) W[q] = turn(W[q], lookA * 0.8); if (M.leanK > 0.003) { const e = V(Math.sin(I.th), 0, Math.cos(I.th)), a = o.lean * M.leanK; W.pel = add(W.pel, e, a); for (const q of ['spine', 'mid', 'neck']) W[q] = add(W[q], e, a * 0.35); M.leaned = W; } const f = J.falls; J = Object.assign(build(W, J.on, { gave: {} }), { falls: f, on: J.on }); }
      M.J = J; return J; }
    M.run = () => B; return M;
  }
  return { make, MOVES, DEF, wb, build, D, KEYS, R, at };
})();
if (typeof module !== 'undefined') module.exports = SetMan;
