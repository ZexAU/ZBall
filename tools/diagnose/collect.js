// collect.js: node tools/diagnose/collect.js --scenario NAME --games N [--seed S] [--workers W] --out FILE.jsonl
//
// Plays a scenario with the read-only probes (tools/diagnose/hooks.js) installed and writes one JSON line per game:
// { scenario, seed, box, shots, pickups }. Reads the game, changes nothing (see tools/diagnose/identity.js).
// Scenarios: see SCEN below. docs/research/shooting-diagnosis.md says what each one is for.
'use strict';
const fs = require('fs'), path = require('path'), { fork } = require('child_process');
const hooks = require('./hooks');

const SCEN = {
  // the shooting drill (sim/match.js): a scripted shooter, hold time = the green's centre plus a Gaussian error, no moving, no passing
  'stat75':         { drill: true, defender: false, zones: ['three', 'corner3'], timingSd: 0.03, minutes: 10, note: 'uncontested, stationary, rated 75, bot timing spread 30 ms' },
  'stat75-t45':     { drill: true, defender: false, zones: ['three', 'corner3'], timingSd: 0.045, minutes: 10, note: 'same, the sim default 45 ms spread' },
  'stat75-t0':      { drill: true, defender: false, zones: ['three', 'corner3'], timingSd: 1e-6, minutes: 10, note: 'same, every release dead centre of the green (the model ceiling)' },
  'stat75-avgdef':  { drill: true, defender: true, defBuild: 'average', zones: ['three', 'corner3'], timingSd: 0.03, minutes: 10, note: 'average defender guarding, shooter stationary, 30 ms' },
  'stat75-r50':     { drill: true, defender: false, zones: ['three', 'corner3'], timingSd: 0.03, minutes: 10, settings: { rateThree: 50 }, note: 'uncontested, rated 50' },
  'stat75-r99':     { drill: true, defender: false, zones: ['three', 'corner3'], timingSd: 0.03, minutes: 10, settings: { rateThree: 99 }, note: 'uncontested, rated 99' },
  // 1v1 games with the rules on (the tuning runs' setting: bot against bot)
  'games-half':     { rules: 'half', minutes: 4, note: 'hand-tuned balanced bot against itself, half court, 4 min' },
  'games-full':     { rules: 'full', minutes: 4, note: 'hand-tuned balanced bot against itself, full court, 4 min' },
  'games-gunner':   { rules: 'half', minutes: 4, bots: { profile: 'gunner' }, note: 'tuned gunner profile against itself, half court' },
  'games-slasher':  { rules: 'half', minutes: 4, bots: { profile: 'slasher' }, note: 'tuned slasher profile against itself, half court' },
  // the same games with one experiment: the bot's defender history is cleared when it changes role (tools/diagnose/hooks.js PATCHES). Not a game change.
  'games-half-histfix':    { rules: 'half', minutes: 4, patch: 'histRole', note: 'games-half with the bot\'s defender history reset on a change of role (experiment)' },
  'games-gunner-histfix':  { rules: 'half', minutes: 4, bots: { profile: 'gunner' }, patch: 'histRole', note: 'games-gunner with the same experiment' },
  'games-slasher-histfix': { rules: 'half', minutes: 4, bots: { profile: 'slasher' }, patch: 'histRole', note: 'games-slasher with the same experiment' },
  'games-full-histfix':    { rules: 'full', minutes: 4, patch: 'histRole', note: 'games-full with the same experiment' },
  // experiments on the dead-dribble rule's margin (a tuning value, set for the run only)
  'games-half-crowd0':     { rules: 'half', minutes: 4, settings: { pickupCrowd: 0 }, note: 'games-half with pickupCrowd 0 (the crowd zone is the defender\'s body only, no 0.3 m of hands)' },
  'games-half-nocrowd':    { rules: 'half', minutes: 4, settings: { pickupCrowd: -0.01 }, note: 'games-half with forced pick-ups switched off' },
  'games-half-histfix-nocrowd': { rules: 'half', minutes: 4, patch: 'histRole', settings: { pickupCrowd: -0.01 }, note: 'both experiments together' },
  // the tuning run's own setting (tools/tune-bots.js schedule): a tuned profile against the hand-tuned bot, the two ends in turn, every other pair of games full court
  'mix-gunner':  { mixed: true, minutes: 4, tuned: { profile: 'gunner' }, note: 'tuned gunner against the hand-tuned balanced bot, half and full court alternating, from both ends' },
  'mix-slasher': { mixed: true, minutes: 4, tuned: { profile: 'slasher' }, note: 'tuned slasher against the hand-tuned balanced bot, same schedule' },
  'mix-hand':    { mixed: true, minutes: 4, tuned: {}, note: 'hand-tuned balanced against itself, same schedule' },
  'games-hand-gunner': { rules: 'half', minutes: 4, bots: { style: 'gunner' }, note: 'hand-tuned gunner style, half court' },
};

// What the pick-up led to inside 2 s: the first of these events after it.
function classifyAfter(p, ev) {
  const end = p.t + 2;
  for (const e of ev) {
    if (e.t < p.t - 1e-6) continue; if (e.t > end) break;
    if (e.k === 'shot') return { after: e.three ? 'shot (three)' : 'shot (two)', dt: e.t - p.t };
    if (e.k === 'viol') return { after: 'violation: ' + e.kind, dt: e.t - p.t };
    if (e.k === 'gained') return { after: e.from !== e.to ? 'lost the ball (steal or rebound)' : 'kept possession', dt: e.t - p.t };
    if (e.k === 'dead') return { after: 'dead ball: ' + e.why, dt: e.t - p.t };
    if (e.k === 'state' && e.to === 'free') {
      if (/^shot/.test(e.why)) continue;                                  // the shot event itself follows at the same time
      if (/pass|lob/i.test(e.why)) return { after: 'pass', dt: e.t - p.t };
      if (/knocked loose|poke|steal/i.test(e.why)) return { after: 'ball knocked loose by the defender', dt: e.t - p.t };
      return { after: 'ball loose: ' + e.why, dt: e.t - p.t };
    }
  }
  return { after: 'still holding at 2 s', dt: 2 };
}

async function runOne(name, seed) {
  const S = SCEN[name]; if (!S) throw new Error('Unknown scenario ' + name);
  const simMod = require('../../sim/sim'), orig = simMod.Sim.create.bind(simMod.Sim);
  let last = null;
  simMod.Sim.create = async o => { const s = await orig(o); hooks.install(s, S.patch); last = s; return s; };
  const { runMatch } = require('../../sim/match');
  const job = { seed, minutes: S.minutes, log: false, record: false, settings: S.settings, keepLog: false };
  if (S.drill) Object.assign(job, { defender: S.defender, defBuild: S.defBuild, zones: S.zones, timingSd: S.timingSd });
  else if (S.mixed) {   // the tuner's schedule: j = seed - 1; pair j>>1; odd pairs full court; the tuned bot takes the away end on odd j
    const j = seed - 1, side = j % 2 ? 'away' : 'home', me = { name: 'Tuned', ...S.tuned }, them = { name: 'Hand' };
    Object.assign(job, { rules: (j >> 1) % 2 ? 'full' : 'half', homeBot: side === 'home' ? me : them, awayBot: side === 'home' ? them : me }); job.tunedSide = side;
  }
  else Object.assign(job, { rules: S.rules, homeBot: { name: 'Home', ...(S.bots || {}) }, awayBot: { name: 'Away', ...(S.bots || {}) } });
  const r = await runMatch(job);
  simMod.Sim.create = orig;
  const D = hooks.read(last);
  for (const p of D.pickups) Object.assign(p, classifyAfter(p, D.ev));
  return { scenario: name, seed, tunedSide: job.tunedSide || null, court: job.rules || 'drill', simTime: r.simTime, box: r.box || null, placed: r.placed, shots: D.shots, pickups: D.pickups };
}

function parse(argv) {
  const o = { scenario: null, games: 1, seed: 1, workers: 1, out: null, list: false };
  for (let i = 0; i < argv.length; i++) { const k = argv[i], v = argv[i + 1];
    if (k === '--scenario') { o.scenario = v; i++; } else if (k === '--games') { o.games = +v; i++; } else if (k === '--seed') { o.seed = +v; i++; }
    else if (k === '--workers') { o.workers = +v; i++; } else if (k === '--out') { o.out = v; i++; } else if (k === '--list') o.list = true;
    else if (k === '--child') { o.child = true; } else throw new Error('Unknown option ' + k); }
  return o;
}

if (require.main === module) {
  (async () => {
    const o = parse(process.argv.slice(2));
    if (o.list) { for (const [k, v] of Object.entries(SCEN)) console.log(k.padEnd(20) + v.note); return; }
    if (o.child) {   // a worker: plays the seeds it is sent
      process.on('message', async m => { if (m.stop) process.exit(0); const r = await runOne(m.scenario, m.seed); process.send({ r }); });
      process.send({ ready: true }); return;
    }
    if (!o.scenario || !o.out) throw new Error('--scenario and --out are needed (--list shows the scenarios)');
    fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true });
    const out = fs.createWriteStream(o.out), seeds = Array.from({ length: o.games }, (_, i) => o.seed + i);
    let done = 0, next = 0; const t0 = Date.now();
    await new Promise(res => {
      for (let w = 0; w < Math.min(o.workers, o.games); w++) {
        const c = fork(__filename, ['--child'], { stdio: ['inherit', 'inherit', 'inherit', 'ipc'] });
        const feed = () => { if (next < seeds.length) c.send({ scenario: o.scenario, seed: seeds[next++] }); else { c.send({ stop: true }); } };
        c.on('message', m => { if (m.ready) return feed(); out.write(JSON.stringify(m.r) + '\n'); done++; console.error('  ' + o.scenario + ' ' + done + '/' + o.games + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)'); if (done === o.games) { out.end(); res(); } else feed(); });
      }
    });
    process.exit(0);
  })().catch(e => { console.error(e); process.exit(1); });
}
module.exports = { runOne, SCEN };
