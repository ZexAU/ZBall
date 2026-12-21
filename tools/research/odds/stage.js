// stage.js (brief I9): how near do three ways of knowing the odds before a play come to what then happens in the game?
//
//   node stage.js --seed 3 [--minutes 4] [--iq 100] [--k 4] [--out file.jsonl]
//
// Plays one full-court 5v5 bot game in a fresh copy of the game (ZB_GAME, default /tmp/zb/game). At every moment of
// choice of three kinds it stops the game, saves the whole state (bugCapture, src/bugstate.js), and asks:
//   pass     a bot's pass, the frame its wind-up begins (not a throw-in): will his team have the ball next?
//   dribble  a bot's dribble, the frame the ball is back in his hand with a defender within 1.5 m: will the next bounce meet a man?
//   shot     a bot's jump shot, the frame he begins it: what will the contest be at the release, and the make chance?
// Each is forecast by
//   M1  closed form, as the game's own code works it out now (the pass read, the bounce look-ahead, the contest read):
//       with the true floor (god) and with the floor as the bot sees it (his reaction and read lag, IQ)
//   M3  short runs of the real game from the saved state: k runs, each with other dice (reseed), to the outcome
// and then the "truth": the saved state put back, one more seed, played to the outcome. Tables (M2) are fitted
// afterwards from these records (fit.js), on other seeds than they are tested on.
// One JSON line per case. Reads the game, changes nothing in it.
'use strict';
const GAME = process.env.ZB_GAME || '/tmp/zb/game';
const { createContext } = require(GAME + '/sim/context');
const fs = require('fs');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SEED = +arg('--seed', 1), MIN = +arg('--minutes', 4), IQ = +arg('--iq', 100), K = +arg('--k', 4), OUT = arg('--out', `/tmp/zb/runs/s${SEED}-iq${IQ}.jsonl`);
const MAXCASE = +arg('--max', 400), MAXDRIB = +arg('--maxdrib', 80);

const SETUP = `
P.fiveOn=1; fiveWatch();
for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = ${IQ};
__reseed();
var Zpad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, ZD = window.__demo;
var Zshot = null;   // the last shot released: { c, p, made, t }
(function () { const m0 = modelShotAim; modelShotAim = function (from) { const a = m0.apply(this, arguments); Zshot = { c: shotContest, p: a && a.chance, made: a ? !!a.planned : null, t: simTime }; return a; }; })();
var Zlost = null; (function () { const k0 = knockLoose; knockLoose = function (v, w, d) { Zlost = { w: String(w), t: simTime }; return k0.apply(this, arguments); }; })();
// bugRestore leaves things that are not state (a seat's character controller, its meshes) undefined on a seat object it had to make anew: put them back by id
var Zkeep = new Map();
function ZkeepTake() { for (const p of players) { const L = []; const walk = (o, path, d) => { for (const key of Object.keys(o)) { const x = o[key]; if (x === null || typeof x !== 'object') continue; const k = bugKind(x); if (k === 'skip') L.push([[...path, key], x]); else if (d < 4 && (k === 'o' || k === 'a')) walk(x, [...path, key], d + 1); } }; walk(p, [], 0); Zkeep.set(p.id, L); } }
function ZkeepPut() { for (const p of players) for (const [path, x] of Zkeep.get(p.id) || []) { let o = p; for (let i = 0; i < path.length - 1 && o; i++) o = o[path[i]]; if (o && o[path[path.length - 1]] === undefined) o[path[path.length - 1]] = x; } }
ZkeepTake();
var Zlive = () => rules.phase === 'live' && !rules.inbound;
var Zhand = () => ctl.state === 'held' || ctl.state === 'dribble';
var Zbot = () => CTX.att && CTX.att.ctrl === 'bot' ? (CTX.att.bot || homeBot) : null;
// --- outcomes, played from now ---
function ZpassOut(team) {   // the pass now in the wind-up: own | lost | dead | air, and when
  const t0 = simTime; let gone = false;
  while (simTime - t0 < 5) { ZD.play(1, Zpad); if (!Zlive()) return { o: 'dead', t: simTime - t0 };
    if (ctl.state === 'free') gone = true; else if (Zhand() && (gone || CTX.att.team !== team)) return { o: CTX.att.team === team ? 'own' : 'lost', t: simTime - t0 };
    if (!gone && !ctl.pending && Zhand()) return { o: 'kept', t: simTime - t0 }; }
  return { o: 'air', t: 5 };
}
function ZdribOut(team, id) {   // till the ball is back in his hand after the next bounce (or 1.5 s): did it meet a man, and is the ball lost within 2 s
  const t0 = simTime; let met = false, left = false, back = null; Zlost = null;
  while (simTime - t0 < 2) { const ph = ctl.phase; ZD.play(1, Zpad);
    if (ctl.hit && !met) met = true; if (Zlost && /^off|^poke|^steal|reach/i.test(Zlost.w) && !met) met = true;
    if (back === null && (ctl.state !== 'dribble' || (ph !== 'hand' && ctl.phase === 'hand') || simTime - t0 > 1.5)) back = simTime - t0;
    if (!Zlive()) return { met, lost: false, dead: true, back };
    if (Zhand() && CTX.att.team !== team) return { met, lost: true, back };
    if (back !== null && simTime - t0 > back + 0.6) break; }
  return { met, lost: false, back };
}
function ZshotOut() {   // to the release (or 2 s): the contest and the make chance there, made or missed
  const t0 = simTime; Zshot = null;
  while (simTime - t0 < 2) { ZD.play(1, Zpad); if (Zshot) return { ...Zshot, rel: Zshot.t - t0 }; if (!Zlive() || (ctl.state === 'free' && !Zshot)) break; if (!ctl.pending || ctl.pending.kind !== 'shot') break; }
  return { c: null, p: null, made: null, rel: null, none: true };
}
// --- what the bot sees: the floor his reaction and read lag ago, run on along the way each man was going ---
function Zseen(bot) {
  const lag = bot.react + bot.iq.readLag(), F = NEWS.floor; let f = F[0]; for (const o of F) if (o.t <= simTime - lag) f = o; if (!f) return null;
  const age = simTime - f.t; return { lag, age, m: f.m.map(o => ({ ...o, x: o.x + o.vx * age, z: o.z + o.vz * age })) };
}
// --- M1, the pass: the game's own read (fivePassRead), and a margin in seconds (icPassSafety, the receiver running on) ---
function Zpass() {
  const bot = Zbot(), me = CTX.att, q = CTX.off, team = me.team, p = playerBody.translation(), m = fivePos(q), v = fiveVel(q);
  const foesTrue = players.filter(o => o.team !== team && playerOn(o)).map(o => ({ q: o, t: fivePos(o), v: fiveVel(o) }));
  const S = Zseen(bot), foesSeen = S ? foesTrue.map(f => { const s = S.m.find(o => o.id === f.q.id); return s ? { q: f.q, t: { x: s.x, z: s.z }, v: { vx: s.vx, vz: s.vz } } : f; }) : foesTrue;
  const god = fivePassRead(q, foesTrue, 1), seen = fivePassRead(q, foesSeen, bot.iq.laneMargin());
  const ic = icFoes(team), sf = icPassSafety('chest', p, m, v.vx || 0, v.vz || 0, ic);
  // a man running at the lane: coming at the line from passer to receiver at over 2 m/s, within 3 m of it
  const D = Math.hypot(m.x - p.x, m.z - p.z) || 1, ux = (m.x - p.x) / D, uz = (m.z - p.z) / D; let run = 0, runD = 99, near = 99;
  for (const f of foesTrue) { const rx = f.t.x - p.x, rz = f.t.z - p.z, al = Math.max(0, Math.min(D, rx * ux + rz * uz)), cx = p.x + ux * al - f.t.x, cz = p.z + uz * al - f.t.z, cd = Math.hypot(cx, cz) || 1e-6, toward = ((f.v.vx || 0) * cx + (f.v.vz || 0) * cz) / cd;
    near = Math.min(near, cd); if (cd < 3 && toward > run) { run = toward; runD = cd; } }
  return { D: +D.toFixed(2), god: god.why || 'open', godKind: god.kind || null, seen: seen.why || 'open', safe: sf ? +sf.safe.toFixed(3) : null, run: +run.toFixed(2), runD: +runD.toFixed(2), near: +near.toFixed(2), iq: bot.iq.overall, lag: S ? +S.lag.toFixed(3) : null, kind: ctl.pending.kind };
}
// --- M1, the dribble: the bot's own run-ahead of the next bounce (aheadOf) and the game's fitted odds of it (bounceMeets) ---
function Zdrib() {
  const bot = Zbot(), V = bot.view(), sp = Math.hypot(pl.vx, pl.vz), o = sp > 0.3 ? { x: pl.vx / sp, z: pl.vz / sp, k: Math.min(1, sp / STANCES.jog.top()), sprint: false, protect: stance.mode === 'protect' } : { x: V.ux, z: V.uz, k: 0, sprint: false, protect: stance.mode === 'protect' };
  const E = bot.aheadOf(V, o), g = fivePos(CTX.dfn), p = playerBody.translation();
  return { gap: E ? +E.gap.toFixed(3) : null, pMeet: E ? +bounceMeets(E.gap).toFixed(3) : null, by: E ? E.by : null, d: +Math.hypot(g.x - p.x, g.z - p.z).toFixed(2), sp: +sp.toFixed(2), mode: stance.mode, iq: bot.iq.overall };
}
// --- M1, the shot: the bot's own read of the contest at the release (contestHere with the closeout), and the make chance it gives ---
function Zshoot() {
  const bot = Zbot(), V = bot.view(), toward = bot.closeout(V), c = bot.contestHere(V, toward), cSeen = bot.iq.contest(c), H = V.H, feet = shotFeet(), rr = shotRangeRating(pl, feet, H);
  const ch = r => makeChance({ dist: rr.d, three: rr.three, ratings: shooterRatings(pl), contest: r, meter: { result: 'green' } }, P).p;
  // the nearest defender and how fast he comes (true floor)
  const p = playerBody.translation(); let dd = 99, cl = 0; for (const o of players) { if (o.team === CTX.att.team || !playerOn(o)) continue; const t = fivePos(o), v = fiveVel(o), dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz) || 1e-6; if (d < dd) { dd = d; cl = ((v.vx || 0) * dx + (v.vz || 0) * dz) / d; } }
  return { c: +c.toFixed(3), cSeen: +cSeen.toFixed(3), pGreen: +ch(c).toFixed(3), pGreenSeen: +ch(cSeen).toFixed(3), p0: +ch(0).toFixed(3), dist: +rr.d.toFixed(2), three: rr.three, dDef: +dd.toFixed(2), closing: +cl.toFixed(2), iq: bot.iq.overall };
}
`;

(async () => {
  fs.mkdirSync(require('path').dirname(OUT), { recursive: true });
  const out = fs.createWriteStream(OUT);
  const settings = { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: MIN };
  const g = await createContext({ seed: SEED, log: false, settings });
  g.run(SETUP);
  // the scratch copy: the saved state is put back here for the forecasts and the short runs, so the game itself plays on untouched (the truth)
  let sc = null; const scratch = async () => { if (!sc) { sc = await createContext({ seed: SEED, log: false, settings }); sc.run(SETUP); } return sc; };
  const R = g.run, n = { pass: 0, dribble: 0, shot: 0 }; let lastHand = null, idx = 0, fails = 0;
  const w0 = Date.now(), ms = w => Number(process.hrtime.bigint() - w) / 1e6;
  const kase = async (type, M1code, outCode) => {
    const team = R('CTX.att.team'), id = R('CTX.att.id'), t = +R('simTime').toFixed(3), oc = outCode.replace('TEAM', JSON.stringify(team)).replace('ID', JSON.stringify(id));
    let w = process.hrtime.bigint(); const snap = R('JSON.stringify(bugCapture())'); const tCap = ms(w);
    const S = await scratch(); S.ctx.__Zsnap = snap; let m1, tM1 = 0, tRes = 0, tRun = 0; const runs = [];
    try {
      w = process.hrtime.bigint(); S.run('bugRestore(JSON.parse(__Zsnap)); ZkeepPut()'); tRes += ms(w);
      w = process.hrtime.bigint(); m1 = JSON.parse(S.run(`JSON.stringify(${M1code})`)); tM1 = ms(w);
      for (let k = 0; k < K; k++) {
        w = process.hrtime.bigint(); S.run('bugRestore(JSON.parse(__Zsnap)); ZkeepPut()'); tRes += ms(w);
        S.rng.reseed(SEED * 100003 + idx * 101 + k + 1);
        w = process.hrtime.bigint(); runs.push(JSON.parse(S.run(`JSON.stringify(${oc})`))); tRun += ms(w);
      }
    } catch (e) { fails++; m1 = m1 || { err: String(e).slice(0, 160) }; runs.push({ err: String(e).slice(0, 160) }); sc = null; }
    w = process.hrtime.bigint(); const truth = JSON.parse(R(`JSON.stringify(${oc})`)); const tTruth = ms(w);
    out.write(JSON.stringify({ type, seed: SEED, iqSet: IQ, idx: idx++, t, m1, runs, truth, ms: { capture: +tCap.toFixed(1), m1: +tM1.toFixed(2), restore: +(tRes / (K + 1)).toFixed(1), run: +(tRun / Math.max(1, runs.length)).toFixed(1), truth: +tTruth.toFixed(1) } }) + '\n');
    n[type]++;
  };
  let guard = 0;
  while (R("rules.phase !== 'over'") && R('simTime') < MIN * 60 * 3 && guard++ < 2e6) {
    R('ZD.play(1, Zpad)');
    const s = JSON.parse(R(`JSON.stringify((() => { if (!Zlive() || !Zbot()) return null; const pd = ctl.pending; return { st: ctl.state, ph: ctl.phase, pd: pd ? { k: pd.kind, t: pd.t, fin: !!pd.finish } : null, near: (() => { const p = playerBody.translation(); let d = 99; for (const o of players) if (o.team !== CTX.att.team && playerOn(o)) { const t = fivePos(o); d = Math.min(d, Math.hypot(t.x - p.x, t.z - p.z)); } return d; })(), id: CTX.att.id }; })())`));
    if (!s) { lastHand = null; continue; }
    if (s.pd && s.pd.k !== 'shot' && !s.pd.fin && s.pd.t === 0 && n.pass < MAXCASE) { await kase('pass', 'Zpass()', 'ZpassOut(TEAM)'); continue; }
    if (s.pd && s.pd.k === 'shot' && !s.pd.fin && s.pd.t === 0 && n.shot < MAXCASE) { await kase('shot', 'Zshoot()', 'ZshotOut()'); continue; }
    const back = s.st === 'dribble' && s.ph === 'hand' && lastHand && lastHand !== 'hand' && !s.pd;
    lastHand = s.st === 'dribble' ? s.ph : null;
    if (back && s.near < 1.5 && n.dribble < MAXDRIB) await kase('dribble', 'Zdrib()', 'ZdribOut(TEAM, ID)');
  }
  out.end();
  console.log(`seed ${SEED} iq ${IQ}: fails ${fails}, game ${(+R('simTime')).toFixed(0)} s, ${JSON.stringify(n)}, wall ${((Date.now() - w0) / 1000).toFixed(0)} s -> ${OUT}`);
})();
