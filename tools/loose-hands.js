// loose-hands.js (M158, P.looseHands): a dribble that came loose goes to whoever's hand gets to it first.
//
//   node tools/loose-hands.js [--set looseHands=0] [--list]                       staged, a person's controls and bots; exit 1 when one is not as it has to be
//   node tools/loose-hands.js --games [--size 5|2|1] [--seeds 1-2] [--minutes 10] [--set ...]   bot games: who had every such ball, how soon, and whether the hand was at it
//
// The hand is "at the ball" when its palm is no further from the ball's centre than a palm on it (ball radius + 0.02 m) and what is left of one step at a hand's speed.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings;
// Every ball that came off a dribble: { k (body or poke), who, t (s since it came loose), hand (m from palm to ball as he took it, null: no hand in it), reach (within a step of his hand), y, d (ball from his middle) }.
const WATCH = `const E = []; let c = null, last = null;
  { const kl = knockLoose; knockLoose = (v, w, o) => { const me = CTX.att, t0 = ctl.hit ? ctl.hit.t0 : simTime, k = kl(v, w, o); if (o && k) c = { tl: simTime, me, k: /poke/.test(w) ? 'poke' : 'body', t0, by: ctl.hitBy }; return k; }; }
  { const lt = looseTake; looseTake = (p, sd) => { const b = ballBody.translation(), B = looseBody(p), h = handWorld(LOOSE.men[p.id][sd === 'R' ? 'r' : 'l'], B, B.yaw), gap = Math.hypot(b.x - h.x, b.y - h.y, b.z - h.z); last = { p, hand: gap, reach: gap <= P.ballRadius + 0.02 + 1e-6, y: b.y, d: Math.hypot(b.x - B.x, b.z - B.z) }; return lt(p, sd); }; }
  const look = () => { if (!c) return; const put = (who, q) => { E.push({ k: c.k, who, id: q && q.id, me: c.me.id, t: simTime - c.t0, since: simTime - c.tl, at: c.t0, ...(last && last.p === q ? { hand: last.hand, reach: last.reach, y: last.y, d: last.d } : { hand: null }) }); c = last = null; };
    if (ctl.state !== 'free') { const q = ctl.state === 'mate' ? CTX.off : CTX.att; put(q === c.me ? 'himself' : q.team === c.me.team ? 'a team-mate' : 'the other team', q); }
    else if (looseDead()) put('nobody: it was dead', null); };`;
const GAME = size => `(() => { ${TS.applyJs(SET)} P.oppIQ = 100;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const p of players) if (p.bot) p.bot.iqSpec = 100; __reseed(); ${WATCH}
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  while (rules.phase !== 'over' && simTime < 2400) { window.__demo.play(1, pad); look(); }
  return { E, box: [rules.box.home, rules.box.away], over: rules.phase === 'over' }; })()`;
/* STAGED. H1 has the ball, A1 guards him, 1v1 on the half court. The man stands at (5, 0) and the guard g m from him along x; the ball is put b m from the man (on the line between them, or side m beside him),
   at rest on the floor, and comes loose there: off the guard's leg, or by his poke. person: H1 is a person who presses nothing; else both are bots and do as they like. */
const STAGE = (c, person) => `(() => { ${TS.applyJs(SET)} P.rulesMode = 'half'; P.gameMinutes = 30; P.shotClock = 0; P.closeGuard = 0; P.defOn = true; ${WATCH}
  const NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, play = n => { for (let i = 0; i < n; i++) { window.__demo.play(1, NO); look(); } };
  H1.ctrl = 'pad'; A1.ctrl = 'bot'; defSetOn(true, true); window.__demo.rulesStart(); rules.inbound = null; play(5); P.defPokeReach = 0;
  const k0 = ${JSON.stringify(c)}, q = playerBody.translation(), t = defBody.translation();
  playerBody.setTranslation({ x: 5, y: q.y, z: 0 }, true); playerBody.setNextKinematicTranslation({ x: 5, y: q.y, z: 0 }); defBody.setTranslation({ x: 5 + k0.g, y: t.y, z: 0 }, true); defBody.setNextKinematicTranslation({ x: 5 + k0.g, y: t.y, z: 0 });
  pl.vx = pl.vz = def.vx = def.vz = 0; pl.yaw = Math.PI / 2; def.yaw = -Math.PI / 2; P.defGuard = k0.g; P.defSpeed = ${person ? 0 : 'P.defSpeed'}; ctl.state = 'free'; setState('dribble', 'staged'); rules.phase = 'live'; rules.poss = 'home';
  ${person ? 'const sd = stepDefender; stepDefender = dt => { sd(dt); def.vx = def.vz = 0; def.yaw = -Math.PI / 2; defBody.setNextKinematicTranslation({ x: 5 + k0.g, y: defBody.translation().y, z: 0 }); };' : "H1.ctrl = 'bot'; H1.bot = H1.bot || homeBot;"}
  ballBody.setTranslation({ x: 5 + (k0.b || 0), y: P.ballRadius, z: k0.side || 0 }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  knockLoose({ x: 0, y: 0, z: 0 }, '${c.k === 'poke' ? 'defender poke' : 'off his body'}', { by: k0.k === 'poke' ? CTX.dfn : null }); rulesTouch('def');
  for (let i = 0; i < 3 * P.hz && !E.length; i++) play(1); const e = E[0]; return e ? { who: e.who, t: +e.t.toFixed(3), hand: e.hand, reach: e.reach } : { who: 'nobody' }; })()`;
// The real thing: a live dribble, the guard's own timed poke, or his body stepping into the bounce. seed: another start.
const REAL = (k, person, i) => `(() => { ${TS.applyJs(SET)} P.rulesMode = 'half'; P.gameMinutes = 30; P.shotClock = 0; P.closeGuard = 0; P.finishOn = false; ${WATCH}
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, play = (n, o = {}) => { for (let i = 0; i < n; i++) { window.__demo.play(1, { ...pad, ...o }); look(); } };
  H1.ctrl = 'pad'; A1.ctrl = 'bot'; defSetOn(true, true); P.defPokeReach = 0; window.__demo.rulesStart(); rules.inbound = null; play(5);
  const q = playerBody.translation(), t0 = defBody.translation(), far = () => { defBody.setTranslation({ x: 12, y: t0.y, z: 6 }, true); defBody.setNextKinematicTranslation({ x: 12, y: t0.y, z: 6 }); };
  const sd = stepDefender; let at = { x: 12, z: 6 }, v = null; stepDefender = dt => { sd(dt); if (!at) return; const t = defBody.translation(), n = v ? { x: t.x + v.x * dt, z: t.z + v.z * dt } : at; def.vx = v ? v.x : 0; def.vz = v ? v.z : 0; defBody.setNextKinematicTranslation({ x: n.x, y: t0.y, z: n.z }); };
  playerBody.setTranslation({ x: 5, y: q.y, z: 0 }, true); pl.vx = pl.vz = 0; far(); ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live'; play(5); play(60, { y: 1 }); play(50 + ${i} * 7);
  if (${person ? 0 : 1}) { H1.ctrl = 'bot'; H1.bot = H1.bot || homeBot; }
  const b = ballBody.translation(), p = playerBody.translation(), a = Math.atan2(b.x - p.x, b.z - p.z) + (${i} % 7 - 3) * 0.2, d = ${k === 'poke' ? 0.9 : 1.0}; at = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d };
  defBody.setTranslation({ x: at.x, y: t0.y, z: at.z }, true); def.yaw = a + Math.PI; ${k === 'poke' ? 'P.defPokeReach = __DEFAULT_POKE;' : 'v = { x: -Math.sin(a) * 2, z: -Math.cos(a) * 2 };'}
  let touch = null; for (let i = 0; i < 4 * P.hz && !E.length; i++) { play(1); if (touch === null && (ctl.hit || c)) { touch = simTime; } if (touch !== null) { ${k === 'poke' ? 'at = null;' : 'v = null; at = null;'} } }
  const e = E[0]; return e ? { who: e.who, t: +e.t.toFixed(3), hand: e.hand, reach: e.reach } : { who: touch === null ? 'never loose' : ctl.state === 'dribble' ? 'kept in the dribble' : 'nobody' }; })()`.replace('__DEFAULT_POKE', '0.8');
const ctx = () => createContext({ seed: 1, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half' } });
const med = v => { const s = [...v].sort((x, y) => x - y); return s[s.length >> 1]; };
(async () => {
  if (args.includes('--games')) {
    const size = +arg('--size', 5), [a, z = a] = arg('--seeds', '1-2').split('-').map(Number), E = [], S = { n: 0, poss: 0, pts: 0, tov: 0, stl: 0, out: 0, stuck: 0 };
    for (let s = a; s <= z; s++) { const g = await createContext({ seed: s, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: +arg('--minutes', 10) } }), R = g.run(GAME(size)); S.n++; if (!R.over) S.stuck++; E.push(...R.E); for (const b of R.box) { S.poss += b.poss; S.pts += b.pts; S.tov += b.tov; S.stl += b.stl; S.out += b.tovOut; } }
    console.log(`${size}v${size}, seeds ${a}-${z}, ${JSON.stringify(SET)}: ${S.n} games (${S.stuck} not finished), a game: turnovers ${(S.tov / S.n).toFixed(1)}, steals ${(S.stl / S.n).toFixed(1)}, out ${(S.out / S.n).toFixed(1)}; points a possession ${(S.pts / S.poss).toFixed(2)}`);
    for (const k of ['body', 'poke']) { const v = E.filter(e => e.k === k), W = ['himself', 'a team-mate', 'the other team', 'nobody: it was dead']; console.log(`  ${k === 'body' ? 'off a body' : 'poked'}: ${v.length}. ` + W.map(w => { const u = v.filter(e => e.who === w); return w + ' ' + u.length + (u.length ? ` (${med(u.map(e => e.t)).toFixed(2)} s in the middle, soonest ${Math.min(...u.map(e => e.t)).toFixed(2)}, latest ${Math.max(...u.map(e => e.t)).toFixed(2)})` : ''); }).join('; ')); }
    const took = E.filter(e => !/^nobody/.test(e.who)); console.log(`  taken ${took.length}: the hand at the ball in that step ${took.filter(e => e.reach).length}, not ${took.filter(e => !e.reach).length}; in the very step it came loose ${took.filter(e => e.since < 1.5 / 120).length}`); return;
  }
  const ok = [], say = (good, t) => { ok.push(!!good); console.log((good ? 'ok   ' : 'FAIL ') + t); }, f = r => r.who + (r.t ? ' after ' + r.t + ' s' : '');
  for (const person of [true, false]) for (const k of ['body', 'poke']) {
    const run = async c => (await ctx()).run(STAGE({ ...c, k }, person)), T = (person ? 'a person, nothing pressed' : 'bots') + ', ' + (k === 'poke' ? 'poked' : 'off a body') + ': ';
    const A = await run({ g: 2, b: 0.45 }), B = await run({ g: 2, b: 1.55 }); say(A.who === 'himself' && A.reach, T + 'at his own feet, the guard 2 m off: ' + f(A)); say(B.who === 'the other team' && B.reach, T + 'at the guard\'s feet: ' + f(B));
    const H = await run({ g: 1.2, b: 0.6 }), N = await run({ g: 1.7, b: 0.6 }), M = await run({ g: 1.7, b: 1.1 }); say(N.who === 'himself' && M.who === 'the other team', T + `half way (0.6 m each): ${f(H)}; the guard half a metre further off: ${f(N)}; he himself half a metre further off: ${f(M)}`);
    if (person) { const R = []; for (const d of [0.5, 0.7, 0.8, 0.9, 1.0, 1.2, 1.6]) R.push([d, await run({ g: 7, b: 0.0, side: d })]); say(R[0][1].who === 'himself' && R[6][1].who === 'nobody' && R.every(([, r], i) => i === 0 || r.who === 'nobody' || R[i - 1][1].who !== 'nobody'), T + 'he stands still, the ball at rest beside him at ' + R.map(([d, r]) => d + ' m: ' + (r.who === 'himself' ? r.t + ' s' : r.who)).join(', ')); }
  }
  for (const person of [true, false]) for (const k of ['poke', 'body']) { const R = []; for (let i = 0; i < 20; i++) R.push((await ctx()).run(REAL(k, person, i))); const n = {}; for (const r of R) n[r.who] = (n[r.who] || 0) + 1; const took = R.filter(r => r.t && !/^nobody/.test(r.who)), g = R.filter(r => r.who === 'the other team');
    say(took.every(r => r.reach && r.t > 1.5 / 120), (person ? 'a person standing' : 'a bot') + (k === 'poke' ? ', the guard\'s real poke' : ', the guard steps into the bounce') + ', 20 starts: ' + Object.entries(n).map(e => e.join(' ')).join(', ') + (took.length ? `; had after ${med(took.map(r => r.t))} s in the middle, soonest ${Math.min(...took.map(r => r.t))}` : '') + (g.length ? `; the guard no sooner than ${Math.min(...g.map(r => r.t))}` : '')); if (args.includes('--list')) console.log(JSON.stringify(R)); }
  process.exitCode = ok.every(Boolean) ? 0 : 1;
})();
