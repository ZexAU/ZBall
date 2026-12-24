// sticks.js (26-checker): my own sticks, both sides, as plain script text that runs in the game's scope (in Node by run.js, in the page by page.js). Written before the researcher's person.js was opened.
// CK.off(style): attacks. CK.def(style): guards. Both see the other man CK.lag s late, and work only the pad's fields.
var CK = { lag: 0.25, wait: 1.2, arc: 2.2, h: [], S: null, D: null, n: -1 };
CK.see = function () {   // the two men and the ball as they were CK.lag ago; the speed from two sights 0.1 s apart
  const p = playerBody.translation(), t = defBody.translation(), b = ballBody.translation(); if (CK.n !== DUEL.n) { CK.n = DUEL.n; CK.h = []; CK.S = null; CK.D = null; }
  CK.h.push({ t: simTime, a: [p.x, p.z], g: [t.x, t.z], b: [b.x, b.z] }); while (CK.h.length > 2 && CK.h[1].t <= simTime - CK.lag - 0.1) CK.h.shift();
  let i = CK.h.length - 1; while (i > 0 && CK.h[i].t > simTime - CK.lag) i--; const o = CK.h[0], q = CK.h[i], T = q.t - o.t || 1, v = k => [(q[k][0] - o[k][0]) / T, (q[k][1] - o[k][1]) / T]; return { a: q.a, g: q.g, b: q.b, va: v('a'), vg: v('g'), vb: v('b') };
};
CK.styles = ['plain', 'stop', 'hands', 'back', 'arc', 'feint', 'walk', 'runup', 'chest', 'zigzag'];
CK.off = function (style) {
  const o = { ...BOT_NEUTRAL }, s = CK.see(), p = playerBody.translation(), H = HOOPS[0], now = simTime; if (DUEL.phase !== 'live') { CK.S = null; return o; }
  let S = CK.S; if (!S) { S = CK.S = { t0: now, side: Math.random() < 0.5 ? 1 : -1, ph: 'go', at: now, style: style === 'mix' ? CK.styles[Math.floor(Math.random() * CK.styles.length)] : style, shot: 0, up: false, done: false, st: now }; CK.kind = S.style; if (S.style === 'runup') S.ph = 'out'; }
  const dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, gx = s.g[0] - p.x, gz = s.g[1] - p.z, al = gx * ux + gz * uz, la = gx * uz - gz * ux, R = Math.hypot(gx, gz), left = 14 - (now - S.t0);
  if (S.shot) { const pd = ctl.pending; if (!S.up && (!pd || !pd.held || shotMeterValue(pd) < shooterRelease(pl).at - 0.01) && now - S.shot < 1.5) o.rs = { x: 0, y: 1, m: 1 }; else S.up = true; if (!pd) Object.assign(o, botStick(dx, dz, 1)); if (S.up && ctl.state === 'dribble' && now - S.shot > 2) { S.shot = 0; S.up = false; } return o; }
  if (ctl.state === 'free') return now - LOOSE.t0 > CK.lag ? Object.assign(o, botStick(s.b[0] + s.vb[0] * 0.3 - p.x, s.b[1] + s.vb[1] * 0.3 - p.z, 1)) : o;
  if (d < 2.3 || left < 3) { S.shot = now; return o; }             // a driver: he shoots near the rim, or when the time is nearly up
  const front = al > 0.1 && Math.abs(la) < 0.9; let wide = S.style === 'arc' ? CK.arc : 1.0, k = 1;
  const to = (x, z, m = 1) => Object.assign(o, botStick(x - p.x, z - p.z, m)), past = () => al > 0.1 && Math.abs(la) < wide + 0.1 ? to(s.g[0] + uz * S.side * wide + ux * 0.2, s.g[1] - ux * S.side * wide + uz * 0.2, k) : to(H.x, H.z, k);
  if (S.style === 'chest') return to(H.x, H.z);
  if (S.ph === 'out') { if (now - S.at < 1.0 && d < 9.5) return Object.assign(o, botStick(-1, p.z > 0 ? -0.3 : 0.3, 1)); /* straight up the court, off the side line */ S.ph = 'go'; S.at = now; }
  if (S.style === 'walk' && !S.done) { if (R > 1.7 && now - S.t0 < 2.5) k = 0.45; else { S.done = true; S.side = la > 0 ? -1 : 1; } }
  if (S.style === 'zigzag' && now - S.at > 0.55) { S.at = now; S.side = -S.side; }
  if (S.ph === 'go' && front && R < 1.9 && now - S.st > (S.tried ? 1.2 : CK.wait)) {
    S.st = now; S.tried = true;
    if (S.style === 'stop') { S.ph = 'stop'; S.at = now; if (Math.random() < 0.5) S.side = -S.side; }
    if (S.style === 'back') { S.ph = 'back'; S.at = now; S.side = -S.side; }
    if (S.style === 'hands') { S.side = -S.side; if (nmOn()) o.jump = true; else requestMove('cross', 'my stick'); }
    if (S.style === 'feint') { S.ph = 'feint'; S.at = now; S.side = -S.side; }
    if (S.style === 'arc' || S.style === 'runup' || S.style === 'plain' || S.style === 'walk') { if (now - S.t0 > 3) S.side = la > 0 ? -1 : 1; }
  }
  if (S.ph === 'stop') { if (now - S.at < 0.4) return o; S.ph = 'go'; }
  if (S.ph === 'back') { if (now - S.at < 0.35) return Object.assign(o, botStick(-ux, -uz, 1)); S.ph = 'go'; }
  if (S.ph === 'feint') { if (now - S.at < 0.25) return Object.assign(o, botStick(-uz * S.side, ux * S.side, 1)); S.ph = 'go'; }
  past(); return o;
};
CK.def = function (style, gap = 1.4) {   // l2: L2 held whenever his man is near and not by him; no: never; own: L2 only against a slow man near his place; still: L2 held near and the stick let go there (the game's own help does the rest)
  const o = { ...BOT_NEUTRAL }, s = CK.see(), t = defBody.translation(), H = HOOPS[0]; if (DUEL.phase !== 'live') return o;
  if (ctl.state === 'free' && !DUEL.s.shot) return Object.assign(o, botStick(s.b[0] + s.vb[0] * 0.3 - t.x, s.b[1] + s.vb[1] * 0.3 - t.z, 1));
  const ax = s.a[0] + s.va[0] * 0.35, az = s.a[1] + s.va[1] * 0.35, hx = H.x - ax, hz = H.z - az, hd = Math.hypot(hx, hz) || 1, g = Math.min(gap, hd * 0.7), wx = ax + hx / hd * g - t.x, wz = az + hz / hd * g - t.z, w = Math.hypot(wx, wz), m = Math.min(1, w / 0.4);
  const R = Math.hypot(s.a[0] - t.x, s.a[1] - t.z), sp = Math.hypot(s.va[0], s.va[1]), off = angDeg(Math.atan2(t.x - s.a[0], t.z - s.a[1]) - Math.atan2(H.x - s.a[0], H.z - s.a[1])), near = R < 3.5 && off < 90;
  o.protect = style === 'l2' || style === 'still' ? near : style === 'own' ? near && sp < 2.8 && w < 0.9 : false;
  if (style === 'still' && near) return o; if (w < 0.08) return o; const q = o.protect && def.stanceOn ? defStanceInput(wx / w, wz / w) : { x: wx, z: wz }; return Object.assign(o, botStick(q.x, q.z, m));
};
// what I count, on my own: one row a round
CK.rows = []; CK.r = null; CK.last = -1;
CK.count = function () {
  const D = DUEL; if (D.phase === 'live') { if (CK.last !== D.n) { CK.last = D.n; CK.r = { n: D.n, team: D.s.team, by: false, byT: 0, by25: false, byFirst: false, loose: 0, gap: [], face: [], mk: score.makes, t0: simTime }; }
    const r = CK.r, p = playerBody.translation(), t = defBody.translation(), H = HOOPS[0], a = Math.hypot(H.x - p.x, H.z - p.z), g = Math.hypot(H.x - t.x, H.z - t.z), R = Math.hypot(p.x - t.x, p.z - t.z); r.kind = CK.kind;
    if (ctl.state === 'dribble' && !ctl.pending) { r.gap.push(R); r.wasFree = false; const by = a < g - 0.3 && R < 3.5; if (by) { if (!r.by && !r.loose) r.byFirst = true; r.by = true; r.byT += 1 / P.hz; if (r.byT >= 0.25) r.by25 = true; } else r.byT = 0; }
    if (ctl.state === 'free' && !ctl.pending && !r.shot && !r.wasFree) { r.wasFree = true; r.loose++; if (!r.by) r.looseFirst = true; }
    if (ctl.pending && !r.shot) { r.shot = { R, front: g < a, d: a, off: angDeg(Math.atan2(t.x - p.x, t.z - p.z) - Math.atan2(H.x - p.x, H.z - p.z)) }; } }
  else if (D.phase === 'over' && CK.r) { const r = CK.r; r.end = D.s.end; r.theirs = D.s.by > 0; r.secs = +(simTime - r.t0).toFixed(1); r.gap = r.gap.length ? +r.gap.sort((x, y) => x - y)[r.gap.length >> 1].toFixed(2) : 0; delete r.face; delete r.wasFree; CK.rows.push(r); CK.r = null; }
};
