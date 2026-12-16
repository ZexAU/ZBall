// bot-dunk-count.js: M7 (mediator/TASKS.md). Plays 1v1 half-court bot games and counts, per build, the bots' dunk decisions and
// what each became, read from the session log:
//   decision  "<Home|Away> bot: dunk ..."                              (src/bot.js startShot)
//   dunk      "Dunk (R2 held) ..."                                     (src/finishing.js, the finish as made)
//   laid up   "Layup (R2 held, but this body cannot dunk from here: laid up) ..."
//   jump shot "SHOT ... Stick mode: Jump shot" (no finish: at the press the body could neither dunk nor lay it up from there)
//   other     anything else before that bot's next decision (the gather broken, a foul, a turnover ...)
// Each decision is paired with the first FINISH line after it and before that bot's next shot decision.
//
//   node tools/bot-dunk-count.js                          the M7 set: balanced, slasher, big at 1.90 m... as built; balanced at 1.50 and 2.40 m; seeds 1 to 5
//   node tools/bot-dunk-count.js --set botDunkAsk=1       the same with any tuning value set (repeat --set)
//   node tools/bot-dunk-count.js --builds big --seeds 1,2 --minutes 10 --json out.json
//   --why    also log, at the press, why R2 held did not give a dunk (M9): finishFor is wrapped in each game to add one log line
//            "M9WHY <reason>"; nothing else changes. Reasons: no-finish (not grounded, a shot pending, ball not in hand), no-window
//            (this body cannot get over the rim from anywhere), too-far (the window's far edge is more than a run-in away), and for
//            the fallback: layup, or jump shot because out of layup range / too slow toward the rim. "r2-off" when R2 was not held
//            (with whether the body could have dunked); "released R2 at the re-check" when the bot let go of it itself (M9).
//
// Builds: a preset from PLAYER_PRESETS (src/menu.js) for the home side, optionally at another height ("balanced@1.50"): wingspan =
// height + 0.08, weight by weightAtHeight, ratings pulled to the new ceilings (as the game menu does). The away side is the same in
// every run: the game's default opponent (rolesInit, src/rules.js: Balanced ratings on the defender's 1.98 m body).
'use strict';
const fs = require('fs');
const { runMatch } = require('../sim/match');
const { Sim } = require('../sim/sim');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const sets = {}; process.argv.forEach((a, i) => { if (a === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });
const BUILDS = arg('--builds', 'balanced,slasher,big,balanced@1.50,balanced@2.40').split(',');
const WHY = process.argv.includes('--why');
const SEEDS = arg('--seeds', '1,2,3,4,5').split(',').map(Number), MINUTES = +arg('--minutes', 10);

async function buildSettings(spec) {
  const [name, h] = spec.split('@');
  const sim = await Sim.create({ seed: 1, settings: {}, log: false });
  const code = `(function () { Object.assign(P, PLAYER_PRESETS[${JSON.stringify(name)}]); delete P.label;
    ${h ? `P.plWeight = Math.round(weightAtHeight(P.plWeight, P.plHeight, ${+h})); P.plHeight = ${+h}; P.plWingspan = +(${+h} + 0.08).toFixed(2); ratingsClampToBody();` : ''}
    return JSON.stringify(pickBuild()); })()`;
  return JSON.parse(sim.run(code));
}
function count(logText) {
  const lines = logText.split('\n'), out = {};
  const side = n => out[n] || (out[n] = { decisions: 0, dunk: 0, laidUp: 0, jumpShot: 0, other: 0 });
  let open = null;   // { who } waiting for its finish line
  const close = kind => { if (open) { side(open.who)[kind]++; if (open.why && kind !== 'dunk') { const k = open.who + ' | ' + kind + ' | ' + open.why; whys[k] = (whys[k] || 0) + 1; } open = null; } };
  const whys = out.__whys = {};
  for (const l of lines) {
    if (open && /bot: lets go of R2 before the press/.test(l)) { open.released = true; continue; }
    const y = /M9WHY\s+(.*)$/.exec(l); if (y && open) { open.why = (open.released ? 'released R2 at the re-check; ' : '') + y[1].replace(/\((\d|-)[^)]*\)/g, '').replace(/\s+/g, ' ').trim(); continue; }
    const d = /\b(Home|Away) bot: (dunk|layup|three|two)\b/.exec(l);
    if (d) { close('other'); if (d[2] === 'dunk') { open = { who: d[1] }; side(d[1]).decisions++; } continue; }
    if (/FINISH\s+Dunk \(R2 held\)/.test(l)) { close('dunk'); continue; }
    if (/FINISH\s+Layup \(R2 held, but this body cannot dunk from here: laid up\)/.test(l)) { close('laidUp'); continue; }
    if (/FINISH\s+Layup \(no R2/.test(l)) { close('other'); continue; }
    if (/SHOT\s+Stick mode: Jump shot/.test(l)) { close('jumpShot'); continue; }
  }
  close('other');
  return out;
}
const WHY_SRC = `(function () { const f0 = finishFor; finishFor = function () {
  const r = f0(); if (r === 'dunk') return r;
  let why;
  const ok = !P.finishOn || !pl.grounded || ctl.pending || (ctl.state !== 'held' && ctl.state !== 'dribble') ? null : approach();
  const fall = a => { const left = a.rimDist - finishGatherTravel(a); return r === 'layup' ? ' -> layup' : left > P.layupRange ? ' -> jump shot: out of layup range' : ' -> jump shot: too slow toward the rim'; };
  if (!frameInput.sprint) why = 'r2-off' + (ok ? (botBodyCanDunk() ? ' (the body could have dunked)' : ' (the body could not dunk)') + fall(ok) : ' -> no finish: ' + (!pl.grounded ? 'in the air' : 'ball ' + ctl.state));
  else if (!P.finishOn || !pl.grounded || ctl.pending || (ctl.state !== 'held' && ctl.state !== 'dribble')) why = 'no-finish: ' + (!pl.grounded ? 'in the air' : ctl.pending ? 'a ' + (ctl.pending.kind || 'move') + ' already pending' : 'ball ' + ctl.state);
  else { const a = approach(), left = a.rimDist - finishGatherTravel(a), w = dunkWindowFor(a);
    why = !w.ok ? 'no-window' : 'too-far (' + (left - w.far).toFixed(2) + ' m past the far edge, run-in ' + (Math.max(0, a.closing) * P.finRunIn).toFixed(2) + ')';
    why += r === 'layup' ? ' -> layup' : left > P.layupRange ? ' -> jump shot: out of layup range (' + left.toFixed(2) + ' m)' : ' -> jump shot: too slow toward the rim (' + a.closing.toFixed(2) + ' m/s)'; }
  log('M9WHY', why); return r; }; })()`;
if (WHY) { const c0 = Sim.create; Sim.create = async function (...a) { const s = await c0.apply(this, a); s.run(WHY_SRC); return s; }; }
const WHYS = {};
(async () => {
  const rows = [];
  for (const spec of BUILDS) {
    const build = await buildSettings(spec);
    for (const seed of SEEDS) {
      const r = await runMatch({ seed, minutes: MINUTES, rules: 'half', defender: true, settings: { ...build, ...sets }, keepLog: true, logMax: 1e7, record: false });
      const c = count(r.log); for (const k in c.__whys) { const kk = spec + ' | ' + k; WHYS[kk] = (WHYS[kk] || 0) + c.__whys[k]; } delete c.__whys;
      for (const who of ['Home', 'Away']) { const s = c[who] || { decisions: 0, dunk: 0, laidUp: 0, jumpShot: 0, other: 0 }; rows.push({ build: spec, seed, who, ...s, h: build.plHeight, dunkRating: build.rateDunk }); }
      process.stderr.write('.');
    }
  }
  process.stderr.write('\n');
  console.log('settings: ' + (Object.keys(sets).length ? JSON.stringify(sets) : 'defaults') + ', 1v1 half court, ' + MINUTES + ' min, seeds ' + SEEDS.join(','));
  console.log('build            side  seed  decisions  dunk  laid-up  jump-shot  other');
  for (const r of rows) console.log([r.build.padEnd(16), r.who.padEnd(5), String(r.seed).padStart(4), String(r.decisions).padStart(10), String(r.dunk).padStart(5), String(r.laidUp).padStart(8), String(r.jumpShot).padStart(10), String(r.other).padStart(6)].join(' '));
  console.log('\nper build (home side), over the seeds: decisions, dunks, laid up, jump shots, other; dunks per game mean and spread (max - min)');
  for (const spec of BUILDS) {
    const R = rows.filter(r => r.build === spec && r.who === 'Home'), dk = R.map(r => r.dunk), sum = k => R.reduce((a, r) => a + r[k], 0);
    console.log(spec.padEnd(16) + ' decisions ' + sum('decisions') + ', dunk ' + sum('dunk') + ', laid up ' + sum('laidUp') + ', jump shot ' + sum('jumpShot') + ', other ' + sum('other') + '; dunks/game mean ' + (sum('dunk') / R.length).toFixed(2) + ', spread ' + (Math.max(...dk) - Math.min(...dk)) + ' (' + dk.join(' ') + ')');
  }
  const A = rows.filter(r => r.who === 'Away'), sa = k => A.reduce((a, r) => a + r[k], 0);
  console.log('away side (default opponent), all runs: decisions ' + sa('decisions') + ', dunk ' + sa('dunk') + ', laid up ' + sa('laidUp') + ', jump shot ' + sa('jumpShot') + ', other ' + sa('other'));
  if (WHY) { console.log('\nwhy a dunk decision did not end as a dunk (build | side | outcome | reason at the press): count'); for (const k of Object.keys(WHYS).sort()) console.log('  ' + k + ': ' + WHYS[k]); }
  const json = arg('--json'); if (json) fs.writeFileSync(json, JSON.stringify(rows, null, 1));
})();
