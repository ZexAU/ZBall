// dribble-touch.js (M153, P.dribbleTouch): the dribble against a man's body.
//
//   node tools/dribble-touch.js [--set dribbleTouch=0]          staged cases with their numbers; exit 1 when one is not as it has to be
//   node tools/dribble-touch.js --games [--size 5|2|1] [--seeds 1-2] [--minutes 10] [--why] [--cool 0]   bot games: how dribbles end, and every touch followed step by step
//
// Staged: a man a set way beside the bounce, the dribbler standing or running at him. "pull" is the most the ball's sideways speed changed in a step after a touch with no floor, body or
// hand at it (drag and spin in the air make it under 0.01 m/s), "jump" the most it moved in a step beyond its own speed.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings;
// Wraps the game: every touch, how it ended, and the two step measures.
const WATCH = `
  const T = [], W = { pull: 0, jump: 0, inside: 0, forced: 0, poke: 0, loose: 0, chosen: 0, solo: 0, why: {} }; let tc = null, pb = null, body = 0, L0 = null;
  const ss0 = setState; setState = (st, w) => { const was = ctl.state; if (was === 'dribble' && st !== 'dribble') { w = w || '';
    const k = /^forced/.test(w) ? 'forced' : /poke/.test(w) ? 'poke' : /off .* body/.test(w) ? 'loose' : 'chosen'; W[k]++; W.why[k + (k === 'chosen' ? ': ' + w.replace(/[0-9.]+/g, '#').slice(0, 40) : '')] = (W.why[k + (k === 'chosen' ? ': ' + w.replace(/[0-9.]+/g, '#').slice(0, 40) : '')] || 0) + 1;
    if (tc) { tc.end = k; tc.L = L0; tc.len = simTime - tc.t; T.push(tc); tc = null; } } return ss0(st, w); };
  const watch = () => { const b = ballBody.translation(), v = ballBody.linvel(), dt = 1 / P.hz, h = ctl.hit;
    if (h && (!tc || h.n !== tc.n)) { if (!tc) { const t = fivePos(players.find(p => p.id === ctl.hitBy)); tc = { t: simTime, who: CTX.att.id, by: h.by, y: b.y, move: ctl.move ? ctl.move.type : '', stood: Math.hypot(pl.vx, pl.vz) }; } tc.n = h.n; body = 2; }
    if (h && tc) { const B = reachBody('you'), b = ballBody.translation(), v = ballBody.linvel(), y = B.yaw, dx = b.x - B.x, dz = b.z - B.z, f = (a, c) => [+(a * Math.sin(y) + c * Math.cos(y)).toFixed(2), +(-a * Math.cos(y) + c * Math.sin(y)).toFixed(2)], m = players.find(p => p.id === ctl.hitBy), t = fivePos(m), tv = fiveVel(m); L0 = { ball: [...f(dx, dz), +b.y.toFixed(2)], v: [...f(v.x, v.z), +v.y.toFixed(1)], me: f(pl.vx, pl.vz), man: f(t.x - B.x, t.z - B.z), mv: f(tv.vx || 0, tv.vz || 0), bn: ctl.bounced ? 1 : 0, r: m.role }; if (!tc.F) tc.F = L0; }
    if (tc && !h && ctl.state === 'dribble') { tc.end = 'kept'; tc.len = simTime - tc.t; T.push(tc); tc = null; }
    if (pb && ctl.state === 'dribble' && ctl.phase === 'flight' && pb.st === 'flight') { const go = Math.hypot(b.x - pb.x, b.y - pb.y, b.z - pb.z), sp = Math.max(Math.hypot(v.x, v.y, v.z), Math.hypot(pb.vx, pb.vy, pb.vz)); W.jump = Math.max(W.jump, go - sp * dt); }
    if (pb && h && pb.h && !body && simTime - h.at > 0.02 && b.y > 0.2 && pb.y > 0.2) { const j = Math.hypot(v.x - pb.vx, v.z - pb.vz); W.pull = Math.max(W.pull, j); }
    if (body) body--;
    if (ctl.state === 'dribble' && !ctl.pending) for (const p of players) if (p.team !== CTX.att.team && playerOn(p) && (p !== CTX.dfn || def.on)) { const t = fivePos(p); if (Math.hypot(b.x - t.x, b.z - t.z) < PR + P.ballRadius - 0.005 && !(fiveHigh(p) > 0) && b.y < bodySize(p).h - PR) W.inside++; }
    pb = { x: b.x, y: b.y, z: b.z, vx: v.x, vy: v.y, vz: v.z, h: !!h, st: ctl.state === 'dribble' ? ctl.phase : '' }; };`;
const STAGE = only => `(() => { const only = ${only}; ${TS.applyJs(SET)} ${WATCH}
  P.defSpeed = 0; P.defJumps = 'never'; P.defPokeReach = 0; P.oppBot = false; P.closeGuard = 0; P.rulesMode = 'half'; P.gameMinutes = 30; P.shotClock = 0; P.finishOn = false; P.dribbleRoom = 0;
  const D = window.__demo, NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = {};
  const play = (n, pad) => { for (let i = 0; i < n; i++) { D.play(1, { ...NO, ...pad }); watch(); } };
  const put = (x, z) => { defBody.setTranslation({ x, y: defBody.translation().y, z }, true); defBody.setNextKinematicTranslation({ x, y: defBody.translation().y, z }); def.vx = def.vz = 0; };
  // a fresh live dribble at mid floor, the man far away
  const start = () => { defSetOn(true, true); D.rulesStart(); rules.inbound = null; play(5); tc = null; T.length = 0; playerBody.setTranslation({ x: 5, y: playerBody.translation().y, z: 0 }, true); pl.vx = pl.vz = 0; put(13, 6); ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live'; play(5); play(60, { y: 1 }); play(50); };
  const bounce = () => { let k = 0; while (!(ctl.phase === 'flight' && !ctl.bounced && ballBody.linvel().y < 0 && ctl.t < 0.02) && k++ < 200) play(1); };   // the push has just left the hand
  // where this push comes down
  const spot = () => { const b = ballBody.translation(), v = ballBody.linvel(), g = P.gravity, h = b.y - P.ballRadius, t = (v.y + Math.sqrt(v.y * v.y + 2 * g * h)) / g; return { x: b.x + v.x * t, z: b.z + v.z * t }; };
  const res = () => ({ st: ctl.state, dead: ctl.dead, T: T.slice(), forced: W.forced });
  let drive = null; const sd = stepDefender; stepDefender = dt => { sd(dt); if (!drive) return; const t = defBody.translation(); def.vx = drive.vx; def.vz = drive.vz; def.grounded = true; defBody.setNextKinematicTranslation({ x: t.x + drive.vx * dt, y: t.y, z: t.z + drive.vz * dt }); };
  // a man at d m from where the next bounce comes down, on the side a (0: beyond it, seen from the dribbler); the dribbler has got used to him there (he turns to a man who is near)
  const beside = (a, d) => { let w = null; for (let k = 0; k < 4; k++) { bounce(); const s = spot(), p = playerBody.translation(), y = Math.atan2(s.x - p.x, s.z - p.z) + a; w = { s, x: Math.sin(y), z: Math.cos(y) }; put(s.x + w.x * d, s.z + w.z * d); drive = { vx: 0, vz: 0 }; if (k < 3) play(70); } play(1); T.length = 0; tc = null; return w; };
  const sum = (f0, n0) => ({ ok: ctl.state === 'dribble' && W.forced === f0 && ctl.pushes > n0, touch: T.length + (tc ? 1 : 0), end: T.map(t => t.end).join(), st: ctl.state, len: +(T[0] ? T[0].len : 0).toFixed(2) });
  if (only >= 0) { const i = only % 5, sprint = only >= 5; start(); const p = playerBody.translation(), f = { x: -Math.sin(camYaw), z: -Math.cos(camYaw) }, g = { x: p.x + f.x * 3 - f.z * (i - 2) * 0.1, z: p.z + f.z * 3 + f.x * (i - 2) * 0.1 }; put(g.x, g.z); T.length = 0; const st0 = ctl.state; let past = -9, k = 0;
    for (; k < 3 * P.hz; k++) { play(1, { y: 1, sprint }); const q = playerBody.translation(), t = defBody.translation(); if (ctl.state !== 'dribble') break; past = Math.max(past, (q.x - t.x) * f.x + (q.z - t.z) * f.z); }
    const q = playerBody.translation(), gain = +((q.x - p.x) * f.x + (q.z - p.z) * f.z).toFixed(2); const t = defBody.translation(); return { gain, sprint, off: (i - 2) * 0.1, st0, past: +past.toFixed(2), moved: +Math.hypot(t.x - g.x, t.z - g.z).toFixed(2), s: +(k / P.hz).toFixed(1), touches: T.map(x => x.end).join(), st: ctl.state }; }
  // he stands; and he steps at v m/s to d m from it, in time for this bounce, and stands there
  out.near = []; for (let i = 0; i < 20; i++) { start(); play(i * 3); beside(i * 0.16 - 1.5, 0.5); const f0 = W.forced, n0 = ctl.pushes; play(100); out.near.push(sum(f0, n0)); drive = null; }
  Object.assign(W, { pull: 0, jump: 0, inside: 0 });
  const step = (d, v) => { const R = []; for (let i = 0; i < 20; i++) { start(); play(i * 3); const a = i * 0.16 - 1.5, w = beside(a, 0.75), f0 = W.forced, n0 = ctl.pushes; drive = { vx: -w.x * v, vz: -w.z * v }; let go = 0.75; for (let k = 0; k < 110; k++) { if (go <= d) drive = { vx: 0, vz: 0 }; else go -= v / P.hz; play(1); if (T.length) drive = { vx: 0, vz: 0 }; if (T.length && T[0].end !== 'kept') break; } R.push({ a: +a.toFixed(2), ...sum(f0, n0) }); drive = null; } return R; };
  out.brush = step(0.38, 1.5); out.on = step(0.2, 2); out.hard = step(-2, 6);
  out.step = { pull: W.pull, jump: W.jump, inside: W.inside };
  // nobody near, every move, 60 s
  drive = null; start(); defSetOn(false, true); { const M = Object.keys(MOVES); let k = 0, i = 0; const e0 = W.poke + W.loose + W.forced + W.chosen; while (k < 60 * P.hz) { const a = k / P.hz * 0.9; if (k % 90 === 0) requestMove(M[i++ % M.length], 'staged'); D.play(1, { ...NO, x: Math.sin(a) * 0.8, y: Math.cos(a) * 0.8 }); watch(); k++; } out.solo = { moves: i, ended: W.poke + W.loose + W.forced + W.chosen - e0, st: ctl.state }; }
  return out; })()`;
const GAME = (size, cool) => `(() => { ${TS.applyJs(SET)} P.oppIQ = 100;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const p of players) if (p.bot) p.bot.iqSpec = 100; __reseed(); ${WATCH}
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; let starts = 0, was = '', asked = 0, hit1 = 0, c = null, lost = null; const got = {};
  const kl = knockLoose; knockLoose = (v, w) => { const a = CTX.att, k = kl(v, w); if (/^off/.test(w)) { lost = a; ${cool === null ? '' : 'ctl.cooldown = ' + cool + ';'} } return k; };   // --cool: an experiment, s before the dribbler may take it up again
  while (rules.phase !== 'over' && simTime < 2400) { D.play(1, pad); watch(); if (ctl.state === 'dribble' && was !== 'dribble') { starts++; c = CTX.att.bot && CTX.att.bot.go && simTime - CTX.att.bot.go.t < 0.05 ? 1 : 0; asked += c; } if (c && ctl.hit && ctl.pushes <= 1) { hit1++; c = 0; } if (ctl.pushes > 1) c = 0; if (lost && ctl.state !== 'free') { const q = ctl.state === 'mate' ? CTX.off : CTX.att, k = q === lost ? 'himself' : q.team === lost.team ? 'a team-mate' : 'the other team'; got[k] = (got[k] || 0) + 1; lost = null; } was = ctl.state; }
  return { got, T, W, starts, asked, hit1, viol: [rules.box.home.tovViol, rules.box.away.tovViol], box: [rules.box.home, rules.box.away], end: simTime }; })()`;
(async () => {
  if (args.includes('--games')) {
    const size = +arg('--size', 5), [a, z = a] = arg('--seeds', '1-2').split('-').map(Number), S = { n: 0, starts: 0, asked: 0, hit1: 0, forced: 0, poke: 0, loose: 0, chosen: 0, kept: 0, pull: 0, jump: 0, inside: 0, poss: 0, pts: 0, stl: 0, out: 0, viol: 0, got: {} }, why = {}, L = [];
    for (let s = a; s <= z; s++) { const cool = arg('--cool', null), g = await createContext({ seed: s, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: +arg('--minutes', 10) } }), R = g.run(GAME(size, cool)); S.n++; for (const k in R.got) S.got[k] = (S.got[k] || 0) + R.got[k];
      for (const k of ['starts', 'asked', 'hit1']) S[k] += R[k]; for (const k of ['forced', 'poke', 'loose', 'chosen', 'inside']) S[k] += R.W[k]; for (const k of ['pull', 'jump']) S[k] = Math.max(S[k], R.W[k]); S.kept += R.T.filter(t => t.end === 'kept').length; for (const k in R.W.why) why[k] = (why[k] || 0) + R.W.why[k];
      for (const b of R.box) { S.poss += b.poss; S.pts += b.pts; S.stl += b.stl; S.out += b.tovOut; S.viol += b.tovViol; } L.push(...R.T); }
    console.log(`${size}v${size}, seeds ${a}-${z}, ${JSON.stringify(SET)}: ${S.n} games, ${S.starts} dribbles started (${S.asked} after a look, ${S.hit1} of those met a man on the first bounce)`);
    console.log(`  ended by nearness ${S.forced}; chosen ${S.chosen}; lost off a man's body ${S.loose}; taken by the timed poke ${S.poke}; kept after a touch ${S.kept}`);
    console.log(`  after a touch: ${['kept', 'loose', 'poke', 'chosen', 'forced'].map(k => k + ' ' + L.filter(t => t.end === k).length).join(', ')}; kept after ${(L.filter(t => t.end === 'kept').reduce((x, t) => x + t.len, 0) / (S.kept || 1)).toFixed(2)} s in the mean, longest ${Math.max(0, ...L.filter(t => t.end === 'kept').map(t => t.len)).toFixed(2)}; off his own guard ${L.filter(t => t.F && t.F.r === 'dfn').length} of ${L.length}`);
    console.log(`  steps: pull ${S.pull.toFixed(4)} m/s, jump ${(S.jump * 1000).toFixed(1)} mm, inside a body ${S.inside}`);
    console.log(`  possessions ${S.poss}, points each ${(S.pts / S.poss).toFixed(3)}, steals ${S.stl}, out ${S.out}, violations ${S.viol}; a ball lost off a body went to: ${Object.entries(S.got).map(e => e.join(' ')).join(', ') || '-'}`);
    if (args.includes('--why')) { console.log(why); for (const t of L.slice(0, 40)) console.log(t.end, t.len.toFixed(2), t.n, t.move, JSON.stringify(t.F)); }; return;
  }
  const g = await createContext({ seed: 1, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half' } }), R = g.run(STAGE(-1)), by = v => { const o = {}; for (const e of v) { const k = (e.touch === 0 ? 'no touch' : e.end || 'none') + ' / ' + e.st; o[k] = (o[k] || 0) + 1; } return JSON.stringify(o); };
  R.wall = []; for (let i = 0; i < 10; i++) R.wall.push((await createContext({ seed: 1, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half' } })).run(STAGE(i)));
  const ok = [], say = (good, t) => { ok.push(good); console.log((good ? 'ok   ' : 'FAIL ') + t); };
  say(R.near.filter(c => c.ok && !c.touch).length === 20, `a man stands 0.5 m from the bounce: dribbles on untouched ${R.near.filter(c => c.ok && !c.touch).length} of 20 ${by(R.near)}`);
  const kept = v => v.filter(c => c.touch && /^kept/.test(c.end)).length, lost = v => v.filter(c => /loose/.test(c.end)).length, hit = v => v.filter(c => c.touch).length;
  say(hit(R.brush) > 0 && kept(R.brush) >= 0.75 * hit(R.brush), `he steps in and only brushes it (1.5 m/s, to 0.38 m): touched ${hit(R.brush)}, kept ${kept(R.brush)} ${by(R.brush)}`);
  say(hit(R.on) === 20, `he steps in and stands where it comes down (2 m/s): touched ${hit(R.on)}, kept ${kept(R.on)}, loose ${lost(R.on)} ${by(R.on)}`);
  say(hit(R.hard) === 20 && lost(R.hard) >= 15, `he runs through it (6 m/s): touched ${hit(R.hard)}, kept ${kept(R.hard)}, loose ${lost(R.hard)} ${by(R.hard)}`);
  if (args.includes('--list')) for (const k of ['brush', 'on', 'hard']) console.log(k, JSON.stringify(R[k]));
  say(R.step.pull < 0.02 && R.step.jump < 0.06 && R.step.inside === 0, `steps after a touch: pull ${R.step.pull.toFixed(4)} m/s, jump ${(R.step.jump * 1000).toFixed(1)} mm, inside a body ${R.step.inside}`);
  say(R.solo.ended === 0 && R.solo.st === 'dribble', `nobody near, 60 s, ${R.solo.moves} moves: ended ${R.solo.ended}`);
{ const v = R.wall, t = 'of the game (his poke off)';
    const line = `straight at a guard ${t}, stick held 3 s: his dribble was over within 1 s in ${v.filter(c => c.s <= 1).length} of 10, ${v.filter(c => c.s <= 1 && c.past <= 0).length} of them not past him; the others slid round him in ${v.filter(c => c.s > 1).map(c => c.s).join(', ')} s or more (compare with --set dribbleTouch=0)`;
    console.log('     ' + line); if (args.includes('--list')) for (const c of v) console.log('       ' + JSON.stringify(c)); }
  process.exitCode = ok.every(Boolean) ? 0 : 1;
})();
