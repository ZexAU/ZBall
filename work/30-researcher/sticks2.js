// sticks2.js (30-researcher): RUN AT HIM, PULL BACK, SHOOT, and men who guard it. Loaded after 26-checker/sticks.js, in the game's scope. PB.o: at (gap at which he pulls, m), back (s of stick away from the rim; 0: he only lets go), wait (s from the pull to the shot), run (s he first goes out to get a run-up)
var PB = { o: { at: 1.7, back: 0.45, wait: 0.45, run: 0 }, S: null, rows: [], r: null, n: -1 };
PB.off = function () {
  const o = { ...BOT_NEUTRAL }, s = CK.see(), p = playerBody.translation(), H = HOOPS[0], now = simTime; if (DUEL.phase !== 'live') { PB.S = null; return o; }
  const S = PB.S && PB.S.n === DUEL.n ? PB.S : (PB.S = { n: DUEL.n, t0: now, ph: PB.o.run ? 'out' : 'go', at: now, shot: 0, up: false }), dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, R = Math.hypot(s.g[0] - p.x, s.g[1] - p.z);
  if (S.shot) { const pd = ctl.pending; if (!S.up && (!pd || !pd.held || shotMeterValue(pd) < shooterRelease(pl).at - 0.01) && now - S.shot < 1.5) o.rs = { x: 0, y: 1, m: 1 }; else S.up = true; return o; }
  if (ctl.state === 'free') return o;
  if (S.ph === 'out') { if (now - S.at < PB.o.run && d < 10.5) return Object.assign(o, botStick(-1, p.z > 0 ? -0.3 : 0.3, 1)); S.ph = 'go'; S.at = now; }
  if (S.ph === 'go' && now - S.at > 0.3 && (R < PB.o.at && d < 7.5 || d < 3.4)) { S.ph = 'pull'; S.at = now; S.pull = now; }
  if (S.ph === 'pull') { if (now - S.at >= PB.o.wait) { S.shot = now; o.rs = { x: 0, y: 1, m: 1 }; } if (now - S.at < PB.o.back) Object.assign(o, botStick(-ux, -uz, 1)); return o; }
  return Object.assign(o, botStick(dx, dz, 1));
};
// the men who guard, as sticks: read (0.25 s late, on his place, L2 near), late (0.45 s), back (0.9 m deeper), lean (0.7 m from him, leaning on him), step (on his place; once he sees him slow down or go back he runs up at him without L2, and jumps when he sees the shot), stepback (sits 0.4 m deeper, then the same step)
PB.def = function (k) {
  const deep = { read: 1.4, late: 1.4, back: 2.3, lean: 0.8, step: 1.4, hop: 1.4, calm: 1.2 }[k]; CK.lag = k === 'late' ? 0.45 : 0.25; const o = CK.def(k === 'lean' ? 'no' : 'l2', deep); if (DUEL.phase !== 'live') return o;
  if (k === 'calm') { const s = CK.see(), t = defBody.translation(), H = HOOPS[0], hx = H.x - s.a[0], hz = H.z - s.a[1], hd = Math.hypot(hx, hz) || 1, ux = hx / hd, uz = hz / hd, vc = s.va[0] * ux + s.va[1] * uz, x = s.a[0] + ux * deep - t.x, z = s.a[1] + uz * deep - t.z;   // he gives ground only as fast as he sees the man come, and a little for what is missing to 1.2 m; no guess where the man will be
    if (ctl.state === 'free' || Math.hypot(x, z) > 3) return o; const wx = Math.max(0, vc) * ux + s.va[0] - vc * ux + x * 1.6, wz = Math.max(0, vc) * uz + s.va[1] - vc * uz + z * 1.6, w = Math.hypot(wx, wz); o.protect = false; return w < 0.15 ? Object.assign(o, { x: 0, y: 0 }) : Object.assign(o, botStick(wx, wz, Math.min(1, w / 4.9))); }
  if (k !== 'step' && k !== 'hop') return o; const s = CK.see(), t = defBody.translation(), H = HOOPS[0], hx = H.x - s.a[0], hz = H.z - s.a[1], hd = Math.hypot(hx, hz) || 1, vc = (s.va[0] * hx + s.va[1] * hz) / hd, S = PB.g && PB.g.n === DUEL.n ? PB.g : (PB.g = { n: DUEL.n, ran: false, step: 0, jump: 0 });
  if (vc > 2.2) S.ran = true; if (S.ran && vc < 1.2 && !S.step) S.step = simTime; if (vc > 2.2 && S.step && !ctl.pending) S.step = 0;
  if (S.step && ctl.state !== 'free') { const x = s.a[0] + s.va[0] * 0.25 + hx / hd * 0.7 - t.x, z = s.a[1] + s.va[1] * 0.25 + hz / hd * 0.7 - t.z; o.protect = false; Object.assign(o, botStick(x, z, Math.min(1, Math.hypot(x, z) / 0.4))); }
  if (k === 'hop' && ctl.pending && ctl.pending.kind === 'shot' && !S.jump) { if (!S.saw) S.saw = simTime; if (simTime - S.saw > 0.3) { S.jump = simTime; o.jump = true; } } return o;
};
// one row a round: from the pull on, the gap every 0.1 s; at the ask, at the let-go, and the contest the game itself counted
PB.count = function () {
  if (DUEL.phase === 'live') { const p = playerBody.translation(), t = defBody.translation(), H = HOOPS[0], R = Math.hypot(p.x - t.x, p.z - t.z), d = Math.hypot(H.x - p.x, H.z - p.z), al = (t.x - p.x) * (H.x - p.x) / d + (t.z - p.z) * (H.z - p.z) / d, vm = (pl.vx * (H.x - p.x) + pl.vz * (H.z - p.z)) / d, vg = (def.vx * (H.x - p.x) + def.vz * (H.z - p.z)) / d;
    if (PB.n !== DUEL.n) { PB.n = DUEL.n; PB.r = { n: DUEL.n, gaps: [], mk: score.makes }; } const r = PB.r, S = PB.S; if (!S || S.n !== DUEL.n) return;
    if (S.pull && r.t0 === undefined) { Object.assign(r, { t0: simTime, R0: R, d0: d, v0: vm, g0: vg, touch: false }); }
    if (r.t0 !== undefined) { const k = Math.round((simTime - r.t0) * P.hz); if (k % 12 === 0 && r.gaps.length < 25) { r.gaps.push(+R.toFixed(2)); (r.vm = r.vm || []).push(+vm.toFixed(1)); (r.vg = r.vg || []).push(+vg.toFixed(1)); } if (Object.values(contact.pairs).some(c => c.on)) r.touch = true;
      if (ctl.pending && r.ask === undefined) Object.assign(r, { ask: simTime - r.t0, Ra: R, da: d, kind: ctl.pending.finish || ctl.pending.kind }); if (ctl.pending) r.con = ctl.pending.kind === 'shot' ? defContestLive() : r.con;
      if (r.ask !== undefined && !ctl.pending && r.rel === undefined) Object.assign(r, { rel: simTime - r.t0, Rr: R, dr: d, al, flew: ctl.state === 'free' && !!ctl.lastRelease }); if (ctl.state === 'free' && r.ask === undefined) r.lost = true; } }
  else if (DUEL.phase === 'over' && PB.r) { const r = PB.r; r.end = DUEL.s.end; delete r.mk; PB.rows.push(r); PB.r = null; }
};
