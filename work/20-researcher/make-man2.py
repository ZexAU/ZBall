#!/usr/bin/env python3
"""make-man2.py: work/11-researcher/man.js -> man2.js. The man of Trial A, with only these changes: it is a function of the pool (so that several pools run side by side), a few lists of names can be handed in,
and each change of piece writes down how well it fits without any of the search's own likes and dislikes (fit), and how far off the body's speed is (dv). With the old pool and no options he is Trial A to the last digit (same.js)."""
import re
s=open('../11-researcher/man.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
r("const Man = (() => {\n  const node = typeof module !== 'undefined', P = node ? require('./pool.js') : POOL_DATA, FPS","const ManOf = (P, O = {}) => {\n  const node = typeof module !== 'undefined', T0 = Date.now(), FPS")
r("  const wrap = a =>","  Object.assign(S, O.S || {});\n  const OWN = O.own || /^102_/, isOwn = c => typeof OWN === 'function' ? OWN(c) : OWN.test(c.id);\n  const wrap = a =>")
r("p102: c.id.startsWith('102')","p102: isOwn(c)")
r("const RUNS = /","const RUNS = O.runs || /")
r("LIKED = clips.map(c => /^102_(13|14|16|17|18|19|30|32|03|04|33|28)/.test(c.id) ? 1 : 0)","LIKES = O.liked || /^102_(13|14|16|17|18|19|30|32|03|04|33|28)/, LIKED = clips.map(c => LIKES.test(c.id) ? 1 : 0)")
r("m.info.lookCost = best - bp; change(m, bf); return true;","m.info.lookCost = best - bp; m.info.fit = fitOf(bf, d0); change(m, bf); return true;")
r("  function change(m, g) {","""  // for the numbers only: feet, hips, trunk, hands and their speeds, the search's own weights, none of its likes and dislikes
  const fitOf = (g, d0) => { const e = g * NF; let c = 0; const w = k => k < 6 ? (d0 >> (k > 2 ? 1 : 0) & 1 ? 1.6 : 0.8) * S.wFoot : k < 12 ? S.wFootV * 0.25 : k < 14 ? S.wBody : k === 14 ? S.wHip : k === 15 ? 0.2 : k < 18 ? S.wLean : S.wHand; for (let k = 0; k < NP; k++) { const d = F[e + k] - Q[k]; c += w(k) * d * d; } const dd = DOWN[g] ^ d0; return c + S.wDown * ((dd & 1) + (dd >> 1)); };
  function change(m, g) {""")
r("pose: m.info.poseCost, look: m.info.lookCost });","pose: m.info.poseCost, look: m.info.lookCost, fit: m.info.fit });")
r("m.bz = m.vz - (-x * sn + z * cs);","m.bz = m.vz - (-x * sn + z * cs); m.log[m.log.length - 1].dv = Math.hypot(m.bx, m.bz);")
r("seconds: N1 / FPS };\n})();\nif (typeof module !== 'undefined') module.exports = Man;","seconds: N1 / FPS, loadMs: Date.now() - T0, V, ROOT, F, NF, NV, DOWN, CLIP };\n};\nif (typeof module !== 'undefined') module.exports = ManOf;")
open('man2.js','w').write(s)
# question 3: one person's pieces cheaper while he is that person (wSame), and everybody's way of holding trunk and arms brought to one man's (O.post: {to: regex of clips to copy, or mid: true for the middle of all, k: 0..1})
s=open('man2.js').read()
r("    every: 0.12,","    wSame: 0, every: 0.12,")
r("  /* WHAT IS COMPARED.","""  const WHO = clips.map(c => c.id.split('_')[0]);
  if (O.post) { const UP = []; for (let d = 0; d < ND; d++) if ((d < 8 && d !== 5) || (d >= 8 && (d - 8) % 7 < 3)) UP.push(d); const sum = {}, tag = c => !O.post.mid && O.post.to.test(c.id) ? '*' : c.id.split('_')[0];
    // his mean carriage while he moves at 2.5 to 5.5 m/s, both sides alike (the mirrored pieces are in the count)
    for (const c of clips) for (let i = 4; i < c.n - 4; i++) { const f = c.f0 + i, v = Math.hypot(ROOT[(f + 4) * 3] - ROOT[(f - 4) * 3], ROOT[(f + 4) * 3 + 1] - ROOT[(f - 4) * 3 + 1]) / 8 * FPS; if (v < 2.5 || v > 5.5) continue; const p = sum[tag(c)] = sum[tag(c)] || { n: 0, v: new Float64Array(NV) }; p.n++; for (const d of UP) for (let k = 0; k < 3; k++) p.v[1 + d * 3 + k] += V[f * NV + 1 + d * 3 + k]; }
    const MID = { n: 1, v: new Float64Array(NV) }, ps = Object.values(sum); for (const p of ps) for (let k = 0; k < NV; k++) MID.v[k] += p.v[k] / p.n / ps.length;
    for (const c of clips) { const p = sum[tag(c)], z = O.post.mid ? MID : sum['*']; if (!p || p === z) continue; for (let i = 0; i < c.n; i++) for (const d of UP) { const q = (c.f0 + i) * NV + 1 + d * 3; let l0 = 0, l1 = 0; for (let k = 0; k < 3; k++) { l0 += V[q + k] ** 2; V[q + k] += O.post.k * (z.v[1 + d * 3 + k] / z.n - p.v[1 + d * 3 + k] / p.n); l1 += V[q + k] ** 2; } const g = Math.sqrt(l0 / l1); for (let k = 0; k < 3; k++) V[q + k] *= g; } } }
  /* WHAT IS COMPARED.""")
r("if (WALK[CLIP[g]] && mag > 0.7) c += own * 2 + 0.3;","if (WALK[CLIP[g]] && mag > 0.7) c += own * 2 + 0.3; if (S.wSame && WHO[CLIP[g]] !== WHO[CLIP[f]]) c += S.wSame;")
open('man2.js','w').write(s)

# who counts as his own while the stick is thrown about (O.busy; if not given, the same as O.own)
s=open('man2.js').read()
r("busy * ((clips[CLIP[g]].p102 ? 0 : S.wBusy)","busy * ((BUSY[CLIP[g]] ? 0 : S.wBusy)",2)
r("  const Q = new Float32Array(NF);","  const Q = new Float32Array(NF), BUSY = clips.map(c => O.busy ? O.busy.test(c.id) : c.p102);")
open('man2.js','w').write(s)
