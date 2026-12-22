// motion.js: the feet decide. One plain module that draws ZBall's stick skeleton from what the game already knows.
//
//   Motion.pose(S, dt) -> J      call it once every 120 Hz step, after the body has moved
//
// S is the man, filled in by the game. It is READ ONLY here, apart from S.mem, where this file keeps its own memory:
//   H, W          standing height, wingspan (m)
//   x, y, z       the floor point under his body (y: how high his feet are off the floor)
//   vx, vy, vz    his velocity;  yaw: his facing (0 = +z, + = turning to his left);  grounded
//   crouch        0..1, a defensive stance (optional);  hold: the ball is in both hands (optional)
//   hands         { L, R } world palm targets that win over the arms' own swing (optional)
//   near          [{ x, z, vx, vz }] the other bodies close by (optional): each man's legs keep to his own side
//   plant         the cut, exactly the game's own pl.rp (src/movereal.js): { phase: 'brake' | 'plant', ang, ux, uz (the way out),
//                 entry, dur, t, vin, vout }, with decel (m/s²) beside it; null when there is none
//   pivot         ctl.pivot (src/pivot.js): { foot: +1 right | -1 left, x, z } or null
//   gather        pl.finGather (src/finishing.js): { t, dur, hold, brake, vx0, vz0 } or null
// Taking off and landing are read from grounded, y and vy.
//
// THE RULES
//   1. The game moves the body. Nothing here writes x, z, velocity or facing.
//   2. A planted foot is a point on the floor (the ball of the foot). It does not move until the foot lifts. It may turn on the spot, and
//      the heel may come up over it. The leg is solved to it, so a planted foot cannot slide.
//   3. A foot lifts when the body has passed it as far as this speed and these legs take it, or when the leg cannot reach any more.
//      So steps come from the body's real path, not from a clock that hopes the body is keeping up.
//   4. An ankle is never drawn further from its hip than thigh plus shin.
//   5. A cut, a pivot and a finish are the same feet with a better idea of when and where the next one lands. There are no clips.
//
// Frame: y up; forward = (sin yaw, cos yaw); his left = (cos yaw, -sin yaw). Sides: +1 left, -1 right.
// Proportions: tools/anim-sandbox/skeleton-proportions.md, part A. Gait laws: motion brief 1 (the same ones src/anim.js uses).
'use strict';
const Motion = (() => {
  const G = 9.81, PI = Math.PI;
  const T = {               // every feel value in one place
    reach: 0.988,           // share of a straight leg that may be used
    lift: 1,                // how high a swinging foot comes up (1 = as measured)
    armSwing: 0.62,         // arm swing as a share of the legs' swing
    lean: 0.032,            // rad of trunk lean for each m/s² (real: atan(a/g), about 0.1; the game speeds up far harder than a man)
    leanMax: 0.42,          // rad
    hipRate: 13,            // rad/s the hips turn at most
    footTwist: 0.7,         // rad a hip can turn over a planted foot before the foot turns on its ball
    sink: 0.13,             // share of height the hips may sink to keep a foot on the floor
    margin: 0.029           // half a shoe's width as a share of height: how far legs stay from the line between two men
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), damp = (c, t, r, dt) => c + (t - c) * (1 - Math.exp(-r * dt));
  const V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z);
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), unit = a => { const l = len(a) || 1e-9; return V(a.x / l, a.y / l, a.z / l); };
  const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x), mix = (a, b, t) => V(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));
  // a critically damped spring: o = { x, v }
  const spring = (o, to, w, dt) => { const n = Math.max(1, Math.ceil(w * dt / 0.4)), h = dt / n; for (let i = 0; i < n; i++) { o.v += (w * w * (to - o.x) - 2 * w * o.v) * h; o.x += o.v * h; } return o.x; };

  /* THE BODY (skeleton-proportions.md, A1) */
  function dims(H, W) {
    const d = (H - 1.75) / 0.1, hs = Math.pow(H / 1.75, 0.3), D = { H, W, ankle: 0.040 * H, thigh: (0.245 + 0.0011 * d) * H, shin: (0.246 + 0.0038 * d) * H, heel: 0.030 * H, ball: 0.079 * H, toe: 0.043 * H };
    D.leg = D.thigh + D.shin; D.stand = D.ankle + 0.975 * D.leg; D.hipW = 0.008 + 0.086 * (D.ankle + D.leg);
    const S = 0.80 * H - D.stand, headTop = 0.075 * 1.75 * hs, headT = 0.065 * 1.75 * hs;
    D.spineB = 0.28 * S; D.lumbar = 0.41 * S; D.shY = 0.31 * S; D.thor = 0.864 * H - (D.stand + D.spineB + D.lumbar);
    D.neck = H - headTop - 0.864 * H; D.headCY = headTop - headT; D.headCZ = 0.004 * H; D.headR = (0.065 + 0.057 + 0.044) / 3 * 1.75 * hs;
    D.shW = 0.095 * H; const arm = W / 2 - D.shW; D.ua = 0.384 * arm; D.fa = 0.362 * arm; D.hand = 0.254 * arm;
    D.pad = 0.015 * H;      // the ball, heel and toe joints sit this far above the sole
    D.up = D.ankle - D.pad; // ankle above the ball of a flat foot
    return D;
  }

  /* CADENCE from speed and leg length. Walking: f* = 0.82 v*^0.43, share of a stride on the floor 0.67 - 0.13 v*². Running: f* = 0.744 +
     0.068 v* + 0.0407 v*², contact 0.626 v^-0.775 s (dynamic similarity: longer legs step slower and further). A hard start takes quick
     short steps, 4.6 a second (Standing and Maulder 2017). step: s from one landing to the next; tc: s a foot is down. */
  function cadence(sp, push, D, run, side) {
    const L = D.leg + D.ankle, w0 = Math.sqrt(G / L), vs = sp / Math.sqrt(G * L), k = Math.sqrt(L / 0.99);
    const fW = Math.max(1.25, 0.82 * Math.pow(Math.max(vs, 1e-3), 0.43) * w0), fR = (0.744 + 0.068 * vs + 0.0407 * vs * vs) * w0;
    let sW = 1 / fW, tW = clamp(0.67 - 0.13 * vs * vs, 0.55, 0.7) * 2 * sW, sR = 1 / fR, tR = Math.min(0.626 * Math.pow(Math.max(sp, 1), -0.775) * Math.sqrt(L / 0.93), 0.9 * sR);
    const w = Math.pow(clamp(push / 7.4, 0, 1), 1.5); sR = lerp(sR, k / 4.6, w); tR = lerp(tR, Math.min(tR, 0.17 * k), w);
    let step = lerp(sW, sR, run), tc = lerp(tW, tR, run);
    if (side > 0) { const q = k / (2.6 + 1.1 * sp); step = lerp(step, q, side); tc = lerp(tc, 1.1 * q, side); }   // sideways: quick, short push steps, a foot down a little more than half the time
    return { step, tc, k };
  }

  // A reversal is two feet's work: the foot that is down takes the first of the braking, and the plant foot comes down a moment into it, well ahead of him.
  const late = cut => 0.06 * smooth(110, 150, cut.ang);
  const LEFT = (yaw) => V(Math.cos(yaw), 0, -Math.sin(yaw)), FWD = yaw => V(Math.sin(yaw), 0, Math.cos(yaw));

  // Two bones from A toward B, bending toward pole. The end is B, or the nearest point the bones reach.
  function ik(A, B, a, b, pole) {
    const d = sub(B, A), L0 = len(d) || 1e-6, u = V(d.x / L0, d.y / L0, d.z / L0), L = clamp(L0, Math.abs(a - b) + 0.02 * (a + b), (a + b) * 0.9995);
    let p = add(pole, u, -dot(pole, u)); if (len(p) < 1e-5) p = add(V(0, 0, 1), u, -u.z); p = unit(p);
    const c = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), s = Math.sqrt(1 - c * c);
    return { mid: add(add(A, u, a * c), p, a * s), end: add(A, u, L), L };
  }

  /* A PLANTED FOOT. F.x, F.z: the ball of the foot on the floor. heel: rad the heel is up (the foot rolls over its ball). toe: rad the toes are up
     (it has just come down on its heel and rolls onto the sole). Returns ankle, heel, ball, tip above the floor. */
  function footOnFloor(F, D, heel, toe) {
    const f = FWD(F.yaw), at = (fw, up) => V(F.x + f.x * fw, up, F.z + f.z * fw);
    if (toe > 1e-4) { const c = Math.cos(toe), s = Math.sin(toe), h0 = -(D.ball + D.heel), r = (fw, up) => at(h0 + fw * c - up * s, D.pad + fw * s + up * c);
      return { ank: r(D.heel, D.up), heel: at(h0, D.pad), ball: r(D.ball + D.heel, 0), tip: r(D.ball + D.heel + D.toe, 0) }; }
    const c = Math.cos(heel), s = Math.sin(heel), r = (bk, up) => at(-(bk * c - up * s), D.pad + bk * s + up * c);
    return { ank: r(D.ball, D.up), heel: r(D.ball + D.heel, 0), ball: at(0, D.pad), tip: at(D.toe, D.pad) };
  }
  // The same foot in the air: from the ankle, pitch + = toes up.
  function footInAir(ank, yaw, pitch, D) {
    const f = FWD(yaw), c = Math.cos(pitch), s = Math.sin(pitch), at = (fw, up) => V(ank.x + f.x * (fw * c - up * s), ank.y + fw * s + up * c, ank.z + f.z * (fw * c - up * s));
    return { ank, heel: at(-D.heel, -D.up), ball: at(D.ball, -D.up), tip: at(D.ball + D.toe, -D.up) };
  }

  function segDist(p1, q1, p2, q2) {
    const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b; let s = den > 1e-12 ? clamp((b * f - c * e) / den, 0, 1) : 0, t = (b * s + f) / e;
    if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); } return len(sub(add(p1, d1, s), add(p2, d2, t)));
  }

  function fresh(S) {
    const D = dims(S.H, S.W || S.H * 1.06), m = { D, run: 0, t: 0, x: S.x, z: S.z, hy: S.yaw, hv: 0, ax: 0, az: 0, pvx: S.vx, pvz: S.vz, ux: Math.sin(S.yaw), uz: Math.cos(S.yaw), moving: false, still: 9,
      pel: { x: D.stand - 0.012 * S.H, v: 0 }, crouch: { x: 0, v: 0 }, lx: { x: 0, v: 0 }, lz: { x: 0, v: 0 }, ty: { x: 0, v: 0 }, hd: { x: S.yaw, v: 0 }, tw: { x: 0, v: 0 }, ro: { x: 0, v: 0 }, hold: 0, sh: { x: 0, z: 0 }, air: null, cut: null, td: 9, last: 1, feet: {}, arm: {}, falls: [] };
    for (const s of [1, -1]) {
      const h = home(S, m, s, S.yaw, 0.07 * S.H);
      m.feet[s] = { s, st: 'plant', x: h.x, z: h.z, yaw: S.yaw + s * 0.12, heel: 0, toe: 0, age: 9, rem: 0, dur: 0.3, ank: V(h.x, D.ankle, h.z), pitch: 0, why: 'stand' };
      m.arm[s] = { p: { x: 0.05, v: 0 }, a: { x: 0.1, v: 0 }, e: { x: 0.3, v: 0 }, w: { x: 0.2, v: 0 } };
    }
    return m;
  }
  // Where the ball of the foot belongs under a body at o, w either side of the middle
  function home(o, m, s, yaw, w) { const l = LEFT(yaw), f = FWD(yaw), k = (0.05 + 0.024 * m.run) * m.D.H; return V(o.x + l.x * s * w + f.x * k, 0, o.z + l.z * s * w + f.z * k); }

  /* WHERE THE BODY WILL BE, t seconds from now, as far as the game has said: a cut's own curve, a finish's own braking, a stop at the rate he is
     braking, or straight on. Returns { x, z, vx, vz }. */
  function ahead(S, m, t) {
    const P = S.plant, g = S.gather, sp = Math.hypot(S.vx, S.vz);
    if (P && P.phase === 'plant' && P.vin) {
      const I = q => q * q * q - 0.5 * q * q * q * q, a = clamp(P.t / P.dur, 0, 1), b = clamp((P.t + t) / P.dur, 0, 1), k = P.dur * (I(b) - I(a)), l = P.dur * (b - a), over = Math.max(0, P.t + t - P.dur), q = b * b * (3 - 2 * b);
      return { x: S.x + P.vin.x * l + (P.vout.x - P.vin.x) * k + P.vout.x * over, z: S.z + P.vin.z * l + (P.vout.z - P.vin.z) * k + P.vout.z * over, vx: lerp(P.vin.x, P.vout.x, q), vz: lerp(P.vin.z, P.vout.z, q) };
    }
    if (g && g.dur > 0) { const hold = g.hold || 0, br = g.brake == null ? 0.3 : g.brake, I = q => { const u = clamp((q / g.dur - hold) / (1 - hold), 0, 1); return q - br * g.dur * (1 - hold) * (u * u * u - 0.5 * u * u * u * u); }, d = I(g.t + t) - I(g.t), u = clamp(((g.t + t) / g.dur - hold) / (1 - hold), 0, 1), k = 1 - br * u * u * (3 - 2 * u);
      return { x: S.x + g.vx0 * d, z: S.z + g.vz0 * d, vx: g.vx0 * k, vz: g.vz0 * k }; }
    const br = P && P.phase === 'brake' ? (S.decel || 6) : Math.max(0, -(m.ax * m.ux + m.az * m.uz)), lo = P && P.phase === 'brake' ? Math.min(sp, P.entry) : 0;
    if (br > 1 && sp > 0.05) { const tb = Math.min(t, (sp - lo) / br), d = sp * tb - 0.5 * br * tb * tb + lo * (t - tb), v = sp - br * tb, k = 1 / sp; return { x: S.x + S.vx * k * d, z: S.z + S.vz * k * d, vx: S.vx * k * v, vz: S.vz * k * v }; }
    return { x: S.x + S.vx * t, z: S.z + S.vz * t, vx: S.vx, vz: S.vz };
  }

  /* TWO MEN: the line half way between two bodies. Each man's feet and shins stay on his own side of it, half a shoe short of it, and both men work out the
     same line from the same two bodies, so their legs cannot pass through each other. */
  function ownSide(S, p, t, o, D, slack = 0) {
    let q = p; if (!S.near) return q;
    for (const n of S.near) {
      const nx = n.x + (n.vx || 0) * t - o.x, nz = n.z + (n.vz || 0) * t - o.z, d = Math.hypot(nx, nz); if (d > 1.9 * D.H / 1.9 || d < 1e-3) continue;
      const ux = nx / d, uz = nz / d, lim = Math.max(0.012, d / 2 - T.margin * D.H) + slack, k = (q.x - o.x) * ux + (q.z - o.z) * uz;
      if (k > lim) q = V(q.x - ux * (k - lim), q.y, q.z - uz * (k - lim));
    }
    return q;
  }
  // the same for a whole foot: p is its ball, reach m of it lie ahead of that and D.ball + D.heel behind
  function footSide(S, p, yaw, t, o, D, fore = D.toe, aft = D.ball + D.heel) {
    if (!S.near) return p; const f = FWD(yaw); let q = p;
    for (const k of [0, fore, -aft]) { const a = V(q.x + f.x * k, 0, q.z + f.z * k), b = ownSide(S, a, t, o, D); q = V(q.x + b.x - a.x, p.y, q.z + b.z - a.z); } return q;
  }
  const pastLine = (S, p, D) => { const f = FWD(p.yaw), q0 = V(p.x + f.x * D.toe, 0, p.z + f.z * D.toe), q = ownSide(S, p, 0, S, D, 0.4 * T.margin * D.H), q1 = ownSide(S, q0, 0, S, D, 0.4 * T.margin * D.H); return Math.hypot(q1.x - q0.x, q1.z - q0.z) + Math.hypot(q.x - p.x, q.z - p.z); };

  // The highest a hip joint can be with its planted foot where it is (the heel may be up as far as most), or -1: out of reach.
  function hipMost(F, D, hx, hz, most) {
    const Lm = D.leg * T.reach; let best = -1;
    for (let i = 0; i <= 6; i++) { const a = footOnFloor(F, D, most * i / 6, i ? 0 : F.toe).ank, h2 = Lm * Lm - (a.x - hx) ** 2 - (a.z - hz) ** 2; if (h2 > 0) best = Math.max(best, a.y + Math.sqrt(h2)); }
    return best;
  }

  function pose(S, dt) {
    let m = S.mem;
    if (!m || m.D.H !== S.H || m.D.W !== (S.W || S.H * 1.06) || Math.hypot(S.x - m.x, S.z - m.z) > 0.4 + 3 * Math.hypot(S.vx, S.vz) * dt) m = S.mem = fresh(S);   // a new body, or put somewhere else: his feet are under him
    const D = m.D, H = D.H, F = m.feet, sp = Math.hypot(S.vx, S.vz), cut = S.plant, dtS = Math.max(dt, 1e-4);
    m.x = S.x; m.z = S.z; m.t += dt; m.falls.length = 0;

    /* 1. HOW THE BODY IS MOVING */
    { let ax = (S.vx - m.pvx) / dtS, az = (S.vz - m.pvz) / dtS; const a = Math.hypot(ax, az), k = a > 13 ? 13 / a : 1; m.ax = damp(m.ax, ax * k, 26, dt); m.az = damp(m.az, az * k, 26, dt); m.pvx = S.vx; m.pvz = S.vz; }
    if (sp > 0.12) { m.ux = S.vx / sp; m.uz = S.vz / sp; }
    const u = V(m.ux, 0, m.uz), along = m.ax * u.x + m.az * u.z, vT = 0.67 * Math.sqrt(G * (D.leg + D.ankle));   // walking turns to running at about 2.1 m/s
    m.wantRun = m.wantRun ? sp > vT - 0.15 : sp > vT || (along > 5 && sp > 0.5);
    m.run = clamp(m.run + (m.wantRun ? 1 : -1) * dt / 0.22, 0, 1);
    const side = smooth(0.5, 0.85, Math.abs(u.x * Math.cos(m.hy) - u.z * Math.sin(m.hy))) * smooth(0.3, 0.8, S.crouch || 0);
    const run = m.run, g = cadence(sp, Math.max(0, along), D, run, side), minSwing = clamp(0.55 * (2 * g.step - g.tc), 0.17 * g.k, 0.36 * g.k);
    m.moving = m.moving ? sp > 0.12 : sp > 0.28; m.still = m.moving ? 0 : m.still + dt; m.td += dt;
    m.g = g;

    /* 2. IN THE AIR */
    if (!S.grounded) return airborne(S, m, dt, sp, u);
    if (m.air) landed(S, m);

    /* 3. THE CUT: which foot takes it, and when it has to be down */
    const pv = S.pivot && S.pivot.foot ? S.pivot : null; let warp = 1, wantYaw, tight = false;
    const sliding = m.slid = (S.crouch || 0) > 0.3 && (sp > 0.4 ? Math.abs(Math.sin(Math.atan2(u.x, u.z) - S.yaw)) > 0.7 : !!m.slid);   // a slide turns back on its own push steps, without a turn of the body
    if (cut && !pv && !sliding) {
      const inY = Math.atan2(cut.phase === 'plant' ? cut.vin.x : S.vx, cut.phase === 'plant' ? cut.vin.z : S.vz), turn = wrap(Math.atan2(cut.ux, cut.uz) - inY);
      const lands = s => { const f = F[s], o = F[-s]; return f.st === 'swing' ? f.rem : o.st === 'swing' ? o.rem + g.step : Math.max(minSwing, g.step); };
      if (cut.phase === 'brake') {
        const tb = Math.max(0, (sp - cut.entry) / (S.decel || 6)) + late(cut), sides = Math.abs(turn) > 2.6 ? [1, -1] : [turn > 0 ? -1 : 1]; let best = null;
        for (const s of sides) for (let n = 0; n < 4; n++) { const t = lands(s) + 2 * n * g.step, r = Math.log(t / Math.max(0.03, tb)); if (!best || Math.abs(r) < Math.abs(best.r)) best = { r, s, t }; }
        warp = clamp(best.t / Math.max(0.03, tb), 0.72, 1.5); m.next = best.s;   // the braking steps are hurried or drawn out a little so that the outside foot lands as the plant begins
      } else if (!m.cut) {
        const left = cut.dur - cut.t, end = ahead(S, m, left * 0.9), out = Math.abs(turn) > 2.6 ? 0 : turn > 0 ? -1 : 1; let best = null;
        for (const s of [1, -1]) {
          const f = F[s]; let c = out && s !== out ? 0.05 + 0.1 * smooth(0.8, 1.6, Math.abs(turn)) : 0;   // the outside foot, unless the other is there much sooner (a crossover cut); to go straight back, one that ends up ahead of him
          if (f.st === 'plant') c += 4 * Math.max(0, Math.hypot(f.x - end.x, f.z - end.z) - 0.25 * H) + (f.age > 0.12 ? 0.05 : 0) + smooth(110, 150, cut.ang) * 2 * Math.max(0, 0.13 * H - (f.x - end.x) * Math.sin(inY) - (f.z - end.z) * Math.cos(inY)); else c += Math.max(f.rem * 0.8, 0.13 * (1 - f.rem / f.dur));
          if (s === m.next) c -= 0.2;                             // the one the braking steps were timed for
          if (!best || c < best.c) best = { s, c };
        }
        const f = F[best.s], tn = Math.abs(turn) > 2.6 ? Math.abs(turn) * -best.s : turn;   // straight back: he turns away from the plant foot
        m.cut = { s: best.s, y0: m.hy, dy: tn + wrap(inY - m.hy), foot: inY + tn * 0.5, in: inY };
        if (f.st === 'swing' && !f.fix) {                                // in the air: down as soon as a leg can bring it (no foot flies faster than about 13 m/s)
          const tg = landing(S, m, f, Math.min(f.rem, 0.08), { g, wide: 0.03 * H, shift: 0, wantYaw: m.hy, cut, sp }), fw = FWD(tg.yaw), far = Math.hypot(tg.x - fw.x * D.ball - f.ank.x, tg.z - fw.z * D.ball - f.ank.z) + Math.max(0, f.ank.y - D.ankle) * 0.7;
          f.tg = tg; f.rem = Math.min(f.rem, Math.max(0.035, far / 11, late(cut)));
        }
      }
      if (cut.phase === 'plant' && m.cut) { wantYaw = m.cut.y0 + m.cut.dy * smooth(0.02, 1, cut.t / cut.dur); tight = true; }
    }
    if (m.cut && !(cut && cut.phase === 'plant')) m.cut = null;
    // A FINISH: no move of its own. The running steps are hurried or drawn out a little so that one lands a running contact before he leaves the floor.
    if (S.gather && !pv) {
      const R = S.gather.dur - S.gather.t, con = Math.min(0.15 * g.k, 0.3 * S.gather.dur), tb = R - con; let best = null;
      if (tb > 0.03) { for (const s of [1, -1]) for (let n = 0; n < 2; n++) { const f = F[s], o = F[-s], t = (f.st === 'swing' ? f.rem : o.st === 'swing' ? o.rem + g.step : Math.max(minSwing, g.step)) + 2 * n * g.step, r = Math.log(t / tb); if (!best || Math.abs(r) < Math.abs(best.r)) best = { r, s, t }; }
        warp = clamp(best.t / tb, 0.7, 1.5); m.off = best.s; }
    } else m.off = 0;

    /* 4. THE HIPS TURN, and only as far as the feet let them */
    if (wantYaw === undefined) {
      const d = wrap(Math.atan2(u.x, u.z) - S.yaw), a = Math.abs(d), o = a < 1.05 ? 0.7 * a : 0.735 * clamp((2.5 - a) / 1.45, 0, 1);   // the legs run where he goes, his chest looks where he faces: the hips sit between (a slide keeps them on the facing)
      wantYaw = m.hy + wrap(S.yaw + (pv ? 0 : Math.sign(d) * o * smooth(0.6, 1.6, sp) * (1 - 0.85 * (S.crouch || 0))) - m.hy);
    }
    { const o = { x: m.hy, v: m.hv }; spring(o, wantYaw, tight ? 34 : pv ? 26 : 17, dt); m.hv = clamp(o.v, -T.hipRate, T.hipRate); m.hy += clamp(o.x - m.hy, -T.hipRate * dt, T.hipRate * dt); }
    for (const s of [1, -1]) { const f = F[s]; if (f.st !== 'plant') continue;
      const d = wrap(m.hy - f.yaw), lim = pv && f.s === -pv.foot ? 0.35 : m.moving || pv ? T.footTwist : T.footTwist + 0.15; f.turning = damp(f.turning || 0, 0, 14, dt);
      if (Math.abs(d) > lim) {
        if (m.moving || pv || F[-s].st !== 'plant') { const e = clamp(d - Math.sign(d) * lim, -15 * dt, 15 * dt); f.yaw += e; f.turning = Math.min(1, f.turning + Math.abs(e) * 6); }   // the foot turns on its ball under him, its heel light
        else { m.hy -= d - Math.sign(d) * lim; m.hv *= 0.5; }                                                                                               // standing: the hips wait for the feet to step round
      } }
    const hipL = LEFT(m.hy), hipF = FWD(m.hy);

    /* 5. THE FEET: who lifts, who lands, where */
    const wide = lerp(lerp(0.036, 0.02, run), 0.065, (S.crouch || 0)) * H, wStand = lerp(0.066, 0.105, Math.max(S.crouch || 0, S.hold ? 0.5 : 0)) * H, sink = (m.cut ? lerp(0.09, 0.17, smooth(60, 140, cut.ang)) : lerp(T.sink, 0.07, run)) * H;
    const shift = clamp(-along * 0.02, -0.11, 0.12) * H / 1.9, half = sp * g.tc / 2;
    const hipAt = s => V(S.x + m.sh.x + hipL.x * s * D.hipW, 0, S.z + m.sh.z + hipL.z * s * D.hipW), low = D.stand - sink;
    const lagOf = f => { const h = home(S, m, f.s, m.hy, wide); return -((f.x - h.x) * u.x + (f.z - h.z) * u.z); };
    const canReach = f => { const h = hipAt(f.s); return hipMost(f, D, h.x, h.z, 1.05) >= low; };
    const lift = (f, rem, why) => { const h = hipAt(f.s); f.st = 'swing'; f.why = why; f.rem = f.dur = f.d0 = Math.max(0.05, rem); f.r0 = V(f.ank.x - h.x, f.ank.y, f.ank.z - h.z); f.p0 = f.pitch; f.y0 = clamp(wrap(f.yaw - m.hy), -0.9, 0.9); f.v0 = sp; f.tg = null; f.fix = null; f.ext = 0; f.timed = !!m.cut; f.e = f.de = f.rel = null; f.ofs = null; f.low = why === 'settle'; f.arc = null; m.last = f.s; };
    for (const s of [1, -1]) { const f = F[s]; if (f.st === 'plant') f.age += dt; }

    if (pv) pivotFeet(S, m, pv, dt, lift, hipAt);
    else if (m.moving) {
      m.first = F[1].st === 'plant' && F[-1].st === 'plant' && F[1].age > 0.2 && F[-1].age > 0.2 && along > 1.5;   // off from standing: the first foot goes at once
      const pf = [F[1], F[-1]].filter(f => f.st === 'plant').map(f => ({ f, over: lagOf(f) - (half - shift) + (m.first ? 0.4 : 0), bad: !canReach(f), line: pastLine(S, f, D) }));
      const locked = f => (m.cut && m.cut.s === f.s && cut.t < cut.dur - dt) || (S.gather && m.off === f.s && S.gather.dur - S.gather.t < 0.24 && f.age < 0.24);
      const go = f => { const o = F[-f.s]; let rem = o.st === 'plant' ? Math.max(minSwing, g.step - o.age) : o.rem + g.step; if (m.cut && f.s !== m.cut.s) rem = Math.max(0.16, cut.dur - cut.t); return Math.min(rem, 1.08 * (2 * g.step - g.tc) + 0.02); };
      if (pf.length === 2) {
        const c = pf.filter(q => q.bad || (!locked(q.f) && (q.over >= 0 || q.line > 0.01))).sort((a, b) => (b.bad - a.bad) || (Math.abs(a.over - b.over) < 0.02 ? (a.f.s === m.last) - (b.f.s === m.last) : b.over - a.over));
        if (c.length) lift(c[0].f, go(c[0].f), c[0].bad ? 'reach' : 'step');
      } else if (pf.length === 1) {
        const q = pf[0], o = F[-q.f.s], fly = Math.max(0, g.step - g.tc) + 0.012;
        if (q.bad || (!locked(q.f) && q.over >= 0 && (run > 0.5 ? o.rem <= fly : false))) lift(q.f, go(q.f), q.bad ? 'reach' : 'step');
        else if ((q.over > 0 || q.line > 0.01) && !m.cut) o.rem = Math.min(o.rem, Math.max(0.02, o.rem - dt * clamp(Math.max(q.over, 3 * q.line) / (0.06 * H), 0, 2)));   // the body is past his standing foot, or another man is over it: the other one hurries
      }
      for (const s of [1, -1]) if (m.cut && F[s].st === 'swing' && s !== m.cut.s && !F[s].timed && (F[s].timed = true) && F[s].rem > 0.09) { const r = Math.max(0.08, cut.dur - cut.t); F[s].rem = clamp(r, F[s].rem * 0.6, Math.max(F[s].rem, r)); F[s].dur = Math.max(F[s].dur, F[s].rem); }
    } else {
      // standing: a foot that is not where it belongs steps there, one at a time
      const c = [F[1], F[-1]].map(f => { const h = ownSide(S, home(S, m, f.s, wantYaw, wStand), 0, S, D), d = Math.hypot(f.x - h.x, f.z - h.z), a = Math.abs(wrap(wantYaw - f.yaw)); return { f, e: Math.max(d / (0.05 * H), a / 0.5, pastLine(S, f, D) > 0.01 ? 3 : 0, canReach(f) ? 0 : 3), a }; });
      if (F[1].st === 'plant' && F[-1].st === 'plant') { const turn = wrap(wantYaw - m.hy), q = c.sort((a, b) => Math.abs(turn) > 0.3 ? (b.f.s === Math.sign(turn)) * (b.a > 0.35) - (a.f.s === Math.sign(turn)) * (a.a > 0.35) || b.e - a.e : b.e - a.e)[0]; if (q.e > 1 && (m.still > 0.06 || q.e > 2.5) && F[-q.f.s].age > 0.03) lift(q.f, 0.2 * g.k, 'settle'); }
    }

    // the swinging feet: a landing spot worked out afresh every step from where the body will be
    for (const s of [1, -1]) {
      const f = F[s]; if (f.st !== 'swing') continue;
      f.rem -= dt * (f.why === 'pivot' || f.why === 'settle' || m.cut ? 1 : warp);
      const rem = Math.max(0, f.rem); if (!pv && !f.fix && rem < 0.05 && f.tg) f.fix = f.tg;   // the last twentieth of a second: it lands where it was going to
      if (!pv) f.tg = f.fix || landing(S, m, f, rem, { g, wide: m.moving ? wide : wStand, half, shift, wantYaw, cut, sp });
      if (f.rel && !f.arc) {                               // the plan moved the landing: the foot takes the time it needs to get there (11 m/s past the hip, a tenth of a second more at most)
        const h = hipAt(s), a = ahead(S, m, rem), fw = FWD(f.tg.yaw), q = 1 - rem / f.dur, need = Math.hypot(f.tg.x - fw.x * D.ball - a.x - (h.x - S.x) - f.rel.x, f.tg.z - fw.z * D.ball - a.z - (h.z - S.z) - f.rel.z) / 11;
        if (f.rem < need && q > 0.2 && q < 0.97 && f.ext < 0.1) { const e = Math.min(need - f.rem, 0.1 - f.ext); f.ext += e; f.rem += e; f.dur = f.rem / (1 - q); }
      }
      if (f.rem <= 0) {                                    // down: here, for as long as he stands on it
        const h = hipAt(s); let p = reachable(f.tg, h, m.pel.x, D); if (!pv) p = footSide(S, V(p.x, 0, p.z), f.tg.yaw, 0, S, D);
        const walk = 1 - run; f.st = 'plant'; f.x = p.x; f.z = p.z; f.yaw = f.tg.yaw; f.age = 0; f.heel = 0; f.toe = m.moving && !m.cut && sp > 0.5 && dot(hipF, u) > 0.5 ? lerp(0.1, 0.24, walk) * smooth(0.5, 1.2, sp) : 0; f.timed = false; f.turning = 0;
        m.td = 0; m.stepT = g.step; m.falls.push({ s, x: f.x, z: f.z, yaw: f.yaw, why: f.why });
      }
    }

    /* 6. HOW HIGH THE HIPS ARE: the gait's own height, lower to brake, cut and pivot, and never higher than the planted legs reach */
    const brake = clamp(-along / 7, 0, 1) * smooth(0.6, 2, sp), pushing = clamp(along / 9, 0, 1);
    let cr = lerp(0.006, 0.022, run) + 0.035 * brake + 0.02 * pushing + 0.075 * (S.crouch || 0) + (pv ? 0.04 + 0.05 * smooth(0.1, 0.23, Math.hypot(S.x - pv.x, S.z - pv.z) / H) : S.hold ? 0.012 : 0) + (S.gather ? 0.05 * smooth(0, 1, S.gather.t / S.gather.dur) : 0);
    if (cut) cr = Math.max(cr, cut.phase === 'plant' ? lerp(0.035, 0.115, smooth(30, 170, cut.ang)) : lerp(0.035, 0.08, smooth(80, 150, cut.ang)));
    const cY = spring(m.crouch, cr, cut ? 16 : 11, dt), psi = clamp(m.td / Math.max(0.1, m.stepT || g.step), 0, 1);
    const bob = m.moving ? lerp(-0.008 * H * Math.cos(2 * PI * (psi - 0.08)) * smooth(0.5, 1.2, sp), 0.8 * bounce(psi, g.step, clamp(g.tc / g.step, 0.3, 0.98)), run) * (m.cut ? 0 : 1) : 0.0012 * H * Math.sin(m.t * 1.6);
    // lean: the trunk tips the way he is pushed; the hips go the other way under it
    const fast = 0.021 * sp * run, lim = T.leanMax, tx = clamp(m.ax * T.lean, -lim, lim) + u.x * fast, tz = clamp(m.az * T.lean, -lim, lim) + u.z * fast, sit = 1.9 * cY + 0.03;
    const back = Math.min(0, tx * hipF.x + tz * hipF.z) * 0.55, lx = spring(m.lx, tx - hipF.x * back + hipF.x * sit, 13, dt), lz = spring(m.lz, tz - hipF.z * back + hipF.z * sit, 13, dt);   // he never leans far back: braking sits him down instead
    m.sh.x = -lx * 0.075 * H; m.sh.z = -lz * 0.075 * H;
    const want = D.stand - 0.006 * H - cY * H + bob, tilt = m.ro.x * D.hipW;
    let cap = 9; for (const s of [1, -1]) { const f = F[s]; if (f.st !== 'plant') continue; const h = hipAt(s), y = hipMost(f, D, h.x, h.z, 1.05); if (y > 0) cap = Math.min(cap, y - s * tilt); }
    spring(m.pel, Math.min(want, cap), 24, dt); if (m.pel.x > cap) { m.pel.x = cap; m.pel.v = Math.min(m.pel.v, 0); }

    /* 7. THE LEGS */
    const J = {}, py = S.y + m.pel.x, P0 = V(S.x + m.sh.x, py, S.z + m.sh.z);
    legs(S, m, J, P0, dt, sp, run, g, u, half - shift, lagOf, S.y);
    return upper(S, m, J, P0, dt, sp, run, u);
  }

  // Running is bouncing: a push while a foot is down that carries his weight for the whole step, then a gravity arc. psi 0 at a landing, 1 at the next.
  function bounce(psi, Ts, sf) {
    const Tc = sf * Ts, Tf = Ts - Tc, v0 = G * Tf / 2, A = PI * G * Ts / (2 * Tc), t = psi * Ts;
    if (t < Tc) return -v0 * t + A * (Tc / PI) * (t - (Tc / PI) * Math.sin(PI * t / Tc)) - G * t * t / 2;
    const q = t - Tc; return v0 * q - G * q * q / 2;
  }

  // A spot the leg can come down on: the ball of a flat foot whose ankle the hip can reach.
  function reachable(p, h, hipY, D, k = 0.985) {
    const f = FWD(p.yaw), ax = p.x - f.x * D.ball, az = p.z - f.z * D.ball, R = Math.sqrt(Math.max(0.01, (D.leg * k) ** 2 - (hipY - D.ankle) ** 2)), d = Math.hypot(ax - h.x, az - h.z);
    if (d <= R) return { x: p.x, z: p.z, yaw: p.yaw }; const q = R / d; return { x: h.x + (ax - h.x) * q + f.x * D.ball, z: h.z + (az - h.z) * q + f.z * D.ball, yaw: p.yaw };
  }

  // Where a swinging foot comes down, rem s from now
  function landing(S, m, f, rem, c) {
    const D = m.D, H = D.H, s = f.s, o = ahead(S, m, rem), other = m.feet[-s], sp1 = Math.hypot(o.vx, o.vz); let yaw = m.hy + wrap(c.wantYaw - m.hy) * 0.9, p;
    if (m.cut && s === m.cut.s && c.cut) {
      /* THE PLANT FOOT: opposite the push. The push is the change of velocity, so the foot goes where that points from (outside and ahead of a cut, straight ahead of a
         reversal), out from the middle of the path the body makes while the foot is down, as far as the leg allows at both ends of it. */
      const left = Math.max(0.02, c.cut.dur - c.cut.t), a = ahead(S, m, rem), b = ahead(S, m, left), mid = ahead(S, m, (rem + left) / 2), n = Math.hypot(c.cut.vin.x, c.cut.vin.z) || 1, ox = c.cut.vin.x / n - c.cut.ux, oz = c.cut.vin.z / n - c.cut.uz, ol = Math.hypot(ox, oz) || 1;
      yaw = m.hy + clamp(wrap(m.cut.foot - m.hy), -0.8, 0.8); const fw = FWD(yaw), back = smooth(110, 150, c.cut.ang), R = lerp(0.29, 0.31, back) * H; let k = lerp(0.17 * clamp(ol / 1.2, 0.4, 1), 0.3, back) * H;
      for (let i = 0; i < 12; i++) { p = V(mid.x + ox / ol * k + fw.x * 0.03 * H, 0, mid.z + oz / ol * k + fw.z * 0.03 * H); if (Math.max(Math.hypot(p.x - a.x, p.z - a.z), Math.hypot(p.x - b.x, p.z - b.z)) < R + 0.05 * H) break; k *= 0.88; }
      { const l = LEFT(Math.atan2(c.cut.vin.x, c.cut.vin.z)), lat = ((p.x - a.x) * l.x + (p.z - a.z) * l.z) * s, e = 0.03 * H - lat; if (e > 0 && c.cut.ang < 150) { p.x += l.x * s * e; p.z += l.z * s * e; } }   // on its own side of the run in, so the other leg has somewhere to go
      const q = footSide(S, p, yaw, rem, o, D); return Object.assign(reachable({ x: q.x, z: q.z, yaw }, V(o.x + LEFT(m.hy).x * s * D.hipW, 0, o.z + LEFT(m.hy).z * s * D.hipW), D.stand - (0.02 + 0.09 * back) * H, D), { flat: true });
    }
    if (m.cut) yaw = m.cut.y0 + m.cut.dy;                     // the free foot already points the way out
    const l = LEFT(yaw), h = home(o, m, s, yaw, c.wide), dv = sp1 > 0.15 ? V(o.vx / sp1, 0, o.vz / sp1) : V(m.ux, 0, m.uz);
    const lead = m.moving ? sp1 * m.g.tc / 2 * (sp1 < 0.15 ? 0 : 1) + c.shift * smooth(0.2, 1.5, sp1) : 0;
    p = V(h.x + dv.x * lead, 0, h.z + dv.z * lead);
    if (m.cut && c.cut) { const k = 0.13 * H * smooth(60, 170, c.cut.ang); p.x += c.cut.ux * k; p.z += c.cut.uz * k; }   // stepping out of a turn: toward the way he goes
    {                                                         // never across the other foot, or where it last stood
      const lat = ((p.x - other.x) * l.x + (p.z - other.z) * l.z) * s, side = Math.abs(dv.x * l.x + dv.z * l.z), gap = lerp(0.028, 0.12, m.moving ? side : 0.6) * H, d = gap - lat;
      if (d > 0 && Math.hypot(p.x - other.x, p.z - other.z) < 0.45 * H) { p.x += l.x * s * d; p.z += l.z * s * d; }
    }
    const q = footSide(S, p, yaw, rem, o, D), r = reachable({ x: q.x, z: q.z, yaw: yaw + s * lerp(0.12, 0.05, m.run) }, V(o.x + m.sh.x + l.x * s * D.hipW, 0, o.z + m.sh.z + l.z * s * D.hipW), m.pel.x, D);
    return r;
  }

  /* THE PIVOT. The game's pivot foot is planted and stays: it only turns on its ball. The other foot steps round it, to the far side of the body from it, along an arc. */
  function pivotFeet(S, m, pv, dt, lift, hipAt) {
    const D = m.D, H = D.H, ps = -pv.foot, P = m.feet[ps], Q = m.feet[-ps];
    if (P.st === 'swing') { P.tg = { x: pv.x, z: pv.z, yaw: m.hy }; P.rem = Math.min(P.rem, 0.12); if (Math.hypot(pv.x - S.x, pv.z - S.z) < 0.02) P.tg = Object.assign(home(S, m, ps, m.hy, 0.07 * H), { yaw: m.hy }); }
    const w = Math.max(-9, Math.min(9, m.hv)), side = (o, y) => {   // the far side of the body from the pivot foot, a stance wide at least, on his own side of the hips
      const l = LEFT(y), f = FWD(y); let dx = (o.x - P.x) * 1, dz = (o.z - P.z) * 1; const lat = (dx * l.x + dz * l.z) * -ps, fw = dx * f.x + dz * f.z, L = clamp(lat * 0.6, 0.07 * H, 0.12 * H), W = clamp(fw * 0.35 + 0.04 * H, -0.08 * H, 0.12 * H);
      return V(o.x + l.x * -ps * L + f.x * W, 0, o.z + l.z * -ps * L + f.z * W); };
    const o1 = t => { const a = w * t * 0.8, c = Math.cos(a), s = Math.sin(a), dx = S.x - P.x, dz = S.z - P.z; return { o: V(P.x + dx * c + dz * s, 0, P.z - dx * s + dz * c), y: m.hy + a }; };
    if (Q.st === 'plant' && P.st === 'plant') {
      const h = side(S, m.hy), d = Math.hypot(Q.x - h.x, Q.z - h.z), a = Math.abs(wrap(m.hy - Q.yaw)), hj = hipAt(-ps), far = hipMost(Q, D, hj.x, hj.z, 0.8) < D.stand - 0.11 * H;
      if (far || d > 0.11 * H || a > 0.6) { lift(Q, clamp(0.17 + 0.18 * d, 0.18, 0.3), 'pivot'); Q.arc = { a0: Math.atan2(Q.ank.x - P.x, Q.ank.z - P.z), r0: Math.hypot(Q.ank.x - P.x, Q.ank.z - P.z), y0: Q.ank.y, turn: 0 }; }
    }
    if (Q.st === 'swing') { const e = o1(Math.max(0, Q.rem)), h = footSide(S, side(e.o, e.y), e.y, 0, S, D); Q.tg = { x: h.x, z: h.z, yaw: e.y - ps * 0.1 }; }
  }

  // A leg to its ankle. A knee that would be over the line between two men opens out sideways instead (never backwards).
  function legTo(S, f, hip, ank, pole, D, dt) {
    const l = LEFT(S.mem.hy), at = w => ik(hip, ank, D.thigh, D.shin, add(pole, l, w)), over = q => { const o = ownSide(S, q, 0, S, D); return Math.hypot(o.x - q.x, o.z - q.z); }; let w = 0;
    if (S.near && S.near.length) { const o0 = over(at(0).mid); let best = o0; if (o0 > 0.004) for (let a = 0.2; a < 1.5 && best > 0.004; a += 0.2) for (const v of [a * f.s, -a * f.s]) { const o = over(at(v).mid); if (o < best - 0.002) { best = o; w = v; } } }
    f.kn = damp(f.kn || 0, w, Math.abs(w) > Math.abs(f.kn || 0) ? 24 : 12, dt); return at(Math.abs(f.kn) > 0.005 ? f.kn : 0);   // eased in and out, so no knee jumps
  }

  /* DRAWING THE LEGS from the pelvis and the feet */
  function legs(S, m, J, P0, dt, sp, run, g, u, thr, lagOf, floor) {
    const D = m.D, H = D.H, F = m.feet, yaw = m.hy + m.tw.x, roll = m.ro.x, l0 = LEFT(yaw), hf = FWD(yaw), hl = V(l0.x * Math.cos(roll), Math.sin(roll), l0.z * Math.cos(roll));
    const bank = sp > 0.3 ? 1 : 0; J.pelvis = P0; J.hipLeft = hl;
    for (const s of [1, -1]) {
      const f = F[s], n = s > 0 ? 'L' : 'R', hip = add(P0, hl, s * D.hipW), Lm = D.leg * T.reach, kneeDir = y => FWD(m.hy + 0.38 * clamp(wrap(y - m.hy), -1, 1)); let foot, pole = kneeDir(f.yaw), leg;
      if (f.st === 'plant') {
        f.toe = f.toe > 0 ? Math.max(0, f.toe - dt * lerp(3.2, 4.5, run)) : 0;
        const y0 = q => { q.ank.y += floor; q.heel.y += floor; q.ball.y += floor; q.tip.y += floor; return q; };
        const bad = a => { const q = y0(footOnFloor(f, D, a, a > 0 ? 0 : f.toe)), d = len(sub(q.ank, hip)); if (d > Lm) return true; const k = ik(hip, q.ank, D.thigh, D.shin, pole), sh = sub(k.mid, q.ank), ff = FWD(f.yaw), lean = Math.atan2(sh.x * ff.x + sh.z * ff.z, sh.y); return lean - a > 0.5; };   // the shin may lean 29 degrees over a flat foot, then the heel comes up
        let need = 0; if (bad(0)) { if (!bad(1.05)) { let a = 0, b = 1.05; for (let i = 0; i < 9; i++) { const c = (a + b) / 2; if (bad(c)) a = c; else b = c; } need = b; } else need = len(sub(y0(footOnFloor(f, D, 1.05, 0)).ank, hip)) < len(sub(y0(footOnFloor(f, D, 0, 0)).ank, hip)) ? 1.05 : 0; }
        const late = m.moving && !m.air && !S.pivot ? smooth(-0.5 * Math.max(0.15, thr), Math.max(0.04, thr), lagOf(f)) * lerp(0.42, 0.6, run) * smooth(0.4, 1.5, sp) : 0;
        f.heel = Math.max(need, damp(f.heel, Math.max(late, 0.2 * (f.turning || 0)), 28, dt)); if (f.heel > 1e-3 && need > 0) f.toe = 0; if (f.heel > 0.02) f.toe = 0;
        foot = y0(footOnFloor(f, D, f.toe > 0 ? 0 : f.heel, f.toe)); f.pitch = f.toe > 0 ? f.toe : -f.heel;
        leg = legTo(S, f, hip, foot.ank, pole, D, dt);
        if (leg.L < len(sub(foot.ank, hip)) - 1e-4) { const d = sub(leg.end, foot.ank); for (const k of ['ank', 'heel', 'ball', 'tip']) foot[k] = add(foot[k], d); }   // out of reach for one picture (a body thrown aside): the leg stays a leg
      } else {
        /* SWING, drawn from the hip as a leg swings: at first the foot is left behind and folds up under him, then the shin comes through and reaches for the floor */
        const q = clamp(1 - f.rem / f.dur, 0, 1), tg = f.tg || { x: f.x, z: f.z, yaw: f.yaw }, o = S.pivot ? S : ahead(S, m, Math.max(0, f.rem)), hx = hip.x - S.x, hz = hip.z - S.z, tf = FWD(tg.yaw), v = f.v0;
        const land = lerp(0.24, 0.06, run) * smooth(0.6, 1.4, sp) * (tg.flat || m.cut || f.low ? 0 : 1), ch = Math.cos(land), sH = Math.sin(land), afw = -(D.ball + D.heel) + D.heel * ch - D.up * sH, aup = D.pad + D.heel * sH + D.up * ch;   // the ankle of the foot as it lands, toes up a little
        const A1 = V(tg.x + tf.x * afw, aup, tg.z + tf.z * afw); let ank;
        const pk = (f.low || f.arc ? 0.045 : lerp(lerp(0.02, 0.028, smooth(0.5, 1.6, sp)), lerp(0.13, 0.3, smooth(2.2, 7, sp)), run)) * H * T.lift * clamp(f.d0 / 0.3, 0.45, 1), a = lerp(1, 0.95, run), b = lerp(1.35, 1.7, run), top = a / (a + b), bump = Math.pow(q, a) * Math.pow(1 - q, b) / (Math.pow(top, a) * Math.pow(1 - top, b));
        const y = lerp(f.r0.y, A1.y, smooth(0, 1, q)) + pk * bump;
        if (f.arc) {
          const P = m.feet[-s], a1 = Math.atan2(A1.x - P.x, A1.z - P.z), r1 = Math.hypot(A1.x - P.x, A1.z - P.z), e = q * q * (3 - 2 * q); let da = wrap(a1 - f.arc.a0); if (Math.abs(da) > 2.4 && da * m.hv < 0) da -= Math.sign(da) * 2 * PI;
          const an = f.arc.a0 + da * e, r = Math.max(lerp(f.arc.r0, r1, e), 0.1 * H); ank = V(P.x + Math.sin(an) * r, y, P.z + Math.cos(an) * r);
        } else {
          const x1 = A1.x - o.x - hx, z1 = A1.z - o.z - hz, q2 = q * q, q3 = q2 * q, h0 = 2 * q3 - 3 * q2 + 1, h1 = q3 - 2 * q2 + q, h2 = 3 * q2 - 2 * q3, h3 = q3 - q2;
          const c0 = Math.min(0.3 * v * f.d0, 0.45), sn = Math.hypot(o.vx || 0, o.vz || 0), c1 = Math.min(sn * f.d0, lerp(0.5, 0.75, run)), dx = sn > 0.05 ? o.vx / sn : 0, dz = sn > 0.05 ? o.vz / sn : 0;   // it leaves the floor going back under him, and comes down going back at him, so it meets the floor instead of scuffing along it
          ank = V(hip.x + h0 * f.r0.x + h2 * x1 - (h1 * c0 * u.x + h3 * c1 * dx), y, hip.z + h0 * f.r0.z + h2 * z1 - (h1 * c0 * u.z + h3 * c1 * dz));
          if (m.cut && s !== m.cut.s) { const l = LEFT(m.cut.in), dl = (x1 - f.r0.x) * l.x + (z1 - f.r0.z) * l.z, e = dl * (smooth(0.45, 0.98, q) - h2) * smooth(0.03, 0.15, -dl * s); ank.x += l.x * e; ank.z += l.z * e; }   // a crossover: through past the standing leg first, then across in front of it
          const O = m.feet[-s]; { const l = l0, lat = ((ank.x - O.ank.x) * l.x + (ank.z - O.ank.z) * l.z) * s, near = 1 - smooth(0.12 * H, 0.26 * H, Math.abs((ank.x - O.ank.x) * hf.x + (ank.z - O.ank.z) * hf.z)), e = ((0.06 + 0.035 * (f.out || 0) + (m.cut ? 0.025 : 0)) * H - lat) * near * smooth(0, 0.12, q) * smooth(0, 0.1, 1 - q); if (e > 0) { ank.x += l.x * s * e; ank.z += l.z * s * e; } }   // past the standing leg, not through it
        }
        /* when the plan changes under a foot in the air (a cut is called, a landing brought forward) it goes on from where it is and is on the new path by the time it lands */
        { const e = V(ank.x - hip.x, ank.y, ank.z - hip.z), o1 = f.ofs || V(0, 0, 0); let of = o1; if (f.e && f.why !== 'none') { const j = sub(sub(e, f.e), f.de || V(0, 0, 0)); if (len(j) > 0.02) of = sub(o1, j); else f.de = sub(e, f.e); } f.e = e; const k = Math.exp(-13 * dt); f.ofs = of = V(of.x * k, of.y * k, of.z * k); ank = add(ank, of, smooth(0, 0.07, f.rem)); f.rel = V(ank.x - hip.x, 0, ank.z - hip.z); }
        ank.y += floor; ank = footSide(S, ank, f.yaw, 0, S, D, (D.ball + D.toe) * Math.max(0, Math.cos(f.pitch)), D.heel);
        { const O = m.shin && m.shin[-s], M = m.shin && m.shin[s], c = O && M ? segDist(M[0], M[1], O[0], O[1]) : 1; f.out = damp(f.out || 0, clamp((0.055 * H - c) / (0.025 * H), 0, 1), 30, dt); }   // his own shins: the swinging knee opens out past the standing one
        f.yaw = m.hy + lerp(f.y0, clamp(tg.yaw - m.hy, -0.9, 0.9), smooth(0.05, 0.9, q));   // the foot points where the hips do, near enough, all the way through pole = kneeDir(f.yaw); pole = unit(add(pole, l0, s * 0.8 * (f.out || 0)));
        const reachIn = () => { const d = sub(ank, hip), L = len(d), mn = 0.34 * D.leg; if (L > Lm) ank = add(hip, d, Lm / L); else if (L < mn) ank = add(hip, d, mn / L); };
        reachIn(); leg = ik(hip, ank, D.thigh, D.shin, pole);
        { const sh = sub(leg.mid, ank), ff = FWD(f.yaw), back = Math.atan2(sh.x * ff.x + sh.z * ff.z, sh.y), nat = -clamp(back, -0.35, 1.9) - lerp(0.05, 0.12, run); const to = lerp(lerp(f.p0, nat, smooth(0, 0.3, q)), land, smooth(lerp(0.55, 0.62, run), 0.97, q)); f.pitch += clamp(to - f.pitch, -16 * dt, 16 * dt); }
        for (let i = 0; i < 2; i++) { foot = footInAir(ank, f.yaw, f.pitch, D); const lo = Math.min(foot.heel.y, foot.ball.y, foot.tip.y) - floor, cl = D.pad + (f.low || f.arc ? 0.026 : m.cut || (S.crouch || 0) > 0.5 ? 0.034 : lerp(lerp(0.026, 0.016, smooth(0.8, 1.4, sp)), 0.026, run)) * H * Math.min(1, 6 * q, f.rem / 0.035); if (lo < cl) { ank = V(ank.x, ank.y + cl - lo, ank.z); reachIn(); } else break; }
        foot = footInAir(ank, f.yaw, f.pitch, D); leg = legTo(S, f, hip, ank, pole, D, dt);
      }
      f.ank = V(foot.ank.x, foot.ank.y - floor, foot.ank.z);
      J['hip' + n] = hip; J['knee' + n] = leg.mid; J['ankle' + n] = foot.ank; J['heel' + n] = foot.heel; J['toe' + n] = foot.ball; J['tiptoe' + n] = foot.tip;
      const th = sub(leg.mid, hip); f.th = Math.atan2(th.x * hf.x + th.z * hf.z, -th.y);
    }
    m.shin = {}; for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R', q = p => V(p.x - S.x, p.y, p.z - S.z); m.shin[s] = [q(J['knee' + n]), q(J['ankle' + n])]; }
    // the pelvis turns with the leading leg and dips to the swinging side
    const d = clamp((F[1].th - F[-1].th) / 2, -0.8, 0.8), wk = smooth(0.3, 1.2, sp) * bank; m.swing = d;
    spring(m.tw, -d * 0.2 * wk * (dot(u, FWD(m.hy)) > 0.3 ? 1 : 0), 30, dt);
    const one = (F[1].st === 'plant') - (F[-1].st === 'plant'); spring(m.ro, one * 0.045 * wk, 14, dt);   // + raises the left hip: the standing side
  }

  /* IN THE AIR: off one foot the free knee drives up and the push leg trails; off two both hang. On the way down both reach for the floor. */
  function airborne(S, m, dt, sp, u) {
    const D = m.D, H = D.H, F = m.feet, hf = FWD(m.hy), hl = LEFT(m.hy);
    if (!m.air) { const a = [F[1], F[-1]].filter(f => f.st === 'plant'), one = sp > 1.2 ? (a.length === 1 ? a[0].s : a.length ? (a[0].age < a[1].age ? a[0].s : a[1].s) : -m.last) : 0;
      m.air = { t: 0, one }; m.cut = null; m.pel.v = 0; for (const s of [1, -1]) { const f = F[s], h = V(S.x + m.sh.x + hl.x * s * D.hipW, 0, S.z + m.sh.z + hl.z * s * D.hipW); f.st = 'air'; f.r = { x: { x: f.ank.x - h.x, v: 0 }, y: { x: f.ank.y - m.pel.x, v: 0 }, z: { x: f.ank.z - h.z, v: 0 } }; } }
    m.air.t += dt; const vy = S.vy, tf = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * Math.max(0, S.y)))) / G, L = 1 - smooth(0.05, 0.3, tf);
    { const o = { x: m.hy, v: m.hv }; spring(o, m.hy + wrap(S.yaw - m.hy), 12, dt); m.hv = o.v; m.hy = o.x; }
    const tl = sp * 0.05, lx = spring(m.lx, u.x * tl * 0.6 + hf.x * 0.1, 8, dt), lz = spring(m.lz, u.z * tl * 0.6 + hf.z * 0.1, 8, dt);
    m.sh.x = -lx * 0.075 * H; m.sh.z = -lz * 0.075 * H; spring(m.pel, D.stand - 0.012 * H, 14, dt); spring(m.crouch, 0.03, 8, dt);
    const J = {}, P0 = V(S.x + m.sh.x, S.y + m.pel.x, S.z + m.sh.z), l = V(hl.x, 0, hl.z); J.pelvis = P0; J.hipLeft = l; spring(m.tw, 0, 14, dt); spring(m.ro, 0, 14, dt);
    for (const s of [1, -1]) {
      const f = F[s], n = s > 0 ? 'L' : 'R', hip = add(P0, l, s * D.hipW), push = m.air.one === s, free = m.air.one === -s;
      const a = free ? [0.13, -0.3] : push ? [-0.15, -0.42] : [-0.05, -0.44], w = 0.02 * H * s, fw = lerp(a[0] * H, 0.02 * H, L), up = lerp(a[1] * H, 0, L), run = Math.min(0.13 * H, sp * 0.05) * (m.air.one ? (push ? 0.4 : 1.4) : 1) * L;
      const yLand = D.ankle + 0.035 * H - m.pel.x, tx = hl.x * w + hf.x * fw + u.x * run, tz = hl.z * w + hf.z * fw + u.z * run, ty = lerp(up, yLand, L), k = L > 0.4 ? 30 : 15;
      let ank = V(hip.x + spring(f.r.x, tx, k, dt), P0.y + spring(f.r.y, ty, k, dt), hip.z + spring(f.r.z, tz, k, dt)); ank = Object.assign(ownSide(S, ank, 0, S, D), { y: ank.y });
      f.yaw += wrap(m.hy + s * 0.1 - f.yaw) * Math.min(1, 14 * dt); f.pitch = damp(f.pitch, lerp(free ? -0.3 : -0.75, -0.32, L), 14, dt);
      const fix = () => { const d = sub(ank, hip), Ln = len(d), Lm = D.leg * T.reach; if (Ln > Lm) ank = add(hip, d, Lm / Ln); }; fix();
      let foot = footInAir(ank, f.yaw, f.pitch, D); const lo = Math.min(foot.heel.y, foot.ball.y, foot.tip.y); if (lo < D.pad) { ank.y += D.pad - lo; fix(); foot = footInAir(ank, f.yaw, f.pitch, D); }
      const pole = unit(add(hf, FWD(f.yaw), 0.5)), leg = legTo(S, f, hip, ank, pole, D, dt); f.ank = V(ank.x, ank.y - S.y, ank.z);
      J['hip' + n] = hip; J['knee' + n] = leg.mid; J['ankle' + n] = foot.ank; J['heel' + n] = foot.heel; J['toe' + n] = foot.ball; J['tiptoe' + n] = foot.tip; const th = sub(leg.mid, hip); f.th = Math.atan2(th.x * hf.x + th.z * hf.z, -th.y);
    }
    m.swing = (F[1].th - F[-1].th) / 2; m.vy = S.vy;
    return upper(S, m, J, P0, dt, sp, 0.6, u, true);
  }
  function landed(S, m) {   // both feet are down where they were drawn, on their toes; the hips keep falling and the knees take it
    for (const s of [1, -1]) { const f = m.feet[s], fw = FWD(f.yaw), c = Math.cos(f.pitch), sn = Math.sin(f.pitch), D = m.D, k = D.ball * c + D.up * sn; f.st = 'plant'; f.x = f.ank.x + fw.x * k; f.z = f.ank.z + fw.z * k; f.age = s === m.air.one ? 0.02 : 0; f.heel = Math.max(0, -f.pitch); f.toe = 0; f.turning = 0; m.falls.push({ s, x: f.x, z: f.z, yaw: f.yaw, why: 'land' }); }
    m.pel.v = clamp(m.vy || 0, -4.5, 0); m.air = null; m.td = 0; m.still = 0; m.stepT = m.g.step; m.crouch.x = Math.max(m.crouch.x, 0.03); m.crouch.v = 0.35;
  }

  /* SPINE, HEAD, ARMS */
  function upper(S, m, J, P0, dt, sp, run, u, air) {
    const D = m.D, H = D.H, lx = m.lx.x, lz = m.lz.x, hf = FWD(m.hy), hl = LEFT(m.hy), look = wrap(S.yaw - m.hy);
    const chestYaw = m.hy + spring(m.ty, clamp(look * 0.55, -0.7, 0.7) + clamp((m.swing || 0) * 0.16, -0.12, 0.12) * smooth(0.3, 1.2, sp), 18, dt);   // the chest turns against the hips, and ahead of them into a turn
    const up = k => unit(V(lx * k, 1, lz * k)), U1 = up(0.45), U2 = up(0.95), U3 = up(1.35);
    J.spine = add(P0, U1, D.spineB); J.mid = add(J.spine, U2, D.lumbar);
    const cl0 = LEFT(chestYaw), cl = unit(add(cl0, U3, -dot(cl0, U3))), cf = cross(cl, U3);
    J.neck = add(J.mid, U3, D.thor); J.chest = add(add(J.mid, U3, D.shY), cf, -0.01 * H);
    m.hd.x = m.hd.x + wrap(S.yaw - m.hd.x) * (1 - Math.exp(-16 * dt)); const hy = m.hy + clamp(wrap(m.hd.x - m.hy), -1.3, 1.3), HU = up(0.35), hF = FWD(hy);   // the head stays level and gets there first
    J.head = add(add(J.neck, HU, D.neck + D.headCY), hF, D.headCZ + 0.02 * H); J.nose = add(add(J.head, hF, D.headR * 0.95), HU, -0.15 * D.headR); J.headR = D.headR;

    m.hold = damp(m.hold, S.hold ? 1 : 0, 14, dt);
    const go = smooth(0.3, 1.4, sp), sw = m.swing || 0, wide = (m.cut ? 0.35 : 0) + 0.3 * clamp(Math.hypot(m.ax, m.az) / 13, 0, 1) * run, cr = S.crouch || 0;
    for (const s of [1, -1]) {
      const n = s > 0 ? 'L' : 'R', A = m.arm[s], f = -sw * s * go;   // left arm forward with the right leg
      const by = S.near && S.near.some(o => { const dx = o.x - S.x, dz = o.z - S.z; return Math.hypot(dx, dz) < 0.75 && (dx * hl.x + dz * hl.z) * s > 0; }) ? 0.45 : 1;   // a man right beside him: that arm stays in
      let p = lerp(0.04, -0.12, run) + f * lerp(0.85, 1.25, run) * T.armSwing / 0.62 * by, a = lerp(0.1, 0.16, run) * by + wide, e = lerp(0.28 + 0.5 * Math.max(0, f), lerp(1.45, 1.62, smooth(3, 7, sp)) + 0.5 * f, run), w = lerp(0.2, 0.42, run);
      if (cr > 0) { p = lerp(p, 0.55, cr); a = lerp(a, 0.75, cr); e = lerp(e, 1.0, cr); w = lerp(w, -0.2, cr); }
      if (air && !S.hold) { const k = smooth(0, 0.15, m.air.t); p = lerp(p, m.air.one ? (s === m.air.one ? 1.5 : 0.7) : 1.4, k); a = lerp(a, 0.45, k); e = lerp(e, 0.9, k); }
      const q = air ? 13 : 24, P = spring(A.p, p, q, dt), B = spring(A.a, a, q * 0.7, dt), E = clamp(spring(A.e, e, q, dt), 0.05, 2.5), Wd = spring(A.w, w, q, dt);
      const fr = v => add(add(add(V(0, 0, 0), cl, v.x), U3, v.y), cf, v.z), sh = add(J.chest, cl, s * D.shW);
      const ud = fr(V(s * Math.sin(B), -Math.cos(B) * Math.cos(P), Math.cos(B) * Math.sin(P))); let fd = fr(V(-s * Math.sin(Wd), Math.sin(P) * Math.cos(Wd), Math.cos(P) * Math.cos(Wd))); fd = unit(add(fd, ud, -dot(fd, ud)));
      const el = add(sh, ud, D.ua), fr2 = add(add(V(0, 0, 0), ud, Math.cos(E)), fd, Math.sin(E)); let palm = add(el, fr2, D.fa + D.hand / 2), pole = add(sub(el, sh), unit(sub(palm, sh)), -dot(sub(el, sh), unit(sub(palm, sh))));
      if (len(pole) < 1e-3) pole = add(cf, U3, -0.3);
      const T2 = S.hands && S.hands[n];
      if (m.hold > 0.01) { const c = add(add(J.chest, cf, 0.165 * H), U3, -0.075 * H), t = add(add(c, cl, s * 0.11), cf, -0.02); palm = mix(palm, t, m.hold); pole = mix(unit(pole), unit(add(add(V(0, 0, 0), cl, s * 0.55), U3, -1)), m.hold); }
      if (T2) palm = mix(palm, T2, T2.w == null ? 1 : T2.w);
      const k = ik(sh, palm, D.ua, D.fa + D.hand / 2, pole), d = unit(sub(k.end, k.mid));
      J['sh' + n] = sh; J['elbow' + n] = k.mid; J['wrist' + n] = add(k.mid, d, D.fa); J['palm' + n] = k.end; J['tip' + n] = add(k.mid, d, D.fa + D.hand);
    }
    if (m.hold > 0.01) J.ball = add(mix(J.palmL, J.palmR, 0.5), cf, 0.02);
    J.feet = m.feet; J.falls = m.falls; J.hipYaw = m.hy; J.D = D;
    return J;
  }

  const BONES = [['pelvis', 'spine'], ['spine', 'mid'], ['mid', 'neck'], ['shL', 'shR'], ['hipL', 'hipR'], ['shL', 'elbowL'], ['elbowL', 'wristL'], ['wristL', 'tipL'], ['shR', 'elbowR'], ['elbowR', 'wristR'], ['wristR', 'tipR'],
    ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'heelL'], ['ankleL', 'toeL'], ['heelL', 'toeL'], ['toeL', 'tiptoeL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'heelR'], ['ankleR', 'toeR'], ['heelR', 'toeR'], ['toeR', 'tiptoeR']];
  return { pose, dims, cadence, T, BONES };
})();
if (typeof module !== 'undefined') module.exports = Motion;
