// check-m159.js (M162, the check of M159 `dribbleAway`): one bot game, everything M162's lines count, as one JSON line.
//
//   node tools/check-m159.js --size 5|2 --seed 11 [--set dribbleAway=0] [--minutes 10]        one game
//   node tools/check-m159.js --sum FILE.jsonl                                                  the tables, off against on, pair by pair
//
// Inside one game it watches the same things as mediator/checks/dribble-lost.js (body, poke, who has it next, lostFar, deadFar),
// tools/dribble-away.js (each push: what he saw, what he did, whether it met a man; swaps of hand and of way within 1 s), and more:
// where the man was at each push and at each touch, dribbles picked up and why, time to bring it over half way, how far up the floor
// a stretch of protecting gets him, passes and backing off with a man near. Everything here only reads the game (wrappers call through).
'use strict';
const fs = require('fs'), args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };

const GAME = (size, SET, TS, secs) => `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  P.oppIQ = 100; for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  // where a man is from the dribbler: front (his facing within 45 deg of the man), behind (over 120 deg), else side; facing: both square to each other (as dribble-away.js)
  const where = (p, f) => { const t = fivePos(p), y = fiveVel(p).yaw, q = playerBody.translation(), dx = t.x - q.x, dz = t.z - q.z, d = Math.hypot(dx, dz) || 1, ah = (Math.sin(pl.yaw) * dx + Math.cos(pl.yaw) * dz) / d, fc = y !== undefined && -(Math.sin(y) * dx + Math.cos(y) * dz) / d > 0.8 && ah > 0.8;
    return { d: +d.toFixed(2), ah: +ah.toFixed(2), pos: fc && d < 1.5 ? 'square, facing' : ah > 0.707 ? 'front' : ah < -0.5 ? 'behind' : 'side' }; };
  const near = () => { let b = null, bd = 1e9; const q = playerBody.translation(); for (const p of players) { if (!playerOn(p) || p.team === CTX.att.team) continue; const t = fivePos(p), d = Math.hypot(t.x - q.x, t.z - q.z); if (d < bd) { bd = d; b = p; } } return { p: b, d: bd }; };

  // ---- mediator/checks/dribble-lost.js, the same ----
  const o = { body: 0, poke: 0, who: { self: 0, mate: 0, other: 0, dead: 0 }, pokeWho: { self: 0, mate: 0, other: 0, dead: 0 }, lostFar: 0, deadFar: 0, quick: 0 }; let L = null, was = false;
  const far = () => { const H = attacks(roles.pl), p = playerBody.translation(); return Math.hypot(H.x - p.x, H.z - p.z) > 12; };
  const k0 = knockLoose; knockLoose = function (imp, why) { const dr = ctl.state === 'dribble', me = CTX.att, f = far(), r = k0.apply(this, arguments); if (r && dr) { const k = /poke/.test(why) ? 'poke' : /body/.test(why) ? 'body' : null; if (k) { o[k]++; L = { me, f, k, t: simTime }; } } return r; };

  // ---- tools/dribble-away.js's WATCH, the same, plus where the man was ----
  const R = { push: [], turn: 0, swap: 0, touches: 0, lost: 0, touch: [] }; let cur = null, ways = [], hands = [], on = null, hs = 0;
  const a0 = Bot.prototype.away; Bot.prototype.away = function (V, out) {
    const r = a0.call(this, V, out), live = ctl.state === 'dribble' && !ctl.pending && !ctl.hit && pl.grounded && !pl.finGather && !rules.inbound && def.on && this.choice && /^(drive|attack|reset)$/.test(this.choice.k) && !out.shoot && !out.pass && !(out.rs && out.rs.m);
    const beat = CTX.att.id + '|' + ctl.pushes + '|' + ctl.phase + ctl.bounced; if (!live || (ctl.phase !== 'hand' && !ctl.bounced) || on === beat) return r; on = beat;
    const w = o => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), k = Math.hypot(o.x, o.y), x = -fz * o.x + fx * o.y, z = fx * o.x + fz * o.y, l = Math.hypot(x, z) || 1; return { x: k > 0.02 ? x / l : V.ux, z: k > 0.02 ? z / l : V.uz, k: Math.min(1, k), sprint: !!o.sprint, protect: !!o.protect }; };
    const m = w(out), g = w(r), E = this.aheadOf(V, m); if (!E) return r; const did = this.way && this.way.o ? this.way.o.how : 'went on';
    if (ctl.phase !== 'hand') return r;
    const p = players.find(q => q.id === E.by), W = p ? where(p) : { d: 99, ah: 0, pos: 'none' };
    cur = { who: CTX.att.id, gap: +E.gap.toFixed(3), did, met: 0, lost: 0, metBy: null, k: this.choice.k, t: +simTime.toFixed(2), d: W.d, pos: W.pos, far: far() ? 1 : 0, mode: stance.mode };
    R.push.push(cur);
    const now = simTime, dir = Math.atan2(g.z, g.x); if (g.k > 0.3) { ways.push({ t: now, dir }); while (ways[0].t < now - 1) ways.shift(); const fa = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > 1.6, n = ways.length; let seen = false; for (let i = 0; i < n - 2 && !seen; i++) for (let j = i + 1; j < n - 1; j++) if (fa(ways[i].dir, ways[j].dir) && fa(ways[j].dir, dir) && !fa(ways[i].dir, dir)) { seen = true; break; } if (seen) { R.turn++; ways = []; } }
    return r; };
  const kl = knockLoose; knockLoose = (v, w, d) => { if (/^off/.test(w)) { R.lost++; if (cur) cur.lost = 1; } return kl(v, w, d); };
  let hit0 = null;
  const watch = () => {
    if (ctl.hit && ctl.hit !== hit0) { hit0 = ctl.hit; R.touches++; const man = players.find(q => q.id === ctl.hitBy), W = man ? where(man) : { pos: 'none', d: 99 }; R.touch.push({ pos: W.pos, d: W.d, saw: cur && cur.who === CTX.att.id ? (cur.gap <= 0 ? 'would meet' : cur.gap < 0.3 ? 'close' : 'clear') : 'none', did: cur && cur.who === CTX.att.id ? cur.did : null }); if (cur && cur.who === CTX.att.id) { cur.met = 1; cur.metBy = W.pos; } }
    if (ctl.state !== 'dribble') { cur = null; hs = 0; ways = []; hands = []; } else { if (hs && stance.hand !== hs) { if (cur && !cur.met && cur.did !== 'went on') cur.did = 'the other hand'; hands.push(simTime); while (hands[0] < simTime - 1) hands.shift(); if (hands.length > 1) { R.swap++; hands = []; } } hs = stance.hand; }
  };

  // ---- more: pick-ups, passes, half way, protecting, backing off ----
  const X = { pick: {}, pass: 0, passNear: 0, nearDrib: 0, backoff: 0, half: [], halfMiss: 0, prot: [], drib: 0, still: 0, protT: 0 };
  const s0 = setState; setState = function (a, w) { if (ctl.state === 'dribble' && a !== 'dribble') { const n = near(); if (a === 'held') { const k = String(w || '').replace(/[0-9.]+/g, '#').replace(/, play on$/, '').slice(0, 60); X.pick[k] = (X.pick[k] || 0) + 1; } if (/pass/.test(w || '') && a === 'free') { X.pass++; if (n.d < 1.5) X.passNear++; } } return s0.apply(this, arguments); };
  const posN = () => (rules.box.home.poss || 0) + (rules.box.away.poss || 0); let pn = posN(), half = null, prot = null, bk = false, bkT = -9;
  while (rules.phase !== 'over' && simTime < ${secs}) {
    D.play(1, pad); watch();
    if (L) { let w = null; if (ctl.state !== 'free') w = CTX.att === L.me && ctl.state !== 'mate' ? 'self' : (ctl.state === 'mate' ? CTX.off.team : CTX.att.team) === L.me.team ? 'mate' : 'other'; else if (rules.phase !== 'live' || rules.inbound || simTime - L.t > 8) w = 'dead';
      if (w) { (L.k === 'poke' ? o.pokeWho : o.who)[w]++; if (w !== 'mate' && w !== 'self' && L.f) o.lostFar++; if (w === 'other' && simTime - L.t < 0.05) o.quick++; L = null; } }
    const dd = deadBall() && !rules.inbound && far(); if (dd && !was) o.deadFar++; was = dd;
    // half way: from a new possession with the ball in that team's back court, to its handler holding it in the front court
    const n2 = posN(); if (n2 !== pn) { if (half) X.halfMiss++; pn = n2; const b = ballBody.translation(), H = attacks(rules.poss); half = b.x * Math.sign(H.x) < 0 ? { t0: simTime, team: rules.poss } : null; }
    if (half && rules.poss !== half.team) { X.halfMiss++; half = null; }
    if (half && (ctl.state === 'dribble' || ctl.state === 'held') && CTX.att.team === half.team && playerBody.translation().x * Math.sign(attacks(half.team).x) > 0) { X.half.push(+(simTime - half.t0).toFixed(2)); half = null; }
    if (ctl.state === 'dribble' && rules.phase === 'live' && !rules.inbound) {
      X.drib++; const v = Math.hypot(pl.vx, pl.vz); if (v < 0.5) X.still++;
      const H = attacks(CTX.att.team), q = playerBody.translation(), dh = Math.hypot(H.x - q.x, H.z - q.z), n = near();
      if (stance.mode === 'protect') { X.protT++; if (!prot) prot = { id: CTX.att.id, d0: dh, t0: simTime }; prot.d1 = dh; prot.t1 = simTime; } else if (prot) { X.prot.push([+(prot.d0 - prot.d1).toFixed(2), +(prot.t1 - prot.t0).toFixed(2)]); prot = null; }
      if (n.d < 1.5) { X.nearDrib++; const away = -((H.x - q.x) * pl.vx + (H.z - q.z) * pl.vz) / (dh || 1); if (away > 1 && !bk && simTime - bkT > 0.5) { X.backoff++; bk = true; } if (away <= 0.3) { if (bk) bkT = simTime; bk = false; } } else { if (bk) bkT = simTime; bk = false; }
    } else { if (prot) { X.prot.push([+(prot.d0 - prot.d1).toFixed(2), +(prot.t1 - prot.t0).toFixed(2)]); prot = null; } bk = false; }
  }
  const B = rules.box, s = k => (B.home[k] || 0) + (B.away[k] || 0);
  return JSON.stringify({ ...o, poss: s('poss'), pts: s('pts'), tov: s('tov'), stl: s('stl'), end: rules.phase, t: +simTime.toFixed(1), A: { push: R.push, touch: R.touch, turn: R.turn, swap: R.swap, touches: R.touches, lost: R.lost }, X });
})()`;

async function one() {
  const { createContext } = require('../sim/context'), TS = require('./test-settings');
  const size = +arg('--size', 5), seed = +arg('--seed', 11), SET = TS.fromArgs(args).settings, min = +arg('--minutes', 10);
  const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: min } });
  const r = JSON.parse(g.run(GAME(size, SET, TS, +arg('--secs', 1500))));
  console.log(JSON.stringify({ size, seed, set: SET || {}, on: SET && SET.dribbleAway === 0 ? 0 : 1, ...r }));
}

// ---------------- the tables ----------------
function sum(file) {
  const G = fs.readFileSync(file, 'utf8').split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l)), out = [], say = s => out.push(s);
  const pc = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-', mean = v => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, sd = v => { const m = mean(v); return v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) : 0; };
  const f1 = x => isNaN(x) ? '-' : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2), ms = v => `${f1(mean(v))} ± ${f1(sd(v))}`;
  const saw = p => p.gap <= 0 ? 'would meet' : p.gap < 0.3 ? 'close' : 'clear', DID = ['went on', 'the other hand', 'body between', 'another way', 'slower'];
  for (const size of [5, 2]) {
    const by = on => G.filter(g => g.size === size && g.on === on).sort((a, b) => a.seed - b.seed), off = by(0), onn = by(1), seeds = off.map(g => g.seed).filter(s => onn.some(g => g.seed === s));
    if (!seeds.length) continue; const P0 = off.filter(g => seeds.includes(g.seed)), P1 = seeds.map(s => onn.find(g => g.seed === s));
    say(`\n## ${size}v${size}: seeds ${seeds.join(',')}, ${seeds.length} games each (games that did not reach the end: off ${P0.filter(g => g.end !== 'over').length}, on ${P1.filter(g => g.end !== 'over').length})`);
    // line 1
    say(`\n### Line 1: what he saw at each push against what happened (pushes, how many met a man)\n| | off | on |\n|---|---|---|`);
    const pushes = S => S.flatMap(g => g.A.push), row = (name, f) => say(`| ${name} | ${[P0, P1].map(S => { const v = pushes(S).filter(f), m = v.filter(p => p.met).length; return `${m} of ${v.length} (${pc(m, v.length)})`; }).join(' | ')} |`);
    for (const k of ['would meet', 'close', 'clear']) row(k, p => saw(p) === k);
    say(`\nBy where the man the bounce comes nearest was (within 3 m; "square, facing": in front, under 1.5 m, both square to each other), group by group, met / pushes:\n| where | saw | off | on |\n|---|---|---|---|`);
    for (const w of ['square, facing', 'front', 'side', 'behind']) for (const k of ['would meet', 'close', 'clear']) say(`| ${w} | ${k} | ${[P0, P1].map(S => { const v = pushes(S).filter(p => p.pos === w && p.d < 3 && saw(p) === k), m = v.filter(p => p.met).length; return `${m} of ${v.length} (${pc(m, v.length)})`; }).join(' | ')} |`);
    say(`\nThe touches themselves, by where the man met was at that moment, a game (mean ± sd over games):\n| where | off | on |\n|---|---|---|`);
    for (const w of ['square, facing', 'front', 'side', 'behind']) say(`| ${w} | ${ms(P0.map(g => g.A.touch.filter(t => t.pos === w).length))} | ${ms(P1.map(g => g.A.touch.filter(t => t.pos === w).length))} |`);
    say(`| what he saw at the push before a touch, on: ${['would meet', 'close', 'clear', 'none'].map(k => k + ' ' + P1.reduce((a, g) => a + g.A.touch.filter(t => t.saw === k).length, 0)).join(', ')} | | |`);
    // line 2
    say(`\n### Line 2: when he saw it would meet: what he did, and how often it met a man all the same (pushes, met)\n| did | off | on |\n|---|---|---|`);
    for (const d of DID) say(`| ${d} | ${[P0, P1].map(S => { const v = pushes(S).filter(p => saw(p) === 'would meet' && p.did === d), m = v.filter(p => p.met).length; return `${v.length}, met ${m} (${pc(m, v.length)})`; }).join(' | ')} |`);
    say(`| the pass (out of a dribble, a man within 1.5 m), a game | ${ms(P0.map(g => g.X.passNear))} | ${ms(P1.map(g => g.X.passNear))} |`);
    say(`| hand changed twice within 1 s, a game | ${ms(P0.map(g => g.A.swap))} | ${ms(P1.map(g => g.A.swap))} |`);
    say(`| way and back within 1 s, a game | ${ms(P0.map(g => g.A.turn))} | ${ms(P1.map(g => g.A.turn))} |`);
    // line 3 and 4: per game, off / on, pair by pair
    const pk = g => { const c = { forced: 0, gather: 0, pass: 0, choice: 0 }; for (const k in g.X.pick) c[/forced|loose ball/.test(k) ? 'forced' : /for a |jumped/.test(k) ? 'gather' : /pass/.test(k) ? 'pass' : 'choice'] += g.X.pick[k]; return c; };
    const M = {
      'touches (ball met a man)': g => g.A.touches, 'lost off a body (the other team or dead next)': g => g.who.other + g.who.dead, 'off a body, his own again': g => g.who.self + g.who.mate, 'lost poked (the other team or dead next)': g => g.pokeWho.other + g.pokeWho.dead,
      'poked, his own again': g => g.pokeWho.self + g.pokeWho.mate, 'picked up, not by choice (forced, or a loose dribble taken back)': g => pk(g).forced, 'picked up by choice, to finish (dunk, layup)': g => pk(g).gather, 'picked up by choice, round a pass (kept the pass: a dead ball; gathered, then a pass)': g => pk(g).pass, 'picked up by choice, else': g => pk(g).choice, 'dead dribbles beyond 12 m (deadFar)': g => g.deadFar,
      turnovers: g => g.tov, steals: g => g.stl, possessions: g => g.poss, 'points a possession': g => g.pts / g.poss, 'time to bring it over half way (s, mean)': g => mean(g.X.half), 'brought over / not (ball lost first)': g => g.X.half.length,
      'protecting: s of it': g => g.X.protT / 120, 'protecting: m up the floor a stretch (mean)': g => mean(g.X.prot.map(p => p[0])), 'protecting: m up the floor a second': g => g.X.prot.reduce((a, p) => a + p[0], 0) / Math.max(1e-9, g.X.protT / 120),
      'dribbling with a man within 1.5 m (s)': g => g.X.nearDrib / 120, 'passes out of a dribble, a man within 1.5 m': g => g.X.passNear, 'backs off (away from the rim >1 m/s), a man within 1.5 m': g => g.A && g.X.backoff, 'passes out of a dribble, all': g => g.X.pass,
      'standing, share of the dribbling': g => g.X.still / Math.max(1, g.X.drib), 'dribbling (s)': g => g.X.drib / 120,
    };
    say(`\n### Line 3: a game, off / on (mean ± sd over ${seeds.length} games; change; on − off pair by pair: mean ± sd, and in how many pairs on is lower)\n| | off | on | change | on − off, pairs | on lower |\n|---|---|---|---|---|---|`);
    const line = (name, f) => { const a = P0.map(f), b = P1.map(f), d = b.map((x, i) => x - a[i]).filter(x => !isNaN(x)), ch = (mean(b) - mean(a)) / Math.abs(mean(a)); say(`| ${name} | ${ms(a)} | ${ms(b)} | ${isFinite(ch) ? (ch >= 0 ? '+' : '') + (100 * ch).toFixed(0) + '%' + (Math.abs(ch) > 0.25 ? ' **' : '') : '-'} | ${ms(d)} | ${d.filter(x => x < 0).length} of ${d.length} |`); };
    for (const k in M) line(k, M[k]);
    say(`(** moved by over a quarter.) brought over not: off ${P0.reduce((a, g) => a + g.X.halfMiss, 0)}, on ${P1.reduce((a, g) => a + g.X.halfMiss, 0)} possessions that started in the back court and changed hands first.`);
    say(`\nWhy he picked it up (dribble to held), all games, off / on:`); const keys = new Set([...P0, ...P1].flatMap(g => Object.keys(g.X.pick))); for (const k of [...keys].sort()) say(`- ${k}: ${P0.reduce((a, g) => a + (g.X.pick[k] || 0), 0)} / ${P1.reduce((a, g) => a + (g.X.pick[k] || 0), 0)}`);
    if (size === 5) {
      say(`\n### Line 4: 5v5, per 100 possessions, dribbles that ended beyond 12 m from the rim he attacks (dribble-lost.js's deadFar and lostFar)\n| seeds | dead in his hands off | on | lost off | on |\n|---|---|---|---|---|`);
      for (const [n, ss] of [['11 to 16', seeds.filter(s => s <= 16)], [seeds[0] + ' to ' + seeds[seeds.length - 1], seeds]]) { const A = P0.filter(g => ss.includes(g.seed)), B = P1.filter(g => ss.includes(g.seed)), r = (S, k) => (100 * S.reduce((a, g) => a + g[k], 0) / S.reduce((a, g) => a + g.poss, 0)).toFixed(1); say(`| ${n} | ${r(A, 'deadFar')} | ${r(B, 'deadFar')} | ${r(A, 'lostFar')} | ${r(B, 'lostFar')} |`); }
      say(`Game by game (deadFar, lostFar, possessions), off / on: ${seeds.map((s, i) => `${s}: ${P0[i].deadFar},${P0[i].lostFar},${P0[i].poss} / ${P1[i].deadFar},${P1[i].lostFar},${P1[i].poss}`).join('; ')}`);
    }
    say(`\nGame by game, off / on: turnovers ${seeds.map((s, i) => `${s}: ${P0[i].tov}/${P1[i].tov}`).join(', ')}; touches ${seeds.map((s, i) => `${P0[i].A.touches}/${P1[i].A.touches}`).join(', ')}`);
  }
  console.log(out.join('\n'));
}
if (args.includes('--sum')) sum(arg('--sum')); else one();
