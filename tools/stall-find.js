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
//
// M93: each game also keeps choiceAgg (the CHOICE lines the game logs, one per bot choice, summed with the possession each falls in; printed by
// tools/stall-hunt-sum.js) and endLineLost (every end-line throw-in after a make: lost, kept), and the run prints both per game size.
//
// M106: --track FILE keeps where everyone was and what came of it, so a night's games can be learned from with no game code and no re-run.
// One tab-separated file a game (FILE-<size>v<size>-<seed>.tsv, gzipped when FILE ends in .gz), three kinds of line, each kind named by a header
// line (H) before it: G, the game (seed, explore level, builds, commit, score, frozen or not); P, one line a possession (team, how it started, how
// it ended, its points and the other side's, the points of the next possession, start and end t); R, --track-rate rows a second of sim time
// (default 5): seed, possession number, physics step, t, game clock, shot clock, team on the ball, phase, ball x y z, its state, the throw-in
// stage, who has it, and for each seat x, z, vx, vz, feet above the floor, facing, his bar, his last CHOICE action and whether it was drawn.
// A README.md beside the files gives the units, the court and the sides. It only reads the game: the same seed plays the same steps and writes
// the same log with --track on or off. M137: --track-fine N (default 30; 0 = none) adds F lines, N rows a second in step with the game, from 0.5 s before to 2 s
// after each shot, pass, poke, loose ball and touch of rim or board (FINE_AT, read off the log's own lines); the R rows stay as they are. --probe FILE --probe-steps a,b,c (used by tools/track-check.js): the raw positions at those steps.
'use strict';
const fs = require('fs');
const { createContext } = require('../sim/context');
const SUM = require('./stall-hunt-sum');   // M93: choiceCollect, endLineLost (the summary's own readers, so a game and the morning table count alike)

const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '1,2,5').split(',').map(Number);
const [S0, S1] = arg('--seeds', '1-20').split('-').map(Number);
const OUT = arg('--out', null), JSONL = arg('--jsonl', null);
const TRACK = arg('--track', null), TRACK_RATE = +arg('--track-rate', 5);   // M106: positions and outcomes, TRACK_RATE rows a second of sim time
const TRACK_FINE = +arg('--track-fine', 30);   // M137: rows a second round the moments that matter (0: none)
if (!(TRACK_FINE === 0 || (Number.isInteger(120 / TRACK_FINE) && 120 / TRACK_FINE >= 1))) { console.error('--track-fine: 0, or rows a second that divide 120 (30, 40, 60)'); process.exit(1); }
const PROBE = arg('--probe', null), PROBE_STEPS = (arg('--probe-steps', '') || '').split(',').filter(Boolean).map(Number);   // M106: tools/track-check.js
const LOGF = arg('--log', null);
const STATSF = arg('--stats', null);   // M82: --stats FILE appends each game's stats record (src/stats.js statsRecord) as a { type: 'game' } line, the format tools/stats/store.js reads
const FROZEN_S = +arg('--frozen', 120);   // M78: sim seconds in one stall before a game is called frozen and ended (tests can lower it)
// M73: --builds average puts every seat on one build: the balanced preset's spread scaled to 75 overall by the rating budget (each rating
// 25 + k x (balanced - 25), 25 being costFreeBelow, k found by bisection), at 1.98 m with the typical wingspan and weight for that height
// (limitWingspan, limitMassTypical: data/reference/physical-limits.json), every bot the same profile (hand-tuned balanced) and IQ (100).
// --builds default (the default) is today's builds.
// M92: --thaw key=value,...: when a game has been stuck in one stall for --thaw-at (40) sim seconds, these tuning values are set in the running
// game, once; the line then says how long the stall went on after that (the same stuck bodies, only the switch changed).
const THAW = (() => { const t = arg('--thaw', null), o = {}; if (!t) return null; for (const kv of t.split(',')) { const [k, v] = kv.split('='); o[k] = isNaN(+v) ? v : +v; } return o; })(), THAW_AT = +arg('--thaw-at', 40);
const BUILDS = arg('--builds', 'default');
if (!['average', 'default'].includes(BUILDS)) { console.error('--builds must be average or default'); process.exit(1); }
const AVG_JS = `
  const AVG_H = 1.98, bal = PLAYER_PRESETS.balanced, free = P.costFreeBelow, ids = Object.keys(RATINGS).filter(id => !RATINGS[id].body);
  const balR = {}; { const was = pickBuild(); for (const k of BUILD_KEYS) if (bal[k] !== undefined) P[k] = bal[k]; P.decel = Math.round(P.accel * DEFAULTS.decel / DEFAULTS.accel);
    for (const id of ids) balR[id] = ratingOf(id); Object.assign(P, was); }
  const put = k => { P.plHeight = AVG_H; P.plWingspan = +limitWingspan(AVG_H).toFixed(3); P.plWeight = +limitMassTypical(AVG_H).toFixed(1);
    for (const id of ids) ratingWrite(id, Math.round(free + k * (balR[id] - free))); };
  let lo = 0, hi = 1.5; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; put(m); if (buildOverall().exact > 75) hi = m; else lo = m; }
  put(lo); if (Math.abs(buildOverall().exact - 75) > Math.abs((put(hi), buildOverall().exact) - 75)) put(hi); else put(lo);
  const AVG = pickBuild(), AVG_K = lo;
  Object.assign(P, { oppBuild: 'custom', defPreset: 'custom', defHeight: P.plHeight, defWingspan: P.plWingspan, defWeight: P.plWeight, defStrength: P.rateStrength,
    defVertical: kitVertical(P), defBlock: P.rateBlock, defPerim: P.ratePerim, defRebound: P.rateRebound, oppIQ: 100 });`;
const AVG_AFTER_JS = `
  for (const p of players) { const b = p.bot || (p.id === 'home1' && typeof homeBot !== 'undefined' ? homeBot : null); if (b) { b.iqSpec = 100; b.configure({ profile: undefined }); } }
  for (const p of players) if (p !== H1) p.kit = { off: { ...H1.kit.off }, def: { ...H1.kit.def } };
  if (CTX.att && CTX.dfn) { Object.assign(P, CTX.att.kit.off, CTX.dfn.kit.def); if (typeof applyPlayerSize === 'function') applyPlayerSize(); }
  const buildList = players.filter(playerOn).map(p => { const b = p.bot || (p.id === 'home1' && typeof homeBot !== 'undefined' ? homeBot : null);
    return { id: p.id, kit: JSON.stringify([p.kit.off, p.kit.def]), profile: b ? (b.profile || 'hand-tuned ' + (b.style || 'balanced')) : 'placeholder (no bot)', iq: b ? String(b.iqSpec) : '-' }; });
  const ratings = Object.fromEntries(Object.keys(RATINGS).map(id => [id, +ratingOf(id).toFixed(1)]));
  const builds = { mode: 'average', overall: buildOverall().overall, exact: +buildOverall().exact.toFixed(2), k: +AVG_K.toFixed(4), ratings, build: AVG,
    seats: buildList.length, sameKit: new Set(buildList.map(x => x.kit)).size === 1, sameBot: new Set(buildList.filter(x => x.iq !== '-').map(x => x.profile + '|' + x.iq)).size === 1,
    bots: [...new Set(buildList.map(x => x.profile + ', IQ ' + x.iq))], list: buildList };`;
   // M64: --log FILE writes each game's whole log to FILE-<size>v<size>-<seed>.txt (hand checks)
// --set key=value,key=value: tuning values for every game (e.g. keepAfterMake=1,holdCount=held)
const TS = require('./test-settings'), RUN = TS.fromArgs(args), SET = RUN.settings;   // M46: the /test/ list (test-settings.json); --build main, --fouls on|off, --set k=v,...
// HELD OUT OF THE NIGHT (Mediator rule 18: a night takes no change to play whose long tests are not done). Switches that are off in the games stall-hunt.js starts (--jsonl), on everywhere else;
// --set wins over it, and the record's "set" shows it. One entry a task (name: value), taken out with its verdict.
const NIGHT_OFF = { dribbleAway: 0, catchShoot: 0, freshEyes: 0, guardArrive: 0, lookStill: 0 };   // M159, M161, M183, M179, M189, until a guard who arrives is Done (M192); lookStill (M187) until M194
if (args.includes('--jsonl')) for (const k in NIGHT_OFF) if (!(k in SET)) SET[k] = NIGHT_OFF[k];

const GAME = (size, SEED = 0) => `(() => {
  ${TS.applyJs(SET)}
  ${BUILDS === 'average' ? AVG_JS : ''}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  ${BUILDS === 'average' ? AVG_AFTER_JS : 'const builds = { mode: \'default\' };'}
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
  // M77: the shooter's fatigue bar and maximum at each shot and finish (dunks included), read the step the shot leaves the hand
  // (STATS.cur, src/stats.js statsShotStart); free throws left out; empty with fatigueOn off
  const fatShots = []; let fatCur = null;
  const fatStep = () => { const c = STATS.cur; if (!c || c === fatCur) return; fatCur = c;
    if (c.ft || typeof fatigueOn !== 'function' || !fatigueOn()) return; const p = players.find(q => q.id === c.player);
    if (p && p.fat) fatShots.push({ t: +simTime.toFixed(2), id: p.id, kind: c.kind, bar: +p.fat.s.toFixed(3), max: +p.fat.c.toFixed(3) }); };
  // M90: per seat, each step: passes caught (a pass let go by a team-mate, next held by him), times on the ball (spells holding or dribbling it), times
  // guarding it (spells as the on-ball defender while it is held or dribbled)
  const seatN = {}, sn = id => seatN[id] = seatN[id] || { caught: 0, onBall: 0, guards: 0 }; let sOn = null, sGuard = null, sPass = null, pOpen = null, sThrow = null, lastSh = null, shotAt = null, shotN = 0; const passes = [], lowShots = [];
  const seatStep = () => { const held = ctl.state === 'held' || ctl.state === 'dribble', on = held ? CTX.att : null, gd = held && def.on ? CTX.dfn : null;
    if (ctl.state === 'free') { if (sOn) sPass = PASS_SOURCES.includes(loose.src) ? sOn : null; }
    if (on && on !== sOn) { sn(on.id).onBall++; if (sPass && sPass !== on && sPass.team === on.team) sn(on.id).caught++; sPass = null; }
    if (gd && gd !== sGuard) sn(gd.id).guards++;
    // M95: passes in play (no throw-ins): how far the man was at the release, and who had it next: him (done), another team-mate (other), the other side (lost), nobody (out)
    if (!on && sOn && ctl.state === 'free' && PASS_SOURCES.includes(loose.src) && !rules.inbound && CTX.att === sOn) { const a = playerBody.translation(), b = CTX.off.body.translation(); pOpen = { t: simTime, kind: loose.src, d: Math.hypot(a.x - b.x, a.z - b.z), to: CTX.off, from: sOn, team: sOn.team }; }
    if (pOpen) { const r = on ? (on.team !== pOpen.team ? 'lost' : on === pOpen.to ? 'done' : 'other') : rules.inbound || rules.phase !== 'live' ? 'out' : null;
      if (r) { passes.push({ t: +pOpen.t.toFixed(2), from: pOpen.from.id, to: pOpen.to.id, kind: pOpen.kind, d: +pOpen.d.toFixed(2), r, s: +(simTime - pOpen.t).toFixed(2) }); pOpen = null; } }
    if (on && on !== sOn && sOn && on.team === sOn.team && !pOpen && !rules.inbound && sThrow === sOn) passes.push({ t: +simTime.toFixed(2), from: sOn.id, to: on.id, kind: 'Chest pass', d: 0, r: 'done', s: 0 });   // caught in the step it left
    sThrow = on && ctl.pending && PASS_KINDS[ctl.pending.kind] && ctl.pending.kind !== 'shot' ? on : null;
    // M95 (CJ's case): every shot a 5v5 bot decides on, whom a pass would have reached at that moment, and its chance once it is gone
    const b = P.teamSize === 5 && on && on.bot, sh = b && b.shot; if (sh && sh !== lastSh) { lastSh = sh; const foes = players.filter(q => q.team !== on.team && playerOn(q)).map(q => ({ q, t: q.body.translation() }));
      shotAt = { t: +simTime.toFixed(2), id: on.id, clock: +rules.shot.toFixed(1), dead: deadBall(), open: typeof fivePassRead === 'function' ? players.filter(q => q !== on && q.team === on.team && playerOn(q) && !fivePassRead(q, foes, 1).why).map(q => q.id) : null }; }
    if (STATS.shots.length > shotN) { const r = STATS.shots[STATS.shots.length - 1]; shotN = STATS.shots.length; if (shotAt && r.chance != null && r.chance <= 0.05 && shotAt.id === (r.player || r.by || r.id)) lowShots.push({ ...shotAt, p: +r.chance.toFixed(3), dist: +(+r.d).toFixed(1) }); }
    sOn = on; sGuard = gd; };
  // M98: the attackers without the ball, every step of live play with a man on the ball (no throw-ins): steps within 0.5 m of a set spot (the three fiveSpot names), pairs of team-mates (the
  // handler in) within 1.5 m, the floor they use (2 m squares, the attacked end to the right); each seat's running; and every dead dribble beyond 10 m from the rim: who came at least 1 m nearer within 2 s, how it ended
  const offb = { steps: 0, spot: 0, pairSteps: 0, close: 0, closeBy: {}, cells: {}, run: {}, dead: [] }; let dNow = null, lastXZ = {};
  const offStep = () => { const on = ctl.state === 'held' || ctl.state === 'dribble' ? CTX.att : null, live = rules.phase === 'live';
    for (const p of players) { if (!playerOn(p)) continue; const t = posOf(p), q = lastXZ[p.id]; if (q && live) { const d = Math.hypot(t.x - q.x, t.z - q.z); if (d < 0.5) offb.run[p.id] = (offb.run[p.id] || 0) + d; } lastXZ[p.id] = t; }
    if (P.teamSize !== 5) return;
    const H = attacks(roles.pl), T = players.filter(p => playerOn(p) && p.team === roles.pl);
    if (live && on && !rules.inbound && !rules.afterMake) { for (const p of T) { if (p === on) continue; const t = posOf(p); offb.steps++; if ([3, 4, 5].some(n => { const q = fiveSpot(H, n); return Math.hypot(q.x - t.x, q.z - t.z) < 0.5; })) offb.spot++;
        const c = Math.floor(t.x * H.s / 2) + ',' + Math.floor(t.z / 2); offb.cells[c] = (offb.cells[c] || 0) + 1; }
      offb.pairSteps++; let near = false; for (let i = 0; i < T.length; i++) for (let j = 0; j < i; j++) { const a = posOf(T[i]), b = posOf(T[j]); if (Math.hypot(a.x - b.x, a.z - b.z) < 1.5) { near = true; const k = (T[i] === on || T[j] === on ? 'with the handler' : 'both without the ball') + (posOf(on).x * H.s > 0 ? ', ball in the half they attack' : ', ball in their own half'); offb.closeBy[k] = (offb.closeBy[k] || 0) + 1; } } if (near) offb.close++; }
    const b = on ? posOf(on) : null;
    if (dNow && !dNow.end) { const D = dNow, m = D.who; if (simTime - D.t <= 2 && on === m) for (const p of T) if (p !== m) { const t = posOf(p); D.min[p.id] = Math.min(D.min[p.id] ?? 99, Math.hypot(t.x - b.x, t.z - b.z)); }
      if (on !== m || !deadBall()) { D.end = rules.phase !== 'live' || rules.inbound ? 'violation, foul or out' : on && on.team !== m.team ? 'taken off him' : ctl.state === 'free' && PASS_SOURCES.includes(loose.src) ? 'pass' : track && track.kind === 'shot' && !track.done ? 'shot' : on && on.team === m.team ? 'pass' : 'loose ball';
        offb.dead.push({ t: +D.t.toFixed(2), id: m.id, rim: +D.rim.toFixed(1), came: Object.keys(D.min).filter(k => D.d0[k] - D.min[k] >= 1).length, held: +(simTime - D.t).toFixed(2), end: D.end }); dNow = null; } }
    if (!dNow && on && live && !rules.inbound && deadBall()) { const rim = Math.hypot(b.x - H.x, b.z - H.z); dNow = { t: simTime, who: on, rim, d0: {}, min: {}, end: rim < 10 ? 'near' : null }; for (const p of T) if (p !== on) { const t = posOf(p); dNow.d0[p.id] = Math.hypot(t.x - b.x, t.z - b.z); } }
    if (dNow && dNow.end === 'near' && !(on === dNow.who && deadBall())) dNow = null; };
  // M101: the thrower after a throw-in his side kept (from the touch inside): still out of bounds (body centre) 1 and 2 s on, if play is still live and his side's, and the bodies within 0.75 m of him then; and the handler's
  // dead dribbles beyond 12 m from the rim: did a team-mate on the court have a pass that would reach him at any time (fivePassRead, read every 0.1 s), and who was out; shots from beyond 12 m
  const thr = { n: 0, out1: 0, out2: 0, in2: 0, inS: [], held: 0, at: [], dead: [], shots: 0 }; let tB = null, tW = [], tD = null, tSh = 0;
  const thrStep = () => { if (P.teamSize < 2) return; const ib = rules.inbound, on = ctl.state === 'held' || ctl.state === 'dribble' ? CTX.att : null, live = rules.phase === 'live', out = p => { const t = posOf(p); return Math.abs(t.x) > COURT_X || Math.abs(t.z) > COURT_Z; };
    if (ib) tB = { team: ib.team, who: ib.stage === 'hold' ? CTX.att : tB && tB.who }; else if (tB) { if (tB.who && on && on.team === tB.team && on !== tB.who && live) { thr.n++; tW.push({ p: tB.who, team: tB.team, t: simTime, in: null }); } tB = null; }
    for (const w of tW) { if (!live || rules.inbound || roles.pl !== w.team) { w.end = true; continue; } const s = simTime - w.t, o = out(w.p); if (!o && w.in === null) { w.in = s; thr.inS.push(+s.toFixed(2)); }
      if (s >= 1 && !w.one) { w.one = true; thr.in2++; if (o) { thr.out1++; const t = posOf(w.p), near = players.filter(q => q !== w.p && playerOn(q) && Math.hypot(posOf(q).x - t.x, posOf(q).z - t.z) < 0.75).length; if (near) thr.held++; if (thr.at.length < 30) thr.at.push([+simTime.toFixed(2), w.p.id, w.p.role, r2(t.x), r2(t.z), near]); } } if (s >= 2) { if (o) thr.out2++; w.end = true; } }
    tW = tW.filter(w => !w.end);
    const H = attacks(roles.pl), a = on ? posOf(on) : null, far = a ? Math.hypot(a.x - H.x, a.z - H.z) : 0, dead = on && live && !ib && deadBall();
    if (STATS.shots.length > tSh) { tSh = STATS.shots.length; const r = STATS.shots[tSh - 1]; if (+r.d > 12) { thr.shots++; } }
    if (tD && !(dead && on === tD.p)) { const D = tD; tD = null; if (on !== D.p && !D.done) { D.done = true; tEnd.push(D); D.et = simTime; D.how = ctl.state === 'free' ? (track && track.kind === 'shot' && !track.done ? 'shot' : PASS_SOURCES.includes(loose.src) ? 'pass' : 'loose') : on && on.team === D.p.team ? 'pass' : live ? 'taken' : '5 s or whistle'; } }
    for (const D of tEnd) if (!D.r && (on || !live || ib)) D.r = !live || ib ? 'whistle' : on.team === D.p.team ? 'kept' : 'lost';
    for (const D of tEnd.filter(d => d.r || d.how !== 'pass')) thr.dead.push({ t: +D.t.toFixed(2), id: D.p.id, rim: +D.rim.toFixed(1), held: +(D.et - D.t).toFixed(2), how: D.how === 'pass' ? 'pass, ' + D.r : D.how, open: !!D.open, mateOut: !!D.out }); tEnd = tEnd.filter(d => !d.r && d.how === 'pass');
    if (!tD && dead && far > 12) tD = { p: on, t: simTime, rim: far, next: 0 };
    if (tD && simTime >= tD.next) { tD.next = simTime + 0.1; const foes = players.filter(q => playerOn(q) && q.team !== on.team).map(q => ({ q, t: posOf(q) })), M = players.filter(q => playerOn(q) && q.team === on.team && q !== on); if (M.some(out)) tD.out = true; if (!tD.open && M.some(q => !fivePassRead(q, foes, 1).why)) tD.open = true; } };
  let tEnd = [];
  // M91: rebounds and loose balls won per seat (won: the first to hold a ball nobody held that was not a rebound, a team-mate's pass caught, or a throw-in or the
  // ball after a make being fetched); the ball's centre inside a body (its capsule: radius PR, the player's own height, from his feet): steps by what the ball was
  // doing (loose or in flight; a throw-in's dead ball, which the rules hold at its spot; in another man's hands) and whose body; and two men of one team going for the same loose ball at once (p.goesT, set where a man's goal becomes the ball)
  const won = {}, wn = id => won[id] = won[id] || { reb: 0, loose: 0 }, inside = { free: 0, dead: 0, hand: 0, own: 0, spells: 0, who: {}, at: [] }, two = { steps: 0, n: 0, longest: 0, cur: 0, at: [] };
  let wOn = null, wPass = null, wFetch = false, wReb = {}, inWas = false;
  const rebOf = id => { const b = STATS.pbox[id] || {}; return (b.oreb || 0) + (b.dreb || 0); };
  const feetOf = p => p === CTX.att ? playerBody.translation().y - PLFEET : p === CTX.dfn ? defBody.translation().y - FEET : p === CTX.off ? mate.jy || 0 : p.h.jy || 0;
  const ballStep = () => { const held = ctl.state === 'held' || ctl.state === 'dribble', on = held ? CTX.att : null, b = ballBody.translation();
    for (const p of players) { if (!playerOn(p)) continue; const n = rebOf(p.id), d = n - (wReb[p.id] || 0); if (d > 0) { wn(p.id).reb += d; wReb[p.id] = n; if (p === on || p === wOn) wFetch = true; } else wReb[p.id] = n; }
    if (!on && wOn) { wPass = PASS_SOURCES.includes(loose.src) ? wOn : null; wFetch = false; }
    if (!on && (rules.inbound || rules.afterMake || rules.phase !== 'live' || (track && !track.done && track.kind === 'shot'))) wFetch = true; else if (!on && loose.src !== 'Shot') wFetch = wFetch && !!(rules.inbound || rules.afterMake);
    if (on && !wOn) { pend = { t: simTime, id: on.id, team: on.team, skip: wFetch || (wPass && wPass.team === on.team && wPass !== on), reb: won[on.id] ? won[on.id].reb : 0 }; wFetch = false; wPass = null; }
    if (pend && simTime - pend.t > 0.05) { if (!pend.skip && (won[pend.id] ? won[pend.id].reb : 0) === pend.reb) wn(pend.id).loose++; pend = null; }
    wOn = on;
    const pin = ctl.state === 'free' && rules.inbound && rules.inbound.stage === 'fetch' && !rules.inbound.endLine;   // the dead ball of a throw-in, held at its spot by the rules (src/rules.js)
    let hit = null; if (rules.phase === 'live') for (const p of players) { if (!playerOn(p)) continue; const t = posOf(p), f = feetOf(p), h = bodySize(p).h, y = Math.min(Math.max(b.y, f + PR), f + h - PR);
      if (Math.hypot(b.x - t.x, b.y - y, b.z - t.z) < PR) { if (p === on) { inside.own++; continue; } inside[on ? 'hand' : pin ? 'dead' : 'free']++; hit = p; const k = (on ? 'hand ' : pin ? 'dead ' : 'free ') + p.role; inside.who[k] = (inside.who[k] || 0) + 1; } }
    if (hit && !inWas) { inside.spells++; if (inside.at.length < 40) inside.at.push([+simTime.toFixed(2), pin ? 'dead' : ctl.state, loose.src, hit.id, hit.role, +b.y.toFixed(2)]); } inWas = !!hit;
    const g = { home: 0, away: 0 }; if (ctl.state === 'free' && rules.phase === 'live') for (const p of players) if (playerOn(p) && simTime - (p.goesT ?? -9) < 0.018) g[p.team]++;
    if (g.home > 1 || g.away > 1) { if (!two.cur) { two.n++; if (two.at.length < 40) two.at.push(+simTime.toFixed(2)); } two.steps++; two.cur += 1 / P.hz; two.longest = Math.max(two.longest, +two.cur.toFixed(3)); } else two.cur = 0; };
  let pend = null;
  // M99: passes a 5v5 bot kept at the release (the wind-up ended, the ball did not leave): what he did next with it, how the possession ended and its points from then on, and the most often one
  // man started and kept a pass to the same man in one possession; and for each pass that did leave (no throw-ins), whether the same read still called it open at that moment, read perfectly
  const kept = { at: [], most: 0, rel: [] }; let kW = null, kN = {}, kP = '', kO = null;
  const pts = t => rules.box[t].pts, isPass = pd => pd && pd.kind !== 'shot' && !pd.finish;
  const keptStep = () => { if (P.teamSize !== 5) return; const pos = roles.pl + rules.box.home.poss + '|' + rules.box.away.poss, hand = ctl.state === 'held' || ctl.state === 'dribble', live = rules.phase === 'live' && !rules.inbound;
    if (kO && kO.pos !== pos) { kO.k.pts = pts(kO.team) - kO.p0; kO.k.end = kO.k.pts > 0 ? 'scored' : kO.shots < STATS.shots.length ? 'missed' : 'no shot'; kO = null; }
    if (pos !== kP) { kP = pos; kN = {}; }
    if (kO && !kO.k.next) { const on = hand ? CTX.att : null; if (on && on.id === kO.k.from && !ctl.pending && ctl.state !== 'dribble' && live) { /* still holding it */ }
      else { kO.k.next = !live ? 'whistle' : ctl.state === 'dribble' && on.id === kO.k.from ? 'dribble' : ctl.pending ? (isPass(ctl.pending) ? (CTX.off.id === kO.k.to ? 'pass, same man' : 'pass, another man') : 'shot') : on && on.team === kO.team ? 'pass, caught at once' : on ? 'taken off him' : 'loose'; kO.k.held = +(simTime - kO.k.t).toFixed(2); } }
    if (kW && live && !ctl.pending && CTX.att === kW.from) {
      if (hand) { const K = { t: +simTime.toFixed(2), from: kW.from.id, to: kW.to.id, kind: kW.kind, dead: !!ctl.dead }; kept.at.push(K); const k = K.from + K.to; kN[k] = (kN[k] || 0) + 1; kept.most = Math.max(kept.most, kN[k]);
        if (!kO) kO = { k: K, pos, team: kW.from.team, p0: pts(kW.from.team), shots: STATS.shots.length }; }
      else if (ctl.state === 'free' && PASS_SOURCES.includes(loose.src)) kept.rel.push({ t: +simTime.toFixed(2), open: kW.open }); }
    kW = live && hand && isPass(ctl.pending) ? { from: CTX.att, to: CTX.off, kind: ctl.pending.kind, open: !fivePassRead(CTX.off, players.filter(o => o.team !== CTX.att.team && playerOn(o)).map(o => ({ q: o, t: posOf(o) })), 1, null, null, ctl.pending.kind).why } : null; };
  // M89: sim seconds in a throw-in, by stage (fetching the ball, holding it, the pass in the air), after a make (end) and the others
  const tiT = { fetch: 0, hold: 0, pass: 0, end: 0, side: 0 };
  const tiStep = () => { const ib = rules.inbound; if (!ib || rules.phase !== 'live') return; const d = 1 / P.hz; tiT[ib.stage] += d; tiT[ib.endLine ? 'end' : 'side'] += d; };
  // M96: while a throw-in is held, every step, from the body positions: opponents within 1 m of the thrower (centre to centre), touching him (two body radii and
  // the contact gap, src/contact.js), and with part of the body over the boundary line. began: it was so when he took the ball (then out: how long until it
  // ended); later: it came about afterwards (late: which, when, who, how far, his speed toward the thrower, the thrower's toward him, where). touchT: the last step an opponent touched him.
  const crowd = { n: 0, steps: 0, near: 0, touch: 0, over: 0, nearIn: 0, touchIn: 0, overIn: 0, nearLate: 0, touchLate: 0, overLate: 0, late: [], out: [], ends: [] }; let cr = null;
  const crowdStep = () => { const ib = rules.inbound, on = ib && ib.stage === 'hold' && rules.phase === 'live';
    if (!on || (cr && cr.t !== ib.holdT)) { if (cr) { crowd.n++; for (const k of ['near', 'touch', 'over']) { if (cr[k]) crowd[k + 'In']++; if (cr[k + 'L']) crowd[k + 'Late']++; } crowd.out.push(...cr.out); crowd.ends.push({ t: +simTime.toFixed(2), touchT: cr.touchT }); cr = null; } if (!on) return; }
    const first = !cr; if (first) cr = { t: ib.holdT, was: { near: new Set(), touch: new Set(), over: new Set() }, out: [], touchT: null };
    const a = playerBody.translation(), now = { near: false, touch: false, over: false }; crowd.steps++;
    for (const p of players) { if (!playerOn(p) || p.team === ib.team) continue; const t = posOf(p), d = Math.hypot(t.x - a.x, t.z - a.z);
      const is = { near: d < 1.0 - 1e-3, touch: d < 2 * PR + 0.045, over: Math.abs(t.x) > COURT_X - PR + 1e-3 || Math.abs(t.z) > COURT_Z - PR + 1e-3 };
      for (const k in is) { const W = cr.was[k]; if (is[k]) { now[k] = true; cr[k] = true; if (first) W.add(p.id); else if (!W.has(p.id)) { if (!cr[k + 'L'] && crowd.late.length < 400) { const v = roleMotion(p), n = { x: (a.x - t.x) / (d || 1), z: (a.z - t.z) / (d || 1) }; crowd.late.push([k, +simTime.toFixed(2), p.id, r2(d), r2(v.vx * n.x + v.vz * n.z), r2(-(pl.vx * n.x + pl.vz * n.z)), ib.endLine && !ib.wasOut ? 'walking out' : ib.endLine ? 'end line' : 'sideline']); } cr[k + 'L'] = true; } } else if (W.has(p.id)) { W.delete(p.id); cr.out.push([k, +(simTime - ib.holdT).toFixed(2)]); } } }
    for (const k in now) if (now[k]) crowd[k]++;
    if (now.touch) cr.touchT = +simTime.toFixed(2); };
  // M97: the defence, from the body positions on every step of live play with the ball in a man's hands (5v5). beat: an episode is the handler within 6 m of the rim with his
  // guard 0.3 m or more further from it; left: how many of the other four left their own man for him in it (over 0.8 m further from that man than when it began, over 0.5 m nearer
  // the handler, and nearer him than that man; the pairs are those when it began). alone: steps with some attacker with no defender within 3 m (aloneIn: the ball within 14 m of the rim).
  // dbl: steps with two defenders within 1.5 m of an attacker who has not got the ball. act: seconds a defender spends on each choice, by seat. rim: shots from within 2 m, and those with nobody within 1.5 m.
  const D97 = { steps: 0, stepsIn: 0, alone: 0, aloneIn: 0, dbl: 0, dblIn: 0, left: [0, 0, 0, 0, 0], rimN: 0, rimOpen: 0, act: {}, sw: 0 }; let ep = null, d97n = 0;
  const defStep97 = () => { if (P.teamSize !== 5) return;
    if (STATS.shots.length > d97n) { d97n = STATS.shots.length; const a = posOf(CTX.att), H = attacks(CTX.att.team); if (Math.hypot(a.x - H.x, a.z - H.z) < 2) { D97.rimN++; if (!players.some(q => playerOn(q) && q.team !== CTX.att.team && Math.hypot(posOf(q).x - a.x, posOf(q).z - a.z) < 1.5)) D97.rimOpen++; } }
    const live = (ctl.state === 'held' || ctl.state === 'dribble') && rules.phase === 'live' && !rules.inbound, end = () => { if (ep) { D97.left[ep.left.size]++; ep = null; } };
    if (typeof offDefOn === 'function' && offDefOn()) { D97.sw = OD.n; if (live) for (const p of players) if (p.team !== CTX.att.team && p !== CTX.dfn && p.od) { const A = D97.act[p.id] || (D97.act[p.id] = {}); A[p.od.k] = (A[p.od.k] || 0) + 1 / P.hz; } }
    if (!live) { end(); return; }
    const me = CTX.att, a = posOf(me), H = attacks(me.team), ar = Math.hypot(a.x - H.x, a.z - H.z), Ds = players.filter(q => playerOn(q) && q.team !== me.team).map(q => ({ q, t: posOf(q) })), near = ar < 14;
    D97.steps++; if (near) D97.stepsIn++;
    let al = false, db = false; for (const q of players) { if (!playerOn(q) || q.team !== me.team) continue; const t = posOf(q), ds = Ds.map(o => Math.hypot(o.t.x - t.x, o.t.z - t.z)); if (!ds.some(v => v < 3)) al = true; if (q !== me && ds.filter(v => v < 1.5).length > 1) db = true; }
    if (al) { D97.alone++; if (near) D97.aloneIn++; } if (db) { D97.dbl++; if (near) D97.dblIn++; }
    if (ep && ep.me !== me) end();
    if (!ep) { const g = posOf(CTX.dfn); if (ar < 6 && Math.hypot(g.x - H.x, g.z - H.z) > ar + 0.3) { ep = { me, left: new Set(), mates: Ds.filter(o => o.q !== CTX.dfn).map(o => { const man = guardOf(o.q), m = posOf(man); return { q: o.q, man, m0: Math.hypot(o.t.x - m.x, o.t.z - m.z), h0: Math.hypot(o.t.x - a.x, o.t.z - a.z) }; }) }; } }
    if (ep) { for (const e of ep.mates) { const t = posOf(e.q), m = posOf(e.man), dm = Math.hypot(t.x - m.x, t.z - m.z), dh = Math.hypot(t.x - a.x, t.z - a.z); if (dm > e.m0 + 0.8 && dh < e.h0 - 0.5 && dh < dm) ep.left.add(e.q.id); } if (ar > 7) end(); } };
  // M106: THE TRACK (only reads the game): every TRACK_RATE-th of a second of sim time a row of the ball and all ten men; each seat's last CHOICE line
  // is read off the session log as it is written (its lines are only read), so a row carries the action he was on at that step
  const TRK = ${TRACK || PROBE ? 'true' : 'false'}, TRK_EVERY = Math.max(1, Math.round(P.hz / ${TRACK_RATE})), PROBE_AT = new Set(${JSON.stringify(PROBE_STEPS)});
  // M137: the same at TRACK_FINE rows a second, only round a moment: a ball leaving a man's hands any way (HANDLE ... -> free: a shot, a pass, a poke, a fumble, a
  // block's ball), a touch of rim or board, a shot's end, a pass on the floor. The last half second is always kept ready, so a moment has what came before it.
  const FINE = TRK && ${TRACK_FINE} ? Math.max(1, Math.round(P.hz / ${TRACK_FINE || 1})) : 0, FINE_AT = /^ *[\\d.]+s (HANDLE +\\w+ -> free |RIM |BOARD |MISS |PASS +.*first hit the floor)/;
  const trk = { fine: [], ready: [], until: -1, step: 0, li: 0, ch: {}, rows: [], probe: [], seats: players.filter(playerOn).map(p => p.id).sort() };
  const f2 = v => (v == null || !isFinite(v)) ? '' : (Math.round(v * 100) / 100).toFixed(2), trkP = Object.fromEntries(players.map(p => [p.id, p]));
  const fineRow = () => { const b = ballBody.translation(), st = ctl.state, has = st === 'held' || st === 'dribble' ? CTX.att : st === 'mate' ? CTX.off : null, i2 = v => Math.round(v * 100), row = [trk.step, st, has ? has.id : '-', i2(b.x), i2(b.y), i2(b.z)];
    for (const id of trk.seats) { const p = trkP[id]; if (!p || !playerOn(p)) { row.push(0, 0, 0, 0, 0); continue; } const q = posOf(p), v = roleMotion(p); row.push(i2(q.x), i2(q.z), i2(v.vx), i2(v.vz), i2(feetOf(p))); }
    return row; };
  const trackStep = () => {
    trk.step++;
    const L = window.__log.lines(); if (L.length < trk.li) trk.li = 0;
    for (; trk.li < L.length; trk.li++) { const l = L[trk.li], i = l.indexOf(' CHOICE '); if (FINE && FINE_AT.test(l)) trk.until = trk.step + 2 * P.hz; if (i < 0 || i > 12) continue; const w = l.slice(i + 8).trim().split(' '); trk.ch[w[0]] = [w[1] + ':' + w[2], w[5] === 'drawn' ? 1 : 0]; }
    if (PROBE_AT.has(trk.step)) trk.probe.push({ step: trk.step, t: simTime, pos: Object.fromEntries(trk.seats.map(id => { const q = posOf(trkP[id]); return [id, [q.x, q.z]]; })) });
    if (FINE && trk.step % FINE === 0) { if (trk.step % TRK_EVERY) trk.ready.push(fineRow());   // a step with an R row needs no F row
      while (trk.ready.length && trk.ready[0][0] < trk.step - P.hz / 2) trk.ready.shift();
      if (trk.step <= trk.until) { trk.fine.push(...trk.ready); trk.ready.length = 0; } }
    if (trk.step % TRK_EVERY) return;
    const b = ballBody.translation(), st = ctl.state, ib = rules.inbound, has = st === 'held' || st === 'dribble' ? CTX.att : st === 'mate' ? CTX.off : null;
    const row = [${SEED}, (STATS.poss || []).length, trk.step, f2(simTime), f2(rules.game), f2(rules.shot), roles.pl, rules.phase, f2(b.x), f2(b.y), f2(b.z), st, ib ? ib.stage : '-', has ? has.id : '-'];
    for (const id of trk.seats) { const p = trkP[id]; if (!p || !playerOn(p)) { row.push('', '', '', '', '', '', '', '', ''); continue; }
      const q = posOf(p), v = roleMotion(p), c = trk.ch[id] || ['-', 0];
      row.push(f2(q.x), f2(q.z), f2(v.vx), f2(v.vz), f2(feetOf(p)), f2(v.yaw), f2(p.fat ? p.fat.s : null), c[0], c[1]); }
    trk.rows.push(row.join('\\t'));
  };
  const THAW = ${JSON.stringify(THAW)}; let thaw = null;
  const FROZEN = ${FROZEN_S}; let frozen = null;   // M78: sim seconds in one stall before the game is called frozen
  while (rules.phase !== 'over' && simTime < CAP) {
    for (let k = 0; k < 12; k++) { D.play(1, pad); placeStep(); fatStep(); seatStep(); ballStep(); offStep(); thrStep(); tiStep(); crowdStep(); defStep97(); keptStep(); if (TRK) trackStep(); }
    const e = ev(), st = ctl.state, stuck = st === 'free' || st === 'held' || st === 'mate';
    if (!stuck || e !== lastEv) {
      if (thaw && thaw.freed === null) thaw.freed = +(simTime - thaw.at).toFixed(2);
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
    if (THAW && !thaw && cur.len > ${THAW_AT}) { const b = ballBody.translation(); thaw = { at: +simTime.toFixed(2), freed: null, phase: rules.inbound ? 'throw-in' : rules.afterMake ? 'after a make' : 'loose ball', onBall: CTX.att.id,
      pos: players.filter(playerOn).map(p => { const t = posOf(p); return [p.id, p.role, r2(t.x), r2(t.z), r2(Math.hypot(t.x - b.x, t.z - b.z))]; }) }; Object.assign(P, THAW); log('FAILSAFE', 'Test: thaw after ' + cur.len + ' s'); }
    if (cur.len > FROZEN) { cur.frozen = true; frozen = cur.start.sim; break; }   // M78: a game frozen in one stall ends here and is recorded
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
  // M71: throw-ins (liveRestarts): each from the log, time from the ball going dead to the pass, intercepted, 5 s violations
  const TI = [], MK = { fg: 0, ft: 0 }; let ti = null;
  for (const l of rl) { const x = txt(l);
    if (/^Throw-in for /.test(x)) { ti = { t: at(l), pass: null, inter: false }; TI.push(ti); }
    else if (/^After the made (basket|free throw): the ball is dead under the basket/.test(x)) { ti = { t: at(l), pass: null, inter: false, end: true }; TI.push(ti); }   // M81: the end-line throw-in after a make
    else if (/^(Two-pointer|Three-pointer|Basket \\()/.test(x)) MK.fg++;
    else if (/^Free throw (\\d) of \\1 good/.test(x)) MK.ft++;
    else if (ti && /^Throw-in pass/.test(x)) ti.pass = +(at(l) - ti.t).toFixed(2);
    else if (ti && /^Throw-in touched in/.test(x)) { ti.inter = /intercepted/.test(x); ti.touched = true; }
    else if (ti && /5 seconds \\(throw-in\\)/.test(x)) ti.viol = true;
    else if (ti && /throw-in violation \\(stepped onto the court/.test(x)) ti.walkOn = true; }
  // M80: a throw-in passed but never touched inside before the next one (out untouched); shots taken from out of bounds
  for (let k = 0; k < TI.length - 1; k++) if (TI[k].pass != null && !TI[k].touched) TI[k].maybeOut = true;
  const outShots = (rules.on ? STATS.shots : []).filter(c => !c.ft && (Math.abs(c.x) > 7.5 || c.y < -1.6)), shotsOut = outShots.length, shotsOutAt = outShots.map(c => c.t.toFixed(2) + ' ' + c.kind + ' ' + c.x.toFixed(2) + ',' + c.y.toFixed(2));
  const TIs = TI.filter(q => !q.end);   // M81: the end-line ones after a make are counted on their own (endLine)
  const throwIns = { n: TIs.length, passes: TIs.filter(q => q.pass != null).map(q => q.pass), inter: TIs.filter(q => q.inter).length, viol: TIs.filter(q => q.viol).length, walkOn: TIs.filter(q => q.walkOn).length, outUntouched: TIs.filter(q => q.maybeOut).length, shotsOut, shotsOutAt };
  // M81: makes (field goals less and-ones, plus last free throws made) and the end-line throw-ins after them
  const EL = TI.filter(q => q.end), andOnes = rules.on && rules.box ? rules.box.home.andOne + rules.box.away.andOne : 0;
  const endLine = { makes: MK.fg - andOnes + MK.ft, fg: MK.fg, andOnes, ftLast: MK.ft, n: EL.length, passes: EL.filter(q => q.pass != null).map(q => q.pass), inter: EL.filter(q => q.inter).length, viol: EL.filter(q => q.viol).length, walkOn: EL.filter(q => q.walkOn).length };
  const placeN = places.length, placeMax = places.reduce((a, q) => Math.max(a, q.d), 0), inPlay = places.filter(q => !q.restart);
  // M64: THE BOTS' CHOICES, read from the game's own log lines (nothing in src/ changes): every decision a bot logs, per seat, and each
  // possession's first choice with the points it brought. The kinds below are the decisions the code logs today (docs/launcher.md).
  const seats = players.filter(playerOn).map(p => { const al = [p.name]; if (p.bot) al.push(p.bot.name); if (p.id === 'home1' && typeof homeBot !== 'undefined') al.push(homeBot.name);
    return { id: p.id, team: p.team, names: [...new Set(al)], style: p.bot ? p.bot.style || 'balanced' : (p.seat > 2 ? 'placeholder' : 'none'), iq: p.bot ? String(p.bot.iqSpec != null ? p.bot.iqSpec : 'default') : '-', h: +bodySize(p).h.toFixed(2), kinds: {} }; });
  const alias = seats.flatMap(st => st.names.map(n => [n, st])).sort((a, b) => b[0].length - a[0].length);
  const who = text => { for (const [n, st] of alias) if (text.startsWith(n + ':') || text.startsWith(n + ' ')) return st; return null; };
  const CH = [
    ['BOT', /: (attack|drive|shoot|pass|hold|reset) [\\d.]+ \\(/, m => 'offence: ' + m[1], true],
    ['BOT', /: (dunk|layup|three|two)\\b/, m => 'shot: ' + m[1], true],
    ['BOT', /: passes to the teammate and cuts/, () => 'offence: cuts after the pass', false],
    ['BOT', /: no finish from here .*keeps driving/, () => 'offence: no finish, keeps driving', false],
    ['BOT', /: cut back the other way/, () => 'offence: cut back', false],
    ['BOT', /: (lets go of R2 before the press|the finish is gone before the press|no finish from here \\(not in range or behind the rim\\): a jump shot)/, () => 'shot: finish dropped before the shot', false],
    ['BOT', /: boxed out, spins/, () => 'rebound: spins round the box-out', false],
    ['BOT', /: calls for the ball/, () => 'off the ball: call for it', false],
    ['BOT', /: shot up from .*: (crashes the glass|gets back)/, m => 'after a shot: ' + (m[1] === 'gets back' ? 'get back' : 'crash the glass'), false],
    ['BOT', /: dribble out on its side .*reaches for the ball/, () => 'defence: reach in', false],
    ['DEFEND', / runs back: /, () => 'defence: run back', false],
    ['DEFEND', / protects the rim/, () => 'defence: protect the rim', false],
    ['DEFEND', / leaves the rim: back to (the ball|guarding)/, m => 'defence: leave the rim (to ' + m[1] + ')', false],
    ['DEFEND', / helps: steps into the lane/, () => 'defence: help', false],
    ['DEFEND', / reads the (dunk|layup): (goes up with it|cannot)/, m => 'defence: ' + (m[2] === 'cannot' ? 'stay down at a finish' : 'go up at a finish'), false]];
  const decisions = [];
  for (const l of logs) {
    const m = l.match(/^\\s*([\\d.]+)s (\\w+)\\s+(.*)$/); if (!m || (m[2] !== 'BOT' && m[2] !== 'DEFEND')) continue;
    for (const [tg, re, kf, first] of CH) { if (tg !== m[2]) continue; const r = m[3].match(re); if (!r) continue; const st = who(m[3]); const k = kf(r);
      if (st) st.kinds[k] = (st.kinds[k] || 0) + 1; decisions.push({ t: +m[1], st, k, first }); break; }
  }
  // loose balls: the log line is written only when the bot changes its mind, so the per-ball count comes from the bot's own counters (bot.ic)
  for (const st of seats) { const p = players.find(q => q.id === st.id), b = p && (p.bot || (p.id === 'home1' && typeof homeBot !== 'undefined' ? homeBot : null));
    if (b && b.ic) { if (b.ic.go) st.kinds['loose ball: go'] = b.ic.go; if (b.ic.skip) st.kinds['loose ball: let go'] = b.ic.skip; } }
  // possessions (STATS.poss): the team's first offence or shot choice, and the points the team scored before the next possession
  const PS = STATS.poss || [], choices = { seats: seats.map(st => ({ id: st.id, team: st.team, style: st.style, iq: st.iq, h: st.h, kinds: st.kinds })), poss: [] };
  for (let i = 0; i < PS.length; i++) {
    const a = PS[i], b = PS[i + 1], t1 = b ? b.t : simTime, end = b || { home: rules.box.home.pts, away: rules.box.away.pts };
    const d = decisions.find(x => x.first && x.t >= a.t && x.t < t1 && x.st && x.st.team === a.team);
    choices.poss.push({ team: a.team, first: d ? d.k : '(none logged)', by: d ? d.st.style + ', IQ ' + d.st.iq : null, pts: (end[a.team] || 0) - (a[a.team] || 0) });
  }
  // M75: IS IT REAL? (a) attempts: the box (rules.box fga) against the shot record (every "Shot from" the log wrote when a shot left the hand,
  // free throws taken out, each given its kind by the FINISH line at the same moment) and against the stats rows, by kind; (b) to (e) below.
  const audit = { box: { fga: rules.box.home.fga + rules.box.away.fga, tpa: rules.box.home.tpa + rules.box.away.tpa }, log: {}, rec: {}, recFga: {} };
  { let ftNext = 0; const fin = [], shots = [];
    for (const l of logs) { const m = l.match(/^\\s*([\\d.]+)s (\\w+)\\s+(.*)$/); if (!m) continue; const t = +m[1];
      if (m[2] === 'RULES' && /^Free throw \\d+ of \\d+ for /.test(m[3])) ftNext++;
      if (m[2] === 'FINISH') { if (/^Dunk let go|^Dunk release/.test(m[3])) fin.push({ t, k: 'dunk' }); else if (/^Layup chance/.test(m[3])) fin.push({ t, k: 'layup' }); }
      if (m[2] === 'SHOT' && /^Shot from [\\d.]+ m(,|$)/.test(m[3])) { if (ftNext > 0) { ftNext--; shots.push({ t, k: 'ft' }); } else shots.push({ t, k: null }); } }
    for (const q of shots) { const f = q.k ? null : fin.find(f => Math.abs(f.t - q.t) < 0.02); const k = q.k || (f ? f.k : 'jump shot'); audit.log[k] = (audit.log[k] || 0) + 1; } }
  const kindOf = s => s.kind === 'ft' ? 'ft' : s.kind === 'dunk' || s.kind === 'layup' ? s.kind : 'jump shot';
  for (const s of STATS.shots) { const k = kindOf(s); audit.rec[k] = (audit.rec[k] || 0) + 1; if (s.fga && !s.fouled) audit.recFga[k] = (audit.recFga[k] || 0) + 1; }
  audit.logFga = Object.entries(audit.log).filter(([k]) => k !== 'ft').reduce((a, [, n]) => a + n, 0);
  // (b) effective number of plays: exp of the entropy of each team's first-choice mix (M64)
  const effN = a => { const c = {}; for (const x of a) c[x] = (c[x] || 0) + 1; const n = a.length; return n ? +Math.exp(-Object.values(c).reduce((h, v) => h + v / n * Math.log(v / n), 0)).toFixed(2) : null; };
  audit.plays = { home: effN(choices.poss.filter(p => p.team === 'home').map(p => p.first)), away: effN(choices.poss.filter(p => p.team === 'away').map(p => p.first)) };
  // (c) shot mix of field-goal attempts (stats rows the box counted): at the rim (0.91 m, the NBA's 0-3 ft), dunks, threes, the rest; pace per game minute
  const F = STATS.shots.filter(s => s.fga && !s.fouled && !s.ft), mins = ((P.gameMinutes || 10) * 60 - (rules.game || 0)) / 60;
  audit.mix = { fga: F.length, rim: F.filter(s => s.d <= 0.914).length, dunk: F.filter(s => s.kind === 'dunk').length, three: F.filter(s => s.three).length,
    mid: F.filter(s => !s.three && s.d > 0.914).length, rimK: F.filter(s => s.kind === 'dunk' || s.kind === 'layup' || s.d <= 0.914).length, minutes: +mins.toFixed(2), poss: (STATS.poss || []).length, pts: rules.box.home.pts + rules.box.away.pts };
  // (d) possession length, sim seconds from one possession's start to the next
  { const T = (STATS.poss || []).map(p => p.t).concat([simTime]), L = T.slice(1).map((t, i) => t - T[i]).sort((a, b) => a - b);
    audit.possLen = { n: L.length, median: L.length ? +L[Math.floor(L.length / 2)].toFixed(2) : null, under5: L.filter(x => x < 5).length }; }
  // (e) usage: each seat's share of its team's field-goal attempts and turnovers (statsPlayerBox)
  audit.usage = players.filter(playerOn).map(p => { const b = statsPlayerBox(p.id); return { id: p.id, team: p.team, fga: b.fga, tov: b.tov }; });
  // M106: one line a possession: how it started (STATS.poss how), how it ended (how the next one started; the last: the final horn, frozen or cut off),
  // its points and the other side's while it lasted (from the score at its start to the score at the next one's start), the next possession's points
  let trkOut = null;
  if (TRK) { const PS = STATS.poss || [], fin = { home: rules.box.home.pts, away: rules.box.away.pts }, P2 = [];
    for (let i = 0; i < PS.length; i++) { const a = PS[i], n = PS[i + 1], e = n || fin, o = a.team === 'home' ? 'away' : 'home';
      P2.push({ n: i + 1, team: a.team, start: a.how || '-', end: n ? n.how || '-' : frozen != null ? 'frozen' : rules.phase === 'over' ? 'the final horn' : 'cut off at ' + CAP + ' s', pts: e[a.team] - a[a.team], ptsOther: e[o] - a[o], skipped: a.skipped ? 1 : 0, t0: a.t, t1: n ? n.t : +simTime.toFixed(2) }); }
    for (let i = 0; i < P2.length; i++) P2[i].nextPts = P2[i + 1] ? P2[i + 1].pts : '';
    trkOut = { seats: trk.seats, rows: trk.rows.join('\\n'), fine: trk.fine, poss: P2, steps: trk.step, hz: P.hz, every: TRK_EVERY, probe: trk.probe,
      kits: players.filter(playerOn).map(p => ({ id: p.id, team: p.team, h: +bodySize(p).h.toFixed(2), kit: p.kit || null })) }; }
  return JSON.stringify({ track: trkOut, over: rules.phase === 'over', sim: +simTime.toFixed(2), score: [rules.box.home.pts, rules.box.away.pts], stalls, warns, placeN, placeMax, throwIns, endLine, tiT, crowd, d97: D97, pts: rules.box.home.pts + rules.box.away.pts, explore: P.explore, explored: typeof EXPLORED !== 'undefined' ? EXPLORED : null, possN: (STATS.poss || []).length, walkAt: rl.filter(l => /throw-in violation \\(stepped onto the court/.test(txt(l))).map(l => at(l)), thaw, failsafe: logs.filter(l => / FAILSAFE +(?=[^ ])(?!Test)/.test(l)).length,
    placeInPlay: inPlay.length, places: [...inPlay, ...places.filter(q => q.restart)].slice(0, 40), choices, builds, audit, fatShots, seatN, passes, lowShots, passRead: typeof FIVE !== 'undefined' && FIVE.read || null, frozen, frozenAfter: FROZEN, won, inside, two, offb, thr, kept,
    far: STATS.shots.filter(r => !r.ft && r.chance != null && r.chance <= 0.05).map(r => ({ t: +(+r.t).toFixed(2), id: r.player, kind: r.kind, d: +(+r.d).toFixed(1), p: +r.chance.toFixed(3) })),
    choiceLines: logs.filter(l => l.indexOf('CHOICE') >= 0), choicePoss: (STATS.poss || []).map(p => ({ t: p.t, team: p.team, home: p.home, away: p.away })), choiceEnd: { home: rules.box.home.pts, away: rules.box.away.pts },
    elLines: rl.filter(l => /After the made|Throw-in|Ball to|Steal by|Final:/.test(l)) });   // M93: read below (choiceAgg, endLineLost), not kept
})()`;

// M106: the track file of one game (see the top), and the README beside it
const COMMIT = (() => { try { return require('child_process').execFileSync('git', ['log', '-1', '--format=%h %ci'], { cwd: require('path').join(__dirname, '..'), encoding: 'utf8' }).trim(); } catch (_) { return '?'; } })();
const FINE_COLS = ['x', 'z', 'vx', 'vz', 'feet'], FINE_TEXT = 3;   // M137: the first FINE_TEXT columns of an F line (step, bstate, has) are never differences
const SEAT_COLS = ['x', 'z', 'vx', 'vz', 'feet', 'facing', 'bar', 'act', 'drawn'];
function writeTrack(size, seed, r) {
  const T = r.track, path = require('path');
  if (PROBE) fs.writeFileSync(PROBE, JSON.stringify({ size, seed, probe: T.probe }) + '\n');
  if (!TRACK) return;
  const head = ['seed', 'poss', 'step', 't', 'game', 'shot', 'team', 'phase', 'bx', 'by', 'bz', 'bstate', 'inbound', 'has', ...T.seats.flatMap(id => SEAT_COLS.map(c => id + '_' + c))];
  const PC = ['poss', 'team', 'start', 'end', 'pts', 'ptsOther', 'nextPts', 'skipped', 't0', 't1'], clean = v => String(v).replace(/[\t\n]/g, ' ');
  const G = { seed, size, explore: r.explore || 0, builds: BUILDS, commit: COMMIT, home: r.score[0], away: r.score[1], frozen: r.frozen != null ? 1 : 0, over: r.over ? 1 : 0, sim: r.sim,
    rate: TRACK_RATE, hz: T.hz, rows: T.rows ? T.rows.split('\n').length : 0, poss: T.poss.length, fine: T.fine.length ? TRACK_FINE : 0, fineRows: T.fine.length, seats: T.seats.join(','), set: JSON.stringify(SET || {}), kits: JSON.stringify(T.kits) };
  const fineHead = ['step', 'bstate', 'has', 'bx', 'by', 'bz', ...T.seats.flatMap(id => FINE_COLS.map(c => id + '_' + c))];
  const txt = ['H\tG\t' + Object.keys(G).join('\t'), 'G\t' + Object.values(G).map(clean).join('\t'),
    'H\tP\t' + PC.join('\t'), ...T.poss.map(q => 'P\t' + [q.n, q.team, q.start, q.end, q.pts, q.ptsOther, q.nextPts, q.skipped, q.t0, q.t1].map(clean).join('\t')),
    'H\tR\t' + head.join('\t'), ...(T.rows ? T.rows.split('\n').map(l => 'R\t' + l) : []),
    ...(T.fine.length ? ['F', 'f'].map(k => 'H\t' + k + '\t' + fineHead.join('\t')) : []), ...T.fine.map((f, i) => { const b = T.fine[i - 1];   // whole, or the differences from the line before when that is at most two fine steps back
      return b && f[0] - b[0] <= 2 * T.hz / TRACK_FINE ? 'f\t' + f.map((v, j) => j < FINE_TEXT ? v : v - b[j]).join('\t') : 'F\t' + f.join('\t'); })].join('\n') + '\n';
  const gz = /\.gz$/.test(TRACK), base = TRACK.replace(/\.gz$/, '').replace(/\.tsv$/, '') + '-' + size + 'v' + size + '-' + seed + '.tsv', dir = path.dirname(path.resolve(base));
  fs.mkdirSync(dir, { recursive: true });
  if (gz) fs.writeFileSync(base + '.gz', require('zlib').gzipSync(txt)); else fs.writeFileSync(base, txt);
  const rd = path.join(dir, 'README.md'); if (!fs.existsSync(rd)) fs.writeFileSync(rd, TRACK_README);
}
const TRACK_README = `# Track files (M106, tools/stall-find.js --track)

One file a game: game-<size>v<size>-<seed>.tsv(.gz). Tab-separated. The first column says what a line is; an H line names the columns of the lines of its kind below it.
Check a folder with: node tools/track-check.js <folder or file>.

## G: the game (one line)
seed, size (men a side), explore (the share of new 5v5 decisions that try another choice than the favourite, P.explore), builds (tools/stall-find.js --builds),
commit (the code that played it: short hash and date), home and away (final score), frozen (1: ended by tools/stall-find.js because one stall passed --frozen s),
over (1: the final horn), sim (sim seconds played), rate (rows a second of sim time), hz (physics steps a second), rows, poss, fine and fineRows (see F), seats (the seat order of the R columns),
set (tuning values set for the run), kits (each seat: team, height in m, ratings kit).

## P: one line a possession (STATS.poss, src/stats.js)
poss (1, 2, ... in order), team (home or away: the team with the ball), start (how it started, the game's own words), end (how it ended: how the next one started;
the last one: the final horn, frozen or cut off), pts (points the team with the ball scored from its start to the next possession's start), ptsOther (points the
other side scored in that time, e.g. after a foul), nextPts (pts of the next possession, which belongs to the other team unless the possession was kept), skipped
(1: a possession the rules gave without play, e.g. a held ball), t0 and t1 (sim seconds at its start and at the next one's start).
The pts and ptsOther of all possessions add up to the final score.

## R: one row every 1/rate s of sim time (the clock runs on through dead balls)
seed; poss (the possession it falls in, as in the P lines; 0 before the first); step (physics steps since the start, 1/hz s each); t (sim seconds); game (game clock
left, s); shot (shot clock left, s); team (home or away: the side the game calls on the ball); phase (live, dead, over, ...); bx by bz (the ball's centre, m); bstate
(held, dribble, free (loose or in flight), mate (held by the off-ball team-mate)); inbound (a throw-in's stage: fetch, hold, pass; - when none); has (the seat holding or
dribbling it; - when nobody). Then for each seat in the seats order, columns <seat>_x, _z (the body's position on the floor, m, the point the game draws him at),
_vx, _vz (his speed, m/s), _feet (his feet above the floor, m; 0 on the floor), _facing (the way he faces, radians: atan2 of x over z, 0 toward +z),
_bar (his fatigue bar, 1 full; empty with fatigue off), _act (his last CHOICE line: side:action, side off (attacking without the ball), def (defending off the ball) or
ball (the handler's or thrower's choice); - before his first), _drawn (1 if that choice was drawn by explore in place of his favourite).

## F and f: the moments that matter, finer (M137)
Columns as in R, fewer of them, in whole CENTIMETRES (cm/s for the speeds). An F line is the numbers themselves; an f line is the differences from the line before it
(F or f), but for step, bstate and has, which are always themselves: add them up from the last F line. At \`fine\` rows a second (the G line; 0: none, fineRows says how many), from 0.5 s before to 2 s after every ball that leaves a man's
hands (a shot, a pass, a poke, a fumble), touch of rim or board, end of a shot and pass on the floor. Only the steps that have no R row: put the two together by step
(step / hz is seconds since the first step) for every row there is. All of them stand after the R lines.

## Units, the court and the sides
Metres, seconds, m/s, radians; 2 decimals. The floor is y = 0; the court is 28 x 15 m, centre at 0,0: x from -14 to 14 along its length, z from -7.5 to 7.5 across.
The baskets are at x = +12.42 and x = -12.42 (y 3.05 m, z 0). In full-court games home (blue) attacks the basket at +x and away (red) the one at -x, all game
(src/rules.js attacks); half-court games use the +x basket for both.
`;

(async () => {
  TS.print(RUN);
  const out = { sizes: SIZES, seeds: [S0, S1], set: SET, games: [] };
  for (const size of SIZES) for (let seed = S0; seed <= S1; seed++) {
    let r;
    try {
      const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
      r = JSON.parse(g.run(GAME(size, seed)));
      // M93: the choices table's sums for this game (tools/stall-hunt-sum.js choiceCollect: every CHOICE line with the possession it falls in) and the
      // end-line throw-ins after a make (endLineLost: lost, kept); the raw lines are not kept in the file
      r.choiceAgg = SUM.choiceCollect(r.choiceLines, r.choicePoss, r.choiceEnd); r.endLineLost = SUM.endLineLost(r.elLines); r.tiRuns = SUM.throwInRuns(r.elLines);
      delete r.choiceLines; delete r.choicePoss; delete r.choiceEnd; delete r.elLines;
      if (LOGF) { const txt = JSON.parse(g.run('JSON.stringify(window.__log.lines())')).join('\n') + '\n', base = LOGF + '-' + size + 'v' + size + '-' + seed;   // M64: the whole log; M82: gzipped when FILE ends in .gz
        if (/\.gz$/.test(LOGF)) fs.writeFileSync(LOGF.replace(/\.gz$/, '') + '-' + size + 'v' + size + '-' + seed + '.txt.gz', require('zlib').gzipSync(txt)); else fs.writeFileSync(base + '.txt', txt); }
      if (r.track) writeTrack(size, seed, r); delete r.track;   // M106: the record is the same with --track on or off
      if (STATSF) { const rec = JSON.parse(g.run(`JSON.stringify(statsRecord({ source: 'hunt', seed: ${seed}, size: ${size} }))`));
        fs.appendFileSync(STATSF, JSON.stringify({ type: 'game', ...rec, id: 'hunt-' + size + 'v' + size + '-' + seed + '-' + Date.now().toString(36), source: 'hunt', tags: { size, seed, builds: BUILDS } }) + '\n'); }
    } catch (e) { r = { over: false, sim: null, score: [0, 0], stalls: [], warns: {}, error: String(e && e.message || e).split('\n')[0], stack: String(e && e.stack || '').split('\n').slice(0, 6).join('\n') }; }
    if (JSONL) fs.appendFileSync(JSONL, JSON.stringify({ size, seed, t: new Date().toISOString(), ...r }) + '\n');
    if (r.error) { console.error(size + 'v' + size + ' seed ' + seed + ': ERROR ' + r.error); out.games.push({ size, seed, ...r }); continue; }
    out.games.push({ size, seed, ...r });
    const st = r.stalls.reduce((a, s) => a + s.len, 0);
    console.error(size + 'v' + size + ' seed ' + seed + ': ' + (r.frozen != null ? 'FROZEN from ' + r.frozen + ' s' : r.over ? 'over' : 'NOT OVER') + ' at ' + r.sim + ' s, ' + r.score.join('-') + ', ' + r.stalls.length + ' stalls, ' + st.toFixed(1) + ' s stalled, ' + r.placeN + ' placements over 0.5 m' + (r.placeN ? ' (largest ' + r.placeMax.toFixed(2) + ' m, ' + r.placeInPlay + ' in play)' : '') + (r.failsafe ? ', fail-safe ' + r.failsafe : '') + (r.thaw ? ', thawed at ' + r.thaw.at + ' s (' + r.thaw.phase + ', ' + r.thaw.onBall + '): ' + (r.thaw.freed === null ? 'STILL STUCK' : 'going again ' + r.thaw.freed + ' s later') : ''));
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
  // M93: throw-ins after a make lost (M81's count) and, once the game writes them, the CHOICE table, per game size
  for (const size of SIZES) { const G = out.games.filter(x => x.size === size && !x.error && x.endLineLost), t = k => G.reduce((a, x) => a + (x.endLineLost[k] || 0), 0); if (!G.length) continue;
    console.log(`\n${size}v${size} throw-ins after a make: ${t('makes')} makes, lost ${t('lost')} (${t('makes') ? (100 * t('lost') / t('makes')).toFixed(1) : '-'}%): intercepted ${t('inter')}, out or a violation before a touch inside ${t('out')}, caught then out or a violation within 1.5 s ${t('caughtLost')}; kept after going out ${t('keptOut')}; kept ${t('kept')}; not passed ${t('notPassed')}`);
    const A = SUM.choiceMerge(G.map(x => x.choiceAgg)); console.log(A.lines ? SUM.choicePrint(A).join('\n') : `CHOICE lines: none in ${G.length} games`); }
  // M90: per seat over the games of each size
  for (const size of SIZES) { const G = out.games.filter(x => x.size === size && !x.error), ids = [...new Set(G.flatMap(x => x.audit.usage.map(u => u.id)))];
    const fga = id => G.reduce((a, x) => a + x.audit.usage.filter(u => u.id === id).reduce((b, u) => b + u.fga, 0), 0);
    const sum = (id, k) => G.reduce((a, x) => a + ((x.seatN[id] || {})[k] || 0), 0);
    console.log('\n| ' + size + 'v' + size + ' seat | Passes caught | Field goal attempts | Share of the team attempts | Times on the ball | Times guarding it |\n|---|---|---|---|---|---|\n' +
      ids.sort().map(id => '| ' + id + ' | ' + sum(id, 'caught') + ' | ' + fga(id) + ' | ' + (100 * fga(id) / Math.max(1, ids.filter(q => q.slice(0, 4) === id.slice(0, 4)).reduce((a, q) => a + fga(q), 0))).toFixed(0) + '% | ' + sum(id, 'onBall') + ' | ' + sum(id, 'guards') + ' |').join('\n')); }
  // M95 (CJ's case): shots at 5% or less, and whether a pass would have got there when he chose it. Late = 4 s or less on the shot clock
  for (const size of SIZES.filter(z => z === 5)) { const A = out.games.filter(x => x.size === size && !x.error).flatMap(x => x.lowShots.map(q => ({ seed: x.seed, ...q }))), late = A.filter(q => q.clock <= 4), L = A.filter(q => q.clock > 4), o = L.filter(q => q.open && q.open.length);
    console.log('\nShots at 5% or less: ' + A.length + '; late in the clock ' + late.length + '; of the rest ' + L.length + ', a pass was open for ' + o.length + (A.some(q => !q.open) ? ' (no read in this build)' : ''));
    for (const q of A) console.log('  seed ' + q.seed + ' ' + q.t + ' s ' + q.id + ' ' + q.dist + ' m, ' + (100 * q.p).toFixed(1) + '%, clock ' + q.clock + (q.dead ? ', dead dribble' : '') + ', open: ' + ((q.open || []).join(' ') || 'nobody')); }
  // M95: passes in play by distance, and why a handler had nobody to pass to
  for (const size of SIZES) { const G = out.games.filter(x => x.size === size && !x.error), A = G.flatMap(x => x.passes), R = G.map(x => x.passRead).filter(r => r && r.n); if (!G.length) continue;
    const row = (n, L) => '| ' + n + ' | ' + L.length + ' | ' + ['done', 'other', 'lost', 'out'].map(r => { const c = L.filter(x => x.r === r).length; return c + (L.length ? ' (' + (100 * c / L.length).toFixed(0) + '%)' : ''); }).join(' | ') + ' |';
    console.log('\n' + size + 'v' + size + ' passes in play: ' + (A.length / G.length).toFixed(1) + ' a game\n| Distance | Passes | Caught by him | Another team-mate | Lost to the other side | Out |\n|---|---|---|---|---|---|\n' +
      [['under 7 m', 0, 7], ['7 to 12 m', 7, 12], ['over 12 m', 12, 99]].map(([n, a, b]) => row(n, A.filter(x => x.d >= a && x.d < b))).join('\n') + '\n' + [...new Set(A.map(x => x.kind))].map(k => row(k, A.filter(x => x.kind === k))).join('\n'));
    if (R.length) { const n = R.reduce((a, r) => a + r.n, 0), none = R.reduce((a, r) => a + r.none, 0), why = {}; for (const r of R) for (const [k, v] of Object.entries(r.why)) why[k] = (why[k] || 0) + v;
      console.log('Pass weighings ' + n + ', nobody to pass to ' + none + ' (' + (100 * none / n).toFixed(0) + '%); men offered ' + R.reduce((a, r) => a + r.offered, 0) + ', ruled out: ' + Object.entries(why).map(([k, v]) => k + ' ' + v).join(', ')); } }
  // M91: rebounds and loose balls won per seat, the ball inside a body, two of one team on one loose ball
  for (const size of SIZES) { const G = out.games.filter(x => x.size === size && !x.error); if (!G.length) continue; const ids = [...new Set(G.flatMap(x => x.audit.usage.map(u => u.id)))].sort(), sum = f => G.reduce((a, x) => a + f(x), 0);
    console.log('\n| ' + size + 'v' + size + ' seat | Rebounds | Loose balls won |\n|---|---|---|\n' + ids.map(id => '| ' + id + ' | ' + ['reb', 'loose'].map(k => sum(x => (x.won[id] || {})[k] || 0)).join(' | ') + ' |').join('\n'));
    const who = {}; for (const x of G) for (const [k, v] of Object.entries(x.inside.who)) who[k] = (who[k] || 0) + v;
    console.log('Steps with the ball\'s centre inside a body: loose or in flight ' + sum(x => x.inside.free) + ', dead at a throw-in spot (the rules hold it there) ' + sum(x => x.inside.dead) + ', in a man\'s hands and inside another man ' + sum(x => x.inside.hand) + ', inside the man who has it ' + sum(x => x.inside.own) + '; by the body\'s role: ' + (Object.entries(who).map(([k, v]) => k + ' ' + v).join(', ') || 'none'));
    console.log('Two men of one team going for one loose ball: ' + sum(x => x.two.n) + ' times, ' + (sum(x => x.two.steps) / 120).toFixed(2) + ' s in all, longest ' + Math.max(...G.map(x => x.two.longest)).toFixed(2) + ' s'); }
  // M101: the thrower back on the court, and dead dribbles and shots from beyond 12 m
  for (const size of SIZES.filter(z => z > 1)) { const G = out.games.filter(x => x.size === size && !x.error); if (!G.length) continue; const sum = k => G.reduce((a, x) => a + x.thr[k], 0), D = G.flatMap(x => x.thr.dead), S = G.flatMap(x => x.thr.inS).sort((a, b) => a - b), c = {}; for (const d of D) { const e = c[d.how] = c[d.how] || [0, 0]; e[0]++; if (d.open) e[1]++; }
    console.log('\n' + size + 'v' + size + ' throw-ins kept ' + sum('n') + ', the side still had it 1 s later in ' + sum('in2') + ': the thrower still out then ' + sum('out1') + ' (a body within 0.75 m of him in ' + sum('held') + '), 2 s later ' + sum('out2') + '; back in after ' + (S.length ? S[Math.floor(S.length / 2)] + ' s in the median, longest ' + S[S.length - 1] + ' s' : '-'));
    console.log('Shots from beyond 12 m: ' + sum('shots') + ' (' + D.filter(d => d.how === 'shot').length + ' from a dead dribble); dead dribbles beyond 12 m: ' + D.length + ', a team-mate could be passed to at some moment in ' + D.filter(d => d.open).length + ', one was out of bounds at some moment in ' + D.filter(d => d.mateOut).length + '; how they ended (of them with such a team-mate): ' + (Object.entries(c).map(([k, v]) => k + ' ' + v[0] + ' (' + v[1] + ')').join(', ') || 'none')); }
  // M98: the attackers without the ball
  for (const size of SIZES.filter(z => z === 5)) { const G = out.games.filter(x => x.size === size && !x.error); if (!G.length) continue; const sum = f => G.reduce((a, x) => a + f(x), 0), pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + '%';
    const steps = sum(x => x.offb.steps), cells = {}; for (const x of G) for (const [k, v] of Object.entries(x.offb.cells)) cells[k] = (cells[k] || 0) + v;
    const A = G.flatMap(x => x.passes.map(p => ({ ...p, seed: x.seed }))), back = A.filter((p, i) => { const q = A[i - 1]; return q && q.seed === p.seed && q.r === 'done' && p.from === q.to && p.to === q.from && p.t - (q.t + q.s) <= 2; }).length;
    console.log('\nAttackers without the ball: within 0.5 m of a set spot ' + pc(sum(x => x.offb.spot), steps) + ' of the time (the three circles are 0.6% of the floor); 2 m squares used ' + Object.keys(cells).length + ', the busiest ' + pc(Math.max(...Object.values(cells)), steps) + ', the busiest ten ' + pc(Object.values(cells).sort((a, b) => b - a).slice(0, 10).reduce((a, b) => a + b, 0), steps));
    console.log('Two team-mates within 1.5 m: ' + pc(sum(x => x.offb.close), sum(x => x.offb.pairSteps)) + ' of the time; passes straight back to the passer within 2 s of the catch: ' + back + ' of ' + A.length + ' (' + pc(back, A.length) + ')');
    { const K = {}; for (const x of G) for (const [k, v] of Object.entries(x.offb.closeBy)) K[k] = (K[k] || 0) + v; console.log('  of those pairs: ' + Object.entries(K).map(([k, v]) => k + ' ' + v).join('; ')); }
    console.log('Run a game, m: ' + Object.keys(G[0].offb.run).sort().map(k => k + ' ' + (sum(x => x.offb.run[k] || 0) / G.length).toFixed(0)).join(', '));
    const pts = sum(x => x.score[0] + x.score[1]), poss = sum(x => x.audit.mix.poss); console.log('Points ' + pts + ' in ' + poss + ' possessions: ' + (pts / poss).toFixed(2) + ' each');
    const D = G.flatMap(x => x.offb.dead), ends = {}; for (const d of D) { const e = ends[d.end] = ends[d.end] || { n: 0, c: [0, 0, 0, 0, 0] }; e.n++; e.c[d.came]++; }
    console.log('Dead dribbles beyond 10 m from the rim: ' + D.length + '; held ' + (D.reduce((a, d) => a + d.held, 0) / Math.max(1, D.length)).toFixed(2) + ' s on average\n| How it ended | Times | Team-mates at least 1 m nearer within 2 s: 0 | 1 | 2 | 3 | 4 |\n|---|---|---|---|---|---|---|\n' + Object.entries(ends).map(([k, e]) => '| ' + k + ' | ' + e.n + ' | ' + e.c.join(' | ') + ' |').join('\n')); }
  // M99: passes kept at the release
  for (const size of SIZES.filter(z => z === 5)) { const G = out.games.filter(x => x.size === size && !x.error); if (!G.length) continue; const K = G.flatMap(x => x.kept.at), A = K.filter(k => k.next), R = G.flatMap(x => x.kept.rel.map(r => ({ ...r, p: x.passes.find(p => Math.abs(p.t - r.t) < 0.02) }))).filter(r => r.p), n = (L, f) => L.filter(f).length, by = (L, f) => { const c = {}; for (const x of L) c[f(x)] = (c[f(x)] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ') || 'none'; };
    console.log('\nPasses kept at the release: ' + K.length + ' (' + n(K, k => k.dead) + ' left him with a dead ball); the same pass started and kept most often in one possession: ' + Math.max(...G.map(x => x.kept.most)));
    console.log('First one of each such possession, ' + A.length + ': next ' + by(A, k => k.next) + '; held ' + (A.reduce((a, k) => a + k.held, 0) / Math.max(1, A.length)).toFixed(2) + ' s on average, over 2 s ' + n(A, k => k.held > 2) + '; the possession: ' + by(A.filter(k => k.end), k => k.end) + ', points from then on ' + (A.reduce((a, k) => a + (k.pts || 0), 0) / Math.max(1, A.length)).toFixed(2) + ' each');
    for (const o of [true, false]) { const L = R.filter(r => r.open === o); console.log('Passes thrown while the lane was ' + (o ? 'open' : 'shut') + ' at the release (read perfectly): ' + L.length + ', lost ' + n(L, r => r.p.r === 'lost') + ', caught ' + n(L, r => r.p.r === 'done')); } }
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
