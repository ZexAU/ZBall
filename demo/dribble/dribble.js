// dribble.js: a standalone dribble-move model, outside the game engine (a tech demo CJ can work back from).
// PURE: no DOM, no Three, no game globals, so the same file runs in the browser viewer and in Node (tools/dribble-check.js).
//
// THE IDEA. The ball is the master. A plan is a list of TOUCHES (a hand, when the ball arrives, when it leaves, where in the
// body's frame). Between touches the ball flies on a real trajectory (gravity, one floor bounce with the game's restitution,
// the horizontal speed lost at the bounce) that is SOLVED to arrive at the next hand at the next touch time. During a touch the
// hand carries the ball along a Hermite path that matches the ball's velocity going in and coming out, so the ball never jumps.
// The hand then sits on the ball (palm on the side the ball arrives from / is pushed from), so hand and ball agree by
// construction, and the check script measures that they do.
//
// THE BODY. Root path, feet (planted in the world, stepping with a stride clock or explicit steps), then two-bone IK for legs
// and arms. On top, a PD layer gives the body momentum, the Toribash way, instead of following the keyframes rigidly: pelvis
// position and heading, trunk lean / roll / twist (with inertial coupling to the pelvis acceleration so the upper body lags and
// overshoots), head, elbows and knees are all spring-damper tracked. Hands are pinned to the ball while it is in the hand
// (a contact has to be exact), and let go to the PD arm between touches. `physics:false` turns the layer off for comparison.
//
// Units: metres, seconds, radians. Frames: world x lateral, y up, z the run direction. Body frame: x right, y height above the
// floor, z forward (rotated by the root yaw). Frame flag 'p' on a touch point means position only (not rotated by yaw): used by
// the spin, where the ball stays put while the body turns round it.
(function (root) {
'use strict';

const G = 9.81;
// Ball: radius 0.12 as the game (src/tuning.js). Restitution 0.775, not the game's 0.80: the game's 0.80 is tuned to hit FIBA's drop test
// WITH air drag in the loop (docs/ball-physics.md); this model has no drag, and 0.775 drops 1.80 m to a 1.08 m bounce (FIBA 1.035-1.085). kh = share of horizontal speed kept over the bounce.
const BALL = { r: 0.12, e: 0.775, kh: 0.90, palm: 0.012 };
// Body (a 1.88 m player). Lengths in metres. palm = hand centre from the wrist, so the arm reaches shoulder to palm centre.
const BODY = { H: 1.88, thigh: 0.44, shank: 0.44, ankle: 0.08, hipW: 0.09, shW: 0.20, torso: 0.52, ua: 0.30, fa: 0.27, palm: 0.09, neck: 0.05, head: 0.14, foot: 0.18 };
const REACH_ARM = BODY.ua + BODY.fa + BODY.palm, REACH_LEG = BODY.thigh + BODY.shank;
const DT = 1 / 120;

/* ---------------- small maths ---------------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
const mm = (A, B) => A.map((r, i) => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
const smooth = s => s * s * (3 - 2 * s);

/* ---------------- tracks: cubic Hermite over keys [t, v] (the same curve as src/moves.js trackMake/trackAt) ---------------- */
function trackMake(keys) {
  const k = keys.map(a => ({ t: a[0], v: a[1], m: a[2] })), n = k.length;
  for (let i = 0; i < n; i++) {
    if (k[i].m !== undefined) continue;
    k[i].m = (i === 0 || i === n - 1) ? 0 : (k[i + 1].v - k[i - 1].v) / ((k[i + 1].t - k[i - 1].t) || 1);
  }
  return k;
}
function trackAt(tr, t) {
  const n = tr.length;
  if (!n) return 0;
  if (t <= tr[0].t) return tr[0].v;
  if (t >= tr[n - 1].t) return tr[n - 1].v;
  let i = 0; while (t > tr[i + 1].t) i++;
  const a = tr[i], b = tr[i + 1], h = b.t - a.t, s = (t - a.t) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * a.v + (s3 - 2 * s2 + s) * h * a.m + (-2 * s3 + 3 * s2) * b.v + (s3 - s2) * h * b.m;
}
// Hermite on a vector: p0,v0 at t0, p1,v1 at t1; returns [pos, vel] at t.
function herm3(p0, v0, p1, v1, t0, t1, t) {
  const h = t1 - t0, s = clamp((t - t0) / h, 0, 1), s2 = s * s, s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  const d00 = 6 * s2 - 6 * s, d10 = 3 * s2 - 4 * s + 1, d01 = -6 * s2 + 6 * s, d11 = 3 * s2 - 2 * s;
  const p = [0, 1, 2].map(i => h00 * p0[i] + h10 * h * v0[i] + h01 * p1[i] + h11 * h * v1[i]);
  const v = [0, 1, 2].map(i => (d00 * p0[i] + d10 * h * v0[i] + d01 * p1[i] + d11 * h * v1[i]) / h);
  return [p, v];
}

/* ---------------- the ball in flight: one floor bounce, solved to reach a point at a time ---------------- */
// From p0 (centre) at t0 to p1 at t1 with nb floor bounces (0 or 1). Returns the release velocity and what the arrival looks like.
function flightSolve(p0, t0, p1, t1, nb) {
  const T = t1 - t0, r = BALL.r;
  if (nb === 0) {
    const v0 = [(p1[0] - p0[0]) / T, (p1[1] - p0[1] + 0.5 * G * T * T) / T, (p1[2] - p0[2]) / T];
    return { p0, v0, t0, t1, tb: null, vEnd: [v0[0], v0[1] - G * T, v0[2]], ok: true, asc: v0[1] - G * T > 0 };
  }
  const sim = vy0 => {                                       // vertical: down to the floor, bounce with e, up to the catch
    const a = -0.5 * G, b = vy0, c = p0[1] - r, disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const tb = (-b - Math.sqrt(disc)) / (2 * a);
    if (!(tb > 1e-4 && tb < T - 1e-3)) return null;
    const vimp = vy0 - G * tb, vup = -BALL.e * vimp, dt = T - tb;
    return { tb, vup, y: r + vup * dt - 0.5 * G * dt * dt, vEndY: vup - G * dt };
  };
  let best = null, prev = null;
  for (let vy = 4; vy >= -16; vy -= 0.05) {
    const s = sim(vy), f = s ? s.y - p1[1] : null;
    if (prev && f !== null && prev.f !== null && (prev.f > 0) !== (f > 0)) {   // a sign change: bisect it
      let lo = vy, hi = prev.vy;
      for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2, sm = sim(mid); if (!sm) break; if ((sm.y - p1[1] > 0) === (f > 0)) lo = mid; else hi = mid; }
      const vy0 = (lo + hi) / 2, sm = sim(vy0);
      if (sm) { const cand = { vy0, sm }; if (!best || (sm.vEndY > 0 && !(best.sm.vEndY > 0))) best = cand; if (sm.vEndY > 0) break; }
    }
    prev = { vy, f };
  }
  if (!best) return { ok: false, p0, t0, t1 };
  const { vy0, sm } = best, u = 1 / (sm.tb + BALL.kh * (T - sm.tb));
  const vx = (p1[0] - p0[0]) * u, vz = (p1[2] - p0[2]) * u;
  return { p0, v0: [vx, vy0, vz], t0, t1, tb: sm.tb, vEnd: [vx * BALL.kh, sm.vEndY, vz * BALL.kh], ok: true, asc: sm.vEndY > 0, bounceAt: [p0[0] + vx * sm.tb, r, p0[2] + vz * sm.tb] };
}
function flightAt(f, t) {                                    // position and velocity of a solved flight at absolute time t
  const s = t - f.t0, r = BALL.r;
  if (f.tb === null || s < f.tb) return [[f.p0[0] + f.v0[0] * s, f.p0[1] + f.v0[1] * s - 0.5 * G * s * s, f.p0[2] + f.v0[2] * s], [f.v0[0], f.v0[1] - G * s, f.v0[2]]];
  const tb = f.tb, d = s - tb, vimp = f.v0[1] - G * tb, vup = -BALL.e * vimp;
  const bx = f.p0[0] + f.v0[0] * tb, bz = f.p0[2] + f.v0[2] * tb, kx = f.v0[0] * BALL.kh, kz = f.v0[2] * BALL.kh;
  return [[bx + kx * d, r + vup * d - 0.5 * G * d * d, bz + kz * d], [kx, vup - G * d, kz]];
}

/* ---------------- the plan ---------------- */
// plan = { dur, keys: { vz, vx, yaw, h, lean, roll, twist }, touches: [], gait: [], steps: [], guard: { L: [], R: [] } }
// keys are [t, value] lists. vz / vx are the root's speed along z / x (m/s); yaw, lean (forward), roll (to the right), twist
// (shoulders against the hips) are radians; h is the pelvis height in metres.
function newPlan() {
  return { dur: 0, keys: { vz: [], vx: [], yaw: [], h: [], lean: [], roll: [], twist: [] }, touches: [], gait: [], steps: [], guard: { L: [], R: [] }, marks: [], start: { x: 0, z: 0 } };
}
function addKeys(plan, name, arr) {
  const K = plan.keys[name];
  for (const k of arr) { const i = K.findIndex(q => Math.abs(q[0] - k[0]) < 1e-6); if (i >= 0) K[i] = k; else K.push(k); }
  K.sort((a, b) => a[0] - b[0]);
}

/* ---------------- bake: plan -> frames ---------------- */
function bake(plan, opt) {
  opt = opt || {};
  const phys = opt.physics !== false;
  const dur = plan.dur, N = Math.round(dur / DT) + 1;
  const tr = {}; for (const k in plan.keys) tr[k] = trackMake(plan.keys[k]);
  // --- 1. the root target path
  const R = { x: new Float64Array(N), z: new Float64Array(N), yaw: new Float64Array(N), h: new Float64Array(N), lean: new Float64Array(N), roll: new Float64Array(N), twist: new Float64Array(N), vx: new Float64Array(N), vz: new Float64Array(N) };
  let x = plan.start.x, z = plan.start.z;
  for (let i = 0; i < N; i++) {
    const t = i * DT;
    R.vx[i] = trackAt(tr.vx, t); R.vz[i] = trackAt(tr.vz, t);
    R.x[i] = x; R.z[i] = z;
    R.yaw[i] = trackAt(tr.yaw, t); R.h[i] = trackAt(tr.h, t) || 0.9; R.lean[i] = trackAt(tr.lean, t); R.roll[i] = trackAt(tr.roll, t); R.twist[i] = trackAt(tr.twist, t);
    x += R.vx[i] * DT; z += R.vz[i] * DT;
  }
  const rootAt = t => {                                      // target root at any time (linear between samples)
    const f = clamp(t / DT, 0, N - 1), i = Math.floor(f), j = Math.min(N - 1, i + 1), k = f - i, L = a => a[i] + (a[j] - a[i]) * k;
    return { x: L(R.x), z: L(R.z), yaw: L(R.yaw), h: L(R.h), vx: L(R.vx), vz: L(R.vz) };
  };
  const toWorld = (b, rt, frame) => {                        // body-frame point -> world, in the target root frame at that time
    const c = frame === 'p' ? 1 : Math.cos(rt.yaw), s = frame === 'p' ? 0 : Math.sin(rt.yaw);
    return [rt.x + b[0] * c + b[2] * s, b[1], rt.z - b[0] * s + b[2] * c];
  };
  // --- 2. touches -> world points, ball flights and contact paths
  const T = plan.touches.slice().sort((a, b) => a.tc - b.tc);
  for (const q of T) { q.Cw = toWorld(q.C, rootAt(q.tc), q.frame); q.Rw = toWorld(q.R, rootAt(q.tr), q.frame); }
  const flights = [], issues = [];
  for (let i = 0; i + 1 < T.length; i++) {
    const f = flightSolve(T[i].Rw, T[i].tr, T[i + 1].Cw, T[i + 1].tc, T[i].air ? 0 : 1);
    if (!f.ok) issues.push('no flight solution between touch ' + i + ' and ' + (i + 1));
    flights.push(f);
  }
  for (let i = 0; i < T.length; i++) {
    const q = T[i], rt0 = rootAt(q.tc), rt1 = rootAt(q.tr);
    q.vin = i === 0 ? [rt0.vx, 0, rt0.vz] : (flights[i - 1].vEnd || [0, 0, 0]);
    q.vout = i === T.length - 1 ? [rt1.vx, 0, rt1.vz] : (flights[i].v0 || [0, 0, 0]);
    q.n0 = norm(q.vin[0] || q.vin[1] || q.vin[2] ? [q.vin[0] * 0.6, Math.abs(q.vin[1]) + 0.5, q.vin[2] * 0.6] : [0, 1, 0]);   // palm side at the catch: above, leaning into the arrival
    q.n1 = norm([-q.vout[0] * 0.6, Math.abs(q.vout[1]) + 0.5, -q.vout[2] * 0.6]);                                       // at the release: above, behind the push
  }
  const ballAt = t => {                                      // [pos, vel, touchIndex or -1]
    if (!T.length) return [[0, 1, 0], [0, 0, 0], -1];
    if (t < T[0].tc) return [T[0].Cw, [0, 0, 0], 0];
    for (let i = 0; i < T.length; i++) {
      const q = T[i];
      if (t >= q.tc && t < q.tr) { const [p, v] = herm3(q.Cw, q.vin, q.Rw, q.vout, q.tc, q.tr, t); return [p, v, i]; }
      if (i + 1 < T.length && t >= q.tr && t < T[i + 1].tc && flights[i].ok) { const [p, v] = flightAt(flights[i], t); return [p, v, -1]; }
    }
    const q = T[T.length - 1], rt = rootAt(t);               // after the last release the ball rides with the body (end of the clip)
    return [add(toWorld(q.R, rt, q.frame), [0, 0, 0]), [rt.vx, 0, rt.vz], -1];
  };
  const contactIdx = (t, h, pad) => { for (let i = 0; i < T.length; i++) if (T[i].h === h && t >= T[i].tc - pad && t < T[i].tr + pad) return i; return -1; };
  // palm centre for a hand in contact at time t
  const palmAt = (i, t) => {
    const q = T[i], [bp] = ballAt(t), s = clamp((t - q.tc) / (q.tr - q.tc), 0, 1), n = norm(lerp3(q.n0, q.n1, smooth(s)));
    return add(bp, mul(n, BALL.r + BALL.palm));
  };
  // --- 3. hand knots for the free arm between touches
  const knots = { L: [], R: [] };
  const guardPts = h => plan.guard[h].map(g => ({ t: g[0], b: g[1] }));
  for (const h of ['L', 'R']) {
    const list = [];
    T.forEach((q, i) => { if (q.h !== h) return; list.push({ t: q.tc, c: i, kind: 'c0' }, { t: q.tr, c: i, kind: 'c1' }); });
    const gp = guardPts(h).slice();
    if (!gp.length || plan.autoGuard !== false) {            // default guard: the hand sits at a ready spot in front of the chest, every 0.4 s
      const sgn = h === 'R' ? 1 : -1;
      for (let tg = 0; tg <= dur + 1e-6; tg += 0.4) gp.push({ t: tg, b: [sgn * 0.34, 1.02, 0.30] });
    }
    for (const g of gp) { if (contactIdx(g.t, h, 0.16) < 0) list.push({ t: g.t, b: g.b, kind: 'g' }); }
    list.sort((a, b) => a.t - b.t);
    knots[h] = list;
  }
  const handFree = (h, t) => {                               // hand position when it is not in a touch: Hermite through the knots
    const list = knots[h];
    if (!list.length) return [0, 1, 0];
    const kp = (k, tt) => k.kind === 'g' ? toWorld(k.b, rootAt(k.t)) : (k.kind === 'c0' ? palmAt(k.c, T[k.c].tc) : palmAt(k.c, T[k.c].tr - 1e-6));
    const kv = (k) => {                                      // velocity at a contact knot by a short difference; guards get 0 relative to the root
      if (k.kind === 'g') { const rt = rootAt(k.t); return [rt.vx, 0, rt.vz]; }
      const t0 = k.kind === 'c0' ? T[k.c].tc : T[k.c].tr - 1e-6, e = 0.004;
      const a = k.kind === 'c0' ? palmAt(k.c, t0) : palmAt(k.c, t0 - e), b = k.kind === 'c0' ? palmAt(k.c, t0 + e) : palmAt(k.c, t0);
      return mul(sub(b, a), 1 / e);
    };
    let a = null, b = null;
    for (const k of list) { if (k.t <= t) a = k; else { b = k; break; } }
    if (!a) return kp(b);
    if (!b) return kp(a);
    // an extra pass-through knot mid-gap when the gap is long (so the hand does not drift straight line through the body)
    const p0 = kp(a), p1 = kp(b), v0 = kv(a), v1 = kv(b);
    return herm3(p0, v0, p1, v1, a.t, b.t, t)[0];
  };
  const handTarget = (h, t) => { const ci = contactIdx(t, h, 0); return ci >= 0 ? palmAt(ci, t) : handFree(h, t); };
  // --- 4. feet: each foot is planted in the world or swinging to a landing spot predicted from the root path (reactive stepping:
  // a foot steps when it has fallen D behind its home under the hips; one foot at a time; explicit steps in the plan force one)
  const sw = Math.max(0.12, plan.stanceW || 0.14);
  const FP = { L: [], R: [] }, FY = { L: [], R: [] }, FS = { L: [], R: [] }, FL = { L: [], R: [] };
  const foot = {};
  for (const side of ['L', 'R']) { const b = (side === 'R' ? 1 : -1) * sw; foot[side] = { p: toWorld([b, 0, 0], rootAt(0)), yaw: rootAt(0).yaw, sw: null, since: -9, last: side === 'L' ? -9 : -9.5 }; }
  const forced = (plan.steps || []).map(q => Object.assign({ done: false }, q)).sort((a, b) => a.t - b.t);
  const homeAt = (side, tt, wid) => { const rt = rootAt(tt), b = (side === 'R' ? 1 : -1) * (wid || sw); return toWorld([b, 0, 0], rt); };
  const startSwing = (side, t, q) => {
    const f = foot[side], sp = Math.hypot(rootAt(t).vx, rootAt(t).vz);
    const sd = q ? q.dur : clamp(0.5 / (sp + 1.5) + 0.12, 0.18, 0.34), lift = q && q.lift != null ? q.lift : clamp(0.06 + 0.035 * sp, 0.06, 0.16);
    const tl = t + sd, tm = tl + (q && q.stance != null ? q.stance : 0.2) / 2 + 0.04;
    let p1, yaw1;
    if (q && q.off) { p1 = toWorld([q.off[0], 0, q.off[1]], rootAt(tm), q.frame); yaw1 = q.yaw == null ? rootAt(tl).yaw : q.yaw; }
    else { p1 = homeAt(side, tm); yaw1 = rootAt(tl).yaw; }
    f.last = t; f.sw = { t0: t, t1: tl, p0: f.p, p1, lift, yaw0: f.yaw, yaw1 };
  };
  for (let i = 0; i < N; i++) {
    const t = i * DT, rt = rootAt(t), sp = Math.hypot(rt.vx, rt.vz);
    for (const side of ['L', 'R']) {                         // finish swings
      const f = foot[side];
      if (f.sw && t >= f.sw.t1) { f.p = f.sw.p1; f.yaw = f.sw.yaw1; f.sw = null; f.since = t; }
    }
    for (const q of forced) if (!q.done && t >= q.t) { q.done = true; const f = foot[q.foot]; if (f.sw) { f.p = f.sw.p1; f.yaw = f.sw.yaw1; f.sw = null; } startSwing(q.foot, t, q); }
    const oth = side2 => foot[side2].sw, prog = f => f ? (t - f.t0) / (f.t1 - f.t0) : 1;
    const free = !(foot.L.sw || foot.R.sw) || (sp > 1.5 && (!foot.L.sw || prog(foot.L.sw) > 0.5) && (!foot.R.sw || prog(foot.R.sw) > 0.5));
    // At running speed the steps keep a metronome: the foot that stepped longest ago goes once a step time has passed since ANY foot
    // started, so left-right and right-left gaps are equal (no limp). Slower, the reactive rule below decides.
    const Tstep = clamp(0.5 * (0.9 + 0.2 * sp) / Math.max(sp, 0.1), 0.2, 0.5);
    const lastAny = Math.max(foot.L.last, foot.R.last);
    if (sp > 1.2 && t - lastAny >= Tstep) {
      const older = foot.L.last <= foot.R.last ? 'L' : 'R';
      if (!foot[older].sw) startSwing(older, t, null);
    } else if (free && !(sp > 1.2 && t - lastAny < 0.8 * Tstep)) {   // reactive: the foot furthest from home steps, if it is far enough
      let worst = null, wd = 0;
      for (const side of ['L', 'R']) {
        if (foot[side].sw) continue;
        const f = foot[side], hm = homeAt(side, t + 0.04), cy = Math.cos(rt.yaw), sy = Math.sin(rt.yaw);
        const ex = hm[0] - f.p[0], ez = hm[2] - f.p[2], lx = ex * cy - ez * sy, lz = ex * sy + ez * cy;   // home - foot in the body frame
        const D = clamp(0.5 * Math.sqrt(Math.max(0.01, REACH_LEG * REACH_LEG - Math.pow(rt.h - BODY.ankle, 2))), 0.12, 0.30);
        const d = Math.max(lz, -lz * 0.6, Math.abs(lx) * 0.8);   // behind the home is the usual reason; ahead and wide count less
        if (d > D && t - f.since > 0.12 && d - D > wd) { wd = d - D; worst = side; }
      }
      if (worst) startSwing(worst, t, null);
    }
    for (const side of ['L', 'R']) {
      const f = foot[side]; let p = f.p, yw = f.yaw, lift = 0, sg = false;
      if (f.sw) { const u = (t - f.sw.t0) / (f.sw.t1 - f.sw.t0), e = smooth(clamp(u, 0, 1)); p = [f.sw.p0[0] + (f.sw.p1[0] - f.sw.p0[0]) * e, 0, f.sw.p0[2] + (f.sw.p1[2] - f.sw.p0[2]) * e]; lift = f.sw.lift * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 1.2); yw = f.sw.yaw0 + (f.sw.yaw1 - f.sw.yaw0) * e; sg = true; }
      FP[side].push([p[0], lift, p[2]]); FY[side].push(yw); FS[side].push(sg);
    }
  }
  const footAt = (side, t) => { const i = clamp(Math.round(t / DT), 0, N - 1); return { p: FP[side][i], yaw: FY[side][i], swing: FS[side][i] }; };
  // --- 5. the body, frame by frame
  const frames = [];
  // PD state. scalar DOFs (value, velocity); particles (position, velocity).
  const S = {};
  const dof = (name, v0, wn, zeta) => { S[name] = { v: v0, d: 0, wn, z: zeta }; };
  const rt0 = rootAt(0);
  dof('px', rt0.x, 40, 0.9); dof('pz', rt0.z, 40, 0.9); dof('ph', R.h[0], 30, 0.8); dof('yaw', R.yaw[0], 24, 0.85);
  dof('lean', R.lean[0], 18, 0.6); dof('roll', R.roll[0], 18, 0.6); dof('twist', R.twist[0], 18, 0.6);
  dof('hyaw', R.yaw[0], 14, 0.7); dof('hpitch', 0, 16, 0.7);
  const stepDof = (s, target, dt, ext, tv) => {              // semi-implicit PD; ext = external acceleration (inertial coupling); tv = target velocity (feed-forward, so a moving target is not trailed by a steady lag of 2*zeta*v/wn)
    const a = s.wn * s.wn * (target - s.v) + 2 * s.z * s.wn * ((tv || 0) - s.d) + (ext || 0);
    s.d += a * dt; s.v += s.d * dt; return a;
  };
  const part = {};                                           // elbows, hands, knees as world particles
  const partInit = (name, p) => { part[name] = { p: p.slice(), v: [0, 0, 0] }; };
  const partStep = (name, target, wn, zeta, dt) => {
    const q = part[name];
    for (let k = 0; k < 3; k++) { const a = wn * wn * (target[k] - q.p[k]) - 2 * zeta * wn * q.v[k]; q.v[k] += a * dt; q.p[k] += q.v[k] * dt; }
  };
  const ik2 = (A, Tt, l1, l2, pole) => {                     // joint position of a two-bone chain from A to Tt, bending towards pole
    const d0 = sub(Tt, A); let d = len(d0);
    const dmax = (l1 + l2) * 0.9995, dmin = Math.abs(l1 - l2) + 1e-3, dd = clamp(d, dmin, dmax), dir = norm(d0);
    const along = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), hgt = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    let pp = sub(pole, mul(dir, dot(pole, dir))); pp = len(pp) < 1e-6 ? [0, 0, 1] : norm(pp);
    return { joint: add(add(A, mul(dir, along)), mul(pp, hgt)), reach: d, tip: add(A, mul(dir, dd)), clamped: d > dmax };
  };
  let prevPel = null, prevPelV = [0, 0, 0], prevYawD = 0, prevHand = { L: null, R: null };
  for (let i = 0; i < N; i++) {
    const t = i * DT, rt = { x: R.x[i], z: R.z[i], yaw: R.yaw[i], h: R.h[i] };
    // pelvis & trunk
    let px, pz, ph, yaw, lean, roll, twist, hyaw, hpitch;
    if (phys) {
      const dtv = k => i ? (R[k][i] - R[k][i - 1]) / DT : 0;
      const ax = stepDof(S.px, R.x[i], DT, 0, R.vx[i]), az = stepDof(S.pz, R.z[i], DT, 0, R.vz[i]), ahh = stepDof(S.ph, R.h[i], DT, 0, dtv('h')), ay = stepDof(S.yaw, R.yaw[i], DT, 0, dtv('yaw'));
      const cy = Math.cos(S.yaw.v), sy = Math.sin(S.yaw.v);
      const aF = ax * sy + az * cy, aS = ax * cy - az * sy;  // pelvis acceleration along its forward / right
      // the trunk's inertia: when the pelvis accelerates forward the trunk tips back (lean falls), sideways -> roll, turning -> twist lags
      stepDof(S.lean, R.lean[i], DT, -0.35 * aF, dtv('lean')); stepDof(S.roll, R.roll[i], DT, -0.30 * aS, dtv('roll')); stepDof(S.twist, R.twist[i], DT, -0.20 * ay, dtv('twist'));
      stepDof(S.hyaw, S.yaw.v + S.twist.v, DT); stepDof(S.hpitch, -S.lean.v * 0.8, DT);
      px = S.px.v; pz = S.pz.v; ph = S.ph.v; yaw = S.yaw.v; lean = S.lean.v; roll = S.roll.v; twist = S.twist.v; hyaw = S.hyaw.v; hpitch = S.hpitch.v;
    } else { px = R.x[i]; pz = R.z[i]; ph = R.h[i]; yaw = R.yaw[i]; lean = R.lean[i]; roll = R.roll[i]; twist = R.twist[i]; hyaw = yaw + twist; hpitch = -lean * 0.8; }
    const Rp = Ry(yaw), Rc = mm(Ry(yaw + twist), mm(Rx(lean), Rz(-roll)));
    const ank = {}; for (const side of ['L', 'R']) { const f = footAt(side, t); ank[side] = [f.p[0], f.p[1] + BODY.ankle, f.p[2]]; }
    let P = [px, ph, pz];                                     // the legs: if the PD pelvis has run out of reach of a planted foot, the pelvis gives (it sinks and shifts)
    for (let it = 0; it < 4; it++) for (const side of ['L', 'R']) {
      const hp = add(P, mv(Rp, [side === 'R' ? BODY.hipW : -BODY.hipW, 0, 0])), dv = sub(ank[side], hp), d = len(dv), lim = REACH_LEG * 0.985;
      if (d > lim) P = add(P, mul(dv, (d - lim) / d));
    }
    const hip = { L: add(P, mv(Rp, [-BODY.hipW, 0, 0])), R: add(P, mv(Rp, [BODY.hipW, 0, 0])) };
    // the arms: a hand that has to be on the ball and is out of reach pulls the upper body towards it (the spine bends), by the shortfall
    const wOf = h => { const ci = contactIdx(t, h, 0.045); if (ci < 0) return 0; if (contactIdx(t, h, 0) >= 0) return 1; const q = T[ci], dtc = t < q.tc ? q.tc - t : t - q.tr; return smooth(clamp(1 - dtc / 0.045, 0, 1)); };
    let cs = [0, 0, 0];
    for (const h of ['L', 'R']) {
      const w = wOf(h); if (w <= 0) continue;
      const s0 = add(P, mv(Rc, [(h === 'R' ? 1 : -1) * BODY.shW, BODY.torso - 0.04, 0])), dv = sub(handTarget(h, t), add(s0, cs)), d = len(dv), lim = REACH_ARM * 0.985;
      if (d > lim) cs = add(cs, mul(dv, (d - lim) / d * w));
    }
    const chest = add(add(P, mv(Rc, [0, BODY.torso, 0])), cs);
    const sh = { L: add(add(P, mv(Rc, [-BODY.shW, BODY.torso - 0.04, 0])), cs), R: add(add(P, mv(Rc, [BODY.shW, BODY.torso - 0.04, 0])), cs) };
    const neck = add(add(P, mv(Rc, [0, BODY.torso + BODY.neck, 0])), cs);
    const Rh = mm(Ry(hyaw), Rx(hpitch));
    const head = add(neck, mv(Rh, [0, BODY.head, 0.02]));
    // legs
    const J = { pelvis: P, chest, neck, head, shL: sh.L, shR: sh.R, hipL: hip.L, hipR: hip.R };
    const footInfo = {};
    for (const side of ['L', 'R']) {
      const f = footAt(side, t), ankle = ank[side], fwd = [Math.sin(f.yaw), 0, Math.cos(f.yaw)];
      const sg = side === 'R' ? 1 : -1;
      const ik = ik2(hip[side], ankle, BODY.thigh, BODY.shank, add(mv(Rp, [0, 0, 1]), mul(mv(Rp, [1, 0, 0]), sg * 0.06)));
      if (!part['k' + side]) partInit('k' + side, ik.joint);
      if (phys) partStep('k' + side, ik.joint, 40, 0.9, DT); else part['k' + side].p = ik.joint;
      // keep the bone lengths: knee on the sphere round the hip, then the ankle follows the foot (the foot is planted, so only the knee moves)
      // the knee must stay on the circle of points that are one thigh from the hip and one shank from the ankle: project the PD knee onto it
      const kn = part['k' + side].p, dvv = sub(ankle, hip[side]), dd = clamp(len(dvv), Math.abs(BODY.thigh - BODY.shank) + 1e-3, (BODY.thigh + BODY.shank) * 0.9995), dir = norm(dvv);
      const along = (BODY.thigh * BODY.thigh - BODY.shank * BODY.shank + dd * dd) / (2 * dd), rad = Math.sqrt(Math.max(0, BODY.thigh * BODY.thigh - along * along)), cen = add(hip[side], mul(dir, along));
      let perp = sub(kn, cen); perp = sub(perp, mul(dir, dot(perp, dir))); perp = len(perp) < 1e-6 ? sub(ik.joint, cen) : perp;
      const hk = add(cen, mul(norm(perp), rad));
      J['knee' + side] = hk; J['ankle' + side] = ankle; J['toe' + side] = add([f.p[0], f.p[1] + 0.02, f.p[2]], mul(fwd, BODY.foot));
      footInfo[side] = { p: f.p, swing: f.swing, reach: ik.reach, clamped: ik.clamped };
    }
    // arms
    const armInfo = {};
    for (const h of ['L', 'R']) {
      const sg = h === 'R' ? 1 : -1, Tt = handTarget(h, t), S0 = sh[h];
      const ci = contactIdx(t, h, 0.045), inC = contactIdx(t, h, 0) >= 0;
      const w = ci < 0 ? 0 : inC ? 1 : (() => { const q = T[ci], dtc = t < q.tc ? q.tc - t : t - q.tr; return smooth(clamp(1 - dtc / 0.045, 0, 1)); })();
      const ik = ik2(S0, Tt, BODY.ua, BODY.fa + BODY.palm, mv(Rc, [sg * 0.55, -0.75, -0.25]));
      const tipT = ik.tip;                                    // where the hand can actually get to (clamped to the arm's length)
      if (!part['e' + h]) { partInit('e' + h, ik.joint); partInit('p' + h, tipT); }
      if (phys) { partStep('e' + h, ik.joint, 34, 0.9, DT); partStep('p' + h, tipT, 40, 0.9, DT); }
      else { part['e' + h].p = ik.joint; part['p' + h].p = tipT; }
      // bone-length projection from the simulated shoulder
      const e0 = part['e' + h].p, e1 = add(S0, mul(norm(sub(e0, S0)), BODY.ua));
      const p0 = part['p' + h].p, p1 = add(e1, mul(norm(sub(p0, e1)), BODY.fa + BODY.palm));
      // blend to the exact IK pose while the ball is in (or just about to be in) the hand
      let e = lerp3(e1, ik.joint, w); e = add(S0, mul(norm(sub(e, S0)), BODY.ua)); const pp = lerp3(p1, tipT, w);
      if (w > 0.999) { part['e' + h].p = ik.joint.slice(); part['p' + h].p = tipT.slice(); part['e' + h].v = [0, 0, 0]; part['p' + h].v = [0, 0, 0]; }
      J['elbow' + h] = e; J['palm' + h] = pp; J['wrist' + h] = add(pp, mul(norm(sub(e, pp)), BODY.palm));
      armInfo[h] = { target: Tt, w, reach: ik.reach, clamped: ik.clamped, inContact: inC };
    }
    const b = ballAt(t);
    frames.push({ t, J, ball: b[0], ballV: b[1], touch: b[2], feet: footInfo, arm: armInfo, root: { x: px, z: pz, yaw, lean, roll, twist, h: ph } });
  }
  return { frames, plan, touches: T, flights, issues, dur, N, DT };
}

root.ZD = { G, BALL, BODY, REACH_ARM, REACH_LEG, DT, newPlan, addKeys, bake, flightSolve, flightAt, trackMake, trackAt, herm3, v: { add, sub, mul, dot, len, norm, cross, lerp3 } };
if (typeof module !== 'undefined') module.exports = root.ZD;
})(typeof window !== 'undefined' ? window : globalThis);
