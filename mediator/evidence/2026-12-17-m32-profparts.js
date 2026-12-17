// usage: mkdir /tmp/p && for f in mediator/evidence/2026-12-17-m32-profile-worker*.cpuprofile.gz; do gunzip -c $f > /tmp/p/$(basename $f .gz | sed "s/worker1/w.002./;s/worker2/w.003./"); done && node mediator/evidence/2026-12-17-m32-profparts.js /tmp/p
// M32: every sampled microsecond of the worker profiles put in exactly one part (first matching rule, read from the root down)
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => /\.00[23]\./.test(f));
const RULES = [   // [part, test on the stack (array of 'name@file' from the root)]
  ['Garbage collection', s => s.some(f => f.startsWith('(garbage collector)'))],
  ['Bots: block read for shot choice (blockHere)', s => s.some(f => f.startsWith('blockHere@'))],
  ['Bots: other decisions (offence)', s => s.some(f => f.startsWith('offence@src/bot.js'))],
  ['Bots: defence and loose balls', s => s.some(f => f.startsWith('input@sim/controllers.js'))],
  ['Physics: Rapier post-step bookkeeping (mapNewSoftBodies)', s => s.some(f => f.startsWith('mapNewSoftBodies@'))],
  ['Physics: Rapier world step (solver, timers)', s => s.some(f => f.startsWith('step@@dimforge'))],
  ['Physics: character controllers (computeColliderMovement)', s => s.some(f => f.startsWith('computeColliderMovement@'))],
  ['Shot aim from the measured map (planAim)', s => s.some(f => f.startsWith('planAim@'))],
  ['Ball handling, shots and passes (stepBallControl, rest)', s => s.some(f => f.startsWith('stepBallControl@'))],
  ['Player movement and stance (stepPlayer, rest)', s => s.some(f => f.startsWith('stepPlayer@'))],
  ['Defender body (stepDefender, rest)', s => s.some(f => f.startsWith('stepDefender@'))],
  ['Reach (stepReach)', s => s.some(f => f.startsWith('stepReach@'))],
  ['Rules and fouls (stepRules, stepFouls)', s => s.some(f => /^(stepRules|stepFouls)@/.test(f))],
  ['Contact, hoop, ball forces and ball contacts', s => s.some(f => /^(stepContact|stepHoop|ballAirForces|ballFloorEffects|ballPlayerContact|defBallContact|mateBallContact|helpBallContact|stepMate|stepPdef|stepHelp)@/.test(f))],
  ['stepPhysics itself (small steps the compiler inlined)', s => s.some(f => f.startsWith('stepPhysics@'))],
  ['Control input to the game (applyControl), sim glue', s => s.some(f => /^(step@sim\/sim.js|step@evalmachine|playGame@|runMatch@)/.test(f))],
  ['Start-up (contexts, Rapier load, modules)', s => s.some(f => /^(createContext|loadLibs)@|node:internal|evalmachine/.test(f)) || s.length > 1],
  ['Idle / program (worker overhead)', s => true],
];
const tot = new Map(RULES.map(r => [r[0], 0])); let total = 0;
for (const f of files) {
  const p = JSON.parse(fs.readFileSync(path.join(dir, f)));
  const byId = new Map(p.nodes.map(n => [n.id, n])); const parent = new Map();
  for (const n of p.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const dt = new Map(); for (let i = 0; i < p.samples.length; i++) dt.set(p.samples[i], (dt.get(p.samples[i]) || 0) + (p.timeDeltas[i] || 0));
  for (const [id, us] of dt) { total += us; const st = []; let x = id; while (x !== undefined) { const cf = byId.get(x).callFrame; st.unshift((cf.functionName || '(anon)') + '@' + (cf.url || '').replace(/^.*\/(ZBall|zball|zb-m32)\//, '').replace(/^.*node_modules\//, '')); x = parent.get(x); }
    const r = RULES.find(r => r[1](st)); tot.set(r[0], tot.get(r[0]) + us); }
}
let sum = 0;
console.log('| Part | share | s (both workers) |\n|---|---|---|');
for (const [k, v] of tot) { sum += v; console.log('| ' + k + ' | ' + (v / total * 100).toFixed(1) + '% | ' + (v / 1e6).toFixed(2) + ' |'); }
console.log('| Total | ' + (sum / total * 100).toFixed(1) + '% | ' + (total / 1e6).toFixed(2) + ' |');
