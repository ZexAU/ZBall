// scoring.js: Shot tracking after release: rim and board touches, rim-plane crossing, make or miss and its type, the score, and the admin test shot.
'use strict';

/* ============================================================
   SHOT TRACKING: contacts, rim-plane crossing, make or miss.
   ============================================================ */
const score = { makes: 0, att: 0, streak: 0 };
let track = null, lastRimHit = -1;
// M53 (basketAtCrossing): the hoop a made ball is in, from the step it went down through the ring until it has left the net; a dead ball there
let netBall = null;
const ballInNet = () => !!(P.basketAtCrossing > 0 && netBall);
function startShotTrack(from, aim, kind) {
  const H = (aim && aim.h) || hoopFor(from.x), d = Math.hypot(H.x - from.x, H.z - from.z);
  track = { h: H, src: aim && aim.src, planned: aim && aim.planned, kind, t0: simTime, dist: d, rim: 0, board: false, boardFirst: false, crossed: false, entry: 0, cross: 0, prevY: from.y, prevX: from.x, prevZ: from.z, closest: 99, aimLong: aim && aim.long, aimSide: aim && aim.side };
  score.att++; rulesShotStart(track); statsShotStart(from, aim, kind);
  log('SHOT', (kind === 'test' ? 'Test shot' : kind === 'shot' ? 'Shot' : (aim.src || 'Ball') + ' dropping at the rim') + ' from ' + d.toFixed(1) + ' m' + (aim && aim.long !== undefined ? ', aim ' + (aim.long >= 0 ? '+' : '') + aim.long.toFixed(2) + ' m long, ' + (aim.side >= 0 ? '+' : '') + aim.side.toFixed(2) + ' m side' : ''));
}
function endShot(made, why) {
  const t = track; track = null; if (!t) return;
  if (t.kind === 'free' && !made && why === 'ball caught') { score.att--; log('SHOT', t.src + ' near the rim was caught: not counted'); return; }
  let type;
  if (why === 'blocked') type = 'Blocked';
  else if (why === 'goaltending') type = 'Goaltending';
  else if (why === 'stuffed') type = 'Stuffed';
  else if (made) type = !t.rim && !t.board ? 'Swish' : t.board && t.boardFirst && !t.rim ? 'Bank shot' : t.board && t.boardFirst ? 'Bank off the rim' : t.rim > 2 ? 'Rattled in' : 'Rim in';
  else type = !t.rim && !t.board ? 'Airball' : t.rim && t.board ? 'Off the rim and board' : t.rim ? (t.rim > 2 ? 'Rattled out' : 'Off the rim') : 'Off the board';
  if (made) { score.makes++; score.streak++; } else score.streak = 0;
  const tag = t.kind === 'free' ? t.src + ': ' : '';
  log(made ? 'MAKE' : 'MISS', tag + type + ' from ' + t.dist.toFixed(1) + ' m' + (t.crossed ? ', entry angle ' + t.entry.toFixed(0) + '°, ' + t.cross.toFixed(2) + ' m off centre at the rim' : t.closest < 50 ? ', closest ' + t.closest.toFixed(2) + ' m from rim centre' : '') + ', rim touches ' + t.rim + (t.board ? ', hit board' : '') + (why ? ' (' + why + ')' : '') + ' | ' + score.makes + '/' + score.att);
  if (t.kind === 'shot') shotCallResult(made, why);   // M141: every shot of the game tells its call-out how it ended, whatever aimed it (a dunk by physics or a shot with no measured aim point plans nothing)
  if (t.planned !== undefined && t.planned !== made && why !== 'blocked' && why !== 'stuffed' && why !== 'ball caught' && why !== 'goaltending') log('WARN', 'Shot was rolled as a ' + (t.planned ? 'make' : 'miss') + ' but the physics ' + (made ? 'made' : 'missed') + ' it: the make map is out of date for this spot or tuning (run npm run calibrate)');
  toast(tag + (made ? type + '!' : type));
  fxShotEnd(t, made, type, why);                 // sound and callouts (src/fx.js); does nothing until frames are drawn
  rulesShotEnd(t, made, why);
  statsShotEnd(made, why);                       // the game's stats (src/stats.js)
}

function stepHoop(dt) {
  hoopSupportCheck();   // M115: the switch moved
  if (!(track && track.kind === 'shot')) shotCallDrop();   // M141: its shot was taken away with no result (a restart, a new game, the ball placed)
  const b = ballBody.translation(), v = ballBody.linvel(), r = P.ballRadius;
  const RIM = track ? track.h : hoopFor(b.x);
  const q = Math.hypot(b.x - RIM.x, b.z - RIM.z);
  // rim contact (distance to the ring's tube) -> rim dip and bookkeeping
  const dRing = Math.hypot(q - RIM.R, b.y - RIM.y);
  if (dRing < r + RIM.tube + 0.006 && simTime - lastRimHit > 0.06) {
    lastRimHit = simTime; fxRimTouch(q - RIM.R, b.y - RIM.y);   // the sound only (src/fx.js)
    const sp = Math.hypot(v.x, v.y, v.z); RIM.flex.v -= sp * 0.25 * P.rimFlex;
    if (track) { track.rim++; log('RIM', 'Rim touch #' + track.rim + ' at ' + sp.toFixed(2) + ' m/s'); }
  }
  // net: a ball inside the net is slowed and kept inside
  const netR = RIM.R - 0.01 - (RIM.R - NET.rBottom) * Math.min(1, Math.max(0, (RIM.y - b.y) / NET.depth));
  if (b.y < RIM.y && b.y > RIM.y - NET.depth - 0.05 && q < netR + 0.02 && (track ? track.crossed : true)) {
    const k = Math.exp(-P.netDrag * dt), kh = Math.exp(-P.netDrag * 2 * dt);
    let vx = v.x * kh, vz = v.z * kh;
    if (q > netR - r && q > 1e-3) { const ox = (b.x - RIM.x) / q, oz = (b.z - RIM.z) / q, out = vx * ox + vz * oz; if (out > 0) { vx -= out * ox * 1.5; vz -= out * oz * 1.5; } }
    ballBody.setLinvel({ x: vx, y: v.y * k, z: vz }, true);
  }
  if (!track && ctl.state === 'free' && !mouse.drag) {
    for (const h of HOOPS) {
      const qh = Math.hypot(b.x - h.x, b.z - h.z);
      // came up through the hoop from underneath: doesn't count until it's clear of the rim again
      if (loose.prevY < h.y && loose.prevY > h.y - 0.3 && b.y >= h.y && qh < h.R + r) loose.below = true;
      if (loose.below && (qh > h.R + 0.4 || b.y > h.y + 1.2) && Math.abs(b.x - h.x) < 3) loose.below = false;
      if (!loose.below && v.y < 0 && b.y > h.y && b.y < h.y + 1.5 && qh < h.R + r + 0.25) {
        startShotTrack(loose.from, { h, src: loose.src }, 'free'); track.prevY = loose.prevY; break;
      }
    }
  }
  loose.prevY = b.y;
  if (netBall) {   // M53: out of the net (dropped out of its bottom, out of its side, or back up over the rim), or taken some other way: live again
    const qn = Math.hypot(b.x - netBall.h.x, b.z - netBall.h.z);
    if (ctl.state !== 'free' || b.y < netBall.h.y - NET.depth - 0.05 || qn > netBall.h.R + r || b.y > netBall.h.y + r) { log('SHOT', 'Ball out of the net after ' + (simTime - netBall.t).toFixed(2) + ' s'); netBall = null; }
  }
  if (!track) return;
  track.closest = Math.min(track.closest, Math.hypot(q, b.y - RIM.y));
  if (RIM.s * b.x + r >= RIM.s * RIM.boardX - 0.006 && Math.abs(b.z) < BOARD.hw && b.y > BOARD.y0 - 0.05 && b.y < BOARD.y1 + 0.05 && !track.board) { track.board = true; track.boardFirst = !track.rim; log('BOARD', 'Off the glass at ' + Math.hypot(v.x, v.y, v.z).toFixed(2) + ' m/s'); }
  if (P.basketAtCrossing > 0) {
    // M53: a goal when the ball goes down through the ring (FIBA Art. 16, NBA Rule 5 Section I; data/reference/basket-rule.json). The
    // test is on the swept path: where the straight line from last step's centre to this step's crosses the ring's plane, so a fast ball
    // that passes the plane between steps is seen too. Made at that step; the ball is then dead in the net until it leaves it.
    if (track.prevY >= RIM.y && b.y < RIM.y && v.y < 0) {
      const f = (track.prevY - RIM.y) / (track.prevY - b.y), cx = track.prevX + (b.x - track.prevX) * f, cz = track.prevZ + (b.z - track.prevZ) * f;
      const qc = Math.hypot(cx - RIM.x, cz - RIM.z);
      if (qc < RIM.R - RIM.tube) {
        track.crossed = true; track.cross = qc; track.entry = Math.atan2(-v.y, Math.hypot(v.x, v.z)) * 180 / Math.PI;
        netBall = { h: RIM, t: simTime };
        return endShot(true);
      }
    }
    track.prevY = b.y; track.prevX = b.x; track.prevZ = b.z;
    if (P.goaltend > 0 && ctl.state === 'free') track.pv = { x: v.x, y: v.y, z: v.z };   // P6: the ball's last free flight, for a catch
  } else {
  if (track.prevY >= RIM.y && b.y < RIM.y && v.y < 0 && q < RIM.R - RIM.tube) {
    track.crossed = true; track.cross = q; track.entry = Math.atan2(-v.y, Math.hypot(v.x, v.z)) * 180 / Math.PI;
  }
  track.prevY = b.y; if (P.goaltend > 0 && ctl.state === 'free') { track.prevX = b.x; track.prevZ = b.z; track.pv = { x: v.x, y: v.y, z: v.z }; }
  }
  if (track.crossed && b.y < RIM.y - 0.35 && q < RIM.R + 0.05) return endShot(true);
  if (track.crossed && b.y > RIM.y + 0.05) track.crossed = false;         // popped back out the top
  if (b.y - r < 0.05 && simTime - track.t0 > 0.3) return endShot(false, 'hit the floor');
  if (ctl.state !== 'free') { if (P.goaltend > 0 && goaltendCatch()) return; return endShot(false, 'ball caught'); }
  if (simTime - track.t0 > 6) return endShot(false, 'timed out');
}
/* P6 (I11, switch goaltend): GOALTENDING, a rule checked from facts at the touch, never a roll. FIBA Art. 31.2.1: touching the ball while it is
   wholly above the ring and on its way down, or after it has touched the backboard, is goaltending; the limits end once it touches the ring. NBA
   Rule 11 adds "with a chance to score". So at a touch of a shot in flight: the ball wholly above the ring (its bottom over the ring's height),
   coming down or already off the glass, no ring touch yet, and its own path from here, had nobody touched it, would come down to the ring
   (through it or onto it: the rim then decides, so it had a chance). goaltendCould flies that path the way defBlockModel does (gravity and air
   drag, the glass a flat bounce); it is a judgement of the ball's path, as a referee makes, not a full replay of the rim. Returns a reason or null. */
function goaltendCould(b, v, H) {
  const dt = 1 / P.hz, g = P.gravity, r = P.ballRadius, e = P.restitution * P.boardBounce;
  let x = b.x, y = b.y, z = b.z, vx = v.x, vy = v.y, vz = v.z;
  for (let k = 0; k < 3 * P.hz; k++) {
    const sp = Math.hypot(vx, vy, vz), kd = -P.airDrag * sp / P.ballMass;
    vx += kd * vx * dt; vy += (kd * vy - g) * dt; vz += kd * vz * dt;
    const px = x, py = y, pz = z; x += vx * dt; y += vy * dt; z += vz * dt;
    if (H.s * vx > 0 && H.s * x + r >= H.s * H.boardX && Math.abs(z) < BOARD.hw && y > BOARD.y0 && y < BOARD.y1) { x = H.boardX - H.s * r; vx = -vx * e; }   // off the glass
    if (py >= H.y && y < H.y) { const f = (py - H.y) / (py - y), q = Math.hypot(px + (x - px) * f - H.x, pz + (z - pz) * f - H.z); return q < H.R + H.tube + r; }
    if (y < H.y && vy < 0) return false;
  }
  return false;
}
function goaltendAt(b, v) {
  const t = track;
  if (!(P.goaltend > 0) || !t || t.kind !== 'shot' || t.rim) return null;
  const H = t.h, r = P.ballRadius;
  if (b.y - r <= H.y) return null;                                     // not wholly above the ring
  if (!(v.y < 0 || t.board)) return null;                              // still going up, and not off the glass
  if (!goaltendCould(b, v, H)) return null;                            // its path could not reach the ring
  return 'the ball ' + (b.y - r - H.y).toFixed(2) + ' m above the ring, ' + (t.board ? 'off the glass' : 'coming down at ' + (-v.y).toFixed(2) + ' m/s') + ', no ring touch, its path to the ring';
}
// A defender's touch that is goaltending: the basket counts. Called before the touch changes the ball; the touch itself still happens.
function goaltendDefTouch(b, v, who) {
  const why = goaltendAt(b, v); if (!why) return false;
  log('RULES', 'GOALTENDING: ' + who + ' touched it, ' + why + ': the basket counts');
  if (typeof rulesSay === 'function' && rules.on) rulesSay('Goaltending: the basket counts', 'Goaltending');
  endShot(true, 'goaltending');
  return true;
}

// A shot caught out of the air where a touch is goaltending: by a defender, the basket counts; by the shooter's team, basket interference,
// a violation (rules on). Judged on the ball's last free step, before the hands had it.
function goaltendCatch() {
  const t = track; if (!t || t.kind !== 'shot' || !t.pv || !rules.on || !t.rules || rules.phase !== 'live') return false;
  const why = goaltendAt({ x: t.prevX, y: t.prevY, z: t.prevZ }, t.pv); if (!why) return false;
  const by = CTX.att, team = by && by.team;
  if (!team) return false;
  if (team !== t.rules.team) { log('RULES', 'GOALTENDING: ' + (by.name || 'a defender') + ' caught it, ' + why + ': the basket counts'); rulesSay('Goaltending: the basket counts', 'Goaltending'); endShot(true, 'goaltending'); return true; }
  log('RULES', 'BASKET INTERFERENCE: ' + (by.name || 'a team-mate') + ' caught his own team\'s shot, ' + why);
  endShot(false, 'basket interference'); rulesViolation('basket interference', 'the shooter\'s team caught the shot above the ring on its way to the rim');
  return true;
}

// mouse/admin test shot from a floor spot, at release height, with current shot settings
function testShot(spot) {
  if (ctl.state !== 'free') setState('free', 'test shot');
  def.ghost = true;                               // admin throws pass through the defender
  const from = { x: spot.x, y: 2.4, z: spot.z };
  const aim = basketAim(from);
  ballBody.setTranslation(from, true); ballBody.setGravityScale(1, true);
  const sv = shotVelocity(from, aim, { x: 0, y: 0, z: 0 });
  ballBody.setLinvel(sv.v, true);
  const vh = Math.hypot(sv.v.x, sv.v.z) || 1;
  ballBody.setAngvel({ x: -(sv.v.z / vh) * P.shotSpin, y: 0, z: (sv.v.x / vh) * P.shotSpin }, true);
  ctl.cooldown = P.pickupCooldown; mate.cooldown = 1;
  Object.assign(ballState, { peak: null, bounces: 0, rising: false });
  startShotTrack(from, aim, 'test');
}
