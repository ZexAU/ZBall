// shotmodel.js: The shooting statistics model and the maths that
// ties it to the physics calibration in tools/calibrate.js. See docs/shooting-stats.md.
//
// Three parts:
//   1. makeChance(shot): who is shooting, from where, how they timed the meter, how contested and
//      how fast they were drifting -> a make chance, with every step listed so a log can explain it.
//      greenWindow(): how wide the shooter's green is.
//   2. Calibration maths: given a make map measured from the real physics, how likely a given aim
//      spread is to go in, and the spread that delivers a wanted make chance.
//   3. planAim(): after the chance is rolled, an aim point that makes the real flight do what was rolled.
//
// It works as a plain script in the page (its functions become shared globals, like every other
// file in src/) and as a Node module for the tools.
'use strict';
(function (root) {

/* ============================================================
   1. THE STATS MODEL
   Director's anchors (2026-12-13):
   - A wide-open green from a range the shooter is competent in goes in 95%. Missing one feels awful.
   - A max-rated shooter with a defender within about 2 m drops to about 60% on a green.
   - Off the green it drops off from there. Ratings widen or narrow the green; contests shrink it.
   Everything adds in log-odds ("logit"), the standard way to stack effects on a chance: the
   same push moves 36% to 46% and 70% to 78%, so no combination ever leaves 0..100%.
   ============================================================ */
const logit = p => Math.log(p / (1 - p));
const fromLogit = x => 1 / (1 + Math.exp(-x));

const SHOT_MODEL_DEFAULTS = {
  // Real shooting by distance: an average shooter, all contests, 2024-25 NBA league averages
  // (Basketball-Reference team shooting, league average row; see docs/shooting-stats.md).
  // Used for its SHAPE: how much harder each extra metre is. Points past 8 m are estimates ('est').
  baseCurve: [
    { d: 0.5,  p: 0.696, src: '0-3 ft, 69.6%' },
    { d: 2.0,  p: 0.461, src: '3-10 ft, 46.1%' },
    { d: 4.0,  p: 0.443, src: '10-16 ft, 44.3%' },
    { d: 6.0,  p: 0.400, src: '16 ft to the line, 40.0%' },
    { d: 6.7,  p: 0.388, src: 'corner three (6.6-6.75 m), 38.8%' },
    { d: 7.4,  p: 0.351, src: 'above-the-break three, 35.1% (derived)' },
    { d: 8.5,  p: 0.300, src: 'est: deep three' },
    { d: 10.0, p: 0.200, src: 'est: very deep' },
    { d: 14.0, p: 0.040, src: 'est: heave' },
  ],
  closeRange: 3.0,           // m: under this the "close" rating applies; "three" from the line out; "mid" between
  // GREEN, wide open
  greenOpen: 0.95,           // a green from a range you are competent in, nobody near
  competentRating: 75,       // rating (0-99) at which a range counts as "competent"
  greenRatingDrop: 0.05,     // logit lost per rating point below competent (50 -> 84%, 25 -> 60%)
  rangeEnd: 7.5,             // m: threes past this are "deep"
  deepScale: 3,              // how hard deep shots fall off: times the real curve's drop past rangeEnd
  // TWOS BY DISTANCE (director, 2026-12-14: close and mid-range shots must be easier than threes). A two gets the real
  // curve's gap (in log-odds) between its distance and an above-the-break three, times twoDistScale. Threes are untouched.
  // At 1 the gap is diluted by off-green misses and contests, so the sim's shooting drill (npm run sim) landed twos only
  // 4 points over threes. At 2 the drill lands on the real league averages: threes 35%, 1.2-3 m 50% (real 3-10 ft 46%),
  // 3-5 m 44% (real 44%), 5 m to the arc 40% (real 40%). Open, twos then go in 82-89% against 77% for threes.
  twoDistScale: 2,           // times the real gap; 0 = off (every range as hard as a three)
  twoRef: 7.4,               // m: the three the gap is measured from (the curve's above-the-break point)
  // CONTEST, 0 (open) .. 1 (hand in the face). contestFromDistance() turns a defender's distance into it.
  contestLogitMax: -4.1,     // a full contest on a finish (dunk, layup); jump shots use the two below
  // JUMP SHOTS (director, 2026-12-14: a green three over a strong contest goes in about 40%, not 60%). The green is the
  // shooter's skill and the hand in the face is the defender's, so the contest bites hardest on a green: a strong
  // contest (0.65) takes a 99 shooter's green from 95% to 41%, a 75 shooter's to 35%. Off the green the release has
  // already lost most of its chance, so the contest takes only contestOffGreen of the finish rate off it (that keeps
  // the league calibration: threes about 35% in the drill against the average defender).
  contestGreenLogit: -5.0,   // log-odds a full contest takes off a 99-rated shooter's green
  contestOffGreen: 0.6,      // share of contestLogitMax a contest takes off a release outside the green
  contestRatingGrow: 0.004,  // the contest hits harder per rating point under 99 (75 -> 1.1x, 45 -> 1.2x)
  contestOpen: 3.5,          // m: a defender this far or further is no contest
  contestTight: 0.9,         // m: a defender this close is a full contest
  // OFF THE GREEN: logit lost, from just outside the green to the worst release
  meterEdgeLogit: -2.2,      // just outside the green: 95% -> 67%
  meterWorstLogit: -5.5,     // worst release: 95% -> 7%
  // Movement: logit lost per m/s of drift on a moving (ungathered) shot
  driftLogitPerMs: -0.4,
  // GREEN WINDOW: rating and contest scale the shooter's green width (P.meterGreenSize)
  greenSizePerPoint: 0.015,  // +1.5% width per rating point over competent (99 -> 1.36x, 45 -> 0.55x)
  greenSizeContest: 0.5,     // a full contest halves the green
  greenSizeMin: 0.4, greenSizeMax: 1.6,
  minChance: 0.01, maxChance: 0.99,
  shotElite: 0,              // M213: 1 = jump and set shots follow the table SHOT_ELITE below, in steps
};
/* M213 (shotElite, "New" on the shooting court): JUMP AND SET SHOTS BY A TABLE, IN STEPS. CJ, 30 Dec: "it should be segmented ... a miss like half the bar below green should be 1% for a fluke, but never a calculable
   amount"; "we'll probably have to stretch the gap out a bit ... a 75 is a good shooter, not fantastic"; "the steps should scale with skill as well, a higher room for error the better the player is". His words are turned into
   these cells (docs/shooting-stats.md): how often an open three from 7.2 m goes in, in %, whole numbers.
     green: let go in the green, by how much a hand is in the way (contests: the three columns; further on the last line goes on)
     off:   outside it, nobody near: the first step, the second step. No slope in a step. Past the second it is a miss, SHOT_FLUKE, whoever shoots, from wherever, hand or no hand
     room:  how wide the two steps are, as a share of SHOT_STEP each (meter.bad: 1 is 0.18 s of the 0.6 s bar, so 1/6 is 0.03 s). The green's own width goes with the rating already (greenWindow)
   Between two rows and columns a straight line in log-odds; under the first row and over the last the row itself. Twos, deep shots, drift and a hand on a badly timed shot keep today's part. No dunk and no layup (finishChance). */
const SHOT_ELITE = { contests: [0, 0.35, 0.65], rows: [
  { rating: 40, green: [60, 20, 4], off: [14, 4], room: 0.5 },
  { rating: 60, green: [75, 37, 11], off: [28, 9], room: 0.8 },
  { rating: 75, green: [85, 56, 23], off: [44, 16], room: 1 },
  { rating: 90, green: [94, 76, 40], off: [66, 30], room: 1.35 },
  { rating: 99, green: [99, 90, 55], off: [82, 45], room: 1.6 }] };
const SHOT_STEP = 1 / 6, SHOT_FLUKE = 0.01;
function eliteRow(r) {   // the table for this rating, in log-odds
  const R = SHOT_ELITE.rows, L = v => logit(v / 100), q = Math.min(R[R.length - 1].rating, Math.max(R[0].rating, r)); let i = 1; while (i < R.length - 1 && q > R[i].rating) i++;
  const a = R[i - 1], b = R[i], f = (q - a.rating) / (b.rating - a.rating), mix = (x, y) => x + (y - x) * f;
  return { green: a.green.map((v, j) => mix(L(v), L(b.green[j]))), off: a.off.map((v, j) => mix(L(v), L(b.off[j]))), room: mix(a.room, b.room) * SHOT_STEP };
}
// which step a release is in: 0 the green, 1 just off it, 2 off, 3 a miss
function shotStep(rating, meter) { if (meter.result === 'green') return 0; const w = eliteRow(rating).room, bad = (meter.bad || 0) - 1e-9; return bad <= w ? 1 : bad <= 2 * w ? 2 : 3; }
function eliteGreen(row, contest) { const xs = SHOT_ELITE.contests, c = Math.min(1, Math.max(0, contest)); let j = 1; while (j < xs.length - 1 && c > xs[j]) j++; return row.green[j - 1] + (row.green[j] - row.green[j - 1]) * (c - xs[j - 1]) / (xs[j] - xs[j - 1]); }
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// CONTEST SCALE (the interface with the defender work): 0 = nothing bothers the shot, 1 = the best
// possible contest (tall, long, jumping on time, hand right in the shooter's face). A strong,
// well-timed close-out from about 2 m is about 0.6; an average defender at that distance should come
// out lower. The defender model works out the number from height, reach, block rating, vertical,
// whether and when they jump; this file only maps it to a chance.
// contestFromDistance is a fallback for tests and tools: distance alone, as if every defender were
// a strong one who closes out well.
function contestFromDistance(dist, cfg) {
  const C = Object.assign({}, SHOT_MODEL_DEFAULTS, cfg || {});
  return smooth((C.contestOpen - dist) / (C.contestOpen - C.contestTight));
}
function lerpCurve(curve, d) {
  if (d <= curve[0].d) return logit(curve[0].p);
  for (let i = 1; i < curve.length; i++) if (d <= curve[i].d) {
    const a = curve[i - 1], b = curve[i], f = (d - a.d) / (b.d - a.d);
    return logit(a.p) + (logit(b.p) - logit(a.p)) * f;
  }
  return logit(curve[curve.length - 1].p);
}
function rangeOf(shot, C) { return shot.three ? 'three' : shot.dist < C.closeRange ? 'close' : 'mid'; }
function ratingFor(shot, C) { const r = shot.ratings && shot.ratings[rangeOf(shot, C)]; return r === undefined ? C.competentRating : r; }

// shot = {
//   dist: m from the rim centre,  three: true if behind the line,
//   ratings: { close, mid, three } 0-99 (missing = competent),
//   meter: { result: 'green' | 'early' | 'late', bad: 0..1 } (bad = 0 at the green edge, 1 at the worst),
//   contest: 0..1 (or defenderDist: m, turned into contest),   drift: m/s on a moving shot (0 = set or gathered)
// }
// Returns { p, parts: [{ why, logit }], range, rating, contest } where parts explain every step.
function makeChance(shot, cfg) {
  const C = Object.assign({}, SHOT_MODEL_DEFAULTS, cfg || {});
  const range = rangeOf(shot, C), r = ratingFor(shot, C), parts = [];
  const m = shot.meter || { result: 'green' }, onGreen = m.result === 'green', row = C.shotElite > 0 ? eliteRow(r) : null, step = row ? shotStep(r, m) : undefined;   // row: M213
  if (step === 3) return { p: SHOT_FLUKE, parts: [{ why: 'meter ' + m.result + ': a miss, but for a fluke', logit: logit(SHOT_FLUKE) }], range, rating: r, contest: shot.contest || 0, step };
  let x = row ? step ? row.off[step - 1] : row.green[0] : logit(C.greenOpen);
  parts.push({ why: row ? range + ' rating ' + r + ', ' + ['green', 'just off the green', 'off the green'][step] : 'open green ' + Math.round(C.greenOpen * 100) + '%', logit: x });
  if (!row && r < C.competentRating) { const s = -(C.competentRating - r) * C.greenRatingDrop; x += s; parts.push({ why: range + ' rating ' + r + ' (competent ' + C.competentRating + ')', logit: s }); }
  if (shot.dist > C.rangeEnd) { const s = C.deepScale * (lerpCurve(C.baseCurve, shot.dist) - lerpCurve(C.baseCurve, C.rangeEnd)); x += s; parts.push({ why: 'deep: ' + (shot.dist - C.rangeEnd).toFixed(1) + ' m past ' + C.rangeEnd + ' m', logit: s }); }
  if (!shot.three && C.twoDistScale) { const s = C.twoDistScale * (lerpCurve(C.baseCurve, shot.dist) - lerpCurve(C.baseCurve, C.twoRef)); if (s > 0) { x += s; parts.push({ why: 'two from ' + shot.dist.toFixed(1) + ' m', logit: s }); } }
  const contest = shot.contest !== undefined ? shot.contest : shot.defenderDist !== undefined ? contestFromDistance(shot.defenderDist, C) : 0;
  if (contest > 0) { const s = row && onGreen ? eliteGreen(row, contest) - row.green[0] : (onGreen ? C.contestGreenLogit : C.contestLogitMax * C.contestOffGreen) * (1 + Math.max(0, 99 - r) * C.contestRatingGrow) * Math.min(1, contest); x += s; parts.push({ why: 'contest ' + contest.toFixed(2) + (shot.defenderDist !== undefined ? ' (defender ' + shot.defenderDist.toFixed(1) + ' m)' : ''), logit: s }); }
  if (!onGreen && !row) { const s = C.meterEdgeLogit + (C.meterWorstLogit - C.meterEdgeLogit) * Math.min(1, Math.max(0, m.bad || 0)); x += s; parts.push({ why: 'meter ' + m.result + ' (' + Math.round((m.bad || 0) * 100) + '% of the way to worst)', logit: s }); }
  if (shot.drift) { const s = C.driftLogitPerMs * shot.drift; x += s; parts.push({ why: 'drift ' + shot.drift.toFixed(2) + ' m/s', logit: s }); }
  const p = Math.min(C.maxChance, Math.max(C.minChance, fromLogit(x)));
  return { p, parts, range, rating: r, contest, ...(row ? { step } : {}) };
}
// The shooter's green width as a share of the meter, from the panel's meterGreenSize.
function greenWindow(baseSize, rating, contest, cfg) {
  const C = Object.assign({}, SHOT_MODEL_DEFAULTS, cfg || {});
  const k = Math.min(C.greenSizeMax, Math.max(C.greenSizeMin, 1 + (rating - C.competentRating) * C.greenSizePerPoint)) * (1 - C.greenSizeContest * Math.min(1, Math.max(0, contest || 0)));
  return baseSize * k;
}
function explainChance(res) {
  return res.parts.map((q, i) => i === 0 ? q.why : q.why + ' ' + (q.logit >= 0 ? '+' : '') + q.logit.toFixed(2)).join(', ') + ' = ' + (res.p * 100).toFixed(0) + '%';
}

// FINISHES AT THE RIM (src/finishing.js): dunks and layups get their own chance, built the same way, in log-odds.
// f = { kind: 'dunk' | 'layup', rating: 0-99 (dunk or close rating), short: m the hand comes up short of a clean
//       dunk (dunks; <= 0 is clean), contest: 0..1, speed: m/s over the floor at take-off (layups) }
// Intent first: a dunk that is short stays a dunk, it just goes in less often.
const FINISH_DEFAULTS = {
  dunkOpen: 0.97,          // a clean, open dunk by a competent dunker
  dunkShortLogit: -18,     // log-odds per metre short of a clean dunk (5 cm: 97 -> 93%, 15 cm: -> 68%, 30 cm: -> 13%)
  dunkContest: 0.8,        // share of the jump-shot contest effect a dunk feels (it is harder to bother)
  layupOpen: 0.92,         // an open layup by a competent finisher
  layupContest: 1.0,       // share of the jump-shot contest effect a layup feels
  layupSpeedFree: 5,       // m/s: layups at or under this speed carry no speed penalty
  layupSpeedLogit: -0.3,   // log-odds per m/s over layupSpeedFree
  oopFallLogit: -0.25,     // alley-oop lay-in: log-odds per m/s you were falling at the catch (a late jump)
};
function finishChance(f, cfg) {
  const C = Object.assign({}, SHOT_MODEL_DEFAULTS, FINISH_DEFAULTS, cfg || {}), parts = [], dunk = f.kind === 'dunk';
  const open = dunk ? C.dunkOpen : C.layupOpen, r = f.rating === undefined ? C.competentRating : f.rating;
  let x = logit(open);
  parts.push({ why: 'open ' + f.kind + ' ' + Math.round(open * 100) + '%', logit: x });
  if (r < C.competentRating) { const s = -(C.competentRating - r) * C.greenRatingDrop; x += s; parts.push({ why: (dunk ? 'dunk' : 'close') + ' rating ' + r + ' (competent ' + C.competentRating + ')', logit: s }); }
  if (dunk && f.short > 0) { const s = C.dunkShortLogit * f.short; x += s; parts.push({ why: 'reach ' + Math.round(f.short * 100) + ' cm short of a clean dunk', logit: s }); }
  const c = Math.min(1, Math.max(0, f.contest || 0));
  if (c > 0) { const s = C.contestLogitMax * (1 + Math.max(0, 99 - r) * C.contestRatingGrow) * c * (dunk ? C.dunkContest : C.layupContest); x += s; parts.push({ why: 'contest ' + c.toFixed(2), logit: s }); }
  if (!dunk && f.speed > C.layupSpeedFree) { const s = C.layupSpeedLogit * (f.speed - C.layupSpeedFree); x += s; parts.push({ why: 'speed ' + f.speed.toFixed(1) + ' m/s', logit: s }); }
  if (!dunk && f.fall > 0) { const s = C.oopFallLogit * f.fall; x += s; parts.push({ why: 'caught falling ' + f.fall.toFixed(1) + ' m/s', logit: s }); }
  const p = Math.min(C.maxChance, Math.max(C.minChance, fromLogit(x)));
  return { p, parts, rating: r, contest: c };
}

/* ============================================================
   2. CALIBRATION MATHS
   The make map: for one spot, a grid of aim points (long x side, metres from the rim centre) and
   whether a shot aimed there went in. A shot's aim is Gaussian around (mu, 0) with spreads sL, sS.
   ============================================================ */
function erf(x) {   // Abramowitz-Stegun 7.1.26, error under 1.5e-7
  const s = Math.sign(x); x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
}
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const axisOf = r => { const a = []; for (let v = r.from; v <= r.to + 1e-9; v += r.step) a.push(+v.toFixed(4)); return a; };
// share of a Gaussian (centre mu, spread s) that falls in each grid cell along one axis
function cellWeights(axis, step, mu, s) {
  s = Math.max(s, 1e-6);
  return axis.map(v => Phi((v + step / 2 - mu) / s) - Phi((v - step / 2 - mu) / s));
}
// The current game's spread: basketAim() in src/shooting.js. spread = (1 - q) * 0.32 m long, 0.6 of that across.
function spreadFromQuality(q, tuning) { const s = (1 - q) * 0.32; return { long: s, side: s * 0.6 }; }

function chanceFromMap(map, grid, sL, sS, mu) {
  const L = axisOf(grid.long), Sall = axisOf(grid.side);
  const S = map.mirror ? Sall.filter(v => v >= 0) : Sall;
  const wl = cellWeights(L, grid.long.step, mu, sL);
  let ws = cellWeights(S, grid.side.step, 0, sS);
  if (map.mirror) ws = ws.map((w, j) => S[j] === 0 ? w : 2 * w);   // the other half is the mirror image
  let p = 0;
  for (let i = 0; i < L.length; i++) {
    if (wl[i] < 1e-9) continue;
    for (let j = 0; j < S.length; j++) if (map.bits.charCodeAt(i * S.length + j) === 49) p += wl[i] * ws[j];
  }
  return p;
}
// Aim spread (long; side is 0.6 of it, as in the game) that makes `target` of shots at this spot with
// aim centre mu. Returns null if even a perfect aim can't reach the target.
function spreadForChance(map, grid, target, mu) {
  if (chanceFromMap(map, grid, 1e-6, 1e-6, mu) < target) return null;
  let lo = 0, hi = 3;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (chanceFromMap(map, grid, m, m * 0.6, mu) > target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// Area (cm²) and long-axis extent of the make region: how forgiving the rim is from a spot.
function makeWindow(map, grid) {
  const L = axisOf(grid.long), Sall = axisOf(grid.side), S = map.mirror ? Sall.filter(v => v >= 0) : Sall;
  let cells = 0, lmin = 9, lmax = -9;
  for (let i = 0; i < L.length; i++) for (let j = 0; j < S.length; j++) if (map.bits[i * S.length + j] === '1') {
    cells += map.mirror && S[j] !== 0 ? 2 : 1;
    if (S[j] === 0 || Math.abs(S[j]) < grid.side.step / 2) { lmin = Math.min(lmin, L[i]); lmax = Math.max(lmax, L[i]); }
  }
  return { areaCm2: cells * grid.long.step * grid.side.step * 1e4, from: lmin, to: lmax };
}

/* ============================================================
   3. PLANNING A SHOT: roll first, then aim so the physics does what was rolled
   A make aims at a point that went in from every measured spot around this one (the two nearest
   distances and angles) and whose neighbours within two grid steps (5 cm) went in too, so small differences
   between the real spot and the measured ones can't turn it into a miss. A miss does the same
   with points that missed everywhere. Makes cluster near the centre (mostly swishes, some rim);
   misses sit near the rim (rim-outs) and spread wider the worse the release, short for early,
   long for late, but never so long that they could bank in.
   ============================================================ */
// Compact map form for the page: bits packed 8 to a byte, base64.
function packBits(bits) {
  const n = Math.ceil(bits.length / 8), b = new Uint8Array(n);
  for (let i = 0; i < bits.length; i++) if (bits.charCodeAt(i) === 49) b[i >> 3] |= 1 << (i & 7);
  let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(b[i]);
  return typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64');
}
function unpackBits(b64, len) {
  const s = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
  let out = ''; for (let i = 0; i < len; i++) out += (s.charCodeAt(i >> 3) >> (i & 7)) & 1 ? '1' : '0';
  return out;
}
function bracket(list, v) {   // the two measured values either side of v (or the end one twice)
  const a = list.slice().sort((x, y) => x - y);
  if (v <= a[0]) return [a[0]]; if (v >= a[a.length - 1]) return [a[a.length - 1]];
  for (let i = 1; i < a.length; i++) if (v <= a[i]) return [a[i - 1], a[i]];
}
const gaussW = (x, s) => Math.exp(-0.5 * (x / s) * (x / s));
// spot = { d, ang (0..90), h }, made = true/false, meter = { result, bad }, mu = aim depth (m),
// rng = () => 0..1. Returns { long, side, maps } in the measured frame, or null if no cell fits.
function planAim(data, spot, made, meter, mu, rng) {
  const { grid } = data, L = axisOf(grid.long), S = axisOf(grid.side);
  const hs = grid.heights.slice().sort((a, b) => Math.abs(a - spot.h) - Math.abs(b - spot.h))[0];
  const maps = [];
  for (const d of bracket(grid.dists, spot.d)) for (const a of bracket(grid.angles, spot.ang)) {
    const m = data.maps.find(x => x.d === d && x.ang === a && x.h === hs);
    if (m && m.bits.indexOf('1') >= 0) maps.push(m);   // a spot with no makes at all is one the solver can't shoot from (off court, under the rim)
  }
  if (!maps.length) return null;
  const at = (m, i, j) => {     // make? at long index i, full-range side index j
    if (i < 0 || i >= L.length || j < 0 || j >= S.length) return false;
    if (!m.mirror) return m.bits.charCodeAt(i * S.length + j) === 49;
    const sj = Math.round(Math.abs(S[j]) / grid.side.step), half = m.side;
    return m.bits.charCodeAt(i * half + sj) === 49;
  };
  const want = made ? 1 : 0, cand = [], w = [];
  const bad = Math.min(1, Math.max(0, (meter && meter.bad) || 0)), res = meter ? meter.result : 'green';
  // makes: near the aim centre. misses: near the edge of the make region (rim-outs), farther the worse the release
  const sl = 0.10, ss = 0.07, edge = 0.05 + 0.3 * bad;
  const near = maps[0];
  // The cells whose 5 x 5 neighbourhood agrees in every map, and for a miss each cell's distance to the nearest make, depend only on
  // the maps and make or miss: worked out once per data and kept (M34: speed only; the same cells in the same order, the same values)
  const cache = planAim.cache && planAim.cache.data === data ? planAim.cache : (planAim.cache = { data, sets: new Map() });
  const key = maps.map(m => data.maps.indexOf(m)).join(',') + '|' + want;
  let cells = cache.sets.get(key);
  if (!cells) {
    // nearest make by rings around the cell: the same hypot over the same make cells, stopping once no farther ring can be nearer
    const mk = new Uint8Array(L.length * S.length); if (!made) for (let i = 0; i < L.length; i++) for (let j = 0; j < S.length; j++) if (at(near, i, j)) mk[i * S.length + j] = 1;
    const stepMin = Math.min(grid.long.step, grid.side.step), R = Math.max(L.length, S.length);
    const toMake = (i0, j0) => {
      const lo = L[i0], si = S[j0]; let b = 9;
      for (let r = 0; r <= R; r++) {
        if ((r - 1) * stepMin > b) break;
        for (let i = i0 - r; i <= i0 + r; i++) {
          if (i < 0 || i >= L.length) continue;
          const edgeRow = i === i0 - r || i === i0 + r;
          for (let j = j0 - r; j <= j0 + r; j += edgeRow ? 1 : 2 * r || 1) {
            if (j < 0 || j >= S.length || !mk[i * S.length + j]) continue;
            const q = Math.hypot(lo - L[i], si - S[j]); if (q < b) b = q;
          }
        }
      }
      return b;
    };
    cells = [];
    for (let i = 2; i < L.length - 2; i++) for (let j = 2; j < S.length - 2; j++) {
      let ok = true;
      for (const m of maps) { for (let di = -2; di <= 2 && ok; di++) for (let dj = -2; dj <= 2 && ok; dj++) if (+at(m, i + di, j + dj) !== want) ok = false; if (!ok) break; }
      if (ok) cells.push([i, j, made ? 0 : toMake(i, j)]);
    }
    cache.sets.set(key, cells);
  }
  for (const [i, j, tm] of cells) {
    if (!made && res === 'early' && L[i] > mu) continue;
    if (!made && res === 'late' && L[i] < mu) continue;
    if (!made && (L[i] > mu + 0.33 || Math.abs(S[j]) > 0.35)) continue;   // far-long or far-wide aims can bank in off the glass: misses stay clear
    const wt = made ? gaussW(L[i] - mu, sl) * gaussW(S[j], ss) : gaussW(tm, edge);
    if (wt < 1e-6) continue;
    cand.push([L[i], S[j]]); w.push(wt);
  }
  if (!cand.length) return null;
  let r = rng() * w.reduce((a, b) => a + b, 0), k = 0;
  while (k < w.length - 1 && (r -= w[k]) > 0) k++;
  const jit = () => (rng() - 0.5) * grid.long.step;     // stay inside the cell
  return { long: cand[k][0] + jit(), side: cand[k][1] + jit(), maps: maps.map(m => m.d + ' m ' + m.ang + '°') };
}
// Where a release spot sits in the measured frame, for any hoop and side of the court.
// hoop = { x, z, s }: returns { d, ang, sideSign } (multiply a planned side by sideSign).
function spotFrame(from, hoop) {
  const dx = from.x - hoop.x, dz = from.z - hoop.z, d = Math.hypot(dx, dz);
  const ang = Math.min(90, Math.atan2(Math.abs(dz), Math.max(1e-6, -dx * hoop.s)) * 180 / Math.PI);
  return { d, ang, sideSign: (dz >= 0 ? 1 : -1) * hoop.s };
}

/* ============================================================
   REPORT: the tables written to tools/calibration/tables.md
   ============================================================ */
function calibrationReport(data) {
  const { grid, tuning, maps } = data, mu0 = tuning.shotAimDepth;
  const pct = p => p === null ? '  —  ' : (p * 100).toFixed(0).padStart(3) + '%';
  const find = (d, ang, h) => maps.find(m => m.d === d && m.ang === ang && m.h === h);
  // spots past the sideline (court half width 7.5 m) are measured but not real shots
  const onCourt = (d, ang) => d * Math.sin(ang * Math.PI / 180) < 7.5;
  const dists = grid.dists, H = grid.heights[0];
  const row = cells => '| ' + cells.join(' | ') + ' |';
  const out = [];
  out.push('# Shot calibration tables', '',
    'Made by `npm run calibrate` on ' + data.made.slice(0, 10) + '. Every number here is measured from the game\'s real physics:',
    'one shot at every aim point on a ' + grid.long.step * 100 + ' cm grid from every spot, then exact sums over that make map.',
    'Re-run after changing anything that moves the ball in flight or off the rim.', '',
    'Tuning it was made with: release angles ' + tuning.shotAngleNear + '° near, ' + tuning.shotAngleFar + '° far, min entry ' + tuning.shotMinEntry + '°, max apex ' + tuning.shotMaxApex + ' m, spin ' + tuning.shotSpin + ' rad/s, drag ' + tuning.airDrag + ', rim bounce ' + tuning.rimBounce + ', rim grip ' + tuning.rimGrip + ', board bounce ' + tuning.boardBounce + ', aim depth ' + tuning.shotAimDepth + ' m.', '');

  out.push('## 1. What the current shot quality slider produces', '',
    'Straight-on jump shot (released ' + H + ' m high), meter bias 0, aim spread as in `basketAim()`: ' +
    '(1 - quality) x 32 cm long, 0.6 of that across. Quality 1 is a green release today; quality 0.7 is the default when there is no meter.', '');
  const qs = [1, 0.95, 0.9, 0.85, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0];
  out.push(row(['distance'].concat(qs.map(q => 'q ' + q))), row(['---'].concat(qs.map(() => '---:'))));
  for (const d of dists) { const m = find(d, 0, H); out.push(row([d + ' m'].concat(qs.map(q => { const s = spreadFromQuality(q); return pct(chanceFromMap(m, grid, s.long, s.side, mu0)); })))); }
  out.push('');

  out.push('## 2. Aim spread needed for a wanted make chance', '',
    'The inverse, which is what the stats model uses: for each distance, the long spread (cm, 1 standard deviation; across is 0.6 of it) that makes the target share of straight-on jump shots. In brackets, the shot quality that gives that spread in the current formula (negative means the slider cannot reach it today).', '');
  const targets = [0.95, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.05];
  out.push(row(['distance'].concat(targets.map(t => pct(t)))), row(['---'].concat(targets.map(() => '---:'))));
  for (const d of dists) {
    const m = find(d, 0, H);
    out.push(row([d + ' m'].concat(targets.map(t => { const s = spreadForChance(m, grid, t, mu0); return s === null ? '—' : (s * 100).toFixed(1) + ' (' + (1 - s / 0.32).toFixed(2) + ')'; }))));
  }
  out.push('');

  out.push('## 3. How forgiving the rim is from each spot', '',
    'The make region of the aim grid: its area, and the shortest and longest dead-straight aims (no side error) that still went in. Bigger = more forgiving. The make region is not always one piece: from straight on, aims far long can bank in off the glass, so the longest make can sit well past a gap of misses. "No makes" means the release solver cannot find a flight from there (a set shot released below the rim from 0.75 m), not that the rim is closed.', '');
  out.push(row(['spot'].concat(grid.heights.flatMap(h => grid.angles.map(a => a + '°, ' + h + ' m')))), row(['---'].concat(grid.heights.flatMap(h => grid.angles.map(() => '---:')))));
  for (const d of dists) out.push(row([d + ' m'].concat(grid.heights.flatMap(h => grid.angles.map(a => { if (!onCourt(d, a)) return 'off court'; const w = makeWindow(find(d, a, h), grid); return !w.areaCm2 ? 'no makes' : w.areaCm2.toFixed(0) + ' cm², ' + (w.from <= w.to ? (w.from * 100).toFixed(0) + ' to ' + (w.to * 100).toFixed(0) + ' cm' : 'only off-line'); })))));
  out.push('');

  out.push('## 4. Angle and release height at the default quality (0.7)', '',
    'Same spread from different spots. Angle 0 is straight on, 85 is nearly level with the rim (the corner three is about here). A set shot is released 2.4 m high.', '');
  out.push(row(['distance'].concat(grid.heights.flatMap(h => grid.angles.map(a => a + '°, ' + h + ' m')))), row(['---'].concat(grid.heights.flatMap(h => grid.angles.map(() => '---:')))));
  const s7 = spreadFromQuality(0.7);
  for (const d of dists) out.push(row([d + ' m'].concat(grid.heights.flatMap(h => grid.angles.map(a => onCourt(d, a) ? pct(chanceFromMap(find(d, a, h), grid, s7.long, s7.side, mu0)) : 'off court')))));
  out.push('');

  out.push('## 5. The model\'s chances, delivered through this map', '',
    'makeChance() for a 7 m three by three-point rating, and in brackets the long aim spread (cm) the 6.75 m straight-on map needs to deliver it. "Defender 2 m" is a green with a defender 2 m away at release.', '');
  const sits = [['open green', {}], ['defender 3 m', { defenderDist: 3 }], ['defender 2 m', { defenderDist: 2 }], ['defender 1 m', { defenderDist: 1 }], ['just off green, open', { meter: { result: 'late', bad: 0 } }], ['half off, open', { meter: { result: 'late', bad: 0.5 } }], ['worst, open', { meter: { result: 'late', bad: 1 } }]];
  const m675 = find(6.75, 0, H);
  out.push(row(['rating'].concat(sits.map(x => x[0]))), row(['---'].concat(sits.map(() => '---:'))));
  for (const r of [99, 85, 75, 60, 45]) out.push(row([String(r)].concat(sits.map(([, x]) => { const c = makeChance(Object.assign({ dist: 7, three: true, ratings: { three: r } }, x)).p, sp = spreadForChance(m675, grid, c, mu0); return pct(c) + ' (' + (sp === null ? '—' : (sp * 100).toFixed(1)) + ')'; }))));
  out.push('');
  return out.join('\n');
}

const api = { finishChance, FINISH_DEFAULTS, packBits, unpackBits, planAim, spotFrame, SHOT_MODEL_DEFAULTS, SHOT_ELITE, SHOT_FLUKE, eliteRow, shotStep, makeChance, explainChance, greenWindow, contestFromDistance, logit, fromLogit, spreadFromQuality, chanceFromMap, spreadForChance, makeWindow, calibrationReport };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : this);
