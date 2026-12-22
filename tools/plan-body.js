// plan-body.js (round 3, job 2): HOW WRONG IS EACH FORECAST THE BOTS MAKE OF A BODY? It plays bot games, listens in on the forecasts as the bots make
// them (wrappers that call the game's own function unchanged; the game plays the same to the digit), and checks each one three ways:
//   run    the same man, from the same place and speed, run flat out to the same spot with the step his body really takes in play (realStep, ownBodyAccel:
//          src/movereal.js), nobody in his way: when he gets there, or how far he gets. This is the forecast's own question, answered by the body.
//   chase  loose balls: when the man who went for it really had it in reach, against when he thought he would.
//   legs   the handler's own dribble plan (aheadOf): where he thought he would be at the next push, against where he was, when he did go that way.
// It also asks the drive's race (laneNear) again with bodies that run, and counts how often the bot's answer was another one.
//   node tools/plan-body.js [--seeds 31,32] [--size 5|2] [--minutes 10] [--set k=v,k=v] [--json FILE]
'use strict';
const fs = require('fs'), { createContext } = require('../sim/context');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const SEEDS = arg('seeds', '31,32').split(',').map(Number), SIZE = +arg('size', 5), MIN = +arg('minutes', 10), SET = {};
for (const kv of arg('set', '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SET[k] = isNaN(+v) ? v : +v; }
const JS = `(() => {
  P.explore = 0; P.oppIQ = 100; P.foulsOn = false; ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : "P.rulesMode = 'half'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"} __reseed();
  const W = window, OUT = { run: [], lane: [], chase: [], legs: [], calls: {} }, DT = 1 / P.hz, by = id => players.find(p => p.id === id);
  // THE BODY: one step of man q's real legs toward the velocity (tx, tz). The man on the ball and his guard have the plant (realStep); the others do not (ownBodyStep).
  const legsOf = (q, B, tx, tz) => {
    const share = q === CTX.att ? P.ownDribbleShare : 1, a0 = defStartOf(q) * fatMul(q, 'accel'), D = defBrakeOf(q);
    if ((q === CTX.att || q === CTX.dfn) && realStep(B, 'plan', tx, tz, DT, quickOf(q), true, P.defBrake)) return;
    ownBodyAccel(B, tx, tz, DT, a0, bodyTopOf(q), D);
  };
  const quiet = f => { const l = W.__log.add, t = simTime; W.__log.add = () => {}; try { return f(); } finally { W.__log.add = l; simTime = t; } };
  // s until he is within grab of (x, z), going flat out; stop: and standing (no faster than he can brake from)
  const runTime = (q, s, x, z, grab, stop) => quiet(() => {
    const B = { x: s.x, z: s.z, vx: s.vx || 0, vz: s.vz || 0 }, top = bodyTopOf(q) * (q === CTX.att ? P.ownDribbleShare : 1), D = defBrakeOf(q);
    for (let t = 0; t < 8; t += DT) {
      const dx = x - B.x, dz = z - B.z, d = Math.hypot(dx, dz); if (d <= Math.max(grab, 0.08) && (!stop || Math.hypot(B.vx, B.vz) < 0.6)) return t;
      const left = Math.max(0, d - (stop ? grab * 0.5 : 0)), v = stop ? Math.min(top, Math.sqrt(2 * D * left)) : top; simTime += DT;
      legsOf(q, B, dx / (d || 1) * v, dz / (d || 1) * v); B.x += B.vx * DT; B.z += B.vz * DT;
    } return 8; });
  const runDist = (q, s, ux, uz, T) => quiet(() => { const B = { x: 0, z: 0, vx: s.vx || 0, vz: s.vz || 0 }, top = bodyTopOf(q); for (let t = 0; t < T - 1e-9; t += DT) { simTime += DT; legsOf(q, B, ux * top, uz * top); B.x += B.vx * DT; B.z += B.vz * DT; } return Math.max(0, B.x * ux + B.z * uz); });
  // which calls are looked at: every nth of a kind (no random number is taken)
  const EVERY = { lane: 997, laneMe: 499, pass: 997, meet: 2999, loose: 397, read: 97, cover: 97, stop: 2999, laneAll: 61 }, take = k => { const n = OUT.calls[k] = (OUT.calls[k] || 0) + 1; return n % EVERY[k] === 0; };
  let kind = null, cand = null;
  const within = (name, k, c) => { const f = W[name]; W[name] = function () { const a = kind, b = cand; kind = k; cand = c ? c.apply(null, arguments) : null; try { return f.apply(this, arguments); } finally { kind = a; cand = b; } }; };
  within('fivePassRead', 'pass'); within('meetPlan', 'meet'); within('icChase', 'loose'); within('passReadGo', 'read');
  const spd = s => Math.hypot(s.vx || 0, s.vz || 0), here = () => players.filter(playerOn).map(q => ({ q, ...fivePos(q) }));
  const _arr = W.icArrive; W.icArrive = function (a, x, z) {
    const t = _arr(a, x, z); if (!kind || !(a.top > 0.2) || t - a.lag <= 0) return t;
    let k = kind; const c = (cand || here()).find(o => Math.abs(o.x - a.x) < 1e-6 && Math.abs(o.z - a.z) < 1e-6); if (!c) return t; if (k === 'lane' && c.q === CTX.att) k = 'laneMe';
    if (take(k)) { const d = Math.hypot(x - a.x, z - a.z); if (d - a.grab > 0.3 && d < 15) OUT.run.push({ k, d: d - a.grab, v: spd(a), f: t - a.lag, r: runTime(c.q, a, x, z, a.grab) }); }
    return t; };
  const _cov = W.botCover; W.botCover = function (o, ux, uz, t) { const c = _cov(o, ux, uz, t); if (t > 0.2 && t < 3 && take('cover')) OUT.run.push({ k: 'cover', t, v: spd(o), fd: c, rd: runDist(o.q, o, ux, uz, t - 0.1) }); return c; };
  const _odc = W.offDefCover; W.offDefCover = function (d, a) { if (d.q && take('stop')) { const T = a.tb + OD_CATCH - OD_REACT, s = { x: 0, z: 0 }, q = d.q, m = Math.max(1, Math.hypot(d.x - a.x, d.z - a.z));
      OUT.run.push({ k: 'stop', d: m, v: 0, f: odStopIn(m, d.top, d.body), r: runTime(q, s, m, 0, 0.1, true) });
      OUT.run.push({ k: 'cut', d: m, v: 0, f: typeof odGoIn === 'function' ? odGoIn(m, d.top, d.body) : m / d.top, r: runTime(q, s, m, 0, 0) });
      const o = a.path[3], r = Math.max(0, a.dr - 0.8); if (r > 0.5) OUT.run.push({ k: 'path', d: r, v: spd(a), f: o.t - a.tb, r: runTime(a.q, a, a.x + (F0(a).x - a.x) * r / a.dr, a.z + (F0(a).z - a.z) * r / a.dr, 0.05) }); }
    return _odc.apply(this, arguments); };
  const F0 = a => ownRim(a.q.team === 'home' ? 'away' : 'home');
  const BP = Object.getPrototypeOf(homeBot), _ln = BP.laneNear; let inLane = false; BP.laneNear = function (V) {
    const a = kind, b = cand; kind = 'lane'; cand = V.D.map(o => ({ q: o.q, x: o.x, z: o.z })).concat([{ q: CTX.att, x: V.p.x, z: V.p.z }]); let n; try { n = _ln.call(this, V); } finally { kind = a; cand = b; }
    if (take('laneAll') && V.dRim < 12 && V.dRim > 1.5) {          // the same race, run: everybody flat out, the defenders 0.1 s late as in the bot's own sum
      const G = 2 * PR, me = V.me || { x: V.p.x, z: V.p.z, vx: pl.vx, vz: pl.vz }; let r = 0;
      for (let s = G; s <= V.dRim; s += 0.25) { const x = V.p.x + V.ux * s, z = V.p.z + V.uz * s, t = runTime(CTX.att, me, V.p.x + V.ux * (s - G), V.p.z + V.uz * (s - G), 0.02); if (V.D.some(o => Math.hypot(o.x - x, o.z - z) <= G ? o.along > 0 : 0.1 + runTime(o.q, o, x, z, G) <= t)) { r = V.dRim - (s - G); break; } }
      OUT.lane.push({ d: V.dRim, f: n, r });
    } return n; };
  // loose balls: the first look a man has of one he goes for
  const CH = new Map(), _act = W.fiveActor; W.fiveActor = function (p) { const a = _act(p); a.pid = p.id; return a; };
  const _ch = W.icChase; W.icChase = function (st, me) { const o = _ch.apply(this, arguments); if (me && me.pid && o.go && o.mine && !o.reading && !o.holding && !(CH.has(me.pid) && CH.get(me.pid).k === st.t0)) CH.set(me.pid, { k: st.t0, t: simTime, f: o.mine.t, me: { ...me }, foe: o.theirs ? o.theirs.t : null }); return o; };
  const LEG = [], _ah = BP.aheadOf; let first = true; BP.aheadOf = function (V, o) { const E = _ah.call(this, V, o); if (E && E.t > 0.2) LEG.push({ t0: simTime, t1: simTime + E.t, x0: V.p.x, z0: V.p.z, x: E.me.x, z: E.me.z, o, id: CTX.att.id, g: E.men.find(m => m.id === CTX.dfn.id), gid: CTX.dfn.id }); return E; };
  const D = W.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  while (rules.phase !== 'over' && simTime < 3600) {
    D.play(1, pad); const b = ballBody.translation();
    for (const [id, c] of CH) { const p = by(id), m = fivePos(p); if (simTime - c.t > 4 || ctl.state !== 'free' && !(ctl.state !== 'free' && CTX.att.id === id)) { CH.delete(id); continue; }
      if (ctl.state !== 'free' || (Math.hypot(m.x - b.x, m.z - b.z) <= c.me.grab && b.y - P.ballRadius <= c.me.reachTop)) { if (c.f > 0.35) OUT.chase.push({ f: c.f, r: simTime - c.t }); CH.delete(id); } }
    const wx = -Math.sin(camYaw) * frameInput.y + Math.cos(camYaw) * frameInput.x, wz = -Math.cos(camYaw) * frameInput.y - Math.sin(camYaw) * frameInput.x, k = Math.hypot(wx, wz), p = playerBody.translation();
    for (let i = LEG.length - 1; i >= 0; i--) { const L = LEG[i], o = L.o; if (L.t0 >= simTime - 1e-9) continue;
      const same = ctl.state === 'dribble' && !ctl.pending && !pl.finGather && CTX.att.id === L.id && (o.k <= 0.02 ? k < 0.05 : k > 0.05 && (wx * o.x + wz * o.z) / k > 0.985 && Math.abs(Math.min(1, k) - Math.min(1, o.k)) < 0.12) && !!frameInput.sprint === !!o.sprint && !!frameInput.protect === !!o.protect;
      if (!same) { LEG.splice(i, 1); continue; }
      if (simTime >= L.t1) { OUT.legs.push({ T: L.t1 - L.t0, f: Math.hypot(L.x - L.x0, L.z - L.z0), r: Math.hypot(p.x - L.x0, p.z - L.z0), e: Math.hypot(p.x - L.x, p.z - L.z), g: L.g && CTX.dfn.id === L.gid ? Math.hypot(defBody.translation().x - L.g.x, defBody.translation().z - L.g.z) : null, m: o.protect ? 'protect' : o.sprint ? 'sprint' : 'other' }); LEG.splice(i, 1); } }
  }
  OUT.box = rules.box; return JSON.stringify(OUT);
})()`;
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; }, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), f2 = x => isNaN(x) ? '-' : x.toFixed(2);
(async () => {
  const A = { run: [], lane: [], chase: [], legs: [] }, box = [];
  if (SEEDS.length > 1) {                                        // a game a process, as many at once as there are cores
    const os = require('os'), path = require('path'), Q = SEEDS.slice(), pass = process.argv.slice(2);
    const one = seed => new Promise((ok, no) => { const f = path.join(os.tmpdir(), 'plan-body-' + process.pid + '-' + seed + '.json'), a = pass.slice(); a[a.indexOf('--seeds') + 1] = String(seed); const j = a.indexOf('--json'); if (j >= 0) a.splice(j, 2);
      require('child_process').execFile(process.execPath, [__filename, ...a, '--json', f], (e, out) => { if (e) return no(e); const o = JSON.parse(fs.readFileSync(f)); fs.unlinkSync(f); for (const k in A) A[k].push(...o[k]); box.push(seed + ': ' + /scores (\S+)/.exec(out)[1]); ok(); }); });
    await Promise.all(Array.from({ length: Math.min(os.cpus().length, Q.length) }, async () => { while (Q.length) await one(Q.shift()); }));
  } else for (const seed of SEEDS) {
    const g = await createContext({ seed, log: false, settings: { ...SET, ...(SIZE === 5 ? { fiveOn: 1 } : {}), mateOn: true, defOn: true, rulesMode: SIZE === 5 ? 'full' : 'half', gameMinutes: MIN, explore: 0, oppIQ: 100, foulsOn: false } });
    const o = JSON.parse(g.run(JS)); for (const k in A) A[k].push(...o[k]); box.push(o.box.home.pts + '-' + o.box.away.pts);
  }
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(A));
  console.log((SIZE === 5 ? '5v5' : '2v2 half court') + ', seeds ' + SEEDS.join(' ') + ', ' + MIN + ' min, set ' + (JSON.stringify(SET)) + ', scores ' + box.join(' '));
  const NAME = { lane: 'drive race: a defender to a point of the lane', laneMe: 'drive race: the handler himself', pass: 'pass: a defender to the ball\'s line', meet: 'catch plan: a defender to the ball / the rim run', loose: 'loose ball: any man', read: 'pass read from the wind-up (P2)', stop: 'off-ball defence: to a spot and standing', cut: 'off-ball defence: into a passing lane', path: 'off-ball defence: the attacker\'s drive to the rim' };
  console.log('\n| Forecast of a time | n | he thought (s, median) | the body takes (s) | error (s, median) | mean size of error (s) | within 0.1 s |\n|---|---:|---:|---:|---:|---:|---:|');
  for (const k in NAME) { const R = A.run.filter(r => r.k === k); if (R.length) console.log('| ' + [NAME[k], R.length, f2(med(R.map(r => r.f))), f2(med(R.map(r => r.r))), f2(med(R.map(r => r.f - r.r))), f2(mean(R.map(r => Math.abs(r.f - r.r)))), Math.round(100 * mean(R.map(r => +(Math.abs(r.f - r.r) <= 0.1)))) + '%'].join(' | ') + ' |'); }
  const C = A.run.filter(r => r.k === 'cover'); console.log('\n| Ground a defender covers in t (contests, blocks, passes) | n | he thought (m) | the body makes (m) | mean size of error (m) |\n|---|---:|---:|---:|---:|');
  for (const [a, b] of [[0.2, 0.5], [0.5, 1], [1, 3]]) { const R = C.filter(r => r.t >= a && r.t < b); console.log('| ' + [a + ' to ' + b + ' s', R.length, f2(mean(R.map(r => r.fd))), f2(mean(R.map(r => r.rd))), f2(mean(R.map(r => Math.abs(r.fd - r.rd))))].join(' | ') + ' |'); }
  const L = A.lane, free = x => x <= 0.01; console.log('\nThe drive\'s race asked again with bodies that run, n ' + L.length + ': free to the rim, the bot ' + Math.round(100 * mean(L.map(l => +free(l.f)))) + '%, the bodies ' + Math.round(100 * mean(L.map(l => +free(l.r)))) + '%; the bot says stopped and he is free ' + Math.round(100 * mean(L.map(l => +(!free(l.f) && free(l.r))))) + '%, says free and he is stopped ' + Math.round(100 * mean(L.map(l => +(free(l.f) && !free(l.r))))) + '%; stopped at (m from the rim) differs by ' + f2(mean(L.map(l => Math.abs(l.f - l.r)))) + ' m on average');
  const H = A.chase; console.log('Loose balls really chased, n ' + H.length + ': he thought ' + f2(med(H.map(c => c.f))) + ' s, had it in reach after ' + f2(med(H.map(c => c.r))) + ' s; error median ' + f2(med(H.map(c => c.f - c.r))) + ' s, mean size ' + f2(mean(H.map(c => Math.abs(c.f - c.r)))) + ' s');
  for (const m of ['sprint', 'other', 'protect']) { const G = A.legs.filter(l => l.m === m); if (G.length) console.log('The handler\'s next dribble, ' + m + ', n ' + G.length + ' (over ' + f2(mean(G.map(l => l.T))) + ' s): he thought ' + f2(mean(G.map(l => l.f))) + ' m, went ' + f2(mean(G.map(l => l.r))) + ' m; off by ' + f2(mean(G.map(l => l.e))) + ' m; the man guarding him off by ' + (G.some(l => l.g !== null) ? f2(mean(G.filter(l => l.g !== null).map(l => l.g))) : '-') + ' m'); }
})().catch(e => { console.error(e); process.exit(1); });
