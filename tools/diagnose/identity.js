// identity.js: node tools/diagnose/identity.js
// Proves the probes in hooks.js change nothing: the same seeded games are played with and without them and must agree on everything the
// game records (the box score, every shot and its outcome, the end time and the physics step count). Exits 1 on any difference.
'use strict';
const simMod = require('../../sim/sim'), { runMatch } = require('../../sim/match'), hooks = require('./hooks');
const orig = simMod.Sim.create.bind(simMod.Sim);
const JOBS = [
  { seed: 3, rules: 'half', minutes: 3, homeBot: { name: 'Home' }, awayBot: { name: 'Away' } },
  { seed: 7, rules: 'full', minutes: 2, homeBot: { name: 'Home', profile: 'gunner' }, awayBot: { name: 'Away', profile: 'slasher' } },
  { seed: 11, minutes: 3, defender: true, zones: ['three', 'corner3', 'mid'], timingSd: 0.03 },
];
const strip = r => JSON.stringify({ simTime: r.simTime, steps: r.steps, box: r.box, zones: r.zones, shots: r.shots.map(s => ({ ...s })) });
(async () => {
  let bad = 0;
  for (const j of JOBS) {
    simMod.Sim.create = orig; const a = strip(await runMatch({ ...j, log: false, record: false }));
    simMod.Sim.create = async o => hooks.install(await orig(o)); const b = strip(await runMatch({ ...j, log: false, record: false }));
    const same = a === b; if (!same) bad++;
    console.log((same ? 'identical  ' : 'DIFFERENT  ') + 'seed ' + j.seed + ' (' + (j.rules || 'drill') + ', ' + j.minutes + ' min): ' + a.length + ' bytes of record');
  }
  simMod.Sim.create = orig;
  if (bad) { console.error(bad + ' run(s) differ: the probes change the game.'); process.exit(1); }
  console.log('The probes change nothing.');
})();
