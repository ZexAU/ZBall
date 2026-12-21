// cli.js: npm run sim -- --matches 1000 --seed 1
//
// Plays many headless matches across every CPU core and prints shooting percentages by zone. By default a match is
// the shooting drill in sim/match.js (a scripted shooter against the current defender, for calibration). With
// --rules half or --rules full it is a real game with the rules on (src/rules.js): possessions, out of bounds,
// shot and game clocks, played by a scripted scorer, and a box score is printed too.
// Match i uses seed (seed + i), so any match in a batch can be replayed on its own.
//
// Options (all optional):
//   --matches N        matches to play (default 100)
//   --seed S           first seed (default 1)
//   --minutes M        game minutes per match (default 10)
//   --threads T        worker threads (default: one per core)
//   --defender B       small, average, big, elite or off (default average)
//   --timing-ms MS     the shooter's hold-time spread in ms (default 45; bots in --rules games use the botTiming slider, 30, unless given)
//   --zones a,b        only these zones: close, mid, long2, corner3, three
//   --rules R          half or full: play games with the rules on instead of the drill (minutes = game clock)
//   --teammate         with --rules: put the teammate on the floor (default 1v1)
//   --team-size N      with --rules full: 5 plays 5v5 (M33 first cut, src/five.js: every seat a bot, the browser's Watch 5v5 loop)
//   --home H           with --rules: bot (default, src/bot.js) or script (the old scripted scorer) plays for home
//   --away A           with --rules: bot (default in 1v1) plays the defender's team's possessions, or off (skipped)
//   --home-style S     with --rules: the home bot's tendencies: balanced (default), gunner or slasher
//   --away-style S     the same for the away bot
//   --home-profile P   with --rules: the home bot plays a tuned style from src/botprofiles.js (balanced, gunner, slasher)
//   --away-profile P   the same for the away bot
//   --home-iq Q        with --rules: the home bot's basketball IQ (src/botiq.js): 0-100, a level (rookie, pro, allstar,
//                      superstar, hof), or traits, e.g. overall=60,selfKnowledge=95 (default 100)
//   --away-iq Q        the same for the away bot
//   --set key=value    any tuning value, as in the panel (repeat for more), e.g. --set rateThree=60
//   --out FILE         write the summary: .json (summary and every match's totals) or .csv (one row per zone)
//   --shots FILE.csv   write every shot, one row each
//   --replay SEED      play one match with that seed and print its session log
//   --label TEXT       a name for this batch on the stats dashboard (npm run stats)
//   --no-stats         don't save the games to stats/ (by default every game is saved there for the dashboard)
//   --stats-dir DIR    save them somewhere else (default stats/, or ZBALL_STATS_DIR)
'use strict';
const fs = require('fs'), os = require('os');
const { runInWorkers } = require('./pool');
const { runMatch, readout, mergeSums, mergeBox, boxText, ZONES } = require('./match');
const { openRun } = require('../tools/stats/store');

// An IQ spec from the command line: 60, allstar, or overall=60,selfKnowledge=95
function parseIq(v) {
  if (v === undefined) throw new Error('--home-iq / --away-iq need a value');
  if (!v.includes('=')) return isNaN(Number(v)) ? v : Number(v);
  const o = {}; for (const kv of v.split(',')) { const [k, n] = kv.split('='); o[k] = Number(n); }
  return o;
}
function parse(argv) {
  const o = { matches: 100, seed: 1, minutes: 10, threads: 0, defender: 'average', timingMs: 45, zones: null, set: {}, out: null, shots: null, replay: null, label: null, noStats: false, statsDir: null, rules: null, teammate: false, home: 'bot', away: null, homeStyle: null, awayStyle: null, homeIq: undefined, awayIq: undefined };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i], v = argv[i + 1];
    const num = () => { const n = Number(v); if (!Number.isFinite(n)) throw new Error(k + ' needs a number'); i++; return n; };
    switch (k) {
      case '--matches': o.matches = num(); break;
      case '--seed': o.seed = num(); break;
      case '--minutes': o.minutes = num(); break;
      case '--threads': o.threads = num(); break;
      case '--timing-ms': o.timingMs = num(); o.timingGiven = true; break;
      case '--defender': o.defender = v; i++; break;
      case '--zones': o.zones = v.split(','); i++; for (const z of o.zones) if (!ZONES.includes(z)) throw new Error('Unknown zone ' + z + ' (zones: ' + ZONES.join(', ') + ')'); break;
      case '--set': { const [key, val] = v.split('='); o.set[key] = val === 'true' ? true : val === 'false' ? false : isNaN(Number(val)) ? val : Number(val); i++; break; }
      case '--rules': o.rules = v; i++; if (!['half', 'full'].includes(v)) throw new Error('--rules is half or full'); break;
      case '--teammate': o.teammate = true; break;
      case '--team-size': o.teamSize = num(); if (o.teamSize !== 5) throw new Error('--team-size takes 5 (1v1 and 2v2 have their own options)'); break;
      case '--home': o.home = v; i++; if (!['bot', 'script'].includes(v)) throw new Error('--home is bot or script'); break;
      case '--away': o.away = v; i++; if (!['bot', 'off'].includes(v)) throw new Error('--away is bot or off'); break;
      case '--home-style': o.homeStyle = v; i++; break;
      case '--away-style': o.awayStyle = v; i++; break;
      case '--home-profile': o.homeProfile = v; i++; break;
      case '--away-profile': o.awayProfile = v; i++; break;
      case '--home-iq': o.homeIq = parseIq(v); i++; break;
      case '--away-iq': o.awayIq = parseIq(v); i++; break;
      case '--out': o.out = v; i++; break;
      case '--shots': o.shots = v; i++; break;
      case '--replay': o.replay = num(); break;
      case '--label': o.label = v; i++; break;
      case '--no-stats': o.noStats = true; break;
      case '--stats-dir': o.statsDir = v; i++; break;
      case '--help': case '-h': console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n')); process.exit(0);
      default: throw new Error('Unknown option ' + k + ' (try --help)');
    }
  }
  if (!['small', 'average', 'big', 'elite', 'off'].includes(o.defender)) throw new Error('--defender is small, average, big, elite or off');
  return o;
}

const botOpts = (style, iq, profile) => style || profile || iq !== undefined ? { ...(style ? { style } : {}), ...(profile ? { profile } : {}), ...(iq !== undefined ? { iq } : {}) } : undefined;
const jobFor = (o, seed, extra) => ({ seed, minutes: o.minutes, defender: o.defender !== 'off', defBuild: o.defender === 'off' ? undefined : o.defender, timingSd: o.timingMs / 1000, zones: o.zones || undefined, settings: o.set, rules: o.rules || undefined, teammate: o.teammate, teamSize: o.teamSize || undefined, botTimingSd: o.timingGiven ? o.timingMs / 1000 : undefined, home: o.home, away: o.away || undefined, homeBot: botOpts(o.homeStyle, o.homeIq, o.homeProfile), awayBot: botOpts(o.awayStyle, o.awayIq, o.awayProfile), ...extra });

function table(rows) {
  const head = ['Zone', 'Shots', 'Made', 'FG%', '±95%', 'Model chance', 'Green', 'Blocked', 'Avg contest'];
  const body = Object.values(rows).map(r => [r.label, r.att, r.made, r.pct.toFixed(1) + '%', r.ci95.toFixed(1), r.avgChance.toFixed(1) + '%', r.green.toFixed(1) + '%', r.blocked.toFixed(1) + '%', r.avgContest.toFixed(2)]);
  const w = head.map((h, i) => Math.max(h.length, ...body.map(b => String(b[i]).length)));
  const line = r => r.map((c, i) => i ? String(c).padStart(w[i]) : String(c).padEnd(w[i])).join('  ');
  return [line(head), w.map(n => '-'.repeat(n)).join('  '), ...body.map(line)].join('\n');
}

(async () => {
  let o;
  try { o = parse(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(2); }

  if (o.replay !== null) {
    const r = await runMatch(jobFor(o, o.replay, { keepLog: true, logMax: 1e7 }));
    console.log(r.log);
    console.log('\n' + table(readout(r.zones)));
    if (r.box) console.log('\n' + boxText(mergeBox({}, r.box)));
    return;
  }

  const threads = o.threads || (os.availableParallelism ? os.availableParallelism() : os.cpus().length);
  const kind = o.rules ? o.rules + ' court' + (o.teamSize === 5 ? ' 5v5' : o.teammate ? ' with teammate' : ' 1v1') : 'drill';
  const run = openRun({ source: o.rules ? 'sim' : 'drill', dir: o.statsDir, off: o.noStats,
    label: o.label || kind + ' ' + o.matches + 'x' + o.minutes + 'min' + (o.homeIq !== undefined ? ' home IQ ' + JSON.stringify(o.homeIq) : '') + (o.awayIq !== undefined ? ' away IQ ' + JSON.stringify(o.awayIq) : '') + (o.homeProfile || o.homeStyle ? ' home ' + (o.homeProfile || o.homeStyle) : '') + (o.awayProfile || o.awayStyle ? ' away ' + (o.awayProfile || o.awayStyle) : ''),
    config: { matches: o.matches, seed: o.seed, minutes: o.minutes, defender: o.defender, timingMs: o.timingMs, rules: o.rules || 'drill', teammate: o.teammate, home: o.home, away: o.away, homeStyle: o.homeStyle, awayStyle: o.awayStyle, homeProfile: o.homeProfile, awayProfile: o.awayProfile, homeIq: o.homeIq, awayIq: o.awayIq, set: o.set } });
  const jobs = []; for (let i = 0; i < o.matches; i++) jobs.push(jobFor(o, o.seed + i, { log: false, run: run.id, record: !o.noStats, tags: { label: o.label || undefined, set: Object.keys(o.set).length ? o.set : undefined } }));
  console.error('Playing ' + o.matches + (o.rules ? ' ' + o.rules + ' court games (' + (o.teammate ? 'with the teammate' : '1v1') + ')' : ' matches') + ' of ' + o.minutes + ' min (seeds ' + o.seed + ' to ' + (o.seed + o.matches - 1) + ') on ' + Math.min(threads, o.matches) + ' threads, defender ' + o.defender + ', timing spread ' + o.timingMs + ' ms');
  const t0 = Date.now();
  let sum = {}, simSec = 0, lastShown = 0, box = null;
  const shotsOut = o.shots ? fs.createWriteStream(o.shots) : null;
  const SHOT_COLS = ['seed', 'zone', 'd', 'three', 'range', 'rating', 'release', 'contest', 'defDist', 'meter', 'meterAt', 'chance', 'planned', 'made', 'how', 'blocked', 'flight', 't'];
  if (shotsOut) shotsOut.write(SHOT_COLS.join(',') + '\n');
  const perMatch = [], fivePlayers = {};
  await runInWorkers(jobs, {
    threads, strip: o.shots ? [] : ['shots'],
    onResult: (r, i, done, total) => {
      sum = mergeSums(sum, r.zones); simSec += r.simTime; run.add(r.record);
      if (r.box) box = mergeBox(box || {}, r.box);
      if (r.players) for (const p of r.players) { const f = fivePlayers[p.id] || (fivePlayers[p.id] = { team: p.team, name: p.name, games: 0, box: {} }); f.games++; for (const k in p.box || {}) f.box[k] = (f.box[k] || 0) + p.box[k]; }
      const tot = r.zones.total || { att: 0, made: 0 }, t3 = r.zones.all3 || { att: 0, made: 0 };
      perMatch.push({ seed: r.seed, ...(r.teamSize === 5 ? { finished: r.finished, score: [r.box.home.pts, r.box.away.pts], players: r.players.length } : {}), shots: tot.att, made: tot.made, threes: t3.att, threesMade: t3.made, wallMs: r.wallMs, ...(r.box ? { points: r.box.home.pts, possessions: r.box.home.poss } : {}) });
      if (shotsOut) for (const s of r.shots) shotsOut.write(SHOT_COLS.map(c => c === 'seed' ? r.seed : typeof s[c] === 'number' ? +s[c].toFixed(4) : s[c] ?? '').join(',') + '\n');
      const now = Date.now();
      if (now - lastShown > 2000 || done === total) {
        lastShown = now;
        const el = (now - t0) / 1000, left = el / done * (total - done);
        console.error('  ' + done + '/' + total + ' matches, ' + el.toFixed(0) + ' s' + (done < total ? ', about ' + left.toFixed(0) + ' s left' : ''));
      }
    },
  });
  if (shotsOut) shotsOut.end();
  run.close();
  const wall = (Date.now() - t0) / 1000, rows = readout(sum);
  perMatch.sort((a, b) => a.seed - b.seed);
  const pct3 = perMatch.filter(m => m.threes).map(m => m.threesMade / m.threes).sort((a, b) => a - b);
  const q = f => pct3.length ? +(100 * pct3[Math.min(pct3.length - 1, Math.floor(f * pct3.length))]).toFixed(1) : null;
  const summary = {
    config: { matches: o.matches, seed: o.seed, minutes: o.minutes, defender: o.defender, timingMs: o.timingMs, zones: o.zones || ZONES, set: o.set, threads, rules: o.rules || 'drill', teammate: o.teammate },
    speed: { wallSeconds: +wall.toFixed(1), gameSeconds: +simSec.toFixed(0), timesRealTime: +(simSec / wall).toFixed(0), perThread: +(simSec / wall / Math.min(threads, o.matches)).toFixed(0) },
    zones: rows,
    box: box || undefined,
    // the league calibration target (docs/shooting-stats.md): team three-point percentage between 30% and 40%
    threePointTarget: rows.all3 ? { pct: rows.all3.pct, target: '30-40%', inTarget: rows.all3.pct >= 30 && rows.all3.pct <= 40, perMatchMedian: q(0.5), perMatchMiddle80: [q(0.1), q(0.9)] } : null,
    matches: perMatch,
  };
  console.log('\n' + table(rows));
  if (summary.threePointTarget) console.log('\nThree-point percentage ' + rows.all3.pct + '% (target 30-40%: ' + (summary.threePointTarget.inTarget ? 'inside' : 'outside') + '). Per match: median ' + q(0.5) + '%, middle 80% from ' + q(0.1) + '% to ' + q(0.9) + '%.');
  if (box) console.log('\n' + boxText(box) + '\n');
  if (Object.keys(fivePlayers).length) {
    summary.players = fivePlayers;
    const cols = ['pts', 'fga', 'fgm', 'tpa', 'tpm', 'fta', 'ftm', 'oreb', 'dreb', 'stl', 'tov', 'pf'];
    console.log('Box score per player (totals over ' + perMatch.length + ' games; ' + perMatch.filter(m => m.finished).length + ' finished):\n' + ['Player       Games  ' + cols.map(c => c.padStart(5)).join('')].concat(Object.values(fivePlayers).map(f => (f.name.padEnd(12) + String(f.games).padStart(6) + '  ' + cols.map(c => String(f.box[c] || 0).padStart(5)).join('')))).join('\n') + '\n');
  }
  console.log('Speed: ' + summary.speed.gameSeconds + ' s of game time in ' + summary.speed.wallSeconds + ' s, ' + summary.speed.timesRealTime + 'x real time (' + summary.speed.perThread + 'x per thread).');
  if (o.out) {
    if (o.out.endsWith('.csv')) {
      const cols = ['zone', 'label', 'att', 'made', 'pct', 'ci95', 'avgChance', 'green', 'blocked', 'avgContest'];
      fs.writeFileSync(o.out, cols.join(',') + '\n' + Object.entries(rows).map(([k, r]) => cols.map(c => c === 'zone' ? k : c === 'label' ? '"' + r.label + '"' : r[c]).join(',')).join('\n') + '\n');
    } else fs.writeFileSync(o.out, JSON.stringify(summary, null, 2) + '\n');
    console.log('Summary written to ' + o.out);
  }
  if (o.shots) console.log('Every shot written to ' + o.shots);
  if (run.file) console.log('Games saved for the stats dashboard (npm run stats): ' + run.file);
})().catch(e => { console.error(e); process.exit(1); });
