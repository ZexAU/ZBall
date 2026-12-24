// pool19.js: topic 19's pool (players' recordings on our skeleton, with when the ball leaves and meets which hand), read as pictures at 60 a second.
//   clips[i] = { id, from, n, ev: [[leaves s, hand 0 left 1 right, floor s, met s, hand that meets]], J(f, name) -> [x, y, z] m }
const D = require('../19-researcher/pool.js'), b = Buffer.from(D.d, 'base64'), A = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), K = D.keys, ix = Object.fromEntries(K.map((k, i) => [k, i * 3])), W = K.length * 3;
let o = 0; const clips = D.clips.map(c => { const o0 = o; o += c.n * W; return Object.assign({ J: (f, k) => { const q = o0 + f * W + ix[k]; return [A[q] / 1e3, A[q + 1] / 1e3, A[q + 2] / 1e3]; }, raw: A.subarray(o0, o0 + c.n * W) }, c); });
module.exports = { clips, keys: K, ix, W };
