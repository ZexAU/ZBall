// report.js: turns tools/footskate/last-run.json (from tools/footskate.js) into the markdown tables of docs/research/foot-skate.md.
//   node tools/footskate/report.js [last-run.json]
'use strict';
const fs = require('fs'), path = require('path');
const { stats } = require('./lib.js'), { steady } = require('./model.js');
const d = JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname, 'last-run.json'), 'utf8')), S = d.stances;
const f1 = x => x.toFixed(1);
const row = (name, a, extra) => { const n = stats(a.map(s => s.net_cm)), p = stats(a.map(s => s.path_cm)), b = stats(a.map(s => s.body_cm)), v = stats(a.map(s => s.speed)); return n ? `| ${name} | ${n.n} | ${f1(n.med)} | ${f1(n.p90)} | ${f1(n.max)} | ${f1(p.med)} | ${f1(b.med)} | ${f1(v.med)} |` : `| ${name} | 0 | | | | | | |`; };
const head = '| Situation | Stances | Net skate median (cm) | p90 | max | Path median | Body moved over the stance (cm, median) | Body speed (m/s, median) |\n|---|---|---|---|---|---|---|---|';
const pick = (scen, phase, fig) => S.filter(s => s.scen === scen && (phase == null || s.phase === phase) && (fig == null || s.fig === fig) && s.dur >= 0.1);
const lines = [];
lines.push('### Table 1: scripted situations, all builds and speeds pooled\n', head);
for (const [name, scen, ph, fig] of [
  ['Walk, cruising', 'walk-line', 'cruise', 'home1'], ['Walk, first steps from standing', 'walk-line', 'start', 'home1'], ['Walk, stopping', 'walk-line', 'stop', 'home1'],
  ['Jog, cruising', 'jog-line', 'cruise', 'home1'], ['Jog, first steps from standing', 'jog-line', 'start', 'home1'], ['Jog, stopping', 'jog-line', 'stop', 'home1'],
  ['Sprint, cruising', 'sprint-line', 'cruise', 'home1'], ['Sprint, first steps from standing', 'sprint-line', 'start', 'home1'], ['Sprint, stopping', 'sprint-line', 'stop', 'home1'],
  ['Sprint, 90 degree cut', 'cut-sprint', 'turn90', 'home1'], ['Sprint, full reversal', 'cut-sprint', 'turn180', 'home1'], ['Sprint, stop after the cuts', 'cut-sprint', 'stop', 'home1'],
  ['Jog, full reversal', 'reverse-jog', 'turn180', 'home1'], ['Jog, stop after the reversal', 'reverse-jog', 'stop', 'home1'],
  ['Guarded handler sliding (square stance)', 'slide-guarded', 'slide', 'home1'], ['Guarded handler, slide reversals', 'slide-guarded', 'slide-rev', 'home1'],
  ['Defender sliding with the handler', 'slide-guarded', 'slide', 'away1'], ['Defender, slide reversals', 'slide-guarded', 'slide-rev', 'away1'],
]) lines.push(row(name, pick(scen, ph, fig)));
lines.push('\n### Table 2: the gather (dunk and layup finishes, stances inside the gather window, ball handler only)\n', head);
for (const [name, scen] of [['Dunk, sprint drive', 'dunk-sprint'], ['Dunk, sprint drive at an angle', 'dunk-angle'], ['Layup, jog drive', 'layup-jog'], ['Layup, sprint drive', 'layup-sprint'], ['Layup, jog drive at an angle', 'layup-angle']]) {
  lines.push(row(name + ': gather', pick(scen, 'gather', 'home1')));
}
lines.push(row('Run-in before the gather, all five (the approach)', S.filter(s => s.fig === 'home1' && ['dunk-sprint', 'dunk-angle', 'layup-jog', 'layup-sprint', 'layup-angle'].includes(s.scen) && s.phase === 'approach' && s.dur >= 0.1)));
lines.push('\n### Table 3: the gather window as a whole, per example (every example: 5 scenarios x 3 builds x 3 speeds)\n');
lines.push('| Scenario | Build (m) | Sprint speed | Gather (ms) | Body moved in it (cm) | Body speed start to end (m/s) | Planted-foot slide, both feet (cm) | Share of gather frames with a planted foot sliding over 0.5 m/s |\n|---|---|---|---|---|---|---|---|');
for (const g of d.gathers.filter(g => g.sp === 7 || g.sp === 6 || g.sp === 7.9)) lines.push(`| ${g.scen} | ${g.h} | ${g.sp} | ${g.ms} | ${g.body_cm} | ${g.spStart.toFixed(1)} to ${g.spEnd.toFixed(1)} | ${g.slide_cm} | ${Math.round(g.slideShare * 100)}% |`);
const gs = stats(d.gathers.map(g => g.slide_cm)), sh = stats(d.gathers.map(g => g.slideShare * 100));
lines.push(`\nAll ${d.gathers.length} gathers: planted-foot slide median ${gs.med} cm (min ${Math.min(...d.gathers.map(g => g.slide_cm))}, max ${gs.max}); share of frames with a planted foot sliding, median ${Math.round(sh.med)}%.`);
lines.push('\n### Table 4: by build and speed rating, steady running (net skate per stance, cm for a 1.9 m body; foot speed over the floor in m/s next to the closed-form model)\n');
lines.push('| Situation | Build (m) | Sprint speed | Stances | Net skate median (cm) | Measured foot speed while planted (m/s) | Model foot speed (m/s) | Body speed (m/s) |\n|---|---|---|---|---|---|---|---|');
for (const [name, scen] of [['Jog cruise', 'jog-line'], ['Sprint cruise', 'sprint-line'], ['Walk cruise', 'walk-line']]) for (const h of [1.65, 1.9, 2.25]) for (const sp of [6, 7.9]) {
  const a = pick(scen, 'cruise', 'home1').filter(s => s.h === h && s.sp === sp); if (!a.length) continue;
  const v = stats(a.map(s => s.net_cm / 100 / s.dur * h / 1.9)), bs = stats(a.map(s => s.speed)).med, m = steady(bs, h);
  lines.push(`| ${name} | ${h} | ${sp} | ${a.length} | ${f1(stats(a.map(s => s.net_cm)).med)} | ${v.med.toFixed(2)} | ${m.foot.toFixed(2)} | ${bs.toFixed(2)} |`);
}
lines.push('\n### Table 5: watched bot games (the game\'s own bots, one 150 s game each for 1v1 and 2v2, every figure, every gait the animation named)\n');
lines.push('| Gait the animation named | Stances | Net skate median (cm) | p90 | max | Path median | Body moved (cm) | Body speed (m/s) |\n|---|---|---|---|---|---|---|---|');
const W = S.filter(s => /^watch/.test(s.scen) && s.dur >= 0.1);
for (const gait of ['walk', 'jog', 'sprint', 'slide', 'crossover', 'backpedal', 'plant', 'pivot', 'land', 'idle']) lines.push(row(gait, W.filter(s => s.gait === gait)));
lines.push(row('while the ball handler is in the gather', W.filter(s => s.phase === 'gather')));
console.log(lines.join('\n'));
