// The same 180 at speed, but he stands for a different time before he goes (so another run-up of the dribble). By the ball's own note.
// node runups.js page|his LETTER STANDS(s, comma)
const [, , src, l, list] = process.argv, F = 120, NAME = { H: 'N2', P: 'N', T: 'L' };
let mk; if (src === 'page') { const { by } = require('./men.js'), M = by(l); mk = hand => { const m = M.make({ x: 0, z: 0, yaw: 0, ball: true, hand }); return s => { M.step(m, s, 1 / F); return m.ballOf; }; }; }
else { const { man } = require('../29-researcher/men29.js'), balls = require('../29-researcher/balls29.js'); mk = hand => { const M = man(NAME[l]), B = balls(NAME[l], M), m = M.make(); M.SP.top = 6.65; const b = B.make(m, M.step(m, { x: 0, z: 0 }, 1 / F), hand, {}); return s => { B.go(b, m, s, 1 / F); return b; }; }; }
let all = 0, hb = 0; const out = [];
for (const st of list.split(',').map(Number)) { let bad = 0, n = 0; for (const hand of [1, -1]) for (let k = 0; k < 8; k++) { const go = mk(hand), a = Math.round(st * F), T = a + 360 + k * 12; let any = false; for (let i = 0; i < T + 150; i++) { const b = go(i < a ? { x: 0, z: 0, fast: false } : { x: 0, z: i < T ? 1 : -1, fast: true }); if (i > T && b.state === 'air' && (b.info.steer || b.info.kick)) any = true; } n++; if (any) bad++; } all += n; hb += bad; out.push(st + ': ' + bad); }
console.log(src, l, 'stand s: tries of 16 with a helped ball |', out.join(', '), '| in all', hb, 'of', all);
