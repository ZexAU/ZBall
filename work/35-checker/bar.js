// bar.js: line 1 on N shots a case. node bar.js build|before [N] [hold from the bar's start, s] [case]
'use strict';
const { game, rng, q, row, dist, count } = require('./common');
(async () => {
  const [which, N = 200, HOLD = 0.48] = [process.argv[2], +(process.argv[3] || 200), +(process.argv[4] || 0.48)], G = await game(which);
  console.log('version', which, 'let go', HOLD, 's after the bar appears');
  for (const kase of ['standing', 'jogging', 'out of the 180', 'out of L2'].filter(k => !process.argv[5] || k === process.argv[5])) {
    const r = rng(kase.length * 1000 + 17), A = []; let fin = 0;
    for (let i = 0; i < N; i++) {
      const a = r() * 6.2832, T = 1.3 + r() * 1.0, off = r() * 0.6, x0 = 3 + 3 * r(), z0 = -3 + 6 * r(), yaw = r() * 6.2832, turn = T - off, still = r() < 0.3;
      const pad = t => {
        if (kase === 'standing') return t < 0.3 ? { x: Math.sin(a), y: Math.cos(a) } : {};
        if (kase === 'jogging') return t < T + 0.1 ? { x: Math.sin(a), y: Math.cos(a) } : {};
        if (kase === 'out of the 180') { const s = t < turn ? 1 : -1; return t < T + 0.1 ? { x: s * Math.sin(a), y: s * Math.cos(a) } : {}; }
        const l2 = t > T - 0.9 && t < T + 0.03; return t < T + 0.1 ? { x: still ? 0 : Math.sin(a), y: still ? 0 : Math.cos(a), protect: l2 } : {};
      };
      const go = ask => { G.run(`Math.random = __rng; __rng.reseed(${100 + i})`); G.place(x0, z0, yaw); const o = { J: [], S: [] }; let bar = null;
        for (let s = 0; s < 480; s++) { const t = s / 120, on = ask && t >= T, held = on && (bar === null || t < bar + HOLD - 1e-9); G.step({ ...pad(t), ...(held ? { rs: G.UP } : {}) }); if (t < T) { o.pre = G.see(); continue; } const e = G.see(); e.k = t - T; o.S.push(e); if (!ask) { if (t > T + 0.7) break; continue; }
          if (e.pend && e.pend !== 'shot') { o.fin = true; break; } if (bar === null && e.bar !== null) { bar = t; o.bar = t - T; } if (o.hop === undefined && !e.g) { o.hop = t - T; } if (e.st === 'free') { o.out = t - T; break; } }
        o.L = G.log(); return o; };
      const B = go(true); if (B.fin) { fin++; continue; } const W = go(false); const lift = B.S.findIndex(e => e.pend === 'shot');
      const firstOf = (cm, f) => { for (let k = 0; k < Math.min(B.S.length, W.S.length); k++) if (f(B.S[k], W.S[k]) > cm) return (k + 1) / 120; return NaN; };
      const keys = Object.keys(W.S[0].J), any = firstOf(0.02, (p, w) => Math.max(...keys.map(k => dist(p.J[k], w.J[k])))), see5 = firstOf(0.05, (p, w) => Math.max(...keys.map(k => dist(p.J[k], w.J[k]))));
      // does he stand and wait: the longest time in the beat (tilt to bar) in which neither the ball nor any joint goes faster than 0.3 m/s
      let run = 0, wait = 0; for (let k = 1; k < B.S.length && B.S[k].k <= (B.bar || 9); k++) { const m = Math.max(dist(B.S[k].b, B.S[k - 1].b), ...keys.map(n => dist(B.S[k].J[n], B.S[k - 1].J[n]))) * 120; run = m < 0.3 ? run + 1 / 120 : 0; wait = Math.max(wait, run); }
      let jump = 0, jn = ''; for (let k = 1; k < B.S.length; k++) for (const n of keys) { const v = dist(B.S[k].J[n], B.S[k - 1].J[n]) * 120; if (v > jump) { jump = v; jn = n + '@' + B.S[k].k.toFixed(2); } }
      const L = B.L.filter(l => /Meter (released|held)/.test(l)), m = L[0] && L[0].match(/at (\d+)%.*?: (GREEN|EARLY|LATE)/), last = B.S[B.S.length - 1];
      A.push({ i, bar: B.bar, hop: B.hop, out: B.out === undefined ? NaN : B.out, any, see5, wait, jump, jn, lift: lift < 0 ? NaN : (lift + 1) / 120, grade: L.length === 1 && m ? m[2] : L.length + ' grades', pct: m ? +m[1] : NaN, inHand: B.S[0].pend === 'shot', vy: last.vy, had: B.pre.has });
    }
    const late = A.filter(o => o.bar > 0.2 + 0.0125), f = k => A.map(o => o[k]);
    console.log(`\n== ${kase}: ${A.length} jump shots (${fin} became finishes, left out)`);
    for (const [k, n] of [['any', 'first movement (2 cm)'], ['see5', 'plain movement (5 cm)'], ['lift', 'he has the ball, takes it up'], ['bar', 'the bar'], ['hop', 'feet leave the floor'], ['out', 'the ball leaves']]) console.log(n.padEnd(30), row(f(k)), f(k).some(v => !Number.isFinite(v)) ? 'never: ' + f(k).filter(v => !Number.isFinite(v)).length : '');
    console.log('bar at 0.20 s (within a hundredth):', A.filter(o => Math.abs(o.bar - 0.2) <= 0.0125).length, '| later:', late.length, 'by', row(late.map(o => o.bar - 0.2)), '| over 0.1 s late', late.filter(o => o.bar > 0.3).length, '| earlier:', A.filter(o => o.bar < 0.1875).length);
    console.log('ball in his hand at the tilt:', A.filter(o => o.inHand).length, '| grades', count(f('grade')), '| meter %', row(f('pct'), 0), '| rise speed as it leaves, m/s', row(f('vy'), 2));
    console.log('longest stand still in the beat, s', row(f('wait')), '| over 0.05 s:', A.filter(o => o.wait > 0.05).length, '| fastest joint m/s', row(f('jump'), 1));
    const w = A.slice().sort((a, b) => b.jump - a.jump)[0], b = A.slice().sort((a, b) => b.bar - a.bar)[0]; console.log('worst joint: shot', w.i, w.jn, '| latest bar: shot', b.i, b.bar);
  }
})();
