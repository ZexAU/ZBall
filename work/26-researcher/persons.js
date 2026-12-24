// question 1 with a made-up person on the pad (person.js): node persons.js GAME way newMan seed minutes home|away kind tag ; home: he attacks the bot's guard; away: he guards with LT held, the bot attacks. PRE: a setting
const { duel, step } = require('./lib'), PERSON = require('./person.js'); (async () => { const [G, way, nm, seed, mins, role, kind, tag] = process.argv.slice(2);
 const g = await duel(G, { seed: +seed, newMan: +nm, ctrl: 'pad', duel: { way, only: role, hold: 0.5, end: 0.4 } }); g.run(PERSON + ` PERS.kind = '${kind}'; ${process.env.PRE || ''}`);
 for (let i = 0; i < mins * 7200; i++) { g.ctx.__pad = g.run('personPad()'); g.run('controlFrame(__pad, simTime * 1000); stepOnce(1 / P.hz);'); }
 require('fs').writeFileSync(`rows/${tag}.json`, JSON.stringify(g.run('DUEL.rows'))); })().catch(e => { console.error(process.argv.slice(3).join(' '), String(e.stack).slice(0, 500)); process.exit(1); });
