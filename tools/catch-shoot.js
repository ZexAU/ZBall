// catch-shoot.js (M161): every catch in real games. How he went to get it (mate.plan.k: run, meet, set, stay), whether he stood still for it (under 0.3 m/s through the
// second half of the flight, as M146 counted), whether he shot within 1.5 s, and for each shot off the catch: how near the nearest man was read to be at the release
// (old: his distance less his speed at him x 0.45 s; new: botNearAt, braking as a body must) against how near he was when the ball left the hand.
//   node tools/catch-shoot.js [--size 5|2] [--seeds 41-42] [--set catchShoot=0] [--json]
//   node tools/catch-shoot.js --staged [--m172] [--set catchShootAll=0]   M172 line 2 first (2v2: open man, guard 3 m off, a helper running at him, standing, or too far); --m172: that only
//   node tools/catch-shoot.js --staged [--set catchShoot=0]   line 2: an open man behind the arc, a man running at him from 4, 3, 2, 1 m, and one standing at 1 m: what he reads, what each choice is worth,
//                                                            what he takes, and how near the man really is when a shot would leave the hand. Line 3: a pass straight to a man standing, feet set: each way of getting it.
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const size = +arg('--size', 5), S = arg('--seeds', '41-41').split('-').map(Number), SET = TS.fromArgs(args).settings;
const GAME = `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = []; let f = null, w = null, sh = null;
  const foes = q => players.filter(o => o.team !== q.team && playerOn(o));
  const pt = passTo; passTo = function (kind, target) { const r = pt.apply(this, arguments); if (target === 'mate' && !rules.inbound) f = { p: CTX.off, t: simTime, k: mate.plan && mate.plan.k, s0: Math.hypot(mate.vx, mate.vz), slow: 0, n: 0 }; return r; };
  while (rules.phase !== 'over' && simTime < 1500) {
    D.play(1, pad);
    if (f && ctl.state !== 'held' && ctl.state !== 'dribble') { const v = fiveVel(f.p); f.n++; f.vs = f.vs || []; f.vs.push(Math.hypot(v.vx || 0, v.vz || 0)); }
    if (sh && simTime >= sh.tr) { const m = fivePos(sh.p); let r = 99, who = null; for (const o of foes(sh.p)) { const t = fivePos(o), d = Math.hypot(t.x - m.x, t.z - m.z); if (d < r) { r = d; who = o; } } sh.r.real = +r.toFixed(2); sh.r.who = who === sh.g ? 'guard' : 'other'; sh = null; }
    if (w && simTime - w.t <= 0.8) { const m = fivePos(w.p); w.min8 = +Math.min(w.min8 ?? 99, ...foes(w.p).map(o => { const t = fivePos(o); return Math.hypot(t.x - m.x, t.z - m.z); })).toFixed(2); }
    if (w) {
      if (w.act === null) {
        if (ctl.pending && CTX.att === w.p) { w.act = ctl.pending.kind === 'shot' ? ctl.pending.finish || 'shot' : 'pass'; w.at = +(simTime - w.t).toFixed(2);
          if (w.act === 'shot') { const m = fivePos(w.p), H = attacks(w.p.team), T = BOT_SHOT_HOLD(); let o0 = 99, o1 = 99, d0 = 99;
            for (const o of foes(w.p)) { const t = fivePos(o), v = fiveVel(o), x = m.x - t.x, z = m.z - t.z, d = Math.hypot(x, z) || 1e-6, tw = Math.max(0, ((v.vx || 0) * x + (v.vz || 0) * z) / d);
              d0 = Math.min(d0, d); o0 = Math.min(o0, d - tw * 0.45); o1 = Math.min(o1, botNearAt({ x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }, m, H, ownTop(o), T)); }
            const B = w.p.bot || homeBot, rs = B && B.relSeen && simTime - B.relSeen.t < 0.3 ? B.relSeen.d : null;
            w.now = +d0.toFixed(2); w.old = +o0.toFixed(2); w.new = +o1.toFixed(2); w.read = rs == null ? null : +Math.min(9, rs).toFixed(2); sh = { p: w.p, tr: simTime + T, r: w, g: five() ? guardOf(w.p) : CTX.dfn }; } }
        else if (CTX.att !== w.p || ctl.state === 'free') { w.act = 'gone'; w.at = +(simTime - w.t).toFixed(2); }
        else if (ctl.state === 'dribble' && !w.dr) w.dr = +(simTime - w.t).toFixed(2);
      }
      if ((w.act !== null || simTime - w.t > 1.5) && !sh) { const { p, t, ...o } = w; out.push(o); w = null; }
    }
    if (!f) continue; const hand = ctl.state === 'held' || ctl.state === 'dribble';
    if (hand && CTX.att === f.p && !w) { const m = fivePos(f.p), H = attacks(f.p.team), vs = f.vs || [], half = vs.slice(Math.floor(vs.length / 2));
      const gap = Math.min(...foes(f.p).map(o => Math.hypot(fivePos(o).x - m.x, fivePos(o).z - m.z)));
      w = { p: f.p, t: simTime, k: f.k, s0: +f.s0.toFixed(1), still: half.length > 0 && half.every(s => s < 0.3), gap: +gap.toFixed(2), d: +Math.hypot(m.x - H.x, m.z - H.z).toFixed(1), three: isThreeSpot(m, H), act: null, dr: 0 }; f = null; }
    else if (hand) f = null;
  }
  return JSON.stringify({ out }); })()`;
const STAGE = c => `(() => { ${TS.applyJs(SET)} const C = ${JSON.stringify(c)};
  P.shotClock = 0; P.closeGuard = 0; P.oppIQ = 100; P.oppBot = true; defSetOn(true, true);
  const D = window.__demo, NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  D.rulesStart(); rules.inbound = null; for (let i = 0; i < 5; i++) D.play(1, NO);
  const H = attacks(roles.pl), y0 = playerBody.translation().y, p = { x: H.x + (H.x > 0 ? -7.6 : 7.6), z: H.z }; playerBody.setTranslation({ x: p.x, y: y0, z: p.z }, true); pl.vx = pl.vz = 0; pl.yaw = Math.atan2(H.x - p.x, H.z - p.z);
  ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live'; rules.cleared = true;
  const u = { x: Math.sign(H.x - p.x), z: 0 }, m = { x: p.x + u.x * C.d, z: p.z }, v = C.v; defBody.setTranslation({ x: m.x, y: defBody.translation().y, z: m.z }, true); defBody.setNextKinematicTranslation({ x: m.x, y: defBody.translation().y, z: m.z }); def.vx = -u.x * v; def.vz = 0; def.yaw = Math.atan2(-u.x, 0);
  const bot = new Bot({ name: 'Shooter', iq: 100 }); bot.iqSpec = 100; bot.iq.g && Object.keys(bot.iq.g).forEach(k => {}); bot.thinkT = 0; bot.choice = null; bot.pend = null;
  const V = bot.view(); bot.decide(V); const ch = bot.choice, opts = (bot.opts || []).map(o => o.k + ' ' + o.s.toFixed(2)).join(', ');
  const near = bot.nearAtRelease(V), old = V.dDef - bot.closeout(V) * 0.45, T = BOT_SHOT_HOLD();
  let real = 99; for (let i = 0; i < Math.round(T * P.hz); i++) { D.play(1, NO); const t = defBody.translation(), q = playerBody.translation(); real = Math.hypot(t.x - q.x, t.z - q.z); }
  return { d: C.d, v, now: +V.dDef.toFixed(2), old: +old.toFixed(2), near: +near.toFixed(2), real: +real.toFixed(2), took: ch && ch.k, sm: ch && ch.f.smothered, opts, shoot: bot.opts.find(o => o.k === 'shoot') && bot.opts.find(o => o.k === 'shoot').f }; })()`;
const STAGE3 = c => `(() => { ${TS.applyJs(SET)} const C = ${JSON.stringify(c)};
  P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true); __reseed();
  const D = window.__demo, NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; let k = 0; while ((rules.inbound || ctl.state !== 'held' && ctl.state !== 'dribble') && k++ < 2000) D.play(1, NO);
  const q = CTX.off, H = attacks(q.team), sx = Math.sign(H.x), b = { x: H.x - sx * 8.5, z: -3 }, at = { x: H.x - sx * 7.4, z: 3.2 }, foes = players.filter(o => o.team !== q.team && playerOn(o));
  const far = [{ x: H.x - sx * 1, z: -5 }, { x: H.x - sx * 1.5, z: 5.5 }], lane = { x: (b.x + at.x) / 2 + sx * 0.6, z: (b.z + at.z) / 2 };
  const fake = foes.map((o, i) => ({ ...icActor((C.lane && i === 1 ? lane : far[i]).x, (C.lane && i === 1 ? lane : far[i]).z, 0, 0, ownTop(o), P.defAccel, 0.5 * bodySize(o).h + 0.79 * bodySize(o).ws + 0.2, HELP.grab, 0.12), h: bodySize(o).h }));
  Object.assign(mate, { x: at.x, z: at.z, vx: 0, vz: 0 }); mate.yaw = Math.atan2(H.x - at.x, H.z - at.z); const pos = fivePos(q);
  const best = meetPlan(q, 'chest', { x: b.x, y: 1.2, z: b.z }, 0, P.passWindup, P.passSpeed, fake);
  return { lane: !!C.lane, at: [+pos.x.toFixed(2), +pos.z.toFixed(2), +at.x.toFixed(2)], took: best.k, all: meetPlan.last.map(c => ({ k: c.k, s: c.s == null ? 'skipped' : +c.s.toFixed(3), shot: c.shot == null ? null : +c.shot.toFixed(2), gap: c.gap == null ? null : +c.gap.toFixed(2), safe: c.safe == null ? null : +c.safe.toFixed(2), walk: c.far == null ? null : +c.far.toFixed(2), T: c.T == null ? null : +c.T.toFixed(2) })) }; })()`;
// M172 line 2 (2v2): the man with the ball stands open behind the arc, his guard 3 m off toward the rim; the helper from h m to the side, running at him at v m/s (0: standing).
const STAGE2 = c => `(() => { ${TS.applyJs(SET)} const C = ${JSON.stringify(c)};
  P.rulesMode = 'full'; P.shotClock = 0; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true); __reseed();
  const D = window.__demo, NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; let k = 0; while ((rules.inbound || ctl.state !== 'held' && ctl.state !== 'dribble') && k++ < 3000) D.play(1, NO);
  const H = attacks(CTX.att.team), sx = Math.sign(H.x), p = { x: H.x - sx * 7.6, z: H.z }, y0 = playerBody.translation().y;
  playerBody.setTranslation({ x: p.x, y: y0, z: p.z }, true); pl.vx = pl.vz = 0; pl.yaw = Math.atan2(H.x - p.x, H.z - p.z); if (ctl.state !== 'held') { ctl.state = 'free'; setState('held', 'staged'); } rules.cleared = true;
  const g = { x: p.x + sx * 3, z: p.z }; defBody.setTranslation({ x: g.x, y: defBody.translation().y, z: g.z }, true); defBody.setNextKinematicTranslation({ x: g.x, y: defBody.translation().y, z: g.z }); def.vx = def.vz = 0; def.yaw = Math.atan2(-sx, 0);
  const h = CTX.help.h; h.x = p.x; h.z = p.z + C.h; h.vx = 0; h.vz = -C.v; h.yaw = Math.PI; Object.assign(mate, { x: H.x - sx * 2, z: -6.5, vx: 0, vz: 0 });
  const bot = new Bot({ name: 'Shooter', iq: 100 }); bot.iqSpec = 100; const V = bot.view(); bot.decide(V); const ch = bot.choice, opts = (bot.opts || []).map(o => o.k + ' ' + o.s.toFixed(2)).join(', ');
  const seen = catchShootAllOn() ? bot.seenAtRelease(V).map(o => (o.q === CTX.dfn ? 'guard ' : 'helper ') + o.r.toFixed(2)).join(', ') : '-', near = bot.nearAtRelease(V), T = BOT_SHOT_HOLD();
  let real = 99, rg = 99, rh = 99; for (let i = 0; i < Math.round(T * P.hz); i++) { D.play(1, NO); const t = defBody.translation(); rg = Math.hypot(t.x - p.x, t.z - p.z); rh = Math.hypot(CTX.help.h.x - p.x, CTX.help.h.z - p.z); real = Math.min(rg, rh); }
  const f = bot.opts.find(o => o.k === 'shoot');
  return { h: C.h, v: C.v, near: +near.toFixed(2), seen, real: +real.toFixed(2), rg: +rg.toFixed(2), rh: +rh.toFixed(2), took: ch && ch.k, opts, shoot: f && f.f }; })()`;
async function staged() {
  console.log('M172 line 2 (2v2): open behind the arc (7.6 m), his guard standing 3 m off toward the rim; a helper to his side; ' + JSON.stringify(SET));
  for (const [h, v, say] of [[4, 6, 'a helper 4 m off, running at him at 6 m/s'], [4, 0, 'the same helper standing'], [10, 6, 'a helper 10 m off, running at him at 6 m/s']]) {
    const g = await createContext({ seed: 1, logMax: 1e4, settings: { fiveOn: 0, mateOn: true, defOn: true, rulesMode: 'full' } }), r = g.run(STAGE2({ h, v }));
    console.log(`  ${say}: read at the release ${r.near} m (each: ${r.seen}); really, a shot's hold later: guard ${r.rg} m, helper ${r.rh} m, nearest ${r.real} m. takes ${r.took}; ${r.opts}`);
    if (r.shoot) console.log(`      the shot: ${JSON.stringify(Object.fromEntries(Object.entries(r.shoot).map(([k, v]) => [k, +(+v).toFixed(3)])))}`); }
  if (args.includes('--m172')) return;
  console.log('Line 2: an open man behind the arc (7.6 m), the man between him and the rim; ' + JSON.stringify(SET));
  for (const [d, v] of [[4, 6], [3, 6], [2, 5], [1, 3], [1, 0]]) { const g = await createContext({ seed: 1, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half' } }), r = g.run(STAGE({ d, v }));
    console.log(`  from ${d} m at ${v} m/s: now ${r.now} m; read at the release: old ${r.old}, new ${r.near}; really ${r.real} m.  takes ${r.took} (smother ${r.sm == null ? '-' : r.sm}); ${r.opts}`);
    if (r.shoot) console.log(`      the shot: ${JSON.stringify(Object.fromEntries(Object.entries(r.shoot).map(([k, v]) => [k, +(+v).toFixed(3)])))}`); }
  console.log('Line 3: a man standing 7.4 m out, feet set, a chest pass straight to him from 8.5 m out');
  for (const lane of [false, true]) { const g = await createContext({ seed: 1, logMax: 1e4, settings: { fiveOn: 0, mateOn: true, defOn: true, rulesMode: 'full' } }), r = g.run(STAGE3({ lane }));
    console.log(`  ${lane ? 'a man in the lane' : 'nobody in the lane'}: takes ${r.took} ${JSON.stringify(r.at)}`); for (const c of r.all) console.log('      ' + JSON.stringify(c)); }
}
(async () => {
  if (args.includes('--staged')) return staged();
  const all = [];
  for (let seed = S[0]; seed <= (S[1] || S[0]); seed++) {
    const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, ...SET } });
    const r = JSON.parse(g.run(GAME)).out; r.forEach(x => x.seed = seed); all.push(...r);
  }
  if (args.includes('--json')) { console.log(JSON.stringify(all)); return; }
  const n = (q, f) => q.filter(f).length, shot = r => r.act === 'shot' && r.at <= 1.5, pc = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-';
  const kinds = ['run', 'meet', 'set', 'stay'];
  console.log(`${size}v${size} seeds ${S.join('-')} ${JSON.stringify(SET)}: ${all.length} catches; stood still for it ${n(all, r => r.still)} (${pc(n(all, r => r.still), all.length)})`);
  console.log('  how he went: ' + kinds.map(k => `${k} ${n(all, r => r.k === k)} (shot off it ${n(all, r => r.k === k && shot(r))})`).join(', '));
  const T = all.filter(r => r.three), open = T.filter(r => r.gap >= 1.8);
  console.log(`  behind the arc ${T.length}, open (nobody within 1.8 m) ${open.length}, shot within 1.5 s ${n(open, shot)}; covered ${T.length - open.length}, shot ${n(T, r => r.gap < 1.8 && shot(r))}`);
  const S1 = all.filter(r => shot(r) && r.real != null), mae = k => S1.length ? (S1.reduce((a, r) => a + Math.abs(Math.max(0.6, r[k]) - r.real), 0) / S1.length).toFixed(2) : '-';
  console.log(`  shots off the catch ${S1.length}: a man within 1 m at the release ${n(S1, r => r.real < 1)}; read at the shot (mean miss from the real distance at the release): old ${mae('old')} m, new ${mae('new')} m`);
  const R = S1.filter(r => r.read != null), C1 = R.filter(r => r.real < 1), mm = q => q.length ? (q.reduce((a, r) => a + Math.abs(Math.max(0.6, r.read) - r.real), 0) / q.length).toFixed(2) : '-';
  console.log(`  M172 the bot's own read at the shot (all men, as late as he saw them): ${R.length} shots, mean miss ${mm(R)} m; a man really within 1 m ${C1.length}: mean miss ${mm(C1)} m, read within 1 m ${n(C1, r => r.read < 1)}, read within 1.5 m ${n(C1, r => r.read < 1.5)}; who: guard ${n(C1, r => r.who === 'guard')}, another ${n(C1, r => r.who === 'other')}`);
  const O = open.filter(r => !shot(r));
  console.log(`  open behind the arc and not shot within 1.5 s ${O.length}: nobody came within 1.8 m in the first 0.8 s ${n(O, r => r.min8 >= 1.8)} (drove ${n(O, r => r.dr && r.min8 >= 1.8)}, passed ${n(O, r => r.act === 'pass' && r.min8 >= 1.8)})`);
  if (args.includes('--list')) for (const r of S1) console.log(`    seed ${r.seed} ${r.k || '-'} now ${r.now} old ${r.old} new ${r.new} read ${r.read} real ${r.real} ${r.who}${r.three ? ' three' : ''}`);
})();
