// check-m172.js (M173, the check of M172): tools/check-m161.js's game, line for line, with three reads more at each shot off the catch:
//   read: the bot's own read of the nearest man at the release (bot.relSeen, what decide used; M172's catchShootAll read when on, M161's when off),
//   who: whether the man really nearest at the release was his guard (5v5: guardOf; 2v2: CTX.dfn) or another man (a helper),
//   whoNow: the same for the man nearest at the shot's start, with tw, his speed at the shooter (already in check-m161.js).
// The JSON is a superset of check-m161.js's, so `node tools/check-m161.js --sum DIR` reads it unchanged.
//   node tools/check-m172.js --size 5|2 --seed 71 [--set catchShootAll=0] > out.json
//   node tools/check-m172.js --sum DIR      line 2 with the bot's own read, and line 3 (a game: off the catch, within 1 m, threes, drives, blocks, points a possession)
'use strict';
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
if (args.includes('--sum')) return summary(arg('--sum'));
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const size = +arg('--size', 5), seed = +arg('--seed', 51), SET = TS.fromArgs(args).settings;
const GAME = `(() => {
  ${TS.applyJs(SET)}
  P.explore = 0;
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], passes = []; let f = null, w = null, sh = null, poss = [];
  const foes = q => players.filter(o => o.team !== q.team && playerOn(o));
  const pt = passTo; passTo = function (kind, target) { const q0 = CTX.att, r = pt.apply(this, arguments);
    if (target === 'mate' && !rules.inbound) { if (f) passes.push({ k: f.k, end: 'none' }); f = { p: CTX.off, from: q0, team: CTX.off.team, t: simTime, k: mate.plan && mate.plan.k, s0: Math.hypot(mate.vx, mate.vz), n: 0 }; } return r; };
  while (rules.phase !== 'over' && simTime < 1500) {
    D.play(1, pad);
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
            w.now = +d0.toFixed(2); w.tw = +tw0.toFixed(2); w.old = +o0.toFixed(2); w.new = +o1.toFixed(2); sh = { p: w.p, tr: simTime + T, r: w, g: G }; } }
        else if (CTX.att !== w.p || ctl.state === 'free') { w.act = 'gone'; w.at = +(simTime - w.t).toFixed(2); }
        else if (ctl.state === 'dribble' && !w.dr) w.dr = +(simTime - w.t).toFixed(2);
      }
      if ((w.act !== null || simTime - w.t > 1.5) && !sh) { const { p, ...o } = w; o.id = p.id; out.push(o); w = null; }
    }
    if (!f) continue; const hand = ctl.state === 'held' || ctl.state === 'dribble';
    if (hand && CTX.att === f.p && !w) { const m = fivePos(f.p), H = attacks(f.p.team), vs = f.vs || [], half = vs.slice(Math.floor(vs.length / 2));
      const gap = Math.min(...foes(f.p).map(o => Math.hypot(fivePos(o).x - m.x, fivePos(o).z - m.z))), c = { team: f.p.team, pts0: rules.box[f.p.team].pts, np: STATS.poss.length, done: null };
      poss.push(c); passes.push({ k: f.k, end: 'caught' });
      w = { p: f.p, t: +simTime.toFixed(3), flight: +(simTime - f.t).toFixed(2), k: f.k, s0: +f.s0.toFixed(1), still: half.length > 0 && half.every(s => s < 0.3), gap: +gap.toFixed(2), d: +Math.hypot(m.x - H.x, m.z - H.z).toFixed(1), three: isThreeSpot(m, H), act: null, dr: 0, poss: c }; f = null; }
    else if (hand) { passes.push({ k: f.k, end: CTX.att && CTX.att.team !== f.team ? 'lost' : 'other' }); f = null; }
    else if (rules.phase !== 'live' && f) { passes.push({ k: f.k, end: 'dead' }); f = null; }
  }
  for (const r of out) { r.pts = r.poss.done; delete r.poss; }
  const shots = STATS.shots.map(s => ({ t: +s.t.toFixed(3), team: s.team, id: s.player, kind: s.kind, three: s.three, made: !!s.made && !s.noBasket, how: s.how, blk: s.blockBy || null, fga: s.fga !== false && !s.fouled, ft: !!s.ft }));
  for (const r of out) if (r.act === 'shot') { const s = shots.find(s => s.id === r.id && s.t >= r.tShot - 1e-6 && s.t <= r.tShot + 3); if (s) { s.cs = true; r.made = s.made; r.how = s.how; r.blk = s.blk; r.kind = s.kind; } }
  const rec = statsRecord(), team = k => { const T = rec.teams[k]; return { box: T.box, dec: T.players.map(p => p.decisions || {}), blk: T.players.reduce((a, p) => a + ((p.box && p.box.blk) || 0), 0) }; };
  return JSON.stringify({ secs: +simTime.toFixed(1), final: rec.final, teams: { home: team('home'), away: team('away') }, catches: out, passes, shots }); })()`;
if (!args.includes('--sum')) (async () => {
  const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, ...SET } });
  const r = JSON.parse(g.run(GAME)); r.seed = seed; r.size = size; r.set = SET; console.log(JSON.stringify(r));
})();

function summary(dir) {
  const G = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const on = g => !(g.set && +g.set.catchShootAll === 0), pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, sd = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)) : 0; };
  const ms = (a, d = 1) => a.length ? `${mean(a).toFixed(d)} ± ${sd(a).toFixed(d)} [${Math.min(...a).toFixed(d)}..${Math.max(...a).toFixed(d)}]` : '-';
  const shot = r => r.act === 'shot' && r.at <= 1.5, n = (q, f) => q.filter(f).length;
  for (const size of [5, 2]) for (const sw of [false, true]) {
    const gs = G.filter(g => g.size === size && on(g) === sw).sort((a, b) => a.seed - b.seed); if (!gs.length) continue;
    console.log(`\n=== ${size}v${size}, catchShootAll ${sw ? 1 : 0}: ${gs.length} games, seeds ${gs.map(g => g.seed).join(' ')} ===`);
    const S = gs.flatMap(g => g.catches.filter(r => shot(r) && r.real != null && r.read != null)), miss = q => mean(q.map(r => Math.abs(Math.max(0.6, r.read) - r.real))), sgn = q => mean(q.map(r => Math.max(0.6, r.read) - r.real));
    const line = (lab, q) => console.log(`  ${lab.padEnd(34)} ${String(q.length).padStart(3)}: read miss ${miss(q).toFixed(2)} m (read - real ${sgn(q).toFixed(2)}); read within 1 m ${n(q, r => r.read < 1)}, within 1.5 m ${n(q, r => r.read < 1.5)}; really the guard ${n(q, r => r.who === 'guard')}, another ${n(q, r => r.who === 'other')}`);
    console.log(`L2 the bot's own read against the man at the release (shots off the catch, read found ${S.length} of ${n(gs.flatMap(g => g.catches), r => shot(r) && r.real != null)})`);
    line('all shots', S); line('nearest closing at 2 m/s or more', S.filter(r => r.tw >= 2)); line('nearest slower', S.filter(r => r.tw < 2)); line('a man really within 1 m', S.filter(r => r.real < 1));
    const W = S.filter(r => r.real < 1); console.log(`  of those within 1 m, saw him (read < 1 m): guard ${n(W, r => r.who === 'guard' && r.read < 1)}/${n(W, r => r.who === 'guard')}, another ${n(W, r => r.who === 'other' && r.read < 1)}/${n(W, r => r.who === 'other')}; per game ${gs.map(g => { const q = g.catches.filter(r => shot(r) && r.real != null && r.real < 1 && r.read != null); return n(q, r => r.read < 1) + '/' + q.length; }).join(' ')}`);
    console.log(`  a man really within 1.5 m: ${n(S, r => r.real < 1.5)}, read within 1.5 m ${n(S, r => r.real < 1.5 && r.read < 1.5)}; read within 1 m but really 2 m or more (a man who did not get there): ${n(S, r => r.read < 1 && r.real >= 2)}`);
    const per = gs.map(g => { const H = g.teams.home, A = g.teams.away, poss = H.box.poss + A.box.poss, pts = H.box.pts + A.box.pts, dec = [...H.dec, ...A.dec], cs = g.catches.filter(shot);
      return { cs: cs.length, cs1: n(cs, r => r.real != null && r.real < 1), cs3: n(cs, r => r.three), tpa: H.box.tpa + A.box.tpa, tpm: H.box.tpm + A.box.tpm, drv: dec.reduce((a, d) => a + (d.drive || 0), 0), blk: H.blk + A.blk, fga: H.box.fga + A.box.fga, pts, poss, ppp: pts / poss }; });
    console.log('L3 a game: ' + ['cs', 'cs1', 'cs3', 'tpa', 'tpm', 'fga', 'drv', 'blk', 'pts', 'poss'].map(k => `${k} ${ms(per.map(p => p[k]))}`).join('; ') + `; ppp ${ms(per.map(p => p.ppp), 3)}`);
    console.log('   seeds: ' + per.map((p, i) => `${gs[i].seed}: cs ${p.cs} cs<1m ${p.cs1} 3pa ${p.tpa} drv ${p.drv} blk ${p.blk} ppp ${p.ppp.toFixed(2)}`).join(' | '));
  }
}
