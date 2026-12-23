// slip.js : how far a foot slides, measured at the stillest spot of the whole sole. For every 1/60 s the sole (heel to ball to tip, 11 spots) is looked at and the spot that moved least counts; those are added up.
// So a foot that rolls from heel to toe, or turns on its ball, slides 0. "ball": what the ball of the foot alone would say (its furthest from where it was). A foot counts as on the floor while its lowest spot is under LOW.
'use strict';
const LOW = 0.035, L3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], P = p => Array.isArray(p) ? p : [p.x, p.y, p.z];
const sole = (J, s) => { const h = P(J['heel' + s]), t = P(J['toe' + s]), e = P(J['tiptoe' + s]), o = []; for (let i = 0; i < 8; i++) o.push(L3(h, t, i / 8)); for (let i = 0; i < 3; i++) o.push(L3(t, e, i / 2)); return o; };
// T: joints at `fps`; from picture a while the foot stays on the floor, at most n pictures
function slip(T, s, a, n, fps) { const st = fps / 60; let sum = 0, ball = 0, i = a, A = sole(T[a], s); const b0 = P(T[a]['toe' + s]); for (; i + st < T.length && i < a + n; i += st) { const B = sole(T[i + st], s), low = Math.min(...B.map(p => p[1])); if (low > LOW) break; let m = 9; for (let k = 0; k < B.length; k++) if (B[k][1] < low + 0.025) m = Math.min(m, Math.hypot(B[k][0] - A[k][0], B[k][2] - A[k][2])); sum += m; const b = P(T[i + st]['toe' + s]); ball = Math.max(ball, Math.hypot(b[0] - b0[0], b[2] - b0[2])); A = B; } return { cm: sum * 100, ball: ball * 100, s: (i - a) / fps }; }
module.exports = { slip, sole, LOW };
