// A made-up person with a pad (text of functions, run inside the game's names, in Node and in the browser): personPad() -> the pad for this step.
// PERS.kind: the way he goes past ('plain' | 'stop' | 'hands' | 'back' | 'mix'); as a guard he holds LT near his man (PERS.low) and steers to the spot between him and the rim. Sees all 0.25 s late.
module.exports = `
var PERS = { kind: 'plain', low: true, lag: 0.25, seen: [], n: -1, gap: 1.3 };
function personPad() {
  const o = { ...BOT_NEUTRAL }, S = DUEL.s, now = simTime; if (!S || DUEL.phase !== 'live') return o;
  if (PERS.n !== S.t0) { PERS.n = S.t0; PERS.seen = []; PERS.k = PERS.kind === 'mix' ? ['plain', 'stop', 'hands', 'back'][Math.floor(Math.random() * 4)] : PERS.kind; PERS.side = Math.random() < 0.5 ? -1 : 1; PERS.at = 0; PERS.ask = 0; PERS.up = false; PERS.pressed = false; S.person = PERS.k; }
  const me = CTX.att.ctrl === 'pad' ? 'att' : 'dfn', p = playerBody.translation(), t = defBody.translation(), H = duelRim(), q = me === 'att' ? t : p, v = me === 'att' ? { x: def.vx, z: def.vz } : { x: pl.vx, z: pl.vz };
  PERS.seen.push({ t: now, x: q.x, z: q.z, vx: v.x || 0, vz: v.z || 0 }); while (PERS.seen.length > 2 && PERS.seen[1].t < now - PERS.lag) PERS.seen.shift(); const g = PERS.seen[0];
  if (me === 'dfn') { const ball = ballBody.translation();
    if (ctl.state === 'free') { if (now - LOOSE.t0 > PERS.lag) Object.assign(o, botStick(ball.x - t.x, ball.z - t.z, 1)); return o; }
    const dx = H.x - g.x, dz = H.z - g.z, d = Math.hypot(dx, dz) || 1, X = g.x + g.vx * 0.3 + dx / d * PERS.gap, Z = g.z + g.vz * 0.3 + dz / d * PERS.gap, w = Math.hypot(X - t.x, Z - t.z);
    Object.assign(o, botStick(X - t.x, Z - t.z, Math.min(1, w / 0.5))); if (w < 0.1) o.x = o.y = 0; o.protect = PERS.low && Math.hypot(g.x - t.x, g.z - t.z) < 3.2; if (ctl.state === 'shot' && !PERS.pressed) { PERS.pressed = true; o.jump = true; } return o; }
  if (ctl.state === 'free' && LOOSE.on) { if (now - LOOSE.t0 > PERS.lag) { const b = ballBody.translation(); Object.assign(o, botStick(b.x - p.x, b.z - p.z, 1)); } return o; }
  const hx = H.x - p.x, hz = H.z - p.z, d = Math.hypot(hx, hz), ux = hx / d, uz = hz / d;
  if (PERS.ask) { const pd = ctl.pending; Object.assign(o, botStick(hx, hz, 1)); if (!PERS.up && (!pd || !pd.held || shotMeterValue(pd) < shooterRelease(pl).at - 0.01) && now - PERS.ask < 1.6) o.rs = { x: 0, y: 1, m: 1 }; else PERS.up = true; if (ctl.state === 'dribble' && now - PERS.ask > 2) { PERS.ask = 0; PERS.up = false; } return o; }
  if (d < 2.4 || 14 - (now - S.t0) < 2.5) { PERS.ask = now; return o; }
  const gx = g.x - p.x, gz = g.z - p.z, al = gx * ux + gz * uz, la = gx * uz - gz * ux, near = al > 0 && al < 2.0 && Math.abs(la) < 0.9;
  if (PERS.k !== 'plain' && !PERS.at && now - S.t0 > 0.55 && near) { PERS.at = now; PERS.side = la > 0 ? -1 : 1; if (PERS.k === 'hands') { o.jump = !nmOn() || !!NM.b; if (!nmOn()) { o.jump = false; requestMove('cross', 'the person changes hands'); } } }
  const e = PERS.at ? now - PERS.at : 9;
  if (PERS.k === 'stop' && e < 0.4) return o;
  if (PERS.k === 'back' && e < 0.5) return Object.assign(o, botStick(-ux, -uz, 1));
  if (PERS.at && e > 2.2) PERS.at = 0;
  let ax = H.x, az = H.z; if (al > 0.1 && Math.abs(la) < 1.1) { ax = g.x + uz * PERS.side * 1.1 + ux * 0.2; az = g.z - ux * PERS.side * 1.1 + uz * 0.2; }
  return Object.assign(o, botStick(ax - p.x, az - p.z, 1));
}`;
