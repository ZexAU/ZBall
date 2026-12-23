// inject.js: Trial A's man (work/11-researcher/man.js), word for word, with one thing added: Man.ahead(m, t), what the piece he plays now holds t seconds on. How he moves is not touched (same.js checks it).
'use strict';
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '../11-researcher');
const ADD = `
  /* AHEAD: his shoulders, palms, knees, ankles and toes t seconds on, if the piece he plays now plays on. Local: left, up, ahead of the hips' floor point */
  const AK = ['shL', 'shR', 'palmL', 'palmR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'tiptoeL', 'tiptoeR', 'hipL', 'hipR'], NA = AK.length * 3, AH = new Float32Array(N * NA);
  for (let f = 0; f < N; f++) { const q = f * NV, d = (n, k = 1) => { const a = at[n], l = LEN[(a - 1) / 3] / (Math.hypot(V[q + a], V[q + a + 1], V[q + a + 2]) || 1) * k; return [V[q + a] * l, V[q + a + 1] * l, V[q + a + 2] * l]; }, sum = (...a) => a.reduce((u, v) => [u[0] + v[0], u[1] + v[1], u[2] + v[2]]), neg = v => v.map(x => -x), o = f * NA, put = (i, v) => { AH[o + i * 3] = v[0]; AH[o + i * 3 + 1] = v[1]; AH[o + i * 3 + 2] = v[2]; };
    const pel = [0, V[q], 0], hw = d('hipW', 0.5), chest = sum(pel, d('spine'), d('mid'), d('chest')), sw = d('shW', 0.5);
    ['L', 'R'].forEach((s, j) => { const sh = sum(chest, j ? neg(sw) : sw), toe = [TOE[f * 6 + j * 3], TOE[f * 6 + j * 3 + 1], TOE[f * 6 + j * 3 + 2]], hip = sum(pel, j ? neg(hw) : hw); put(j, sh); put(2 + j, sum(sh, d('elbow' + s), d('wrist' + s), d('tip' + s, 0.5))); put(4 + j, sum(hip, d('knee' + s))); put(6 + j, sum(toe, d('ankle' + s))); put(8 + j, sum(toe, d('tiptoe' + s))); put(10 + j, hip); }); }
  const r0 = [0, 0, 0], r1 = [0, 0, 0];
  function ahead(m, t) {
    const c = m.c; rootAt(c, m.i, r0); rootAt(c, m.i + t * FPS, r1); const r = m.yaw - r0[2], cs = Math.cos(r), sn = Math.sin(r), dx = r1[0] - r0[0], dz = r1[1] - r0[1], k = S.halfBody / 0.693 * (1 - Math.pow(0.5, t / S.halfBody)), yaw = r1[2] + r, x = m.x + dx * cs + dz * sn + m.bx * k, z = m.z + dz * cs - dx * sn + m.bz * k, a = Math.cos(yaw), b = Math.sin(yaw), f = c.f0 + Math.min(c.n - 1, Math.round(m.i + t * FPS));
    return { x, z, yaw, down: DOWN[f], past: m.i + t * FPS > c.n - 1, p(n) { const o = f * NA + AK.indexOf(n) * 3, s = AH[o], w = AH[o + 2]; return { x: x + s * a + w * b, y: AH[o + 1], z: z - s * b + w * a }; } };
  }
`;
const source = () => { const s = fs.readFileSync(DIR + '/man.js', 'utf8'), k = '  return { make, step, pure, S,'; if (s.split(k).length !== 2) throw Error('man.js has changed'); return s.replace(k, () => ADD + '  return { ahead, LEN: Object.fromEntries(DIR.map(([a, b], i) => [b, LEN[i]])), make, step, pure, S,'); };
module.exports = { source, DIR };
if (typeof require !== 'undefined' && require.main !== module) { const M = new module.constructor(DIR + '/man18.js'); M.filename = DIR + '/man18.js'; M.paths = module.paths; M._compile(source(), M.filename); module.exports.Man = M.exports; }
