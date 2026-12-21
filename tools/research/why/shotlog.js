// U1: play seeded watch games headless, keep every SHOT/PDEF log line, count how a shot's meter grade and its rolled result line up.
// node shotlog.js GAMEDIR [size] [seedFrom-seedTo]
'use strict';
const path = require('path'), G = path.resolve(process.argv[2]);
const { createContext } = require(path.join(G, 'sim/context'));
const size = +(process.argv[3] || 2), S = (process.argv[4] || '1-3').split('-').map(Number);
const GAME = `(() => {
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [];
  const L0 = window.__log, lg = L0.add; L0.add = function (tag, msg) { if (tag === 'SHOT' || tag === 'PDEF' || tag === 'STEAL' || /steal|intercept|poke/i.test(msg)) out.push([+simTime.toFixed(2), tag, String(msg).slice(0, 400)]); return lg.apply(this, arguments); };
  while (rules.phase !== 'over' && simTime < 1500) D.play(1, pad);
  return JSON.stringify(out); })()`;
(async () => {
  const lines = [];
  for (let seed = S[0]; seed <= (S[1] || S[0]); seed++) {
    const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    for (const l of JSON.parse(g.run(GAME))) lines.push([seed, ...l]);
  }
  const ch = lines.filter(l => l[2] === 'SHOT' && /\| roll /.test(l[3]));
  const meter = lines.filter(l => l[2] === 'SHOT' && /^Meter /.test(l[3]));
  const res = { rolls: ch.length, meterLines: meter.length };
  // pair each roll with the meter grade just before it (same seed)
  let greenMiss = 0, greenMake = 0, offMake = 0, offMiss = 0, noMeter = 0; const ex = [];
  for (const c of ch) {
    const m = [...meter].reverse().find(x => x[0] === c[0] && x[1] <= c[1] && c[1] - x[1] < 1.5);
    const made = /: MAKE/.test(c[3]);
    if (!m) { noMeter++; continue; }
    const green = /: GREEN/.test(m[3]);
    if (green && !made) { greenMiss++; if (ex.length < 6) ex.push({ seed: c[0], t: c[1], meter: m[3].slice(0, 160), chance: c[3].slice(0, 300) }); }
    else if (green) greenMake++; else if (made) offMake++; else offMiss++;
  }
  Object.assign(res, { greenMake, greenMiss, offMake, offMiss, noMeter });
  const tags = {}; for (const l of lines) tags[l[2]] = (tags[l[2]] || 0) + 1;
  console.log(JSON.stringify({ size, seeds: S, res, tags, greenMissExamples: ex, sampleOther: lines.filter(l => l[2] !== 'SHOT').slice(0, 8) }, null, 1));
})();
