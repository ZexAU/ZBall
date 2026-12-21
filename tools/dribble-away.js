// dribble-away.js (M159, P.dribbleAway): does a bot see that his next bounce would meet a man, and what does he do then?
//
//   node tools/dribble-away.js [--list]                                      staged: CJ's case and the others, off and on; exit 1 when one is not as it has to be
//   node tools/dribble-away.js --games [--size 5|2|1] [--seeds 1-2] [--minutes 10] [--set dribbleAway=0]    bot games: each push by what he saw, what he did, and whether the ball met a man
//   node tools/dribble-away.js --games --fit --set dribbleAway=0              and how often a bounce he sees so much clear of a man meets one (BOUNCE_MEETS), and is lost then (BOUNCE_LOST)
//
// A push: each time the ball comes back to the hand. What he saw: the least gap between the ball and a man's body till it is back in a hand, the way he meant to go: would meet (none), close (under 0.3 m), clear.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings, FIT = args.includes('--fit');
const WATCH = `
  const R = { push: [], fit: [], turn: 0, swap: 0, touches: 0, lost: 0 }; let cur = null, ways = [], hands = [], on = null, hs = 0, asks = [];
  const a0 = Bot.prototype.away; Bot.prototype.away = function (V, out) {
    const ask0 = this.ask, r = a0.call(this, V, out), live = ctl.state === 'dribble' && !ctl.pending && !ctl.hit && pl.grounded && !pl.finGather && !rules.inbound && def.on && this.choice && /^(drive|attack|reset)$/.test(this.choice.k) && !out.shoot && !out.pass && !(out.rs && out.rs.m);
    const beat = CTX.att.id + '|' + ctl.pushes + '|' + ctl.phase + ctl.bounced; if (!live || (ctl.phase !== 'hand' && !ctl.bounced) || on === beat) return r; on = beat;
    const w = o => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), k = Math.hypot(o.x, o.y), x = -fz * o.x + fx * o.y, z = fx * o.x + fz * o.y, l = Math.hypot(x, z) || 1; return { x: k > 0.02 ? x / l : V.ux, z: k > 0.02 ? z / l : V.uz, k: Math.min(1, k), sprint: !!o.sprint, protect: !!o.protect }; };
    const m = w(out), g = w(r), E = this.aheadOf(V, m); if (!E) return r; const A = this.ask, did = this.way && this.way.o ? this.way.o.how : 'went on';
    if (E.by) { const o = { g: +E.gap.toFixed(3), t0: simTime, end: simTime + E.t, met: 0, who: CTX.att.id }; asks.push(o); R.fit.push(o); } if (ctl.phase !== 'hand') return r;
    const p = players.find(q => q.id === E.by), t = p && fivePos(p), yaw = p && fiveVel(p).yaw, fx = V.p.x - (t ? t.x : 0), fz = V.p.z - (t ? t.z : 0), fl = Math.hypot(fx, fz) || 1;
    cur = { who: CTX.att.id, gap: E.gap, did, met: 0, lost: 0, k: this.choice.k, mode: stance.mode, d: +(t ? fl : 99).toFixed(2), facing: !!t && yaw !== undefined && (Math.sin(yaw) * fx + Math.cos(yaw) * fz) / fl > 0.8 && (Math.sin(pl.yaw) * -fx + Math.cos(pl.yaw) * -fz) / fl > 0.8, ahead: +(t ? (Math.sin(pl.yaw) * -fx + Math.cos(pl.yaw) * -fz) / fl : 0).toFixed(2) };
    R.push.push(cur);
    const now = simTime, dir = Math.atan2(g.z, g.x); if (g.k > 0.3) { ways.push({ t: now, dir }); while (ways[0].t < now - 1) ways.shift(); const far = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > 1.6, n = ways.length; let seen = false; for (let i = 0; i < n - 2 && !seen; i++) for (let j = i + 1; j < n - 1; j++) if (far(ways[i].dir, ways[j].dir) && far(ways[j].dir, dir) && !far(ways[i].dir, dir)) { seen = true; break; } if (seen) { R.turn++; ways = []; } }
    return r; };
  let hit0 = null, wasD = false; const kl = knockLoose; knockLoose = (v, w, d) => { if (/^off/.test(w)) { R.lost++; if (cur) cur.lost = 1; } return kl(v, w, d); };
  const watch = () => {
    if (ctl.hit && ctl.hit !== hit0) { hit0 = ctl.hit; R.touches++; if (cur && cur.who === CTX.att.id) cur.met = 1; for (const a of asks) if (a.who === CTX.att.id && simTime <= a.end) a.met = 1; }
    while (asks.length && asks[0].end < simTime) asks.shift();
    if (ctl.state !== 'dribble') { cur = null; hs = 0; ways = []; hands = []; } else { if (hs && stance.hand !== hs) { if (cur && !cur.met && cur.did !== 'went on') cur.did = 'the other hand'; hands.push(simTime); while (hands[0] < simTime - 1) hands.shift(); if (hands.length > 1) { R.swap++; hands = []; } } hs = stance.hand; }
  };`;
const GAME = size => `(() => { ${TS.applyJs(SET)} P.oppIQ = 100;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const p of players) if (p.bot) p.bot.iqSpec = 100; __reseed(); ${WATCH}
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, T = { drib: 0, still: 0, poke: 0, pass: 0, because: 0 }, s0 = setState; setState = (a, w) => { if (ctl.state === 'dribble' && /poke/.test(w || '')) T.poke++; if (/pass/.test(w || '') && a === 'free') { T.pass++; const b = CTX.att.bot; if (ctl.state === 'dribble' && b && b.opts && b.opts.some(o => o.f.body)) T.because++; } return s0(a, w); };
  while (rules.phase !== 'over' && simTime < ${+arg('--secs', 2400)}) { D.play(1, pad); watch(); if (ctl.state === 'dribble') { T.drib++; if (Math.hypot(pl.vx, pl.vz) < 0.5) T.still++; } }
  const B = rules.box, s = k => (B.home[k] || 0) + (B.away[k] || 0); return { ...R, T, poss: s('poss'), pts: s('pts'), tov: s('tov'), stl: s('stl') }; })()`;
const pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
async function games() {
  const size = +arg('--size', 5), [a, z = a] = arg('--seeds', '1-2').split('-').map(Number), S = { push: [], fit: [] }, N = {}; let n = 0;
  for (let s = a; s <= z; s++) { const g = await createContext({ seed: s, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: +arg('--minutes', 10) } }), R = g.run(GAME(size)); n++; for (const p of R.push) S.push.push(p); for (const e of R.fit) S.fit.push(e); for (const k of ['turn', 'swap', 'touches', 'lost', 'poss', 'pts', 'tov', 'stl']) N[k] = (N[k] || 0) + R[k]; for (const k in R.T) N[k] = (N[k] || 0) + R.T[k]; }
  console.log(`${size}v${size}, seeds ${a}-${z}, ${JSON.stringify(SET)}: touches ${N.touches}, lost off a body ${N.lost}, poked ${N.poke}, turnovers ${N.tov}, possessions ${N.poss}, points each ${(N.pts / N.poss).toFixed(2)}, passes ${N.pass} (${N.because} out of a dribble with a man in its way); hand changed twice within 1 s ${N.swap}, way and back within 1 s ${N.turn}; standing ${pc(N.still, N.drib)} of ${(N.drib / 120).toFixed(0)} s of dribbling`);
  const G = { 'would meet': p => p.gap <= 0, close: p => p.gap > 0 && p.gap < 0.3, clear: p => p.gap >= 0.3 }, line = v => `${v.length} pushes, ${v.filter(p => p.met).length} met a man (${pc(v.filter(p => p.met).length, v.length)}), ${v.filter(p => p.lost).length} lost`;
  for (const k in G) { const v = S.push.filter(G[k]); console.log(`  ${k}: ${line(v)}`); if (k !== 'clear') for (const d of ['went on', 'the other hand', 'body between', 'another way', 'slower']) { const u = v.filter(p => p.did === d); if (u.length) console.log(`      ${d}: ${line(u)}`); } }
  console.log(`  a man square in front, both facing: ${line(S.push.filter(p => p.facing && p.d < 1.5))}`);
  if (args.includes('--why')) for (const p of S.push.filter(p => p.met).slice(0, 60)) console.log('    ' + JSON.stringify(p));
  if (FIT) {                                             // a logistic line through them (Newton), and the share that met by the gap he saw
    const F = S.fit.filter(f => f.g < 3); let a = 0, b = 1; for (let k = 0; k < 30; k++) { let g0 = 0, g1 = 0, h0 = 0, h1 = 0, h2 = 0; for (const f of F) { const x = -f.g, p = 1 / (1 + Math.exp(-(a + b * x))), w = p * (1 - p); g0 += f.met - p; g1 += (f.met - p) * x; h0 += w; h1 += w * x; h2 += w * x * x; } const D = h0 * h2 - h1 * h1; a += (h2 * g0 - h1 * g1) / D; b += (h0 * g1 - h1 * g0) / D; }
    for (const [x, y] of [[-1, -0.2], [-0.2, 0], [0, 0.2], [0.2, 0.4], [0.4, 0.7], [0.7, 1.2], [1.2, 3]]) { const v = F.filter(f => f.g >= x && f.g < y); console.log(`  saw ${x} to ${y} m: met ${pc(v.filter(f => f.met).length, v.length)} of ${v.length}; the line says ${pc(v.reduce((s, f) => s + 1 / (1 + Math.exp(-(a - b * f.g))), 0), v.length)}`); }
    console.log('  misfit per look ' + (F.reduce((s, f) => { const q = 1 / (1 + Math.exp(-(a - b * f.g))); return s - Math.log(f.met ? q : 1 - q); }, 0) / F.length).toFixed(4));
    console.log(`  BOUNCE_MEETS [${a.toFixed(2)}, ${b.toFixed(2)}]; a ball that met a man was lost: ${pc(N.lost, N.touches)} of ${N.touches}`);
  }
}
// Staged: a bot has the ball at mid floor, and what he means to do is set (stand there dribbling, or a way to go); everything else is his. man: 'person' stands where he is put, 'bot' guards him as bots do.
const STAGE = c => `(() => { ${TS.applyJs(SET)} const C = ${JSON.stringify(c)}; P.dribbleAway = C.on; ${WATCH}
  P.shotClock = 0; P.closeGuard = 0; P.defPokeReach = 0; P.oppIQ = 100; P.oppBot = C.man === 'bot'; P.defJumps = 'never'; if (C.two) teamSizeSet(2); defSetOn(true, true);
  const D = window.__demo, NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, bot = new Bot({ name: 'Bot', iq: 100 }), out = [];
  const put = (x, z) => { defBody.setTranslation({ x, y: defBody.translation().y, z }, true); defBody.setNextKinematicTranslation({ x, y: defBody.translation().y, z }); def.vx = def.vz = 0; };
  let hold = null, help = null; const sd = stepDefender; stepDefender = dt => { sd(dt); if (hold) { put(hold.x, hold.z); def.yaw = hold.yaw; } if (help && CTX.help) Object.assign(CTX.help.h, { x: help.x, z: help.z, vx: 0, vz: 0 }); if (C.two && help) Object.assign(mate, { x: help.mx, z: help.mz, vx: 0, vz: 0 }); };
  D.rulesStart(); rules.inbound = null; for (let i = 0; i < 5; i++) D.play(1, NO); hold = { x: 13, z: 7, yaw: 0 }; if (C.two) help = { x: 13, z: -7, mx: 3, mz: 5 };
  playerBody.setTranslation({ x: 4, y: playerBody.translation().y, z: 0 }, true); pl.vx = pl.vz = 0; ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live';
  const st = (x, z, k) => botStick(x, z, k), H = () => attacks(roles.pl); for (let i = 0; i < 110 + C.n * 4; i++) D.play(1, { ...NO, ...st(0, 1, i < 50 ? 0.9 : 0) }); if (ctl.state !== 'dribble') return { bad: ctl.state };
  stance.hand = 1; for (let i = 0; i < 140; i++) D.play(1, NO);
  const p = playerBody.translation(), h = H(), l = Math.hypot(h.x - p.x, h.z - p.z), u = { x: (h.x - p.x) / l, z: (h.z - p.z) / l }, r = { x: -u.z, z: u.x }, at = (f, s) => ({ x: p.x + u.x * f + r.x * s, z: p.z + u.z * f + r.z * s }), off = (C.n % 5 - 2) * 0.12;   // u: to the rim, r: his right
  const m = at(C.f, C.s + (C.s ? 0 : off)); hold = C.man === 'bot' ? null : { ...m, yaw: Math.atan2(-u.x, -u.z) }; put(m.x, m.z); def.yaw = Math.atan2(-u.x, -u.z); if (C.two) { const a = at(C.f, -C.s), b = at(1, -5); help = { x: a.x, z: a.z, mx: b.x, mz: b.z }; }
  const go = C.go ? { x: u.x * C.go[0] + r.x * C.go[1], z: u.z * C.go[0] + r.z * C.go[1] } : null; NEWS.floor.length = 0;
  if (!C.free) { bot.decide = function () { this.choice = { k: 'attack', s: 1, f: {} }; }; bot.act = function (V) { const t = go || { x: 0, z: 0 }; this.spot = go ? { x: p.x + go.x * 5, z: p.z + go.z * 5 } : { x: p.x, z: p.z }; return { ...BOT_NEUTRAL, ...(go ? st(t.x, t.z, C.k || 1) : {}), sprint: false }; }; }
  bot.thinkT = 0; bot.choice = { k: 'attack', s: 1, f: {} }; for (let i = 0; i < 66; i++) { newsStep(); D.play(1, NO); }   // he has seen them there
  const n0 = ctl.pushes, f0 = ctl.phase; let last = null, sw = false, h0 = stance.hand, pass = false, prot = 0, k = 0, best = null, top = true, opts = null;
  for (; k < C.secs * P.hz && ctl.state === 'dribble' && ctl.pushes - n0 < C.push; k++) { const o = bot.offence(); if (o.pass || o.lob) pass = true; if (bot.ask && bot.ask !== last) { last = bot.ask; if (last.all) { const v = [{ how: 'went on', s: last.went, x: last.meant.x, z: last.meant.z, k: last.meant.k, gap: last.meant.E.gap }, ...last.all.map(w => ({ how: bot.wayName(last.meant, w), s: w.s, x: w.x, z: w.z, k: w.k, p: w.protect, gap: w.E.gap }))].sort((a, b) => b.s - a.s), got = last.pick ? last.pick.s : last.went; if (got < v[0].s - bot.k.hysteresis - 1e-9) top = false; if (!best && last.pick) best = { how: last.pick.how, v: v.slice(0, 5).concat(v.filter(w => w.how === 'went on')).map(w => w.how + ' ' + w.s.toFixed(2) + ' (' + w.gap.toFixed(2) + ' m)') }; } } if (o.protect) prot++; if (bot.opts) opts = bot.opts.map(q => q.k + ' ' + q.s.toFixed(2) + (q.f.body ? ' (bodies ' + q.f.body.toFixed(2) + ')' : '')); D.play(1, o); watch(); if (stance.hand !== h0) sw = true; }
  const q = playerBody.translation(), way = [(q.x - p.x) * u.x + (q.z - p.z) * u.z, (q.x - p.x) * r.x + (q.z - p.z) * r.z].map(v => +v.toFixed(2));
  return { pushes: ctl.pushes > n0 ? ctl.pushes - n0 : Math.max(1, Math.round(k / P.hz * 1.7)), met: R.touches, lost: R.lost, sw, pass, prot: +(prot / P.hz).toFixed(2), way, top, best, opts, s: +(k / P.hz).toFixed(2) }; })()`;
async function staged() { const only = arg('--only', null);
  let cases = 0; const ok = [], run = async (c, n) => { const v = []; for (let i = 0; i < n; i++) { const g = await createContext({ seed: 1, logMax: 1e4, settings: { mateOn: !!c.two, defOn: true, rulesMode: 'half' } }); v.push(g.run(STAGE({ secs: 4, push: 4, ...c, n: i }))); } return v; };
  const sum = v => { const w = v.filter(o => !o.bad), did = {}; for (const o of w) { const k = o.pass ? 'the pass' : o.best ? (o.sw ? 'the other hand' : o.best.how) : 'went on'; did[k] = (did[k] || 0) + 1; } return { n: w.length, push: w.reduce((a, o) => a + o.pushes, 0), met: w.reduce((a, o) => a + o.met, 0), lost: w.reduce((a, o) => a + o.lost, 0), did, top: w.every(o => o.top), eg: w.find(o => o.best), w }; };
  const show = (n, a, b, good) => { if (!b.n && only !== null) return; if (good !== undefined) ok.push(!!good); console.log(`${good === undefined ? '    ' : good ? 'ok  ' : 'FAIL'} ${n}\n       off: ${a.met} met in ${a.push} dribbles, lost ${a.lost}.  on: ${b.met} in ${b.push}, lost ${b.lost}; ${JSON.stringify(b.did)}${b.top ? '' : '; NOT the one worth most'}`); if (b.eg) console.log('       e.g. ' + b.eg.best.v.join(', ')); if (args.includes('--list')) for (const o of args.includes('--list-off') ? a.w : b.w) console.log('         ' + JSON.stringify({ ...o, best: o.best && o.best.how })); };
  const both = async (c, n) => only !== null && +only !== cases++ ? [sum([]), sum([])] : [sum(await run({ ...c, on: 0 }, n)), sum(await run({ ...c, on: 1 }, n))];
  for (const man of ['person', 'bot']) {
    const who = man === 'bot' ? 'a bot guards him' : 'a person stands there';
    for (const [f, t] of [[0.7, 'close'], [1, 'a step off']]) { const [a, b] = await both({ man, f, s: 0, go: null }, 5); show(`square in front, ${t}, ${who}; he dribbles on the spot`, a, b, b.top && b.met <= a.met); }
    { const [a, b] = await both({ man, f: 1.6, s: 0, go: [1, 0], push: 3, secs: 2 }, 20); show(`square in front, ${who}; he goes at him`, a, b, b.top && (a.met ? b.met < a.met : !b.met)); }
  }
  { const [a, b] = await both({ man: 'person', f: 0.1, s: 1.05, go: [0, 1], k: 0.5, push: 3 }, 10); show('a man on his right, 1.05 m off (0.2 m from the ball), as he dribbles right', a, b, b.top && !b.did['went on'] && b.met <= a.met); }
  { const [a, b] = await both({ man: 'person', f: 0.1, s: 2, go: null, push: 4 }, 5); show('the same man 2 m off, he dribbles on the spot', a, b, b.did['went on'] === b.n); }
  for (const [k, t] of [[0.3, 'walks'], [0.5, 'goes at half a jog']]) { const [a, b] = await both({ man: 'person', f: 0.1, s: 2, go: [0, 1], k, push: 1 }, 5); show(`the same man 2 m off as he ${t} right, at him: his first dribble`, a, b, k < 0.5 ? b.did['went on'] === b.n : undefined); }   // at half a jog that bounce comes down beside him: shown, not judged
  { const [a, b] = await both({ man: 'person', two: true, f: 0.75, s: 0.5, free: true, push: 6, secs: 3 }, 10); show('two men, one each side, and a free team-mate; the choice is all his own', a, b, b.top); for (const o of b.w.slice(0, 3)) console.log('       his options: ' + (o.opts || []).join(', ')); }
  process.exitCode = ok.every(Boolean) ? 0 : 1;
}
(async () => { if (args.includes('--games')) return games(); await staged(); })();
