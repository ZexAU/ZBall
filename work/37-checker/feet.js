// feet.js MAN : slides, floor, leaps, bones, over many runs of my own (other angles, other moments than the researcher's). node feet.js B|one|two
const { run, leg, sub, len, pct, DT, SIDES } = require('./ruler.js'), name = process.argv[2], go = (g, fast = true) => ({ x: Math.sin(g / 57.29578), z: Math.cos(g / 57.29578), fast });
const plays = { start: o => t => t < .5 ? {} : go(0), stop: o => t => t < .5 ? {} : t < 3 + o ? go(0) : {}, brake: o => t => t < .5 ? {} : t < 3 + o ? go(0) : go(180), t30: o => t => t < .5 ? {} : go(t < 3 + o ? 0 : 30), t60: o => t => t < .5 ? {} : go(t < 3 + o ? 0 : 60), t120: o => t => t < .5 ? {} : go(t < 3 + o ? 0 : -120), tap: o => t => t < .5 ? {} : go(0, t > 2 && t < 2.25 + o * 2), weave: o => t => t < .5 ? {} : go(30 * Math.sin((t + o) * 2)) };
const PT = ['heel', 'toe', 'tiptoe'], f = (v, n = 1) => v.toFixed(n), all = { stand: [], skate: 0, low: 9, lowGen: 9 };
for (const [p, mk] of Object.entries(plays)) { let stand = 0, skate = 0, low = 9, lowGen = 9, leaps = [], worst = [0, ''], bone = 0, turn = [0, ''], n = 0;
  for (const ball of [false, true]) for (const o of [0, .05, .1, .15, .2, .25]) { const R = run(name, mk(o), 5.5, { ball }), B0 = {};
    for (const s of SIDES) { const bones = [['hip', 'knee'], ['knee', 'ankle'], ['ankle', 'heel'], ['ankle', 'toe']]; let anchor = null;
      R.forEach((r, i) => { const P = r.P; for (const [a, b] of bones) { const l = len(sub(P[a + s], P[b + s])); (B0[a + b + s] = B0[a + b + s] || l); bone = Math.max(bone, Math.abs(l - B0[a + b + s])); }
        const h = Math.min(...PT.map(k => P[k + s][1])); low = Math.min(low, h); if (r.gen) lowGen = Math.min(lowGen, h); if (!i) return; const Q = R[i - 1].P;
        // a foot he says is standing: how far does the ball of the foot get from where it was set down
        const k = 'toe' + s; if (r.says[s === 'L' ? 0 : 1]) { if (!anchor) anchor = P[k]; stand = Math.max(stand, Math.hypot(P[k][0] - anchor[0], P[k][2] - anchor[2])); } else anchor = null;
        // any point of the sole lying on the floor (under 2.3 cm) that goes over it faster than 1 m/s
        if (PT.some(q => P[q + s][1] < .023 && Math.hypot(P[q + s][0] - Q[q + s][0], P[q + s][2] - Q[q + s][2]) / DT > 1)) skate++; n++;
        if (i > 1) { const O = R[i - 2].P; for (const q of ['knee', 'ankle', 'heel', 'toe']) { const a = len([0, 1, 2].map(c => P[q + s][c] - 2 * Q[q + s][c] + O[q + s][c])) / DT; leaps.push(a); if (a > worst[0]) worst = [a, `${q}${s} ${f(r.t, 2)} s, off ${o}${ball ? ' ball' : ''}, sprint legs ${r.gen}`]; } } }); } }
  console.log(`${name} ${p.padEnd(6)} standing foot moves most ${f(stand * 100)} cm | on the floor and sliding ${f(100 * skate / n, 2)}% of pictures | lowest ${f(low * 100, 2)}, in the sprint ${f(lowGen * 100, 2)} cm | leaps m/s 99.9% ${f(pct(leaps, .999))}, over 9: ${leaps.filter(x => x > 9).length}, most ${f(worst[0])} (${worst[1]}) | bones change ${f(bone * 1000, 1)} mm`); }
