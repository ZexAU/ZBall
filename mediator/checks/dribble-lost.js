// dribble-lost.js (Mediator, reviews of M153, M158, M159): how bots lose the ball off the dribble, and who has it then.
//   node mediator/checks/dribble-lost.js [--size 5] [--seeds 11-16] [--set looseHands=0]     one JSON line a game
// loose: a dribble knocked loose, off a body or poked; who has the ball next: self, mate, other, dead. far: the dribbler over 12 m from the rim he attacks. deadFar: a dead dribble held over 12 m from it (picked up by force or choice; as dead-dribble-far.js).
'use strict';
const { createContext } = require('../../sim/context'), TS = require('../../tools/test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, size = +arg('--size', 5), [a, b = a] = arg('--seeds', '11-16').split('-').map(Number), SET = TS.fromArgs(args).settings;
const GAME = `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, o = { body: 0, poke: 0, who: { self: 0, mate: 0, other: 0, dead: 0 }, pokeWho: { self: 0, mate: 0, other: 0, dead: 0 }, lostFar: 0, deadFar: 0, quick: 0 }; let L = null, was = false;
  const far = () => { const H = attacks(roles.pl), p = playerBody.translation(); return Math.hypot(H.x - p.x, H.z - p.z) > 12; };
  const k0 = knockLoose; knockLoose = function (imp, why) { const dr = ctl.state === 'dribble', me = CTX.att, f = far(), r = k0.apply(this, arguments); if (r && dr) { const k = /poke/.test(why) ? 'poke' : /body/.test(why) ? 'body' : null; if (k) { o[k]++; L = { me, f, k, t: simTime }; } } return r; };
  while (rules.phase !== 'over' && simTime < 1500) {
    D.play(1, pad);
    if (L) { let w = null; if (ctl.state !== 'free') w = CTX.att === L.me && ctl.state !== 'mate' ? 'self' : (ctl.state === 'mate' ? CTX.off.team : CTX.att.team) === L.me.team ? 'mate' : 'other'; else if (rules.phase !== 'live' || rules.inbound || simTime - L.t > 8) w = 'dead';
      if (w) { (L.k === 'poke' ? o.pokeWho : o.who)[w]++; if (w !== 'mate' && w !== 'self' && L.f) o.lostFar++; if (w === 'other' && simTime - L.t < 0.05) o.quick++; L = null; } }
    const d = deadBall() && !rules.inbound && far(); if (d && !was) o.deadFar++; was = d;
  }
  const B = rules.box, s = k => (B.home[k] || 0) + (B.away[k] || 0); return JSON.stringify({ ...o, poss: s('poss'), pts: s('pts'), tov: s('tov'), stl: s('stl'), end: rules.phase });
})()`;
(async () => { for (let seed = a; seed <= b; seed++) { const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }); console.log(JSON.stringify({ size, seed, set: SET || {}, ...JSON.parse(g.run(GAME)) })); } })();
