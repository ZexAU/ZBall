// M29: why the box score and the shot record disagree on field-goal attempts. Measure only: it changes no game file.
//
//   node tools/stats/fga-match.js STATS_FILE.jsonl [--threads 2]
//
// STATS_FILE is a run saved by `node sim/cli.js --rules half --matches N --seed S --minutes M ...` (1v1, half court, rules on).
// The saved records cannot be matched shot by shot: the shot record (src/stats.js) has every shot with its time and shooter, but
// the rules box score (src/rules.js) has only each player's totals. So this script plays the same seeded games again in this
// process and, without changing a file, wraps the two rules hooks that keep the box score's attempts (rulesShotStart counts one
// when a shot leaves the hand, rulesShotEnd takes it back on a shooting foul) to note, for every shot, whether the box score
// counted it and in which rules phase. It first proves the replay is the saved run: every game's shots (time, shooter, kind, how
// it ended) and every player's box totals must equal the file's, or it stops. Then every shot in the record is matched to a box
// attempt or put in a named kind, and every box attempt with no shot in the record is listed too.
'use strict';
const fs = require('fs'), path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..', '..');

// ---- in a worker: replay games with the two hooks noted ----
const WRAP = `(() => {
  window.__FGA = [];
  const box = () => rules.on && rules.box ? rules.box.home.fga + ':' + rules.box.home.tpa + ':' + rules.box.away.fga + ':' + rules.box.away.tpa : '';
  const made = () => rules.on && rules.box ? rules.box.home.fgm + rules.box.away.fgm : 0;
  const start = rulesShotStart, end = rulesShotEnd;
  rulesShotStart = function (t) {
    const b0 = box(), phase = rules.on ? rules.phase : 'off', restart = !!(rules.on && rules.restart);
    start(t);
    window.__FGA.push({ t: simTime, kind: t.kind, phase, restart, counted: b0 !== box(), three: !!(t.rules && t.rules.three), team: CTX.att ? CTX.att.team : null, player: CTX.att ? CTX.att.id : null, removed: false, endPhase: null });
    t.__fga = window.__FGA[window.__FGA.length - 1];
  };
  for (const [name, at] of [['rulesPlaceYou', 'src/rules.js 230'], ['placeBall', 'src/ball.js 100']]) {   // they drop a shot in flight (track = null)
    const f = window[name] || eval(name);
    const w = function (...a) { if (track && track.__fga && !track.__fga.how) track.__fga.dropped = name + ' (' + at + ') in rules phase "' + rules.phase + '"' + (rules.restart ? ', restart: ' + (rules.restart.why || rules.restart.kind || '') : ''); return f.apply(this, a); };
    eval(name + ' = w');
  }
  rulesShotEnd = function (t, mk, why) {
    const b0 = box(), m0 = made(), phase = rules.on ? rules.phase : 'off';
    end(t, mk, why);
    if (t.__fga) { t.__fga.endPhase = phase; t.__fga.how = why || (mk ? 'make' : 'miss'); if (b0 !== box() && t.__fga.counted) t.__fga.removed = true; if (mk && made() === m0) t.__fga.noBasket = true; }
  };
})()`;
if (!isMainThread) {
  (async () => {
    const { Sim } = require(path.join(ROOT, 'sim/sim'));
    const { runMatch } = require(path.join(ROOT, 'sim/match'));
    let last = null; const create = Sim.create;
    Sim.create = async function (o) { const s = await create.call(Sim, o); s.run(WRAP); last = s; return s; };
    for (const job of workerData.jobs) {
      const r = await runMatch(job);
      parentPort.postMessage({ seed: job.seed, record: r.record, fga: last.run('JSON.stringify(window.__FGA)') });
    }
  })().catch(e => { parentPort.postMessage({ error: String(e && e.stack || e) }); });
  return;
}

// ---- main ----
const args = process.argv.slice(2), file = args.find(a => !a.startsWith('--') && !/^\d+$/.test(a));
const threads = +(args[args.indexOf('--threads') + 1] || 2) || 2;
if (!file) { console.error('usage: node tools/stats/fga-match.js STATS_FILE.jsonl [--threads 2]'); process.exit(2); }
const lines = fs.readFileSync(file, 'utf8').trim().split('\n').map(l => JSON.parse(l));
const run = lines.find(r => r.type === 'run'), saved = lines.filter(r => r.type === 'game');
const c = run.config;
if (c.rules !== 'half' && c.rules !== 'full') { console.error('needs a rules run (--rules half|full)'); process.exit(2); }
// the job sim/cli.js builds for each game (sim/cli.js jobFor; defaults for the options this run did not set)
const jobs = saved.map(g => ({ seed: g.seed, minutes: c.minutes, defender: c.defender !== 'off', defBuild: c.defender === 'off' ? undefined : c.defender,
  timingSd: (c.timingMs ?? 45) / 1000, settings: c.set || {}, rules: c.rules, teammate: c.teammate, log: false, record: true }));

const rowObj = (g, s) => Object.fromEntries(g.shotCols.map((k, i) => [k, s[i]]));
(async () => {
  const per = Array.from({ length: threads }, (_, i) => jobs.filter((_, k) => k % threads === i)).filter(a => a.length);
  const got = [];
  await Promise.all(per.map(js => new Promise((res, rej) => {
    const w = new Worker(__filename, { workerData: { jobs: js } }); let n = 0;
    w.on('message', m => { if (m.error) return rej(new Error(m.error)); got.push(m); if (++n === js.length) { w.terminate(); res(); } });
    w.on('error', rej);
  })));
  got.sort((a, b) => a.seed - b.seed);

  // 1. the replay is the saved run
  const key = (g, s) => { const o = rowObj(g, s); return [o.t, o.team, o.player, o.kind, o.made, o.how].join('|'); };
  for (const m of got) {
    const g = saved.find(x => x.seed === m.seed), r = m.record;
    const a = g.shots.map(s => key(g, s)).join('\n'), b = r.shots.map(s => key(r, s)).join('\n');
    const bx = x => JSON.stringify(['home', 'away'].map(t => [x.teams[t].box, x.teams[t].players.map(p => p.box)]));
    if (a !== b || bx(g) !== bx(r)) { console.error('STOP: the replay of seed ' + m.seed + ' is not the saved game (shots ' + (a === b ? 'same' : 'differ') + ', box ' + (bx(g) === bx(r) ? 'same' : 'differs') + ')'); process.exit(1); }
  }
  console.log('Replay check: ' + got.length + ' games, every shot (time, shooter, kind, how it ended) and every player\'s box totals equal the saved file.');

  // 2. match every shot in the record to a box attempt
  const kinds = {}, add = (k, s, three, made) => { const o = kinds[k] || (kinds[k] = { n: 0, three: 0, made3: 0, made: 0, ex: [] }); o.n++; if (three) { o.three++; o.made3 += made; } o.made += made; if (o.ex.length < 3) o.ex.push(s); };
  let recShots = 0, matched = 0, boxOnly = 0; const boxOnlyKinds = {}, noBasket = { n: 0, three: 0, ex: [] }, o3 = (o, s, r) => !!rowObj(r, s).three;
  const tot = { boxFga: 0, boxTpa: 0, boxFgm: 0, boxTpm: 0, recFga: 0, rec3a: 0, rec3m: 0 };
  for (const m of got) {
    const r = m.record, F = JSON.parse(m.fga).filter(e => e.kind === 'shot');
    for (const t of ['home', 'away']) { const b = r.teams[t].box; tot.boxFga += b.fga; tot.boxTpa += b.tpa; tot.boxFgm += b.fgm; tot.boxTpm += b.tpm; }   // the rules box score (src/rules.js rules.box), saved per team
    const used = new Set();
    for (const s of r.shots) {
      const o = rowObj(r, s); if (o.kind === 'ft') continue;
      recShots++; tot.recFga++; if (o.three) { tot.rec3a++; tot.rec3m += !!o.made; }
      const i = F.findIndex((e, k) => !used.has(k) && Math.abs(e.t - o.t) < 6e-4 && e.player === o.player);
      const ex = 'seed ' + m.seed + ' t ' + o.t + ' ' + o.player + ' ' + o.kind + ' ' + o.how;
      if (i < 0) { add('no shot start seen by the rules hook', ex, o.three, !!o.made); continue; }
      used.add(i); const e = F[i];
      if (e.counted && !e.removed) { matched++; if (e.noBasket) { const o = noBasket; o.n++; if (o3(o, s, r)) o.three++; if (o.ex.length < 3) o.ex.push(ex); } continue; }
      const k = e.removed ? 'taken back: shooting foul on a miss (rules.js 144)'
        : 'not counted: the shot left the hand in rules phase "' + e.phase + '"' + (e.restart ? ' (restart)' : '');
      add(k, ex + ' (ended in phase ' + e.endPhase + ')', o.three, !!o.made);
    }
    F.forEach((e, k) => { if (!used.has(k) && e.counted && !e.removed) { boxOnly++; const kk = e.how ? 'ended "' + e.how + '" but not in the record' : e.dropped ? 'never ended: dropped by ' + e.dropped : 'never ended: still in the air at the end'; const o = boxOnlyKinds[kk] || (boxOnlyKinds[kk] = { n: 0, three: 0, ex: [] }); o.n++; o.three += e.three; if (o.ex.length < 3) o.ex.push('seed ' + m.seed + ' t ' + e.t.toFixed(3) + ' ' + e.player); } });
  }
  const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
  console.log('\nShots in the shot record (free throws left out): ' + recShots + '; box-score field-goal attempts: ' + tot.boxFga + ' (3PA ' + tot.boxTpa + ')');
  console.log('Matched to a box attempt: ' + matched);
  for (const [k, o] of Object.entries(kinds).sort((a, b) => b[1].n - a[1].n)) console.log('  ' + String(o.n).padStart(5) + '  ' + k + '  (threes ' + o.three + ', of them made ' + o.made3 + '; made ' + o.made + ')\n         e.g. ' + o.ex.join('; '));
  const acc = matched + Object.values(kinds).reduce((a, o) => a + o.n, 0);
  console.log('Accounted for: ' + acc + ' of ' + recShots + '; unaccounted: ' + (recShots - acc));
  console.log('Box attempts with no shot in the record: ' + boxOnly);
  for (const [k, o] of Object.entries(boxOnlyKinds).sort((a, b) => b[1].n - a[1].n)) console.log('  ' + String(o.n).padStart(5) + '  ' + k + '  (threes ' + o.three + ')\n         e.g. ' + o.ex.join('; '));
  const bo3 = Object.values(boxOnlyKinds).reduce((a, o) => a + o.three, 0);
  console.log('Of the matched shots, made in the shot record but no basket in the box (src/rules.js 157, noBasket): ' + noBasket.n + ' (threes ' + noBasket.three + ')' + (noBasket.n ? '\n         e.g. ' + noBasket.ex.join('; ') : ''));
  // 4. the 3P% gap
  const k3a = Object.values(kinds).reduce((a, o) => a + o.three, 0), k3m = Object.values(kinds).reduce((a, o) => a + o.made3, 0);
  console.log('\n3P%: box score ' + tot.boxTpm + '/' + tot.boxTpa + ' = ' + pct(tot.boxTpm, tot.boxTpa) + '; shot record ' + tot.rec3m + '/' + tot.rec3a + ' = ' + pct(tot.rec3m, tot.rec3a)
    + '; shot record with the kinds above removed, the box-only attempts added (all missed) and the no-basket makes counted as misses ' + (tot.rec3m - k3m - noBasket.three) + '/' + (tot.rec3a - k3a + bo3) + ' = ' + pct(tot.rec3m - k3m - noBasket.three, tot.rec3a - k3a + bo3));
  console.log('Attempts: shot record ' + recShots + ' - ' + (recShots - matched) + ' (kinds) + ' + boxOnly + ' (box only) = ' + (matched + boxOnly) + '; box score ' + tot.boxFga);
  console.log('FG: box ' + tot.boxFgm + '/' + tot.boxFga + ' = ' + pct(tot.boxFgm, tot.boxFga));
  // 5. M42: the record's own flags (fga: the box counted the attempt; noBasket: a make the box did not count), as every reader should count
  const fl = { fga: 0, fgm: 0, tpa: 0, tpm: 0 }; let hasCols = true;
  for (const m of got) { const r = m.record; if (!r.shotCols.includes('fga')) { hasCols = false; break; }
    for (const s of r.shots) { const o = rowObj(r, s); if (o.kind === 'ft' || !o.fga) continue; fl.fga++; if (o.three) fl.tpa++; if (o.made && !o.noBasket) { fl.fgm++; if (o.three) fl.tpm++; } } }
  console.log(hasCols ? 'Record by its flags (M42): FGA ' + fl.fga + ', FGM ' + fl.fgm + ', 3PA ' + fl.tpa + ', 3PM ' + fl.tpm + ', 3P% ' + pct(fl.tpm, fl.tpa) + '; box FGA ' + tot.boxFga + ', FGM ' + tot.boxFgm + ', 3PA ' + tot.boxTpa + ', 3PM ' + tot.boxTpm + ', 3P% ' + pct(tot.boxTpm, tot.boxTpa)
    + (fl.fga === tot.boxFga && fl.fgm === tot.boxFgm && fl.tpa === tot.boxTpa && fl.tpm === tot.boxTpm ? ': equal' : ': DIFFERENT') : 'Record has no fga column (saved before M42).');
})().catch(e => { console.error(e); process.exit(1); });
