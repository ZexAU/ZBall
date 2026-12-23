// q3.js PART : question 3 (and 2, 4) again, with my own stick and my own measures. Only a-patch.js / a-set.js (the man himself) of 15-researcher are used, none of the measuring scripts.
// Every case is thrown at 16 moments of the jog, 0.045 s apart (about one stride). Middle (least to most).
'use strict';
const Man = require('../15-researcher/a-patch.js').Man, DT = 1 / 120, N = 16, part = process.argv[2], OVER = +(process.env.OVER || .1);  // OVER: seconds the second stick takes to go over (the first throw: FIRST)
const FIRST = +(process.env.FIRST || .1);
const q = (a, p) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.round(p * (s.length - 1))] : NaN; }, f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : '-';
const span = (a, d) => `${f(q(a, .5), d)} (${f(q(a, 0), d)}-${f(q(a, 1), d)})${a.some(v => !Number.isFinite(v)) ? ' never ' + a.filter(v => !Number.isFinite(v)).length : ''}`;
const rot = (h, a) => ({ x: Math.sin(h + a), z: Math.cos(h + a) });
// one play. pick(share, m, turn) gives the stick after the throw (null = still back); the stick takes 0.1 s to go over
function play(way, t0, at, to, more = 2.5, o = {}) {
  const m = Man.make({ way, yaw: 0 }), T = []; let cur = { x: 0, z: 0 }, goal = cur, from = cur, tg = -9, fired = null, out = null, set = null, turn = 0, crouch = false, end = 9;
  const send = (g, t) => { from = cur; goal = g; tg = t; };
  for (let i = 0; i * DT < end; i++) { const t = i * DT; if (i === 72) send({ x: 0, z: 1 }, t); if (Math.abs(t - t0) < DT / 2) send({ x: 0, z: -1 }, t);
    const s = Man.SET.share(m); if (s !== null && set === null && t > t0) { set = t; turn = m.plant ? 1 : -1; }
    if (s !== null && fired === null && s >= at) { fired = t; const c = to === 'crouch', a = { turn: Math.PI / 2, other: -Math.PI / 2, ahead: 0, half: Math.PI / 4, halfo: -Math.PI / 4, back: Math.PI }[to]; if (c) crouch = true; send(to === 'stop' || c ? { x: 0, z: 0 } : rot(0, a * (o.sign || 1) * turn), t); if (o.tap) o.backAt = t + o.tap; }
    if (o.backAt && t >= o.backAt) { o.backAt = 0; send({ x: 0, z: -1 }, t); }
    const ov = fired === null ? FIRST : OVER, u = ov < DT ? 1 : Math.min(1, (t - tg) / ov); cur = { x: from.x + (goal.x - from.x) * u, z: from.z + (goal.z - from.z) * u };
    const J = Man.step(m, { ...cur, crouch }, DT), p = {}; for (const k of Man.keys) p[k] = [J[k].x, J[k].y, J[k].z];
    if (out === null && fired !== null && m.mode !== 'set') { out = t; end = Math.min(9, t + more); } if (t > t0 + 4 && out === null) break;
    T.push({ t, p, s, clip: m.c.id, mode: m.mode, dn: [m.foot[0].down, m.foot[1].down], plant: m.plant }); }
  return { T, set, fired, out, turn, goal, plant: m.plant }; }
const V = (T, i, w = 4) => { const a = T[Math.max(0, i - w)], b = T[Math.min(T.length - 1, i + w)], h = b.t - a.t; return [(b.p.pelvis[0] - a.p.pelvis[0]) / h, (b.p.pelvis[2] - a.p.pelvis[2]) / h]; };
function when(r, t0, v) { const { T, goal: g } = r, i0 = Math.round(t0 / DT); for (let i = T.length - 7; i >= i0; i--) { const a = V(T, i); if (a[0] * g.x + a[1] * g.z < v) return i > T.length - 14 ? NaN : T[i].t + DT - t0; } return 0; }
// the planted foot after he is let out: how far its toe goes over the floor in 0.25 s, all in all, and only while it is not lifted (toe under 2.5 cm above where it was)
function slide(r) { const i0 = Math.round(r.out / DT) - 1, k = r.plant ? 'toeR' : 'toeL', a = r.T[i0].p[k]; let all = 0, low = 0, up = false; for (let i = i0; i <= i0 + 30 && i < r.T.length; i++) { const b = r.T[i].p[k], d = 100 * Math.hypot(b[0] - a[0], b[2] - a[2]); all = Math.max(all, d); if (b[1] - a[1] > .025) up = true; if (!up) low = Math.max(low, d); } return [all, low]; }
const push = (r, t0, s = .6) => { let b = 0; for (let i = Math.round(t0 / DT); i < Math.round((t0 + s) / DT) && i < r.T.length - 10; i++) { const a = V(r.T, i, 3), c = V(r.T, i + 6, 3); b = Math.max(b, Math.hypot(c[0] - a[0], c[1] - a[1]) / (6 * DT)); } return b; };
const PH = [...Array(N)].map((_, i) => 2.3 + i * .045);
module.exports = { play, V, when, slide, push, PH, span, q, f, DT, Man };
if (require.main !== module) return;
if (part === 'late') for (const at of (process.argv[3] || '.45').split(',').map(Number)) { console.log(`\nstick changes at ${at * 100}%. s to 1.5 | 3.5 m/s after he is let out | planted toe moves in 0.25 s, cm | of that before it lifts | hardest push m/s2 | shares he left at`);
  for (const to of ['back', 'turn', 'other', 'half', 'halfo', 'ahead']) for (const w of 'ABC') { const g = [[], [], [], [], [], []]; let no = 0; for (const t0 of PH) { const r = play(w, t0, at, to, 2); if (r.set === null) { no++; continue; } if (r.out === null) continue; const s = slide(r); [when(r, r.out, 1.5), when(r, r.out, 3.5), s[0], s[1], push(r, r.out)].forEach((v, i) => g[i].push(v)); } console.log(to.padEnd(6), w, g.slice(0, 2).map(a => span(a)).join(' | '), '|', span(g[2], 0), '|', span(g[3], 0), '|', span(g[4], 0), no ? `| no set move ${no}` : ''); } }
if (part === 'early') for (const at of [.03, .08, .12]) { console.log(`\nstick changes at ${at * 100}%: s from the STICK to 1.5 | 3.5 | push`); for (const to of ['turn', 'other', 'ahead']) for (const w of 'ABC') { const g = [[], [], []]; let held = 0; for (const t0 of PH) { const r = play(w, t0, at, to, 2); if (r.set === null || r.out === null) continue; if (r.out - r.fired > .2) held++; [when(r, r.fired, 1.5), when(r, r.fired, 3.5), push(r, r.fired, .8)].forEach((v, i) => g[i].push(v)); } console.log(to.padEnd(6), w, span(g[0]), '|', span(g[1]), '|', span(g[2], 0), '| of', g[0].length, 'kept in the lock:', held); } }
