// stall-find.js: finds the stretches where a full-court bot game stops moving (M35, measure only).
//
//   node tools/stall-find.js [--sizes 1,2,5] [--seeds 1-20] [--out FILE.json] [--jsonl FILE]
//   --jsonl FILE: one line per game appended as it finishes (M60, tools/stall-hunt.js): the game, its stalls, its WARN lines and any
//   exception that stopped it (a game that throws is recorded, not fatal).
//
// Each game is a full-court Watch bots game (every seat a bot, 10-minute clock), played headless through the frame loop's control and
// physics (window.__demo.play), the same loop the browser runs: 1v1 and 2v2 as the game menu sets them up (teamSizeSet, watchSet), 5v5
// through Tools > Watch 5v5 (fiveWatch; needs the fiveOn code, M33). A game runs to the final horn or 2400 s of sim time.
//
// A STALL is a stretch of more than 10 s of sim time (the game clock stops on dead balls, so sim time is the time a watcher waits) with
// no change of possession, no shot, and the ball in nobody's control or held without a dribble: every 0.1 s the ball is loose
// (ctl.state 'free'), held ('held') or held by the off-ball teammate ('mate'); a dribble, a shot or a new possession ends it.
// Its KIND is what the ball was doing most of the stretch: 'loose', 'held' or 'mate'. For each stall it keeps the state at its start
// (players, distances to the ball, rules clocks and counts) and the log lines around its start, so the code that keeps it going can be
// read off (BOT ... loose ball, lets it go; RULES Closely guarded ...).
'use strict';
const fs = require('fs');
const { createContext } = require('../sim/context');

const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '1,2,5').split(',').map(Number);
const [S0, S1] = arg('--seeds', '1-20').split('-').map(Number);
const OUT = arg('--out', null), JSONL = arg('--jsonl', null);
// --set key=value,key=value: tuning values for every game (e.g. keepAfterMake=1,holdCount=held)
const TS = require('./test-settings'), RUN = TS.fromArgs(args), SET = RUN.settings;   // M46: the /test/ list (test-settings.json); --build main, --fouls on|off, --set k=v,...

const GAME = size => `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  const stalls = [], MIN = 10, CAP = 2400;
  let cur = null, lastEv = '';
  const ev = () => STATS.shots.length + '|' + roles.pl + '|' + rules.box.home.poss + '|' + rules.box.away.poss;
  const snap = () => {
    const b = ballBody.translation(), on = players.filter(playerOn);
    return { sim: +simTime.toFixed(2), game: +rules.game.toFixed(2), shotClock: +rules.shot.toFixed(2), phase: rules.phase, ball: [+b.x.toFixed(2), +b.y.toFixed(2), +b.z.toFixed(2)],
      state: ctl.state, dead: !!ctl.dead, closeT: +(rules.closeT || 0).toFixed(2), onBall: roles.pl, att: CTX.att && CTX.att.id,
      players: on.map(p => { const t = p.body.translation(); return { id: p.id, role: p.role, dBall: +Math.hypot(t.x - b.x, t.z - b.z).toFixed(2) }; }) };
  };
  while (rules.phase !== 'over' && simTime < CAP) {
    D.play(12, pad);
    const e = ev(), st = ctl.state, stuck = st === 'free' || st === 'held' || st === 'mate';
    if (!stuck || e !== lastEv) {
      if (cur && cur.len > MIN) stalls.push(cur);
      cur = null;
    }
    lastEv = e;
    if (!stuck) continue;
    if (!cur) cur = { start: snap(), len: 0, kinds: { free: 0, held: 0, mate: 0 }, closeRestarts: 0, lastClose: 0, deadShare: 0, gameRun: rules.game, n: 0 };
    cur.len = +(simTime - cur.start.sim).toFixed(2); cur.kinds[st]++; cur.n++;
    if (ctl.dead) cur.deadShare++;
    const c = rules.closeT || 0; if (cur.lastClose > 0 && c === 0 && st === 'held') cur.closeRestarts++; cur.lastClose = c;
    cur.gameRun = rules.game;
  }
  if (cur && cur.len > MIN) stalls.push(cur);
  const logs = window.__log.lines();
  const at = l => parseFloat(l);
  for (const s of stalls) {
    const t0 = s.start.sim;
    s.kind = s.kinds.free >= s.kinds.held + s.kinds.mate ? 'loose' : s.kinds.held >= s.kinds.mate ? 'held' : 'mate';
    s.deadShare = +(s.deadShare / s.n).toFixed(2); s.gameClockRan = +(s.start.game - s.gameRun).toFixed(2);
    s.logs = logs.filter(l => at(l) >= t0 - 1.5 && at(l) <= t0 + 2.5 && /RULES|BOT|DEFEND|MATE|HELP|CALL/.test(l)).slice(0, 40);
    s.letGo = logs.filter(l => at(l) >= t0 - 3 && at(l) <= t0 + s.len && /lets it go/.test(l)).map(l => l.replace(/^\\s*[\\d.]+s /, '').replace(/\\s+/g, ' '));
    delete s.lastClose; delete s.n;
  }
  const warns = {}; for (const l of logs) { const m = l.match(/^\\s*([\\d.]+)s (WARN|ERROR)\\s+(.*)$/); if (!m) continue; const k = m[2] + ' ' + m[3].replace(/-?\\d+(\\.\\d+)?/g, '#').slice(0, 140); (warns[k] = warns[k] || { n: 0, first: +m[1] }).n++; }
  return JSON.stringify({ over: rules.phase === 'over', sim: +simTime.toFixed(2), score: [rules.box.home.pts, rules.box.away.pts], stalls, warns });
})()`;

(async () => {
  TS.print(RUN);
  const out = { sizes: SIZES, seeds: [S0, S1], set: SET, games: [] };
  for (const size of SIZES) for (let seed = S0; seed <= S1; seed++) {
    let r;
    try {
      const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
      r = JSON.parse(g.run(GAME(size)));
    } catch (e) { r = { over: false, sim: null, score: [0, 0], stalls: [], warns: {}, error: String(e && e.message || e).split('\n')[0], stack: String(e && e.stack || '').split('\n').slice(0, 6).join('\n') }; }
    if (JSONL) fs.appendFileSync(JSONL, JSON.stringify({ size, seed, t: new Date().toISOString(), ...r }) + '\n');
    if (r.error) { console.error(size + 'v' + size + ' seed ' + seed + ': ERROR ' + r.error); out.games.push({ size, seed, ...r }); continue; }
    out.games.push({ size, seed, ...r });
    const st = r.stalls.reduce((a, s) => a + s.len, 0);
    console.error(size + 'v' + size + ' seed ' + seed + ': ' + (r.over ? 'over' : 'NOT OVER') + ' at ' + r.sim + ' s, ' + r.score.join('-') + ', ' + r.stalls.length + ' stalls, ' + st.toFixed(1) + ' s stalled');
  }
  // the table per game size
  const lines = ['| Game | Games | Not over (2400 s cap) | Sim time, s | Stalls | Time stalled, s (share) | Loose: stalls, s | Held: stalls, s | Teammate holds: stalls, s |', '|---|---|---|---|---|---|---|---|---|'];
  for (const size of SIZES) {
    const G = out.games.filter(x => x.size === size), S = G.flatMap(x => x.stalls), sim = G.reduce((a, x) => a + x.sim, 0), tot = S.reduce((a, s) => a + s.len, 0);
    const k = kind => { const L = S.filter(s => s.kind === kind); return L.length + ', ' + L.reduce((a, s) => a + s.len, 0).toFixed(0); };
    lines.push('| ' + size + 'v' + size + ' | ' + G.length + ' | ' + G.filter(x => !x.over).length + ' | ' + sim.toFixed(0) + ' | ' + S.length + ' | ' + tot.toFixed(0) + ' (' + (100 * tot / sim).toFixed(1) + '%) | ' + k('loose') + ' | ' + k('held') + ' | ' + k('mate') + ' |');
  }
  out.table = lines.join('\n');
  console.log(out.table);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
