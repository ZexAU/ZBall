// hands-check.js (M126, P.handsAll): does a defender near the ball count, whoever he guards? Headless.
//   node tools/hands-check.js                          staged, on and off, 2v2 and 5v5: the man bound to the ball 4 m away, another with his hand in the shooter's face (contest),
//                                                      in the air in front of the shot (block), beside the dribble (poke). Fails unless all three happen with it on and none with it off.
//                                                      then (M136, pokeFront) the ball held 0.5 m in front of, beside and behind a man, bound or not: with it on yes, yes, no; off always yes.
//   node tools/hands-check.js --games 1-4 [--size 5] [--set handsAll=0] [--log DIR]   bot games: contests, blocks and pokes by whom, what the handler feared against what counts
'use strict';
const fs = require('fs'), path = require('path'), { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings;

const STAGE = (size, on, what) => `(() => {
  P.handsAll = ${on}; P.fiveOn = 1; P.rulesMode = 'full'; P.fiveDefFree = 0; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); __reseed();   // fiveDefFree 0: nobody trades men while it is staged
  const D = window.__demo, N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, hyp = Math.hypot;
  for (const p of players) if (p !== H1) p.ctrl = 'ai';
  const put = (p, x, z, yaw) => { const t = p.body.translation(), y = p === CTX.att ? t.y : FEET + (p === CTX.dfn || p === CTX.off ? 0 : p.h.jy || 0); p.body.setTranslation({ x, y, z }, true); p.body.setNextKinematicTranslation({ x, y, z });
    for (const s of [p.h, p.f && p.f.mate]) if (s) Object.assign(s, { x, z, px: x, pz: z, vx: 0, vz: 0, yaw: yaw ?? s.yaw }); if (p === CTX.dfn) Object.assign(def, { vx: 0, vz: 0, yaw: yaw ?? def.yaw }); };
  const H = attacks('home'), s = -H.s, at = { x: H.x + s * ${what === 'poke' ? 9 : 4.5}, z: 0.5 };
  rules.inbound = null; rules.afterMake = null; rules.phase = 'live'; put(H1, at.x, at.z); pl.yaw = Math.atan2(H.x - at.x, H.z - at.z); pl.vx = pl.vz = 0;
  if (ctl.state !== 'held') { ctl.state = 'free'; setState('held', 'script'); } ctl.cooldown = 0;
  const M = ${size} === 5 ? players.find(p => p.team === 'away' && p.role === 'spot') : CTX.help, dx = H.x - at.x, dz = H.z - at.z, L = hyp(dx, dz), ux = dx / L, uz = dz / L, n0 = window.__log.lines().length, who = { man: M.name, id: M.id, role: M.role, bound: CTX.dfn.name };
  if (${what === 'block'}) { const b = DEF_PRESETS.elite; for (const k of DEF_KEYS) if (k in b) M.kit.def[k] = b[k]; }   // a tall man
  let hop = false;
  const hold = k => { let i = 0; for (const p of players) { if (p === H1 || p === M) continue; if (p === CTX.dfn) put(p, at.x - ux * 4, at.z - uz * 4, 0); else put(p, -H.x * 0.2 - i * 1.2 * H.s, (i++ % 2 ? 6 : -6)); }
    const b = ballBody.translation(), q = playerBody.translation();
    ${what === 'poke' ? `const ox = b.x - q.x, oz = b.z - q.z, l = hyp(ox, oz) || 1; put(M, q.x + ox / l * (l + 0.55), q.z + oz / l * (l + 0.55), Math.atan2(-ox, -oz));`
      : `put(M, at.x + ux * 0.85, at.z + uz * 0.85, Math.atan2(-ux, -uz));`} };
  const step = (pad, k) => { hold(k); D.play(1, pad); };
  if (${what === 'poke'}) { for (let i = 0; i < 240 && (i < 60 || ctl.state !== 'free'); i++) step({ ...N, x: i < 40 ? 1 : 0.3, y: 0 }, i); }
  else { for (let i = 0; i < 10; i++) step(N, -1);
    for (let i = 0; i < 58; i++) { if (${what === 'block'} && !hop && i === 22) { hop = true; M.h.jvy = ownTakeoff(M); M.h.jy = 1e-6; } step({ ...N, rs: { x: 0, y: 1, m: 1 } }, i); }
    for (let i = 0; i < 300 && !STATS.shots.length; i++) step(N, 99); }
  return JSON.stringify({ ...who, c: HANDS.c, cBy: HANDS.cBy, cDfn: HANDS.cDfn, shots: STATS.shots.map(q => ({ c: q.contest, by: q.contestBy, how: q.how, blk: q.blockBy })), box: STATS.pbox[M.id] || {}, state: ctl.state,
    log: window.__log.lines().slice(n0).filter(l => /Contest |BLOCK|Block check|Poke|knocked loose/.test(l)).map(l => l.trim().slice(0, 260)) }); })()`;

// M136: the dribbled ball kept 0.5 m from a man's middle, deg round from where he faces. The dribbler's body shield and the bots' own swipes are off, so only the poke clock is asked.
const SIDE = (on, bound, deg) => `(() => { P.pokeFront = ${on}; P.botSteal = 0; P.offArmShield = -1; P.fiveOn = 1; P.rulesMode = 'full'; P.fiveDefFree = 0; teamSizeSet(5); if (!P.defOn) defSetOn(true, true); __reseed();
  const D = window.__demo, N = { x: 0.3, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, H = attacks('home'); for (const p of players) if (p !== H1) p.ctrl = 'ai';
  const put = (p, x, z, yaw) => { const t = p.body.translation(), y = p === CTX.att ? t.y : FEET + (p === CTX.dfn || p === CTX.off ? 0 : p.h.jy || 0); p.body.setTranslation({ x, y, z }, true); p.body.setNextKinematicTranslation({ x, y, z });
    for (const s of [p.h, p.f && p.f.mate]) if (s) Object.assign(s, { x, z, px: x, pz: z, vx: 0, vz: 0, yaw: yaw ?? s.yaw }); if (p === CTX.dfn) Object.assign(def, { vx: 0, vz: 0, yaw: yaw ?? def.yaw }); };
  rules.inbound = null; rules.afterMake = null; rules.phase = 'live'; put(H1, H.x - H.s * 9, 0.5); pl.vx = pl.vz = 0; if (ctl.state !== 'held') { ctl.state = 'free'; setState('held', 'script'); } ctl.cooldown = 0;
  const M = ${bound} ? CTX.dfn : players.find(p => p.team === 'away' && p.role === 'spot'), n0 = window.__log.lines().length; let near = 0;
  for (let i = 0; i < 300 && (i < 60 || ctl.state === 'dribble'); i++) { let j = 0; for (const p of players) if (p !== H1 && p !== M) put(p, -H.x * 0.2 - j * 1.2 * H.s, j++ % 2 ? 6 : -6);
    const b = ballBody.translation(), q = playerBody.translation(), ox = b.x - q.x, oz = b.z - q.z, l = Math.hypot(ox, oz) || 1;
    if (i < 60) put(M, -H.x * 0.5, 0); else { near++; put(M, b.x + ox / l * 0.5, b.z + oz / l * 0.5, Math.atan2(-ox, -oz) + ${deg} * Math.PI / 180); } D.play(1, i < 40 ? { ...N, x: 1 } : N); }
  return JSON.stringify({ near, hit: window.__log.lines().slice(n0).some(l => /DEFEND +Poke(: the| by)/.test(l)) }); })()`;

const GAME = size => `(() => { ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`} __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, R = { w: 0, same: 0, live: 0, sh: [], pkB: 0, pk90: 0 }, sp = stepPoke, kl = knockLoose, was = Bot.prototype.decide, dc = defContest;
  let fear = null, pk = null;
  stepPoke = function (dt, t, shooting, man) { pk = { t, yaw: man ? man.h.yaw : def.yaw }; sp(dt, t, shooting, man); pk = null; };   // M136: which way the man who pokes faces
  knockLoose = function (v, why) { if (pk && why === 'defender poke') { const b = ballBody.translation(), f = (b.x - pk.t.x) * Math.sin(pk.yaw) + (b.z - pk.t.z) * Math.cos(pk.yaw); if (f < 0) R.pk90++; if (f < -P.reachBehind) R.pkB++; } return kl.apply(this, arguments); };
  Bot.prototype.decide = function (V) { was.call(this, V); if (!V.D || V.dRim >= 9) return;
    const all = this.contestHere(V), men = [CTX.dfn, ...handsOthers()], counts = this.contestHere({ ...V, D: V.D.filter(o => men.includes(o.q)) });   // S4's check: the same read with only the men whose hands count
    R.w++; if (Math.abs(all - counts) <= 0.1) R.same++; fear = { t: simTime, c: all }; };
  defContest = function (from, line) { dc(from, line); const pd = ctl.pending; let best = 0, n = 0; for (const p of players) { if (!playerOn(p) || p.team === CTX.att.team) continue; const V = p === CTX.dfn ? null : handsView(p); if (V) V.shotStart = def.shotStart;
      const t = defBody.translation(), q = botAsDef(p, () => V ? defContestOf(V, V.x, V.feetY, V.z, from, line) : defContestOf(def, t.x, t.y - FEET, t.z, from, line)); best = Math.max(best, q.m.c); if (q.m.c >= 0.1) n++; }
    R.sh.push({ k: pd && pd.finish || 'jumper', c: shotContest, by: HANDS.cBy, bound: CTX.dfn.id, best, n, fear: fear && simTime - fear.t < 1.5 ? fear.c : null }); };
  while (rules.phase !== 'over' && simTime < 2400) window.__demo.play(12, pad);
  Bot.prototype.decide = was; defContest = dc; stepPoke = sp; knockLoose = kl; const b = rules.box, L = window.__log.lines();
  return JSON.stringify({ ...R, pokes: L.filter(l => /DEFEND +Poke(: the| by)/.test(l)).length, pokesO: L.filter(l => /DEFEND +Poke by/.test(l)).length, blocks: L.filter(l => /BLOCK: /.test(l)).length, blocksO: L.filter(l => /BLOCK: .*not the man on/.test(l)).length,
    shots: STATS.shots.filter(s => !s.ft).map(s => ({ kind: s.kind, made: s.made && !s.noBasket, how: s.how })), poss: b.home.poss + b.away.poss, pts: b.home.pts + b.away.pts, tov: b.home.tov + b.away.tov, stl: b.home.stl + b.away.stl, log: ${arg('--log') ? 'L' : 'null'} }); })()`;

async function staged() {
  let bad = 0;
  for (const size of [2, 5]) for (const what of ['contest', 'block', 'poke']) for (const on of [1, 0]) {
    const c = await createContext({ seed: 1, logMax: 1e5, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), r = JSON.parse(c.run(STAGE(size, on, what)));
    const sh = r.shots[0] || {}, hit = what === 'contest' ? (r.c > 0.3 && r.cBy === r.id) : what === 'block' ? sh.how === 'blocked' && sh.blk === r.id : (r.box.poke || 0) > 0, none = what === 'contest' ? r.c < 0.05 : what === 'block' ? sh.how !== 'blocked' && !!sh.how : r.state === 'dribble';
    const ok = on ? hit : none; if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${size}v${size} ${what}, handsAll ${on}: ${r.man} (${r.role}), bound ${r.bound}; ` + (what === 'poke' ? `pokes ${r.box.poke || 0}, the ball is ${r.state} at the end` : `contest ${r.c.toFixed(2)} by ${r.cBy} (bound man's ${r.cDfn.toFixed(2)}), shot ${sh.how}${sh.blk ? ' by ' + sh.blk : ''}`));
    if (args.includes('--show')) console.log('     ' + r.log.join('\n     '));
  }
  for (const on of [1, 0]) for (const bound of [true, false]) { const got = [], near = [];
    for (const deg of [0, 90, 180]) { const c = await createContext({ seed: 1, logMax: 1e5, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), r = JSON.parse(c.run(SIDE(on, bound, deg))); got.push(r.hit ? 'yes' : 'no'); near.push(r.near); }
    const ok = got.join() === (on ? 'yes,yes,no' : 'yes,yes,yes'); if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} poke, pokeFront ${on}, ${bound ? 'the man bound to the ball' : 'another man'}: ball in front ${got[0]}, beside ${got[1]}, behind ${got[2]} (steps beside the dribble ${near.join(', ')})`); }
  console.log(bad ? bad + ' staged cases wrong' : 'All staged cases right: it happens with it on and not with it off.'); if (bad) process.exitCode = 1;
}
async function games() {
  const [a, b = a] = arg('--games').split('-').map(Number), size = +arg('--size', 5), T = { w: 0, same: 0, sh: [], shots: [], pokes: 0, pokesO: 0, pkB: 0, pk90: 0, blocks: 0, blocksO: 0, poss: 0, pts: 0, tov: 0, stl: 0 };
  const line = (n, g) => { const S = g.sh.filter(s => s.k !== 'dunk'), by = S.filter(s => s.c > 0.02), k = {}; for (const s of g.shots) { const o = k[s.kind] = k[s.kind] || [0, 0]; o[0]++; if (s.made) o[1]++; } const f = S.filter(s => s.fear !== null);
    console.log(`${n}: weighings in 9 m ${g.w}${g.w ? ', fear within 0.1 of what counts ' + (100 * g.same / g.w).toFixed(1) + '%' : ''}; shots but dunks ${S.length}, contested ${by.length}, by a man not bound ${by.filter(s => s.by !== s.bound).length}, a better contest not counted ${S.filter(s => s.best > s.c + 0.1).length}, mean ${(S.reduce((q, s) => q + s.c, 0) / (S.length || 1)).toFixed(3)}, two or more men at 0.1+ ${S.filter(s => s.n > 1).length}` +
      (f.length ? `, at the release against the last fear: within 0.1 ${f.filter(s => Math.abs(s.fear - s.c) <= 0.1).length} of ${f.length}` : '') + `\n     pokes ${g.pokes} (not bound ${g.pokesO}; the ball over 0.2 m behind him ${g.pkB}, over 90 deg off his facing ${g.pk90}), blocks ${g.blocks} (${g.blocksO}), steals ${g.stl}, turnovers ${g.tov} in ${g.poss} possessions, points ${g.pts} (${(g.pts / g.poss).toFixed(2)}); ` + Object.entries(k).map(([q, o]) => `${q} ${o[1]}/${o[0]}`).join(', ')); };
  for (let s = a; s <= b; s++) { const c = await createContext({ seed: s, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), g = JSON.parse(c.run(GAME(size)));
    if (arg('--log')) { fs.mkdirSync(arg('--log'), { recursive: true }); fs.writeFileSync(path.join(arg('--log'), size + 'v' + size + '-' + s + '.txt'), g.log.join('\n')); }
    line('seed ' + s, g); for (const k in T) if (Array.isArray(T[k])) T[k].push(...g[k]); else T[k] += g[k]; }
  if (b > a) line('ALL', T);
}
(arg('--games') ? games() : staged()).catch(e => { console.error(e); process.exitCode = 1; });
