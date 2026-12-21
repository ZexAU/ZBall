// play.js: play one 5v5 10-minute game headless (the game's own defaults: IQ 100 both teams, explore 0, fouls off unless
// --fouls), watching it from outside: wrappers round four game functions (they call the original unchanged) and a look at
// the state after every physics step (120 Hz). Writes data/<tag>-seed<N>.json. Changes no game file.
//   node play.js SEED [--fouls] [--tag TAG]
'use strict';
const fs = require('fs'), path = require('path');
const GAME_DIR = 'C:/Games/Claude/ZBallSwarm2/work/G1/game';
const { createContext } = require(GAME_DIR + '/sim/context');
const a = process.argv.slice(2), seed = +a[0] || 1, fouls = a.includes('--fouls'), tag = a.includes('--tag') ? a[a.indexOf('--tag') + 1] : (fouls ? 'fouls' : 'base');
const JS = `(() => {
  P.fiveOn = 1; P.explore = 0; P.oppIQ = 100; P.foulsOn = ${fouls}; fiveWatch(); __reseed(); STATS.keepAll = true;
  const EV = [], W = window;
  const pid = p => p && p.id ? p.id : null;
  const roleP = who => who === 'you' ? CTX.att : who === 'mate' ? CTX.off : who === 'def' ? CTX.dfn : who === 'help' ? CTX.help : null;
  const bx = () => { const b = ballBody.translation(); return [+b.x.toFixed(2), +b.y.toFixed(2), +b.z.toFixed(2)]; };
  // 1. every change of the ball's state (held, dribble, free, mate) and why
  const _set = W.setState; W.setState = function (st, why) { const from = ctl.state, pushes = ctl.pushes; _set.apply(this, arguments);
    if (from !== st) EV.push({ e: 'st', t: simTime, from, to: st, why: String(why || ''), att: pid(CTX.att), pushes, src: loose.src, b: bx(), ph: rules.phase, poss: rules.poss, ib: !!rules.inbound, game: rules.game }); };
  // 2. every touch of the ball the rules note (who it came off last)
  const _touch = W.rulesTouch; W.rulesTouch = function (who, p) { _touch.apply(this, arguments);
    const q = p || roleP(who); EV.push({ e: 'touch', t: simTime, who, id: pid(q), team: q ? q.team : null, st: ctl.state, src: loose.src, ph: rules.phase, poss: rules.poss, shot: !!(typeof track !== 'undefined' && track && track.kind === 'shot' && ctl.state === 'free') }); };
  // 3. every shot: the nearest opponent of all five (the game's own defDist is the bound guard's)
  const _ss = W.statsShotStart; W.statsShotStart = function (from, aim, kind) { _ss.apply(this, arguments); const c = STATS.cur; if (!c) return;
    const sh = CTX.att, f = sh.body.translation(); let n = 1e9, nid = null; for (const q of players) if (playerOn(q) && q.team !== sh.team) { const t = q.body.translation(), d = Math.hypot(t.x - f.x, t.z - f.z); if (d < n) { n = d; nid = q.id; } }
    c.nearDef = n; c.nearId = nid; c.pushesAtShot = ctl.lastPushesAtShot; };
  // 4. credits (steal, block, poke, turnover, foul) with the player
  const _cr = W.statsCredit; W.statsCredit = function (who, key) { const q = roleP(who) || (who && who.id ? who : null); _cr.apply(this, arguments); EV.push({ e: 'credit', t: simTime, key, id: pid(q), team: q ? q.team : null, src: loose.src, st: ctl.state }); };
  // the look after every step
  const D = W.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  let last = '', side = 0, cur = null; const TOUCH = [];
  while (rules.phase !== 'over' && simTime < 2400) {
    D.play(1, pad);
    const st = ctl.state, att = (st === 'held' || st === 'dribble') && CTX.att ? CTX.att : null, key = st + '|' + (att ? att.id : '') + '|' + rules.poss + '|' + rules.phase;
    if (cur && (!att || att.id !== cur.id)) { cur.t1 = simTime; cur.endSt = st; cur.endSrc = loose.src; TOUCH.push(cur); cur = null; }
    if (att && !cur) { const H = attacks(att.team), t = att.body.translation(); cur = { id: att.id, team: att.team, t0: simTime, ph: rules.phase, d0: Math.hypot(t.x - H.x, t.z - H.z), dmin: 1e9, dribMin: 1e9, pushes: 0, x0: t.x, game0: rules.game, ib: !!rules.inbound }; }
    if (cur) { const H = attacks(cur.team), t = att.body.translation(), d = Math.hypot(t.x - H.x, t.z - H.z); if (d < cur.dmin) cur.dmin = d; if (st === 'dribble') { cur.pushes = Math.max(cur.pushes, ctl.pushes); if (d < cur.dribMin) cur.dribMin = d; } }
    if (key !== last) { last = key; }
    // the ball over half way, for the team on the ball (home attacks +x in full court: attacks(team).x)
    if (rules.phase === 'live' && rules.poss) { const s = Math.sign(attacks(rules.poss).x) * ballBody.translation().x > 0 ? 1 : -1; if (s !== side) { EV.push({ e: 'half', t: simTime, poss: rules.poss, side: s, game: rules.game, shot: rules.shot }); side = s; } }
  }
  return JSON.stringify({ over: rules.phase === 'over', sim: simTime, t0: STATS.gameT0, P: { explore: P.explore, oppIQ: P.oppIQ, foulsOn: P.foulsOn, teamSize: P.teamSize, fiveFree: P.fiveFree, gameMinutes: P.gameMinutes, shotClock: P.shotClock },
    box: rules.box, pbox: STATS.pbox, poss: STATS.poss, shots: STATS.shots, players: players.filter(playerOn).map(p => ({ id: p.id, team: p.team, name: p.name })), EV, TOUCH, hoops: HOOPS.map(h => h.x) });
})()`;
(async () => {
  const t0 = Date.now();
  const g = await createContext({ seed, log: false, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, explore: 0, oppIQ: 100, foulsOn: fouls } });
  const o = JSON.parse(g.run(JS));
  o.seed = seed; o.tag = tag;
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'data', tag + '-seed' + seed + '.json'), JSON.stringify(o));
  console.log(tag, 'seed', seed, o.over ? 'over' : 'NOT OVER', o.box.home.pts + '-' + o.box.away.pts, (o.sim - o.t0).toFixed(0) + ' s sim', ((Date.now() - t0) / 1000).toFixed(0) + ' s wall', 'events', o.EV.length, 'touches', o.TOUCH.length);
})().catch(e => { console.error(e); process.exit(1); });
