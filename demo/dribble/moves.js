// moves.js: the dribble moves as plans for dribble.js. Every move is a function (plan, t, s) that adds its touches, body keys
// and footwork starting at time t with the ball arriving in hand s (+1 right, -1 left), and returns { t, s }: when and in
// which hand the NEXT touch begins. So any moves chain into one continuous dribble (the combo is just this list in order).
// All numbers here are authored targets for a 1.88 m player; data/reference/dribble-*.json holds what they are checked against.
// Points are body-frame [x right, y height of the ball centre, z forward] at the moment of the catch / release.
(function (root) {
'use strict';
const ZD = root.ZD || require('./dribble.js');
const P = (s, x, y, z) => [s * x, y, z];                      // a point on side s of the body
const BASE = { h: 0.86, lean: 0.22, vz: 2.2 };

function start(w) {
  const p = ZD.newPlan(); p._yaw = 0; p._foot = 'L'; p.stanceW = (w && w.stanceW) || 0.14;
  return p;
}
function mark(p, id, t0, t1) { p.marks.push({ id, t0, t1 }); }
function touch(p, s, tc, tr, C, R, o) { p.touches.push(Object.assign({ h: s > 0 ? 'R' : 'L', tc, tr, C, R }, o || {})); }
function keys(p, name, arr) { ZD.addKeys(p, name, arr); }
function gait() {}                                             // footwork is reactive now (dribble.js): feet step when they fall behind their home
// the resting body state at a time: used at the joins between moves so keys never fight
function rest(p, t, o) {
  o = Object.assign({}, BASE, o);
  keys(p, 'vz', [[t, o.vz]]); keys(p, 'vx', [[t, 0]]); keys(p, 'h', [[t, o.h]]); keys(p, 'lean', [[t, o.lean]]);
  keys(p, 'roll', [[t, 0]]); keys(p, 'twist', [[t, 0]]); keys(p, 'yaw', [[t, p._yaw]]);
}

/* ---------- control dribble: a pound in an athletic stance, 1.9 Hz, ball at the waist ---------- */
function control(p, t, s, n, o) {
  o = Object.assign({ per: 0.52, con: 0.17, vz: 0.0, cy: 0.93, ry: 0.72, x: 0.42, z: 0.40 }, o);
  rest(p, t, { vz: o.vz, h: 0.84, lean: 0.20 });
  for (let i = 0; i < n; i++) touch(p, s, t + i * o.per, t + i * o.per + o.con, P(s, o.x, o.cy, o.z), P(s, o.x, o.ry, o.z));
  const te = t + n * o.per; rest(p, te, { vz: o.vz, h: 0.84, lean: 0.20 });
  if (o.vz > 0.2) gait(p, t, te, 0.40, { w: 0.15 });
  return { t: te, s };
}

/* ---------- speed dribble (a jog): the numbers of Hirata et al. 2011 for the catch / release / contact ---------- */
function jog(p, t, s, n, o) {
  o = Object.assign({ per: 0.64, con: 0.30, vz: 2.6 }, o);
  const H = ZD.BODY.H;
  for (let i = 0; i < n; i++) touch(p, s, t + i * o.per, t + i * o.per + o.con, P(s, 0.42, 0.84, 0.38), P(s, 0.42, 0.66, 0.42));
  const te = t + n * o.per;
  rest(p, t, { vz: o.vz, h: 0.88, lean: 0.26 }); rest(p, te, { vz: o.vz, h: 0.88, lean: 0.26 });
  gait(p, t, te, 0.34, { w: 0.13, lift: 0.14 });
  return { t: te, s };
}

/* ---------- crossover: low V in front of the shoelaces, plant wide on the outside foot, shoulders dip, burst across ---------- */
function crossover(p, t, s) {
  rest(p, t, { vz: 2.2 }); mark(p, 'crossover', t, t + 1.14);
  touch(p, s, t, t + 0.17, P(s, 0.30, 0.88, 0.36), P(s, 0.22, 0.52, 0.60));
  touch(p, -s, t + 0.47, t + 0.64, P(-s, 0.44, 0.80, 0.56), P(-s, 0.42, 0.66, 0.46));
  const te = t + 1.14;
  keys(p, 'vz', [[t + 0.20, 2.0], [t + 0.45, 1.5], [t + 0.9, 2.5]]);
  keys(p, 'vx', [[t + 0.15, 0], [t + 0.38, -s * 0.9], [t + 0.7, -s * 0.2], [t + 0.95, 0]]);
  keys(p, 'h', [[t + 0.14, 0.80], [t + 0.40, 0.82], [t + 0.8, 0.86]]);
  keys(p, 'roll', [[t, s * 0.04], [t + 0.16, s * 0.10], [t + 0.42, -s * 0.12], [t + 0.8, 0]]);
  keys(p, 'twist', [[t + 0.1, s * 0.12], [t + 0.42, -s * 0.30], [t + 0.9, 0]]);
  keys(p, 'lean', [[t + 0.15, 0.26], [t + 0.45, 0.30], [t + 0.9, 0.22]]);
  rest(p, te, { vz: 2.2 });
  gait(p, t - 0.1, t + 0.1, 0.36); gait(p, t + 0.60, te, 0.34);
  // the footwork: outside foot plants wide, the inside foot crosses and drives
  p.steps.push({ foot: s > 0 ? 'R' : 'L', t: t + 0.0, dur: 0.20, off: [s * 0.34, 0.04], stance: 0.40 });
  p.steps.push({ foot: s > 0 ? 'L' : 'R', t: t + 0.30, dur: 0.24, off: [-s * 0.12, 0.40], stance: 0.40 });
  return { t: te, s: -s };
}

/* ---------- between the legs: stride, ball goes through the gap, catch behind ---------- */
function betweenLegs(p, t, s) {
  rest(p, t, { vz: 1.3, h: 0.84 }); mark(p, 'between', t, t + 1.14);
  touch(p, s, t, t + 0.17, P(s, 0.40, 0.92, 0.40), P(s, 0.0, 0.42, 0.32));
  touch(p, -s, t + 0.47, t + 0.64, P(-s, 0.24, 0.80, -0.33), P(-s, 0.44, 0.62, 0.20));
  const te = t + 1.14;
  keys(p, 'vz', [[t + 0.2, 0.6], [t + 0.5, 0.3], [t + 0.9, 0.5], [t + 1.1, 1.8]]);
  keys(p, 'h', [[t + 0.12, 0.78], [t + 0.50, 0.78], [t + 0.95, 0.84]]);
  keys(p, 'lean', [[t + 0.15, 0.30], [t + 0.5, 0.30], [t + 0.95, 0.22]]);
  keys(p, 'roll', [[t + 0.1, s * 0.06], [t + 0.5, -s * 0.06], [t + 0.9, 0]]);
  keys(p, 'twist', [[t + 0.1, 0], [t + 0.40, s * 0.30], [t + 0.9, 0]]);
  rest(p, te, { vz: 1.8 });
  // feet: the -s foot strides forward (the ball goes between it and the trailing foot), then the feet come together
  // feet: the -s foot strides forward (the ball goes between it and the trailing foot)
  p.steps.push({ foot: s > 0 ? 'R' : 'L', t: t - 0.46, dur: 0.22, off: [s * 0.26, -0.14], stance: 0.8 });
  p.steps.push({ foot: s > 0 ? 'L' : 'R', t: t - 0.12, dur: 0.24, off: [-s * 0.26, 0.42], stance: 0.8 });
  return { t: te, s: -s };
}

/* ---------- behind the back: the hand wraps the ball round the hip, the shoulders twist away to give it room ---------- */
function behindBack(p, t, s) {
  rest(p, t, { vz: 2.0, lean: 0.12 }); mark(p, 'behind', t, t + 1.08);
  touch(p, s, t, t + 0.19, P(s, 0.30, 0.88, 0.14), P(s, 0.32, 0.80, -0.30));
  touch(p, -s, t + 0.46, t + 0.62, P(-s, 0.32, 0.80, -0.30), P(-s, 0.28, 0.66, 0.38));
  const te = t + 1.08;
  keys(p, 'lean', [[t, 0.12], [t + 0.2, 0.08], [t + 0.5, 0.10], [t + 0.9, 0.22]]);
  keys(p, 'twist', [[t, 0], [t + 0.17, -s * 0.50], [t + 0.38, -s * 0.10], [t + 0.5, s * 0.50], [t + 0.85, 0]]);
  keys(p, 'roll', [[t + 0.1, -s * 0.05], [t + 0.5, s * 0.05], [t + 0.9, 0]]);
  keys(p, 'h', [[t + 0.2, 0.84], [t + 0.5, 0.84], [t + 0.9, 0.86]]);
  rest(p, te, { vz: 2.2 });
  gait(p, t - 0.1, te, 0.36);
  return { t: te, s: -s };
}

/* ---------- hesitation: sell a stop (rise, shorten the step, ball loaded in the hand), then burst ---------- */
function hesitation(p, t, s) {
  rest(p, t, { vz: 2.8, lean: 0.24 }); mark(p, 'hesitation', t, t + 1.86);
  touch(p, s, t, t + 0.24, P(s, 0.42, 0.80, 0.42), P(s, 0.42, 0.60, 0.44));
  touch(p, s, t + 0.58, t + 0.88, P(s, 0.40, 0.84, 0.28), P(s, 0.40, 0.62, 0.30));
  touch(p, s, t + 1.22, t + 1.46, P(s, 0.40, 0.80, 0.56), P(s, 0.40, 0.58, 0.60));
  const te = t + 1.86;
  keys(p, 'vz', [[t + 0.20, 2.8], [t + 0.48, 0.9], [t + 0.85, 0.9], [t + 1.18, 4.0], [t + 1.6, 3.6]]);
  keys(p, 'h', [[t + 0.25, 0.88], [t + 0.5, 0.92], [t + 0.9, 0.84], [t + 1.2, 0.80], [t + 1.6, 0.86]]);
  keys(p, 'lean', [[t + 0.25, 0.20], [t + 0.5, 0.02], [t + 0.9, 0.12], [t + 1.2, 0.38], [t + 1.6, 0.28]]);
  keys(p, 'roll', [[t + 0.3, 0], [t + 0.55, s * 0.08], [t + 1.0, -s * 0.05], [t + 1.5, 0]]);
  rest(p, te, { vz: 3.4, lean: 0.26 });
  gait(p, t - 0.2, t + 0.45, 0.34); gait(p, t + 0.45, t + 0.95, 0.26, { w: 0.14, lift: 0.07 }); gait(p, t + 0.95, te, 0.28, { lift: 0.16 });
  return { t: te, s };
}

/* ---------- spin move: plant, turn 360 degrees round the ball, which is pulled round behind the back and picked up again ---------- */
function spin(p, t, s) {
  const y0 = p._yaw, dir = -s; mark(p, 'spin', t, t + 1.28);                                 // turn so the dribbling hand's side goes back first
  rest(p, t, { vz: 2.0, lean: 0.20 });
  touch(p, s, t, t + 0.16, P(s, 0.42, 0.86, 0.42), P(s, 0.42, 0.58, 0.46));
  touch(p, -s, t + 0.35, t + 0.58, P(-s, 0.34, 0.78, -0.26), P(-s, 0.50, 0.60, -0.32));
  touch(p, s, t + 0.80, t + 1.00, P(s, 0.40, 0.86, 0.34), P(s, 0.40, 0.62, 0.40));
  const te = t + 1.28;
  keys(p, 'yaw', [[t + 0.12, y0], [t + 0.34, y0 + dir * 1.1], [t + 0.60, y0 + dir * 4.2], [t + 0.90, y0 + dir * 2 * Math.PI], [t + 1.1, y0 + dir * 2 * Math.PI]]);
  p._yaw = y0 + dir * 2 * Math.PI;
  keys(p, 'vz', [[t + 0.1, 2.0], [t + 0.35, 0.7], [t + 0.8, 0.9], [t + 1.2, 2.2]]);
  keys(p, 'h', [[t + 0.12, 0.80], [t + 0.35, 0.78], [t + 0.85, 0.80], [t + 1.2, 0.86]]);
  keys(p, 'lean', [[t + 0.12, 0.28], [t + 0.45, 0.14], [t + 0.85, 0.16], [t + 1.2, 0.22]]);
  keys(p, 'twist', [[t + 0.1, 0], [t + 0.3, dir * 0.30], [t + 0.8, -dir * 0.15], [t + 1.1, 0]]);
  keys(p, 'yaw', [[t + 1.28, p._yaw]]);
  rest(p, t + 1.28, { vz: 2.2 }); keys(p, 'yaw', [[t + 1.28, p._yaw]]);
  gait(p, t - 0.1, t + 0.12, 0.34);
  const yb = y0;
  p.steps.push({ foot: s > 0 ? 'R' : 'L', t: t + 0.14, dur: 0.20, off: [s * 0.22, 0.10], yaw: yb + dir * 0.9, stance: 0.3 });
  p.steps.push({ foot: s > 0 ? 'L' : 'R', t: t + 0.36, dur: 0.20, off: [-s * 0.20, -0.04], yaw: yb + dir * 3.1, stance: 0.3 });
  p.steps.push({ foot: s > 0 ? 'R' : 'L', t: t + 0.58, dur: 0.20, off: [s * 0.22, 0.05], yaw: yb + dir * 5.2, stance: 0.3 });
  p.steps.push({ foot: s > 0 ? 'L' : 'R', t: t + 0.80, dur: 0.20, off: [-s * 0.18, 0.10], yaw: yb + dir * 2 * Math.PI, stance: 0.3 });
  return { t: te, s };
}

/* ---------- build a clip from a list of steps ---------- */
function clip(list) {
  const p = start(); let t = 0, s = 1;
  for (const [name, arg] of list) {
    if (name === 'control') ({ t, s } = control(p, t, s, arg.n, arg));
    else if (name === 'jog') ({ t, s } = jog(p, t, s, arg.n, arg));
    else ({ t, s } = MOVES[name].fn(p, t, s));
  }
  p.dur = t + 0.5;
  // the last release, then settle: the final touch ends where the ball is carried on (see dribble.js)
  return p;
}
// each entry: id, label, what it is, a list for clip(). Every clip opens with a pound dribble and ends with one so the
// join into and out of the move is part of what is checked.
const lead = [['control', { n: 3, vz: 0 }]];
const MOVES = {
  control: { id: 'control', label: 'Control dribble (pound, athletic stance)', list: () => [['control', { n: 5, vz: 0 }]] },
  speed: { id: 'speed', label: 'Speed dribble (jog)', list: () => [['jog', { n: 5 }]] },
  crossover: { id: 'crossover', label: 'Crossover', fn: crossover, list: () => [['jog', { n: 2, per: 0.60, con: 0.22, vz: 2.2 }], ['crossover'], ['jog', { n: 2, per: 0.60, con: 0.22, vz: 2.2 }]] },
  between: { id: 'between', label: 'Between the legs', fn: betweenLegs, list: () => [['control', { n: 2, vz: 1.3 }], ['between'], ['control', { n: 2, vz: 1.8 }]] },
  behind: { id: 'behind', label: 'Behind the back', fn: behindBack, list: () => [['jog', { n: 2, per: 0.60, con: 0.22, vz: 2.2 }], ['behind'], ['jog', { n: 2, per: 0.60, con: 0.22, vz: 2.2 }]] },
  hesitation: { id: 'hesitation', label: 'Hesitation (hesi)', fn: hesitation, list: () => [['jog', { n: 2, per: 0.60, con: 0.22, vz: 2.6 }], ['hesitation'], ['jog', { n: 2, per: 0.60, con: 0.22, vz: 3.4 }]] },
  spin: { id: 'spin', label: 'Spin move', fn: spin, list: () => [['jog', { n: 2, per: 0.60, con: 0.22, vz: 2.0 }], ['spin'], ['jog', { n: 2, per: 0.60, con: 0.22, vz: 2.2 }]] },
  combo: { id: 'combo', label: 'Combo: crossover, between, behind, spin, hesi', list: () => [['control', { n: 2, vz: 1.8 }], ['crossover'], ['between'], ['behind'], ['spin'], ['hesitation'], ['control', { n: 2, vz: 3.4 }]] }
};
function build(id) { return clip(MOVES[id].list()); }

const api = { MOVES, build, clip, BASE };
root.ZM = api;
if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
