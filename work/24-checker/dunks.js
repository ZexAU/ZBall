// dunks.js GAME MODE SEED0 N: whole bot games as in the data file (half court, 3 min), counting finishes begun. MODE: today | man | capped (today's man in a copy of the game whose moveSpeedMult holds R2 to 5.05 m/s, see capped.sh: is it the missing sprint that costs the dunks?)
// Also: how often a man who has NOT got the ball any more is still drawn as the recorded man, and how far from his own body.
const [GAME, MODE, S0, N] = process.argv.slice(2), S = require(GAME + '/sim/sim.js'), M = require(GAME + '/sim/match.js');
const HOOK = `(() => { const S = { fin: {}, clos: [], live: 0, stale: 0, far: [], top: 0, piv: [], pivWrong: 0 };
  { const b = beginFinish; beginFinish = function (k) { S.fin[k] = (S.fin[k] || 0) + 1; return b(k); }; }
  let had = null; const o = stepPlayer; stepPlayer = function (dt) { o(dt); if (rules.on && rules.phase !== 'live') return; S.live++; S.top = Math.max(S.top, Math.hypot(pl.vx, pl.vz) * (pl.grounded ? 1 : 0));
    const d = CTX.dfn, R = d && d.man; if (P.manIn > 0 && R && R.act && R.J) { S.stale++; const t = defBody.translation(); S.far.push(Math.hypot(R.J.pelvis.x - t.x, R.J.pelvis.z - t.z)); }
    const pv = ctl.pivot && ctl.pivot.foot ? ctl.pivot : null, A = CTX.att.man; if (pv && had !== pv && A && A.J && A.lastT > simTime - 0.5) { const J = A.J, me = pv.foot > 0 ? 'R' : 'L', ot = pv.foot > 0 ? 'L' : 'R', q = n => Math.hypot(J['toe' + n].x - pv.x, J['toe' + n].z - pv.z); S.piv.push(q(me)); if (q(ot) < q(me)) S.pivWrong++; } had = pv; if (A && A.act) A.lastT = simTime; };
  return S; })()`;
const T = [], mk = S.Sim.create; S.Sim.create = async o => { const s = await mk.call(S.Sim, o); T.push(s.run(HOOK)); return s; };
(async () => { for (let i = 0; i < +N; i++) await M.runMatch({ seed: +S0 + i, minutes: 3, rules: 'half', settings: { manIn: MODE === 'man' ? 1 : 0 }, log: false });
  const o = { MODE, S0, N, layup: 0, dunk: 0, live: 0, stale: 0, far: [], piv: [], pivWrong: 0, top: 0 }; for (const t of T) { o.layup += t.fin.layup || 0; o.dunk += t.fin.dunk || 0; o.live += t.live; o.stale += t.stale; o.far.push(...t.far); o.piv.push(...t.piv); o.pivWrong += t.pivWrong; o.top = Math.max(o.top, t.top); }
  const q = (a, p) => a.length ? +a.sort((x, y) => x - y)[Math.floor(p * (a.length - 1))].toFixed(2) : null; o.far = [q(o.far, .5), q(o.far, .9), q(o.far, 1)]; o.pivN = o.piv.length; o.piv = [q(o.piv, .5), q(o.piv, .9)]; o.live /= 120; o.stale /= 120; console.log(JSON.stringify(o)); })();
