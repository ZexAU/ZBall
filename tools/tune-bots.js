// tune-bots.js: npm run tune -- [options]
//
// Learns the bots' decision values from simulated games (docs/bot-tuning.md). For each profile (a play style:
// balanced, gunner, slasher) a CMA-ES search (tools/tune/cmaes.js) tries sets of values; each set plays bot-vs-bot
// games (half court and full court) against a pool of opponents (the hand-tuned bots plus the profile's own best so far), both ends of
// the floor so neither team's side matters, and is scored by its net rating (points per 100 possessions minus the
// opponent's) less a penalty for straying from real league numbers (tools/tune/specs.js). Every few generations the
// search's current best guess plays a fixed set of validation games against the hand-tuned bots only; the best
// validated set is the profile's result. Export writes the results into src/botprofiles.js, which the game loads.
//
// It saves after every game, so it can be stopped at any time (Ctrl+C, or close the window) and started again with
// the same command: it carries on where it left off.
//
// Options (all optional):
//   --profile P          balanced, gunner, slasher or all (default all: takes turns, a few generations each)
//   --hours H            stop after this many hours (default: run until --generations is reached, or Ctrl+C)
//   --generations G      stop a profile at this many generations (default 200)
//   --games N            games per candidate per generation (default 8: four opponents, both ends)
//   --minutes M          game clock of each game in minutes (default 4)
//   --court C            half, full or mixed (default mixed: every other pair of games is full court)
//   --lambda L           candidates per generation (default 12)
//   --validate-every V   validate the search's best guess every V generations (default 5)
//   --validate-games N   validation games (default 48)
//   --threads T          worker threads (default: one per core, less one)
//   --dir D              where runs are saved (default tune-runs)
//   --seed S             the run's seed (default 1); only used when a run starts
//   --fresh              start the profile(s) again, throwing away saved progress
//   --status             print where each profile is, then exit
//   --stats S            which games to save for the stats dashboard (npm run stats): validation (default: the fixed
//                        validation games, so generations compare), all (every game: big files overnight) or off
//   --stats-dir DIR      where (default stats/, or ZBALL_STATS_DIR)
//   --export             write the best of each profile into src/botprofiles.js, after confirming each against the
//                        hand-tuned bots in fresh games (--confirm-games, default 96), then exit
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { Worker } = require('worker_threads');
const CMAES = require('./tune/cmaes');
const { PARAMS, PROFILES, targetsFor } = require('./tune/specs');
const profilesFile = require('./tune/profiles-file');
const { openRun } = require('./stats/store');
const ROOT = path.join(__dirname, '..');

function parse(argv) {
  const o = { profile: 'all', hours: 0, generations: 200, games: 8, minutes: 4, lambda: 12, validateEvery: 5, validateGames: 48, court: 'mixed', threads: 0, dir: 'tune-runs', seed: 1, fresh: false, status: false, export: false, confirmGames: 96, chunk: 5, stats: 'validation', statsDir: null };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i], v = argv[i + 1];
    const num = () => { const n = Number(v); if (!Number.isFinite(n)) throw new Error(k + ' needs a number'); i++; return n; };
    switch (k) {
      case '--profile': o.profile = v; i++; if (v !== 'all' && !PROFILES[v]) throw new Error('--profile is ' + Object.keys(PROFILES).join(', ') + ' or all'); break;
      case '--hours': o.hours = num(); break;
      case '--generations': o.generations = num(); break;
      case '--games': o.games = Math.max(2, 2 * Math.round(num() / 2)); break;
      case '--minutes': o.minutes = num(); break;
      case '--court': o.court = v; i++; if (!['half', 'full', 'mixed'].includes(v)) throw new Error('--court is half, full or mixed'); break;
      case '--lambda': o.lambda = Math.max(4, num()); break;
      case '--validate-every': o.validateEvery = Math.max(1, num()); break;
      case '--validate-games': o.validateGames = Math.max(6, 6 * Math.round(num() / 6)); break;
      case '--confirm-games': o.confirmGames = Math.max(6, 6 * Math.round(num() / 6)); break;
      case '--chunk': o.chunk = Math.max(1, num()); break;
      case '--threads': o.threads = num(); break;
      case '--dir': o.dir = v; i++; break;
      case '--seed': o.seed = num(); break;
      case '--fresh': o.fresh = true; break;
      case '--status': o.status = true; break;
      case '--export': o.export = true; break;
      case '--stats': o.stats = v; i++; if (!['validation', 'all', 'off'].includes(v)) throw new Error('--stats is validation, all or off'); break;
      case '--stats-dir': o.statsDir = v; i++; break;
      case '--help': case '-h': console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n')); process.exit(0);
      default: throw new Error('Unknown option ' + k + ' (try --help)');
    }
  }
  return o;
}

/* ---------------- parameters: the search works in [0, 1] per value ---------------- */
let DEFAULTS = null;   // { w: BOT_STYLES, k: BOT_PARAMS, r: { crash, crashRate, sag } }, read from the game itself
async function loadDefaults() {
  const { Sim } = require('../sim/sim');
  const sim = await Sim.create({ seed: 1, log: false });
  DEFAULTS = sim.run(`({ styles: JSON.parse(JSON.stringify(BOT_STYLES)), k: { ...BOT_PARAMS }, sag: P.defSag })`);
  DEFAULTS.r = { crash: 1.8, crashRate: 0.35, sag: DEFAULTS.sag };
}
function startValues(style) {
  const w = { pass: 1, ...DEFAULTS.styles[style] };
  return PARAMS.map(([key]) => { const [g, n] = key.split('.'); return g === 'w' ? w[n] : g === 'k' ? DEFAULTS.k[n] : DEFAULTS.r[n]; });
}
const toUnit = vals => vals.map((v, i) => (v - PARAMS[i][1]) / (PARAMS[i][2] - PARAMS[i][1]));
const fromUnit = u => CMAES.clip01(u).map((x, i) => PARAMS[i][1] + x * (PARAMS[i][2] - PARAMS[i][1]));
const round = (v, d = 4) => Math.round(v * 10 ** d) / 10 ** d;
// A value set as bot options (src/bot.js: opts.w, opts.k, crash, crashRate, sag).
function botOpts(vals) {
  const o = { w: {}, k: {} };
  PARAMS.forEach(([key], i) => { const [g, n] = key.split('.'), v = round(vals[i]); if (g === 'w') o.w[n] = v; else if (g === 'k') o.k[n] = v; else o[n] = v; });
  return o;
}
const REFERENCE = ['balanced', 'gunner', 'slasher'].map(style => ({ name: 'hand-tuned ' + style, opts: { style } }));

/* ---------------- games ---------------- */
// A persistent pool of workers (sim/pool.js's worker side), so three.js and Rapier load once per thread.
class Pool {
  constructor(threads) {
    this.workers = []; this.queue = []; this.busy = new Map();
    for (let t = 0; t < threads; t++) {
      const w = new Worker(path.join(ROOT, 'sim', 'pool.js'), { workerData: { strip: ['log'] } });
      w.on('message', m => { const job = this.busy.get(w); this.busy.delete(w); if (m.error) job.reject(new Error(m.error)); else job.resolve(m.result); this.pump(); });
      w.on('error', e => { const job = this.busy.get(w); if (job) job.reject(e); });
      this.workers.push(w);
    }
  }
  run(job) { return new Promise((resolve, reject) => { this.queue.push({ job, resolve, reject }); this.pump(); }); }
  pump() {
    for (const w of this.workers) {
      if (this.busy.has(w) || !this.queue.length) continue;
      const j = this.queue.shift(); this.busy.set(w, j); w.postMessage({ i: 0, job: j.job });
    }
  }
  close() { for (const w of this.workers) w.postMessage(null); }
}

// The candidate's side of one game, boiled down to counts.
function gameStats(r, side) {
  const me = r.box[side], them = r.box[side === 'home' ? 'away' : 'home'];
  const z = { close: 0, mid: 0, long2: 0, corner3: 0, three: 0 };
  for (const s of r.shots) if (s.team === side && !s.ft) z[s.zone]++;
  return { pts: me.pts, poss: me.poss - me.skipped, fga: me.fga, fgm: me.fgm, tpa: me.tpa, tpm: me.tpm, oreb: me.oreb, oppDreb: them.dreb, tov: me.tov, fta: me.fta || 0, forced: me.forced || 0,
    oppPts: them.pts, oppPoss: them.poss - them.skipped, win: me.pts > them.pts ? 1 : me.pts === them.pts ? 0.5 : 0, games: 1, ...z };
}
function sumStats(list) { const s = {}; for (const g of list) for (const k in g) s[k] = (s[k] || 0) + g[k]; return s; }
function rates(s) {
  const shots = s.close + s.mid + s.long2 + s.corner3 + s.three || 1, ppp = s.pts / Math.max(1, s.poss), oppPpp = s.oppPts / Math.max(1, s.oppPoss);
  return { games: s.games, winPct: s.win / s.games, net: 100 * (ppp - oppPpp), ppp, oppPpp, rimShare: s.close / shots, midShare: (s.mid + s.long2) / shots, threeRate: (s.corner3 + s.three) / shots,
    tpa: s.tpa, threePct: s.tpm / Math.max(1, s.tpa), orebPct: s.oreb / Math.max(1, s.oreb + s.oppDreb), tovPct: s.tov / Math.max(1, s.poss), forcedPct: s.forced / Math.max(1, s.poss), ftRate: s.fta / Math.max(1, s.fga) };
}
// Score: net rating (points per 100 possessions, the bot's minus its opponent's) less the realism penalty (and a small one for leaving the search box).
function score(st, targets, unit) {
  let pen = 0; const miss = {};
  for (const [k, T] of Object.entries(targets)) {
    if (k === 'threePct' && st.tpa < 20) continue;   // too few threes to tell (the shot mix targets deal with that)
    // squared up to one scale past the band, then straight (a far miss shouldn't drown out everything else)
    const x = st[k], over = Math.max(0, Math.abs(x - T.t) - T.tol) / T.scale, p = T.weight * (over < 1 ? over * over : 2 * over - 1);
    if (p > 0.01) miss[k] = round(p, 2);
    pen += p;
  }
  const out = unit ? unit.reduce((a, x) => a + (x < 0 ? -x : x > 1 ? x - 1 : 0) ** 2, 0) * 100 : 0;
  return { fitness: st.net - pen - out, net: st.net, penalty: pen, miss };
}

// The games one value set plays: `n` games, opponents in turn, each opponent from both ends with the same seed, and
// (court 'mixed') every other pair full court, so it has to choose shots in transition and at range too.
function schedule(n, opponents, seedBase, rot = 0, court = 'half') {
  const out = [];
  for (let j = 0; j < n; j++) {
    const pair = j >> 1, c = court === 'mixed' ? (pair % 2 ? 'full' : 'half') : court;
    out.push({ opp: opponents[(pair + rot) % opponents.length], side: j % 2 ? 'away' : 'home', seed: seedBase + pair, court: c });
  }
  return out;
}
function jobFor(o, vals, g) {
  const me = { name: 'Tuned', ...botOpts(vals) }, them = { name: g.opp.name, ...g.opp.opts };
  return { seed: g.seed, rules: g.court || 'half', minutes: o.minutes, log: false, homeBot: g.side === 'home' ? me : them, awayBot: g.side === 'home' ? them : me };
}

/* ---------------- a run: saved state, resumable ---------------- */
const writeJSON = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 1)); fs.renameSync(f + '.tmp', f); };
function runDir(o, name) { return path.resolve(ROOT, o.dir, name); }
function loadRun(o, name) {
  const dir = runDir(o, name), f = path.join(dir, 'state.json');
  if (o.fresh && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true });
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(f)) return { dir, st: JSON.parse(fs.readFileSync(f, 'utf8')) };
  const start = startValues(PROFILES[name].style);
  const st = { profile: name, started: new Date().toISOString(), settings: { games: o.games, minutes: o.minutes, court: o.court, lambda: o.lambda, validateEvery: o.validateEvery, validateGames: o.validateGames, seed: o.seed },
    params: PARAMS.map(p => p[0]), start, es: CMAES.create({ x0: toUnit(start), sigma: 0.15, lambda: o.lambda, seed: o.seed * 31 + Object.keys(PROFILES).indexOf(name) }),
    baseline: null, best: null, hall: [], history: [], gamesPlayed: 0 };
  writeJSON(f, st);
  return { dir, st };
}
// Results of games already played in a step (one line per game), so a stopped run doesn't replay them.
function partial(dir, tag) {
  const f = path.join(dir, 'games.jsonl'), done = new Map();
  if (fs.existsSync(f)) for (const line of fs.readFileSync(f, 'utf8').split('\n')) { if (!line) continue; try { const r = JSON.parse(line); if (r.tag === tag) done.set(r.i, r.s); } catch (_) { /* a half-written last line */ } }
  return { done, add: (i, s) => fs.appendFileSync(f, JSON.stringify({ tag, i, s }) + '\n') };
}
// The stats dashboard's run (tools/stats/store.js): games saved as they finish, tagged with profile and generation.
let STATS_RUN = null;
const statsWants = tag => STATS_RUN && (STATS_RUN.mode === 'all' || !/^g\d/.test(tag));   // validation, baseline and confirm games; 'all' adds the search's own
async function playAll(pool, dir, tag, jobs, onGame) {
  const P = partial(dir, tag), out = new Array(jobs.length), keep = statsWants(tag);
  await Promise.all(jobs.map(async (j, i) => {
    if (P.done.has(i)) { out[i] = P.done.get(i); return; }
    const r = await pool.run(keep ? j.job : { ...j.job, record: false });
    out[i] = gameStats(r, j.side); P.add(i, out[i]); if (onGame) onGame();
    if (keep && r.record) {
      const gen = /\d+/.exec(tag), tuned = j.side, opp = (tuned === 'home' ? j.job.awayBot : j.job.homeBot) || {};
      STATS_RUN.add(r.record, { profile: path.basename(dir), tag, phase: tag[0] === 'v' ? 'validation' : tag[0] === 'g' ? 'search' : tag.startsWith('confirm') ? 'confirm' : 'baseline', gen: gen ? +gen[0] : 0, candidate: j.c, tunedSide: tuned, opponent: opp.name || null });
    }
  }));
  return out;
}
// Validation: the same games every time (fixed seeds), against the hand-tuned bots only, so scores compare.
async function validate(o, pool, dir, st, vals, tag, games, seedBase = 900000) {
  const sch = schedule(games, REFERENCE, seedBase, 0, o.court);
  const res = await playAll(pool, dir, tag, sch.map(g => ({ side: g.side, job: jobFor(o, vals, g) })));
  const s = rates(sumStats(res)), sc = score(s, targetsFor(st.profile));
  return { ...sc, stats: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, round(v)])) };
}
function trimGames(dir, keepTags) {
  const f = path.join(dir, 'games.jsonl'); if (!fs.existsSync(f)) return;
  const keep = fs.readFileSync(f, 'utf8').split('\n').filter(l => { try { return keepTags.includes(JSON.parse(l).tag); } catch (_) { return false; } });
  fs.writeFileSync(f, keep.length ? keep.join('\n') + '\n' : '');
}

async function generation(o, pool, run, log) {
  const { dir, st } = run, es = st.es, S = st.settings;
  const t0 = Date.now();
  if (!st.baseline) {
    log('validating the starting point (the hand-tuned ' + PROFILES[st.profile].style + ' bot) in ' + S.validateGames + ' games');
    st.baseline = await validate(S, pool, dir, st, st.start, 'base', S.validateGames);
    st.best = { gen: 0, vals: st.start, ...st.baseline };
    writeJSON(path.join(dir, 'state.json'), st); trimGames(dir, []);
    log('start: ' + describe(st.baseline));
  }
  // the opponents: the hand-tuned bots and the last few bests of this profile (it learns to beat itself too)
  const opponents = [...REFERENCE, ...st.hall.slice(-3).map((h, i) => ({ name: 'best of gen ' + h.gen, opts: botOpts(h.vals), i }))];
  const sch = schedule(S.games, opponents, S.seed * 1000003 + es.gen * 101, es.gen, S.court);
  const xs = CMAES.ask(es), cands = xs.map(fromUnit);
  const jobs = []; cands.forEach((vals, c) => sch.forEach(g => jobs.push({ c, side: g.side, job: jobFor(S, vals, g) })));
  let n = 0; const total = jobs.length;
  const res = await playAll(pool, dir, 'g' + es.gen, jobs, () => { if (++n % Math.max(1, Math.round(total / 4)) === 0) process.stdout.write('  ' + n + '/' + total + ' games\r'); });
  const scores = cands.map((_, c) => score(rates(sumStats(res.filter((_, i) => jobs[i].c === c))), targetsFor(st.profile), xs[c]));
  const top = CMAES.tell(es, xs, scores.map(s => s.fitness));
  st.gamesPlayed += total;
  const h = { gen: es.gen, sigma: round(es.sigma), topFitness: round(scores[top].fitness, 2), meanFitness: round(scores.reduce((a, s) => a + s.fitness, 0) / scores.length, 2), secs: Math.round((Date.now() - t0) / 1000),
    vals: fromUnit(es.m).map(v => round(v, 3)) };   // the search's current best guess, so the stats dashboard can show each value drift
  // validate the search's mean (its best guess under the noise) every few generations
  if (es.gen % S.validateEvery === 0) {
    const vals = fromUnit(es.m), v = await validate(S, pool, dir, st, vals, 'v' + es.gen, S.validateGames);
    h.validated = round(v.fitness, 2);
    if (v.fitness > st.best.fitness) { st.best = { gen: es.gen, vals, ...v }; st.hall.push({ gen: es.gen, vals }); h.newBest = true; }
    log('gen ' + es.gen + ' validation: ' + describe(v) + (h.newBest ? '  NEW BEST' : '  (best still gen ' + st.best.gen + ': ' + st.best.fitness.toFixed(1) + ')'));
  }
  st.history.push(h);
  writeJSON(path.join(dir, 'state.json'), st);
  trimGames(dir, []);
  fs.appendFileSync(path.join(dir, 'history.jsonl'), JSON.stringify(h) + '\n');
  log('gen ' + es.gen + ': best candidate ' + h.topFitness + ', average ' + h.meanFitness + ', step size ' + h.sigma + ' (' + h.secs + ' s, ' + total + ' games)');
}
function describe(v) {
  const s = v.stats, pc = x => (100 * x).toFixed(0) + '%';
  return 'score ' + v.fitness.toFixed(1) + ' = net ' + v.net.toFixed(1) + ' - realism ' + v.penalty.toFixed(1) + ' | wins ' + pc(s.winPct) + ', ' + s.ppp.toFixed(2) + ' pts/poss, shots: rim ' + pc(s.rimShare) + ' mid ' + pc(s.midShare) + ' three ' + pc(s.threeRate) +
    ', 3P ' + pc(s.threePct) + ', OREB ' + pc(s.orebPct) + ', TOV ' + pc(s.tovPct) + ', forced pick-ups ' + pc(s.forcedPct || 0) + ', FTr ' + s.ftRate.toFixed(2) + (Object.keys(v.miss).length ? ' | off target: ' + Object.entries(v.miss).map(([k, p]) => k + ' -' + p).join(', ') : '');
}

/* ---------------- export: src/botprofiles.js ---------------- */
async function exportProfiles(o, pool) {
  const cur = profilesFile.read(), out = { BOT_PROFILES: {} };
  for (const name of Object.keys(PROFILES)) {
    const f = path.join(runDir(o, name), 'state.json');
    if (!fs.existsSync(f)) { if (cur.BOT_PROFILES[name]) out.BOT_PROFILES[name] = cur.BOT_PROFILES[name]; continue; }
    const st = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!st.best || st.best.gen === 0) { console.log(name + ': nothing better than the hand-tuned bot yet, skipped'); if (cur.BOT_PROFILES[name]) out.BOT_PROFILES[name] = cur.BOT_PROFILES[name]; continue; }
    const bo = botOpts(st.best.vals), old = cur.BOT_PROFILES[name];
    const same = old && JSON.stringify([old.w, old.k, old.ratings]) === JSON.stringify([bo.w, bo.k, { crash: bo.crash, crashRate: bo.crashRate, sag: bo.sag }]);
    console.log(name + ': confirming generation ' + st.best.gen + ' in ' + o.confirmGames + ' fresh games against the hand-tuned bots...');
    const dir = runDir(o, name);
    const conf = await validate(st.settings, pool, dir, st, st.best.vals, 'confirm' + st.best.gen, o.confirmGames, 700000 + 7 * st.best.gen);
    const base = await validate(st.settings, pool, dir, st, st.start, 'confirmbase', o.confirmGames, 700000 + 7 * st.best.gen);
    trimGames(dir, []);
    console.log('  tuned:       ' + describe(conf) + '\n  hand-tuned:  ' + describe(base));
    const P = PROFILES[name];
    if (conf.fitness <= base.fitness) { console.log('  ' + name + ': no better than the hand-tuned bot in these games, not exported'); if (cur.BOT_PROFILES[name]) out.BOT_PROFILES[name] = cur.BOT_PROFILES[name]; continue; }
    out.BOT_PROFILES[name] = {
      label: P.label, desc: P.desc, version: same ? old.version : (old ? old.version + 1 : 1), style: P.style,
      w: bo.w, k: bo.k, ratings: { crash: bo.crash, crashRate: bo.crashRate, sag: bo.sag },
      tuned: { date: same ? old.tuned.date : new Date().toISOString().slice(0, 10), generation: st.best.gen, gamesPlayed: st.gamesPlayed, gameMinutes: st.settings.minutes,
        vsHandTuned: { games: conf.stats.games, winPct: conf.stats.winPct, net: round(conf.net, 1), score: round(conf.fitness, 1), handTunedNet: round(base.net, 1), handTunedScore: round(base.fitness, 1) },
        stats: Object.fromEntries(['ppp', 'rimShare', 'midShare', 'threeRate', 'threePct', 'orebPct', 'tovPct', 'forcedPct', 'ftRate'].map(k => [k, round(conf.stats[k], 3)])) },
    };
  }
  profilesFile.write(out);
  console.log('Wrote ' + path.relative(ROOT, profilesFile.FILE) + ' (' + Object.keys(out.BOT_PROFILES).join(', ') + ').');
}

function status(o) {
  for (const name of Object.keys(PROFILES)) {
    const f = path.join(runDir(o, name), 'state.json');
    if (!fs.existsSync(f)) { console.log(name + ': not started'); continue; }
    const st = JSON.parse(fs.readFileSync(f, 'utf8'));
    console.log(name + ': generation ' + st.es.gen + ', ' + st.gamesPlayed + ' games played, step size ' + st.es.sigma.toFixed(3));
    if (st.baseline) console.log('  start (hand-tuned): ' + describe(st.baseline));
    if (st.best && st.best.gen) console.log('  best (gen ' + st.best.gen + '):       ' + describe(st.best));
  }
}

async function main() {
  const o = parse(process.argv.slice(2));
  if (o.status) return status(o);
  try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (_) { /* not allowed: fine */ }
  const threads = o.threads || Math.max(1, (os.availableParallelism ? os.availableParallelism() : os.cpus().length) - 1);
  await loadDefaults();
  const pool = new Pool(threads);
  if (o.stats !== 'off') { STATS_RUN = openRun({ source: 'tune', label: (o.export ? 'export ' : '') + o.profile, dir: o.statsDir, config: { profile: o.profile, hours: o.hours, games: o.games, minutes: o.minutes, court: o.court, lambda: o.lambda } }); STATS_RUN.mode = o.stats; }
  try {
    if (o.export) return await exportProfiles(o, pool);
    const names = o.profile === 'all' ? Object.keys(PROFILES) : [o.profile];
    const runs = names.map(n => loadRun(o, n));
    const end = o.hours ? Date.now() + o.hours * 3600e3 : Infinity;
    console.log('Tuning ' + names.join(', ') + ' on ' + threads + ' threads' + (o.hours ? ' for ' + o.hours + ' h' : '') + '. Saved in ' + path.resolve(ROOT, o.dir) + '. Ctrl+C stops; the same command resumes.');
    let progress = true;
    while (progress && Date.now() < end) {
      progress = false;
      for (const run of runs) {
        for (let c = 0; c < (names.length > 1 ? o.chunk : Infinity) && run.st.es.gen < o.generations && Date.now() < end; c++) {
          const log = m => { const line = new Date().toLocaleTimeString() + ' ' + run.st.profile + ': ' + m; console.log(line); fs.appendFileSync(path.join(run.dir, 'log.txt'), line + '\n'); };
          await generation(o, pool, run, log); progress = true;
        }
      }
    }
    console.log('Done. npm run tune -- --status shows where each profile is; npm run tune:export writes the results into the game.');
  } finally { pool.close(); if (STATS_RUN) { STATS_RUN.close(); if (STATS_RUN.count) console.log(STATS_RUN.count + ' games saved for the stats dashboard (npm run stats): ' + STATS_RUN.file); } }
}

if (require.main === module) main().catch(e => { console.error(e.stack || e); process.exit(1); });
module.exports = { rates, score, gameStats, schedule, botOpts };
