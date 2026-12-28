// arms.js: reads the recordings of the version before and the build, side by side (record.js), and counts what the arms do. node arms.js RECDIR SIZE-SEED [--list]
const fs = require('fs'), [dir, id] = process.argv.slice(2), LIST = process.argv.includes('--list');
const rd = v => fs.readFileSync(`${dir}/${v}-${id}.json`, 'utf8').split('\n').map(l => JSON.parse(l)), A = { before: rd('before'), build: rd('build') };
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), man = (g, i) => g.m.find(m => m.i === i), R = { id };
// the play: ball, score state and every body's place
let diff = 0; A.before.forEach((g, n) => { const h = A.build[n]; if (g.b.join() !== h.b.join() || g.s !== h.s || g.p !== h.p || g.m.some((m, k) => { const q = h.m[k]; return !q || m.x !== q.x || m.z !== q.z || m.y !== q.y || m.w !== q.w; })) diff++; }); R.pics = A.build.length; R.playDiffers = diff;
const ctxOf = (g, m) => `${g.s}/${g.p || '-'}/${g.lr || '-'} ${m.r}${m.y > 0.02 ? ' air' : ''}`;
for (const v of ['before', 'build']) {
  const G = A[v], o = R[v] = { layups: 0, layOver: 0, layPics: 0, layWorst: -99, dunks: 0, dunkOver: 0, over: {}, letgo: 0, rise: 0, above: 0, leaps: {}, leapMax: 0, drops: 0 }, L = [];
  for (let n = 1; n < G.length; n++) { const g = G[n], q = G[n - 1];
    if ((g.lr === 'layup' || g.lr === 'dunk') && (q.lr !== g.lr || q.lt > g.lt)) { const s = q.m.find(m => m.r === 'att'); if (s) { let w = -99, c = 0; const side = s.mk || 'R'; for (let k = n; k < Math.min(G.length, n + 60); k++) { const m = man(G[k], s.i); if (!m) break; for (const h of ['L', 'R']) { const e = (m[h].s[1] - m.nk) * 100; if (e > w) w = e; if (e > 3) c++; } if (k > n + 20 && (G[k].s === 'held' && m.r === 'att')) break; }
        if (g.lr === 'layup') { o.layups++; if (c) o.layOver++; o.layPics += c; o.layWorst = Math.max(o.layWorst, w); if (c) L.push(`layup ${n} man ${s.i} ${c} pics ${w.toFixed(1)}`); } else { o.dunks++; if (c) o.dunkOver++; } } }
    for (const m of g.m) { const p = man(q, m.i); if (!p) continue;
      if (Math.abs(m.pel - p.pel) > 0.25) { o.drops++; L.push(`drop ${n} man ${m.i} ${p.r}>${m.r} ${(100 * (m.pel - p.pel)).toFixed(0)} cm`); }
      for (const h of ['L', 'R']) { const e = (m[h].s[1] - m.nk) * 100;
        if (e > 3) { const c = ctxOf(g, m) + (m.mk === h ? ' ball' : '') + (m.shot ? ' shot' : ''); o.over[c] = o.over[c] || [0, 0]; o.over[c][0]++; o.over[c][1] = Math.max(o.over[c][1], +e.toFixed(1)); }
        const j = d3(m[h].p, p[h].p) * 100; if (j > 45) { const c = `${q.s}/${q.p || '-'} ${p.r} > ${g.s}/${g.p || '-'} ${m.r}` + (m[h].t ? '' : ' none') + (p[h].t ? '' : ' was none'); o.leaps[c] = (o.leaps[c] || 0) + 1; o.leapMax = Math.max(o.leapMax, j); L.push(`leap ${n} man ${m.i} ${h} ${j.toFixed(0)} ${c}`); }
        if (!m[h].t && p[h].t) { o.letgo++; const y0 = p[h].p[1] - p[h].s[1]; let top = -9; for (let k = n; k < Math.min(G.length, n + 18); k++) { const z = man(G[k], m.i); if (!z || z[h].t) break; top = Math.max(top, z[h].p[1] - z[h].s[1]); }
          if (top > y0 + 0.05) { o.rise++; if (top > 0 && y0 <= 0) { o.above++; } L.push(`rise ${n} man ${m.i} ${h} from ${(y0 * 100).toFixed(0)} to ${(top * 100).toFixed(0)} ${ctxOf(g, m)}`); } } } } }
  if (LIST) console.log(v + '\n  ' + L.join('\n  '));
}
// where the drawing differs by over 3 cm: runs of pictures, one man, one hand
const E = []; for (let i = 0; i < 10; i++) for (const h of ['L', 'R']) { let c = null; A.build.forEach((g, n) => { const m = man(g, i), p = man(A.before[n], i); if (!m || !p) return; const j = d3(m[h].p, p[h].p) * 100; if (j > 3) { if (!c || n > c.b + 4) { c = { man: i, h, a: n, b: n, most: 0, dy: 0, what: ctxOf(g, m), kind: (m.gn && m.mk === h ? 'gone ' : '') + (m[h].t ? 'asked' : 'let go') + (m.up ? ' up' : '') }; E.push(c); } c.b = n; if (j > c.most) { c.most = +j.toFixed(1); c.dy = +((m[h].p[1] - p[h].p[1]) * 100).toFixed(1); } } }); }
const K = {}; for (const e of E) { const k = e.kind + ' | ' + e.what; const q = K[k] = K[k] || { n: 0, pics: 0, most: 0 }; q.n++; q.pics += e.b - e.a + 1; q.most = Math.max(q.most, e.most); } R.changed = K;
if (LIST) console.log('changed\n  ' + E.map(e => JSON.stringify(e)).join('\n  '));
console.log(JSON.stringify(R));
