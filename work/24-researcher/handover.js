// handover.js PAGE SEED SECONDS WAY: two bots play a half-court game in the page (drawing counted, nothing painted); how far his pose and the game's are apart when one hands over to the other, and where the drawn hand is on the ball
const { open } = require('./look.js'), [PAGE, seed, secs, way] = process.argv.slice(2);
(async () => { const { b, page, errors } = await open();
  const r = await page.evaluate(([seed, secs, way]) => {
    let s = seed; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    renderer.render = () => {}; P.manNoBall = 0; ballMesh.visible = true; P.manIn = way; P.teamSize = 1; if (P.mateOn) mateSetOn(false, true); defSetOn(true, true); P.rulesMode = 'half'; watchSet(true); rulesStart(); last = 1000; let T = 1000;
    const E = [], H = { game: [], man: [] }, slip = { fade: [], man: [], game: [] }, wv = { fade: [], man: [], game: [] }; let cur = null;
    const N = [['P0'], ['nb'], ['head'], ...[1, -1].flatMap(k => ['hip', 'knee', 'ank', 'ball', 'sh', 'el', 'wr', 'hd'].map(n => [n, k]))], at = (J, [n, k]) => k ? J[n][k] : J[n], snap = J => N.map(n => at(J, n).clone());
    const o = manDrawn; manDrawn = function (p, g, D) { const out = o(p, g, D); if (p) { p.__g = g; p.__d = out; } return out; };
    const why = () => !pl.grounded ? 'jump or shot, off the floor' : pl.finGather ? 'gather for dunk or layup' : ctl.pending && ctl.pending.finish ? 'finish' : ctl.pending && ctl.pending.kind === 'shot' ? 'shot' : ctl.pending ? 'pass' : pl.facingLock ? 'landing' : footBound() ? 'dead ball, pivot' : stance.mode === 'protect' ? 'L2 protect' : 'other';
    const st = {};
    for (let i = 0; i < secs * 60; i++) { T += 1000 / 60; frame(T); if (rules.phase !== 'live') { for (const k in st) delete st[k]; continue; }
      const p = CTX.att, R = p.man; if (!p.__d) continue; const J = snap(p.__d), G = snap(p.__g), act = !!(R && R.act), q = st[p.id];
      if (R && R.last && q && way && act !== q.act) { const L = snap(R.last), a = act ? L : q.J, c = G; // his pose against the game's, both from the hips
        const d = a.map((v, j) => v.clone().sub(a[0]).distanceTo(c[j].clone().sub(c[0]))); E.push({ to: act ? 'back to him' : why(), mean: d.reduce((x, y) => x + y, 0) / d.length, most: Math.max(...d), foot: Math.max(d[6], d[14]), hand: Math.max(d[10], d[18]), yaw: 0 }); q.fade = 11; }
      const f = q ? Math.max(0, (q.fade || 0) - 1) : 0;
      if (q && q.p === p) { const m = J.map((v, j) => v.distanceTo(q.J[j])), kind = f > 0 ? 'fade' : act ? 'man' : 'game'; for (const j of [6, 14]) if (J[j].y < 0.05 * 1.9 && q.J[j].y < 0.05 * 1.9) slip[kind].push(m[j] * 100); wv[kind].push(Math.max(...J.map((v, j) => v.clone().sub(J[0]).distanceTo(q.J[j].clone().sub(q.J[0])))) * 60); }
      st[p.id] = { p, J, act, fade: f };
      if (ctl.state === 'dribble' && ctl.phase === 'hand') { const k = stance.hand > 0 ? -1 : 1, h = p.__d.hd[k].clone().lerp(p.__d.wr[k], 0.4); H[act ? 'man' : 'game'].push(h.distanceTo(ballMesh.position) - P.ballRadius); }
    }
    const q = (a, p) => { a.sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(3) : null; }, by = {}; for (const e of E) (by[e.to] = by[e.to] || []).push(e);
    return { t: simTime, ev: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, { n: v.length, 'mean joint gap m': q(v.map(e => e.mean), 0.5), 'foot m': q(v.map(e => e.foot), 0.5), 'hand m': q(v.map(e => e.hand), 0.5), 'worst joint mid/p90': [q(v.map(e => e.most), 0.5), q(v.map(e => e.most), 0.9)] }])),
      'hand to ball surface m, mid/p90': { man: [q(H.man, 0.5), q(H.man, 0.9), H.man.length], game: [q(H.game, 0.5), q(H.game, 0.9), H.game.length] }, 'low toe moves cm a frame, mid/p90': Object.fromEntries(Object.entries(slip).map(([k, v]) => [k, [q(v, 0.5), q(v, 0.9), v.length]])), 'fastest joint m/s from the hips, mid/p99': Object.fromEntries(Object.entries(wv).map(([k, v]) => [k, [q(v, 0.5), q(v, 0.99)]])) };
  }, [+seed, +secs, +way]);
  console.log('way', way, 'seed', seed, JSON.stringify(r, null, 1).replace(/\n\s+(?=[\d\]])/g, ' '), errors.filter(e => !/ERR_FAILED/.test(e))); await b.close(); })();
