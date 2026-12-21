// lane-race.js (I2): CJ's case, staged. A chest pass of length D past a defender standing `off` metres to the side of its line,
// at the middle of it. Who is first to the point where the ball passes him: the ball, or his hand?
// Two answers side by side:
//   GAME  the game's own read of a defender (src/intercept.js icArrive, the values in src/tuning.js and src/five.js fivePassRead:
//         0.1 s lag, P.defAccel, top speed P.defSpeed, grab P.defSecureReach), and the game's ball (P.passSpeed, 1.04 for drag),
//         with the P.defPassGrace rule (no defender may take a pass in its first 0.25 s).
//   BODY  a body as the sources in I2-passing.md have it: he starts at reaction time `rt` after the passer begins (0.2 s plain;
//         earlier when he reads the passer), speeds up as v = vmax (1 - e^(-t/tau)) with vmax/tau = 8 m/s^2 (A0, the game's own
//         docs/research/movement-realism.md), and his hand reaches `arm` m beyond his body side, taking `armT` s (a guess, marked).
//   ZBALL=/path node lane-race.js
'use strict';
const path = require('path'), ROOT = process.env.ZBALL, { createContext } = require(path.join(ROOT, 'sim/context'));
(async () => {
  const g = await createContext({ seed: 1, logMax: 100, settings: {} });
  const P = JSON.parse(g.run('JSON.stringify({passSpeed:P.passSpeed,passWindup:P.passWindup,defAccel:P.defAccel,defSpeed:P.defSpeed,sprintSpeed:P.sprintSpeed,grab:P.defSecureReach,grace:P.defPassGrace})'));
  const icArrive = (lag, top, accel, grab, d) => JSON.parse(g.run(`icArrive(icActor(0,0,0,0,${top},${accel},9,${grab},${lag}),${d},0)`));
  console.log('game values:', JSON.stringify(P));
  // ball: time from the passer's start to the point D/2 along (horizontal speed ~ passSpeed/1.04 as the game reckons it)
  const ballAt = (D, s) => P.passWindup + (D / 2) / (s / 1.04);
  // body: time to cover x m from a standing start, v = vmax(1-exp(-t/tau))
  const bodyRun = (x, vmax = 7, A0 = 8) => { const tau = vmax / A0; let t = 0, d = 0; const dt = 0.001; while (d < x) { t += dt; d += vmax * (1 - Math.exp(-t / tau)) * dt; if (t > 9) break; } return t; };
  const rows = [];
  const fmt = x => (x >= 0 ? '+' : '') + x.toFixed(2);
  console.log('\nMargin in s: positive = the BALL is past first (pass gets by); negative = the hand is there first (pass can be taken).');
  console.log('Defender at the middle of the pass, `off` m to the side of its line. GAME read uses grab ' + P.grab + ' m; BODY: arm 0.95 m, arm time 0.12 s.');
  console.log('\n pass m | off m | ball at s | GAME def s | GAME margin | BODY rt0.20 | BODY rt0.10 (reads eyes) | BODY rt0.0 (guessed early) | BODY ball 10 m/s rt0.20 | BODY ball 16 m/s rt0.20');
  for (const D of [3, 5, 7, 10, 14]) for (const off of [1, 1.5, 2, 3]) {
    const tb = ballAt(D, P.passSpeed);
    const tg = P.passWindup + icArrive(0.1, P.defSpeed, P.defAccel, P.grab, off);   // the game counts his lag from the release in fivePassRead (0.1 - wu); here from the start, generous to him by the wind-up
    const gGame = Math.max(tg, P.passWindup + P.grace);
    const body = (rt, tball) => { const run = Math.max(0, off - 0.95); const tr = run > 0 ? bodyRun(run) : 0; return (rt + Math.max(tr, 0) + 0.12) - tball; };
    const r = { D, off, ball: +tb.toFixed(2), game: +gGame.toFixed(2), gameM: gGame - tb, b20: body(0.2, tb), b10: body(0.1, tb), b0: body(0.0, tb), b20slow: body(0.2, ballAt(D, 10)), b20fast: body(0.2, ballAt(D, 16)) };
    rows.push(r);
    console.log(`${String(D).padStart(7)} | ${String(off).padStart(5)} | ${tb.toFixed(2).padStart(9)} | ${gGame.toFixed(2).padStart(10)} | ${fmt(r.gameM).padStart(11)} | ${fmt(r.b20).padStart(11)} | ${fmt(r.b10).padStart(24)} | ${fmt(r.b0).padStart(26)} | ${fmt(r.b20slow).padStart(23)} | ${fmt(r.b20fast).padStart(23)}`);
  }
  // how far a hand can be from the line and still get there, by pass length (BODY, rt 0.2) and the GAME
  console.log('\nFurthest a defender can stand from the line (m) and still get a hand there first, defender at the middle:');
  console.log(' pass m | GAME | BODY rt0.20 | BODY rt0.10 | BODY ball 10 m/s');
  const far = (D, f) => { let lo = 0, hi = 8; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(D, m) <= 0) lo = m; else hi = m; } return lo; };
  const gameM = (D, off) => -ballAt(D, P.passSpeed) + Math.max(P.passWindup + icArrive(0.1, P.defSpeed, P.defAccel, P.grab, off), P.passWindup + P.grace);
  const bodyM = (rt, s) => (D, off) => { const run = Math.max(0, off - 0.95); return (rt + (run > 0 ? bodyRun(run) : 0) + 0.12) - ballAt(D, s); };
  for (const D of [3, 5, 7, 10, 14, 20]) console.log(`${String(D).padStart(7)} | ${far(D, gameM).toFixed(2).padStart(4)} | ${far(D, bodyM(0.2, P.passSpeed)).toFixed(2).padStart(11)} | ${far(D, bodyM(0.1, P.passSpeed)).toFixed(2).padStart(11)} | ${far(D, bodyM(0.2, 10)).toFixed(2).padStart(16)}`);
  require('fs').writeFileSync(path.join(__dirname, 'lane-race.json'), JSON.stringify(rows, null, 1));
})();
