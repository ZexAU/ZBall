// lane-read.js (M104): what the man with the ball believes about his way to the rim, against what is on the floor. 5v5 bot games, headless.
//   node tools/lane-read.js [--seeds 1-5] [--set laneAll=0] [--log DIR] [--show N]
// Each time a handler weighs his choice (ten times a second) while dribbling 2 to 14 m from the rim: does a defender's body stand on his straight line to the
// rim (its centre within --w m of the line, between him and the rim; now, not as he saw it), did he read the lane as open (V.lane over 0.6), was he driving?
// Then the drives (a spell of the choice 'drive'): how near the rim each got, and the game's own record: shots by kind, their chance, points, turnovers.
// Nothing in the game is touched: Bot.decide is wrapped and only read. --log DIR: each game's log (to compare two builds line for line).
'use strict';
const fs = require('fs'), path = require('path'), { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [S0, S1 = S0] = arg('--seeds', '1-5').split('-').map(Number), W = +arg('--w', 0.6), LOGD = arg('--log', null), SHOW = +arg('--show', 0), SIZE = +arg('--size', 5);
const RUN = TS.fromArgs(args);
const GAME = `(() => { ${TS.applyJs(RUN.settings)}
  ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`} __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, R = { n: 0, body: 0, open: 0, drivingOpen: 0, unseen: 0, late: 0, drives: [], bad: [], opts: {} };
  let dr = null; const end = () => { if (dr) R.drives.push(dr); dr = null; };
  const was = Bot.prototype.decide;
  Bot.prototype.decide = function (V) { was.call(this, V);
    const k = this.choice && this.choice.k, driving = k === 'drive';
    if (dr && (dr.b !== this.name || !driving)) end();
    if (driving) { if (!dr) dr = { b: this.name, t: simTime, from: V.dRim, near: V.dRim }; dr.near = Math.min(dr.near, V.dRim); }
    if (ctl.state !== 'dribble' || V.dRim < 2 || V.dRim > 14) return;
    R.n++; R.opts[k] = (R.opts[k] || 0) + 1;
    const on = players.filter(q => playerOn(q) && q.team !== CTX.att.team).map(q => { const t = fivePos(q), dx = t.x - V.p.x, dz = t.z - V.p.z; return { q, al: dx * V.ux + dz * V.uz, sd: Math.abs(-dx * V.uz + dz * V.ux) }; }).filter(o => o.al > 0 && o.al < V.dRim && o.sd < ${W});
    if (!on.length) return; R.body++;
    if (V.lane > 0.6) { R.open++; if (driving) R.drivingOpen++; if (on.some(o => o.q !== CTX.dfn && !(CTX.help === o.q))) R.unseen++;
      if (V.D && !on.some(o => { const s = V.D.find(d => d.q === o.q); return s && s.along > 0 && Math.abs(s.side) < ${W}; })) R.late++;   // he saw none of them on the line: they got there inside his reaction time
      R.bad.push({ t: +simTime.toFixed(2), me: CTX.att.id, dRim: +V.dRim.toFixed(2), lane: +V.lane.toFixed(2), near: V.near, speed: +V.closing.toFixed(1), who: on.map(o => o.q.id + ' al ' + o.al.toFixed(2) + ' sd ' + o.sd.toFixed(2)).join('; '), seen: V.D ? on.map(o => { const s = V.D.find(d => d.q === o.q); return s ? 'al ' + s.along.toFixed(2) + ' sd ' + s.side.toFixed(2) : 'no'; }).join('; ') : null }); } };
  while (rules.phase !== 'over' && simTime < 2400) { for (let i = 0; i < 12; i++) window.__demo.play(1, pad); if (dr && ctl.state !== 'dribble' && ctl.state !== 'held' ) end(); }
  Bot.prototype.decide = was; const b = rules.box, S = STATS.shots.filter(s => !s.ft);
  return JSON.stringify({ ...R, t: simTime, shots: S.map(s => ({ kind: s.kind, d: s.d, c: s.chance, made: s.made, three: s.three, blocked: s.blocked })), poss: b.home.poss + b.away.poss, pts: b.home.pts + b.away.pts, box: b, log: ${LOGD ? 'window.__log.lines()' : 'null'} });
})()`;
(async () => {
  const T = { n: 0, body: 0, open: 0, drivingOpen: 0, unseen: 0, late: 0, poss: 0, pts: 0, tov: 0, drives: [], shots: [], bad: [], opts: {} };
  for (let s = S0; s <= S1; s++) {
    const c = await createContext({ seed: s, logMax: 1e6, settings: { fiveOn: SIZE === 5 ? 1 : 0, mateOn: SIZE > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), g = JSON.parse(c.run(GAME));
    if (LOGD) { fs.mkdirSync(LOGD, { recursive: true }); fs.writeFileSync(path.join(LOGD, SIZE + 'v' + SIZE + '-' + s + '.txt'), g.log.join('\n')); }
    const tov = (g.box.home.tov || 0) + (g.box.away.tov || 0);
    console.log(`seed ${s}: sampled ${g.n}, body in the lane ${g.body}, read open ${g.open} (${(100 * g.open / g.body).toFixed(1)}%), driving ${g.drivingOpen}, a man past guard and helper there ${g.unseen}; possessions ${g.poss}, points ${g.pts}, turnovers ${tov}, shots ${g.shots.length}, sim ${g.t.toFixed(0)} s`);
    for (const k of ['n', 'body', 'open', 'drivingOpen', 'unseen', 'late', 'poss', 'pts']) T[k] += g[k]; T.tov += tov; T.drives.push(...g.drives); T.shots.push(...g.shots); T.bad.push(...g.bad.map(b => ({ seed: s, ...b }))); for (const k in g.opts) T.opts[k] = (T.opts[k] || 0) + g.opts[k];
  }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1], N = T.shots.length, by = {}; for (const s of T.shots) { const o = by[s.kind] = by[s.kind] || { n: 0, c: 0, m: 0, nc: 0 }; o.n++; if (s.made) o.m++; if (s.c != null) { o.c += s.c; o.nc++; } }
  const ch = T.shots.filter(s => s.c != null);
  console.log(`ALL: sampled ${T.n}, body in the lane ${T.body}, read open ${T.open} = ${(100 * T.open / T.body).toFixed(1)}%, driving then ${T.drivingOpen}; not yet on the line as he saw it, a reaction ago: ${T.late}`);
  console.log(`points a possession ${(T.pts / T.poss).toFixed(3)} (${T.pts}/${T.poss}), turnovers a possession ${(100 * T.tov / T.poss).toFixed(1)}%, shots ${N}, average chance ${(ch.reduce((a, s) => a + s.c, 0) / ch.length).toFixed(3)} (${ch.length} with one), blocked ${T.shots.filter(s => s.blocked).length}`);
  console.log('shots: ' + Object.entries(by).map(([k, o]) => `${k} ${o.n} (${(100 * o.n / N).toFixed(0)}%, made ${(100 * o.m / o.n).toFixed(0)}%${o.nc ? ', chance ' + (o.c / o.nc).toFixed(2) : ''})`).join(', '));
  const B = [[0, 1.5], [1.5, 3], [3, 5], [5, 8], [8, 99]]; console.log(`drives ${T.drives.length}, median start ${med(T.drives.map(d => d.from)).toFixed(1)} m, median nearest ${med(T.drives.map(d => d.near)).toFixed(1)} m; nearest: ` + B.map(([a, b]) => `${a}-${b} m ${T.drives.filter(d => d.near >= a && d.near < b).length}`).join(', '));
  console.log('choices while dribbling: ' + Object.entries(T.opts).map(([k, n]) => k + ' ' + (100 * n / T.n).toFixed(0) + '%').join(', '));
  for (const b of T.bad.slice(0, SHOW)) console.log(JSON.stringify(b));
})();
