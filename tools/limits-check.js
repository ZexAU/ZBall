// limits-check.js: `npm run check:limits`. The real-limits rules of docs/physical-limits.md, in plain Node:
//   - src/limits.js is what data/reference/physical-limits.json gives (tools/gen-limits.js --check)
//   - the 99 principle: some body can reach 99 in every capped rating, and a taller body's ceiling is never higher
//   - 75 is still Balanced (7.0 m/s sprint, 4.6 m/s take-off)
//   - every preset except the labelled special (Unicorn) sits at or under the ceilings for its height
//   - the editor path (ratingSetRaw) cannot go above a ceiling, and a new height pulls a rating down to it
const { execFileSync } = require('child_process'), path = require('path');
const fs = require('fs'), vm = require('vm');
const { gameBuilds } = require('./physical-limits');
let failed = 0; const fail = m => { console.log('FAIL: ' + m); failed++; };
try { execFileSync('node', [path.join(__dirname, 'gen-limits.js'), '--check'], { stdio: 'pipe' }); } catch (e) { fail('src/limits.js is out of date: run node tools/gen-limits.js'); }
const sandbox = { console, localStorage: { getItem: () => null, setItem() {} } }; vm.createContext(sandbox);
for (const f of ['tuning', 'limits', 'ratings']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8'), sandbox, { filename: f });
const run = code => vm.runInContext(code, sandbox);
const ceil = (id, h) => run(`ratingCeiling(${JSON.stringify(id)}, ${h})`);
for (const id of ['speed', 'vertical']) {
  const heights = []; for (let h = 1.60; h <= 2.35; h += 0.05) heights.push(+h.toFixed(2));
  if (Math.max(...heights.map(h => ceil(id, h))) < 98.99) fail(id + ': no height reaches 99 (the 99 principle)');
  for (let i = 1; i < heights.length; i++) if (ceil(id, heights[i]) > ceil(id, heights[i - 1]) + 1e-9) fail(id + ': the ceiling rises with height at ' + heights[i] + ' m');
}
if (Math.abs(run('P.sprintSpeed = 7.0; ratingOf("speed")') - 75) > 1e-9 || Math.abs(run('P.jumpSpeed = 4.6; ratingOf("vertical")') - 75) > 1e-9) fail('Balanced is no longer 75 in speed and vertical');
if (Math.abs(run('RATINGS.speed.set(99); P.sprintSpeed') - 7.76) > 0.02) fail('speed 99 is not the record guard speed (7.76 m/s)');
for (const b of gameBuilds()) {
  if (b.defender || b.id === 'unicorn') continue;
  const r = run(`Object.assign(P, ${JSON.stringify({ plHeight: b.plHeight, sprintSpeed: b.sprintSpeed, jumpSpeed: b.jumpSpeed })}); [ratingOf('speed'), ratingOf('vertical')]`);
  for (const [i, id] of ['speed', 'vertical'].entries()) if (r[i] > ceil(id, b.plHeight) + 0.5) fail(b.id + ': ' + id + ' ' + r[i].toFixed(1) + ' is over its ceiling ' + ceil(id, b.plHeight).toFixed(1) + ' at ' + b.plHeight + ' m');
}
run('P.plHeight = 1.90; ratingSetRaw("speed", 99)');
const s99 = run('Math.round(ratingOf("speed"))'); if (s99 !== 99) fail('a 1.90 m body cannot set speed 99 (ceiling ' + ceil('speed', 1.9) + ')');
run('P.plHeight = 2.25; ratingSetRaw("speed", 99)');
const s225 = run('Math.round(ratingOf("speed"))'); if (s225 > Math.floor(ceil('speed', 2.25) + 1e-6)) fail('ratingSetRaw went past the 2.25 m ceiling: ' + s225);
run('P.plHeight = 1.90; RATINGS.speed.set(95); P.plHeight = 2.25'); const msg = run('ratingsClampToBody()');
if (!msg || run('Math.round(ratingOf("speed"))') > Math.floor(ceil('speed', 2.25) + 1e-6)) fail('a new height did not pull speed down to its ceiling');
console.log(failed ? 'limits check FAILED: ' + failed : 'limits check passed (speed ceiling ' + ceil('speed', 1.9).toFixed(0) + ' at 1.90 m, ' + ceil('speed', 2.25).toFixed(0) + ' at 2.25 m; vertical ' + ceil('vertical', 2.25).toFixed(0) + ' at 2.25 m)');
process.exit(failed ? 1 : 0);
