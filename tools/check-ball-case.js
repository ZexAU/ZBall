// check-ball-case.js (M183, P.placeSee; from ZBallSwarm round 3, job 5): what does a bot do with a check ball? Half court, headless, IQ 100, fouls off, explore 0.
//   node tools/check-ball-case.js [--seeds 31,32] [--size 2|1] [--minutes 2] [--person] [--list]
// Plays the same game with placeSee 0 and 1. For every check ball given to a bot: when he first chooses, how far off he takes his man to be, how far that man is, and how far that man moved since the
// moment the bot saw him (a miss of over half a metre that this does not explain is a misjudgement; none may be left with the switch on: exit 1); then the first 3 s: a jump shot by how far off the nearest man
// is at the release and by its contest, beside the contest he expected as he chose it; a dunk or layup, made, blocked or knocked out of his hands in the gather; a pass, the ball lost, a drive (1.5 m nearer the rim); and how long he stands still, beside his own reaction and decision time.
// --look (M187, P.lookStill): plays it with lookStill 0 and 1 instead (placeSee 1) and says how far he moves from the check to his first choice, how near that brings him to his man, and how far off the
// rim he faces then; exit 1 if any moved over 0.05 m with the switch on. --gap 1.0: his man is put that far in front of him.
// --person: Blue 1 is a person's player on a script: with the ball he runs in and shoots, guarding he stands where he was put, in front of the bot.
'use strict';
const { createContext } = require('../sim/context');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SEEDS = arg('--seeds', '31,32').split(',').map(Number), SIZE = +arg('--size', 2), MIN = +arg('--minutes', 2), PERSON = args.includes('--person'), LIST = args.includes('--list'), LOOK = args.includes('--look'), GAP = +arg('--gap', 0);

const GAME = `(() => {
  teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);
  const me = players.find(p => p.id === 'home1'); ${PERSON ? "me.ctrl = 'pad';" : ''}
  __reseed();
  const N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = []; let R = null, trail = [], mineT = null, blk = false;
  const at = p => p === CTX.dfn ? defBody.translation() : p === CTX.att ? playerBody.translation() : fivePos(p), gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const place = rulesPlaceYou; rulesPlaceYou = function (a, H, kind) { place.apply(this, arguments); trail = []; if (R) out.push(R); R = null;
    if (!/^Check ball/.test(kind)) return; const m = CTX.att; if (m.ctrl !== 'bot') return;
    const p = playerBody.translation(), gd = ${GAP}; if (gd) { const l = Math.hypot(H.x - p.x, H.z - p.z), y = defBody.translation().y, q = { x: p.x + (H.x - p.x) / l * gd, y, z: p.z + (H.z - p.z) / l * gd }; defBody.setTranslation(q, true); defBody.setNextKinematicTranslation(q); }
    R = { t: simTime, who: m.id, team: m.team, guard: CTX.dfn.id, H: { x: H.x, z: H.z }, p0: { x: p.x, z: p.z }, d0: Math.hypot(H.x - p.x, H.z - p.z), first: null, seq: [], act: null, need: null, shot: null, pass: null, lost: null, drive: null, strip: null, gather: null }; };
  const dec = Bot.prototype.decide; Bot.prototype.decide = function (V) { const r = dec.apply(this, arguments);
    if (R && CTX.att.id === R.who && !R.shot) { const k = this.choice && this.choice.k, dt = simTime - R.t;
      if (!R.first) { const g = at(CTX.dfn), lag = this.eyes ? this.eyes.age : this.react + this.iq.readLag(), old = trail.reduce((a, o) => o.t <= simTime - lag + 1e-9 ? o : a, trail[0] || { x: g.x, z: g.z });
        R.first = { dt, went: gap(V.p, R.p0), off0: angDeg(Math.atan2(V.ux, V.uz) - pl.yaw), takes: V.dDef, real: gap(g, V.p), moved: gap(old, g), off: V.q ? gap(V.q, g) : null, k }; }
      if (k === 'shoot' && this.choice.f) R.exp = this.choice.f.contest;
      if (dt <= 3 && R.seq[R.seq.length - 1] !== k) R.seq.push(k); }
    return r; };
  const ss = statsShotStart; statsShotStart = function (from, aim, kind) { ss.apply(this, arguments); if (kind !== 'shot' || !R || R.shot || !STATS.cur) return;
    const c = STATS.cur, dt = simTime - R.t; if (c.team !== R.team) return; const f = shotFeet(), near = Math.min(...players.filter(q => playerOn(q) && q.team !== c.team).map(q => gap(at(q), f)));
    R.shot = { dt, c, near, exp: R.exp, own: c.player === R.who }; };
  while (rules.phase !== 'over' && simTime < 900) {
    let pad = N;
    ${PERSON ? `if (CTX.att === me && rules.phase === 'live' && (ctl.state === 'held' || ctl.state === 'dribble')) { if (mineT === null) mineT = simTime; const t = simTime - mineT, H = HOOPS[0], p = playerBody.translation();
      pad = !rules.cleared ? { ...N, ...botStick(p.x - H.x, p.z - H.z) } : t < 1.2 ? { ...N, ...botStick(H.x - p.x, H.z - p.z + (out.length % 3 - 1) * 2) } : (t - 1.2) % 1.5 < 0.45 ? { ...N, rs: { x: 0, y: 1, m: 1 } } : N; if (!rules.cleared) mineT = simTime; }
    else mineT = null;` : ''}
    window.__demo.play(1, pad);
    if (!R) continue;
    const dt = simTime - R.t; if (CTX.dfn.id === R.guard) { const g = at(CTX.dfn); trail.push({ t: simTime, x: g.x, z: g.z }); }
    if (dt > 3) { if (!R.done) { R.done = true; } continue; }
    const mine = CTX.att.id === R.who, p = playerBody.translation(), st = ctl.state;
    if (mine && CTX.att.bot && CTX.att.bot.got && R.need === null && P.placeSee > 0) R.need = CTX.att.bot.got.need;
    if (R.act === null && (!mine || gap(p, R.p0) > 0.15 || ctl.pending || pl.finGather || st !== 'held')) R.act = dt;
    if (mine && pl.finGather) R.gather = pl.finGather.kind;
    if (mine && !R.drive && R.d0 - Math.hypot(R.H.x - p.x, R.H.z - p.z) > 1.5 && (st === 'held' || st === 'dribble')) R.drive = dt;
    const lr = ctl.lastRelease; if (!R.pass && !R.shot && lr && lr.t > R.t && lr.kind !== 'shot') R.pass = dt;
    if (R.gather === 'dunk' && !R.shot && !R.strip && st === 'free' && !(lr && lr.t > R.t)) R.strip = dt;
    if (!R.lost && !R.shot && (rules.poss !== R.team || rules.phase === 'dead')) R.lost = dt;
  }
  if (R) out.push(R);
  return JSON.stringify(out.map(r => ({ ...r, whole: !!r.done || !!r.shot || !!r.lost, shot: r.shot && { dt: r.shot.dt, exp: r.shot.exp, near: r.shot.near, own: r.shot.own, kind: r.shot.c.kind, contest: r.shot.c.contest, made: !!r.shot.c.made, blocked: !!r.shot.c.blocked } })));
})()`;

const mean = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN, f2 = v => v === null || v === undefined || isNaN(v) ? '-' : v.toFixed(2);
(async () => {
  let bad = 0;
  for (const on of [0, 1]) {
    const rows = [];
    for (const seed of SEEDS) {
      const g = await createContext({ seed, logMax: 1e5, settings: { ...(LOOK ? { lookStill: on } : { placeSee: on }), fiveOn: 0, mateOn: SIZE === 2, defOn: true, rulesMode: 'half', gameMinutes: MIN, explore: 0, oppIQ: 100, foulsOn: false } });
      rows.push(...JSON.parse(g.run(GAME)).map(r => ({ seed, ...r })));
    }
    if (LOOK) { const W = rows.filter(r => r.first), w = W.map(r => r.first.went), ks = {}; for (const r of W) ks[r.first.k] = (ks[r.first.k] || 0) + 1;
      console.log(`lookStill ${on}: ${SIZE}v${SIZE} half court${PERSON ? ', a person\'s player guards' : ''}${GAP ? ', put ' + GAP.toFixed(1) + ' m in front of him' : ''}, seeds ${SEEDS.join(', ')}: ${W.length} check balls; he moves ${f2(mean(w))} m (${f2(Math.min(...w))} to ${f2(Math.max(...w))}) before his first choice, after ${f2(mean(W.map(r => r.first.dt)))} s; his man is then ${f2(mean(W.map(r => r.first.real)))} m off (nearest ${f2(Math.min(...W.map(r => r.first.real)))}); he faces ${f2(mean(W.map(r => r.first.off0)))} deg off the rim; chooses ${Object.entries(ks).map(([k, v]) => k + ' ' + v).join(', ')}`);
      if (on) bad = w.filter(x => x > 0.05).length; continue; }
    const F = rows.filter(r => r.first), miss = F.filter(r => Math.abs(r.first.takes - r.first.real) > 0.5), un = miss.filter(r => Math.abs(r.first.takes - r.first.real) > r.first.moved + 0.1), S = rows.filter(r => r.shot && r.shot.dt <= 3), n = rows.length, J = S.filter(r => /set|jumper/.test(r.shot.kind)), D = S.filter(r => r.shot.kind === 'dunk'), L = S.filter(r => !/set|jumper|dunk/.test(r.shot.kind));
    const ks = {}; for (const r of F) ks[r.first.k] = (ks[r.first.k] || 0) + 1;
    const sum = a => a.length + ' (' + a.filter(r => r.shot.made).length + ' made, ' + a.filter(r => r.shot.blocked).length + ' blocked)';
    console.log(`\n## ${LOOK ? 'lookStill' : 'placeSee'} ${on}: ${SIZE}v${SIZE} half court${PERSON ? ', a person\'s player guards' : ''}, seeds ${SEEDS.join(', ')}, ${MIN} minutes: ${n} check balls to a bot`);
    if (LIST) { console.log('| seed | at | who | first choice after | takes his man to be | he is | he moved since seen | chooses | within 3 s |\n|---|---|---|---|---|---|---|---|---|');
      for (const r of rows) console.log(`| ${r.seed} | ${r.t.toFixed(1)} | ${r.who} | ${r.first ? [f2(r.first.dt), f2(r.first.takes), f2(r.first.real), f2(r.first.moved), r.seq.join(' ')].join(' | ') : '- | - | - | - | -'} | ${[r.pass && 'pass ' + f2(r.pass), r.drive && 'drive ' + f2(r.drive), r.strip && 'dunk knocked away ' + f2(r.strip), r.shot && r.shot.dt <= 3 && r.shot.kind + ' ' + f2(r.shot.dt) + ' (man ' + f2(r.shot.near) + ' m, contest ' + f2(r.shot.contest) + ', he expected ' + f2(r.shot.exp) + (r.shot.blocked ? ', BLOCKED' : r.shot.made ? ', in' : ', missed') + ')', r.lost && 'lost ' + f2(r.lost)].filter(Boolean).join(', ')} |`); }
    console.log(`misjudged his man by over 0.5 m: ${miss.length} of ${F.length} (not explained by what the man moved since he was seen: ${un.length}); first choice after ${f2(mean(F.map(r => r.first.dt)))} s (${f2(Math.min(...F.map(r => r.first.dt)))} to ${f2(Math.max(...F.map(r => r.first.dt)))}); first choice: ${Object.entries(ks).map(([k, v]) => k + ' ' + v).join(', ')}`);
    const by = (a, b) => sum(J.filter(r => r.shot.near >= a && r.shot.near < b)), own = J.filter(r => r.shot.own && r.shot.exp !== undefined);
    console.log(`the first 3 s: jump shot, the nearest man at the release under 1.2 m off ${by(0, 1.2)}, 1.2 to 1.8 m ${by(1.2, 1.8)}, further ${by(1.8, 99)}; contest 0.4 or more ${sum(J.filter(r => r.shot.contest >= 0.4))}; his own: he expected a contest of ${f2(mean(own.map(r => r.shot.exp)))}, it was ${f2(mean(own.map(r => r.shot.contest)))}; within 1 s ${S.filter(r => r.shot.dt <= 1).length}, 1 to 3 s ${S.filter(r => r.shot.dt > 1).length}; contest on the jump shots ${f2(mean(J.map(r => r.shot.contest)))}`);
    console.log(`  dunk ${sum(D)}, knocked out of his hands in a dunk's gather ${rows.filter(r => r.strip).length}; layup ${sum(L)}; passed ${rows.filter(r => r.pass).length}, drove ${rows.filter(r => r.drive).length}, lost ${rows.filter(r => r.lost && r.lost <= 3).length}`);
    const act = rows.filter(r => r.act !== null), late = rows.filter(r => on && r.need !== null && (r.act === null || r.act > r.need + 0.05));
    console.log(`stands still ${f2(mean(act.map(r => r.act)))} s (longest ${f2(Math.max(...act.map(r => r.act)))}; ${rows.filter(r => r.act === null).length} not moved in 3 s)${on ? `; his reaction and decision time ${f2(mean(rows.filter(r => r.need !== null).map(r => r.need)))} s; still over 0.05 s past it: ${late.length}` + (late.length ? ' (' + late.map(r => r.seed + ' at ' + r.t.toFixed(1) + ': ' + (r.act === null ? 'over 3' : f2(r.act - r.need)) + ' s past').join('; ') + ')' : '') : ''}`);
    if (on) bad = un.length;
  }
  if (bad) process.exitCode = 1;
})();
