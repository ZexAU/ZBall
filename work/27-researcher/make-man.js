// make-man.js GAME : man-sprint.js = A5's man (tools/motion-oneshot/man-a/man.js) with a sprint put in, every change listed here. ManOf(way): 'a', 'b', or '' (A5 as he is: nothing asked of the sprint)
//   HOW: a sprint is one more piece in his pool, but one that is written while he runs: 2 s of strides out of stride.js, for the speed he has and the one he is to have. Everything else of A5 stays: how he changes into a piece and out of it, how a foot is held to the floor, the ball
'use strict';
const fs = require('fs'), path = require('path'), G = path.resolve(process.argv[2]) + '/tools/motion-oneshot/man-a/'; let s = fs.readFileSync(G + 'man.js', 'utf8');
const put = (a, b) => { if (s.split(a).length !== 2) throw Error(s.split(a).length - 1 + ' times: ' + a.slice(0, 70)); s = s.replace(a, () => b); };
put('const Man = (() => {', 'const ManOf = WAY => {'); put("})();\nif (typeof module !== 'undefined') module.exports = Man;", "};\nif (typeof module !== 'undefined') module.exports = ManOf;");
for (const f of ['pool.js', 'pool-ball.js', 'arms.js']) s = s.replace(`require('./${f}')`, `require(process.env.GAME + '/tools/motion-oneshot/man-a/${f}')`);
// room for the written piece, one for each man module (one man each)
put('N = 2 * N1, clips = [];', 'NG = 132, N = 2 * N1 + NG, clips = [];');
put('for (const c of clips) for (let i = 0; i < c.n; i++) {\n    const f = c.f0 + i, q = f * NF,', 'const featAt = (c, i) => {\n    const f = c.f0 + i, q = f * NF,');
put("LEFT[f] = (c.n - 1 - i) / FPS; OK[f] = LEFT[f] > 0.2 && i > 0 ? 1 : 0;\n  }", "LEFT[f] = (c.n - 1 - i) / FPS; OK[f] = LEFT[f] > 0.2 && i > 0 ? 1 : 0;\n  };\n  for (const c of clips) for (let i = 0; i < c.n; i++) featAt(c, i);");
put('for (let f = 0; f < N; f++) { const q = f * NV, d = (n, k = 1)', 'const jointsAt = f => { const q = f * NV, d = (n, k = 1)'); put("put(8 + j, hip); }); }", "put(8 + j, hip); }); };\n  for (let f = 0; f < 2 * N1; f++) jointsAt(f);");
put('new Float64Array(clips.length / 2)', 'new Float64Array(clips.length)');
put('const jog = m.low ? S.jogLow : S.jog,', 'const jog = m.low ? S.jogLow : m.fast ? SP.ask : S.jog,');
put('turned = clamp(er / 0.25, -S.turn, S.turn) * dt;', 'const tm = m.gen ? (m.foot[0].down || m.foot[1].down ? SP.grip / Math.max(3, Math.hypot(m.vx, m.vz)) : 0) : S.turn; turned = clamp(er / (m.gen ? 0.1 : 0.25), -tm, tm) * dt;');
put('  function step(m, stick, dt) {', fs.readFileSync(__dirname + '/sprint.js', 'utf8').replace('/*STRIDE*/', () => fs.readFileSync(__dirname + '/stride.js', 'utf8').replace(/if \(typeof module[^\n]*\n/, '')) + '\n  function step(m, stick, dt) { if (!WAY) return step0(m, stick, dt); const J = sprint(m, stick, dt); return bank(m, J, dt); }\n  function step0(m, stick, dt) {');
// in a sprint's bend the ball is told where the bend takes him, and that he leans
put('const x = P0.x, z = P0.z, yaw = P0.yaw,', 'if (m.gen && m.tr) { const w = m.tr * u, c = Math.cos(w / 2), s = Math.sin(w / 2), dx = P0.x - m.x, dz = P0.z - m.z; P0 = { x: m.x + dx * c + dz * s, z: m.z + dz * c - dx * s, yaw: P0.yaw + w }; } const cb = m.gen ? Math.cos(m.bk || 0) : 1, sb = m.gen ? Math.sin(m.bk || 0) : 0, x = P0.x, z = P0.z, yaw = P0.yaw,');
put('s = AH[o], w = AH[o + 2]; return { x: x + s * a + w * b, y: AH[o + 1],', 's = AH[o] * cb + AH[o + 1] * sb, w = AH[o + 2]; return { x: x + s * a + w * b, y: AH[o + 1] * cb - AH[o] * sb,');
put('return { make, step, pure, ahead,', 'return { SP, Str: () => STR, make, step, pure, ahead,');
fs.writeFileSync(__dirname + '/man-sprint.js', '// made by make-man.js from tools/motion-oneshot/man-a/man.js, stride.js and sprint.js: change it there\n' + s); console.log('man-sprint.js', (s.length / 1e3).toFixed(0) + ' kB');
