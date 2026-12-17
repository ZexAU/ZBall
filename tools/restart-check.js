// restart-check.js: what happens between a made basket and the next possession, full court (M51; the successor of keep-check.js for it).
//
//   node tools/restart-check.js [--sizes 2,5] [--seeds 1-3] [--set liveAfterMake=0]   (/test/ list from test-settings.json)
//
// For every made basket (and last made free throw), from the make to 0.5 s after the team scored on holds the ball:
//   - PLACEMENTS: steps where a player's body moves further than its own top speed allows in one step (ownTop x 1.5 + 1 m/s, so a push
//     or a carry is not counted; a placement is metres), every player on the floor, the inbounder included; the largest (m).
//   - IDLE BOTS: steps where the bound offence or defence bot returns the neutral pad (BOT_NEUTRAL itself, which is what bot.js returns
//     while the ball is dead) while the ball is dead after the make or free after it (rules.afterMake).
//   - TIME from the ball through the net (the make) to the team scored on holding it (median, max).
//   - CJ's reading (M51 line 5), at the moment the team scored on holds it: the holder's distance to the basket he attacks against the
//     nearest opponent's (lead = opponent's - his, m), how many opponents are behind the ball (further from that basket than the ball);
//     and the share of possessions after a make that have a dunk attempt, beside the share of all other possessions.
'use strict';
const { createContext } = require('../sim/context');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '2,5').split(',').map(Number), [S0, S1] = arg('--seeds', '1-3').split('-').map(Number);
const TS = require('./test-settings'), RUN = TS.fromArgs(args);

const GAME = size => `(() => {
  ${TS.applyJs(RUN.settings)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, r3 = v => Math.round(v * 1000) / 1000;
  const posOf = p => { if (p === CTX.dfn) { const t = defBody.translation(); return { x: t.x, z: t.z }; } if (p.role === 'help' || p.role === 'spot') return { x: p.h.x, z: p.h.z }; if (p === CTX.off && typeof mate !== 'undefined') return { x: mate.x, z: mate.z }; const t = p.body.translation(); return { x: t.x, z: t.z }; };
  const top = p => typeof ownTop === 'function' ? ownTop(p) : P.sprintSpeed;
  let idle = 0; const B = D.Bot.prototype, DETAIL = ${args.includes('--detail')};
  const inWin = () => cur && (rules.phase === 'dead' && rules.restart && rules.restart.made || rules.afterMake);   // the make pause (today) or the free ball after the make (M51); not a later dead ball
  for (const k of ['offence', 'defence']) { const f = B[k]; B[k] = function () { const o = f.apply(this, arguments); if (o === BOT_NEUTRAL && inWin()) { idle++; cur.idle++; if (DETAIL) { const w = k + ' ' + rules.phase + (rules.afterMake ? ' free' : '') + ' ctl ' + ctl.state + (ctl.pending ? ' pending' : '') + (track ? ' track ' + track.kind : '') + ' ' + (new Error().stack.split('\\n').find(l => /bot\\.js:\\d+/.test(l) && !/offence \\(|defence \\(/.test(l)) || '').trim().replace(/.*bot\\.js:/, 'bot.js:'); (cur.why = cur.why || {})[w] = (cur.why[w] || 0) + 1; } } return o; }; }
  const evs = []; let cur = null, startMake = false, nPoss = rules.box.home.poss + rules.box.away.poss, possMake = false, possDunk = false; const poss = [];
  const orig = bugLogTap;
  bugLogTap = (tag, msg) => { orig(tag, msg);
    if (tag === 'RULES' && (/^(Two-pointer|Three-pointer|Basket) /.test(msg) || /^Free throw \\d+ of \\d+ good/.test(msg) && rules.ft && rules.ft.left === 0)) cur = { t: simTime, team: null, place: 0, maxPlace: 0, idle: 0, got: null };
  };
  let prev = null;
  while (rules.phase !== 'over' && simTime < 2400) {
    D.play(1, pad);
    // possessions: after a make or not, and whether a dunk was tried in it
    const n = rules.box.home.poss + rules.box.away.poss;
    if (n !== nPoss) { if (nPoss > 0) poss.push({ make: possMake, dunk: possDunk }); nPoss = n; possMake = !!cur; possDunk = false; }
    if (pl.finGather && pl.finGather.kind === 'dunk' || ctl.pending && ctl.pending.finish === 'dunk') possDunk = true;
    if (!cur) { prev = null; continue; }
    if (!cur.team && (rules.restart && rules.restart.made || rules.afterMake)) cur.team = rules.afterMake ? rules.afterMake.team : rules.restart.team;
    const now = new Map(players.filter(playerOn).map(p => [p, posOf(p)]));
    if (prev) for (const [p, q] of now) { const a = prev.get(p); if (!a) continue; const d = Math.hypot(q.x - a.x, q.z - a.z), lim = (top(p) * 1.5 + 1) / P.hz; if (d > lim) { cur.place++; cur.maxPlace = Math.max(cur.maxPlace, d); (cur.pl = cur.pl || []).push([r3(simTime), p.id, p.role, r3(d), rules.phase, !!rules.afterMake, r3(simTime - cur.t)]); } }
    prev = now;
    const holder = rulesHolder();
    if (cur.team && !cur.got && rules.phase === 'live' && holder && teamOf(holder) === cur.team) {
      const H = attacks(cur.team), me = posOf(CTX.att), b = ballBody.translation(), dMe = Math.hypot(me.x - H.x, me.z - H.z), dB = Math.hypot(b.x - H.x, b.z - H.z);
      const opp = players.filter(p => playerOn(p) && p.team !== cur.team).map(p => { const q = posOf(p); return Math.hypot(q.x - H.x, q.z - H.z); });
      cur.got = { t: simTime, wait: simTime - cur.t, lead: Math.min(...opp) - dMe, behind: opp.filter(d => d > dB).length, nOpp: opp.length };
    }
    if (cur.got && simTime - cur.got.t > 0.5 || simTime - cur.t > 20) { evs.push(cur); cur = null; prev = null; }
  }
  poss.push({ make: possMake, dunk: possDunk });
  return JSON.stringify({ score: [rules.box.home.pts, rules.box.away.pts], evs, poss, idle });
})()`;

// --human: a person's seat (M51 line 3). 2v2, seed S0: at each make by red, Blue 1 ('You') is switched to the pad for the free ball. If he is
// the nearest (bound to the ball), the pad steers him to the ball (the stick a person would push, botStick toward it) and the check is that
// he takes it and no bot takes it from him; if a bot teammate is nearer, the pad is left neutral (off the ball) and the bot takes it.
// Back to his bot once the ball is taken. Five of each case at most.
const HUMAN = `(() => {
  ${TS.applyJs(RUN.settings)}
  P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true); __reseed();
  const D = window.__demo, N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, me = players.find(p => p.id === 'home1'), out = { near: [], far: [] };
  let on = null;
  while (rules.phase !== 'over' && simTime < 2400 && (out.near.length < 5 || out.far.length < 5)) {
    if (!on && rules.afterMake && rules.afterMake.team === 'home' && simTime - rules.afterMake.t < 0.02) {
      const nearest = CTX.att === me, list = nearest ? out.near : out.far;
      if (list.length < 5) { on = { nearest, t: simTime, was: me.ctrl, list }; me.ctrl = 'pad'; }
    }
    let pad = N;
    if (on && on.nearest && ctl.state === 'free') { const t = playerBody.translation(), b = ballBody.translation(); pad = { ...N, ...botStick(b.x - t.x, b.z - t.z), sprint: true }; }
    D.play(1, pad);
    if (on && (!rules.afterMake || simTime - on.t > 10)) {
      const h = rulesHolder(), who = h === 'you' ? CTX.att : h === 'mate' ? CTX.off : null;
      on.list.push({ t: +on.t.toFixed(3), took: who ? who.id : (rules.phase !== 'live' ? 'dead ball' : 'nobody'), by: who ? (who === me ? 'the person (pad)' : 'bot') : '-', wait: +(simTime - on.t).toFixed(2), team: who ? who.team : '-' });
      me.ctrl = on.was; on = null;
    }
  }
  return JSON.stringify(out);
})()`;

(async () => {
  if (args.includes('--human')) {
    const g = await createContext({ seed: S0, logMax: 1e5, settings: { fiveOn: 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const o = JSON.parse(g.run(HUMAN));
    console.log('Human seat, 2v2 seed ' + S0 + ': You nearest (the pad goes to the ball):'); for (const e of o.near) console.log('  ' + JSON.stringify(e));
    console.log('A bot teammate nearer (the pad neutral, off the ball):'); for (const e of o.far) console.log('  ' + JSON.stringify(e));
    return;
  }
  TS.print(RUN);
  const q = (a, f) => { if (!a.length) return NaN; a = [...a].sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1) + 0.5)]; };
  for (const size of SIZES) {
    const E = [], Pz = [];
    for (let seed = S0; seed <= S1; seed++) {
      const g = await createContext({ seed, logMax: 1e5, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
      const o = JSON.parse(g.run(GAME(size)));
      E.push(...o.evs); Pz.push(...o.poss);
      console.error(size + 'v' + size + ' seed ' + seed + ': ' + o.score.join('-') + ', ' + o.evs.length + ' restarts after a make');
    }
    const got = E.filter(e => e.got), w = got.map(e => e.got.wait), L = got.map(e => e.got.lead);
    const pm = Pz.filter(p => p.make), po = Pz.filter(p => !p.make);
    console.log(`\n## ${size}v${size}: ${E.length} restarts after a make (seeds ${S0}-${S1})`);
    console.log(`Placements (a body moving faster than its own top speed allows): ${E.reduce((s, e) => s + e.place, 0)} steps in ${E.filter(e => e.place).length} restarts, largest ${Math.max(0, ...E.map(e => e.maxPlace)).toFixed(2)} m`);
    if (args.includes('--detail')) { for (const e of E) if (e.pl) console.log('  placement', JSON.stringify(e.pl)); const W = {}; for (const e of E) for (const [k, v] of Object.entries(e.why || {})) W[k] = (W[k] || 0) + v; for (const [k, v] of Object.entries(W)) console.log('  idle', v, k); }
    console.log(`Idle bot steps (the neutral pad while the ball is dead or free after the make): ${E.reduce((s, e) => s + e.idle, 0)}`);
    console.log(`Make to the team scored on holding it: median ${q(w, 0.5).toFixed(2)} s, max ${Math.max(...w).toFixed(2)} s (${got.length} of ${E.length} taken)`);
    console.log(`When they have it: the holder's lead to the basket he attacks over the nearest opponent median ${q(L, 0.5).toFixed(2)} m, over 2 m in ${(100 * L.filter(v => v > 2).length / (L.length || 1)).toFixed(1)}%; opponents behind the ball: mean ${(got.reduce((s, e) => s + e.got.behind, 0) / (got.length || 1)).toFixed(2)} of ${got.length ? got[0].got.nOpp : '-'}`);
    console.log(`Possessions with a dunk try: after a make ${pm.filter(p => p.dunk).length} of ${pm.length} (${(100 * pm.filter(p => p.dunk).length / (pm.length || 1)).toFixed(1)}%), all others ${po.filter(p => p.dunk).length} of ${po.length} (${(100 * po.filter(p => p.dunk).length / (po.length || 1)).toFixed(1)}%)`);
  }
})();
