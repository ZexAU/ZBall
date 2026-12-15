// hooks.js: read-only probes for the shooting and dead-dribble diagnosis (T11, docs/research/shooting-diagnosis.md).
//
// install(sim) wraps a few of the game's own functions inside the sim's copy of the game. Every wrapper calls the original with the
// same arguments, returns its result untouched and only READS game state, so a game played with the probes in is bit for bit the game
// played without them (tools/diagnose/identity.js proves it). Nothing here is loaded by the game or by npm run check.
//
// What it records, per shot (D.shots) and per dribble pick-up (D.pickups), plus the events around them (D.ev).
'use strict';

const HOOK_SRC = `(() => {
  const D = globalThis.__DIAG = { shots: [], pickups: [], ev: [], cur: null, lastSV: null, lastChance: null, dribStart: -1, n: 0, possT: 0 };
  const r3 = x => x === undefined || x === null || !isFinite(x) ? null : Math.round(x * 1000) / 1000;
  const shotFrame = (from, H) => { const dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz) || 1; return { ux: dx / d, uz: dz / d }; };

  // the make chance and every step of it (modelShotAim calls it just before shotVelocity)
  const mc0 = makeChance;
  globalThis.makeChance = function (shot, cfg) { const r = mc0.apply(this, arguments); D.lastChance = { p: r.p, parts: r.parts.map(q => [q.why, q.logit]), contest: r.contest }; return r; };

  // the contest model's parts at the last call (defContest runs it at the release, just before the aim is drawn)
  const cm0 = defContestModel;
  globalThis.defContestModel = function (i) { const r = cm0.apply(this, arguments); D.lastCM = { c: r.c, near: r.near, front: r.front, high: r.high, effort: r.effort, rating: r.rating, closeout: r.closeout, closing: r.closing, d: i.d, ang: i.ang }; return r; };

  // the release solve: speed and angle for the aimed point, and for the ideal point (rim centre at the aim depth, no side error)
  const sv0 = shotVelocity;
  globalThis.shotVelocity = function (from, aim, inh) {
    const r = sv0.apply(this, arguments);
    let ideal = null;
    try {
      const H = aim.h || hoopFor(from.x), dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz) || 1;
      const ia = { x: H.x + dx / d * P.shotAimDepth, y: H.y, z: H.z + dz / d * P.shotAimDepth, h: H };
      const ri = sv0.call(this, from, ia, inh);
      ideal = { speed: ri.speed, angle: ri.angle * 180 / Math.PI };
    } catch (e) {}
    D.lastSV = { speed: r.speed, angle: r.angle * 180 / Math.PI, ideal, from: { x: from.x, y: from.y, z: from.z }, aim: { x: aim.x, y: aim.y, z: aim.z, long: aim.long, side: aim.side, planned: aim.planned, chance: aim.chance } };
    return r;
  };

  // a shot left the hand: bind the release solve, the chance and the shooter's state to it
  const st0 = startShotTrack;
  globalThis.startShotTrack = function (from, aim, kind) {
    const r = st0.apply(this, arguments);
    if (kind === 'shot' && track && STATS.cur) {
      const c = STATS.cur, sv = D.lastSV, ch = D.lastChance, H = track.h, f = shotFrame(from, H), drift = Math.hypot(pl.vx, pl.vz);
      const Dh = Math.hypot(H.x - from.x, H.z - from.z);
      D.cur = { n: D.n++, t: r3(simTime), team: c.team, player: c.player, kind: c.kind, ft: c.ft, three: c.three, range: c.range, zone: c.zone, d: r3(c.d), dz: r3(c.dz), rating: c.rating, release: r3(from.y),
        contest: r3(c.contest), defDist: r3(c.defDist), meter: c.meter, meterAt: r3(c.meterAt), chance: r3(c.chance), planned: c.planned, clock: r3(c.clock), game: r3(c.game),
        drift: r3(drift), grounded: pl.grounded, gather: ctl.pending ? ctl.pending.gather : null,
        speed: sv ? r3(sv.speed) : null, angle: sv ? r3(sv.angle) : null, vIdeal: sv && sv.ideal ? r3(sv.ideal.speed) : null, aIdeal: sv && sv.ideal ? r3(sv.ideal.angle) : null,
        aimLong: aim && aim.long !== undefined ? r3(aim.long) : null, aimSide: aim && aim.side !== undefined ? r3(aim.side) : null, dh: r3(Dh),
        parts: ch && ch.parts ? ch.parts.map(q => [q[0].replace(/[0-9.]+/g, '#'), r3(q[1])]) : null, pChance: ch ? r3(ch.p) : null,
        sincePoss: r3(simTime - D.possT), ss: D.sstart && simTime - D.sstart.t < 1.5 ? D.sstart : null,
        cm: D.lastCM ? Object.fromEntries(Object.entries(D.lastCM).map(([k, v]) => [k, typeof v === 'number' ? r3(v) : v])) : null,
        f, from: { x: from.x, z: from.z }, closest: 99, closeOff: null, planeOff: null };
      if (globalThis.__diagShotCb) globalThis.__diagShotCb(D.cur);
      D.curRef = STATS.cur;
      D.ev.push({ t: simTime, k: 'shot', three: c.three, kind: c.kind });
    }
    return r;
  };

  // each physics step while a shot is in the air: where the ball is against the rim, in the shot's own frame (along: + is long, side: + is the shooter's right)
  const sh0 = stepHoop;
  globalThis.stepHoop = function (dt) {
    const tr = track, c = D.cur;
    if (tr && c && tr.kind === 'shot') {
      const b = ballBody.translation(), v = ballBody.linvel(), RIM = tr.h, q = Math.hypot(b.x - RIM.x, b.z - RIM.z), dist = Math.hypot(q, b.y - RIM.y);
      const off = { along: (b.x - RIM.x) * c.f.ux + (b.z - RIM.z) * c.f.uz, side: -(b.x - RIM.x) * c.f.uz + (b.z - RIM.z) * c.f.ux };
      if (dist < c.closest) { c.closest = dist; c.closeOff = { along: off.along, side: off.side, y: b.y - RIM.y }; }
      if (!c.planeOff && tr.prevY >= RIM.y && b.y < RIM.y && v.y < 0) c.planeOff = { along: off.along, side: off.side, r: q };
    }
    return sh0.apply(this, arguments);
  };

  const es0 = endShot;
  globalThis.endShot = function (made, why) {
    const t = track, c = D.cur;
    const r = es0.apply(this, arguments);
    if (t && c && t.kind === 'shot') {
      D.cur = null;
      Object.assign(c, { fouled: !!(D.curRef && D.curRef.fouled), noBasket: !!(D.curRef && D.curRef.noBasket), made: !!made, why: why || null, rim: t.rim, board: !!t.board, boardFirst: !!t.boardFirst, entry: r3(t.entry), cross: r3(t.cross), crossed: !!t.crossed, flight: r3(simTime - t.t0) });
      c.closest = r3(c.closest); if (c.closeOff) c.closeOff = { along: r3(c.closeOff.along), side: r3(c.closeOff.side), y: r3(c.closeOff.y) };
      if (c.planeOff) c.planeOff = { along: r3(c.planeOff.along), side: r3(c.planeOff.side), r: r3(c.planeOff.r) };
      delete c.f; delete c.from;
      D.shots.push(c);
      D.ev.push({ t: simTime, k: 'shotEnd', made: !!made });
    }
    return r;
  };

  // the ball's state changes: dribble starts, every dribble ended in a pick-up, passes, catches
  const ss0 = setState;
  globalThis.setState = function (st, why) {
    const from = ctl.state;
    if (from !== st) {
      if (st === 'dribble') {
        D.dribStart = simTime;
        const p = playerBody.translation(), t = defBody.translation(), H = goalFor(p.x), dDef = Math.hypot(t.x - p.x, t.z - p.z), dRim = Math.hypot(H.x - p.x, H.z - p.z);
        D.dribInfo = { from, caught: !!ctl.caught, dead: !!ctl.dead, dDef: r3(dDef), dRim: r3(dRim), cos: r3(((t.x - p.x) * (H.x - p.x) + (t.z - p.z) * (H.z - p.z)) / ((dDef * dRim) || 1)), speed: r3(Math.hypot(pl.vx, pl.vz)), stance: stance.mode, why: String(why || '').slice(0, 40) };
      }
      if (from === 'dribble' && st === 'held' && rules.on && !/^forced/.test(String(why || ''))) {
        const p = playerBody.translation(), t = defBody.translation(), H = goalFor(p.x), dDef = Math.hypot(t.x - p.x, t.z - p.z), dRim = Math.hypot(H.x - p.x, H.z - p.z);
        const o = { t: r3(simTime), sincePoss: r3(simTime - D.possT), poss: rules.box.home.poss + rules.box.away.poss, team: rules.poss, forced: false, why: String(why || '').slice(0, 50), dur: r3(simTime - D.dribStart), speed: r3(Math.hypot(pl.vx, pl.vz)), dDef: r3(dDef), dRim: r3(dRim), stance: stance.mode, shot: r3(rules.shot), cleared: !!rules.cleared };
        o.start = D.dribInfo || null; if (globalThis.__diagCb) globalThis.__diagCb(o);
        D.pickups.push(o);
      }
      D.ev.push({ t: simTime, k: 'state', from, to: st, why: String(why || '').slice(0, 40) });
    }
    return ss0.apply(this, arguments);
  };

  // a forced pick-up: the bounce landed in the defender's crowd (src/handling.js forcedPickup). Read the situation, return the game's own answer.
  const fp0 = forcedPickup;
  globalThis.forcedPickup = function (b) {
    const before = rules.box[rules.poss].forced, r = fp0.apply(this, arguments);
    if (r || rules.box[rules.poss].forced !== before) {
      const p = playerBody.translation(), t = defBody.translation(), H = goalFor(p.x);
      const dDef = Math.hypot(t.x - p.x, t.z - p.z), dRim = Math.hypot(H.x - p.x, H.z - p.z);
      // defender between handler and rim? (cosine of the angle between handler->defender and handler->rim)
      const cosD = ((t.x - p.x) * (H.x - p.x) + (t.z - p.z) * (H.z - p.z)) / ((dDef * dRim) || 1);
      const bd = Math.hypot(b.x - t.x, b.z - t.z), lim = PR + P.ballRadius + P.pickupCrowd;
      const o = { t: r3(simTime), sincePoss: r3(simTime - D.possT), poss: rules.box.home.poss + rules.box.away.poss, team: rules.poss, forced: true, why: 'forced', dur: r3(simTime - D.dribStart), speed: r3(Math.hypot(pl.vx, pl.vz)), dDef: r3(dDef), dRim: r3(dRim), cosD: r3(cosD),
        bounceToDef: r3(bd), lim: r3(lim), geo: { px: r3(p.x), pz: r3(p.z), tx: r3(t.x), tz: r3(t.z), bx: r3(b.x), bz: r3(b.z), hx: r3(H.x), hz: r3(H.z), vx: r3(pl.vx), vz: r3(pl.vz), yaw: r3(pl.yaw), dvx: r3(def.vx), dvz: r3(def.vz) }, stance: stance.mode, shot: r3(rules.shot), cleared: !!rules.cleared, closeT: r3(rules.closeT), dribHand: ctl.hand === undefined ? null : ctl.hand };
      o.start = D.dribInfo || null; if (globalThis.__diagCb) globalThis.__diagCb(o);
      D.pickups.push(o);
    }
    return r;
  };

  // a bot starts a shot: what it expects the contest to be at the release, what the contest is right now, and where the defender is
  const bs0 = Bot.prototype.startShot;
  Bot.prototype.startShot = function (V, dunk) {
    const r = bs0.apply(this, arguments);
    try {
      if (this.shot && this.shot.hold > 0.2) {
        const clo = this.closeout(V), tn = defBody.translation();
        D.sstart = { t: r3(simTime), dDef: r3(V.dDef), along: r3(V.along), closing: r3(clo), est: r3(this.iq.contest(this.contestHere(V, clo))), now: r3(defContestLive()), hold: r3(this.shot.hold * 1000), dRim: r3(V.dRim), three: !!V.three, defVx: r3(def.vx), defVz: r3(def.vz) };
      }
    } catch (e) { D.sstart = null; }
    return r;
  };

  // violations and turnovers and possession changes: what happens after a pick-up
  const rv0 = rulesViolation; globalThis.rulesViolation = function (kind, detail) { D.ev.push({ t: simTime, k: 'viol', kind, detail: String(detail || '').slice(0, 40), team: rules.poss }); return rv0.apply(this, arguments); };
  const rd0 = rulesDead; globalThis.rulesDead = function (team, why) { D.ev.push({ t: simTime, k: 'dead', team, why: String(why || '').slice(0, 40) }); return rd0.apply(this, arguments); };
  const rg0 = rulesGained; globalThis.rulesGained = function (who) { const before = rules.poss; const r = rg0.apply(this, arguments); D.ev.push({ t: simTime, k: 'gained', who, from: before, to: rules.poss }); return r; };
  const rgv0 = rulesGive; globalThis.rulesGive = function (team, why) { D.possT = simTime; D.ev.push({ t: simTime, k: 'give', team, why: String(why || '').slice(0, 40) }); return rgv0.apply(this, arguments); };
  const rto0 = rulesTakeOver; globalThis.rulesTakeOver = function (team, why, by) { D.possT = simTime; D.ev.push({ t: simTime, k: 'takeover', team, why: String(why || '').slice(0, 30) }); return rto0.apply(this, arguments); };
  return true;
})()`;

// the host side: who the bot was and what it was doing (read from the sim's controller, never written)
// patch (an experiment, never part of the game): 'histRole' gives a bot a fresh defender history when it changes between attacking and defending
const PATCHES = { histRole: `(() => {
  const o0 = Bot.prototype.offence, d0 = Bot.prototype.defence;
  Bot.prototype.offence = function () { if (this.__role !== 'off') { this.hist = []; this.__role = 'off'; } return o0.apply(this, arguments); };
  Bot.prototype.defence = function () { if (this.__role !== 'def') { this.hist = []; this.__role = 'def'; } return d0.apply(this, arguments); };
})()` };
function install(sim, patch) {
  sim.run(HOOK_SRC);
  if (patch) { if (!PATCHES[patch]) throw new Error('Unknown patch ' + patch); sim.run(PATCHES[patch]); }
  // a shot left the hand: what the shooter's bot had planned (its choice, the numbers behind it, what else it weighed, the hold it planned)
  sim.g.ctx.__diagShotCb = o => {
    const c = sim.controllers[o.team], b = c && c.bot; if (!b) { o.bot = null; return; }
    const ch = (b.opts || []).find(x => x.k === 'shoot') || b.choice, f = ch && ch.f || {};
    o.bot = { k: ch ? ch.k : null, s: ch ? +ch.s.toFixed(3) : null, ep: f.ep !== undefined ? +f.ep.toFixed(3) : null, make: f.make !== undefined ? +f.make.toFixed(3) : null, green: f.green !== undefined ? +f.green.toFixed(3) : null, contest: f.contest !== undefined ? +f.contest.toFixed(3) : null, smother: f.smothered !== undefined ? +f.smothered.toFixed(3) : null, clock: f.clock !== undefined ? +f.clock.toFixed(3) : null,
      opts: (b.opts || []).slice(0, 4).map(x => [x.k, +x.s.toFixed(2)]), hold: b.shot ? +(b.shot.hold * 1000).toFixed(1) : null, plan: b.plan || null, timingSd: +(b.timingSd * 1000).toFixed(1) };
  };
  sim.g.ctx.__diagCb = o => { const c = sim.controllers[o.team], b = c && c.bot, ch = b && b.choice; o.bot = b ? { k: ch ? ch.k : null, plan: b.plan || null, name: b.name, since: ch ? +(sim.time - b.since).toFixed(2) : null, spot: b.spot ? { x: +b.spot.x.toFixed(2), z: +b.spot.z.toFixed(2) } : null, cutSide: b.cutSide || null } : null; };
  return sim;
}
const read = sim => JSON.parse(JSON.stringify(sim.run('globalThis.__DIAG')));
module.exports = { install, read, HOOK_SRC };
