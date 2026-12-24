// questions 1 and 4: node games.js GAME way newMan seed minutes [r2|-] [tag] : two bots, sides change every round. Rows go to OUT or /tmp/g-tag-seed.json. GUARD: his distance (metres), else 1.8. PRE: code run before the start (a setting)
const { duel, step } = require('./lib'); (async () => { const [G, way, nm, seed, mins, r2, tag] = process.argv.slice(2);
 const g = await duel(G, { seed: +seed, newMan: +nm, duel: { way, r2: r2 === 'r2', hold: 0.5, end: 0.4, ...(process.env.GUARD ? { guard: +process.env.GUARD } : {}) }, pre: process.env.PRE || '' }); for (let i = 0; i < mins * 7200; i++) step(g);
 require('fs').writeFileSync(process.env.OUT || `/tmp/g-${tag || way}-${seed}.json`, JSON.stringify(g.run('DUEL.rows'))); })().catch(e => { console.error(e); process.exit(1); });
