// poke-hand.js (M155, P.pokeHand): is every steal off the dribble a hand on the ball? Headless.
//   node tools/poke-hand.js [--set pokeHand=0]                                        staged cases; exit 1 when one is not as it has to be
//   node tools/poke-hand.js --games [--size 5|2|1] [--seeds 1-2] [--minutes 10] [--set k=v] [--list]   bot games: at every poke, where the hand is; the hands that went and what came of them
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings;
// Measured from outside the code that decides: the hand's own place (D.pk before the step's knockLoose) against the ball, and the arm against the bodies.
const WATCH = `
  const PK = [], GO = { n: 0, got: 0, held: 0, shut: 0, moved: 0, fast: 0 }, OPEN = {}, LAST = {}; let NOW = null;
  const sp0 = stepPoke; stepPoke = (dt, t, sh, man) => { NOW = man || CTX.dfn; const r = sp0(dt, t, sh, man); const p = NOW, D = man ? man.d.def : def, k = D.pk; NOW = null;
    if (k) { const L = LAST[p.id]; if (L && simTime - L.t < 0.02 && L.k === k) for (const n of ['r', 'l']) GO.fast = Math.max(GO.fast, Math.hypot(k[n].s - L[n].s, k[n].f - L[n].f, k[n].y - L[n].y) / dt / (P.dunkHandSpeed * bodySize(p).h / 1.9)); LAST[p.id] = { t: simTime, k, r: { ...k.r }, l: { ...k.l } }; }
    const o = OPEN[p.id]; if (k && k.go && !o) { OPEN[p.id] = { t: simTime, last: simTime, me: CTX.att }; GO.n++; } else if (o && k && k.go) o.last = simTime; else if (o && simTime - o.last > 0.1) delete OPEN[p.id]; return r; };
  const kl0 = knockLoose; knockLoose = (v, why, off) => { if (why === 'defender poke' && ctl.state === 'dribble') { const p = NOW, D = p === CTX.dfn ? def : p.d.def, k = D.pk, b = ballBody.translation(), t = fivePos(p), o = { t: +simTime.toFixed(2), who: p.id, role: p.role, held: ctl.phase === 'hand', y: +b.y.toFixed(2), mid: +Math.hypot(b.x - t.x, b.z - t.z).toFixed(2), prot: stance.mode === 'protect', hit: !!ctl.hit, move: ctl.move ? ctl.move.type : '', shield: pokeGuard(t.x, t.z, b).shielded, gap: null };
      if (k) { const B = looseBody(p), at = { x: B.x, y: B.feetY, z: B.z }, n = k.go, h = handWorld(k[n], at, B.yaw), s0 = reachShoulders(B)[n === 'r' ? 'R' : 'L'], s = { x: s0.x, y: s0.y - k.low, z: s0.z }, l = Math.hypot(h.x - s.x, h.y - s.y, h.z - s.z) || 1, u = 0.054 * B.h / l, e = f => ({ x: s.x + (h.x - s.x) * f, y: s.y + (h.y - s.y) * f, z: s.z + (h.z - s.z) * f }), c = closestOnSeg(b, e(1 - u), e(1 + u)); o.gap = +(Math.hypot(b.x - c.x, b.y - c.y, b.z - c.z) - P.ballRadius).toFixed(3); o.arm = +l.toFixed(2); o.low = +k.low.toFixed(2); o.out = +(simTime - (OPEN[p.id] ? OPEN[p.id].t : simTime)).toFixed(2);
        o.thru = players.some(q => q !== p && playerOn(q) && offSegDist(fivePos(q).x, fivePos(q).z, s.x, s.z, c.x, c.z) < PR - 1e-6); }
      PK.push(o); GO.got++; } return kl0(v, why, off); };`;
const GAME = size => `(() => { ${TS.applyJs(SET)} P.oppIQ = 100;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const p of players) if (p.bot) p.bot.iqSpec = 100; __reseed(); ${WATCH}
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, got = {}; let drib = 0, was = '', lost = null, bad = 0;
  while (rules.phase !== 'over' && simTime < 2400) { const n = PK.length; window.__demo.play(1, pad); if (ctl.state === 'dribble') drib += 1 / P.hz; if (PK.length > n) lost = LOOSE.me; if (lost && ctl.state !== 'free') { const q = ctl.state === 'mate' ? CTX.off : CTX.att, k = q === lost ? 'himself' : q.team === lost.team ? 'a team-mate' : 'the other team'; got[k] = (got[k] || 0) + 1; lost = null; } }
  const L = window.__log.lines(); return { PK, GO, got, drib, hold: L.filter(l => /he holds on to it/.test(l)).length, reach: L.filter(l => /reaches for the ball/.test(l)).length, landed: L.filter(l => /landed a poke/.test(l)).length, box: [rules.box.home, rules.box.away], end: simTime }; })()`;
/* STAGED, 1v1 on the half court. H1 dribbles on the spot at (5, 0), a person's controls, nothing pressed (his hand change on the move is off); the guard is held d m from his middle, facing him, at an angle
   from the ball's side: 0 in front of the ball, 180 on the far side with the body between. i: another start. o.prot: L2 held. o.back: the guard has his back to the ball. o.who: 'person': the guard is a person who presses nothing. */
const STAGE = (i, deg, d, o = {}) => `(() => { ${TS.applyJs(SET)} P.rulesMode = 'half'; P.gameMinutes = 30; P.shotClock = 0; P.closeGuard = 0; P.finishOn = false; P.botSteal = 0; ${WATCH}
  const pad = { x: 0, y: 0, sprint: false, protect: ${!!o.prot}, rs: { x: 0, y: 0, m: 0 } }, play = (n, u = {}) => { for (let k = 0; k < n; k++) window.__demo.play(1, { ...pad, ...u }); };
  H1.ctrl = 'pad'; A1.ctrl = ${o.who === 'person'} ? 'ai' : 'bot'; defSetOn(true, true); const reach = P.defPokeReach; P.defPokeReach = 0; window.__demo.rulesStart(); rules.inbound = null; play(5);
  const q = playerBody.translation(), t0 = defBody.translation(), sd = stepDefender; let at = { x: 12, z: 6 }, yaw = 0, turn = ${o.back ? 'Math.PI' : 0};
  stepDefender = dt => { if (at) { def.yaw = yaw; } sd(dt); if (!at) return; def.vx = def.vz = 0; def.yaw = yaw; defBody.setNextKinematicTranslation({ x: at.x, y: t0.y, z: at.z }); };
  playerBody.setTranslation({ x: 5, y: q.y, z: 0 }, true); pl.vx = pl.vz = 0; defBody.setTranslation({ x: 12, y: t0.y, z: 6 }, true); ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live'; play(5); play(60, { y: 1 }); play(50 + ${i} * 7);
  const place = () => { const b = ballBody.translation(), p = playerBody.translation(), a = Math.atan2(b.x - p.x, b.z - p.z) + ${deg} * Math.PI / 180; at = { x: p.x + Math.sin(a) * ${d}, z: p.z + Math.cos(a) * ${d} }; yaw = a + Math.PI + turn; defBody.setTranslation({ x: at.x, y: t0.y, z: at.z }, true); };
  for (let k = 0; k < 3; k++) { place(); play(70); } place(); play(2);     // he turns to a man who is near: let him, then take the angle again
  P.defPokeReach = reach; const T0 = simTime; let sh = 0, n = 0; for (; n < 3 * P.hz && ctl.state === 'dribble'; n++) { play(1); const t = defBody.translation(); if (ctl.state === 'dribble' && pokeGuard(t.x, t.z, ballBody.translation()).shielded) sh++; }
  const L = window.__log.lines(); return { got: PK[0] || null, after: +(simTime - T0).toFixed(2), st: ctl.state, went: GO.n, shield: +(sh / n).toFixed(2), kept: L.filter(l => /he holds on to it/.test(l)).length, fast: GO.fast }; })()`;
const ctx = () => createContext({ seed: 1, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half' } }), N = +arg('--n', 10);
(async () => {
  if (args.includes('--games')) {
    const size = +arg('--size', 5), [a, z = a] = arg('--seeds', '1-2').split('-').map(Number), S = { n: 0, poss: 0, pts: 0, stl: 0, tov: 0, go: 0, fast: 0, hold: 0, reach: 0, landed: 0, drib: 0, got: {} }, L = [];
    for (let s = a; s <= z; s++) { const g = await createContext({ seed: s, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: +arg('--minutes', 10) } }), R = g.run(GAME(size));
      S.n++; S.go += R.GO.n; S.fast = Math.max(S.fast, R.GO.fast); for (const k of ['hold', 'reach', 'landed', 'drib']) S[k] += R[k]; for (const k in R.got) S.got[k] = (S.got[k] || 0) + R.got[k]; for (const b of R.box) { S.poss += b.poss; S.pts += b.pts; S.stl += b.stl; S.tov += b.tov ?? 0; } L.push(...R.PK.map(o => ({ seed: s, ...o }))); }
    const on = L.filter(o => o.gap !== null && o.gap <= 0.021), md = v => { const w = v.filter(x => x != null).sort((x, y) => x - y); return w.length ? w[w.length >> 1] : '-'; };
    console.log(`${size}v${size}, seeds ${a}-${z}, ${JSON.stringify(SET)}: pokes ${L.length}, a hand at the ball ${on.length}, without ${L.length - on.length}; furthest skin to ball ${Math.max(0, ...on.map(o => o.gap))} m; through a body ${L.filter(o => o.thru).length}, shielded ${L.filter(o => o.shield).length}`);
    console.log(`  hands that went ${S.go}, got there ${L.length}, held on to by the dribbler ${S.hold}; fastest hand ${(S.fast * 100).toFixed(0)}% of a hand's speed; ${S.drib.toFixed(0)} s of dribbling; swipes a bot chose ${S.reach}, landed ${S.landed}`);
    console.log(`  the ball from the man's middle ${md(L.map(o => o.mid))} m (${Math.min(...L.map(o => o.mid))} to ${Math.max(...L.map(o => o.mid))}), ${md(L.map(o => o.y))} m up, shoulders down ${md(L.map(o => o.low))} m, hand out ${md(L.map(o => o.out))} s; in the dribbler's hand ${L.filter(o => o.held).length}, protecting ${L.filter(o => o.prot).length}, in a move ${L.filter(o => o.move).length}, not his own guard ${L.filter(o => o.role !== 'dfn').length}`);
    console.log(`  then: ${Object.entries(S.got).map(e => e.join(' ')).join(', ')}; a game: steals ${(S.stl / S.n).toFixed(1)}, possessions ${(S.poss / S.n).toFixed(0)}, points each ${(S.pts / S.poss).toFixed(3)}`);
    if (args.includes('--list')) for (const o of L) console.log(JSON.stringify(o)); process.exitCode = on.length === L.length ? 0 : 1; return;
  }
  const ok = [], say = (good, t) => { ok.push(!!good); console.log((good ? 'ok   ' : 'FAIL ') + t); };
  const run = async (deg, d, o) => { const R = []; for (let i = 0; i < N; i++) R.push((await ctx()).run(STAGE(i, deg, d, o))); return R; };
  const got = R => R.filter(r => r.got), hand = R => got(R).filter(r => r.got.gap !== null && r.got.gap <= 0.021 && !r.got.thru).length, txt = R => `taken ${got(R).length} of ${N}, a hand at the ball ${hand(R)}, after ${got(R).map(r => r.after).sort((a, b) => a - b).join(', ') || '-'} s; hands that went ${R.reduce((t, r) => t + r.went, 0)}, body between ${(R.reduce((t, r) => t + r.shield, 0) / N * 100).toFixed(0)}% of the time`;
  const F = await run(0, 1), X = await run(180, 1), B = await run(0, 1, { back: true }), Q = await run(0, 1, { who: 'person' }), W = await run(0, 2.2);
  say(got(F).length >= 0.8 * N && hand(F) === got(F).length, 'in front of the ball, 1.0 m from the dribbler: ' + txt(F));
  say(got(X).length === 0, 'the far side, the same 1.0 m: ' + txt(X));
  say(got(B).length === 0, 'in front of the ball with his back to it: ' + txt(B));
  say(got(Q).length >= 0.8 * N && hand(Q) === got(Q).length, 'a person guards, no button, in front of the ball: ' + txt(Q));
  say(got(W).length === 0 && W.every(r => r.went === 0), 'in front of the ball, 2.2 m off (out of an arm): ' + txt(W));
  say(Math.max(...[...F, ...Q].map(r => r.fast)) <= 1.001, `the fastest hand: ${(Math.max(...[...F, ...Q].map(r => r.fast)) * 100).toFixed(1)}% of a hand's speed`);
  for (const d of [0.8, 1.2, 1.4]) console.log('     in front of the ball, ' + d + ' m: ' + txt(await run(0, d))); for (const a of [60, 90, 120]) console.log('     ' + a + ' degrees round, 1.0 m: ' + txt(await run(a, 1)));
  console.log('     he protects (L2), 1.0 m, wherever the ball then is: ' + txt(await run(0, 1, { prot: true }))); if (args.includes('--list')) for (const r of F) console.log(JSON.stringify(r));
  process.exitCode = ok.every(Boolean) ? 0 : 1;
})();
