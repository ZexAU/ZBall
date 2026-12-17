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
//
// A PLACEMENT (M62) is a physics step (1 / P.hz s) in which a player's body moves more than 0.5 m on the floor (a sprint at 10.5 m/s covers
// 0.09 m in a step; M51's jitter is 0.10 to 0.23 m), so the body was put there, not run there. The position is the one each role draws from
// (as restart-check.js reads it: the on-ball defender's defBody, a help or spot seat's p.h, the off-ball teammate's mate record, otherwise
// p.body), every player on the floor, every step. Each is kept with seed, sim time, who (id, seat, role before and after), distance, from
// and to, the game phase, whether the ball is free after a make, the last RULES line before it and the log lines around it. Watching costs
// nothing in the game: the loop plays the same steps in the same order (12 at a time, the stall check after each 12).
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
  // M62: placements, every physics step
  const PLACE = 0.5, places = [], r2 = v => Math.round(v * 100) / 100;
  const posOf = p => { if (p === CTX.dfn) { const t = defBody.translation(); return { x: t.x, z: t.z }; } if (p.role === 'help' || p.role === 'spot') return { x: p.h.x, z: p.h.z }; if (p === CTX.off && typeof mate !== 'undefined') return { x: mate.x, z: mate.z }; const t = p.body.translation(); return { x: t.x, z: t.z }; };
  let prevPos = null;
  const placeStep = () => {
    const now = new Map(players.filter(playerOn).map(p => [p, { ...posOf(p), role: p.role }]));
    if (prevPos) for (const [p, q] of now) { const a = prevPos.get(p); if (!a) continue; const d = Math.hypot(q.x - a.x, q.z - a.z);
      if (d > PLACE) places.push({ sim: +simTime.toFixed(3), id: p.id, seat: p.seat, role: q.role, rolePrev: a.role, d: r2(d), from: [r2(a.x), r2(a.z)], to: [r2(q.x), r2(q.z)],
        phase: rules.phase, afterMake: !!rules.afterMake, ctl: ctl.state, onBall: roles.pl }); }
    prevPos = now;
  };
  while (rules.phase !== 'over' && simTime < CAP) {
    for (let k = 0; k < 12; k++) { D.play(1, pad); placeStep(); }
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
  // what a placement follows: the last RULES line up to its step, leaving out the lines that only describe the ball in play (a catch, the
  // feet, the 5 s count, a gather); whether a restart (an inbound or check ball, rulesGive) was given in the same step; the time since the
  // last made basket
  const RL = /^\\s*[\\d.]+s RULES\\s+/, STATUS = /^(Ball caught|Both feet down|Holding the ball|Dribble picked up|First step|Pivot foot|Jump stop|Gather at|Possession:|Live after the)/;
  const txt = l => l.replace(RL, '').replace(/\\s+/g, ' ').trim();
  const rl = logs.filter(l => RL.test(l)), makes = rl.filter(l => /^(Two-pointer|Three-pointer|Basket) /.test(txt(l)));
  for (const q of places) {
    const t0 = q.sim, before = rl.filter(l => at(l) <= t0 + 0.005 && at(l) >= t0 - 30 && !STATUS.test(txt(l)));
    q.after = before.length ? txt(before[before.length - 1]) : '(no RULES line in the 30 s before)';
    const rs = rl.find(l => Math.abs(at(l) - t0) <= 0.01 && /^(Inbound|Check ball)/.test(txt(l))); q.restart = rs ? txt(rs).split('. ')[0] : null;
    const mk = makes.filter(l => at(l) <= t0 + 0.005); q.sinceMake = mk.length ? +(t0 - at(mk[mk.length - 1])).toFixed(2) : null;
    q.logs = logs.filter(l => at(l) >= t0 - 1.5 && at(l) <= t0 + 0.5).slice(-30).map(l => l.replace(/\\s+/g, ' ').trim());
  }
  // kept in the line: every placement in play (no restart in that step) first, then restart ones, 40 in all at most
  const placeN = places.length, placeMax = places.reduce((a, q) => Math.max(a, q.d), 0), inPlay = places.filter(q => !q.restart);
  return JSON.stringify({ over: rules.phase === 'over', sim: +simTime.toFixed(2), score: [rules.box.home.pts, rules.box.away.pts], stalls, warns, placeN, placeMax,
    placeInPlay: inPlay.length, places: [...inPlay, ...places.filter(q => q.restart)].slice(0, 40) });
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
    console.error(size + 'v' + size + ' seed ' + seed + ': ' + (r.over ? 'over' : 'NOT OVER') + ' at ' + r.sim + ' s, ' + r.score.join('-') + ', ' + r.stalls.length + ' stalls, ' + st.toFixed(1) + ' s stalled, ' + r.placeN + ' placements over 0.5 m' + (r.placeN ? ' (largest ' + r.placeMax.toFixed(2) + ' m, ' + r.placeInPlay + ' in play)' : ''));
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
  // M62: placements per game size (a body moved more than 0.5 m in one physics step)
  const pl = ['| Game | Games with a placement | Placements over 0.5 m | In play (no restart that step) | Largest, m |', '|---|---|---|---|---|'];
  for (const size of SIZES) { const G = out.games.filter(x => x.size === size && !x.error); pl.push('| ' + size + 'v' + size + ' | ' + G.filter(x => x.placeN).length + ' of ' + G.length + ' | ' + G.reduce((a, x) => a + (x.placeN || 0), 0) + ' | ' + G.reduce((a, x) => a + (x.placeInPlay || 0), 0) + ' | ' + G.reduce((a, x) => Math.max(a, x.placeMax || 0), 0).toFixed(2) + ' |'); }
  out.placeTable = pl.join('\n');
  console.log('\n' + out.placeTable);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
