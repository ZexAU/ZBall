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
// All of it is tunable in the panel (Build budget). With the cap on (buildCap), the game menu will not raise a rating
// past the cap; lowering is always allowed. A preset over the cap (Unicorn) is a special: you can pick it, but not
// raise anything on it.
//
// ADDING A RATING: add it to RATINGS (key or get/set, a weight key in DEFAULTS), list it in a category's subs, and give
// it a row in the game menu's Player tab through ratingRow() (src/menu.js). It is priced from then on.
'use strict';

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
  strength: { label: 'Strength',        w: 'costStrength', key: 'rateStrength' },
  // body: the price scale runs from 1.75 m (free) to 2.25 m (99); wingspan is priced by how much longer than you are tall it is
  height:   { label: 'Height',          w: 'costHeight',   body: true, get: () => 25 + (P.plHeight - 1.75) / 0.5 * 74 },
  wingspan: { label: 'Wingspan',        w: 'costWingspan', body: true, get: () => 25 + (P.plWingspan - P.plHeight + 0.05) / 0.25 * 74 },
  weight:   { label: 'Weight',          w: 'costWeight',   body: true, get: () => 25 + (P.plWeight - 80) / 50 * 74 },   // 80 kg free, 130 kg at 99
  // athleticism: Balanced is 75 on each (7.0 m/s sprint, 38 m/s² acceleration, 4.6 m/s take-off)
  speed:    { label: 'Speed',           w: 'costSpeed',    athletic: true, get: () => 75 + (P.sprintSpeed - 7.0) * 20,
    set: r => { P.sprintSpeed = +(7.0 + (r - 75) / 20).toFixed(2); P.jogSpeed = +(P.sprintSpeed * JOG_SHARE).toFixed(1); }, face: () => P.sprintSpeed.toFixed(1) + ' m/s' },
  quick:    { label: 'Quickness',       w: 'costQuick',    athletic: true, get: () => 75 + (P.accel - 38) * 2.4,
    set: r => { P.accel = +(38 + (r - 75) / 2.4).toFixed(2); P.decel = Math.round(P.accel * DEFAULTS.decel / DEFAULTS.accel); }, face: () => Math.round(P.accel) + ' m/s²' },
  vertical: { label: 'Vertical',        w: 'costVertical', athletic: true, get: () => 75 + (P.jumpSpeed - 4.6) * 40,
    set: r => { P.jumpSpeed = +(4.6 + (r - 75) / 40).toFixed(3); }, face: () => Math.round(P.jumpSpeed ** 2 / (2 * P.gravity) * 100) + ' cm' },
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
function ratingSetRaw(id, r) { const R = RATINGS[id]; if (R.set) R.set(r); else P[R.key] = r; }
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
// Change a build value through fn (any change: a rating, height, a preset). With the cap on, a change that raises the
// overall above the cap is undone and refused; returns false then. Lowering is always allowed, even over the cap.
function buildTry(fn) {
  const before = pickBuild(), was = buildOverall().exact;
  fn();
  const now = buildOverall().exact;
  if (buildCapOn() && now > was + 1e-9 && now > P.buildCap + 0.5) {
    Object.assign(P, before);
    if (typeof applyPlayerSize === 'function') applyPlayerSize();
    return false;
  }
  return true;
}
const pickBuild = () => Object.fromEntries(BUILD_KEYS.map(k => [k, P[k]]));
// How many points short of the cap a build is (negative: over it).
const buildRoom = () => P.buildCap - buildOverall().exact;
