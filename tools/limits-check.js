// limits-check.js: `npm run check:limits`. The real-limits rules of docs/physical-limits.md, in plain Node:
//   - src/limits.js is what data/reference/physical-limits.json gives (tools/gen-limits.js --check)
//   - the 99 principle: some body can reach 99 in every capped rating, and a taller body's ceiling is never higher
//   - 75 is still Balanced (7.0 m/s sprint, 4.6 m/s take-off)
//   - every preset except the labelled special (Unicorn) sits at or under the ceilings for its height
//   - the editor path (ratingSetRaw) cannot go above a ceiling, and a new height pulls a rating down to it
//   - brief 4: quickness (lane agility) and strength (bench reps) ceilings by height, Balanced is 75 / 60, a guard-height body reaches 99
//     in speed, vertical and quickness, a best-suited-height body in strength, and every brief-4 number carries a source, a brief section and a mark
const { execFileSync } = require('child_process'), path = require('path');
const fs = require('fs'), vm = require('vm');
const { gameBuilds, REF } = require('./physical-limits');
let failed = 0; const fail = m => { console.log('FAIL: ' + m); failed++; };
try { execFileSync('node', [path.join(__dirname, 'gen-limits.js'), '--check'], { stdio: 'pipe' }); } catch (e) { fail('src/limits.js is out of date: run node tools/gen-limits.js'); }
const sandbox = { console, localStorage: { getItem: () => null, setItem() {} } }; vm.createContext(sandbox);
for (const f of ['tuning', 'limits', 'ratings']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8'), sandbox, { filename: f });
const run = code => vm.runInContext(code, sandbox);
const ceil = (id, h) => run(`ratingCeiling(${JSON.stringify(id)}, ${h})`);
const heights = []; for (let h = 1.60; h <= 2.35; h += 0.05) heights.push(+h.toFixed(2));
for (const id of ['speed', 'vertical', 'quick', 'strength']) {
  if (Math.max(...heights.map(h => ceil(id, h))) < 98.99) fail(id + ': no height reaches 99 (the 99 principle)');
  // speed and vertical never rise with height; quickness and strength rise to a best height (quickness 1.80 m, strength 1.95 to 2.05 m) and then fall
  const peak = id === 'quick' ? 1.80 : id === 'strength' ? 1.95 : 0;
  for (let i = 1; i < heights.length; i++) { const up = ceil(id, heights[i]) > ceil(id, heights[i - 1]) + 1e-9, down = ceil(id, heights[i]) < ceil(id, heights[i - 1]) - 1e-9;
    if (heights[i] <= peak + 1e-9 ? down : up) fail(id + ': the ceiling ' + (up ? 'rises' : 'falls') + ' with height at ' + heights[i] + ' m'); }
}
for (const id of ['speed', 'vertical', 'quick']) if (ceil(id, 1.90) < 98.99) fail('a guard-height body (1.90 m) cannot reach 99 in ' + id + ' (ceiling ' + ceil(id, 1.90).toFixed(1) + ')');
for (const h of [1.95, 2.0, 2.05]) if (ceil('strength', h) < 98.99) fail('a ' + h + ' m body cannot reach strength 99 (ceiling ' + ceil('strength', h).toFixed(1) + ')');
if (Math.abs(run('P.accel = 38; ratingOf("quick")') - 75) > 1e-9) fail('Balanced quickness is no longer 75');
if (Math.abs(run('P.rateStrength = 60; ratingOf("strength")') - 60) > 1e-9) fail('Balanced strength is no longer 60');
if (Math.abs(run('limitLaneTypical(1.90)') - 11.124) > 0.01 || Math.abs(run('limitLaneBest(1.90)') - 9.97) > 1e-9) fail('lane agility typical or record is off the brief (11.12 s typical at 1.90 m, 9.97 s record)');
if (Math.abs(run('limitRepsCeiling(2.0)') - 26.5) > 1e-9 || run('limitRepsCeiling(2.15)') > 20.01 || run('limitRepsCeiling(1.75)') > 13.01) fail('bench reps by height are off the brief (about 26 to 27 at 2.0 m, about 20 at 2.15 m, 13 at 1.75 m)');
for (const [h, kg] of [[1.75, 75], [1.85, 84], [1.95, 93], [2.05, 106], [2.15, 119], [2.25, 132]]) if (Math.abs(run(`limitMassTypical(${h})`) - kg) > 1.5) fail('typical mass at ' + h + ' m is not the brief\'s ' + kg + ' kg');
if (Math.abs(run('limitReach(2.267, 2.496)') - 3.0445) > 0.002) fail('limitReach is not the brief\'s regression (Tacko Fall: 304.5 cm by the formula; the brief\'s own check line says 309 against a measured 311, which its formula does not give)');
if (Math.abs(run('weightAtHeight(95, 1.90, 1.80)') - 95 * (1.8 / 1.9) ** 2) > 1e-9) fail('below 1.95 m a height change must keep BMI (weight x height squared)');
// every brief-4 number carries a source, a brief section and a mark; the spec names each one
const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'reference', 'sources.json'), 'utf8')), DOC = fs.readFileSync(path.join(__dirname, '..', 'docs', 'physical-limits.md'), 'utf8');
for (const [k, e] of Object.entries(REF.brief4)) { if (k[0] === '_') continue;
  if (!SRC[e.source]) fail('brief4.' + k + ': source ' + e.source + ' is not in sources.json'); if (!e.section) fail('brief4.' + k + ': no brief section'); if (!['data', 'DS', 'Est'].includes(e.mark)) fail('brief4.' + k + ': mark must be data, DS or Est');
  if (!DOC.includes('`' + k + '`')) fail('docs/physical-limits.md does not list brief4.' + k); }
if (Math.abs(run('P.sprintSpeed = 7.0; ratingOf("speed")') - 75) > 1e-9 || Math.abs(run('P.jumpSpeed = 4.6; ratingOf("vertical")') - 75) > 1e-9) fail('Balanced is no longer 75 in speed and vertical');
if (Math.abs(run('RATINGS.speed.set(99); P.sprintSpeed') - 7.76) > 0.02) fail('speed 99 is not the record guard speed (7.76 m/s)');
for (const b of gameBuilds()) {
  if (b.defender || b.id === 'unicorn') continue;
  const r = run(`Object.assign(P, ${JSON.stringify({ plHeight: b.plHeight, sprintSpeed: b.sprintSpeed, jumpSpeed: b.jumpSpeed })}); [ratingOf('speed'), ratingOf('vertical')]`);
  for (const [i, id] of ['speed', 'vertical'].entries()) if (r[i] > ceil(id, b.plHeight) + 0.5) fail(b.id + ': ' + id + ' ' + r[i].toFixed(1) + ' is over its ceiling ' + ceil(id, b.plHeight).toFixed(1) + ' at ' + b.plHeight + ' m');
}
for (const b of gameBuilds()) {   // quickness and strength: every build, Unicorn included (it is a special only in its overall and its speed)
  const r = run(`Object.assign(P, ${JSON.stringify({ plHeight: b.plHeight, accel: b.accel == null ? 38 : b.accel, rateStrength: b.rateStrength })}); [ratingOf('quick'), ratingOf('strength')]`);
  for (const [i, id] of ['quick', 'strength'].entries()) if (!(id === 'quick' && b.defender) && r[i] > ceil(id, b.plHeight) + 0.5) fail(b.id + ': ' + id + ' ' + r[i].toFixed(1) + ' is over its ceiling ' + ceil(id, b.plHeight).toFixed(1) + ' at ' + b.plHeight + ' m');
  const w = run(`limitReach(${b.plHeight}, ${b.plWingspan})`) - (0.5 * b.plHeight + 0.79 * b.plWingspan); if (Math.abs(w) > 0.06) fail(b.id + ': the game\'s reach is ' + (w * 100).toFixed(1) + ' cm from the brief\'s regression');
}
run('P.plHeight = 1.90; ratingSetRaw("speed", 99)');
const s99 = run('Math.round(ratingOf("speed"))'); if (s99 !== 99) fail('a 1.90 m body cannot set speed 99 (ceiling ' + ceil('speed', 1.9) + ')');
run('P.plHeight = 2.25; ratingSetRaw("speed", 99)');
const s225 = run('Math.round(ratingOf("speed"))'); if (s225 > Math.floor(ceil('speed', 2.25) + 1e-6)) fail('ratingSetRaw went past the 2.25 m ceiling: ' + s225);
run('P.plHeight = 1.90; RATINGS.speed.set(95); P.plHeight = 2.25'); const msg = run('ratingsClampToBody()');
for (const [id, set] of [['quick', 'P.plHeight = 2.25; ratingSetRaw("quick", 99)'], ['strength', 'P.plHeight = 1.75; ratingSetRaw("strength", 99)']]) {
  run(set); const got = run(`Math.round(ratingOf(${JSON.stringify(id)}))`), h = run('P.plHeight'); if (got > Math.floor(ceil(id, h) + 1e-6)) fail('ratingSetRaw went past the ' + h + ' m ' + id + ' ceiling: ' + got);
  run(`P.plHeight = 1.95; ratingSetRaw(${JSON.stringify(id)}, 95); P.plHeight = ${h}`); const m2 = run('ratingsClampToBody()');
  if (!m2 || run(`Math.round(ratingOf(${JSON.stringify(id)}))`) > Math.floor(ceil(id, h) + 1e-6)) fail('a new height did not pull ' + id + ' down to its ceiling');
}
run('P.plHeight = 2.25');
if (!msg || run('Math.round(ratingOf("speed"))') > Math.floor(ceil('speed', 2.25) + 1e-6)) fail('a new height did not pull speed down to its ceiling');
console.log(failed ? 'limits check FAILED: ' + failed : 'limits check passed (speed ceiling ' + ceil('speed', 1.9).toFixed(0) + ' at 1.90 m, ' + ceil('speed', 2.25).toFixed(0) + ' at 2.25 m; vertical ' + ceil('vertical', 2.25).toFixed(0) + ' at 2.25 m; quickness ' + ceil('quick', 1.9).toFixed(0) + ' / ' + ceil('quick', 2.25).toFixed(0) + '; strength ' + ceil('strength', 1.9).toFixed(0) + ' at 1.90 m, ' + ceil('strength', 2.0).toFixed(0) + ' at 2.00 m, ' + ceil('strength', 1.75).toFixed(0) + ' at 1.75 m)');
process.exit(failed ? 1 : 0);
