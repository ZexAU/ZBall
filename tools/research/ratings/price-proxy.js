// price-proxy.js: node price-proxy.js <game folder> [--games 48] [--minutes 10] [--five 24] [--only poke,react] [--out file.json]
//
// I6 (ratings brief). What would a new rating be worth? None of the new ratings exists in the game yet, but each one would
// move a slider that does: a steal rating moves how far a hand gets (defPokeReach) and how soon it lands (defPokeTime), a
// read rating moves how late a defender sees the handler (defReaction), a passing rating moves the ball's speed (passSpeed).
// This plays the game's own headless sim the way tools/rating-value.js does (same seeds, one value moved down and up), and
// reports the change in points per possession.
//
// These sliders are global: they change BOTH sides' defenders (or both sides' passers) at once. So the value read is the
// change in the average PPP of a game where every defender has it: what facing one such defender costs an offence. That is
// the number the budget prices a defensive rating by (docs/rating-budget.md: points per possession, per point).
// Run from anywhere: the game is loaded from the folder given, nothing is written into it.
'use strict';
const path = require('path'), fs = require('fs');
const game = path.resolve(process.argv[2] || '.');
const { runInWorkers } = require(path.join(game, 'sim', 'pool'));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const games = +arg('--games', 48), minutes = +arg('--minutes', 10), five = +arg('--five', 24), out = arg('--out', null), only = arg('--only', null);

// Balanced, as tools/rating-value.js has it
const BASE = { plHeight: 1.90, plWingspan: 1.98, rateClose: 75, rateMid: 75, rateThree: 75, rateFree: 75, rateDunk: 75, rateHandle: 75, rateBlock: 50, ratePerim: 50, plWeight: 95, rateStrength: 60, jogSpeed: 4.5, sprintSpeed: 7.0, jumpSpeed: 4.6, accel: 38, decel: 50 };
// each proxy: the default and a step down and up (tuning.js defaults: defPokeReach 0.8 m, defPokeTime 0.25 s, defReaction 0.2 s, passSpeed 13 m/s)
const ONE = {
  pokeReach: [{ defPokeReach: 0.70 }, { defPokeReach: 0.90 }],
  pokeTime: [{ defPokeTime: 0.30 }, { defPokeTime: 0.20 }],
  react: [{ defReaction: 0.25 }, { defReaction: 0.15 }],
};
const FIVE = { passSpeed: [{ passSpeed: 11 }, { passSpeed: 15 }] };

(async () => {
  const jobs = [];
  const want = k => !only || only.split(',').includes(k);
  const one = Object.keys(ONE).some(want), fv = Object.keys(FIVE).some(want);
  if (one) for (let g = 0; g < games; g++) jobs.push({ tag: 'one:base', seed: 1000 + g, minutes, rules: 'half', defender: true, defBuild: 'average', log: false, settings: { ...BASE, oppBuild: 'balanced', oppBot: true }, home: 'bot', away: 'bot' });
  for (const [k, pair] of Object.entries(ONE)) if (want(k)) pair.forEach((s, i) => { for (let g = 0; g < games; g++) jobs.push({ tag: k + ':' + (i ? 'up' : 'down'), seed: 1000 + g, minutes, rules: 'half', defender: true, defBuild: 'average', log: false, settings: { ...BASE, ...s, oppBuild: 'balanced', oppBot: true }, home: 'bot', away: 'bot' }); });
  if (fv) for (let g = 0; g < five; g++) jobs.push({ tag: 'five:base', seed: 2000 + g, rules: 'full', teamSize: 5, log: false, settings: {} });
  for (const [k, pair] of Object.entries(FIVE)) if (want(k)) pair.forEach((s, i) => { for (let g = 0; g < five; g++) jobs.push({ tag: k + ':' + (i ? 'up' : 'down'), seed: 2000 + g, rules: 'full', teamSize: 5, log: false, settings: { ...s } }); });
  console.error('Playing ' + jobs.length + ' games');
  const t0 = Date.now(), res = {};
  await runInWorkers(jobs.map(({ tag, ...j }) => j), { strip: ['shots', 'players', 'log'], onResult: (r, i, done, total) => {
    const tag = jobs[i].tag, t = res[tag] || (res[tag] = { games: 0, pts: 0, poss: 0, tov: 0, per: [] });
    const h = r.box.home, a = r.box.away, pts = h.pts + a.pts, poss = h.poss + a.poss;
    t.games++; t.pts += pts; t.poss += poss; t.tov += (h.tov || 0) + (a.tov || 0); t.per.push(pts / Math.max(1, poss));
    if (done % 20 === 0 || done === total) console.error('  ' + done + '/' + total + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  } });
  const sum = {};
  for (const [tag, t] of Object.entries(res)) {
    const m = t.per, mean = m.reduce((x, y) => x + y, 0) / m.length, sd = Math.sqrt(m.reduce((x, y) => x + (y - mean) ** 2, 0) / Math.max(1, m.length - 1));
    sum[tag] = { games: t.games, ppp: +(t.pts / t.poss).toFixed(4), tovPerPoss: +(t.tov / t.poss).toFixed(4), pppSe: +(sd / Math.sqrt(m.length)).toFixed(4), poss: t.poss };
  }
  console.log('Build              games   PPP    (±SE)   TOV/poss   vs base');
  for (const [tag, s] of Object.entries(sum)) { const b = sum[tag.startsWith('passSpeed') || tag.startsWith('five') ? 'five:base' : 'one:base']; console.log(tag.padEnd(18), String(s.games).padStart(5), s.ppp.toFixed(3).padStart(7), ('±' + s.pppSe.toFixed(3)).padStart(8), s.tovPerPoss.toFixed(3).padStart(9), b ? ((s.ppp - b.ppp >= 0 ? '+' : '') + (s.ppp - b.ppp).toFixed(3)).padStart(9) : ''); }
  if (out) fs.writeFileSync(out, JSON.stringify({ games, five, minutes, base: BASE, one: ONE, fiveTests: FIVE, results: sum, wallS: (Date.now() - t0) / 1000 }, null, 2) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
