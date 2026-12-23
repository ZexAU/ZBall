// play.js: my own recorder (job 10-checker). One bot game, every time a bot gets the ball in his hands.
//   node play.js ROOT SIZE(1|2|5) SEED SET(k=v,..|-) MINUTES OUT.json
// Event: how fast he was, how far he goes until he may choose (G.wait ends), whom he touches, how long he stands, what he does first, points of the possession.
'use strict';
const path = require('path'), fs = require('fs');
const [ROOT, SIZE, SEED, SET, MIN, OUT] = process.argv.slice(2);
const { createContext } = require(path.resolve(ROOT, 'sim/context'));
const set = {}; if (SET !== '-') for (const kv of SET.split(',')) { const [k, v] = kv.split('='); set[k] = +v; }
const full = SIZE === '5', RAND = !!set.coin; delete set.coin;
const GAME = `(() => {
  P.oppIQ = 100; P.explore = 0;
  ${full ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'half'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const p of players) if (p.bot) p.bot.iqSpec = 100;
  __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, ev = [], trav = []; let e = null, coin = ${SEED} * 7919 >>> 0;
  const ang = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI, pos = q => fivePos(q);
  const rimOff = () => { const p = playerBody.translation(), H = rules.mode === 'half' ? HOOPS[0] : attacks(roles.pl); return ang(Math.atan2(H.x - p.x, H.z - p.z) - pl.yaw); };
  let placed = null; const pl0 = rulesPlaceYou; rulesPlaceYou = function (a, H, kind) { pl0.apply(this, arguments); placed = { t: simTime, kind }; };
  const rv = rulesViolation; rulesViolation = function (k, why) { trav.push({ k, t: simTime, who: CTX.att.id, why: String(why).slice(0, 90), since: e && e.id === CTX.att.id ? simTime - e.t : null, kind: e && e.kind, looked: e && e.looks }); return rv.apply(this, arguments); };
  const foes = () => players.filter(q => playerOn(q) && q.team !== CTX.att.team);
  const nearest = () => { const p = playerBody.translation(); return Math.min(...foes().map(q => Math.hypot(pos(q).x - p.x, pos(q).z - p.z))); };
  const TOUCH = 2 * PR + 2 * CONTACT_GAP;
  let src = null, dist = 0;
  const sb = Bot.prototype.seeBall; Bot.prototype.seeBall = function (now) { const n0 = this.got && this.got.n;
    const isNew = !this.got || this.got.n !== NEWS.n;
    if (isNew && ${RAND}) { coin = (Math.imul(coin, 1664525) + 1013904223) >>> 0; P.lookStill = coin >>> 31; }
    const o = sb.apply(this, arguments), G = this.got;
    if (isNew && G && G.n !== n0) { const p = playerBody.translation(), chk = placed && simTime - placed.t < 0.05 && /^Check ball/.test(placed.kind);
      if (e) end();
      e = { n: G.n, id: CTX.att.id, team: CTX.att.team, t: simTime, kind: chk ? 'check' : PASSN.includes(src) ? 'catch' : 'other', sw: P.lookStill, v: G.v, x: p.x, z: p.z, px: p.x, pz: p.z, path: 0, off0: rimOff(), near0: nearest(), square: !!guardedFrom(), caught: caughtBall(), min: 99, touch: false, contact: false,
        looks: null, went: null, first: null, act: null, actT: null, still: 0, run: 0, pts0: rules.box[CTX.att.team].pts, yaw: pl.yaw, bk: rules.box.home.poss + rules.box.away.poss, sticks: 0, pivot0: !!ctl.pivot }; open.push(e); }
    if (e && G && e.n === G.n && G.wait && o && Math.hypot(o.x, o.y) > 0) e.sticks++;
    return o; };
  const PASSN = ['Chest pass', 'Bounce pass', 'Lob'], open = [];
  const dc = Bot.prototype.decide; Bot.prototype.decide = function () { const r = dc.apply(this, arguments); if (e && CTX.att.id === e.id && !e.first && this.choice) e.first = this.choice.k; return r; };
  const end = () => { if (!e) return; delete e.px; delete e.pz; delete e.run; ev.push(e); e = null; };
  let guard = 0;
  while (rules.phase !== 'over' && guard++ < 120 * 3000) {
    if (ctl.state === 'free') src = loose.src;
    window.__demo.play(1, pad);
    const bk = rules.box.home.poss + rules.box.away.poss; for (let i = open.length - 1; i >= 0; i--) { const o = open[i]; if (bk !== o.bk) { o.pts = rules.box[o.team].pts - o.pts0; open.splice(i, 1); } }
    if (!e) continue;
    const dt = simTime - e.t, st = ctl.state, has = st === 'held' || st === 'dribble', p = playerBody.translation();
    if (CTX.att.id !== e.id || rules.phase !== 'live' || !(has || ctl.pending || pl.finGather)) { if (!e.act) { e.act = ctl.pending || (st === 'free' && PASSN.includes(loose.src)) || st === 'mate' ? 'pass' : rules.phase !== 'live' ? 'dead' : 'lost'; e.actT = dt; } end(); continue; }
    const G = CTX.att.bot.got, nd = nearest(), looking = G && G.n === e.n && G.wait;
    e.path += Math.hypot(p.x - e.px, p.z - e.pz); e.px = p.x; e.pz = p.z;
    const sp = Math.hypot(pl.vx, pl.vz), spin = ang(pl.yaw - e.yaw) * P.hz; e.yaw = pl.yaw;
    if (dt <= 1) { let on = false; for (const k in contact.pairs) { const c = contact.pairs[k]; if (c.on && (c.a === 'you' || c.b === 'you')) { const o = c.a === 'you' ? c.b : c.a; if (o === 'def' || foes().some(q => q.id === o)) on = true; } }
      e.min = Math.min(e.min, nd); if (looking || e.looks === null) { if (nd < TOUCH) e.touch = true; if (on) e.contact = true; } if (nd < TOUCH) e.touch1 = true; if (on) e.contact1 = true; }
    if (e.looks === null && !looking) { e.looks = dt; e.went = Math.hypot(p.x - e.x, p.z - e.z); e.wpath = e.path; e.off1 = rimOff(); e.near1 = nd; e.v1 = sp; }
    if (!e.act) { const act = ctl.pending ? (ctl.pending.kind === 'shot' || ctl.pending.finish ? 'shot' : 'pass') : pl.finGather ? 'finish' : st === 'dribble' && !looking ? 'dribble' : null;
      if (act) { e.act = act; e.actT = dt; e.actKind = ctl.pending ? ctl.pending.finish || ctl.pending.kind : pl.finGather ? pl.finGather.kind : null; } else if (dt <= 3) { if (sp < 0.3 && spin < 30) { e.run += 1 / P.hz; e.still = Math.max(e.still, e.run); } else e.run = 0; if (sp < 0.3) e.slow = (e.slow || 0) + 1 / P.hz; } }
    if (dt > 3) end();
  }
  end();
  return JSON.stringify({ ev, trav, box: rules.box, t: simTime, over: rules.phase === 'over', PR, TOUCH });
})()`;
(async () => {
  const g = await createContext({ seed: +SEED, logMax: 1000, settings: { fiveOn: full ? 1 : 0, mateOn: SIZE !== '1', defOn: true, rulesMode: full ? 'full' : 'half', gameMinutes: +MIN, explore: 0, oppIQ: 100, ...set } });
  const r = JSON.parse(g.run(GAME)); fs.writeFileSync(OUT, JSON.stringify({ size: +SIZE, seed: +SEED, set: SET, ...r }));
})().catch(x => { console.error(x); process.exit(1); });
