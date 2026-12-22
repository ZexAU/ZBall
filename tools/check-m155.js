// check-m155.js (M165, the check of M155 `pokeHand`): one bot game, everything M165's lines 1 to 3 count, as one JSON line; and the tables.
//   node tools/check-m155.js --size 5|2|1 --seed 71 [--set pokeHand=0] [--minutes 10] [--handle 95,50]      one game
//   node tools/check-m155.js --sum FILE.jsonl                                               the tables, off against on, pair by pair
//   node tools/check-m155.js --judge                                                       the judge itself: the same game with the hand moved 10 cm off the ball must count as "without"
// The hand is worked out here from his feet, his facing, his height and his arm, not with the functions that decide a poke. Everything only reads the game (wrappers call through).
'use strict';
const fs = require('fs'), args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const HANDLE = args.includes('--handle') ? arg('--handle').split(',').map(Number) : null;   // blue's and red's ball handling (every build has 75 else)
const GAME = (size, SET, TS, off) => `(() => {
  ${TS.applyJs(SET)} P.explore = 0; P.oppIQ = 100;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  ${HANDLE ? `for (const p of players) if (p.kit && p.kit.off) p.kit.off.rateHandle = p.team === H1.team ? ${HANDLE[0]} : ${HANDLE[1]}; LENT.off = LENT.off && { ...LENT.off, rateHandle: ${HANDLE[0]} }; P.rateHandle = CTX.att.kit.off.rateHandle;` : ''}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, r2 = v => v == null ? null : +v.toFixed(2), r3 = v => v == null ? null : +v.toFixed(3);
  const PK = [], GO = [], LOST = [], STL = [], OPEN = {}, PREV = {}, X = { drib: 0, near: 0, prot: 0, touches: 0, fast: 0, ends: {}, by: {} }; let NOW = null;
  // ---- the man, from the outside ----
  const at = p => { const q = fivePos(p), o = p === CTX.att ? pl : p === CTX.dfn ? def : p === CTX.off ? mate : p.h, s = bodySize(p); return { x: q.x, z: q.z, fy: fiveHigh(p), yaw: o.yaw, h: s.h, ws: s.ws }; };
  const arm = (B, k, n) => { const c = Math.cos(B.yaw), s = Math.sin(B.yaw), rx = -c, rz = s, sg = n === 'r' ? 1 : -1, w = 0.12 * B.h * sg, S = { x: B.x + rx * w, y: B.fy + 0.82 * B.h - (k ? k.low : 0), z: B.z + rz * w }, h = k && k[n];
    return { S, H: h ? { x: B.x + rx * h.s + s * h.f, y: B.fy + h.y, z: B.z + rz * h.s + c * h.f } : null, len: Math.max(0.3, 0.5 * B.h + 0.79 * B.ws - 0.82 * B.h) }; };
  // m from the skin of the ball to the hand (wrist to finger tips along the arm; the palm is H); drawn: the same for the hand as the picture blends it in (w)
  const gapOf = (B, k, n, b, w) => { const A = arm(B, k, n); let H = A.H; if (${off} > 0) { const x = H.x - b.x, y = H.y - b.y, z = H.z - b.z, l = Math.hypot(x, y, z) || 1, f = ${off} / l; H = { x: H.x + x * f, y: H.y + y * f, z: H.z + z * f }; } if (w != null && w < 1) { const R = { x: A.S.x, y: A.S.y - 0.97 * A.len, z: A.S.z }; H = { x: R.x + (H.x - R.x) * w, y: R.y + (H.y - R.y) * w, z: R.z + (H.z - R.z) * w }; }
    const d = { x: H.x - A.S.x, y: H.y - A.S.y, z: H.z - A.S.z }, l = Math.hypot(d.x, d.y, d.z) || 1e-6, u = 0.054 * B.h / l, e = f => ({ x: H.x + d.x * f, y: H.y + d.y * f, z: H.z + d.z * f }); const a = e(-u), z = e(u), D2 = (z.x - a.x) ** 2 + (z.y - a.y) ** 2 + (z.z - a.z) ** 2 || 1e-9, t = Math.max(0, Math.min(1, ((b.x - a.x) * (z.x - a.x) + (b.y - a.y) * (z.y - a.y) + (b.z - a.z) * (z.z - a.z)) / D2)), C = { x: a.x + (z.x - a.x) * t, y: a.y + (z.y - a.y) * t, z: a.z + (z.z - a.z) * t };
    return { gap: Math.hypot(b.x - C.x, b.y - C.y, b.z - C.z) - P.ballRadius, arm: l, len: A.len, S: A.S, H, C }; };
  // where he is: how far round from the ball, seen from the dribbler (0: in front of the ball, 180: the far side of his body), and round from the way the dribbler faces
  const side = p => { const q = playerBody.translation(), t = fivePos(p), b = ballBody.translation(), a = Math.atan2(t.x - q.x, t.z - q.z), w = v => Math.abs(Math.atan2(Math.sin(v), Math.cos(v))) * 180 / Math.PI; return { d: r2(Math.hypot(t.x - q.x, t.z - q.z)), db: r2(Math.hypot(t.x - b.x, t.z - b.z)), round: Math.round(w(a - Math.atan2(b.x - q.x, b.z - q.z))), face: Math.round(w(a - pl.yaw)) }; };
  const look = p => { const t = fivePos(p), b = ballBody.translation(); return { t: r2(simTime), who: p.id, me: CTX.att.id, hnd: P.rateHandle, bound: p === CTX.dfn, ...side(p), prot: stance.mode === 'protect', shield: !!pokeGuard(t.x, t.z, b).shielded, move: ctl.move ? ctl.move.type : '', held: ctl.phase === 'hand', y: r2(b.y), v: r2(Math.hypot(pl.vx, pl.vz)), hit: !!ctl.hit }; };
  const swiping = p => p === CTX.dfn && simTime < (def.swipeUntil ?? -1);
  let forced = null;
  const sp0 = stepPoke; stepPoke = (dt, t, sh, man) => {
    const p = NOW = man || CTX.dfn, dd = man ? man.d.def : def, live = ctl.state === 'dribble', cd0 = dd.pokeCd, sw = swiping(p), r = sp0(dt, t, sh, man), k = dd.pk; NOW = null;
    if (!(P.pokeHand > 0)) return r;
    if (k) { const L = PREV[p.id], B = at(p); if (L && L.k === k && simTime - L.t < 0.02) for (const n of ['r', 'l']) X.fast = Math.max(X.fast, Math.hypot(k[n].s - L[n].s, k[n].f - L[n].f, k[n].y - L[n].y) / dt / (P.dunkHandSpeed * B.h / 1.9)); PREV[p.id] = { t: simTime, k, r: { ...k.r }, l: { ...k.l } }; }
    let o = OPEN[p.id]; const go = k && k.go;
    if (go) { if (!o) { o = OPEN[p.id] = { ...look(p), hand0: stance.hand, sw, min: 9, moved: false, end: null, n: 0 }; GO.push(o); } o.last = simTime; o.n++; if (sw) o.sw = true; o.min = Math.min(o.min, gapOf(at(p), k, k.go, ballBody.translation()).gap); if (stance.hand !== o.hand0 || (ctl.move && !o.move)) o.moved = true; o.why = null; if (k.out > simTime) { o.end = 'held on'; delete OPEN[p.id]; } }
    else if (o) { if (!o.why) { const b = ballBody.translation(), q = fivePos(p); o.why = !live || ctl.state !== 'dribble' ? 'left' : sh || ctl.pending || pl.finGather ? 'he goes up' : pokeGuard(q.x, q.z, b).shielded ? 'his body came between' : stance.hand !== o.hand0 || ctl.move ? 'hand changed' : 'the ball or he went another way'; } }
    return r; };
  const closeGo = () => { for (const id in OPEN) { const o = OPEN[id]; if (simTime - o.last > 0.1 || ctl.state !== 'dribble') { o.end = o.end || (ctl.state !== 'dribble' && !(o.why && o.why !== 'left') ? 'the dribble ended: ' + left : o.why); o.dur = r2(o.last - o.t); o.min = r3(o.min); delete OPEN[id]; } } };
  // ---- what ends a dribble, and who has the ball then ----
  let left = '', cause = 'none', L = null, ls = null;
  const kl0 = knockLoose; knockLoose = function (v, why, off) {
    const drb = ctl.state === 'dribble', me = CTX.att, poke = why === 'defender poke', c = poke ? 'poke' : /in the gather/.test(why) ? 'a hand, in the gather of a dunk' : /body/.test(why) ? 'off a body' : why; let rec = null;
    if (poke && drb) { const p = NOW, dd = p === CTX.dfn ? def : p.d.def, k = dd.pk, b = ballBody.translation(), B = at(p); rec = { ...look(p), sw: swiping(p), gap: null };
      if (P.pokeHand > 0 && k) { const n = k.go || 'r', g = gapOf(B, k, n, b), g2 = gapOf(B, k, n, b, k['w' + n]), o = OPEN[p.id], men = players.filter(q => q !== p && playerOn(q));
        Object.assign(rec, { gap: r3(g.gap), drawn: r3(g2.gap), w: r2(k['w' + n]), palm: r3(Math.hypot(b.x - g.H.x, b.y - g.H.y, b.z - g.H.z) - P.ballRadius), arm: r2(g.arm / g.len), low: r2(k.low), out: o ? r2(simTime - o.t) : 0, thru: men.some(q => { const t = fivePos(q); return offSegDist(t.x, t.z, g.S.x, g.S.z, g.C.x, g.C.z) < 0.3 - 1e-6; }), behind: (b.x - B.x) * Math.sin(B.yaw) + (b.z - B.z) * Math.cos(B.yaw) < -P.reachBehind - 1e-6 });
        if (o) { o.end = 'poked'; o.dur = r2(simTime - o.t); o.min = r3(Math.min(o.min, g.gap)); delete OPEN[p.id]; } }
      else { const S = ['r', 'l'].map(n => arm(B, null, n)); rec.over = r2(Math.min(...S.map(a => Math.hypot(b.x - a.S.x, b.y - a.S.y, b.z - a.S.z) - a.len - P.ballRadius))); }   // off: m the ball is beyond a straight arm as he stands
      PK.push(rec); }
    left = c; const r = kl0.apply(this, arguments);
    if (rec) { const b = ballBody.translation(), v = ballBody.linvel(), p = NOW, t = fivePos(p), q = playerBody.translation(), w = fiveVel(p), f = (o, ox, oz) => { const x = o.x - b.x, z = o.z - b.z, l = Math.hypot(x, z) || 1; return r2(((v.x - ox) * x + (v.z - oz) * z) / l); }, o = p === CTX.dfn ? def : p.h;   // how the ball leaves: m/s toward the man who poked it, toward the dribbler (each from where he goes), up; how far in front of the man it was
      Object.assign(rec, { toMan: f(t, w.vx || 0, w.vz || 0), toDrib: f(q, pl.vx, pl.vz), up: r2(v.y), vm: r2(Math.hypot(w.vx || 0, w.vz || 0)), fwd: r3((b.x - t.x) * Math.sin(o.yaw) + (b.z - t.z) * Math.cos(o.yaw)) }); }
    if (r && (drb || /in the gather/.test(why))) { cause = c; L = { c, me, t: simTime, by: poke ? PK[PK.length - 1].who : null }; LOST.push(L); if (rec) L.rec = rec; }
    return r; };
  const ss0 = setState; setState = function (a, w) { if (a !== ctl.state) { if (ctl.state === 'dribble') { const k = String(w || '').replace(/[0-9.]+/g, '#').slice(0, 60); if (a !== 'free' || !/knocked loose/.test(w || '')) left = a === 'held' ? 'picked up' : k; X.ends[a + ': ' + k] = (X.ends[a + ': ' + k] || 0) + 1; } if (a === 'free' && !/knocked loose/.test(w || '')) cause = 'other: ' + String(w || ''); } return ss0.apply(this, arguments); };
  const stl = () => rules.box.home.stl + rules.box.away.stl; let s0 = stl(), hit0 = null;
  while (rules.phase !== 'over' && simTime < 2400) {
    D.play(1, pad); closeGo();
    const s1 = stl(); if (s1 !== s0) { s0 = s1; STL.push(cause); }
    if (ctl.hit && ctl.hit !== hit0) { hit0 = ctl.hit; X.touches++; }
    if (L) { let w = null; if (ctl.state !== 'free') { const q = ctl.state === 'mate' ? CTX.off : CTX.att; w = q === L.me ? 'himself' : q.team === L.me.team ? 'a team-mate' : q.id === L.by ? 'the man who poked it' : 'another of the others'; } else if (rules.phase !== 'live' || rules.inbound || simTime - L.t > 8) w = 'dead'; if (w) { L.w = w; L.s = r2(simTime - L.t); L = null; } }
    if (ctl.state === 'dribble' && rules.phase === 'live') { X.drib++; X.by[P.rateHandle] = (X.by[P.rateHandle] || 0) + 1; if (stance.mode === 'protect') X.prot++; const q = playerBody.translation(); if (players.some(p => p.team !== CTX.att.team && playerOn(p) && Math.hypot(fivePos(p).x - q.x, fivePos(p).z - q.z) < 1.5)) X.near++; }
  }
  const lg = window.__log.lines(), B = {}; for (const k of ['poss', 'pts', 'stl', 'tov', 'tovOut', 'tovSteal', 'tovClock', 'tovViol', 'tovFoul', 'fga', 'fgm', 'tpa']) B[k] = (rules.box.home[k] || 0) + (rules.box.away[k] || 0);
  for (const o of GO) delete o.last;
  return JSON.stringify({ end: rules.phase, secs: r2(simTime), box: B, PK, GO, LOST: LOST.map(o => ({ c: o.c, w: o.w || 'dead', s: o.s, me: o.me.id })), STL, X, reach: lg.filter(l => /reaches for the ball/.test(l)).length, landed: lg.filter(l => /landed a poke/.test(l)).length }); })()`;
async function one(off = 0) {
  const { createContext } = require('../sim/context'), TS = require('./test-settings'), size = +arg('--size', 5), seed = +arg('--seed', 71), SET = TS.fromArgs(args).settings;
  const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: +arg('--minutes', 10) } });
  return { size, seed, on: SET && SET.pokeHand === 0 ? 0 : 1, ...JSON.parse(g.run(GAME(size, SET, TS, off))) };
}
function sum(file) {
  const G = fs.readFileSync(file, 'utf8').split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l)), say = s => console.log(s), mean = v => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, sd = v => { const m = mean(v); return v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) : 0; };
  const f = x => isNaN(x) ? '-' : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2), md = (v, q = 0.5) => { const w = v.filter(x => x != null).sort((a, b) => a - b); return w.length ? w[Math.min(w.length - 1, Math.floor(w.length * q))] : '-'; }, pc = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-', tally = v => { const c = {}; for (const x of v) c[x] = (c[x] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  for (const size of [5, 2, 1]) {
    const by = on => G.filter(g => g.size === size && g.on === on).sort((a, b) => a.seed - b.seed), A0 = by(0), A1 = by(1), seeds = A0.map(g => g.seed).filter(s => A1.some(g => g.seed === s)); if (!A1.length) continue;
    const P0 = A0.filter(g => seeds.includes(g.seed)), P1 = A1.filter(g => seeds.includes(g.seed)), n = seeds.length;
    say(`\n## ${size}v${size}: seeds ${seeds.join(', ')}: ${n} games off, ${n} on; not played to the end: ${[...P0, ...P1].filter(g => g.end !== 'over').length}`);
    const K = P1.flatMap(g => g.PK), K0 = P0.flatMap(g => g.PK), at = K.filter(o => o.gap !== null && o.gap <= 0.021);
    say(`Line 1. On: pokes ${K.length}, a hand at the ball ${at.length}, without ${K.length - at.length}; furthest skin to hand ${Math.max(...K.map(o => o.gap ?? 9))} m, deepest in the ball ${-Math.min(0, ...K.map(o => o.gap ?? 0))} m (median ${md(K.map(o => o.gap))}); drawn hand within 2 cm ${K.filter(o => o.drawn <= 0.021).length}, off by median ${md(K.filter(o => o.drawn > 0.021).map(o => o.drawn))} most ${Math.max(...K.map(o => o.drawn ?? 0))} m (not all the way up yet: w < 1 in ${K.filter(o => o.w < 1).length}); arm longer than it is ${K.filter(o => o.arm > 1.001).length}; ball behind him ${K.filter(o => o.behind).length}; arm through a body ${K.filter(o => o.thru).length}; his body between ${K.filter(o => o.shield).length}; fastest hand ${(100 * Math.max(...P1.map(g => g.X.fast))).toFixed(1)}%`);
    say(`  the ball from his middle ${md(K.map(o => o.db))} m (${Math.min(...K.map(o => o.db))} to ${Math.max(...K.map(o => o.db))}), ${md(K.map(o => o.y))} m up; hand out ${md(K.map(o => o.out))} s (${md(K.map(o => o.out), 0.1)} to ${md(K.map(o => o.out), 0.9)}); bent for it ${K.filter(o => o.low > 0.02).length}; chosen reach ${K.filter(o => o.sw).length}; not his own guard ${K.filter(o => !o.bound).length}; in the dribbler's hand ${K.filter(o => o.held).length}; he protects ${K.filter(o => o.prot).length}; in a move ${K.filter(o => o.move).length}; after it came off a body ${K.filter(o => o.hit).length}`);
    say(`  Off: pokes ${K0.length}; the ball further than a straight arm as he stands ${K0.filter(o => o.over > 0).length}; he protects ${K0.filter(o => o.prot).length}; in a move ${K0.filter(o => o.move).length}; not his own guard ${K0.filter(o => !o.bound).length}; from the ball ${md(K0.map(o => o.db))} m`);
    const GOs = P1.flatMap(g => g.GO), got = v => v.filter(o => o.end === 'poked').length, row = (t, v) => say(`| ${t} | ${v.length} | ${got(v)} | ${pc(got(v), v.length)} |`);
    say(`Line 2. Hands that went ${GOs.length}, a game ${f(mean(P1.map(g => g.GO.length)))} ± ${f(sd(P1.map(g => g.GO.length)))}; got there ${got(GOs)} (${pc(got(GOs), GOs.length)}); a game ${P1.map(g => got(g.GO) + '/' + g.GO.length).join(', ')}\n| | went | got there | |\n|---|---|---|---|`);
    for (const [a, b] of [[0, 45], [45, 90], [90, 181]]) row(`he stands ${a} to ${Math.min(180, b)} deg round from the ball`, GOs.filter(o => o.round >= a && o.round < b));
    for (const [a, b] of [[0, 45], [45, 120], [120, 181]]) row(`${a} to ${Math.min(180, b)} deg from the way the dribbler faces`, GOs.filter(o => o.face >= a && o.face < b));
    for (const [a, b] of [[0, 0.7], [0.7, 1], [1, 1.3], [1.3, 9]]) row(`${a} to ${b} m from the ball`, GOs.filter(o => o.db >= a && o.db < b));
    for (const h of [...new Set(GOs.map(o => o.hnd))].sort((a, b) => a - b)) row('dribbler\'s handling ' + h, GOs.filter(o => o.hnd === h));
    for (const h of [...new Set(GOs.map(o => o.me))].sort()) row('dribbler ' + h, GOs.filter(o => o.me === h));
    row('he protects (L2)', GOs.filter(o => o.prot)); row('he does not', GOs.filter(o => !o.prot)); row('in a move', GOs.filter(o => o.move)); row('the ball changed hands or a move began meanwhile', GOs.filter(o => o.moved)); row('neither', GOs.filter(o => !o.move && !o.moved));
    row('dribbler under 1 m/s', GOs.filter(o => o.v < 1)); row('1 to 3', GOs.filter(o => o.v >= 1 && o.v < 3)); row('3 and up', GOs.filter(o => o.v >= 3)); row('a reach the bot chose', GOs.filter(o => o.sw)); row('by itself', GOs.filter(o => !o.sw)); row('his own guard', GOs.filter(o => o.bound)); row('another man', GOs.filter(o => !o.bound));
    say(`  how the others ended: ${tally(GOs.filter(o => o.end !== 'poked').map(o => o.end)).slice(0, 14).map(e => e.join(' ')).join('; ')}`);
    say(`  nearest the hand came to the ball when it did not get there: median ${md(GOs.filter(o => o.end !== 'poked').map(o => o.min))} m, under 5 cm ${GOs.filter(o => o.end !== 'poked' && o.min < 0.05).length}, over 30 cm ${GOs.filter(o => o.end !== 'poked' && o.min > 0.3).length}; out for median ${md(GOs.filter(o => o.end !== 'poked').map(o => o.dur))} s, one or two steps only ${GOs.filter(o => o.end !== 'poked' && o.n <= 2).length}`);
    if (!n) continue;
    const lc = (c, w) => g => g.LOST.filter(o => (!c || o.c === c) && (!w || w.includes(o.w))).length, OT = ['the man who poked it', 'another of the others'], M = {
      steals: g => g.box.stl, '- of them after a poke': g => g.STL.filter(c => c === 'poke').length, '- after it came off a body': g => g.STL.filter(c => c === 'off a body').length, '- a hand in the gather of a dunk': g => g.STL.filter(c => /gather/.test(c)).length, '- anything else (passes, loose balls)': g => g.STL.filter(c => !/^poke$|off a body|gather/.test(c)).length,
      'dribbles lost, all': g => g.LOST.length, '- poked': lc('poke'), '- off a body': lc('off a body'), 'poked: then himself': lc('poke', ['himself']), 'poked: a team-mate': lc('poke', ['a team-mate']), 'poked: the man who poked it': lc('poke', [OT[0]]), 'poked: another of the others': lc('poke', [OT[1]]), 'poked: dead': lc('poke', ['dead']), 'off a body: himself or a team-mate': lc('off a body', ['himself', 'a team-mate']), 'off a body: the others': lc('off a body', OT), 'off a body: dead': lc('off a body', ['dead']),
      turnovers: g => g.box.tov, '- stolen': g => g.box.tovSteal, '- out of bounds': g => g.box.tovOut, '- shot clock': g => g.box.tovClock, '- violations': g => g.box.tovViol, possessions: g => g.box.poss, 'points a possession': g => g.box.pts / g.box.poss, 'shots': g => g.box.fga, 'bounces that met a body': g => g.X.touches, 'reaches a bot chose': g => g.reach, 'dribbling, s': g => g.X.drib / 120, 'a man within 1.5 m, s': g => g.X.near / 120, 'protecting, s': g => g.X.prot / 120 };
    say(`Line 3. A game, mean ± sd over ${n} games\n| | off | on | change | on - off, pair by pair | on higher in |\n|---|---|---|---|---|---|`);
    for (const k in M) { const a = P0.map(M[k]), b = P1.map(M[k]), d = b.map((x, i) => x - a[i]), c = (mean(b) - mean(a)) / mean(a); say(`| ${k} | ${f(mean(a))} ± ${f(sd(a))} | ${f(mean(b))} ± ${f(sd(b))} | ${isFinite(c) ? (c > 0 ? '+' : '') + (100 * c).toFixed(0) + '%' : '-'} | ${f(mean(d))} ± ${f(sd(d) / Math.sqrt(n))} (se) | ${d.filter(x => x > 0).length} of ${n} |`); }
    const t = S => md(S.flatMap(g => g.LOST.filter(o => o.c === 'poke').map(o => o.s))); say(`  s till somebody has a poked ball: off ${t(P0)}, on ${t(P1)}`);
    say(`  steals by cause, all: off ${tally(P0.flatMap(g => g.STL)).map(e => e.join(' ')).join('; ')} | on ${tally(P1.flatMap(g => g.STL)).map(e => e.join(' ')).join('; ')}`);
  }
}
if (args.includes('--sum')) sum(arg('--sum'));
else (async () => { if (args.includes('--judge')) { for (const o of [0, 0.1]) { const r = await one(o); console.log(`hand moved ${o} m: pokes ${r.PK.length}, without a hand at the ball ${r.PK.filter(p => !(p.gap <= 0.021)).length}`); } return; } console.log(JSON.stringify(await one())); })();
