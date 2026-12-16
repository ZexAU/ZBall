// pool.js: the Paper League's first batch runner ("training for the training", 17 Dec 2026). Plays a pool of random
// players on every core and keeps per-player totals, never game logs, so it can run for hours in little memory.
//
//   node pool.js --players 3000 --games 200000 --mode pickup --out runs/pickup1
//   node pool.js --players 3000 --games 200000 --mode teams  --out runs/teams1
//   node pool.js --minutes 480 ...            run for a time instead of a game count (minutes of wall clock)
//   --decide band (the report's model, default) or score (ZBall's bots: tendencies inside each option's score)
//   --court full (default: 5v5 full court, 12-minute quarters) or half (5v5 half court, 5-minute quarters)
//
// Modes:
//   pickup  every game draws two random teams of 8 from the pool: teammates and opponents are random, so a player's
//           plus-minus is his own (the cleanest way to price ratings, tendencies, IQ and personality)
//   teams   the pool is split once into fixed teams of 8 that stay together all run: fit and chemistry show up
//
// Growth is off in this first runner: the pool is the same at the end as at the start, so every game measures the
// same players. Growth, careers and frozen-tendency pairs come next (README, overnight proposal).
// Output in --out: players.jsonl (one line a player: body, ratings, tendencies, IQ, personality, totals),
// teams.jsonl (teams mode), league.json (the league's numbers against the real ones: the weakness gates), meta.json.
// Then: node analyze.js runs/pickup1
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const PL = require('./engine.js'), REAL = require('./real.js');
let GAME = null; try { GAME = require('./calib-game.js'); } catch (e) {}

function args() {
  const o = { players: 3000, games: 20000, minutes: 0, mode: 'pickup', out: 'runs/pool', seed: 1, threads: Math.max(1, os.cpus().length - 1), base: 'real', batch: 200, qmin: 0, court: 'full', decide: 'band' };
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) { const k = a[i].replace(/^--/, ''); const v = a[i + 1]; if (k in o) { o[k] = typeof o[k] === 'number' ? +v : v; i++; } }
  return o;
}
const TOT = ['games', 'min', 'pts', 'fga', 'fgm', 'tpa', 'tpm', 'fta', 'ftm', 'oreb', 'dreb', 'ast', 'stl', 'tov', 'blk', 'onPoss', 'onFor', 'onAg', 'n', 'best', 'chose', 'rimA', 'midA', 'offm', 'offBeats'];
const DEC = ['shoot', 'pass', 'drive', 'hold'];

function makePool(o) {
  const R = PL.rng(o.seed * 7777 + 1), pool = [];
  for (let i = 0; i < o.players; i++) {
    // a wide spread of levels and ages, so the pool holds stars, role players and strugglers
    const p = PL.makePlayer(R, { level: R.n(70, 7), spread: 9, id: 'p' + i });
    pool.push(p);
  }
  return pool;
}

if (isMainThread) {
  const o = args();
  fs.mkdirSync(o.out, { recursive: true });
  const t0 = Date.now();
  PL.knobs.decide = o.decide;
  console.error('Calibrating the base rates (' + o.base + ')...');
  const C = PL.autoCalibrate(PL.makeCalib(o.base === 'game' && GAME ? Object.assign({}, REAL, GAME) : REAL), { court: o.court });
  const pool = makePool(o);
  const teams = o.mode === 'teams' ? Array.from({ length: Math.floor(o.players / 8) }, (_, t) => pool.slice(t * 8, t * 8 + 8).map(p => p.id)) : null;
  const tot = {}; for (const p of pool) { tot[p.id] = { dec: {} }; for (const k of TOT) tot[p.id][k] = 0; }
  const team = teams ? teams.map(() => ({ g: 0, w: 0, pf: 0, pa: 0 })) : null;
  const league = { games: 0, res: [] };
  let next = 0, done = 0, live = 0;
  const deadline = o.minutes ? t0 + o.minutes * 60000 : Infinity;
  const more = () => (o.minutes ? Date.now() < deadline : next < o.games);
  const nThreads = Math.max(1, o.threads);
  console.error('Playing ' + (o.minutes ? 'for ' + o.minutes + ' min' : o.games + ' games') + ', ' + o.players + ' players, mode ' + o.mode + ', ' + nThreads + ' threads');
  const finish = () => {
    const secs = (Date.now() - t0) / 1000;
    const lines = pool.map(p => JSON.stringify({ id: p.id, name: p.name, age: p.age, height: p.body.height, ovr: PL.overall(p), iq: PL.iqOverall(p), label: PL.label(p), r: p.r, t: p.t, iqs: p.iq, p: p.p, team: teams ? teams.findIndex(t => t.includes(p.id)) : null, tot: tot[p.id] }));
    fs.writeFileSync(path.join(o.out, 'players.jsonl'), lines.join('\n') + '\n');
    if (teams) fs.writeFileSync(path.join(o.out, 'teams.jsonl'), teams.map((ids, i) => JSON.stringify({ team: i, ids, ovr: ids.map(id => PL.overall(pool.find(p => p.id === id))), ...team[i] })).join('\n') + '\n');
    fs.writeFileSync(path.join(o.out, 'league.json'), JSON.stringify({ real: REAL, base: o.base, league: PL.leagueNumbers(league.res) }, null, 1));
    fs.writeFileSync(path.join(o.out, 'meta.json'), JSON.stringify({ ...o, played: done, secs, gamesPerSec: done / secs, knobs: PL.knobs, offset: C.offset, made: new Date().toISOString() }, null, 1));
    console.error('Done: ' + done + ' games in ' + secs.toFixed(0) + ' s (' + (done / secs).toFixed(0) + ' a second). Wrote ' + o.out);
  };
  for (let w = 0; w < nThreads; w++) {
    const wk = new Worker(__filename, { workerData: { o, offset: C.offset, knobs: PL.knobs, teams } });
    live++;
    const give = () => { if (more()) { const n = o.minutes ? o.batch : Math.min(o.batch, o.games - next); const from = next; next += n; wk.postMessage({ from, n }); } else wk.postMessage(null); };
    wk.on('message', m => {
      if (m.ready) return give();
      for (const id in m.tot) { const a = tot[id], b = m.tot[id]; for (const k of TOT) a[k] += b[k] || 0; for (const k in b.dec) a.dec[k] = (a.dec[k] || 0) + b.dec[k]; }
      if (m.team) m.team.forEach((t, i) => { team[i].g += t.g; team[i].w += t.w; team[i].pf += t.pf; team[i].pa += t.pa; });
      if (league.res.length < 400) league.res.push(...m.sample);
      done += m.n;
      if (done % (o.batch * nThreads * 5) < m.n) console.error('  ' + done + ' games, ' + (done / ((Date.now() - t0) / 1000)).toFixed(0) + ' a second');
      give();
    });
    wk.on('exit', () => { if (--live === 0) finish(); });
  }
} else {
  const { o, offset, knobs, teams } = workerData;
  Object.assign(PL.knobs, knobs);
  const C = PL.makeCalib(o.base === 'game' && GAME ? Object.assign({}, REAL, GAME) : REAL); C.offset = offset;
  const pool = makePool(o), byId = {}; for (const p of pool) byId[p.id] = p;
  parentPort.on('message', job => {
    if (!job) { process.exit(0); }
    const tot = {}, sample = [], tm = teams ? teams.map(() => ({ g: 0, w: 0, pf: 0, pa: 0 })) : null;
    for (let g = job.from; g < job.from + job.n; g++) {
      const R = PL.rng(o.seed * 1000003 + g);
      let A, B, ia, ib;
      if (teams) { ia = Math.floor(R() * teams.length); do { ib = Math.floor(R() * teams.length); } while (ib === ia); A = teams[ia].map(id => byId[id]); B = teams[ib].map(id => byId[id]); }
      else { const pick = new Set(); while (pick.size < 16) pick.add(Math.floor(R() * pool.length)); const ids = [...pick]; A = ids.slice(0, 8).map(i => pool[i]); B = ids.slice(8).map(i => pool[i]); }
      const res = PL.playGame({ id: 'A', players: A }, { id: 'B', players: B }, { seed: o.seed * 7919 + g, calib: C, qmin: o.qmin || undefined, court: o.court });
      for (const id in res.box) {
        const b = res.box[id], a = tot[id] || (tot[id] = { dec: {} });
        a.games = (a.games || 0) + (b.min > 0 ? 1 : 0);
        for (const k of TOT) if (k !== 'games') a[k] = (a[k] || 0) + (b[k] || 0);
        for (const k of DEC) a.dec[k] = (a.dec[k] || 0) + (b.dec[k] || 0);
      }
      if (tm) { const w = res.score[0] > res.score[1]; tm[ia].g++; tm[ib].g++; tm[w ? ia : ib].w++; tm[ia].pf += res.score[0]; tm[ia].pa += res.score[1]; tm[ib].pf += res.score[1]; tm[ib].pa += res.score[0]; }
      if (sample.length < 4 && g % 50 === 0) sample.push({ score: res.score, poss: res.poss, secs: res.secs, log: res.log, box: res.box });
    }
    parentPort.postMessage({ n: job.n, tot, team: tm, sample });
  });
  parentPort.postMessage({ ready: true });
}
