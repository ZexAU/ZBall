// Hand-overs of each kind from random moments. One worker: node hand.js --kind shot|layup|dunk|pick|catch|shield|jump --n 50 --seed 1   -> a JSON line a scene in out/hand-KIND-SEED.jsonl
// Every step's drawn joints (NM.F) are kept. At each change of who has the body (or ball): the glide of the foot that stood, the fastest joint in the quarter second after it beside the fastest in the half second before and after
// that window, the biggest leap of a joint in one step over what its speed before would carry it, how far the ball is from the nearer palm while it is in the hand.
'use strict';
const fs = require('fs'), { visit, rng, step, REST, arg, q, grab, dist } = require('./lib');
const HZ = 120, HOOP = 12.425, UP = { x: 0, y: 1, m: 1 };
(async () => {
  const kind = arg('--kind', 'shot'), TODAY = process.argv.includes('--today'), N = +arg('--n', 50), seed = +arg('--seed', 1), g = await visit(seed, 0), r = rng(seed * 7717 + kind.length * 31 + kind.charCodeAt(0)), F = fs.openSync(`out/hand-${kind}${TODAY ? '-today' : arg('--jump', '') === '0' ? '-asis' : ''}-${seed}.jsonl`, 'w');
  if (kind === 'dunk' && arg('--jump', '5.6') !== '0') g.run('P.jumpSpeed = ' + arg('--jump', '5.6'));
  for (let i = 0; i < N; i++) {
    const near = kind === 'layup' || kind === 'dunk', sg = r() < 0.5 ? -1 : 1, ang = (r() - 0.5) * 2.4, d0 = 5 + 3 * r(), x = near ? sg * (HOOP - d0 * Math.cos(ang)) : (r() - 0.5) * 20, z = near ? d0 * Math.sin(ang) : (r() - 0.5) * 11;
    g.run(`setState('free','check'); ctl.cooldown = 0; ctl.lastRelease = null; ctl.incoming = null; ctl.buffer = null; ctl.pending = null; Object.assign(stickShot, newStickShot()); pl.finGather = null; pl.dunkGrip = null; P.newMan = 1; playerBody.setTranslation({x:${x},y:PLFEET,z:${z}},true); nmReset({ x: ${x}, z: ${z}, yaw: ${r() * 6.28}, ball: ${!/pick|catch|jump/.test(kind)} });`);
    if (TODAY) g.run(`{ const has = !!NM.b; NM.b = null; P.newMan = 0; ctl.phase = 'hand'; ctl.t = 0; pl.grounded = true; CTX.att.anim = ANIM.player = animNewState(); if (has) placeHand(); }`);
    let a = r() * 6.28, until = 0, l = 1; const T = near ? 1.2 + 1.8 * r() : 0.4 + 1.6 * r(), still = r() < 0.2, dNear = kind === 'dunk' ? 2.6 + 1.2 * r() : 1.6 + 2 * r(), hold = 0.15 + 0.7 * r(), sw = r() * 1.5;
    if (/pick|catch|jump/.test(kind)) { const b = r() * 6.28, d = kind === 'catch' ? 3 + 3 * r() : 1 + 4 * r(), hi = kind === 'catch' ? 1.3 : kind === 'jump' ? 2.6 : r() < 0.4 ? 0.12 : 0.3 + 2 * r(), v = kind === 'catch' ? 4 + 5 * r() : 3 * r(), w = kind === 'catch' ? b + Math.PI : r() * 6.28;
      g.run(`ballBody.setGravityScale(1,true); ballBody.setTranslation({x:${x + d * Math.sin(b)},y:${hi},z:${z + d * Math.cos(b)}},true); ballBody.setLinvel({x:${v * Math.sin(w)},y:${kind === 'catch' ? 2.2 : kind === 'jump' ? 3 : 0},z:${v * Math.cos(w)}},true); ballBody.setAngvel({x:0,y:0,z:0},true);`); }
    const R = []; let ask = null, gone = null, got = null, err = null, landed = null; const secs = near ? 7 : 6, off = T + hold + 0.2 + r();
    for (let s = 0; s < secs * HZ; s++) {
      const t = s / HZ, o = R[R.length - 1]; let pad = {};
      if (t >= until) { until = t + 0.3 + 1.1 * r(); a = r() * 6.28; l = r() < 0.15 ? 0 : r() < 0.25 ? 0.5 : 1; }
      let sx = still && t < T + 0.6 ? 0 : l * Math.sin(a), sz = still && t < T + 0.6 ? 0 : l * Math.cos(a);
      const seek = (tx, tz) => { const dx = tx - o.J.P0[0], dz = tz - o.J.P0[2], d = Math.hypot(dx, dz) || 1; sx = dx / d; sz = dz / d; return d; };
      if (o && near && gone === null) { const d = seek(sg * (HOOP - 0.3), 0); if (ask === null && d < dNear) ask = t; }
      if (o && /pick|catch|jump/.test(kind) && got === null && !(kind === 'catch' && t < 0.5)) { seek(o.b[0], o.b[2]); if (kind === 'jump' && t > 0.15 && t < 0.2) pad.jump = true; }
      if (kind === 'shot' && t >= T && ask === null) ask = t;
      if (kind === 'shot' && Math.abs(t - sw) < 0.004) pad.jump = true;
      if (ask !== null && t < ask + (near ? 0.8 : hold)) pad.rs = UP; if (kind === 'dunk' && ask !== null && t < ask + 1) pad.sprint = true;
      if (kind === 'shield' && t >= T && t < off) pad.protect = true;
      try { step(g, { x: sx, y: -sz, ...pad }); if (TODAY) g.run("nmGamePose(1 / P.hz); NM.who = 'game'; NM.F = NM.G || NM.F;"); const q = grab(g); if (TODAY) q.who = q.pend ? 'game' : 'man', q.his = q.st === 'dribble', q.down = q.pf || [0, 0]; R.push(q); if (ask !== null && gone === null && q.st === 'free') gone = t; if (got === null && q.his) got = t; } catch (e) { err = String(e).slice(0, 200); break; }
    }
    // the changes
    const V = R.map((c, j) => { const o = {}; if (j) for (const k in c.J) o[k] = dist(c.J[k], R[j - 1].J[k]) * HZ; return o; }), C = [];
    for (let j = 61; j < R.length; j++) { const A = R[j - 1], B = R[j], to = A.who !== B.who ? B.who : (B.his !== A.his && B.who === 'man' ? (B.his ? 'ball in' : null) : null); if (!to) continue;
      const end = Math.min(R.length - 1, j + 30), peak = (k, a, b) => { let v = 0; for (let u = Math.max(1, a); u < Math.min(R.length, b); u++) v = Math.max(v, V[u][k]); return v; }; let ra = 0, rk = '', rv = 0, leap = 0, lk = '';
      for (const k in V[j]) { const v = peak(k, j, end), w = v / Math.max(1, peak(k, j - 60, j), peak(k, end, end + 60)); if (w > ra) { ra = w; rk = k; rv = v; }
        for (let u = j; u < Math.min(end, j + 6); u++) { const p = R[u].J[k], p1 = R[u - 1].J[k], p2 = R[u - 2].J[k], d = Math.hypot(p[0] - 2 * p1[0] + p2[0], p[1] - 2 * p1[1] + p2[1], p[2] - 2 * p1[2] + p2[2]); if (d > leap) { leap = d; lk = k; } } }
      let glide = 0; for (const [n, s] of [[0, 1], [1, -1]]) { const k = 'ball' + s; if (A.J[k][1] > 0.05 || (A.who === 'man' ? !A.down[n] : A.pf && !A.pf[n]) || !A.g) continue; const p = A.J[k]; for (let u = j; u < Math.min(R.length, j + 60); u++) { const c = R[u]; if (c.J[k][1] > 0.05 || (c.who === 'man' ? !c.down[n] : c.pf && !c.pf[n]) || !c.g) break; glide = Math.max(glide, Math.hypot(c.J[k][0] - p[0], c.J[k][2] - p[2])); } }
      C.push({ t: +(j / HZ).toFixed(3), to, from: A.who === 'game' ? 'game' : 'man', pend: B.pend || A.pend, mode: B.mode, ra: +ra.toFixed(2), rk, rv: +rv.toFixed(1), leap: +(leap * 100).toFixed(1), lk, glide: +(glide * 100).toFixed(1) }); }
    // the ball beside his nearer palm, while the game holds it for a shot or finish; and in his own hands
    let gap = 0, gapT = 0, own = 0; for (const c of R) { const p = Math.min(...[1, -1].map(s => dist(c.b, [0, 1, 2].map(u => (c.J['wr' + s][u] + c.J['hd' + s][u]) / 2)))); if (c.pend && c.st !== 'free' && c.who === 'game') { if (p > gap) { gap = p; gapT = c.t - R[0].t; } } if (c.his && c.bs === 'hand') own = Math.max(own, p); }
    let base = 0, bk = ''; for (let u = 62; u < R.length; u++) { if (C.some(c => u / HZ >= c.t - 0.02 && u / HZ < c.t + 0.4) || R[u].who !== 'man') continue; for (const k in R[u].J) { const p = R[u].J[k], p1 = R[u - 1].J[k], p2 = R[u - 2].J[k], d = Math.hypot(p[0] - 2 * p1[0] + p2[0], p[1] - 2 * p1[1] + p2[1], p[2] - 2 * p1[2] + p2[2]); if (d > base) { base = d; bk = k; } } }
    if (process.argv.includes('--keep')) fs.writeFileSync(`out/keep-${kind}${TODAY ? '-today' : arg('--jump', '') === '0' ? '-asis' : ''}-${seed}-${i}.json`, JSON.stringify(R));
    const L = R[R.length - 1], big = Math.max(...R.map(c => Math.max(Math.abs(c.p[0]), Math.abs(c.p[2])))), pends = [...new Set(R.map(c => c.pend).filter(Boolean))].join('+'), nan = R.some(c => !Number.isFinite(c.J.head1 || c.J.head[0]) || !Number.isFinite(c.b[0]));
    fs.writeSync(F, JSON.stringify({ kind, seed, i, pends, wait: ask !== null && gone !== null ? +(gone - ask).toFixed(3) : null, asked: ask, got, end: { who: L.who, st: L.st, g: L.g, his: L.his, pend: L.pend }, prot: R.some(c => c.mode === 'protect'), lostBall: kind === 'shield' && R.some(c => c.st !== 'dribble'), gap: +(gap * 100).toFixed(1), gapT: +gapT.toFixed(2), own: +(own * 100).toFixed(1), big: +big.toFixed(2), by: +Math.max(...R.map(c => c.b[1])).toFixed(2), nan, err, base: +(base * 100).toFixed(1), bk, C }) + '\n');
  }
})().catch(e => { console.error(e); process.exit(1); });
