// Why do the turns at speed differ from the researcher's? His run() (ball-run29.js), 180 turn, N: his ten moments; then the same but the run-up longer by 0 to 0.8 s in finer steps; then the start of the page (ball in the hand, "here")
// node why.js MAN A|B|C
const { run, flights } = require('../29-researcher/ball-run29.js'), { d, O } = require('../29-researcher/sticks29.js'), { man } = require('../29-researcher/men29.js'), balls = require('../29-researcher/balls29.js'), [, , n, w] = process.argv;
const ms = w === 'A' ? [...Array(10)].map((_, k) => 3.6 + k * 0.083) : [...Array(20)].map((_, k) => 3.6 + k * 0.05);
let bad = 0, fl = 0, he = 0, tries = 0, at = [];
for (const h of [-1, 1]) for (const t1 of ms) { const st = t => t < 0.6 ? O : t < t1 ? d(0) : d(180); let R;
  if (w === 'C') { const M = man(n), B = balls(n, M), m = M.make({ x: 0, z: 0, yaw: 0 }); M.SP.top = 6.65; let J = M.step(m, { x: 0, z: 0 }, 1 / 120); const b = B.make(m, J, h, { here: true }); R = []; for (let i = 0; i < (t1 + 2.4) * 120; i++) { J = B.go(b, m, st(i / 120), 1 / 120); R.push({ t: i / 120, x: b.x, y: b.y, z: b.z, bvx: b.vx, bvz: b.vz, st: b.state, v: 0, mx: m.x, mz: m.z, yaw: m.yaw, I: b.info, hand: b.hand }); } }
  else R = run(n, 6.65, st, h, t1 + 2.4).R;
  const A = flights(R, h).filter(c => c.t1 > t1), H = A.filter(c => c.help || c.kick); tries++; fl += A.length; he += H.length; if (H.length) { bad++; at.push(h + ':' + (t1 - 3.6).toFixed(2)); } }
console.log(n, w, `${tries} tries, ${bad} with a helped ball, ${he} of ${fl} flights`, at.join(' '));
