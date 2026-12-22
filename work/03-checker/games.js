// games.js: plays bot games headless and records every restart that places the men (rulesPlaceYou) and what follows.
// node games.js <game dir> <size 1|2|5> <mode half|full> <seed> <placeSee 0|1|x> <out.json>     (x: leave the switch alone, for the game before M183)
'use strict';
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const [dir, size, mode, seed, sw, out] = process.argv.slice(2);
const { createContext } = require(path.resolve(dir, 'sim/context'));
const INJECT = `(() => { const R = { checks: [], passes: 0, act: null }; globalThis.__R = R;
  const posOf = p => { const t = fivePos(p); return { x: t.x, z: t.z }; };
  const foes = me => players.filter(q => playerOn(q) && q.team !== me.team);
  const near = me => { const a = posOf(me); return Math.min(99, ...foes(me).map(q => { const t = posOf(q); return Math.hypot(t.x - a.x, t.z - a.z); })); };
  const place0 = rulesPlaceYou, shot0 = statsShotStart, dec0 = Bot.prototype.decide;
  rulesPlaceYou = function (at, H, kind, keep) { place0(at, H, kind, keep); const me = CTX.att;
    if (R.act) R.act.over = 'restart';
    const c = R.act = { t: simTime, kind, keep: !!keep, id: me.id, team: me.team, H: { x: H.x, z: H.z }, pts0: rules.box[me.team].pts, rim0: Math.hypot(at.x - H.x, at.z - H.z), shots: [], hist: [], first: null, tAct: null, tDo: null, step: 0, tMove: null, tLeft: null, how: null, minRim: 99, pass: null, lost: null, pokes: 0 };
    R.checks.push(c); };
  statsShotStart = function (from, aim, kind) { shot0(from, aim, kind); const s = STATS.cur; if (!s || kind !== 'shot') return; s.near = near(CTX.att); const d = posOf(CTX.dfn), a = posOf(CTX.att), H = goalFor(a.x);
    const c = R.act; if (c && !c.end && s.team === c.team) { s.dt = simTime - c.t; c.shots.push(s); } };
  Bot.prototype.decide = function (V) { const c = R.act; const r = dec0.call(this, V);
    if (c && !c.first && !c.keep && CTX.att.id === c.id && V.q) { const q = V.q.q || CTX.dfn, now = posOf(q), L = this.react + this.iq.readLag(), old = c.hist.filter(h => h.t <= simTime - L + 1e-9).pop() || c.hist[0];
      const o = old && old.m[q.id]; c.first = { dt: simTime - c.t, who: q.id, bd: V.dDef, rd: Math.hypot(now.x - V.p.x, now.z - V.p.z), err: Math.hypot(V.q.x - now.x, V.q.z - now.z), errLag: o ? Math.hypot(V.q.x - o.x, V.q.z - o.z) : null, k: this.choice && this.choice.k, lag: L }; }
    return r; };
  let st0 = '', id0 = null;
  R.step = () => { const c = R.act, st = ctl.state, me = CTX.att;
    if (st === 'free' && (st0 === 'held' || st0 === 'dribble') && PASS_SOURCES.includes(loose.src) && !rules.inbound) { R.passes++; if (c && !c.end && c.pass === null && id0 === c.id) c.pass = simTime - c.t; }
    if (c && !c.end) { const dt = simTime - c.t;
      if (c.hist.length < 60) c.hist.push({ t: simTime, m: Object.fromEntries(foes(CTX.att.team === c.team ? CTX.att : { team: c.team }).map(q => [q.id, posOf(q)])) });
      const on = (st === 'held' || st === 'dribble') && me.id === c.id, sp = on ? Math.hypot(pl.vx, pl.vz) : 0;
      if (on) { const p = posOf(me); if (dt <= 3) c.minRim = Math.min(c.minRim, Math.hypot(p.x - c.H.x, p.z - c.H.z)); }
      if (c.tMove === null && sp > 0.5) c.tMove = dt;
      if (c.tAct === null && (sp > 0.5 || !on || ctl.pending || stickShot.held || st === 'dribble')) c.tAct = dt;
      if (c.tDo === null) { if (on) { const p = posOf(me); c.p0 = c.p0 || p; c.step = Math.hypot(p.x - c.p0.x, p.z - c.p0.z); } if (!on || ctl.pending || stickShot.held || st === 'dribble') c.tDo = dt; }
      if (c.tLeft === null && !on) c.tLeft = dt;
      if (rules.poss !== c.team || (rules.phase === 'dead' && rules.restart && rules.restart.team !== c.team)) { if (c.lost === null) c.lost = dt; }
      if (rules.poss !== c.team || rules.phase === 'over') { c.end = dt; c.pts = rules.box[c.team].pts - c.pts0; }
      else if (c.over) c.end = dt; }
    st0 = st; id0 = me.id; };
  const place1 = rulesPlaceYou; rulesPlaceYou = function (...a) { const c = R.act; if (c && !c.end) { c.end = simTime - c.t; c.pts = rules.box[c.team].pts - c.pts0; } place1(...a); };
})()`;
(async () => {
  const set = { fiveOn: +size === 5 ? 1 : 0, mateOn: +size > 1, defOn: true, rulesMode: mode, gameMinutes: 10, oppIQ: 100, explore: 0, ...(process.env.FOULS ? { foulsOn: true } : {}) }; if (sw !== 'x') set.placeSee = +sw;
  const g = await createContext({ seed: +seed, log: false, settings: set });
  g.run(`STATS.persist = false; STATS.keepAll = true; ${+size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = '${mode}'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`} ${INJECT}; __reseed(); rulesStart();`);
  const loop = g.run(`(n => { const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; for (let i = 0; i < n; i++) { __demo.play(1, pad); __R.step(); if (rules.phase === 'over') return false; } return true; })`);
  const h = crypto.createHash('sha1'); let n = 0; const st = g.run('(() => { const b = ballBody.translation(), p = playerBody.translation(), d = defBody.translation(); return [b.x, b.y, b.z, p.x, p.z, d.x, d.z].join(); })');
  while (loop(12) && ++n < 24000) h.update(st());
  const o = JSON.parse(g.run(`JSON.stringify({ over: rules.phase, time: simTime, passes: __R.passes, box: rules.box, shots: STATS.shots, set: { placeSee: P.placeSee, size: P.teamSize, mode: P.rulesMode, explore: P.explore, iq: P.oppIQ, fouls: P.foulsOn, catchShoot: P.catchShoot, dribbleAway: P.dribbleAway }, players: STATS && Object.fromEntries(players.filter(playerOn).map(p => [p.id, { box: statsPlayerBox(p.id), tally: p.bot && p.bot.tally }])), checks: __R.checks.map(c => ({ ...c, hist: undefined })) })`));
  o.seed = +seed; o.hash = h.digest('hex'); fs.writeFileSync(out, JSON.stringify(o));
  console.log(size, mode, seed, sw, o.over, o.time.toFixed(0), 's', o.box.home.pts + '-' + o.box.away.pts, 'checks', o.checks.length, o.hash.slice(0, 10));
})();
