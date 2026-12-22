// shot-sense.js: WHAT A BOT BELIEVED A SHOT WAS WORTH, AGAINST WHAT IT BROUGHT (round 3, job 5).
// Plays one bot game from outside (wrappers that call the original unchanged, no random number taken) and writes, for every jump shot:
//   seen     each defender as the bot reads him the moment it starts the shot: how far, what angle off its line to the rim, and the contest it expects of him
//   real     each defender as the ball leaves: the same numbers from the game's own contest (defContestOf), and where he stood as the shot started
//   believed the make chance it used (old), and the physics guess (phys) whichever is switched on; then whether it went in
// and for every choice (shoot, drive, attack, pass ...) what the bot scored it at, with the points its team made in the rest of that possession.
//   node tools/shot-sense.js SIZE(2|5) SEED OUT.json [--set k=v,k=v]       2: 2v2 half court; 5: 5v5 full court. 10 minutes, IQ 100, explore 0, fouls off
//   node tools/shot-sense-sum.js OUT.json...                               the tables
'use strict';
const fs = require('fs'), path = require('path'), { createContext } = require(path.join(process.env.ZBALL_GAME || path.join(__dirname, '..'), 'sim/context'));
const a = process.argv.slice(2), size = +a[0], seed = +a[1], out = a[2], set = {};
if (a.includes('--set')) for (const kv of a[a.indexOf('--set') + 1].split(',').filter(Boolean)) { const [k, v] = kv.split('='); set[k] = isNaN(+v) ? v : +v; }
const JS = `(() => {
  P.rulesMode = '${size === 5 ? 'full' : 'half'}'; P.foulsOn = false; P.explore = 0; P.oppIQ = 100;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : 'teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);'} __reseed(); STATS.keepAll = true;
  const W = window, r3 = x => x == null ? null : +x.toFixed(3), START = {}, CH = [];
  const foes = me => players.filter(q => playerOn(q) && q.team !== me.team);
  // where man q stands against a shooter at p with the rim H: distance and degrees off the line
  const place = (q, p, H) => { const t = fivePos(q), dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1e-6, hx = H.x - p.x, hz = H.z - p.z, l = Math.hypot(hx, hz) || 1e-6; return { d, ang: Math.acos(Math.max(-1, Math.min(1, (dx * hx + dz * hz) / (d * l)))) * 180 / Math.PI }; };
  const _start = Bot.prototype.startShot;
  Bot.prototype.startShot = function (V, dunk) {
    const me = CTX.att, c0 = this.choice, opt = this.opts && this.opts.find(o => o.k === 'shoot'), k = this.k, rel = this.relY(), hold = this.holdGuess();
    const men = (V.D ? V.D.map(o => ({ q: o.q, d: o.d, along: o.along, to: botToward(V, o.q), v: Math.hypot(o.vx, o.vz) })) : V.q ? [{ q: CTX.dfn, d: V.dDef, along: V.along, to: this.closeout(V), v: Math.hypot(def.vx, def.vz) }] : []).filter(o => o.d < 6).map(o => {
      const ang = Math.acos(Math.max(-1, Math.min(1, o.along / Math.max(0.01, o.d)))) * 180 / Math.PI, jump = o.q === CTX.dfn && o.d <= P.defBlockRange, dd = Math.max(DEF_GAP + 0.1, o.d - k.contestLead - o.to * 0.35);
      const m = botAsDef(o.q, () => contestHandGuess(dd, ang, rel, hold, jump)), n = place(o.q, playerBody.translation(), V.H);
      return { id: o.q.id, guard: o.q === CTX.dfn, seenD: r3(o.d), seenAng: r3(ang), to: r3(o.to), v: r3(o.v), dd: r3(dd), jump, c: r3(m.c), near: r3(m.near), front: r3(m.front), high: r3(m.high), dh: r3(m.dh), k: r3(m.k), nowD: r3(n.d), nowAng: r3(n.ang) }; });
    const c = this.contestHere(V, this.closeout(V)), sees = this.iq.contest(c), out = _start.apply(this, arguments), g0 = P.shotPhysBotGuess;
    if (this.shot && !this.shot.finish && me) {
      const val = on => { P.shotPhysBotGuess = on; const v = this.shotValue(V.dRim, V.three, sees); P.shotPhysBotGuess = g0; return r3(v.p); };
      START[me.id] = { t: simTime, c: r3(c), relY: r3(rel), holdGuess: r3(hold), hold: r3(this.shot.hold), old: val(0), phys: val(1), sd: r3(shotFeltSd(me.id, this.timingSd)), men, speed: r3(V.speed), dRim: r3(V.dRim), blk: r3(this.blockHere(V, this.closeout(V))), s: opt ? r3(opt.s) : null, why: c0 ? c0.k : null, opts: (this.opts || []).slice(0, 4).map(o => [o.k, r3(o.s)]) };
    }
    return out;
  };
  // the real contest at the release, man by man (asked just after the game asked it, changes nothing)
  let REAL = null; const _dc = W.defContest;
  W.defContest = function (from, line) { _dc.apply(this, arguments); const me = CTX.att, H = goalFor(from.x), pp = playerBody.translation();
    const one = (q, D, x, fy, z) => { const run = () => defContestOf(D, x, fy, z, from, line), r = q === CTX.dfn ? run() : botAsDef(q, run), b = place(q, pp, H); return { id: q.id, d: r3(b.d), bodyAng: r3(b.ang), ang: r3(r.ang), c: r3(r.m.c), near: r3(r.m.near), front: r3(r.m.front), high: r3(r.m.high), closeout: r3(r.m.closeout), dh: r3(r.m.dh), k: r3(r.m.k), fy: r3(fy), guard: q === CTX.dfn }; };
    if (!def.on || !me) { REAL = null; return; }
    const t = defBody.translation(); REAL = { t: simTime, c: r3(shotContest), relY: r3(from.y), men: [one(CTX.dfn, def, t.x, t.y - FEET, t.z), ...handsOthers().map(q => { const V = handsView(q); return one(q, V, V.x, V.feetY, V.z); })] }; };
  const _ss = W.statsShotStart; W.statsShotStart = function () { _ss.apply(this, arguments); const c = STATS.cur; if (!c) return; const S = START[c.player]; if (S && simTime - S.t < 1.5 && (c.kind === 'jumper' || c.kind === 'set')) { c.seen = S; c.real = REAL && REAL.t === simTime ? REAL : null; } };
  const _dec = Bot.prototype.decide; Bot.prototype.decide = function (V) { const b = this.choice && this.choice.k, r = _dec.apply(this, arguments), n = this.choice && this.choice.k;
    if (n && n !== b) { const o = this.opts.find(o => o.k === n); if (o) CH.push({ t: r3(simTime), team: CTX.att.team, id: CTX.att.id, k: n, s: r3(o.s), ep: r3(o.f.ep ?? o.f.finish ?? null), make: r3(o.f.make), c: r3(o.f.contest), d: r3(V.dRim), poss: STATS.poss.length, pts: rules.box[CTX.att.team].pts, opts: this.opts.slice(0, 5).map(o => [o.k, r3(o.s)]) }); }
    return r; };
  const D = W.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, CK = []; let last = '';
  while (rules.phase !== 'over' && simTime < 3600) D.play(1, pad);
  for (const l of __log.lines()) if (/HANDLE free -> held \\(given the ball: check ball/.test(l)) CK.push(parseFloat(l));
  return JSON.stringify({ over: rules.phase === 'over', box: rules.box, poss: STATS.poss, shots: STATS.shots, ch: CH, ck: CK, passes: __log.lines().filter(l => /s PASS\\s+(Chest|Bounce|Lob|Overhead)? ?\\w* ?pass from/i.test(l)).length });
})()`;
(async () => {
  const t0 = Date.now(), g = await createContext({ seed, logMax: 5e6, settings: { ...set, ...(size === 5 ? { fiveOn: 1 } : {}), mateOn: true, defOn: true, rulesMode: size === 5 ? 'full' : 'half', gameMinutes: 10, explore: 0, oppIQ: 100, foulsOn: false } });
  const o = JSON.parse(g.run(JS)); o.size = size; o.seed = seed; o.set = set;
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, JSON.stringify(o));
  console.log(size + 'v' + size, 'seed', seed, o.box.home.pts + '-' + o.box.away.pts, 'shots', o.shots.length, 'with a read', o.shots.filter(s => s.seen).length, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
})().catch(e => { console.error(e); process.exit(1); });
