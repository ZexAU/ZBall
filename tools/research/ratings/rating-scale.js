// rating-scale.js: node rating-scale.js [--md]
//
// I6 (ratings brief). The proposed rating set as faces on body quantities, the way src/ratings.js does speed and quickness:
// each rating is linear in one physical value between anchors. 75 = competent (the anchor named), 99 = the best measured
// or the best-suited body, 50 = an ordinary player. Prints, for each, what 50, 75 and 99 are in the body, where each anchor
// comes from, and what one point is. Anchors marked 'authored' have no source: they are a choice to be made, not a fact.
// Source ids are the ones in I6-ratings.md, section "Sources".
'use strict';
const R = [
  // id, label, quantity, unit, value at 50, 75, 99, lower is better?, source of each anchor, what in the game it would set
  { id: 'catch', label: 'Hands (catch)', q: 'hands-ready time after the passer begins', unit: 's', v50: 0.26, v75: 0.20, v99: 0.12, low: true,
    src: { v75: 'CJ, M169/M170 (0.2 s)', v50: 'S-rt-null: reaction SD about 0.06 s, so 75 + 1 sd slower (authored use of the sd)', v99: 'authored: about 75 - 1.3 sd; no catching study read' },
    sets: 'M170 fumble window (pass arriving before hands are up), M169 hands-out start' },
  { id: 'handle', label: 'Ball handling', q: 'dribble deficit (time lost dribbling over a sprint or cut)', unit: '%', v50: 12, v75: 7, v99: 3, low: true,
    src: { v75: 'S-dd-handball: pros 6.4 to 7.8 % (handball, women: proxy)', v50: 'authored', v99: 'authored' },
    sets: 'speed kept through moves (handleCostPerPoint), poke exposure (handleExposePerPoint), dribble speed cap' },
  { id: 'pass', label: 'Passing', q: 'ball speed of a chest pass, and wind-up shortened in proportion', unit: 'm/s', v50: 10.5, v75: 11.8, v99: 13.5, low: false,
    src: { v75: 'S-pass-fatigue: youth national players 11.8 m/s rested', v50: 'S-pass-fatigue: 11.1 m/s fatigued, less a margin (authored)', v99: 'authored: no elite pass-speed study read; the game uses 13 m/s for everyone today' },
    sets: 'passSpeed per passer, passWindup per passer (S-q-pass: experts 19 % quicker)' },
  { id: 'aim', label: 'Pass accuracy (if kept apart)', q: 'aim error at release, sd of direction', unit: 'deg', v50: 2.5, v75: 1.6, v99: 0.8, low: true,
    src: { v75: 'S-slegers: shooters 0.8 to 1.6 deg release-angle sd (a shot, used as proxy for a throw)', v99: 'S-slegers best shooters 0.8 deg', v50: 'authored' },
    sets: 'a new aim error on passes (none today): needs CJ, see section 5' },
  { id: 'release', label: 'Release (shot)', q: 'catch to release time of a catch-and-shoot', unit: 's', v50: 0.75, v75: 0.60, v99: 0.40, low: true,
    src: { v75: 'S-release-spalding: NBA average about 0.60 s', v99: 'S-release-spalding: Curry about 0.40 s', v50: 'authored (amateurs over 1.0 s)' },
    sets: 'shooterRelease fill time (src/shooting.js), design principle 4 names it as the place for ratings' },
  { id: 'touch', label: 'Shooting (three, mid, free)', q: 'release speed sd shot to shot', unit: 'm/s', v50: 0.13, v75: 0.09, v99: 0.05, low: true,
    src: { v99: 'S-slegers: best of 12 shooters 0.05 m/s', v50: 'S-slegers: worst 0.13 m/s', v75: 'authored: between' },
    sets: 'the aim spread the meter grade gives (spreadFromQuality), in place of the make-chance logit' },
  { id: 'hand', label: 'Hand speed (steals)', q: 'peak hand speed of a reach or swipe', unit: 'm/s', v50: 5.6, v75: 6.3, v99: 7.2, low: false,
    src: { v75: 'S-punch: junior boxers 6.32 m/s (a punch, proxy for a swipe)', v99: 'S-punch: elite boxers 7.16 m/s', v50: 'authored (one junior sd below, roughly)' },
    sets: 'defPokeTime and botStealStrike (time for the hand to get there), a hand at a pass in a lane' },
  { id: 'block', label: 'Block (read)', q: 'time from shot start to the take-off decision', unit: 's', v50: 0.20, v75: 0.16, v99: 0.12, low: true,
    src: { v99: 'game: blockReadFast 0.12 s (src/tuning.js), cites anticipation (S-aglioti)', v50: 'game: linear blockReadSlow 0.28 to 0.12 at 50', v75: 'game, same line' },
    sets: 'blockRead() today; but see section 4: a read is head, not body' },
  { id: 'quick', label: 'Quickness (absorbs perimeter slide)', q: 'lane agility time', unit: 's', v50: 11.62, v75: 11.12, v99: 9.97, low: true,
    src: { v75: 'game (brief 4): typical drafted 11.12 s at 1.90 m', v99: 'game: record 9.97 s', v50: 'game line: 0.048 s a point' },
    sets: 'accel and decel today; proposed: also defensive slide speed (defSide)' },
];
const md = process.argv.includes('--md');
const f = (v, u) => (u === '%' ? v.toFixed(0) : u === 's' ? v.toFixed(2) : v.toFixed(2)) + ' ' + u;
if (md) {
  console.log('| Rating | In the body | 50 | 75 | 99 | One point near 75 | Sources (S ids) | What it would set |');
  console.log('|---|---|---|---|---|---|---|---|');
}
for (const r of R) {
  const per = (r.v99 - r.v75) / 24, per50 = (r.v75 - r.v50) / 25;
  if (md) console.log(`| ${r.label} | ${r.q} | ${f(r.v50, r.unit)} | ${f(r.v75, r.unit)} | ${f(r.v99, r.unit)} | ${Math.abs(per50).toPrecision(2)} ${r.unit} under 75, ${Math.abs(per).toPrecision(2)} over | 50: ${r.src.v50}; 75: ${r.src.v75}; 99: ${r.src.v99} | ${r.sets} |`);
  else console.log(r.label.padEnd(36), f(r.v50, r.unit).padStart(10), f(r.v75, r.unit).padStart(10), f(r.v99, r.unit).padStart(10), '  per pt', Math.abs(per).toPrecision(2), r.unit);
}
// two-slope faces (25 points below 75, 24 above) are what the anchors give; src/ratings.js uses one slope (75 to 99) for both sides.
// value of a rating at r: r<75 ? v75 + (r-75)*per50 : v75 + (r-75)*per
module.exports = { R, valueAt: (r, x) => x < 75 ? r.v75 + (x - 75) * (r.v75 - r.v50) / 25 : r.v75 + (x - 75) * (r.v99 - r.v75) / 24 };
