// check-m161.js (M163, the check of M161): one 10-minute bot game, IQ 100, `explore` 0, and everything M163's lines 1 to 4 ask, as JSON.
//   node tools/check-m161.js --size 5|2 --seed 51 [--set catchShoot=0] > out.json
//   node tools/check-m161.js --sum DIR     reads every DIR/*.json this wrote and prints the tables (off against on, the spread over games)
// It changes nothing in the game: it wraps passTo to see each pass to a team-mate, and reads the game each physics step.
// A pass started (ctl.pending of another kind) is 'pass', not a shot: tools/catch-shoot.js (M161) counted those as shots.
// Behind the arc: isThreeSpot and under 9.5 m from the rim, as mediator/checks/catch-shoot.js has it.
// A catch: a pass to a team-mate (no throw-in) that he holds. "open": nobody within 1.8 m at the catch (mediator/checks/catch-shoot.js).
// Off the catch: a jump shot he starts within 1.5 s. At that moment the nearest man is read as M161 did (old: his distance less his speed at the
// shooter x 0.45 s; new: botNearAt), and 0.48 s later (BOT_SHOT_HOLD) where he really is. The shot's end comes from the stats record (STATS.shots).
// Each pass also keeps how the receiver went to it (mate.plan.k: run, meet, set, stay) and what came of it: caught, lost to the other team, or
// neither (out, a held ball, a whistle); for a catch, the points his team scored from the catch to the next possession.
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
    if (sh && simTime >= sh.tr) { const m = fivePos(sh.p); sh.r.real = +Math.min(...foes(sh.p).map(o => { const t = fivePos(o); return Math.hypot(t.x - m.x, t.z - m.z); })).toFixed(2); sh = null; }
    if (w) {
      if (w.act === null) {
        if (ctl.pending && CTX.att === w.p) { w.act = ctl.pending.kind === 'shot' ? ctl.pending.finish || 'shot' : 'pass'; w.at = +(simTime - w.t).toFixed(2); w.tShot = simTime;
          if (w.act === 'shot') { const m = fivePos(w.p), H = attacks(w.p.team), T = BOT_SHOT_HOLD(); let o0 = 99, o1 = 99, d0 = 99, tw0 = 0;
            for (const o of foes(w.p)) { const t = fivePos(o), v = fiveVel(o), x = m.x - t.x, z = m.z - t.z, d = Math.hypot(x, z) || 1e-6, tw = Math.max(0, ((v.vx || 0) * x + (v.vz || 0) * z) / d);
              if (d < d0) { d0 = d; tw0 = tw; } o0 = Math.min(o0, d - tw * 0.45); o1 = Math.min(o1, botNearAt({ x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }, m, H, ownTop(o), T)); }
            w.now = +d0.toFixed(2); w.tw = +tw0.toFixed(2); w.old = +o0.toFixed(2); w.new = +o1.toFixed(2); sh = { p: w.p, tr: simTime + T, r: w }; } }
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
  const on = g => !(g.set && +g.set.catchShoot === 0), pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, sd = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)) : 0; };
  const ms = (a, d = 1) => `${mean(a).toFixed(d)} ± ${sd(a).toFixed(d)} [${Math.min(...a).toFixed(d)}..${Math.max(...a).toFixed(d)}]`;
  const shot = r => r.act === 'shot' && r.at <= 1.5;
  for (const size of [5, 2]) for (const sw of [false, true]) {
    const gs = G.filter(g => g.size === size && on(g) === sw).sort((a, b) => a.seed - b.seed); if (!gs.length) continue;
    const all = gs.flatMap(g => g.catches.map(c => ({ ...c, seed: g.seed }))), n = (q, f) => q.filter(f).length;
    console.log(`\n=== ${size}v${size}, catchShoot ${sw ? 1 : 0}: ${gs.length} games, seeds ${gs.map(g => g.seed).join(' ')} ===`);
    // line 1
    const T = all.filter(r => r.three && r.d < 9.5), op = T.filter(r => r.gap >= 1.8), cv = T.filter(r => r.gap < 1.8), mk = q => n(q, r => r.made);
    const csOp = op.filter(shot), csCv = cv.filter(shot);
    const other = gs.flatMap(g => g.shots.filter(s => !s.cs && !s.ft && (s.kind === 'jumper' || s.kind === 'set')));
    console.log(`L1 behind the arc: open ${op.length}, shot within 1.5 s ${csOp.length} (${pc(csOp.length, op.length)}), in ${mk(csOp)} (${pc(mk(csOp), csOp.length)}); covered ${cv.length}, shot ${csCv.length} (${pc(csCv.length, cv.length)}), in ${mk(csCv)} (${pc(mk(csCv), csCv.length)})`);
    console.log(`   per game, open catches shot: ${gs.map(g => { const o = g.catches.filter(r => r.three && r.d < 9.5 && r.gap >= 1.8); return n(o, shot) + '/' + o.length; }).join(' ')}`);
    console.log(`   per game, covered catches shot: ${gs.map(g => { const o = g.catches.filter(r => r.three && r.d < 9.5 && r.gap < 1.8); return n(o, shot) + '/' + o.length; }).join(' ')}`);
    const oT = other.filter(s => s.three), o2 = other.filter(s => !s.three);
    console.log(`   the other jump shots (not off a catch): threes ${oT.length}, in ${pc(n(oT, s => s.made), oT.length)}; twos ${o2.length}, in ${pc(n(o2, s => s.made), o2.length)}; all off-the-catch jump shots ${n(all, shot)}, in ${pc(mk(all.filter(shot)), n(all, shot))}`);
    // line 2
    const S1 = all.filter(r => shot(r) && r.real != null), miss = (q, k) => q.map(r => Math.abs(Math.max(0.6, r[k]) - r.real));
    const run = S1.filter(r => r.tw >= 2), cl = S1.filter(r => r.tw < 2);
    console.log(`L2 shots off the catch ${S1.length}: mean miss of the read from where the man really was at the release, old ${mean(miss(S1, 'old')).toFixed(2)} m, new ${mean(miss(S1, 'new')).toFixed(2)} m`);
    console.log(`   nearest man closing at 2 m/s or more (${run.length}): old ${mean(miss(run, 'old')).toFixed(2)}, new ${mean(miss(run, 'new')).toFixed(2)}; signed new - real ${mean(run.map(r => Math.max(0.6, r.new) - r.real)).toFixed(2)}; slower (${cl.length}): old ${mean(miss(cl, 'old')).toFixed(2)}, new ${mean(miss(cl, 'new')).toFixed(2)}`);
    const gm = gs.map(g => { const q = g.catches.filter(r => shot(r) && r.real != null); return [mean(miss(q, 'old')), mean(miss(q, 'new'))]; });
    console.log(`   per game (old/new): ${gm.map(([a, b]) => a.toFixed(2) + '/' + b.toFixed(2)).join(' ')}`);
    console.log(`   a man within 1 m at the release: ${n(S1, r => r.real < 1)} of ${S1.length} (per game ${gs.map(g => n(g.catches, r => shot(r) && r.real != null && r.real < 1)).join(' ')}); of those read by the new read as within 1 m: ${n(S1, r => r.real < 1 && r.new < 1)}; open at the catch: ${n(S1, r => r.real < 1 && r.gap >= 1.8)}`);
    // line 3
    const P = gs.flatMap(g => g.passes);
    for (const k of ['run', 'meet', 'set', 'stay']) { const q = all.filter(r => r.k === k), p = P.filter(x => x.k === k), cs = q.filter(shot), pts = q.filter(r => r.pts != null).map(r => r.pts);
      console.log(`L3 ${k.padEnd(4)}: passes ${p.length}, caught ${n(p, x => x.end === 'caught')}, lost ${n(p, x => x.end === 'lost')}, dead/other ${n(p, x => x.end !== 'caught' && x.end !== 'lost')}; stood still ${n(q, r => r.still)}; shot off it ${cs.length} (in ${mk(cs)}), drove ${n(q, r => r.dr && !shot(r))}, passed on ${n(q, r => r.act === 'pass')}, lost it ${n(q, r => r.act === 'gone')}; points from the catch ${mean(pts).toFixed(2)} (${pts.length})`); }
    console.log(`   stood still for it: ${n(all, r => r.still)} of ${all.length} (${pc(n(all, r => r.still), all.length)}); stay chosen ${n(all, r => r.k === 'stay')} of ${all.length}`);
    // line 4
    const per = gs.map(g => { const H = g.teams.home, A = g.teams.away, poss = H.box.poss + A.box.poss, pts = H.box.pts + A.box.pts, dec = [...H.dec, ...A.dec];
      return { cs: n(g.catches, shot), blk: H.blk + A.blk, tpa: H.box.tpa + A.box.tpa, tpm: H.box.tpm + A.box.tpm, fga: H.box.fga + A.box.fga, drv: dec.reduce((a, d) => a + (d.drive || 0), 0), lost: n(g.passes, x => x.end === 'lost'), passes: g.passes.length, poss, pts, ppp: pts / poss, stl: H.box.tovSteal + A.box.tovSteal }; });
    console.log('L4 a game: ' + ['cs', 'blk', 'tpa', 'tpm', 'fga', 'drv', 'passes', 'lost', 'stl', 'pts', 'poss'].map(k => `${k} ${ms(per.map(p => p[k]))}`).join('; ') + `; ppp ${ms(per.map(p => p.ppp), 3)}`);
    console.log('   seeds: ' + per.map((p, i) => `${gs[i].seed}: cs ${p.cs} blk ${p.blk} 3pa ${p.tpa} drv ${p.drv} lost ${p.lost} ppp ${p.ppp.toFixed(2)}`).join(' | '));
  }
}
