// sprint-legs.js: what a sprinter's leg does between leaving the floor and landing. A thing of its own: it knows angles and nothing of the man.
//   LEGS.air({ way, u, v, e, n, own }) -> { th, kn, so } in radians: the leg as the curves have it.  LEGS.sole(u, u -> the same, from, to): the sole, bent to meet the sole on the floor at both ends
//   way  1: his own stride (own(u) -> { th, kn }), its toes pulled up at once, its heel folded up to the seat, its knee higher.  2: the whole leg out of the curves below
//   u    0 as the foot leaves the floor, 1 as it lands.  v m/s.  e 0 to 1: how much he drives (first steps 1, full speed 0).  n: which stride of which leg, a whole number
//   th   thigh before the vertical, kn bend of the knee, so the sole: 0 level, -90 toes straight down.  Ankle = 90 - so + (th - kn): 90 as he stands, more = pointed
//   LEGS.fade: how the man bends the foot's way to meet where and how fast it left the floor and lands (OFF and ON: over how much of the air)
//   LEGS.steps(v): his steps a second against those of the stride he had (1 = as before)
// The curves are drawn by hand in round numbers through what was measured on people (results/37-data.md): sprinters speeding up and at speed, distance runners at 4 m/s, and pulled in to what players of team sports show (less knee lift, less fold)
'use strict';
const LEGS = (() => {
  const D = Math.PI / 180, cl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
  // eleven points from leaving (0) to landing (1): thigh, knee, ankle
  const C = {
    easy:  { th: [-18, -26, -21, -8, 12, 32, 42, 41, 33, 26, 23], kn: [19, 20, 44, 78, 105, 113, 98, 68, 36, 20, 26], an: [106, 120, 120, 116, 111, 105, 100, 97, 95, 94, 92] },   // 4 m/s, at a run
    fast:  { th: [-24, -32, -25, -10, 11, 37, 57, 64, 56, 43, 31], kn: [22, 28, 60, 96, 122, 131, 119, 92, 56, 32, 30], an: [112, 130, 129, 124, 116, 108, 101, 97, 96, 97, 95] },   // 7 m/s, holding it
    first: { th: [-35, -37, -28, -13, 6, 27, 46, 57, 57, 48, 35], kn: [19, 20, 42, 70, 96, 112, 112, 99, 80, 63, 53], an: [104, 126, 125, 120, 112, 102, 92, 85, 81, 81, 83] },   // 4 m/s, driving
    push:  { th: [-30, -29, -15, 5, 25, 42, 54, 58, 56, 47, 36], kn: [20, 30, 55, 78, 92, 98, 96, 88, 76, 65, 55], an: [105, 122, 116, 109, 103, 97, 92, 87, 84, 82, 83] },   // his very first step, under 3 m/s: the foot goes low and straight to the front. A guess: too few strides that slow were recorded
    drive: { th: [-32, -37, -27, -13, 7, 31, 52, 63, 59, 44, 30], kn: [18, 25, 59, 92, 118, 129, 122, 102, 70, 45, 37], an: [109, 129, 127, 122, 114, 105, 96, 90, 86, 88, 90] }   // 7 m/s, still driving
  };
  const TOES_UP = [112, 118, 108, 98, 92, 89, 88, 88, 90, 93, 94];   // way one's ankle
  const at = (Y, u) => { const x = cl(u, 0, 1) * 10, i = Math.min(9, Math.floor(x)), s = x - i, m = j => j <= 0 ? Y[1] - Y[0] : j >= 10 ? Y[10] - Y[9] : (Y[j + 1] - Y[j - 1]) / 2; return Y[i] * (1 + 2 * s) * (1 - s) ** 2 + m(i) * s * (1 - s) ** 2 + Y[i + 1] * s * s * (3 - 2 * s) + m(i + 1) * s * s * (s - 1); };
  const bell = (u, c, w) => { const d = Math.abs(u - c); return d >= w ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * d / w); };
  // no two strides alike: the same number for the same stride, so a moment played again is the same moment
  const dice = (n, k) => { const s = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const curve = (c, u) => { const f = cl((c.v - 4) / 3, 0, 1.25), e = cl(c.e, 0, 1);
    if (c.way === 2) { const g = n => mix(mix(at(C.easy[n], u), at(C.fast[n], u), f), mix(at(C.first[n], u), at(C.drive[n], u), f), e), w = Math.sin(Math.PI * cl(u, 0, 1)) ** 2, p = e * cl((3.4 - c.v) / 1.4, 0, 1), G = n => mix(g(n), at(C.push[n], u), p); return [G('th') + 3.5 * w * dice(c.n, 1), G('kn') + 6 * w * dice(c.n, 2), G('an') + 5 * w * dice(c.n, 3)]; }
    const o = c.own(u); return [o.th / D + (3 + 5 * f) * bell(u, 0.62, 0.5) , o.kn / D + (6 + 16 * f) * bell(u, 0.46, 0.44), at(TOES_UP, u)]; };
  const LEAVE = 0.35, LAND = 0.35, OFF = 0.24, ON = 0.30, GRIP = 0.65;   // GRIP: how much of the speed of the floor the foot has as it leaves and as it comes down (1: all)
  // what is left of a difference at an end, s from 0 (the end itself) to 1 (gone): value and slope
  const fade = (d, v, w, s) => s >= 1 ? 0 : d * (1 + 2 * s) * (1 - s) ** 2 + v * w * s * (1 - s) ** 2;
  function air(c) { const [th, kn, an] = curve(c, cl(c.u, 0, 1)); return { th: th * D, kn: Math.max(0.06, kn * D), so: (90 - an + th - kn) * D }; }
  // a foot that leaves the floor while its thigh is still in front (his first step from a stand) does not go back first: he comes into the curve where the thigh is. th: the thigh as it leaves -> how far on in the curve he begins
  function enter(c, th) { const at = u => curve(c, u)[0], a = at(0), over = cl((th / D - a - 12) / 10, 0, 1); if (!over) return 0; let u = 0.12; while (u < 0.6 && at(u) < th / D - 8) u += 0.01; return u * over * over * (3 - 2 * over); }
  // the sole, bent to meet the sole on the floor at both ends: from, to = [angle, slope over u]
  function sole(u, c, from, to) { const d = 0.01, S = x => air(c(x)).so, a = S(0), b = S(1); return S(u) + (u < LEAVE ? fade(from[0] - a, from[1] - (S(d) - a) / d, LEAVE, u / LEAVE) : 0) + (u > 1 - LAND ? fade(to[0] - b, -(to[1] - (b - S(1 - d)) / d), LAND, (1 - u) / LAND) : 0); }
  // steps a second: 3.6 at 7 m/s for a man of 1.90 m, not 3.3
  const steps = v => 1 + 0.09 * cl((v - 3.5) / 2.5, 0, 1);
  const flick = 6;   // how fast the sole still turns under as the foot leaves the floor, radians a stride
  return { air, sole, enter, fade, OFF, ON, GRIP, steps, flick, C };
})();
if (typeof module !== 'undefined' && module) module.exports = LEGS;
