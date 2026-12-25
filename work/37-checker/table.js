// table.js : the brief's table again. node table.js
const R_ = require('./ruler.js'), { run, leg, floor, pct, mean, DT, SIDES } = R_, f = [0, 0, 1], n = (v, d = 0) => v.toFixed(d);
for (const ball of [false, true]) for (const name of ['B', 'one', 'two']) {
  const R = run(name, t => t < 0.6 ? {} : { z: 1, fast: true }, 14, { ball }), from = 480, o = { speed: mean(R.slice(from).map(r => r.v)) }, acc = {}; const push = (k, v) => (acc[k] = acc[k] || []).push(v);
  const curves = Array.from({ length: 11 }, () => ({ th: [], kn: [], an: [], ft: [] }));
  for (const s of SIDES) { const on = floor(R, s), L = R.map(r => leg(r.P, s, f)), W = L.slice(from); push('back90', mean(W.map(l => +(l.foot > 90)))); push('back120', mean(W.map(l => +(l.foot > 120)))); push('foot', Math.max(...W.map(l => l.foot))); push('ahead', Math.max(...W.map(l => l.thigh))); push('behind', -Math.min(...W.map(l => l.thigh))); push('knee', Math.max(...W.map(l => l.knee))); push('ankle', Math.max(...W.map(l => l.ankle))); push('up', Math.max(...W.map(l => l.ankleH)) * 100);
    // from landing to landing
    const land = [], off = []; for (let i = from; i < R.length; i++) { if (on[i] && !on[i - 1] && !on[i - 2]) land.push(i); if (!on[i] && on[i - 1] && !on[i + 1]) off.push(i); }
    push('rate', 2 * (land.length - 1) / ((land.at(-1) - land[0]) * DT)); for (const a of land) { const b = off.find(x => x > a); if (b) push('floor', (b - a) * DT); }
    for (const a of off) { const b = land.find(x => x > a); if (!b) continue; for (let k = 0; k <= 10; k++) { const l = L[Math.round(a - 1 + (b - a + 1) * k / 10)], c = curves[k]; c.th.push(l.thigh); c.kn.push(l.knee); c.an.push(l.ankle); c.ft.push(l.foot); } } }
  console.log(`${name}${ball ? ' +ball' : ''}: ${n(o.speed, 2)} m/s, ${n(mean(acc.rate), 2)} steps/s, floor ${n(mean(acc.floor), 3)} s, thigh ${n(Math.max(...acc.ahead))}/${n(Math.max(...acc.behind))}, knee ${n(Math.max(...acc.knee))}, foot past down ${n(mean(acc.back90) * 100)}%, past 120 ${n(mean(acc.back120) * 100)}%, foot most ${n(Math.max(...acc.foot))}, ankle most ${n(Math.max(...acc.ankle))}, ankle up ${n(Math.max(...acc.up))} cm`);
  if (!ball) for (const [k, w] of [['th', 'thigh'], ['kn', 'knee'], ['an', 'ankle'], ['ft', 'foot']]) console.log('   ' + w.padEnd(6) + curves.map(c => n(mean(c[k])).padStart(5)).join(''));
}
