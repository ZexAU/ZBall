// node mine31.js GAME test guard seed n : my own rebuild of the data's questions 1 and 3, written before any measuring script of the researcher's was opened. One line of numbers per case, rows to rows/
//  test back: L2 with the ball for 6 s, five ways of doing it. Bot guards
//  test pback: the same attack, a made-up person guards (kinds of my own)
//  test start: from standing, a push at the rim, then something else
'use strict';
const path = require('path'), fs = require('fs'), [, , G0, test, w, seed = '901', n = '15'] = process.argv, G = path.resolve(G0), W = require('./ways')[w];
const med = a => { a = a.filter(Number.isFinite).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; }, f = (x, k = 2) => Number.isFinite(x) ? x.toFixed(k) : '-', avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
(async () => {
  const { createContext, bootFiles } = require(G + '/sim/context.js'), MAN = fs.readFileSync(G + '/src/boot.js', 'utf8').match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  const g = await createContext({ seed: +seed, log: false, files: [...bootFiles().slice(0, -1), ...MAN, 'main'] }); g.run('var __manVisit = true; nmStart(); camYaw = isoYawTarget = 0;'); g.run(fs.readFileSync(__dirname + '/sticks.js', 'utf8'));
  const person = test === 'pback';
  g.run(`H1.ctrl = 'pad'; A1.ctrl = 'bot'; duelStart(${JSON.stringify({ ...W, swap: false, only: person ? 'away' : 'home' })}); var ATT = () => ({ ...BOT_NEUTRAL }), DEF = ATT; ${person ? 'duelBot = () => ATT();' : ''}
  var tick = () => { controlFrame(${person ? 'DEF()' : 'ATT()'}, simTime * 1000); stepOnce(1 / P.hz); };
  var pos = () => { const p = playerBody.translation(), t = defBody.translation(), H = HOOPS[0], a = Math.hypot(H.x - p.x, H.z - p.z); return { p, t, H, ux: (H.x - p.x) / a, uz: (H.z - p.z) / a, a, g: Math.hypot(H.x - t.x, H.z - t.z), R: Math.hypot(p.x - t.x, p.z - t.z) }; };
  var turned = q => dAng(def.yaw, Math.atan2(q.p.x - q.t.x, q.p.z - q.t.z));
  var rot = (ux, uz, deg) => { const c = Math.cos(deg / 57.29578), s = Math.sin(deg / 57.29578); return [ux * c - uz * s, uz * c + ux * s]; };
  var live = () => { duelPlace(); let k = 0; while (DUEL.phase !== 'live' && k++ < 1000) tick(); };
  var ang = (o, d, m, x = {}) => Object.assign({ ...BOT_NEUTRAL }, botStick(...rot(o.ux, o.uz, d), m), x);`);
  const out = [];
  if (test === 'back' || test === 'pback') {
    const ATT = { straight: 'ang(q, 0, 1, { protect: true })', wide: 'ang(q, 40 * sd, 1, { protect: true })', weave: 'ang(q, (Math.floor(T / 0.8) % 2 ? 45 : -45) * sd, 1, { protect: true })', taps: 'ang(q, 0, 1, { protect: T % 1 < 0.7 })', slowwalk: 'ang(q, 0, 0.45)' };
    const DEF = { place: "CK.def('l2')", still: "CK.def('still')", leans: '(() => { const s = CK.see(); return Object.assign({ ...BOT_NEUTRAL, protect: true }, (() => { const z = defStanceInput((s.a[0] - q.t.x) / q.R, (s.a[1] - q.t.z) / q.R); return def.stanceOn ? botStick(z.x, z.z, 1) : botStick(s.a[0] - q.t.x, s.a[1] - q.t.z, 1); })()); })()', runs: "CK.def('no')" };
    for (const at of person ? ['straight'] : Object.keys(ATT)) for (const df of person ? Object.keys(DEF) : ['bot']) {
      const r = JSON.parse(g.run(`(() => { const out = []; for (let i = 0; i < ${n}; i++) { const sd = i % 2 ? 1 : -1; let T = 0; ATT = () => { const q = pos(); return ctl.state === 'free' ? { ...BOT_NEUTRAL } : ${at === 'straight' ? ATT.straight : ATT[at]}; }; DEF = () => { const q = pos(); return DUEL.phase === 'live' ? ${person ? DEF[df] : '0'} : { ...BOT_NEUTRAL }; };
        live(); const t0 = simTime, o = { d: [], turn: 0, turnMid: 0, on: 0, k: 0, km: 0, by: -1, loose: -1, gap: [], end: '' }; let q = pos(); o.d.push(q.a); let bt = 0;
        while ((T = simTime - t0) < 6 && DUEL.phase === 'live') { tick(); q = pos(); if (ctl.state === 'free') { if (o.loose < 0) o.loose = T; break; } o.k++; if (turned(q) > 90) o.turn++; if (q.a > 2.5) { o.km++; if (turned(q) > 90) o.turnMid++; } if (Object.values(contact.pairs).some(c => c.on)) o.on++; o.gap.push(q.R); if (q.a < q.g - 0.3) { bt += 1 / P.hz; if (bt > 0.25 && o.by < 0) o.by = T; } else bt = 0; if (T >= 2 * o.d.length) o.d.push(q.a); } o.end = DUEL.phase === 'live' ? 'live' : DUEL.s.end; o.last = q.a; o.T = T; o.gap = o.gap.sort((x, y) => x - y)[o.gap.length >> 1]; out.push(o); } return JSON.stringify(out); })()`));
      const s = k => med(r.map(x => x.d[k] ?? (x.loose < 0 && x.T > 5.9 ? x.last : NaN)));
      console.log(`${test} ${w} ${at} ${df}: ${r.length} rounds | back turned ${f(100 * avg(r.map(x => x.turn / x.k)), 0)}% (farther than 2.5 m from the rim ${f(100 * avg(r.filter(x => x.km).map(x => x.turnMid / x.km)), 0)}%) | touching ${f(100 * avg(r.map(x => x.on / x.k)), 0)}% | gap ${f(med(r.map(x => x.gap)))} | to rim 0,2,4,6 s ${[0, 1, 2, 3].map(s).map(x => f(x, 1)).join(' ')} | by him ${r.filter(x => x.by >= 0).length} | ball lost ${r.filter(x => x.loose >= 0).length} (at ${f(med(r.filter(x => x.loose >= 0).map(x => x.loose)), 1)} s)`); out.push({ at, df, r }); }
  }
  if (test === 'start') {   // push p s at the rim, then: away = back out 0.6 s; let = stick let go 0.6 s; go2 = let go 0.35 s, then full at the rim beside him; drive = never stops; cross = 0.3 s back, then full beside him
    const K = { 'away 0.2': [0.2, 'away'], 'away 0.4': [0.4, 'away'], 'let 0.2': [0.2, 'let'], 'let 0.4': [0.4, 'let'], 'go2 0.2': [0.2, 'go2'], 'go2 0.4': [0.4, 'go2'], 'back-go 0.3': [0.3, 'bgo'], 'drive': [9, ''] };
    for (const k in K) { const [p, v] = K[k]; const r = JSON.parse(g.run(`(() => { const out = []; for (let i = 0; i < ${n}; i++) { const sd = i % 2 ? 1 : -1; let T = 0; DUEL.M = null;
        ATT = () => { const q = pos(), past = m => { const s = CK.see(), al = (s.g[0] - q.p.x) * q.ux + (s.g[1] - q.p.z) * q.uz, la = (s.g[0] - q.p.x) * q.uz - (s.g[1] - q.p.z) * q.ux; return al > 0.1 && Math.abs(la) < 1 ? Object.assign({ ...BOT_NEUTRAL }, botStick(s.g[0] + q.uz * sd - q.p.x, s.g[1] - q.ux * sd - q.p.z, 1)) : ang(q, 0, 1); }; if (DUEL.phase !== 'live' || ctl.state === 'free') { CK.see(); return { ...BOT_NEUTRAL }; } if (T < 0) return { ...BOT_NEUTRAL };
          if ('${v}' === '') return past(); if (T < ${p}) { CK.see(); return ang(q, 0, 1); } if ('${v}' === 'away') return ang(q, 180, 1); if ('${v}' === 'let') { CK.see(); return { ...BOT_NEUTRAL }; } if (T < ${p} + 0.35) { CK.see(); return '${v}' === 'bgo' ? ang(q, 180, 1) : { ...BOT_NEUTRAL }; } return past(); };
        T = -1; live(); for (let j = 0; j < 60; j++) tick(); const q0 = pos(), t0 = simTime, o = { R0: q0.R, a0: q0.a, man: 0, give: 0, near: 9, wide: 0, turn: 0, k: 0, by: false, loose: false }; let bt = 0; const run = ${/go|drive/.test(k) ? 3 : 1.2 + p};
        while ((T = simTime - t0) < run && DUEL.phase === 'live') { tick(); const q = pos(); if (ctl.state === 'free') { o.loose = true; break; } if (q.a < 2) break; const H = q.H, along = (a, b) => (b.x - a.x) * q0.ux + (b.z - a.z) * q0.uz; o.man = Math.max(o.man, along(q0.p, q.p)); o.give = Math.max(o.give, along(q0.t, q.t)); o.near = Math.min(o.near, q.R); if (T > ${p === 9 ? 0 : p}) o.wide = Math.max(o.wide, q.R); if (o.g45 === undefined && T > ${p} + 0.45) o.g45 = q.R; o.k++; if (turned(q) > 90) o.turn++; if (q.a < q.g - 0.3 && q.R < 3.5) { bt += 1 / P.hz; if (bt > 0.25) o.by = true; } else bt = 0; } out.push(o); } return JSON.stringify(out); })()`));
      const m = c => f(med(r.map(x => x[c]))); console.log(`start ${w} ${k}: ${r.length} | apart ${m('R0')} man went ${m('man')} guard gave ${m('give')} nearest ${m('near')} 0.45 s after ${m('g45')} widest ${m('wide')} back turned ${f(100 * avg(r.map(x => x.turn / x.k)), 0)}% | by him ${r.filter(x => x.by).length} lost ${r.filter(x => x.loose).length}`); out.push({ k, r }); }
  }
  fs.writeFileSync(`${__dirname}/rows/${test}-${w}-${seed}.json`, JSON.stringify(out));
})();
