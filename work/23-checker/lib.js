// lib.js: the checker's own way to play the pages' own scripts (Ball trial C; E and F) and to watch only what can be seen: ball and joints, 120 a second.
// The one thing taken from inside is whether the ball is in a hand (state) and which hand. Everything else is worked out from places.
'use strict';
const fs = require('fs'), vm = require('vm'), W = __dirname + '/../', DT = 1 / 120, G = 9.81, R = 0.12;
function load(file) { const src = [...fs.readFileSync(file, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;') + '\n;[Man,Ball]'; return vm.runInNewContext(src, { console, atob, Buffer, performance }); }
const cache = {}, get = k => cache[k] = cache[k] || load(W + (k === 'C' ? '18-researcher/ball-trial-c.html' : k === 'D' ? '19-researcher/ball-trial-d.html' : '23-researcher/ball-trial-ef.html'));
const rng = s => () => (s = (s * 48271) % 2147483647) / 2147483647;
const WAY = { W: [0, 1], S: [0, -1], A: [1, 0], D: [-1, 0], 0: [0, 0], w: [0, .5], d: [-.5, 0], WA: [.7071, .7071], WD: [-.7071, .7071], SA: [.7071, -.7071], SD: [-.7071, -.7071] };
// keys: [[second, way]], swaps: [second]; the stick jumps at once, as keys do. who: C, E, F or N (new hand, no say)
function play(who, keys, swaps, secs, o = {}) {
  const [Man, Ball] = get(who === 'C' ? 'C' : 'EF'), m = Man.make({}), keep = {}; if (o.S) for (const k in o.S) { keep[k] = Ball.S[k]; Ball.S[k] = o.S[k]; }
  let J = Man.step(m, { x: 0, z: 0 }, DT); const b = Ball.make(m, J, o.hand || -1); if (who !== 'C') b.o = { lean: who === 'E' ? Ball.S.wNear : 0, wait: who === 'F' ? 1 : 0 };
  const F = []; let k = 0, w = 0, s = { x: 0, z: 0 };
  for (let i = 0; i < secs * 120; i++) { const t = i * DT; while (k < keys.length && keys[k][0] <= t + 1e-9) { const q = typeof keys[k][1] === 'string' ? WAY[keys[k][1]] : keys[k][1]; s = { x: q[0], z: q[1] }; k++; } while (w < swaps.length && swaps[w] <= t + 1e-9) { Ball.swap(b); w++; }
    const K = who === 'C' ? Ball.step(b, m, Man.step(m, s, DT), DT) : Ball.go(b, m, s, DT);
    F.push({ t, x: b.x, y: b.y, z: b.z, hand: b.state === 'hand' ? b.hand : 0, mx: m.x, mz: m.z, mvx: m.vx, mvz: m.vz, J: K }); }
  for (const k in keep) Ball.S[k] = keep[k]; return F;
}
const palm = (J, h) => { const n = h > 0 ? 'L' : 'R', a = J['wrist' + n], c = J['tip' + n]; return { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, z: (a.z + c.z) / 2 }; };
const LEN = () => get('EF')[0].LEN;
// stretches of the ball in one hand; whole = began and ended inside the film
function touches(F) { const T = []; let a = -1; for (let i = 1; i <= F.length; i++) { const h = i < F.length ? F[i].hand : 0; if (a >= 0 && h !== F[a].hand) { T.push([a, i]); a = -1; } if (a < 0 && h && i < F.length && F[i - 1].hand !== h) a = i; } return T; }
module.exports = { play, palm, touches, rng, get, LEN, DT, G, R, WAY };
