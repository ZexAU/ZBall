// games.js WAY SEED0 N MIN [k=v,…]: whole 1v1 half-court games, bot against bot, the man on whoever has the ball side. What he carries, where he hands over, what the ball needs of him.
const GAME = process.env.GAME || '/home/user/game', M = require(GAME + '/sim/match.js'), S = require(GAME + '/sim/sim.js');
const [way, s0, n, min, extra] = process.argv.slice(2), sets = { manIn: +way }; for (const kv of (extra || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); sets[k] = isNaN(+v) ? v : +v; }
const HOOK = `(() => {
  const S = { t: 0, tm: 0, by: {}, why: {}, over: {}, back: 0, knock: {}, fin: {}, shots: 0, reach: [], arm: 0, tip: [], spd: [], sprint: 0, ball: 0, plv: [], places: 0, wall: 0, body: [], swing: [] };
  const why = () => !pl.grounded ? 'in the air' : pl.finGather ? 'gather for dunk or layup' : ctl.pending && ctl.pending.finish ? 'finish' : ctl.pending && ctl.pending.kind === 'shot' ? 'shot' : pl.facingLock ? 'landing of a shot' : footBound() ? 'dead ball, pivot foot' : stance.mode === 'protect' ? 'L2 protect' : rulesFtLock() ? 'free throw' : 'other';
  const add = (o, k, v = 1) => o[k] = (o[k] || 0) + v;
  const o = stepPlayer; stepPlayer = function (dt) { const p = CTX.att, R0 = p.man && p.man.act; o(dt);
    if (rules.on && rules.phase !== 'live') return;
    const R = p.man, on = P.manIn > 0 ? !!(R && R.act) : pl.grounded; S.t += dt; if (on) S.tm += dt; else add(S.why, why(), dt); add(S.by, ctl.state + (on ? ' man' : ' game'), dt);
    if (R0 && !on) add(S.over, why()); if (!R0 && on) S.back++;
    const v = Math.hypot(pl.vx, pl.vz); if (ctl.state === 'dribble') { S.spd.push(v); if (frameInput.sprint) S.sprint++; S.ball++;
      if (on && P.manIn > 0 && R.J && ctl.phase === 'hand') { const J = R.J, k = stance.hand > 0 ? 'R' : 'L', d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), b = ballBody.translation(), pp = playerBody.translation();
        const top = { x: b.x, y: b.y + P.ballRadius, z: b.z }, sh = J['sh' + k], A = d(sh, J['elbow' + k]) + d(J['elbow' + k], J['wrist' + k]) + d(J['wrist' + k], J['tip' + k]); S.arm = A; S.reach.push(d(sh, top)); S.tip.push(d(J['tip' + k], top)); S.body.push(Math.hypot(b.x - pp.x, b.z - pp.z)); } }
  };
  { const k = knockLoose; knockLoose = function (i, r, d) { add(S.knock, String(r).replace(/^off .*/, 'off a body')); return k(i, r, d); }; }
  { const b = beginFinish; beginFinish = function (k) { add(S.fin, k); return b(k); }; }
  return S; })()`;
const q = (a, p) => { a.sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : NaN; };
(async () => { const T = []; const mk = S.Sim.create; S.Sim.create = async o => { const s = await mk.call(S.Sim, o); T.push(s.run(HOOK)); return s; };
  const box = { pts: [0, 0], fga: 0, stl: 0, tov: 0 }; let sim = 0, wall = 0;
  for (let i = 0; i < +n; i++) { const r = await M.runMatch({ seed: +s0 + i, minutes: +min, rules: 'half', settings: { ...sets }, log: false }); sim += r.simTime; wall += r.wallMs; box.pts[0] += r.box.home.pts; box.pts[1] += r.box.away.pts; box.fga += r.shots.length; }
  const sum = k => { const o = {}; for (const t of T) for (const x in t[k]) o[x] = (o[x] || 0) + t[k][x]; return o; }, tot = k => T.reduce((a, t) => a + t[k], 0), all = k => [].concat(...T.map(t => t[k])), f = (o, d = 1) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (+v.toFixed(d))).join(', '), mins = tot('t') / 60;
  console.log(`way ${way} ${extra || ''} seeds ${s0}..${+s0 + +n - 1}, ${min} min each; live time ${mins.toFixed(1)} min; points ${box.pts}; shots ${box.fga}; ${(sim / (wall / 1000)).toFixed(0)}x real time`);
  console.log(' the man (or, way 0, the floor) has him', (100 * tot('tm') / tot('t')).toFixed(0) + '% of live time; otherwise, s a live minute:', f(Object.fromEntries(Object.entries(sum('why')).map(([k, v]) => [k, v / mins]))));
  console.log(' seconds by ball:', f(sum('by'), 0)); console.log(' hand-overs a live minute:', f(Object.fromEntries(Object.entries(sum('over')).map(([k, v]) => [k, v / mins]))), '| back to him', (tot('back') / mins).toFixed(1));
  const sp = all('spd'); console.log(' speed dribbling, mid/p90/most', [0.5, 0.9, 1].map(p => q(sp, p).toFixed(2)).join(' / '), '; asks for a sprint', (100 * tot('sprint') / tot('ball')).toFixed(0) + '% of the dribble');
  console.log(' ball lost:', f(sum('knock'), 0)); console.log(' finishes begun:', f(sum('fin'), 0));
  if (+way) { const a = Math.max(...T.map(t => t.arm)), r = all('reach'), t = all('tip'); console.log(' ball in the hand: shoulder to top of ball mid/p90/most', [0.5, 0.9, 1].map(p => q(r, p).toFixed(2)).join(' / '), `; arm ${a.toFixed(2)}; past the arm`, (100 * r.filter(x => x > a).length / r.length).toFixed(1) + '%; his own fingertips from the ball', [0.5, 0.9].map(p => q(t, p).toFixed(2)).join(' / ')); }
})();
