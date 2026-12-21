// ratings.js: your player's ratings, grouped into categories, and the build budget that prices them (issue #96).
//
// RATINGS. Every rating is 0-99 with 75 as competent. Skills (shooting, finishing, handling, block) are stored as they
// are (rateThree, ...). Athletic ratings are a 0-99 face on a physical value: speed sets your sprint and jog speeds,
// quickness your acceleration and braking, vertical your take-off speed. Height and wingspan stay in metres (a body is
// not "better" or "worse"), and so does weight in kg, but they are priced on the same scale. Strength is a plain 0-99
// rating (60 is average) and is not taxed by height.
//
// THE BUDGET. A build's overall is what its ratings cost: each rating costs  weight x ((rating - free) / 74) ^ curve,
// so points under `costFree` are free and each point costs more than the one before. The weights come from what each
// rating is worth in play: points per possession gained, measured in the headless sim (tools/rating-value.js), so a
// three-point point costs more than a free-throw point. Taller bodies pay more for athleticism (costBodyTrade).
// All of it is tunable in the panel (Build budget). buildCap is a soft cap for your own player: the game menu lets you raise
// ratings past it (the overall shows as over the cap), and a preset over it (Unicorn) is a special. Nothing else gets that
// freedom: bots and presets are built to the cap. buildCap 0 = no cap line at all.
//
// ADDING A RATING: add it to RATINGS (key or get/set, a weight key in DEFAULTS), list it in a category's subs, and give
// it a row in the game menu's Player tab through ratingRow() (src/menu.js). It is priced from then on.
'use strict';

// THE 99 PRINCIPLE AND HEIGHT CEILINGS (docs/physical-limits.md, src/limits.js). 75 is Balanced (7.0 m/s sprint, 4.6 m/s take-off) and 99 is
// the best any body can be: the fastest guard ever timed (SPEED99) and the record vertical (TAKEOFF99, as a dunk jump, 0.65 x the jump + the run-up lift).
// A rating means the same at every height; height only lowers how high a rating can go (ratingCeiling), so a tall body cannot reach 99 speed.
// Quickness (brief 4): 75 is the typical drafted lane agility (Balanced, 11.12 s at 1.90 m) and 99 the modern record (9.97 s); the rating is linear in lane time.
// Strength (brief 4): 60 (average) is the typical 10 bench reps at 185 lb and 99 is 26.5 reps, linear in the Epley one-rep max. Reaction time is not height dependent, so it is not capped.
const LANE75 = limitLaneTypical(1.90), LANE_PER_PT = (LANE75 - limitLaneBest(1.90)) / 24;   // s per quickness point
const RM60 = limitOneRM(LIMIT_BENCH.bar.repsAtStrength60), RM_PER_PT = (limitOneRM(LIMIT_BENCH.bar.repsAtStrength99) - RM60) / 39;   // kg of one-rep max per strength point
const SPEED99 = limitSpeedFor(LIMIT_REC_S, 38), TAKEOFF99 = Math.sqrt(2 * DEFAULTS.gravity * (LIMIT_REC_V - DEFAULTS.dunkRunLift) / DEFAULTS.dunkJumpScale);
const SPEED_PTS = 24 / (SPEED99 - 7.0), VERT_PTS = 24 / (TAKEOFF99 - 4.6);   // rating points per m/s
const JOG_SHARE = 4.5 / 7.0;   // jog speed as a share of sprint speed (Balanced's), so speed moves both together
// Each rating: label, the weight key that prices it, and how to read and write it on P. `get`/`set` when it is a face
// on a physical value; `face` and `unit` say how to show the physical value.
const RATINGS = {
  mid:      { label: 'Mid-range',       w: 'costMid',      key: 'rateMid' },
  three:    { label: 'Three-pointers',  w: 'costThree',    key: 'rateThree' },
  free:     { label: 'Free throws',     w: 'costFree',     key: 'rateFree' },
  close:    { label: 'Close shots and layups', w: 'costClose', key: 'rateClose' },
  dunk:     { label: 'Dunking',         w: 'costDunk',     key: 'rateDunk' },
  handle:   { label: 'Ball handling',   w: 'costHandle',   key: 'rateHandle' },
  block:    { label: 'Block',           w: 'costBlock',    key: 'rateBlock' },
  perim:    { label: 'Perimeter defence', w: 'costPerim', key: 'ratePerim' },
  rebound:  { label: 'Rebounding',      w: 'costRebound',  key: 'rateRebound' },
  strength: { label: 'Strength',        w: 'costStrength', key: 'rateStrength', capped: true },
  // body: the price scale runs from 1.75 m (free) to 2.25 m (99); wingspan is priced by how much longer than you are tall it is
  height:   { label: 'Height',          w: 'costHeight',   body: true, get: () => 25 + (P.plHeight - 1.75) / 0.5 * 74 },
  wingspan: { label: 'Wingspan',        w: 'costWingspan', body: true, get: () => 25 + (P.plWingspan - P.plHeight + 0.05) / 0.25 * 74 },
  weight:   { label: 'Weight',          w: 'costWeight',   body: true, get: () => 25 + (P.plWeight - 80) / 50 * 74 },   // 80 kg free, 130 kg at 99
  // athleticism: Balanced is 75 on each (7.0 m/s sprint, 38 m/s² acceleration, 4.6 m/s take-off)
  speed:    { label: 'Speed',           w: 'costSpeed',    athletic: true, get: () => 75 + (P.sprintSpeed - 7.0) * SPEED_PTS, capped: true,
    set: r => { P.sprintSpeed = +(7.0 + (r - 75) / SPEED_PTS).toFixed(2); P.jogSpeed = +(P.sprintSpeed * JOG_SHARE).toFixed(1); }, face: () => P.sprintSpeed.toFixed(1) + ' m/s' },
  quick:    { label: 'Quickness',       w: 'costQuick',    athletic: true, get: () => 75 + (P.accel - 38) * 2.4, capped: true,
    set: r => { P.accel = +(38 + (r - 75) / 2.4).toFixed(2); P.decel = Math.round(P.accel * DEFAULTS.decel / DEFAULTS.accel); }, face: () => Math.round(P.accel) + ' m/s²' },
  vertical: { label: 'Vertical',        w: 'costVertical', athletic: true, get: () => 75 + (P.jumpSpeed - 4.6) * VERT_PTS, capped: true,
    set: r => { P.jumpSpeed = +(4.6 + (r - 75) / VERT_PTS).toFixed(3); }, face: () => Math.round(P.jumpSpeed ** 2 / (2 * P.gravity) * 100) + ' cm' },
};
// Categories, each split into sub-groups (a sub-group with no label is shown without a heading). Add one anywhere.
const RATING_CATS = [
  { key: 'shooting',   label: 'Shooting',   desc: 'Jump shots by range, and free throws.', subs: [{ ids: ['three', 'mid', 'free'] }] },
  { key: 'finishing',  label: 'Finishing',  desc: 'Scoring at the rim: layups, close shots and dunks.', subs: [{ ids: ['close', 'dunk'] }] },
  { key: 'playmaking', label: 'Playmaking', desc: 'Running the offence with the ball in your hands.', subs: [{ ids: ['handle'] }] },
  { key: 'defence',    label: 'Defence',    desc: 'Guarding the other team. Your height and wingspan defend too.', subs: [{ ids: ['perim', 'block', 'rebound'] }] },
  { key: 'physicals',  label: 'Physicals',  desc: 'Your body and your athleticism. The taller you are, the more athleticism costs.', subs: [{ label: 'Body', ids: ['height', 'wingspan', 'weight'] }, { label: 'Athleticism', ids: ['speed', 'quick', 'vertical', 'strength'] }] },
];
// The P keys a build is made of (to undo a refused change, and to match presets)
const BUILD_KEYS = ['plHeight', 'plWingspan', 'plWeight', 'rateStrength', 'rateClose', 'rateMid', 'rateThree', 'rateFree', 'rateDunk', 'rateHandle', 'rateBlock', 'ratePerim', 'rateRebound', 'jogSpeed', 'sprintSpeed', 'jumpSpeed', 'accel', 'decel'];

const ratingOf = id => { const R = RATINGS[id]; return R.get ? R.get() : P[R.key]; };
// The highest rating a body of height h can have (99 for a rating with no height limit). Speed: the 3/4 court record moved along the height trend;
// vertical: the record dunk jump the same way. Both read at the standard quickness (38), so a rating is the same number at every build.
// Quickness: the lane agility record by height (limitLaneBest); strength: the best bench reps by height (limitRepsCeiling).
// The ceiling sliders (ceilScale*, M3) multiply how far the data's ceiling sits below 99 at this height: 1 is the data, 0 is no limit,
// 2 twice as strict. A body whose data ceiling is 99 or more (the best-suited heights) keeps 99 at any scale. The result stays in 0..99.
const CEIL_SCALE = { speed: 'ceilScaleSpeed', quick: 'ceilScaleQuick', vertical: 'ceilScaleVertical', strength: 'ceilScaleStrength' };
function ratingCeilingData(id, h) {
  if (id === 'speed') return 75 + (limitSpeedFor(limitCapSprint(h), 38) - 7.0) * SPEED_PTS;
  if (id === 'vertical') return 75 + (Math.sqrt(2 * DEFAULTS.gravity * (limitCapVertical(h) - DEFAULTS.dunkRunLift) / DEFAULTS.dunkJumpScale) - 4.6) * VERT_PTS;
  if (id === 'quick') return 75 + (LANE75 - limitLaneBest(h)) / LANE_PER_PT;
  if (id === 'strength') return 60 + (limitOneRM(limitRepsCeiling(h)) - RM60) / RM_PER_PT;
  return 99;
}
function ratingCeiling(id, h = P.plHeight) {
  const c = Math.min(99, ratingCeilingData(id, h)), k = CEIL_SCALE[id] ? P[CEIL_SCALE[id]] : 1;
  return k === 1 ? c : Math.max(0, 99 - k * (99 - c));
}
const ratingWrite = (id, r) => { const R = RATINGS[id]; if (R.set) R.set(r); else P[R.key] = r; };
function ratingSetRaw(id, r) { const R = RATINGS[id]; if (R.capped) r = Math.min(r, Math.floor(ratingCeiling(id) + 1e-6)); ratingWrite(id, r); }
// A body's weight after a change of height: the typical mass for the height (BMI 24.5 up to 1.95 m, rising to 26 at 2.25 m; brief 4) scales it, so a build keeps its own build.
const weightAtHeight = (w, h0, h1) => w * limitMassTypical(h1) / limitMassTypical(h0);
// A new height can lower the ceilings: bring any rating that is now over one down to it. Returns what it changed, as text (empty when nothing).
function ratingsClampToBody() {
  const out = [];
  for (const id of Object.keys(RATINGS)) if (RATINGS[id].capped) { const c = Math.floor(ratingCeiling(id) + 1e-6); if (Math.round(ratingOf(id)) > c) { out.push(RATINGS[id].label + ' ' + Math.round(ratingOf(id)) + ' to ' + c); ratingWrite(id, c); } }
  return out.join(', ');
}
// What a rating costs at r (the body multiplier included for athleticism).
function ratingCost(id, r, Q = P) {
  const R = RATINGS[id], x = Math.max(0, r - Q.costFreeBelow) / (99 - Q.costFreeBelow);
  const body = R.athletic ? Math.max(0.25, 1 + Q.costBodyTrade * (Q.plHeight - 1.90) / 0.30) : 1;
  return (Q[R.w] || 0) * Math.pow(x, Q.costCurve) * body;
}
// The overall and what each rating and category costs now.
function buildOverall() {
  const cost = {}, cats = {}; let total = 0;
  for (const c of RATING_CATS) { cats[c.key] = 0; for (const s of c.subs) for (const id of s.ids) { const v = ratingCost(id, ratingOf(id)); cost[id] = v; cats[c.key] += v; total += v; } }
  return { overall: Math.round(total), exact: total, cost, cats };
}
const buildCapOn = () => P.buildCap > 0;
const buildOverCap = () => buildCapOn() && buildOverall().exact > P.buildCap + 0.5;
// Change a build value through fn (any change: a rating, height, a preset). The cap is soft for the player's own build:
// the change always goes through, and the overall shows as over the cap (buildOverCap).
function buildTry(fn) {
  fn();
  return true;
}
const pickBuild = () => Object.fromEntries(BUILD_KEYS.map(k => [k, P[k]]));
// How many points short of the cap a build is (negative: over it).
const buildRoom = () => P.buildCap - buildOverall().exact;
