// rating-value.js: node tools/rating-value.js [--games 64] [--minutes 10] [--out file.json]
//
// What is each rating worth? Plays half-court 1v1 games (your bot against the opponent's, both on src/bot.js) with
// your build at Balanced, then again with one rating moved down and up, on the same seeds. The change in points per
// possession (yours) and in the margin per possession (yours minus theirs: height and wingspan defend too) is that
// rating's value. The cost weights in DEFAULTS (costThree, ...) are set from these numbers: docs/rating-budget.md.
// --only three,free runs just those. Results are noisy (games diverge): 48 games a build gives about ±0.04 PPP.
'use strict';
const fs = require('fs');
const { runInWorkers } = require('../sim/pool');

const BASE = { plHeight: 1.90, plWingspan: 1.98, rateClose: 75, rateMid: 75, rateThree: 75, rateFree: 75, rateDunk: 75, rateHandle: 75, rateBlock: 50, ratePerim: 50, plWeight: 95, rateStrength: 60, jogSpeed: 4.5, sprintSpeed: 7.0, jumpSpeed: 4.6, accel: 38, decel: 50 };
// each test moves one rating (or the pair of keys a rating sets) down and up from Balanced
const TESTS = {
  close: [{ rateClose: 55 }, { rateClose: 95 }],
  mid: [{ rateMid: 55 }, { rateMid: 95 }],
  three: [{ rateThree: 55 }, { rateThree: 95 }],
  free: [{ rateFree: 55 }, { rateFree: 95 }],
  block: [{ rateBlock: 30 }, { rateBlock: 70 }],
  perim: [{ ratePerim: 30 }, { ratePerim: 70 }],
  strength: [{ rateStrength: 40 }, { rateStrength: 80 }],
  weight: [{ plWeight: 85 }, { plWeight: 105 }],
  dunk: [{ rateDunk: 55 }, { rateDunk: 95 }],
  handle: [{ rateHandle: 55 }, { rateHandle: 95 }],
  height: [{ plHeight: 1.80 }, { plHeight: 2.00 }],
  wingspan: [{ plWingspan: 1.88 }, { plWingspan: 2.08 }],
  speed: [{ sprintSpeed: 6.3, jogSpeed: 4.05 }, { sprintSpeed: 7.7, jogSpeed: 4.95 }],
  quick: [{ accel: 30, decel: 39 }, { accel: 46, decel: 61 }],
  jump: [{ jumpSpeed: 4.2 }, { jumpSpeed: 5.0 }],
};

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const games = +arg('--games', 64), minutes = +arg('--minutes', 10), out = arg('--out', null), only = arg('--only', null);

(async () => {
  const configs = [['base', 0, {}]];
  for (const [k, pair] of Object.entries(TESTS)) if (!only || only.split(',').includes(k)) pair.forEach((s, i) => configs.push([k, i ? 'up' : 'down', s]));
  const jobs = [];
  for (const [name, dir, s] of configs) for (let g = 0; g < games; g++)
    jobs.push({ seed: 1000 + g, minutes, rules: 'half', defender: true, defBuild: 'average', log: false, settings: { ...BASE, ...s, oppBuild: 'balanced', oppBot: true }, home: 'bot', away: 'bot', tag: name + ':' + dir });
  console.error('Playing ' + jobs.length + ' games (' + configs.length + ' builds x ' + games + ')');
  const t0 = Date.now(); const res = {};
  await runInWorkers(jobs, { strip: ['shots'], onResult: (r, i, done, total) => {
    const j = jobs[i], t = res[j.tag] || (res[j.tag] = { games: 0, pts: 0, poss: 0, opp: 0, oppPoss: 0, margins: [] });
    t.games++; t.pts += r.box.home.pts; t.poss += r.box.home.poss; t.opp += r.box.away.pts; t.oppPoss += r.box.away.poss;
    t.margins.push((r.box.home.pts / Math.max(1, r.box.home.poss)) - (r.box.away.pts / Math.max(1, r.box.away.poss)));
    if (done % 50 === 0 || done === total) console.error('  ' + done + '/' + total + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  } });
  const sum = {};
  for (const [tag, t] of Object.entries(res)) {
    const m = t.margins, mean = m.reduce((a, b) => a + b, 0) / m.length, sd = Math.sqrt(m.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, m.length - 1));
    sum[tag] = { games: t.games, ppp: +(t.pts / t.poss).toFixed(4), oppPpp: +(t.opp / t.oppPoss).toFixed(4), margin: +mean.toFixed(4), marginSe: +(sd / Math.sqrt(m.length)).toFixed(4) };
  }
  const b = sum['base:0'];
  console.log('Build            PPP     Opp PPP  Margin/poss  (±SE)   vs Balanced');
  for (const [tag, s] of Object.entries(sum)) console.log(tag.padEnd(15), s.ppp.toFixed(3).padStart(6), s.oppPpp.toFixed(3).padStart(8), s.margin.toFixed(3).padStart(10), ('±' + s.marginSe.toFixed(3)).padStart(8), (s.margin - b.margin >= 0 ? '+' : '') + (s.margin - b.margin).toFixed(3));
  if (out) fs.writeFileSync(out, JSON.stringify({ games, minutes, base: BASE, tests: TESTS, results: sum }, null, 2) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
