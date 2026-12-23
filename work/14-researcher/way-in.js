// way-in.js: from the jog under the stick (real-man.js, untouched) into a set move (moves-data.js), five ways.
//   const m = WayIn.man({ way: 'a'..'e', v: 4.5, set: 'p9' });  m.step(dt, stick) -> joints;   stick: { x, z } in the world.   m.phase: 'jog' | 'way' | 'set' | 'out'
// Everything in the join is worked out in one frame of its own: he comes in along +z, his hips are at 0,0 when the way in begins.
// A pose is real-man.js's bones: hips' place, every bone as a direction, each foot's place on the floor, which way the knee points.  joints() rebuilds the man, legs worked out to the feet.
//   a  plain fade: jog and set move (from its 0%) mixed over FADE s, feet and all
//   b  the set move from its 0% at once; what every bone and its speed was off dies out over DIE s; a foot the set move has down is held
//   c  the jog goes on to the landing of the foot that fits, up to QUICK times as fast, the last step's place made to fit; there the set move begins, the rest dies out over 0.15 s
//   d  worked out: from the picture he is in, with its speed, a curve for every bone to the set move's picture at the landing of the foot that fits, with that picture's speed; no recording in between
//   e  mixture: the foot that fits as in c, but the jog is mixed all through the last step with the set move's own recorded step before its 0%, both clocks set to land together; the braking, the foot's spot and the hips' height are worked out
'use strict';
const WayIn = (() => {
  const node = typeof module !== 'undefined', RM_ = node ? require((process.env.GAME || '/home/user/game') + '/tools/motion-oneshot/real-man.js') : RealMan, B_ = node ? require((process.env.GAME || '/home/user/game') + '/tools/motion-oneshot/body.js') : Body, DATA = node ? require('./moves-data.js') : MOVES_DATA;
  const D = RM_.D, SD = ['L', 'R'], F = 120, other = s => s === 'L' ? 'R' : 'L', clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), long = (a, l) => { const k = l / (len(a) || 1e-9); return V(a.x * k, a.y * k, a.z * k); }, lerp = (a, b, r) => V(a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r, a.z + (b.z - a.z) * r), rotY = (p, c, s) => V(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
  const UP = ['spine', 'mid', 'neck', 'chest', 'cl', 'headV', 'noseV', 'uaL', 'faL', 'hdL', 'uaR', 'faR', 'hdR'], LOW = ['hl', 'ankL', 'heelL', 'tipL', 'kpL', 'ankR', 'heelR', 'tipR', 'kpR'], BONES = [...UP, ...LOW], TOE = { L: 'toeL', R: 'toeR' };
  const OPT = { FADE: 0.25, DIE: 0.35, QUICK: 1.3, EARLY: 0.34, EARLY_E: 0.5, BRAKE: 6, DELAY: 0.05, SOFT: 0.15, MIX: 0.18, SINK: 0.3 };

  /* THE SET MOVES as poses, and the same in a mirror */
  const flip = k => k.replace(/[LR]$/, c => c === 'L' ? 'R' : 'L');
  const SETS = {};
  function build(id) {
    const m = DATA.moves[id], KE = DATA.keys, b = node ? new Uint8Array(Buffer.from(m.d, 'base64')) : Uint8Array.from(atob(m.d), c => c.charCodeAt(0)), a = new Int16Array(b.buffer, b.byteOffset, b.byteLength / 2), P = []; let k = 0;
    for (let i = 0; i < m.n; i++) { const J = {}; for (const j of KE) { J[j] = V(a[k] / 1000, a[k + 1] / 1000, a[k + 2] / 1000); k += 3; } P.push(RM_.bones(J, 0, 0, 0)); }
    const mk = (P, con, kick, side) => { const down = {}; for (const s of SD) { down[s] = new Uint8Array(m.n); for (const [x, y] of con[s]) down[s].fill(1, x, y); } return { id, side, n: m.n, P, con, down, kick, sup: other(kick), qs: m.qs, q0: m.q0, ql: m.ql, qh: m.qh, q1: m.q1 }; };
    const one = mk(P, m.con, m.kick, 1), mir = mk(P.map(o => { const r = {}; for (const k in o) { const p = o[k]; r[flip(k)] = k === 'cl' || k === 'hl' ? V(p.x, -p.y, -p.z) : V(-p.x, p.y, p.z); } return r; }), { L: m.con.R, R: m.con.L }, other(m.kick), -1);
    return { [one.kick]: one, [mir.kick]: mir };
  }
  const get = id => SETS[id] || (SETS[id] = build(id));
  // a set move's pose at picture q; before its first picture it goes on standing in it while the hips keep their speed
  function poseAt(S, q) { const c = clamp(q, 0, S.n - 1), i = Math.min(S.n - 2, Math.floor(c)), r = c - i, A = S.P[i], Z = S.P[i + 1], o = {}; for (const k in A) o[k] = lerp(A[k], Z[k], r); if (q < 0) { const v = sub(S.P[6].pel, S.P[0].pel); for (const k of ['pel', 'toeL', 'toeR']) o[k] = V(o[k].x + v.x * q / 6, o[k].y, o[k].z + v.z * q / 6); } return o; }
  const isDown = (S, s, q) => !!S.down[s][clamp(Math.round(q), 0, S.n - 1)], nextLand = (S, s, q) => { const c = S.con[s].find(c => c[0] > q); return c ? c[0] : Infinity; };

  /* A pose back into joints; legs worked out to the feet as in real-man.js: the last 2 in 100 of a leg are used up gently, then the heel comes up, then the foot gives way */
  function joints(P, gave, knee) {   // knee: which way each knee pointed a moment ago; it turns about its leg no faster than TWIST and never points behind him
    const J = { D, headR: D.headR, falls: [], feet: {} }; J.pelvis = P.pel; J.spine = add(J.pelvis, long(P.spine, D.spineB)); J.mid = add(J.spine, long(P.mid, D.lumbar)); J.neck = add(J.mid, long(P.neck, D.thor)); J.chest = add(J.mid, P.chest); J.head = add(J.neck, long(P.headV, HEAD.h)); J.nose = add(J.head, long(P.noseV, HEAD.n)); const cl = long(P.cl, 1), hl = long(P.hl, 1); J.chestLeft = cl; J.hipLeft = hl; J.hipYaw = Math.atan2(-hl.z, hl.x);
    for (const S of SD) { const sg = S === 'L' ? 1 : -1, hip = add(J.pelvis, hl, sg * D.hipW); J['sh' + S] = add(J.chest, cl, sg * D.shW); J['elbow' + S] = add(J['sh' + S], long(P['ua' + S], D.ua)); J['wrist' + S] = add(J['elbow' + S], long(P['fa' + S], D.fa)); const hd = long(P['hd' + S], D.hand); J['tip' + S] = add(J['wrist' + S], hd); J['palm' + S] = add(J['wrist' + S], hd, 0.5); J['hip' + S] = hip;
      let toe = V(P['toe' + S].x, Math.max(P['toe' + S].y, D.pad), P['toe' + S].z), an = long(P['ank' + S], Math.hypot(D.ball, D.up)), he = long(P['heel' + S], D.ball + D.heel), ti = long(P['tip' + S], D.toe), ank = add(toe, an); if (toe.y + ti.y < D.pad * 0.5) ti = long(V(ti.x, D.pad * 0.5 - toe.y, ti.z), D.toe); if (toe.y + he.y < D.pad * 0.6) { const q = D.pad * 0.6 - toe.y - he.y; he = V(he.x, he.y + q, he.z); an = V(an.x, an.y + q * 0.6, an.z); ank = add(toe, an); }
      const most = D.leg * 0.9995, S0 = D.leg * 0.98, L0 = len(sub(ank, hip)), want = L0 < S0 ? L0 : S0 + (most - S0) * (1 - Math.exp(-(L0 - S0) / (most - S0)));
      if (L0 - want > 0.0005) { const q = sub(hip, toe), ax = long(V(an.y * q.z - an.z * q.y, an.z * q.x - an.x * q.z, an.x * q.y - an.y * q.x), 1), spin = (b, t) => { const c = Math.cos(t), s = Math.sin(t), d = dot(ax, b) * (1 - c); return V(b.x * c + (ax.y * b.z - ax.z * b.y) * s + ax.x * d, b.y * c + (ax.z * b.x - ax.x * b.z) * s + ax.y * d, b.z * c + (ax.x * b.y - ax.y * b.x) * s + ax.z * d); }; let t = 0; while (t < 0.35 && len(sub(add(toe, spin(an, t)), hip)) > want) t += 0.004; an = spin(an, t); he = spin(he, t); ank = add(toe, an);
        const d = sub(ank, hip), L = len(d); if (L > most) { const pull = add(add(hip, d, most / L), ank, -1); toe = add(toe, pull); ank = add(ank, pull); if (gave) gave[S] = Math.max(gave[S] || 0, L - most); } }
      J['toe' + S] = toe; J['ankle' + S] = ank; J['heel' + S] = add(toe, he); J['tiptoe' + S] = add(toe, ti);
      const d = sub(ank, hip), L = Math.max(0.2, Math.min(len(d), most)), n = long(d, 1), cs = clamp((D.thigh * D.thigh + L * L - D.shin * D.shin) / (2 * D.thigh * L), -1, 1); let kp = add(P['kp' + S], n, -dot(P['kp' + S], n)); if (len(kp) < 0.02) { const f = V(-hl.z, 0, hl.x); kp = add(kp, add(f, n, -dot(f, n)), 0.03); } { const f0 = V(-hl.z, 0, hl.x), f = add(f0, n, -dot(f0, n)), fl = long(f, 1); kp = long(kp, 1); const a0 = dot(kp, fl), sd = add(kp, fl, -a0); if (a0 < 0.35) kp = add(long(fl, 0.35), len(sd) > 1e-3 ? long(sd, 1) : V(0, 0, 0), 0.937); if (knee) { let p = knee[S]; if (p) { p = add(p, n, -dot(p, n)); p = long(p, 1); const a = Math.acos(clamp(dot(p, long(kp, 1)), -1, 1)), mx = 12 / F; if (a > mx) kp = lerp(p, long(kp, 1), mx / a); } kp = long(kp, 1); knee[S] = kp; } }
      J['knee' + S] = add(add(hip, n, D.thigh * cs), long(kp, 1), D.thigh * Math.sqrt(1 - cs * cs)); J.feet[sg] = { s: sg, st: 'swing', yaw: Math.atan2(toe.x - J['heel' + S].x, toe.z - J['heel' + S].z) }; }
    return J;
  }
  const HEAD = (() => { const s = get('m1').L.P[30]; return { h: len(s.headV), n: len(s.noseV) }; })();
  const turnJ = (J, c, s, ox, oz) => { const o = Object.assign({}, J); for (const k in J) if (J[k] && J[k].x !== undefined && k !== 'chestLeft' && k !== 'hipLeft') { const p = rotY(J[k], c, s); o[k] = V(p.x + ox, p.y, p.z + oz); } return o; };
  const turnP = (P, c, s, ox, oz) => { const o = {}; for (const k in P) { const p = rotY(P[k], c, s); o[k] = /^(pel|toe)/.test(k) ? V(p.x + ox, p.y, p.z + oz) : p; } return o; };

  // a jog of its own: a body that holds the stick th at speed v, drawn by real-man.js; its clock can be run faster (rate). at(rate) steps it and gives its pose in the frame of the join
  function jogger(o) { const B = B_.make({ x: o.x, z: o.z, vx: Math.sin(o.th) * o.v, vz: Math.cos(o.th) * o.v, yaw: o.th }); if (o.lot) B.lot = o.lot; const J0 = RM_.pose(B, 1 / F); if (o.u !== undefined) { B.rm.u = o.u; for (const s of SD) { B.rm.feet[s] = { down: false, off: V(0, 0, 0) }; } B.rm.go = 1; } return { B, J: J0, v: o.v, th: o.th, step(dt, c) { const B = this.B; B_.step(B, c || { x: Math.sin(this.th), z: Math.cos(this.th), walk: this.v, ball: false }, dt); return this.J = RM_.pose(B, dt); } }; }
  const copyJog = g => { const n = Object.assign({}, g), cp = (x, d = 0) => { if (typeof x !== 'object' || !x) return x; if (Array.isArray(x)) return x.map(y => cp(y, d + 1)); if (x.F && x.kind) return x; const r = {}; for (const k in x) r[k] = k === 'c' || k === 'D' ? x[k] : cp(x[k], d + 1); return r; }; n.B = cp(g.B); n.J = g.J; return n; };
  const ph = m => { const h = m.u < 0.5 ? m.u * 2 : m.u * 2 - 1; return { p: h, on: m.u < 0.5 ? 'L' : 'R', next: m.u < 0.5 ? 'R' : 'L', left: (1 - h) / 2 / m.du }; };   // p: how much of the step is over since foot "on" landed; left: seconds to the landing of "next"

  // how far two poses are apart, cm, hips on hips: kept by part (question 1) and as one number (the choice of the side)
  const PART = { feet: ['toeL', 'toeR'], knees: ['kpL', 'kpR'], trunk: ['spine', 'neck'], arms: ['uaL', 'faL', 'uaR', 'faR'], head: ['headV'] };
  function gap(A, Z) { const rel = (P, k) => /^toe/.test(k) ? sub(P[k], V(P.pel.x, 0, P.pel.z)) : P[k], one = k => len(sub(rel(A, k), rel(Z, k))) * 100, legs = (one('toeL') + one('toeR')) / 2; return { legs, all: (2 * legs + (one('uaL') + one('faL') + one('uaR') + one('faR')) / 4 + one('neck') + Math.abs(A.pel.y - Z.pel.y) * 100) / 5 }; }

  /* THE JOIN */
  function join(way, set, g, last, before) {   // g: the jogger; last, before: his joints now and 1/120 s ago (world)
    const O = OPT, th = Math.atan2(g.B.vx, g.B.vz), c = Math.cos(-th), s = Math.sin(-th), o0 = rotY(V(last.pelvis.x, 0, last.pelvis.z), c, s), loc = J => turnP(RM_.bones(J, 0, 0, 0), c, s, -o0.x, -o0.z), jg = copyJog(g);
    const now0_ = (J, k) => rotY(J[k], c, s); let now = loc(last), was = loc(before); const vel = (a, b, k) => V((a[k].x - b[k].x) * F, (a[k].y - b[k].y) * F, (a[k].z - b[k].z) * F);
    const m = g.B.rm, P = ph(m), pair = get(set), early = P.p < (way === 'e' ? O.EARLY_E : O.EARLY); let S, q, Te = 0, Tl = 0, waiting = false;   // Te: how long the way in takes; Tl: when the foot that fits lands
   
    if (way === 'a' || way === 'b') { S = SD.map(k => pair[k]).sort((x, y) => gap(now, poseAt(x, x.q0)).all - gap(now, poseAt(y, y.q0)).all)[0]; q = S.q0; }
    else { const sup = early ? P.on : P.next; S = pair[other(sup)];
      if (early) { let best = 1e9; q = S.qs; for (let i = S.qs; i <= (way === 'e' ? S.ql - 9 : S.q0 + 4); i++) { const e = gap(now, poseAt(S, i)).legs + Math.abs(i - S.qs) * 0.1; if (e < best) { best = e; q = i; } } Te = way === 'c' ? 0.15 : O.MIX; }
      else { waiting = true; Tl = Math.max(way === 'c' ? 0.05 : 0.07, P.left / O.QUICK); Te = way === 'c' ? Tl : Math.max(O.MIX, Tl); q = S.qs - Tl * F; } }
    const rate = waiting ? P.left / Tl : 1, qe = q + Te * F, T = { way, S, q, t: 0, Te, Tl, early, waiting, done: false, gave: {}, frame: { th, o0 }, low: 0, lowV: 0, start: q, qs_: [], knee: {} };
    for (const f of SD) { const h = now0_(last, 'hip' + f), a = now0_(last, 'ankle' + f), k = now0_(last, 'knee' + f), n = long(sub(a, h), 1), d = sub(k, h), p = add(d, n, -dot(d, n)); if (len(p) > 0.02) T.knee[f] = long(p, 1); }
    const S0 = poseAt(S, q), vS0 = V((poseAt(S, q + 2).pel.x - poseAt(S, q - 2).pel.x) * 30, 0, (poseAt(S, q + 2).pel.z - poseAt(S, q - 2).pel.z) * 30);
    // THE HIPS' PATH: the set move's own speed plus what he has over it, which dies out no faster than BRAKE lets it
    let lead, dv, Tv, d0; const setLead = (pose, v, at) => { const Sq = poseAt(S, at), a = poseAt(S, at - 2).pel, b = poseAt(S, at + 2).pel, vs = V((b.x - a.x) * 30, 0, (b.z - a.z) * 30); d0 = V(pose.pel.x - Sq.pel.x, 0, pose.pel.z - Sq.pel.z); dv = V(v.x - vs.x, 0, v.z - vs.z); Tv = Math.max(way === 'c' ? 0.2 : 0.25, 1.5 * len(dv) / O.BRAKE); lead = T.t; };
    const drift = t => { const u = clamp((t - lead) / Tv, 0, 1), I = u - u * u * u + u * u * u * u / 2; return V(d0.x + dv.x * Tv * I, 0, d0.z + dv.z * Tv * I); }, vNow = V((now.pel.x - was.pel.x) * F, 0, (now.pel.z - was.pel.z) * F);
    setLead(now, vNow, way === 'c' && waiting ? S.qs : q);
    // LEFTOVERS: what a bone and its speed are off the track at the moment the track takes over; gone, with no jerk at either end, after die seconds
    let rest = null; const leave = (pose, prev, track, trackPrev, die) => { rest = { t0: T.t, die, b: {} }; for (const k of [...BONES, 'py', 'tyL', 'tyR']) { const g_ = (X) => k === 'py' ? V(0, X.pel.y, 0) : k === 'tyL' ? V(0, X.toeL.y, 0) : k === 'tyR' ? V(0, X.toeR.y, 0) : X[k], x = sub(g_(pose), g_(track)), xp = sub(g_(prev), g_(trackPrev)); rest.b[k] = [x, V((x.x - xp.x) * F, (x.y - xp.y) * F, (x.z - xp.z) * F)]; } };
    const off = k => { if (!rest) return V(0, 0, 0); const T_ = rest.die, u = (T.t - rest.t0) / T_; if (u >= 1) return V(0, 0, 0); const [x, v] = rest.b[k], a = 1 - u * u * u * (10 - 15 * u + 6 * u * u), b = T_ * u * (1 - u) ** 3 * (1 + 3 * u); return V(x.x * a + v.x * b, x.y * a + v.y * b, x.z * a + v.z * b); };
    // THE FEET: planted, a foot stays where it came down and moves only as the recording's own does; in the air it goes the track's way, its offset turning into the one it must land with
    const feet = {}; for (const f of SD) { const st = last.feet[f === 'L' ? 1 : -1].st === 'plant'; feet[f] = { down: st, x: now[TOE[f]].x, z: now[TOE[f]].z, wx: now[TOE[f]].x, wz: now[TOE[f]].z, e: null, g: 0, jog: st, px: null }; }
    const jogP = () => loc(jg.J), jNow = () => { const p = jogP(); return p; };
    let hist = [was, now], jp = jNow(), curve = null, entered = !waiting || way === 'e' || way === 'b' || way === 'a', kin = null;
    if (way === 'b') leave(now, was, S0, poseAt(S, q - 1), O.DIE); if (way === 'c' && !waiting) leave(now, was, S0, poseAt(S, q - 1), O.SOFT);
    if (way === 'd') { const E = poseAt(S, qe), E1 = poseAt(S, qe + 1), E_ = poseAt(S, qe - 1), rel = (X, k) => /^toe/.test(k) ? sub(X[k], V(X.pel.x, 0, X.pel.z)) : k === 'py' ? V(0, X.pel.y, 0) : X[k]; curve = k => { const a = rel(now0, k), v = (() => { const b = rel(was0, k); return V((a.x - b.x) * F, (a.y - b.y) * F, (a.z - b.z) * F); })(), b = rel(E, k), p = rel(E1, k), r = rel(E_, k), w = V((p.x - r.x) * 60, (p.y - r.y) * 60, (p.z - r.z) * 60), u = clamp(T.t / Te, 0, 1), u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = (u3 - 2 * u2 + u) * Te, h2 = 3 * u2 - 2 * u3, h3 = (u3 - u2) * Te, y = x => a[x] * h0 + v[x] * h1 + b[x] * h2 + w[x] * h3; return V(y('x'), y('y'), y('z')); }; }
    // the hips' height (d, e): from where they are, with their speed, down to the set move's, no faster than SINK
    const y0 = now.pel.y - S0.pel.y, yv = (now.pel.y - was.pel.y - (S0.pel.y - poseAt(S, q - 1).pel.y)) * F, sink = y => { const T_ = Math.max(O.SINK, Te), u = T.t / T_; if (u >= 1) return y; const a = 1 - u * u * u * (10 - 15 * u + 6 * u * u), b = T_ * u * (1 - u) ** 3 * (1 + 3 * u); return y + y0 * a + yv * b; };
    const now0 = now, was0 = was;
    T.sup = S.sup; T.kick = S.kick; T.step = dt => {
      T.t += dt; const t = T.t, inWay = t < Te - 1e-9; T.q += dt * F; if (T.q > S.n - 1) T.q = S.n - 1; const q = T.q, SP = poseAt(S, q);
      const useJog = (way === 'a' && t < O.FADE) || ((way === 'e' || (way === 'c' && waiting)) && inWay); if (useJog) { jg.step(dt * rate); jp = jNow(); }
      // the track: what the bones follow at this moment
      const w = way === 'a' ? ease(t / O.FADE) : way === 'e' ? ease(t / Te) : way === 'c' && waiting && inWay ? 0 : 1, wu = way === 'e' ? ease(t / Math.min(Te, 0.18)) : w, N = {};
      if (way === 'c' && waiting && !inWay && !entered) { entered = true; T.q = S.qs + (t - Te) * F; const Sq = poseAt(S, T.q), a = hist[1], b = hist[0], v = V((a.pel.x - b.pel.x) * F, 0, (a.pel.z - b.pel.z) * F); T.t -= dt; setLead(a, v, T.q - 1); leave(a, b, poseAt(S, T.q - 1), poseAt(S, T.q - 2), O.SOFT); T.t = t; for (const f of SD) if (!feet[f].down) feet[f].e = 'join'; }
      const SQ = poseAt(S, T.q), hipsRel = (X, k) => V(X[k].x - X.pel.x, X[k].y, X[k].z - X.pel.z);
      if (way === 'c' && waiting && inWay) { const k = ease(t / Te) * 0.12; kin = V(vNow.x, 0, vNow.z); N.pel = V(hist[1].pel.x + kin.x * (1 - k) * dt, jp.pel.y, hist[1].pel.z + kin.z * (1 - k) * dt); for (const b of BONES) N[b] = jp[b]; }
      else { const d = drift(t); N.pel = V(SQ.pel.x + d.x, 0, SQ.pel.z + d.z); if (curve && inWay) { for (const b of BONES) N[b] = curve(b); N.pel.y = sink(SQ.pel.y); } else { for (const b of BONES) { const k = UP.includes(b) ? wu : w; N[b] = add(k < 1 ? lerp(jp[b], SQ[b], k) : SQ[b], off(b)); } N.pel.y = way === 'd' || way === 'e' ? sink(SQ.pel.y) : (w < 1 ? jp.pel.y + (SQ.pel.y - jp.pel.y) * w : SQ.pel.y) + off('py').y; } }
      for (const f of SD) { const k = TOE[f], X = feet[f]; let R;   // R: where the track has this foot, beside the hips
        if (way === 'c' && waiting && inWay) R = hipsRel(jp, k); else if (curve && inWay) { R = curve(k); if (!X.down) { const u = t / Te; R = V(R.x, Math.max(R.y, D.pad + 0.035 * Math.sin(Math.PI * u)), R.z); } } else { const a = hipsRel(SQ, k); R = w < 1 ? lerp(hipsRel(jp, k), a, w) : a; R = V(R.x, R.y + off('ty' + f).y, R.z); }
        const tx = N.pel.x + R.x, tz = N.pel.z + R.z; if (way === 'a') { N[k] = V(tx, R.y, tz); X.down = w > 0.5 ? isDown(S, f, T.q) : jg.J.feet[f === 'L' ? 1 : -1].st === 'plant'; continue; }
        const pre = inWay && (way !== 'b'); let on; if (pre && waiting && t < Tl) on = X.down && f === P.on && (way === 'd' ? t < Math.min(Tl * 0.45, P.left) && X.jog : jg.J.feet[f === 'L' ? 1 : -1].st === 'plant' && w < 0.7); else on = isDown(S, f, T.q) && (X.down || R.y < D.pad + 0.03 || (T.q - S.con[f].filter(c => c[0] <= T.q + 0.5).pop()[0]) / F > 0.12); if (pre && early && f === P.on) on = true;
        if (way === 'b' && on && !X.held) { const far = X.down ? Math.hypot(X.x - tx, X.z - tz) : 0; if (far > 0.15) { X.hop = 0.12; } } if (X.hop > 0) { X.hop -= dt; on = false; } if (on) X.held = true; else if (!(X.hop > 0)) X.held = false;   // b: a foot too far from where the set move has it is taken up and put there
        const src = pre && waiting && t < Tl ? null : V(SQ[k].x, 0, SQ[k].z);
        if (on) { if (!X.down) { X.down = true; X.x = X.wx; X.z = X.wz; X.px = null; T.landed = T.landed || {}; if (!T.landed[f]) T.landed[f] = t; X.fall = true; } if (src) { if (X.px) { X.x += src.x - X.px.x; X.z += src.z - X.px.z; } X.px = src; } N[k] = V(X.x, D.pad + Math.max(0, R.y - D.pad), X.z); X.e = null; }
        else { if (X.e === 'join') { const h = hist[1][k], g_ = hist[0][k]; X.e = { x: 2 * h.x - g_.x - tx, z: 2 * h.z - g_.z - tz }; X.g = 0; } if (X.down || !X.e) { X.e = { x: (X.down ? X.x : 2 * now0[k].x - was0[k].x) - tx, z: (X.down ? X.z : 2 * now0[k].z - was0[k].z) - tz }; X.g = 0; if (!X.down && t > dt * 1.5) X.e = { x: 0, z: 0 }; if (X.down) { X.down = false; T.lifted = T.lifted || {}; if (T.lifted[f] === undefined) T.lifted[f] = t; } }
          const ql = nextLand(S, f, T.q), tl = X.hop > 0 ? X.hop + dt : Math.max(dt, (ql - T.q) / F), qAt = Math.min(S.n - 1, ql); X.g = Math.min(1, X.g + (1 - X.g) * dt / tl); const D1 = drift(1e9), Dl = drift(t + tl), share = ql === Infinity ? 0 : f === S.kick ? 1 : 0.5, e = ease(X.g);
          N[k] = V(tx + X.e.x * (1 - e) + (D1.x - Dl.x) * share * e, Math.max(R.y, D.pad + (X.g < 0.9 ? 0.012 : 0)), tz + X.e.z * (1 - e) + (D1.z - Dl.z) * share * e); X.px = null; }
        X.wx = N[k].x; X.wz = N[k].z; }
      // THE HIPS' HEIGHT (d, e): low enough that every leg on the floor can reach its foot, found ahead by a soft spring
      if (way === 'd' || way === 'e') { let need = 0; const hl = long(N.hl, 1); for (const f of SD) { const X = feet[f], sg = f === 'L' ? 1 : -1, near = X.down ? 1 : nextLand(S, f, T.q) - T.q < 8 ? 0.8 : 0; if (!near) continue; const hip = add(N.pel, hl, sg * D.hipW), ank = add(N[TOE[f]], long(N['ank' + f], Math.hypot(D.ball, D.up))), h = Math.hypot(ank.x - hip.x, ank.z - hip.z), L = D.leg * 0.985, can = ank.y + Math.sqrt(Math.max(0.09, L * L - h * h)); need = Math.max(need, (hip.y - can) * near); }
        need = clamp(need, 0, 0.16); const W = 32; T.lowV += (W * W * (need - T.low) - 2 * W * T.lowV) * dt; T.low = Math.max(0, T.low + T.lowV * dt); N.pel.y -= T.low; }
      T.qs_.push(T.q); hist = [hist[1], N]; T.pose = N; const J = joints(N, T.gave, T.knee); for (const f of SD) { const X = feet[f], sg = f === 'L' ? 1 : -1; J.feet[sg].st = X.down ? 'plant' : 'swing'; if (X.fall) { X.fall = false; J.falls.push({ s: sg, x: J['toe' + f].x, z: J['toe' + f].z, yaw: J.feet[sg].yaw }); } }
      T.inWay = way === 'a' ? t < O.FADE : way === 'b' ? t < O.DIE : t < Te || (way === 'c' && t < Te + O.SOFT); return T.world(J); };
    T.world = J => { const o = turnJ(J, Math.cos(th), Math.sin(th), 0, 0), k = rotY(V(o0.x, 0, o0.z), Math.cos(th), Math.sin(th)); for (const n in o) if (o[n] && o[n].x !== undefined && n !== 'chestLeft' && n !== 'hipLeft') o[n] = V(o[n].x + k.x, o[n].y, o[n].z + k.z); o.falls = J.falls.map(f => { const p = rotY(V(f.x, 0, f.z), Math.cos(th), Math.sin(th)); return { s: f.s, x: p.x + k.x, z: p.z + k.z, yaw: f.yaw + th }; }); o.feet = {}; for (const i of [1, -1]) o.feet[i] = { ...J.feet[i], yaw: J.feet[i].yaw + th }; return o; };
    return T;
  }
  return { join, jogger, get, poseAt, joints, gap, ph, OPT, D, BONES, PART, copyJog, turnP, len, sub, rotY, wrap, V, ease, isDown, nextLand, F };
})();
if (typeof module !== 'undefined') module.exports = WayIn;
