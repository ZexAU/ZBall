// catch-why.js (M177): at every catch a bot decides on, what each choice was worth to him (as decide() had it, the parts of the shot too) and what really came of it.
// The game loop is tools/check-m172.js's, line for line, with reads added (nothing is written to the game and no random number is drawn), so its catches and shots are the same ones: --agree shows it.
//   node tools/catch-why.js --size 5|2 --seed 81 [--set k=v] [--root DIR] > out.json     --root: play another copy of the repo (a scratch copy with the smother back)
//   node tools/catch-why.js --agree A.json B.json                                        A from here, B from check-m172.js: the same catches and shots?
//   node tools/catch-why.js --sum DIR                                                    the tables of Spec (2): worth and outcome by choice, the make expected against the make by distance
//   node tools/catch-why.js --trace DIR                                                  Spec (4): the 2v2 reads within 1 m of men really 2 m or more off, one line each
//   node tools/catch-why.js --read DIR                                                   what his read of the contest leaves out, against the contest there really was
//   node tools/catch-why.js --guard --size 2 --seed 81 [--person] [--secs s] [--at t,t]    how old the new guard's picture of the man on the ball is, freshEyes off and on (M179)
//   node tools/catch-why.js --guard --staged 116.9 --seed 81 --set placeSee=0,pokeHand=0      one change of the ball, off and on from the same moment: his picture and his path
//   node tools/catch-why.js --strips OUTDIR [--size 5] [--seed 81] [--secs 300] [--shots 3] [--open 3]   catches as strips with each choice's worth written on them (headless Chromium)
// covered: a man really within 1 m at the release of a shot off the catch (within 1.5 s), or 0.6 s after the catch where he did not shoot. open: nobody.
'use strict';
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TS = require('./test-settings');
const size = +arg('--size', 5), seed = +arg('--seed', 81), SET = TS.fromArgs(args).settings;
// The reads. LD: the last decide() of the man on the ball: every option with its parts, what he took, whom he saw where (seenAtRelease) and where they really were.
const HOOKS = `
  let LD = null; const WATCH = [], REAL = [], r2 = v => v == null || !isFinite(v) ? null : +(+v).toFixed(3);
  const nearest = p => { const m = fivePos(p); let d = 99, q = null; for (const o of foes(p)) { const t = fivePos(o), e = Math.hypot(t.x - m.x, t.z - m.z); if (e < d) { d = e; q = o; } } return { d: r2(d), id: q && q.id }; };
  const floorNow = p => ({ t: r2(simTime), me: (m => [r2(m.x), r2(m.z)])(fivePos(p)), men: foes(p).map(o => { const t = fivePos(o), v = fiveVel(o); return { id: o.id, x: r2(t.x), z: r2(t.z), vx: r2(v.vx || 0), vz: r2(v.vz || 0), y: r2(fiveHigh(o)) }; }) });
  const wayWorths = () => { const C = meetPlan.last, m = mate.plan; return C && m && C.some(c => c.k === m.k && c.s === m.s) ? C.map(c => [c.k, r2(c.s), r2(c.gap), r2(c.shot)]) : null; };
  // The make a shot from here has under contest c, over his own timing spread, by shotValue()'s own sum but with the green as wide as contest c leaves it (the game shrinks it as the hand comes; shotValue takes it as it is now).
  const makeAt = (bot, dist, three, c) => { const R = shooterRelease(pl), rt = shooterRatings(pl), size = greenWindow(R.baseSize, R.rating, c, P), sd = Math.max(0.005, bot.iq.execSd(bot.timingSd)), half = size * R.fill / 2, g = botErf(half / (sd * Math.SQRT2)), bad = Math.min(1, Math.max(0.02, (1.2 * sd - half * 0.5) / (P.meterFalloff * R.fill)));
    const p = m => makeChance({ dist, three, ratings: rt, contest: c, meter: m }, P).p; return { p: r2(g * p({ result: 'green' }) + (1 - g) * p({ result: 'late', bad })), g: r2(g), rating: r2(R.rating), now: r2(R.contest), fat: r2(fatMul(CTX.att, 'shot')) }; };
  const dc0 = Bot.prototype.decide; Bot.prototype.decide = function (V) {
    const r = dc0.call(this, V), p = CTX.att; if (!p || !this.opts) return r; const so = this.opts.find(o => o.k === 'shoot');
    const G = five() ? guardOf(p) : CTX.dfn, T = BOT_SHOT_HOLD();
    LD = { id: p.id, t: r2(simTime), k: this.choice && this.choice.k, dRim: r2(V.dRim), three: V.three, speed: r2(V.speed), dDef: r2(V.dDef), clock: rules.on ? r2(rules.shot) : null, T: r2(T), plan: this.plan,
      read: this.relSeen && this.relSeen.t === simTime ? r2(this.relSeen.d) : null, opts: this.opts.map(o => ({ k: o.k, s: r2(o.s), ...(o.to ? { to: o.to.id } : {}), f: Object.fromEntries(Object.entries(o.f).map(([k, v]) => [k, typeof v === 'number' ? r2(v) : v])) })),
      seen: catchShootAllOn() ? this.seenAtRelease(V).map(o => { const t = fivePos(o.q), s = o.x - o.vx * Math.max(0, o.age), z = o.z - o.vz * Math.max(0, o.age); return { id: o.q.id, who: o.q === G ? 'guard' : 'other', r: r2(o.r), age: r2(o.age), x: r2(s), z: r2(z), vx: r2(o.vx), vz: r2(o.vz), top: r2(ownTop(o.q)), goes: botGoes(o.q, { x: s, z }, V.p, p) }; }) : null,
      would: so && so.f.contest != null ? makeAt(this, V.dRim, V.three, so.f.contest) : null, floor: floorNow(p), H: [r2(V.H.x), r2(V.H.z)] };
    for (const w of WATCH) if (w.id === p.id && !w.x.first && simTime >= w.t - 1e-6 && simTime < w.t + 1.5) w.x.first = LD;
    return r; };
  const ss0 = statsShotStart; statsShotStart = function () { const p = CTX.att, r = ss0.apply(this, arguments), c = STATS.cur; if (c && p) { const n = nearest(p), ft = shotFeet(), k = c.kind === 'jumper' || c.kind === 'set' ? defContestAt(arguments[0]) : null; REAL.push({ t: c.t, id: p.id, d: n.d, by: n.id, hand: HANDS.cBy, contest: r2(c.contest), meter: c.meter, chance: r2(c.chance), exp: c.kind === 'jumper' || c.kind === 'set' ? makeAt(p.bot || homeBot, c.d, c.three, c.contest || 0) : null, eff: k && k.effort, m: k && { c: r2(k.m.c), near: r2(k.m.near), front: r2(k.m.front), high: r2(k.m.high), closing: r2(k.m.closing) }, kind: c.kind, floor: floorNow(p) }); } return r; };
  const hookCatch = f => { const x = { first: LD && LD.id === f.p.id && LD.t >= simTime - 0.004 ? LD : null, ways: f.ways, tr: [] }; WATCH.push({ id: f.p.id, p: f.p, t: simTime, x, n: 0 }); return x; };
  const hookStep = () => { for (let i = WATCH.length - 1; i >= 0; i--) { const w = WATCH[i], a = simTime - w.t; if (w.n++ % 12 === 0) w.x.tr.push(floorNow(w.p)); if (a >= 0.6 && w.x.d06 === undefined) { const n = nearest(w.p); w.x.d06 = n.d; w.x.d06by = n.id; } if (a > 2.2) WATCH.splice(i, 1); } };`;
const GAME = `(() => {
  ${TS.applyJs(SET)}
  P.explore = 0;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], passes = []; let f = null, w = null, sh = null, poss = [];
  const foes = q => players.filter(o => o.team !== q.team && playerOn(o));
  ${HOOKS}
  const pt = passTo; passTo = function (kind, target) { const q0 = CTX.att, r = pt.apply(this, arguments);
    if (target === 'mate' && !rules.inbound) { if (f) passes.push({ k: f.k, end: 'none' }); f = { p: CTX.off, from: q0, team: CTX.off.team, t: simTime, k: mate.plan && mate.plan.k, s0: Math.hypot(mate.vx, mate.vz), n: 0, ways: wayWorths() }; } return r; };
  while (rules.phase !== 'over' && simTime < 1500) {
    D.play(1, pad); hookStep();
    for (const c of poss) if (c.done == null && STATS.poss.length > c.np) c.done = rules.box[c.team].pts - c.pts0;
    if (f && ctl.state !== 'held' && ctl.state !== 'dribble') { const v = fiveVel(f.p); f.n++; f.vs = f.vs || []; f.vs.push(Math.hypot(v.vx || 0, v.vz || 0)); }
    if (sh && simTime >= sh.tr) { const m = fivePos(sh.p); let r = 99, q = null; for (const o of foes(sh.p)) { const t = fivePos(o), d = Math.hypot(t.x - m.x, t.z - m.z); if (d < r) { r = d; q = o; } } sh.r.real = +r.toFixed(2); sh.r.who = q === sh.g ? 'guard' : 'other'; sh = null; }
    if (w) {
      if (w.act === null) {
        if (ctl.pending && CTX.att === w.p) { w.act = ctl.pending.kind === 'shot' ? ctl.pending.finish || 'shot' : 'pass'; w.at = +(simTime - w.t).toFixed(2); w.tShot = simTime;
          if (w.act === 'shot') { const m = fivePos(w.p), H = attacks(w.p.team), T = BOT_SHOT_HOLD(); let o0 = 99, o1 = 99, d0 = 99, tw0 = 0;
            for (const o of foes(w.p)) { const t = fivePos(o), v = fiveVel(o), x = m.x - t.x, z = m.z - t.z, d = Math.hypot(x, z) || 1e-6, tw = Math.max(0, ((v.vx || 0) * x + (v.vz || 0) * z) / d);
              if (d < d0) { d0 = d; tw0 = tw; } o0 = Math.min(o0, d - tw * 0.45); o1 = Math.min(o1, botNearAt({ x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }, m, H, ownTop(o), T)); }
            const B = w.p.bot || homeBot, rs = B && B.relSeen && simTime - B.relSeen.t < 0.3 ? B.relSeen.d : null, G = five() ? guardOf(w.p) : CTX.dfn;
            let qn = null, dn = 99; for (const o of foes(w.p)) { const t = fivePos(o), d = Math.hypot(t.x - m.x, t.z - m.z); if (d < dn) { dn = d; qn = o; } }
            w.read = rs == null ? null : +Math.min(9, rs).toFixed(2); w.whoNow = qn === G ? 'guard' : 'other';
            w.now = +d0.toFixed(2); w.tw = +tw0.toFixed(2); w.old = +o0.toFixed(2); w.new = +o1.toFixed(2); sh = { p: w.p, tr: simTime + T, r: w, g: G }; w.x.last = LD && LD.id === w.p.id ? LD : null; } }
        else if (CTX.att !== w.p || ctl.state === 'free') { w.act = 'gone'; w.at = +(simTime - w.t).toFixed(2); }
        else if (ctl.state === 'dribble' && !w.dr) w.dr = +(simTime - w.t).toFixed(2);
      }
      if ((w.act !== null || simTime - w.t > 1.5) && !sh) { const { p, ...o } = w; o.id = p.id; out.push(o); w = null; }
    }
    if (!f) continue; const hand = ctl.state === 'held' || ctl.state === 'dribble';
    if (hand && CTX.att === f.p && !w) { const m = fivePos(f.p), H = attacks(f.p.team), vs = f.vs || [], half = vs.slice(Math.floor(vs.length / 2));
      const gap = Math.min(...foes(f.p).map(o => Math.hypot(fivePos(o).x - m.x, fivePos(o).z - m.z))), c = { team: f.p.team, pts0: rules.box[f.p.team].pts, np: STATS.poss.length, done: null };
      poss.push(c); passes.push({ k: f.k, end: 'caught' });
      w = { p: f.p, t: +simTime.toFixed(3), flight: +(simTime - f.t).toFixed(2), k: f.k, s0: +f.s0.toFixed(1), still: half.length > 0 && half.every(s => s < 0.3), gap: +gap.toFixed(2), d: +Math.hypot(m.x - H.x, m.z - H.z).toFixed(1), three: isThreeSpot(m, H), act: null, dr: 0, poss: c, x: hookCatch(f) }; f = null; }
    else if (hand) { passes.push({ k: f.k, end: CTX.att && CTX.att.team !== f.team ? 'lost' : 'other' }); f = null; }
    else if (rules.phase !== 'live' && f) { passes.push({ k: f.k, end: 'dead' }); f = null; }
  }
  for (const r of out) { r.pts = r.poss.done; delete r.poss; }
  const shots = STATS.shots.map(s => ({ t: +s.t.toFixed(3), team: s.team, id: s.player, kind: s.kind, three: s.three, made: !!s.made && !s.noBasket, how: s.how, blk: s.blockBy || null, fga: s.fga !== false && !s.fouled, ft: !!s.ft }));
  for (const r of out) if (r.act === 'shot') { const s = shots.find(s => s.id === r.id && s.t >= r.tShot - 1e-6 && s.t <= r.tShot + 3); if (s) { s.cs = true; const c = REAL.find(c => c.t === s.t || Math.abs(c.t - s.t) < 0.002); if (c) r.x.rel = c; r.made = s.made; r.how = s.how; r.blk = s.blk; r.kind = s.kind; } }
  const rec = statsRecord(), team = k => { const T = rec.teams[k]; return { box: T.box, dec: T.players.map(p => p.decisions || {}), blk: T.players.reduce((a, p) => a + ((p.box && p.box.blk) || 0), 0) }; };
  return JSON.stringify({ secs: +simTime.toFixed(1), final: rec.final, teams: { home: team('home'), away: team('away') }, catches: out, passes, shots }); })()`;
async function play() {
  const { createContext } = require(path.join(path.resolve(arg('--root', path.join(__dirname, '..'))), 'sim/context'));
  const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, ...SET } });
  const r = JSON.parse(g.run(GAME)); r.seed = seed; r.size = size; r.set = SET; r.root = arg('--root', ''); console.log(JSON.stringify(r));
}
function agree(a, b) {
  const A = JSON.parse(fs.readFileSync(a, 'utf8')), B = JSON.parse(fs.readFileSync(b, 'utf8')); let bad = 0;
  const same = (what, x, y) => { const X = JSON.stringify(x), Y = JSON.stringify(y); if (X !== Y) { bad++; if (bad < 6) console.log('  parts at ' + what + ':\n    here  ' + X + '\n    m172  ' + Y); } };
  same('final', A.final, B.final); same('secs', A.secs, B.secs); same('number of catches', A.catches.length, B.catches.length);
  B.catches.forEach((c, i) => { const h = A.catches[i], o = {}; for (const k in c) o[k] = h && h[k]; same('catch ' + i, o, c); });
  same('shots', A.shots, B.shots); same('passes', A.passes, B.passes); same('box', A.teams, B.teams);
  const n = q => q.catches.filter(r => r.act === 'shot').length;
  console.log(`size ${A.size} seed ${A.seed}: catches ${A.catches.length} / ${B.catches.length}, shots off them ${n(A)} / ${n(B)}, all shots ${A.shots.length} / ${B.shots.length}, final ${JSON.stringify(A.final)} / ${JSON.stringify(B.final)}: ${bad ? bad + ' differences' : 'the same, every field'}`);
  process.exitCode = bad ? 1 : 0;
}
if (args.includes('--agree')) agree(args[args.indexOf('--agree') + 1], args[args.indexOf('--agree') + 2]);
else if (args.includes('--guard')) guard();
else if (!['--sum', '--trace', '--read', '--strips'].some(k => args.includes(k))) play();
// What a new guard on the ball acts on, from the moment the ball is in a man's hands (M177; M179: with freshEyes off and on). At every step of his first 0.6 s: how old his picture of that man is (Bot.hist[0] in defenceMove, and
// the body's own list, defSeen: where he faces), and how far it is from where that man really was his reaction (and IQ lag) ago, off the track this tool keeps itself; and his path. `had`: what he was before.
// --at t: the change of the ball nearest t, step by step. --staged t: the same game twice, freshEyes 0 to t s, then 0 and 1, and that one change side by side. --person: Blue 1 is a person's player on a script (runs at the rim 1.5 s, then passes), the rest bots, Red 1 guarding as in CJ's games (the built-in guarding, no bot's stick: only the body's list).
async function guardGame(SETS, from, until) {
  const { createContext } = require(path.join(path.resolve(arg('--root', path.join(__dirname, '..'))), 'sim/context'));
  const first = from == null ? SETS : { ...SETS, freshEyes: 0 };
  const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, ...first } });
  const js = GAME.replace(TS.applyJs(SET), TS.applyJs(first)).replace("while (rules.phase !== 'over'", `const GO = [], TR = {}, WAS = {}; let gw = null, was = null, wasG = null, seen = null; const d0 = Bot.prototype.defenceMove, lg = window.__log.add;
    ${args.includes('--person') ? "const ME = H1; ME.ctrl = 'pad'; A1.botDefends = false; let mineT = null, up = 0;" : ''}
    window.__log.add = function (ty, m) { if (gw && ty === 'MOVE' && /plant foot down/.test(m) && m.startsWith('defender ' + gw.id + ':')) gw.plants.push(r2(simTime - gw.t)); return lg.apply(this, arguments); };
    Bot.prototype.defenceMove = function () { const r = d0.call(this), h = this.hist[0]; seen = h ? { id: CTX.dfn.id, t: h.t, x: h.x, z: h.z, lag: this.react + this.iq.defLag() } : null; return r; };
    let body = null; const sd0 = stepDefender; stepDefender = function () { const r = sd0.apply(this, arguments), b = defSeen(); body = { id: CTX.dfn.id, t: b.t, x: b.x, z: b.z, wx: def.wantX || 0, wz: def.wantZ || 0 }; return r; };   // what he went by in this step; a job he got after it has not moved him yet
    const real = (id, t) => { const T = TR[id] || []; let a = null; for (let i = T.length - 1; i >= 0; i--) { a = T[i]; if (a[0] <= t + 1e-6) break; } return a; };
    const guardStep_ = () => {
      for (const p of players) if (playerOn(p)) { const t = fivePos(p); (TR[p.id] = TR[p.id] || []).push([simTime, t.x, t.z]); if (TR[p.id].length > 400) TR[p.id].splice(0, 200); }
      const on = (ctl.state === 'held' || ctl.state === 'dribble') && !rules.inbound && rules.phase === 'live' ? CTX.att.id + CTX.dfn.id : ctl.state === 'free' || rules.phase !== 'live' ? null : was;
      if (on && on !== was) { gw = { t: simTime, id: CTX.dfn.id, on: CTX.att.id, had: WAS[CTX.dfn.id] || 'guard', by: CTX.dfn.ctrl, bot: CTX.dfn.botDefends, s: [], plants: [] }; GO.push(gw); } was = on;
      if (gw && CTX.dfn.id === gw.id && CTX.att.id === gw.on && simTime - gw.t < 0.6) { const t = defBody.translation(), p = playerBody.translation(), b = body && body.id === gw.id ? body : null, S = b && gw.bot && seen && seen.id === gw.id ? seen : null, off = (h, lag) => { const q = real(gw.on, simTime - lag); return h && q ? r2(Math.hypot(h.x - q[1], h.z - q[2])) : null; }, G = defGuardPoint({ x: p.x, z: p.z });
        gw.s.push({ dt: r2(simTime - gw.t), age: S ? r2(simTime - S.t) : null, lag: S ? r2(S.lag) : null, err: S ? off(S, S.lag) : null, bage: b ? r2(simTime - b.t) : null, berr: off(b, P.defReaction), x: r2(t.x), z: r2(t.z), vx: r2(def.vx), vz: r2(def.vz), wx: b ? r2(b.wx) : 0, wz: b ? r2(b.wz) : 0, px: r2(p.x), pz: r2(p.z), gx: r2(G.x), gz: r2(G.z), yaw: r2(def.yaw) }); }
      for (const p of players) WAS[p.id] = p.role; };
    while (rules.phase !== 'over'`).replace('simTime < 1500) {', `simTime < ${until || 1500}) { ${from == null ? '' : `if (simTime >= ${from}) P.freshEyes = ${SETS.freshEyes};`}`)
    .replace('D.play(1, pad);', args.includes('--person') ? `D.play(1, (() => { if (CTX.att !== ME || !(ctl.state === 'held' || ctl.state === 'dribble') || rules.phase !== 'live') { mineT = null; return CTX.off === ME || CTX.dfn === ME || CTX.help === ME ? { ...pad } : pad; } if (mineT === null) mineT = simTime; const t = simTime - mineT, H = attacks(ME.team), p = playerBody.translation();
      return rules.inbound ? { ...pad, pass: t > 1 && Math.round(t * 120) % 60 === 0 } : t < 1.5 ? { ...pad, ...botStick(H.x - p.x, H.z - p.z) } : { ...pad, pass: Math.round(t * 120) % 60 === 0 }; })()); guardStep_();` : 'D.play(1, pad); guardStep_();')
    .replace('return JSON.stringify({', 'return JSON.stringify({ guard: GO,');
  return JSON.parse(g.run(js)).guard;
}
const wrongWay = o => { const a = o.s[0]; if (!a) return 0; let far = 0, d0 = Math.hypot(a.gx - a.x, a.gz - a.z); for (const s of o.s) far = Math.max(far, Math.hypot(s.gx - s.x, s.gz - s.z) - d0); return far; };   // m further from the place in front of the man than he began
// the way he wants to go in the first 0.2 s against the way to his place (the most it is off, deg; over 0.5 m from it only: nearer, he is there)
const wayOff = o => Math.max(0, ...o.s.filter(s => s.dt <= 0.2).map(s => { const gx = s.gx - s.x, gz = s.gz - s.z, d = Math.hypot(gx, gz), w = Math.hypot(s.wx, s.wz); return d < 0.5 || w < 0.5 ? 0 : Math.acos(Math.max(-1, Math.min(1, (s.wx * gx + s.wz * gz) / w / d))) * 180 / Math.PI; }));
function guardSay(name, O) {
  const bots = O.filter(o => o.by === 'bot' && o.s.length), say = (l, L) => { if (!L.length) return; const m = f => L.map(o => Math.max(...o.s.map(f).map(v => v == null ? 0 : v))), old = m(s => s.age == null ? 0 : s.age - s.lag), err = m(s => s.err), be = m(s => s.berr), ba = m(s => s.bage), n = a => a.filter(v => v > 0.5).length;
    console.log(`  ${l.padEnd(34)} ${String(L.length).padStart(4)} | his picture at most ${Math.max(...old).toFixed(3)} s older than his lag, over 0.5 s older ${n(old)}; at most ${Math.max(...err).toFixed(2)} m from where the man was then, over 0.5 m ${n(err)} | the body's (facing) at most ${Math.max(...ba).toFixed(2)} s old, over 0.5 m off ${n(be)} | a plant foot within 0.5 s ${L.filter(o => o.plants.some(a => a <= 0.5)).length}`);
    const at = t => { const v = L.filter(o => o.s[o.s.length - 1].dt >= 0.55).map(o => o.s.reduce((a, s) => s.dt <= t + 1e-6 ? s : a, o.s[0])).map(s => Math.hypot(s.gx - s.x, s.gz - s.z)); return mean0(v).toFixed(2); };
    console.log(`  ${''.padEnd(39)} | wants to go over 45 deg off the way to his place in his first 0.2 s: ${L.filter(o => wayOff(o) > 45).length}, over 90: ${L.filter(o => wayOff(o) > 90).length} | m from his place at 0, 0.3, 0.6 s: ${at(0)}, ${at(0.3)}, ${at(0.6)} (those he guards that long)`); };
  console.log(`${name}: ${size}v${size} seed ${seed}, the ball came to a man ${O.length} times, a bot his guard ${bots.length}`);
  say('all', bots); for (const o of bots) { const w = o.s.filter(s => s.err > 0.5 || s.berr > 0.5); if (w.length && name.endsWith('1')) console.log(`  off the track: t ${o.t.toFixed(3)} ${o.on} guarded by ${o.id} (${o.had}): ` + w.slice(0, 4).map(s => '+' + s.dt + ' s age ' + s.age + ' err ' + s.err + ' body ' + s.berr).join('; ')); }
  for (const h of [...new Set(bots.map(o => o.had === 'dfn' ? 'guard' : o.had))].sort()) say('he was ' + ({ guard: 'the guard already', dfn: 'the guard already', att: 'on the ball', off: 'off the ball', help: 'helping', spot: 'one of the other six' }[h] || h), bots.filter(o => (o.had === 'dfn' ? 'guard' : o.had) === h));
  if (args.includes('--person')) { const L = bots.filter(o => o.on === 'home1'); say('the man on the ball a person\'s', L); console.log('  he got it at ' + L.map(o => o.t.toFixed(1) + ' s (guard ' + o.id + ', ' + o.had + ')').join(', ')); }
}
function guardPath(name, o) {
  console.log(`${name}: ${o.on} got it at ${o.t.toFixed(3)} s; ${o.id} (he was '${o.had}') guards him; plant feet at ${o.plants.map(a => '+' + a.toFixed(2)).join(', ') || '-'} s; at most ${wrongWay(o).toFixed(2)} m further from the guard's place than he began`);
  o.s.forEach((s, i) => { if (i % 6 && i !== o.s.length - 1) return; const gx = s.gx - s.x, gz = s.gz - s.z, d = Math.hypot(gx, gz) || 1, w = Math.hypot(s.wx, s.wz), ang = w > 0.05 ? Math.round(Math.acos(Math.max(-1, Math.min(1, (s.wx * gx + s.wz * gz) / w / d))) * 180 / Math.PI) : null;
    console.log(`   +${s.dt.toFixed(2)} s  picture ${s.age == null ? '-' : s.age.toFixed(2)} s old, ${s.err == null ? '-' : s.err.toFixed(2)} m off (body ${s.bage == null ? '-' : s.bage.toFixed(2)}, ${s.berr == null ? '-' : s.berr.toFixed(2)})  at ${s.x.toFixed(2)}, ${s.z.toFixed(2)}  ${Math.hypot(s.px - s.x, s.pz - s.z).toFixed(2)} m from the man, ${d.toFixed(2)} m from his place  wants ${w.toFixed(1)} m/s${ang == null ? '' : ', ' + ang + ' deg off the way there'}, goes ${Math.hypot(s.vx, s.vz).toFixed(1)} (${((s.vx * gx + s.vz * gz) / d).toFixed(1)} toward it)`); });
}
async function guard() {
  const near = (O, t) => O.filter(o => o.s.length).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0], st = arg('--staged', null);
  if (st) { const t = +st; for (const on of [0, 1]) guardPath('freshEyes ' + on, near(await guardGame({ ...SET, freshEyes: on }, t - 0.5, t + 1.2), t)); return; }
  const both = 'freshEyes' in SET ? [SET.freshEyes] : [0, 1], until = +arg('--secs', 0);
  for (const on of both) { const O = await guardGame({ ...SET, freshEyes: on }, null, until); guardSay('freshEyes ' + on, O); for (const t of (arg('--at', '') || '').split(',').filter(Boolean)) guardPath('  t ' + t, near(O, +t)); }
}
function mean0(a) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; }

/* ---------------- the tables ---------------- */
function load(dir) { return fs.readdirSync(dir).filter(f => /\.json(\.gz)?$/.test(f)).map(f => { const b = fs.readFileSync(path.join(dir, f)); return JSON.parse(f.endsWith('.gz') ? require('zlib').gunzipSync(b) : b); }).sort((a, b) => a.seed - b.seed); }
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, sd = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)) : 0; };
const ok = v => v != null && isFinite(v);
const corr = (a, b) => { const A = mean(a), B = mean(b); return a.reduce((t, x, i) => t + (x - A) * (b[i] - B), 0) / Math.sqrt(a.reduce((t, x) => t + (x - A) ** 2, 0) * b.reduce((t, x) => t + (x - B) ** 2, 0)); };
// The pooled mean, and beside it the spread (sd) of the games' own means (a game with none of them is left out).
function ms(gs, pick, val, d = 2) { const per = gs.map(g => pick(g).map(val).filter(ok)), all = per.flat(); return all.length ? `${mean(all).toFixed(d)} ± ${sd(per.filter(q => q.length).map(mean)).toFixed(d)}` : '-'; }
const isShot = r => r.act === 'shot' && r.at <= 1.5 && r.x.rel;
const how = r => isShot(r) ? r.x.rel.d : r.x.d06, covered = r => ok(how(r)) && how(r) < 1;
const optOf = (D, k) => D ? D.opts.filter(o => o.k === k).sort((a, b) => b.s - a.s)[0] : null;   // the best pass where there are several
const worth = (r, k) => { const o = optOf(r.x.first, k); return o ? o.s : null; };
const KS = ['shoot', 'drive', 'pass', 'attack', 'hold', 'reset'], RANGE = 9.5;
const shotPts = r => r.made ? (r.three ? 3 : 2) : 0;
const SM = require('../src/shotmodel.js'), LATE = 0.1;   // openMake: how late a shot off the green is on average with nobody near (shotValue's sum, defaults); agrees with the bot's own make within 0.013 on 434 catches
if (args.includes('--sum')) summary(arg('--sum'));
function summary(dir) {
  const G = load(dir); let bad = 0;
  for (const size of [5, 2]) {
    const gs = G.filter(g => g.size === size); if (!gs.length) continue;
    const all = g => g.catches.filter(r => r.x.first), n = q => gs.reduce((a, g) => a + g.catches.filter(q).length, 0), pg = (q, d = 1) => ms(gs, g => [g.catches.filter(q).length], x => x, d);
    console.log(`\n=== ${size}v${size}: ${gs.length} games, seeds ${gs.map(g => g.seed).join(' ')}; ${JSON.stringify(gs[0].set)} ${gs[0].root || ''} ===`);
    console.log(`catches ${n(() => true)}, a decision within 1.5 s of ${n(r => r.x.first)}; shots off the catch ${n(isShot)}; under ${RANGE} m from the rim ${n(r => r.d < RANGE)}`);
    const T = q => gs.flatMap(g => g.catches.filter(r => isShot(r) && q(r)));
    console.log(`from the choice to the ball leaving his hand ${mean(T(() => true).map(r => r.x.rel.t - r.x.last.t)).toFixed(3)} s, he reads ${mean(T(() => true).map(r => r.x.last.T)).toFixed(3)} s ahead; check-m172.js's "release" comes ${mean(T(() => true).map(r => r.tShot + r.x.last.T - r.x.rel.t)).toFixed(3)} s after the ball has left (within 1 m there ${T(r => r.real < 1).length}, as it leaves ${T(r => r.x.rel.d < 1).length})`);
    for (const [lab, far] of [[`caught under ${RANGE} m from the rim`, r => r.d < RANGE], ['every catch', () => true]]) for (const cov of [true, false]) {
      const Q = r => r.x.first && far(r) && ok(how(r)) && covered(r) === cov, N = n(Q);
      console.log(`\nT2a ${size}v${size} ${cov ? 'COVERED' : 'OPEN'}, ${lab}: ${N} catches (${pg(Q)} a game); possession after them ${ms(gs, g => g.catches.filter(Q), r => r.pts)} points`);
      console.log('  choice   offered  worth to him     | won         share of catches | worth when it won   points of the possession then');
      for (const k of KS) { const off = r => Q(r) && worth(r, k) != null, won = r => Q(r) && r.x.first.k === k; if (!n(off)) continue;
        console.log(`  ${k.padEnd(8)} ${String(n(off)).padStart(5)}    ${ms(gs, g => g.catches.filter(off), r => worth(r, k)).padEnd(16)} | ${String(n(won)).padStart(4)}   ${ms(gs, g => { const a = g.catches.filter(Q); return a.length ? [100 * a.filter(won).length / a.length] : []; }, x => x, 0).padEnd(10)}%          | ${ms(gs, g => g.catches.filter(won), r => worth(r, k)).padEnd(16)}    ${ms(gs, g => g.catches.filter(won), r => r.pts)}`); }
      const sh = r => Q(r) && isShot(r);
      if (n(sh)) console.log(`  shot off the catch ${n(sh)}: the shot itself ${ms(gs, g => g.catches.filter(sh), shotPts)} points, its worth to him ${ms(gs, g => g.catches.filter(sh), r => optOf(r.x.last, 'shoot').s)}; best other choice then ${ms(gs, g => g.catches.filter(sh), r => Math.max(...r.x.last.opts.filter(o => o.k !== 'shoot').map(o => o.s)))} (${KS.filter(k => k !== 'shoot').map(k => k + ' ' + T(sh).filter(r => r.x.last.opts.filter(o => o.k !== 'shoot').sort((a, b) => b.s - a.s)[0].k === k).length).join(', ')})`);
    }
    console.log(`\nT2b ${size}v${size} SHOTS OFF THE CATCH by the man really nearest as the ball leaves:`);
    console.log('  nearest      n | he read (m)   | contest: seen -> real           | green: thought -> was | block: seen -> was | make: he expected   chance in the game   went in     | threes');
    const f = (r, k) => optOf(r.x.last, 'shoot').f[k];
    for (const [a, b] of [[0, 0.6], [0.6, 1], [1, 1.5], [1.5, 2.5], [2.5, 99], [0, 1], [1, 99], [0, 99]]) { const q = r => isShot(r) && r.x.last && r.x.rel.d >= a && r.x.rel.d < b, S = g => g.catches.filter(q), N = n(q); if (!N) { console.log(`  ${a}-${b}`.padEnd(12) + '  0'); continue; }
      const h = T(q).length; console.log(`  ${(a === 0 && b === 99 ? 'all' : b === 99 ? 'over ' + a : a + ' to ' + b).padEnd(9)} ${String(N).padStart(4)} | ${ms(gs, S, r => r.x.last.read)} | ${ms(gs, S, r => f(r, 'contest'))} -> ${ms(gs, S, r => r.x.rel.contest)} | ${ms(gs, S, r => f(r, 'green'))} -> ${ms(gs, S, r => r.x.rel.meter === 'green' ? 1 : 0)} | ${ms(gs, S, r => f(r, 'block'))} -> ${ms(gs, S, r => r.blk ? 1 : 0)} | ${ms(gs, S, r => f(r, 'make') * (1 - f(r, 'block')))}   ${ms(gs, S, r => r.x.rel.chance)}   ${ms(gs, S, r => r.made ? 1 : 0)} | ${T(q).filter(r => r.three).length}`); }
    console.log(`\nT2c ${size}v${size} WHERE THE MAKE GOES (jump shots off the catch): as he had it at the choice -> with the green as narrow as that contest makes it -> with the contest really there -> the game's chance (its real timing) -> went in`);
    for (const [a, b] of [[0, 1], [1, 2.5], [2.5, 99], [0, 99]]) { const q = r => isShot(r) && r.x.rel.exp && r.x.last.would && r.x.rel.d >= a && r.x.rel.d < b, S = g => g.catches.filter(q); if (!n(q)) continue;
      const e = k => ['jump', 'stand', 'late'].map(v => `${v} ${Math.round(100 * T(q).filter(r => r.x.rel.eff === v).length / T(q).length)}%`).join(', ');
      console.log(`  ${(a === 0 && b === 99 ? 'all' : b === 99 ? 'over ' + a : a + ' to ' + b).padEnd(9)} ${String(n(q)).padStart(4)} | ${ms(gs, S, r => f(r, 'make'))} -> ${ms(gs, S, r => r.x.last.would.p)} -> ${ms(gs, S, r => r.x.rel.exp.p * r.x.rel.exp.fat)} -> ${ms(gs, S, r => r.x.rel.chance)} -> ${ms(gs, S, r => r.made ? 1 : 0)} | green share that contest allows ${ms(gs, S, r => r.x.rel.exp.g)}, was ${ms(gs, S, r => r.x.rel.meter === 'green' ? 1 : 0)} | tired x${ms(gs, S, r => r.x.rel.exp.fat)} | the man whose hand counted: ${e()}`); }
    // T2d: what the shot was multiplied by on top of its points (plan, on the move, style, a long two), and what would have become of the choice with one number put right
    const parts = D => { const o = optOf(D, 'shoot'), g = o.f, add = g.clock * g.smothered - (g.deep || 0) - 0.35 * g.block, k = (o.s - add) / Math.max(1e-6, g.ep * (1 - g.block)); return { o, k, add, best: Math.max(...D.opts.filter(q => q.k !== 'shoot').map(q => q.s)) }; };
    const withMake = (D, p) => { const a = parts(D); return p * (D.three ? 3 : 2) * a.k + a.add; };
    const openMake = D => { const w = D.would, o = optOf(D, 'shoot'), rt = { close: w.rating, mid: w.rating, three: w.rating }, m = (c, r) => SM.makeChance({ dist: D.dRim, three: D.three, ratings: rt, contest: c, meter: r }).p, g = 0.77; return g * m(0, { result: 'green' }) + (1 - g) * m(0, { result: 'late', bad: LATE }); };
    for (const [lab, q] of [['covered, shot (a man within 1 m as the ball left)', r => isShot(r) && r.x.rel.d < 1 && r.x.rel.exp], ['open, shot', r => isShot(r) && r.x.rel.d >= 1 && r.x.rel.exp]]) { const S = T(q); if (!S.length) continue;
      console.log(`T2d ${size}v${size} ${lab}: ${S.length}; his points for it (make x points) ${ms(gs, g => g.catches.filter(q), r => optOf(r.x.last, 'shoot').f.ep)}, times ${ms(gs, g => g.catches.filter(q), r => parts(r.x.last).k)} for his plan and for being on the move; still the best choice with the green as narrow as the contest he read makes it: ${S.filter(r => withMake(r.x.last, r.x.last.would.p) > parts(r.x.last).best).length}, and with the contest really there: ${S.filter(r => withMake(r.x.last, r.x.rel.exp.p) > parts(r.x.last).best).length}; the make at which something else would have been better ${ms(gs, g => g.catches.filter(q), r => (parts(r.x.last).best - parts(r.x.last).add) / parts(r.x.last).k / (r.three ? 3 : 2))}; moving over 2.5 m/s as he chose ${S.filter(r => r.x.last.speed >= 2.5).length} (went in ${S.filter(r => r.x.last.speed >= 2.5 && r.made).length}; chance ${mean(S.filter(r => r.x.last.speed >= 2.5).map(r => r.x.rel.chance)).toFixed(2)}, slower ${mean(S.filter(r => r.x.last.speed < 2.5).map(r => r.x.rel.chance)).toFixed(2)})`); }
    // T2e: the covered shots by how strong the contest really was. What he sees is near x front x hand height x effort x rating (contestHere): HI is the last three as he takes them (a guard near enough goes up, nobody else does; the hand's height is that of a man on the floor)
    { const C = T(r => isShot(r) && r.x.rel.d < 1 && r.x.rel.m), line = (lab, q) => { if (!q.length) return; const M = v => mean(q.map(v)).toFixed(2), so = r => f(r, 'contest'), top = r => Math.max(...r.x.last.opts.filter(o => o.k !== 'shoot').map(o => o.s));
        console.log(`  ${lab.padEnd(13)} ${String(q.length).padStart(3)} (a game ${ms(gs, g => [g.catches.filter(r => q.includes(r)).length], x => x, 1)}) | contest seen ${M(so)}, real ${M(r => r.x.rel.contest)} | make he expected ${M(r => f(r, 'make'))}, the game's chance ${M(r => r.x.rel.chance)}, went in ${M(r => r.made ? 1 : 0)} | worth to him ${M(r => optOf(r.x.last, 'shoot').s)}, at the game's chance ${M(r => withMake(r.x.last, r.x.rel.chance))}, best other choice ${M(top)} | still the best with the real contest ${q.filter(r => withMake(r.x.last, r.x.rel.exp.p) > top(r)).length} | the hand that counted: his guard's ${q.filter(r => (r.x.last.seen || []).some(o => o.id === (r.x.rel.hand || r.x.rel.by) && o.who === 'guard')).length}, another's ${q.filter(r => (r.x.last.seen || []).some(o => o.id === (r.x.rel.hand || r.x.rel.by) && o.who !== 'guard')).length}, off the floor ${q.filter(r => r.x.rel.eff === 'jump').length}; near ${M(r => r.x.rel.m.near)}, in front ${M(r => r.x.rel.m.front)}, hand height ${M(r => r.x.rel.m.high)}`); };
      console.log(`T2e ${size}v${size} the shots over a man within 1 m, by the real contest (seen and real go together: r = ${corr(C.map(r => f(r, 'contest')), C.map(r => r.x.rel.contest)).toFixed(2)})`);
      line('under 0.2', C.filter(r => r.x.rel.contest < 0.2)); line('0.2 to 0.55', C.filter(r => r.x.rel.contest >= 0.2 && r.x.rel.contest < 0.55)); line('0.55 and over', C.filter(r => r.x.rel.contest >= 0.55));
      console.log(`  the strongest contest he ever saw in these: ${Math.max(...C.map(r => f(r, 'contest'))).toFixed(2)}; really: ${Math.max(...C.map(r => r.x.rel.contest)).toFixed(2)}`); }
    { const q = r => r.x.first && r.three && r.d < RANGE && !isShot(r) && ok(r.x.d06) && r.x.d06 >= 1 && r.gap >= 1.8 && r.x.first.k !== 'shoot' && r.x.first.would, S = gs.flatMap(g => g.catches.filter(q));
      if (S.length) { const D = r => r.x.first, by = k => S.filter(r => D(r).k === k), won = r => optOf(D(r), D(r).k).s;
        console.log(`T2d ${size}v${size} open behind the arc at the catch (1.8 m) and 0.6 s on, not shot: ${S.length}; took ${KS.map(k => [k, by(k).length]).filter(a => a[1]).map(a => a.join(' ')).join(', ')}; the shot was worth ${ms(gs, g => g.catches.filter(q), r => worth(r, 'shoot'))} to him, what he took ${ms(gs, g => g.catches.filter(q), won)}, the possession brought ${ms(gs, g => g.catches.filter(q), r => r.pts)}`);
        const mv = S.filter(r => D(r).speed >= 2.5), fr = r => (D(r).speed >= 2.5 ? 0.6 : 1), flip = f => S.filter(r => f(r) > won(r)).length;
        console.log(`   he read a man within 1 m: ${S.filter(r => D(r).read < 1).length}, within 1.5 m: ${S.filter(r => D(r).read < 1.5).length}; really nearest 0.6 s on ${ms(gs, g => g.catches.filter(q), r => r.x.d06)} m; moving over 2.5 m/s (the shot counted x0.6): ${mv.length}; caught over 8 m out ${S.filter(r => r.d >= 8).length}`);
        console.log(`   he would have shot if: nobody were read near him ${flip(r => withMake(D(r), openMake(D(r))))}; the x0.6 for moving were not there ${flip(r => (worth(r, 'shoot') - parts(D(r)).add) / fr(r) + parts(D(r)).add)}; both ${flip(r => (withMake(D(r), openMake(D(r))) - parts(D(r)).add) / fr(r) + parts(D(r)).add)}; the drive were worth 0.6 less ${S.filter(r => worth(r, 'shoot') > Math.max(...D(r).opts.filter(o => o.k !== 'shoot').map(o => o.s - (o.k === 'drive' ? 0.6 : 0)))).length}`); } }
    const near = r => isShot(r) && r.x.rel.d < 1, C = r => r.x.first && r.three && r.d < RANGE;
    const share = q => ms(gs, g => { const a = g.catches.filter(q); return a.length ? [100 * a.filter(isShot).length / a.length] : []; }, x => x, 0);
    console.log(`\nT3 ${size}v${size} a game: shots off the catch ${pg(isShot)}, over a man within 1 m ${pg(near)}; behind the arc: covered catches shot ${share(r => C(r) && covered(r))}% (n ${n(r => C(r) && covered(r))}), open ${share(r => C(r) && ok(how(r)) && !covered(r))}% (n ${n(r => C(r) && ok(how(r)) && !covered(r))}); ` +
      `as M163 sorts them, by the gap at the catch (1.8 m): covered ${share(r => C(r) && r.gap < 1.8)}% (n ${n(r => C(r) && r.gap < 1.8)}), open ${share(r => C(r) && r.gap >= 1.8)}% (n ${n(r => C(r) && r.gap >= 1.8)})`);
    console.log(`   threes ${ms(gs, g => [g.teams.home.box.tpa + g.teams.away.box.tpa], x => x, 1)}, points a possession ${ms(gs, g => [(g.teams.home.box.pts + g.teams.away.box.pts) / (g.teams.home.box.poss + g.teams.away.box.poss)], x => x, 3)}; per seed shots over a man within 1 m ${gs.map(g => g.catches.filter(near).length).join(' ')}`);
  }
}

/* ---------------- what his read of the contest leaves out ---------------- */
// contestHere's own sum over the men he saw (defaults, everybody's build as in these games: standing reach 2.62 m, block and perimeter 50), then with one thing after another as it really is. The first must give back what he saw.
if (args.includes('--read')) contestRead(arg('--read'));
function contestRead(dir) {
  const lin = (x, f, n) => Math.max(0, Math.min(1, (n - x) / (n - f))), HAND = 2.6174, RELY = 2.8142, RATE = 0.4 + 0.6 * 50 / 99;
  const angTo = (me, H, dx, dz, d) => Math.acos(Math.max(-1, Math.min(1, (dx * (H[0] - me[0]) + dz * (H[1] - me[1])) / (d * Math.hypot(H[0] - me[0], H[1] - me[1]))))) * 180 / Math.PI;
  // place: where the men really are as the ball leaves; up: every man within 2.5 m at the choice goes up at it (shotJumpNow, defenceMove), his hand level with the ball as it really is then (0.95), the rest stand under a ball that is really 3.39 m up (0.57)
  const contest = (r, place, up) => { const D = r.x.last, F = place ? r.x.rel.floor : D.floor; let c = 0;
    for (const o of D.seen) { const now = { x: o.x + o.vx * o.age, z: o.z + o.vz * o.age }, d0 = Math.hypot(now.x - D.floor.me[0], now.z - D.floor.me[1]), e = place ? F.men.find(m => m.id === o.id) : now, dx = e.x - F.me[0], dz = e.z - F.me[1], d = Math.hypot(dx, dz) || 1e-6, dc = place ? d : Math.max(0.75, Math.min(d - 0.7, o.r)); if (dc > 3.6) continue;
      const jumps = up ? d0 <= 2.5 : o.who === 'guard' && d0 <= 2.5, high = up ? (jumps ? 0.95 : 0.57) : 1 - 0.45 * Math.min(1, (RELY - HAND) / 0.8);
      c = Math.max(c, lin(Math.max(0, dc - 0.35), 0.5, 2.6) * lin(angTo(F.me, D.H, dx, dz, d), 50, 100) * high * (jumps ? 1 : 0.8) * RATE); } return c; };
  const V = [['his read, worked out again', r => contest(r, 0, 0)], ['+ everybody near goes up', r => contest(r, 0, 1)], ['the right places, nobody else up', r => contest(r, 1, 0)], ['the right places, everybody near up', r => contest(r, 1, 1)]];
  for (const size of [5, 2]) { const S = load(dir).filter(g => g.size === size).flatMap(g => g.catches.filter(r => isShot(r) && r.x.rel.m && r.x.last && r.x.last.seen)); if (!S.length) continue; const saw = r => optOf(r.x.last, 'shoot').f.contest, real = r => r.x.rel.contest;
    console.log(`\n${size}v${size}, ${S.length} jump shots off the catch; the first line misses what he saw by ${mean(S.map(r => Math.abs(contest(r, 0, 0) - saw(r)))).toFixed(3)} on average, ${Math.max(...S.map(r => Math.abs(contest(r, 0, 0) - saw(r)))).toFixed(2)} at most`);
    for (const [lab, q] of [['a man within 1 m, really 0.55 and over', S.filter(r => r.x.rel.d < 1 && real(r) >= 0.55)], ['a man within 1 m, really under 0.2', S.filter(r => r.x.rel.d < 1 && real(r) < 0.2)], ['open', S.filter(r => r.x.rel.d >= 1)]]) if (q.length) console.log(`  ${lab} (${q.length}): he saw ${mean(q.map(saw)).toFixed(2)}, really ${mean(q.map(real)).toFixed(2)}; ` + V.map(([l, f]) => `${l} ${mean(q.map(f)).toFixed(2)}`).join('; '));
    console.log(`  goes with the real one: he saw r = ${corr(S.map(saw), S.map(real)).toFixed(2)}; ` + V.slice(1).map(([l, f]) => `${l} ${corr(S.map(f), S.map(real)).toFixed(2)}`).join('; ')); }
}

/* ---------------- the men he saw who never came ---------------- */
if (args.includes('--trace')) trace(arg('--trace'));
// How near a man at o ({ x, z, vx, vz }) could be to m T s on if he did nothing but go for him: botManAt's own sum (src/bot.js: P.defAccel up, P.realDecel to brake, his top speed, never through him).
function couldBe(o, m, top, T) {
  const ACC = 30, DEC = 6, GAP = 0.65, g = { ...o }, n = Math.max(1, Math.round(T * 60)), dt = T / n;
  for (let i = 0; i < n; i++) { const dx = m[0] - g.x, dz = m[1] - g.z, d = Math.hypot(dx, dz) || 1e-6, v = Math.min(top, Math.sqrt(2 * DEC * d)), ax = dx / d * v - g.vx, az = dz / d * v - g.vz, lim = v > Math.hypot(g.vx, g.vz) ? ACC : DEC, u = Math.min(1, lim * dt / (Math.hypot(ax, az) || 1e-6));
    g.vx += ax * u; g.vz += az * u; g.x += g.vx * dt; g.z += g.vz * dt; const ox = g.x - m[0], oz = g.z - m[1], q = Math.hypot(ox, oz) || 1e-6; if (q < GAP) { g.x = m[0] + ox / q * GAP; g.z = m[1] + oz / q * GAP; const into = (g.vx * ox + g.vz * oz) / q; if (into < 0) { g.vx -= into * ox / q; g.vz -= into * oz / q; } } }
  return Math.hypot(g.x - m[0], g.z - m[1]);
}
function trace(dir) {
  const G = load(dir).filter(g => g.size === 2), all = G.flatMap(g => g.catches.filter(r => isShot(r) && r.x.last && r.x.last.seen).map(r => ({ g, r }))), L = all.filter(({ r }) => r.x.last.read < 1 && r.x.rel.d >= 2), L173 = all.filter(({ r }) => r.x.last.read < 1 && r.real >= 2);
  console.log(`2v2, seeds ${G.map(g => g.seed).join(' ')}: ${all.length} shots off the catch; read within 1 m but really 2 m or more off as the ball leaves: ${L.length} (as check-m172.js counts them, 0.04 s later: ${L173.length})`);
  const sum = { could: 0, not: 0, comes: 0, goes: 0, guard: 0, made: 0 }, fmt = v => (v >= 0 ? '+' : '') + v.toFixed(1);
  L.forEach(({ g, r }, i) => {
    const D = r.x.last, R = r.x.rel, s = [...D.seen].sort((a, b) => a.r - b.r)[0], n = D.floor.men.find(m => m.id === s.id), e = R.floor.men.find(m => m.id === s.id), me = D.floor.me, me1 = R.floor.me, T = R.t - D.t, dist = (o, p) => Math.hypot(o.x - p[0], o.z - p[1]);
    const toward = o => { const dx = me[0] - o.x, dz = me[1] - o.z, d = Math.hypot(dx, dz) || 1e-6; return (o.vx * dx + o.vz * dz) / d; }, d0 = dist(n, me), d1 = dist(e, me1), can = couldBe(n, me1, s.top, T), could = can < 1, sp = Math.hypot(n.vx, n.vz), path = Math.hypot(e.x - n.x, e.z - n.z);
    const why = s.goes ? 'nearer than his own man' : 'was coming'; sum[could ? 'could' : 'not']++; sum[s.goes ? 'goes' : 'comes']++; if (s.who === 'guard') sum.guard++; if (r.made) sum.made++;
    // what he then did: his real place at the release seen from where he was: along the line to the shooter, and across it
    const ux = (me[0] - n.x) / (d0 || 1), uz = (me[1] - n.z) / (d0 || 1), al = (e.x - n.x) * ux + (e.z - n.z) * uz, ac = Math.abs((e.x - n.x) * uz - (e.z - n.z) * ux);
    console.log(`${String(i + 1).padStart(2)}. seed ${g.seed} t ${D.t.toFixed(1)} ${r.id} reads ${s.id} (${s.who === 'guard' ? 'his guard' : 'the helper'}) at ${s.r.toFixed(2)} m, because he ${why}: saw him ${s.age.toFixed(2)} s ago ${dist(s, me).toFixed(1)} m off going ${fmt(toward(s))} m/s at him (${Math.hypot(s.vx, s.vz).toFixed(1)} in all); he was really ${d0.toFixed(1)} m off going ${fmt(toward(n))} (${sp.toFixed(1)}); in ${T.toFixed(2)} s he moved ${fmt(al)} m toward him, ${ac.toFixed(1)} across, and was ${d1.toFixed(1)} m off (${fmt(toward(e))} m/s); the best a body could: ${can.toFixed(2)} m: ${could ? 'DID NOT GO' : 'COULD NOT'}${r.x.rel.d < d1 - 0.05 ? ` (the other man ${r.x.rel.d.toFixed(1)} m)` : ''}; contest seen ${optOf(D, 'shoot').f.contest.toFixed(2)}, real ${(R.contest || 0).toFixed(2)}, ${r.made ? 'in' : 'out'}`);
  });
  console.log(`could have got within 1 m and did not go ${sum.could}, could not have ${sum.not}; read because he was coming ${sum.comes}, because he stood nearer than to his own man ${sum.goes}; his guard ${sum.guard}, the helper ${L.length - sum.guard}`);
  // the same read where no shot was taken: open men who turned it down
  const O = G.flatMap(g => g.catches.filter(r => r.x.first && r.x.first.read < 1 && !isShot(r) && r.three && r.d < RANGE && r.x.d06 >= 2).map(r => ({ g, r }))), F = O.filter(({ r }) => { const o = optOf(r.x.first, 'shoot'); return o && r.x.first.k !== 'shoot'; });
  console.log(`behind the arc and not shot, read within 1 m but nobody within 2 m 0.6 s after the catch: ${O.length}; he took ${KS.map(k => [k, F.filter(({ r }) => r.x.first.k === k).length]).filter(a => a[1]).map(a => a.join(' ')).join(', ')}`);
}

/* ---------------- strips: tools/check-m161-sheet.js's (a frame every 0.1 s from 0.3 s before the catch), only covered shots and open men who did not shoot, with each choice's worth on them ---------------- */
if (args.includes('--strips')) (async () => {
  const { open, launch, ROOT } = require('./page'), OUT = arg('--strips'), SECS = +arg('--secs', 300), NS = +arg('--shots', 3), NO = +arg('--open', 3);
  fs.mkdirSync(OUT, { recursive: true });
  const b = await launch(), { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  const r = JSON.parse(await page.evaluate(`(() => { const W = 300, H = 220; let s = ${seed} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
    ${TS.applyJs(SET)}
    P.explore = 0; gameMenu.stopBackdrop(); gameMenu.close(); ${size === 5 ? 'fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
    for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
    renderer.setPixelRatio(1); renderer.setSize(W, H); const cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 100), pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], cnt = { shot: 0, open: 0 };
    const foes = q => players.filter(o => o.team !== q.team && playerOn(o)), near = q => { const m = fivePos(q); return Math.min(...foes(q).map(o => Math.hypot(fivePos(o).x - m.x, fivePos(o).z - m.z))); };
    ${HOOKS}
    let f = null; const pt = passTo; passTo = function (kind, target) { const r = pt.apply(this, arguments); if (target === 'mate' && !rules.inbound) f = { p: CTX.off, k: mate.plan && mate.plan.k, n: 0, tiles: [], c: null, act: null, ways: null }; return r; };
    const tile = (lab, first) => { Math.random = own; const q = f.p, m = fivePos(q), Hh = attacks(q.team), dx = m.x - Hh.x, dz = m.z - Hh.z, L = Math.hypot(dx, dz) || 1;
      cam.position.set(m.x + dx / L * 5.5, 5.0, m.z + dz / L * 5.5); cam.lookAt(m.x - dx / L * 2.5, 0.6, m.z - dz / L * 2.5); renderer.render(scene, cam);
      const T = document.createElement('canvas'); T.width = W; T.height = H; const x = T.getContext('2d'); x.drawImage(renderer.domElement, 0, 0, W, H); x.font = '12px sans-serif';
      x.fillStyle = '#000a'; x.fillRect(0, 0, W, first ? 34 : 18); x.fillStyle = f.c === null ? '#fff' : '#7dffb2'; x.fillText(lab, 4, 13); if (first) { x.fillStyle = '#ffd27d'; x.fillText(first, 4, 29); } Math.random = game; return T; };
    for (let k = 0; k < ${SECS} * 60 && (cnt.shot < ${NS} || cnt.open < ${NO}); k++) { for (let i = 0; i < 2; i++) { window.__demo.play(1, pad); hookStep(); } const RS = renderState(1, 1 / 60); Math.random = own; { let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); } drawSkeletons(RS.pp, player.rotation.y); Math.random = game;
      if (rules.phase === 'over') break; if (!f) continue;
      const hand = ctl.state === 'held' || ctl.state === 'dribble', mine = CTX.att === f.p;
      if (f.c === null && hand) { if (!mine) { f = null; continue; } const m = fivePos(f.p), Hh = attacks(f.p.team), d = Math.hypot(m.x - Hh.x, m.z - Hh.z);
        if (!isThreeSpot(m, Hh) || d >= 9.5) { f = null; continue; } f.c = f.n; f.gap = near(f.p); f.d = d; f.x = hookCatch(f); }
      if (f.c !== null && f.act === null) { if (mine && ctl.pending) f.act = ctl.pending.kind === 'shot' ? 'shot' : 'pass'; else if (!mine || ctl.state === 'free') f.act = 'gone'; else if (ctl.state === 'dribble') f.dr = true;
        if (f.act !== null) { f.at = (f.n - f.c) / 60; f.last = f.act === 'shot' && LD && LD.id === f.p.id ? LD : null; } }
      if (f.n % 6 === 0) { const c = f.c === null ? null : (f.n - f.c) / 60, what = !mine ? (f.c === null ? 'on its way' : ctl.state) : ctl.pending ? (ctl.pending.kind === 'shot' ? 'shot' : 'pass') : ctl.state;
        f.tiles.push(tile((c === null ? 'on its way' : '+' + c.toFixed(1) + ' s') + '  man ' + near(f.p).toFixed(1) + ' m  ' + what)); if (f.c === null && f.tiles.length > 3) f.tiles.shift(); }
      f.n++;
      if (f.n > 400 || f.c !== null && f.n - f.c >= 78) { if (f.c !== null) { const sh = f.act === 'shot' && f.at <= 1.5, rel = REAL.find(c => c.id === f.p.id && c.t > simTime - 1.4), D = f.last || f.x.first, was = sh ? rel && rel.d : f.x.d06, op = !sh && f.gap >= 1.8 && was >= 1.5 && D, key = sh && D && was < 1 ? 'shot' : op ? 'open' : null;
          if (key && cnt[key] < (key === 'shot' ? ${NS} : ${NO})) { cnt[key]++; const C = document.createElement('canvas'), NC = 8; C.width = W * NC; C.height = H * Math.ceil(f.tiles.length / NC) + 56; const x = C.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, C.width, 56); f.tiles.forEach((T, i) => x.drawImage(T, W * (i % NC), 56 + H * Math.floor(i / NC))); x.fillStyle = '#ffd27d'; x.font = '12px sans-serif'; x.fillText('${size}v${size} catchShoot ' + P.catchShoot + ', seed ${seed} t ' + simTime.toFixed(1) + ' ' + f.p.id + ' ' + (f.k || '-') + ', open by ' + f.gap.toFixed(1) + ' m at the catch, ' + f.d.toFixed(1) + ' m out; ' + (sh ? 'shot at +' + f.at.toFixed(2) + ' s' : f.act ? f.act + (f.at != null ? ' at +' + f.at.toFixed(2) + ' s' : '') : f.dr ? 'dribbled' : 'held'), 4, 14);
            const so = D.opts.find(o => o.k === 'shoot'), say = [...new Map(D.opts.slice().reverse().map(o => [o.k, o])).values()].sort((a, b) => b.s - a.s).map(o => (o.k === D.k ? '> ' : '') + o.k + ' ' + o.s.toFixed(2)).join('     ');
            x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif'; x.fillText('Worth to him (points) as he chose:   ' + say, 4, 32); x.font = '12px sans-serif'; x.fillStyle = '#9fd0ff';
            x.fillText((so ? 'the shot: make ' + (100 * so.f.make).toFixed(0) + '%, contest ' + so.f.contest.toFixed(2) + ', block ' + so.f.block.toFixed(2) + '; ' : '') + 'he read the nearest man ' + D.read.toFixed(2) + ' m off at the release; ' + (sh ? 'really ' + rel.d.toFixed(2) + ' m, contest ' + rel.contest.toFixed(2) + ', make ' + (100 * rel.chance).toFixed(0) + '% (' + rel.meter + ')' : 'really ' + was.toFixed(2) + ' m 0.6 s after the catch'), 4, 49);
            out.push({ key, t: +simTime.toFixed(1), id: f.p.id, k: f.k, gap: +f.gap.toFixed(2), d: +f.d.toFixed(1), act: f.act, at: f.at, dr: !!f.dr, chose: D.k, worth: D.opts.map(o => o.k + ' ' + o.s.toFixed(2)), read: D.read, real: was, make: so && so.f.make, chance: rel && rel.chance, img: C.toDataURL('image/png') }); } }
        f = null; } }
    return JSON.stringify(out); })()`));
  const lines = [];
  r.forEach((o, i) => { const fn = `${o.key}-${String(i).padStart(2, '0')}-${o.id}.png`; fs.writeFileSync(path.join(OUT, fn), Buffer.from(o.img.split(',')[1], 'base64')); delete o.img; lines.push(fn + ' ' + JSON.stringify(o)); });
  fs.writeFileSync(path.join(OUT, 'index.txt'), lines.join('\n') + '\n'); console.log(lines.join('\n'));
  await b.close();
})();
