// price-new.js: node price-new.js <game folder> <price-proxy-result.json>
//
// I6. Turns the proxy runs (price-proxy.js) into a price for each proposed new rating, by the method of
// docs/rating-budget.md: a rating's weight is set so that one more point at 75 costs in proportion to what it is worth
// (PPP per rating point), on the same scale as today's ratings. The scale factor (cost of a point per PPP of value) is
// read from today's DEFAULTS and today's "value used" column, so the new prices sit beside the old ones.
'use strict';
const path = require('path'), fs = require('fs');
const game = path.resolve(process.argv[2] || '.');
const res = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).results;
// today's weights (src/tuning.js DEFAULTS) and the value per point each was priced from (docs/rating-budget.md, "Prices")
const src = fs.readFileSync(path.join(game, 'src', 'tuning.js'), 'utf8');
const num = k => { const m = src.match(new RegExp('\\b' + k + ':\\s*([0-9.]+)')); return m ? +m[1] : NaN; };
const FREE = num('costFreeBelow'), CURVE = num('costCurve');
const marg = w => w * CURVE * Math.pow((75 - FREE) / (99 - FREE), CURVE - 1) / (99 - FREE);   // cost of one more point at 75
const VALUE = { costThree: 0.0060, costDunk: 0.0025, costClose: 0.0022, costMid: 0.0019, costHandle: 0.0013, costFree: 0.0012, costBlock: 0.0020, costPerim: 0.0018, costQuick: 0.0025, costSpeed: 0.0016, costStrength: 0.0008 };
console.log('Today: cost of one more point at 75 per 0.001 PPP of value (should be one number if the method holds)');
const ks = [];
for (const [k, v] of Object.entries(VALUE)) { const w = num(k), c = marg(w); ks.push(c / v); console.log('  ' + k.padEnd(13) + ' weight ' + String(w).padStart(5) + '  point at 75 costs ' + c.toFixed(3) + '  value ' + v + ' PPP  => ' + (c / v / 1000).toFixed(3) + ' per 0.001 PPP'); }
const K = ks.sort((a, b) => a - b)[Math.floor(ks.length / 2)];
console.log('  median: ' + (K / 1000).toFixed(3) + ' cost per 0.001 PPP (used below)\n');
const d = (a, b) => res[a] && res[b] ? res[a].ppp - res[b].ppp : NaN;
const se = (a, b) => res[a] && res[b] ? Math.hypot(res[a].pppSe, res[b].pppSe) : NaN;
// value of a step = drop in the offence's PPP from the "down" (worse defender / slower pass) to the "up" setting
const P = [];
// steals: hand speed. A dwell (defPokeTime) shrinks as the hand gets faster: dwell = 0.25 x 6.3 / v (authored mapping).
// near 75 one point is +0.0375 m/s, so -0.25 x 0.0375 / 6.3 = -0.00149 s of dwell.
{ const dPPP = d('pokeTime:down', 'pokeTime:up'), ds = 0.10, perPt = 0.00149; P.push({ id: 'Hand speed (steals)', step: 'defPokeTime 0.30 -> 0.20 s', dPPP, se: se('pokeTime:down', 'pokeTime:up'), perPoint: dPPP / ds * perPt }); }
// reach: not a rating (wingspan); priced per cm of reach for the body's own price
{ const dPPP = d('pokeReach:down', 'pokeReach:up'); P.push({ id: '(poke reach, per cm: a body number)', step: 'defPokeReach 0.70 -> 0.90 m', dPPP, se: se('pokeReach:down', 'pokeReach:up'), perPoint: dPPP / 20 }); }
// read: a defender who sees the handler 0.05 s sooner. 0.1 s over 99 points of a read rating (authored span, as blockRead's 0.16 s)
{ const dPPP = d('react:down', 'react:up'); P.push({ id: 'Read (defence; head, not body)', step: 'defReaction 0.25 -> 0.15 s', dPPP, se: se('react:down', 'react:up'), perPoint: dPPP / 0.10 * (0.16 / 99) }); }
// passing: 0.071 m/s a point near 75 (rating-scale.js)
{ const dPPP = -d('passSpeed:down', 'passSpeed:up'), perPt = 0.071; P.push({ id: 'Passing (5v5)', step: 'passSpeed 11 -> 15 m/s', dPPP, se: se('passSpeed:down', 'passSpeed:up'), perPoint: dPPP / 4 * perPt }); }
console.log('Proxy             step                          offence PPP drop (or gain)  ±SE    value per rating point   weight at 99 by the method');
for (const p of P) {
  const w = p.perPoint * K / marg(1);
  console.log(p.id.padEnd(36), p.step.padEnd(28), ((p.dPPP >= 0 ? '+' : '') + p.dPPP.toFixed(3)).padStart(7), ('±' + p.se.toFixed(3)).padStart(7), p.perPoint.toFixed(5).padStart(10), (isFinite(w) ? w.toFixed(1) : 'n/a').padStart(8), Math.abs(p.dPPP) < 2 * p.se ? '  (inside the noise: 2 SE)' : '');
}
