// M38: why the bots release wide-open jump shots early. Measure only: no game file changes.
//
//   node tools/bot-release.js [--five] [--matches 24] [--seed 1] [--minutes 10] [--threads 2] [--json OUT]
//
// Plays seeded headless games (1v1 half court by default, as `sim/cli.js --rules half`; --five: Watch 5v5, as `--team-size 5`)
// with the /test/ settings (holdCount 'held', fiveOn 1). Inside each game, without changing a file, it notes:
//   - every bot shot decision (Bot.prototype.startShot, src/bot.js 524): planned hold, the green centre it aims for, its drawn
//     timing error (hold - centre), and whether it chose a finish (a short tap for a layup or dunk) or a jump shot;
//   - every meter reading at release (gradeMeter, src/shooting.js 131): the meter value, the green, the actual hold (press to release);
//   - the shot record (src/stats.js) for the result, the defender's distance, kind, make chance.
// Each jump shot ('jumper' or 'set' in the record) is joined to the meter reading at its release and to the shooter's last decision.
'use strict';
const path = require('path'), fs = require('fs');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..');

const WRAP = `(() => {
  window.__REL = { dec: [], meter: [] };
  const ss = Bot.prototype.startShot;
  Bot.prototype.startShot = function (V, dunk) {
    // the game's own answer for a press now (src/finishing.js finishFor), and the facts it checks that the bot's choice (src/bot.js 525) does not
    const pp = playerBody.translation(), HH = goalFor(pp.x), why = { grounded: pl.grounded, behind: HH.s * pp.x > HH.s * HH.x + 0.3, state: ctl.state, pending: !!ctl.pending };
    const sprintWas = frameInput.sprint; frameInput.sprint = !!dunk; let game = null; try { game = finishFor(); } finally { frameInput.sprint = sprintWas; }
    const out = ss.call(this, V, dunk), s = this.shot, R = shooterRelease(pl), target = R.fill * R.at;
    window.__REL.dec.push({ t: simTime, player: CTX.att ? CTX.att.id : null, bot: this.name, finish: !!(s && Math.abs(s.hold - (P.flickWindow + 0.05)) < 1e-9), dunk: !!dunk,
      hold: s ? s.hold : null, target, err: s ? s.hold - target : null, sd: this.iq.execSd(this.timingSd), defDist: V ? V.dDef : null, dRim: V ? V.dRim : null, grounded: pl.grounded, game, why });
    return out;
  };
  const gm = gradeMeter;
  gradeMeter = function (m, how) {
    const R = shooterRelease(pl), start = ctl.pending ? ctl.pending.start : null, tilt = ctl.pending ? ctl.pending.tilt : null;
    gm(m, how);
    window.__REL.meter.push({ t: simTime, player: CTX.att ? CTX.att.id : null, m, how, at: R.at, half: R.size / 2, fill: R.fill, held: start == null ? null : simTime - start,
      result: nextShot && nextShot.meter ? nextShot.meter.result : null, grounded: pl.grounded, type: ctl.pending ? ctl.pending.shotType || null : null });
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
      const rec = JSON.parse(last.run('JSON.stringify(STATS.all.filter(s => s.kind === "jumper" || s.kind === "set").map(s => ({ t: s.t, player: s.player, kind: s.kind, defDist: s.defDist, made: s.made, meter: s.meter, meterAt: s.meter, chance: s.chance, p: s.p, three: s.three, d: s.d, how: s.how })))'));
      parentPort.postMessage({ seed: job.seed, rel: last.run('JSON.stringify(window.__REL)'), rec: JSON.stringify(rec), shots: r.shots ? r.shots.length : null });
    }
  })().catch(e => parentPort.postMessage({ error: String(e && e.stack || e) }));
  return;
}

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
const five = A.includes('--five'), matches = +opt('--matches', five ? 5 : 24), seed0 = +opt('--seed', 1), minutes = +opt('--minutes', 10), threads = +opt('--threads', 2);
const TS = require('./test-settings'), RUN = TS.fromArgs(A);   // M46: the /test/ list (test-settings.json); --build main, --fouls on|off
const settings = { ...RUN.settings };   // runMatch's settings go into P (animGait is drawing only and lives in AP: not set here)
const jobs = Array.from({ length: matches }, (_, i) => five
  ? { seed: seed0 + i, minutes, rules: 'full', teamSize: 5, settings, log: false, record: false }
  : { seed: seed0 + i, minutes, defender: true, defBuild: 'average', timingSd: 0.045, settings, rules: 'half', log: false, record: false });

(async () => {
  TS.print(RUN);
  const per = Array.from({ length: threads }, (_, i) => jobs.filter((_, k) => k % threads === i)).filter(a => a.length), got = [];
  await Promise.all(per.map(js => new Promise((res, rej) => {
    const w = new Worker(__filename, { workerData: { jobs: js } }); let n = 0;
    w.on('message', m => { if (m.error) return rej(new Error(m.error)); got.push(m); if (++n === js.length) { w.terminate(); res(); } });
    w.on('error', rej);
  })));
  got.sort((a, b) => a.seed - b.seed);
  const FT = 0.3048, band = d => d == null ? 'no defender' : d >= 6 * FT ? 'wide open (6 ft +)' : d >= 4 * FT ? 'open (4-6 ft)' : 'contested (under 4 ft)';
  const rows = [];
  for (const g of got) {
    const R = JSON.parse(g.rel), S = JSON.parse(g.rec);
    for (const s of S) {
      const m = R.meter.filter(x => x.player === s.player && Math.abs(x.t - s.t) < 0.02).pop();
      const d = R.dec.filter(x => x.player === s.player && x.t <= s.t + 1e-9 && s.t - x.t < 3).pop();
      const off = m ? (m.m - m.at) * m.fill : null;            // s from the green's centre at release (early < 0)
      rows.push({ seed: g.seed, t: +s.t.toFixed(3), player: s.player, kind: s.kind, band: band(s.defDist), defDist: s.defDist, made: !!s.made, chance: s.chance,
        meter: m ? m.result : s.meter, offMs: off == null ? null : off * 1000, held: m ? m.held : null,
        plan: d ? (d.dunk ? 'dunk' : d.finish ? 'finish tap' : 'jump shot') : 'no bot decision', planHold: d ? d.hold : null, lagMs: d && m && m.held != null ? (m.held - d.hold) * 1000 : null, game: d ? d.game : null, why: d ? d.why : null, errMs: d && !d.finish ? d.err * 1000 : null, sdMs: d ? d.sd * 1000 : null });
    }
  }
  const med = a => { const b = a.filter(x => x != null).sort((x, y) => x - y); return b.length ? b[Math.floor((b.length - 1) / 2)] : null; };
  const mean = a => { const b = a.filter(x => x != null); return b.length ? b.reduce((s, x) => s + x, 0) / b.length : null; };
  const sdv = a => { const b = a.filter(x => x != null), mu = mean(b); return b.length > 1 ? Math.sqrt(b.reduce((s, x) => s + (x - mu) ** 2, 0) / (b.length - 1)) : null; };
  const f = (x, k = 0) => x == null ? '-' : x.toFixed(k), pc = (a, n) => n ? (100 * a / n).toFixed(0) + '%' : '-';
  const table = (title, key) => {
    console.log('\n' + title);
    console.log('| group | jump shots | early | green | late | median offset from green centre at release (ms) | timing error drawn: mean / sd (ms), jump-shot decisions | actual hold - planned hold: median (ms) | made |');
    console.log('|---|---|---|---|---|---|---|---|---|');
    const groups = [...new Set(rows.map(key))].sort();
    for (const k of groups) {
      const g = rows.filter(r => key(r) === k), n = g.length, e = g.filter(r => r.meter === 'early').length, gr = g.filter(r => r.meter === 'green').length, l = g.filter(r => r.meter === 'late').length;
      const errs = g.map(r => r.errMs);
      console.log('| ' + k + (n < 30 ? ' (under 30: not used)' : '') + ' | ' + n + ' | ' + pc(e, n) + ' | ' + pc(gr, n) + ' | ' + pc(l, n) + ' | ' + f(med(g.map(r => r.offMs))) + ' | ' + f(mean(errs), 1) + ' / ' + f(sdv(errs), 1) + ' (n ' + errs.filter(x => x != null).length + ', sd asked ' + f(mean(g.map(r => r.sdMs)), 1) + ') | ' + f(med(g.map(r => r.lagMs)), 1) + ' | ' + pc(g.filter(r => r.made).length, n) + ' |');
    }
  };
  console.log((five ? 'Watch 5v5' : '1v1 half court') + ', seeds ' + seed0 + '-' + (seed0 + matches - 1) + ', ' + minutes + ' min, settings ' + JSON.stringify(settings) + ': ' + rows.length + ' jump shots by bots');
  table('By openness (the defender\'s distance at the shot, shot record defDist):', r => r.band);
  table('By what the bot decided just before (its last startShot):', r => r.plan);
  table('Openness x decision:', r => r.band + ' / ' + r.plan);
  // the finish taps and dunks that came out as jump shots: what the game's finishFor said at the press, and why
  const failed = rows.filter(r => r.plan === 'finish tap' || r.plan === 'dunk'), reason = r => !r.why ? 'unknown' : !r.why.grounded ? 'in the air (not grounded)' : r.why.behind ? 'behind the rim' : r.game ? 'game said ' + r.game + ' at the decision' : 'out of range or not closing (finishFor null)';
  const rc = {}; for (const r of failed) { const k = r.plan + ': ' + reason(r) + ', ' + r.band; rc[k] = (rc[k] || 0) + 1; }
  console.log('\nFinish taps and dunks graded as jump shots: ' + failed.length + ' (of ' + rows.length + ' jump shots); what the game\'s finishFor (src/finishing.js 35) saw at the decision:');
  for (const [k, n] of Object.entries(rc).sort((a, b) => b[1] - a[1])) console.log('  ' + String(n).padStart(4) + '  ' + k);
  const out = opt('--json', null); if (out) fs.writeFileSync(out, JSON.stringify(rows));
})().catch(e => { console.error(e); process.exit(1); });
