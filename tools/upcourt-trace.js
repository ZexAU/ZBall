// upcourt-trace.js: where the time goes while a team brings the ball over half way (round 3, job 4). Plays 5v5 10-minute games headless
// (G1's settings: IQ 100 both teams, explore 0, fouls off) and writes what the man on the ball is doing, 30 times a second, from the start of each
// possession until the ball is over half way or the possession ends. Watches from outside: changes no game file.
//   node tools/upcourt-trace.js OUT SEED[,SEED...] [--set k=v,k=v] [--what-if NAME]
// Read the files with tools/upcourt-table.js. --what-if: a measuring change to the running game only, to test one suspected cause (never in src/):
//   legs    the bot's own look-ahead of his dribble (legsStep) speeds him up with the body he has (ownBodyAccel), not the old P.accel
//   legsall the same, and his braking in it too (P.defBrake, not P.realDecel)
//   noshield in his own half he does not shield the ball (L2) only because a man is within protectDist (Bot.act); the shield his look at the next bounce picks (Bot.away) stays
//   passread  whoever reads whether a pass would arrive (fivePassRead) takes the defenders to start as they really do (P.defStartAccel, 7 m/s²), not at P.defAccel (30)
//   standoff  the guard on the ball stands 4 m off him, not 1.3 m (P.defGuard), until the ball is over half way
//   both      noshield and passread together
// --reads: also why each pass to a man further up was turned down, read as the bot does (30 m/s²) and with the defenders' real start (slower to run)
'use strict';
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), opt = n => { const i = a.indexOf(n); return i < 0 ? null : a[i + 1]; };
const { createContext } = require('../sim/context');
const OUT = a[0], SEEDS = a[1].split(',').map(Number), WHAT = opt('--what-if') || '', READS = a.includes('--reads');
const SET = {}; for (const kv of (opt('--set') || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SET[k] = isNaN(+v) ? v : +v; }
const LEGS = brake => `{
  const old = legsStep;
  legsStep = function (me, L, wx, wz, top, mode, S, mine, q, dt) {
    if (!mine || !ballOwnOn()) return old(me, L, wx, wz, top, mode, S, mine, q, dt);
    const d0 = P.realDecel; if (${brake}) P.realDecel = P.defBrake;
    try {
      const vx = me.vx, vz = me.vz, had = !!L.cut, sp = old(me, L, wx, wz, top, mode, S, mine, q, dt);
      if (had || L.cut) return sp;   // braking steps and the plant: as before
      const m = mode === 'square' || mode === 'jog' ? dirMult(Math.atan2(wx, wz) - me.yaw, P.moveSide, P.moveBack) : 1;
      const k = mode === 'sprint' ? top * ballTopOf() / STANCES.sprint.top() : top * m;
      me.vx = vx; me.vz = vz; ownBodyAccel(me, wx * k, wz * k, dt, defStartOf(CTX.att) * fatMul(CTX.att, 'accel'), bodyTopOf(CTX.att), ${brake} ? defBrakeOf(CTX.att) : P.realDecel * (1 + q));
      return sp;
    } finally { P.realDecel = d0; }
  };
}`;
const NOSHIELD = `{ const BP = window.__demo.Bot.prototype, act = BP.act; BP.act = function (V) { const d = this.k.protectDist; if (V.p.x * V.H.x < 0) this.k.protectDist = 0; try { return act.call(this, V); } finally { this.k.protectDist = d; } }; }`;
const PASSREAD = `{ const read = fivePassRead; fivePassRead = function () { const a = P.defAccel; P.defAccel = P.defStartAccel; try { return read.apply(this, arguments); } finally { P.defAccel = a; } }; }`;
const PATCH = { '': '', legs: LEGS(false), legsall: LEGS(true), noshield: NOSHIELD, passread: PASSREAD, both: NOSHIELD + PASSREAD, standoff: '' };
if (!(WHAT in PATCH)) { console.error('no such --what-if: ' + WHAT); process.exit(1); }
const JS = `(() => {
  P.fiveOn = 1; P.explore = 0; P.oppIQ = 100; P.foulsOn = false; fiveWatch(); __reseed(); STATS.keepAll = true;
  ${PATCH[WHAT]}
  const r2 = v => Math.round(v * 100) / 100, D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  // what the bot on the ball asked for in this step, and what he had to pass to when he last weighed it
  let ask = null, po = null; const BP = D.Bot.prototype;
  const off = BP.offence; BP.offence = function () { const o = off.apply(this, arguments); ask = { t: simTime, bot: this, o }; return o; };
  const pass = BP.passOptions; BP.passOptions = function (V) { const out = pass.apply(this, arguments), s = V.H.s || Math.sign(V.H.x), mine = CTX.att; let men = 0, up = 0, best = null, bestUp = null;
    for (const q of players) if (q !== mine && q.team === mine.team && (fivePos(q).x - V.p.x) * s > 3) men++;
    for (const o of out) { const u = (fivePos(o.to).x - V.p.x) * s; if (!best || o.s > best.s) best = { s: o.s, u }; if (u > 3) { up++; if (!bestUp || o.s > bestUp.s) bestUp = { s: o.s, u }; } }
    if (${READS} && V.p.x * V.H.x < 0 && looks++ % 3 === 0) reads(V);
    po = { t: simTime, men, up, best, bestUp, bot: this }; return out; };
  const WHY = [{}, {}]; let looks = 0;
  const reads = V => { const me = CTX.att, foes = players.filter(q => q.team !== me.team && playerOn(q)).map(q => ({ q, t: fivePos(q) })), s = V.H.s || Math.sign(V.H.x), lm = me.bot.iq.laneMargin();
    for (const q of players) { if (q === me || q.team !== me.team || !fiveCanBind(q) || (fivePos(q).x - V.p.x) * s <= 3) continue;
      const a = fivePos(q), b = fivePos(guardOf(q)), gap = Math.hypot(a.x - b.x, a.z - b.z), far = Math.hypot(a.x - V.p.x, a.z - V.p.z), was = P.defAccel;
      [was, P.defStartAccel].forEach((acc, i) => { P.defAccel = acc; const w = fivePassRead(q, foes, lm).why || 'arrives'; P.defAccel = was; const k = (far < 8 ? 'under 8 m' : far < 14 ? '8 to 14 m' : 'over 14 m') + '|' + (gap < 2 ? 'guard within 2 m' : 'guard further') + '|' + w; WHY[i][k] = (WHY[i][k] || 0) + 1; }); } };
  const TRIPS = []; let cur = null, n = 0, lastPoss = STATS.poss.length;
  const end = how => { if (cur) { cur.how = how; cur.t1 = simTime; cur.game1 = rules.game; cur.shot1 = rules.shot; TRIPS.push(cur); cur = null; } };
  while (rules.phase !== 'over' && simTime < 2400) {
    ${WHAT === 'standoff' ? "P.defGuard = rules.phase === 'live' && rules.poss && attacks(rules.poss).x * ballBody.translation().x < 0 ? 4 : 1.3;" : ''}
    D.play(1, pad); n++;
    if (STATS.poss.length !== lastPoss) { lastPoss = STATS.poss.length; const p = STATS.poss[lastPoss - 1]; end('lost');
      const s = Math.sign(attacks(p.team).x), b = ballBody.translation(); if (s * b.x <= 0) cur = { t0: simTime, game0: rules.game, team: p.team, why: String(p.how || ''), x0: r2(s * b.x), s, S: [], P: [] }; else TRIPS.push({ t0: simTime, front: true, team: p.team, why: String(p.how || '') }); }
    if (!cur) continue;
    const b = ballBody.translation();
    if (rules.phase === 'live' && rules.poss === cur.team && cur.s * b.x > 0) { end('over'); continue; }
    if (n % 4) continue;
    const st = ctl.state, me = CTX.att, on = (st === 'held' || st === 'dribble') && me.team === cur.team, p = playerBody.translation(), fresh = ask && ask.t >= simTime - 0.02, o = fresh ? ask.o : null, B = me && me.bot, ch = B && B.choice, H = attacks(cur.team);
    let near = 99; if (on) for (const q of players) if (playerOn(q) && q.team !== me.team) { const t = fivePos(q); near = Math.min(near, Math.hypot(t.x - p.x, t.z - p.z)); }
    let kx = 0, kz = 0; if (o) { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw); kx = -fz * o.x + fx * o.y; kz = fx * o.x + fz * o.y; }
    const G = B && B.got, W = B && B.way, go = B && B.go;
    cur.S.push([r2(simTime), r2(rules.game), rules.shotRunning ? 1 : 0, st, rules.inbound ? rules.inbound.stage : '', on ? me.id : '', r2(cur.s * b.x), r2(b.z), r2(cur.s * p.x), r2(p.z), r2(cur.s * pl.vx), r2(pl.vz), on ? stance.mode : '', ch ? ch.k : '', r2(cur.s * kx), r2(kz), o && o.sprint ? 1 : 0, o && o.protect ? 1 : 0,
      G && G.wait ? 1 : 0, W && W.o ? W.o.how : '', go && simTime - go.t < 0.6 ? 1 : 0, B && B.waits && simTime - B.waits < 0.05 ? 1 : 0, pl.rp ? pl.rp.phase : '', ctl.move ? ctl.move.type : '', r2(near), r2(pl.cap || 0), ctl.pending ? (ctl.pending.finish || ctl.pending.kind) : '', r2(fatMul(me, 'speed')), r2(rules.shot), deadBall() ? 1 : 0, ctl.hit ? 1 : 0, B && B.plan || '', pl.grounded ? 1 : 0, r2(pl.dirMult)]);
    if (on && po && po.bot === B && po.t > (cur.pt || -1)) { cur.pt = po.t; cur.P.push([r2(po.t), po.men, po.up, po.best ? r2(po.best.s) : null, po.bestUp ? r2(po.bestUp.s) : null, po.bestUp ? r2(po.bestUp.u) : null, ch ? ch.k : '', ch ? r2(ch.s) : null]); }
  }
  end('game over');
  return JSON.stringify({ over: rules.phase === 'over', box: rules.box, WHY, TRIPS });
})()`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const seed of SEEDS) {
    const t0 = Date.now(), g = await createContext({ seed, log: false, settings: { ...SET, fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, explore: 0, oppIQ: 100, foulsOn: false } });
    const o = JSON.parse(g.run(JS)); o.seed = seed; o.set = SET; o.whatIf = WHAT;
    fs.writeFileSync(path.join(OUT, 'seed' + seed + '.json'), JSON.stringify(o));
    console.log(OUT, 'seed', seed, o.over ? '' : 'NOT OVER', o.box.home.pts + '-' + o.box.away.pts, o.TRIPS.length, 'trips', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
})().catch(e => { console.error(e); process.exit(1); });
