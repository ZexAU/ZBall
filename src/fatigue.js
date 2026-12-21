// fatigue.js: M77. Every player has a stamina bar (S, 0 to their current maximum) and a maximum (C, starting at 1). Switch
// fatigueOn (Fatigue folder); off, nothing here runs and every multiplier is 1, so the game is as before.
//
// Design: CJ, 18 Dec 03:08 to 03:09 (docs/DECISIONS.md, "Fatigue design"): not real rates; a fast bar (sprints, launches,
// dribble moves, jumps and contact drain it, easing off refills it fast toward the maximum), and a maximum that falls only
// when deep drains are stacked back to back, recovering slowly. Numbers: docs/research/fatigue.md (c), each slider's note
// gives the real value from data/reference/fatigue.json beside the game's.
//
// M79 (d): the refill is quick (fatHalf 4 s; the real 57 s is in the slider's note), whenever not sprinting. M84: running without R2
// drains nothing (fatJog 0) and refills as fast as standing (fatJogSlow 1).
// THE BAR. Drains per second (sprinting, jogging, contact) and per event (a launch from under 2 m/s into a sprint, a dribble
// move, a jump), all times fatRate (2K's Fatigue Rate). Not sprinting it moves toward the maximum with a half-time of fatHalf
// (standing, walking, a dead ball), fatJogSlow times that while jogging in live play. Sprinting (M79, CJ 18 Dec 03:52: "moving the
// stick at full speed without holding R2 is not a sprint and drains no stamina") is the sprint CHOICE (fatSprintChoice: a person's
// R2, a bot's sprint, the sprint choice of a help, off-ball or 5v5 extra bot, fatBotSprint) while moving faster than the player's
// own jog. Faster than the jog without the choice (momentum, the on-ball defender's open run) drains at the jog's rate.
// THE MAXIMUM. A deep drain is the bar falling under fatDeep, or a sprint launched while it is still under it (draining it again
// without letting it come back). One costs nothing. Another one before the bar has been back above
// fatRecover of the maximum, or within fatWindow seconds of the last one, is stacked: it takes fatStep off the maximum (never
// under fatMaxFloor). The maximum comes back fatMaxBack a minute while walking, standing or at a dead ball.
// PENALTIES read the bar against full (1), not against the maximum: under fatPenalty (half a bar) f = (fatPenalty - S) /
// fatPenalty grows from 0 to 1 at empty, and top speed, acceleration, jump height and the jump-shot make chance fall by f x their
// loss at empty; a jump shot's release is f x fatRelease slower. So a player whose maximum is 0.5 never gets his top speed back.
// BOTS read their own bar and their man's (src/bot.js botTired, botTiredTarget). Nothing forces a bot to stop sprinting. M79: a help,
// off-ball or 5v5 extra bot runs at most at its jog unless it chooses to sprint (fatBotSprint, fatRunCap).
'use strict';

const fatigueOn = () => P.fatigueOn > 0;
const FAT_SLOW = 2;     // m/s: under this a body is standing or walking (a later sprint is a launch; the maximum recovers)
function fatNew() { return { s: 1, c: 1, deepIn: false, deepAt: -1e9, armed: true, deeps: 0, stacked: 0, slow: true, air: false, role: null, mv: null, sprintT: 0, launches: 0, moves: 0, jumps: 0, minS: 1, spr: false }; }
function fatOf(p) { if (!p) return null; if (!p.fat) p.fat = fatNew(); return p.fat; }
function fatReset(why) { for (const p of players) p.fat = fatNew(); if (fatigueOn()) log('FATIGUE', 'Every bar and maximum back to full' + (why ? ' (' + why + ')' : '')); }

// The player's own jog speed (their build's, not slowed by fatigue): faster than this is a sprint.
function fatJogOf(p) { return p === CTX.att ? P.jogSpeed : (p.kit && p.kit.off && p.kit.off.jogSpeed) || P.jogSpeed; }
// How p's body is moving now, in any role (src/players.js roleMotion; the help seat's and the off-ball player's own state).
function fatMotion(p) {
  if (p === CTX.att) return { vx: pl.vx, vz: pl.vz, air: !pl.grounded };
  if (p === CTX.dfn) return { vx: def.vx, vz: def.vz, air: !def.grounded };
  const m = p === CTX.off ? mate : p.role === 'off' ? p.f.mate : p.h;
  return m ? { vx: m.vx || 0, vz: m.vz || 0, air: m.jy > 0 } : null;
}

// M79: is p's sprint on (their R2, or a bot's choice)? The ball handler: the sprint stance (R2 held, src/stance.js; a bot's R2 is its
// frameInput). The on-ball defender: its input's R2 (a person, or a bot's defence(), which never sets it). The off-ball player: a
// person's R2, else the bot's choice (mate.sprint, src/teammate.js offBotStep). Help and the 5v5 extra seats: a person's R2, else
// the bot's choice (p.h.sprint, src/help.js ownBodyStep).
function fatSprintChoice(p) {
  if (p === CTX.att) return stance.mode === 'sprint';
  if (p === CTX.dfn) return !!(def.input && def.input.sprint);
  if (p === CTX.off) { const oi = typeof offPadIn === 'function' ? offPadIn() : null; return oi ? !!oi.sprint : !mate.receiving && !!mate.sprint; }   // a catch run follows its plan: no choice in it
  if (p === CTX.help && (p.ctrl === 'pad' || p.ctrl === 'remote')) return !!(CTX.helpIn && CTX.helpIn.sprint);
  const m = p.role === 'off' ? p.f.mate : p.h;
  return !!(m && m.sprint);
}
// M79: THE SPRINT CHOICE of a bot off the ball (help defender, off-ball player, 5v5 extra seat): on in transition or for a loose
// ball; otherwise only when the play is worth it (worth, the caller's), and then read like the ball handler's (src/bot.js botTired,
// M77 (d)): no sprint while a deep drain now would stack (the last one recent, or the bar not back up since) and the bar is under
// fatDeep + fatBotRation x the bot's IQ share. With fatigue off: always true, so every caller moves as before.
function fatBotSprint(p, worth) {
  if (!fatigueOn() || !p) return true;
  if (ctl.state === 'free' || (typeof transitionNow === 'function' && transitionNow())) return true;
  if (!worth) return false;
  const F = fatOf(p), iq = Math.max(0, Math.min(1, ((p.bot && p.bot.iq && p.bot.iq.overall) ?? 100) / 100));
  return !((!F.armed || simTime - F.deepAt < P.fatWindow) && F.s < P.fatDeep + P.fatBotRation * iq);
}
// M79: the top speed a seat without its sprint on may run at: its own jog (full stick without R2), never above its (tired) top.
const fatRunCap = (p, top) => Math.min(top, ownJog(p));

// THE PENALTY SHARE f: 0 above fatPenalty (half a bar), 1 at empty; read against full, not the maximum.
function fatShare(p) {
  if (!fatigueOn() || !p || !p.fat) return 0;
  const half = Math.max(1e-3, P.fatPenalty);
  return Math.max(0, Math.min(1, (half - p.fat.s) / half));
}
// A multiplier for one of p's body numbers: 'speed' (top speed), 'accel', 'jump' (jump HEIGHT; a take-off speed takes its
// square root, fatJumpV), 'shot' (the jump-shot make chance). 1 with the switch off or above half a bar.
function fatMul(p, kind) {
  const f = fatShare(p); if (f <= 0) return 1;
  const loss = kind === 'speed' ? P.fatSpeedLoss : kind === 'accel' ? P.fatAccelLoss : kind === 'jump' ? P.fatJumpLoss : kind === 'shot' ? P.fatShotLoss : 0;
  return Math.max(0, 1 - f * loss);
}
const fatJumpV = p => Math.sqrt(fatMul(p, 'jump'));
const fatRelease = p => fatShare(p) * P.fatRelease;   // s added to a jump shot's release

// One physics step for every player on the floor (end of stepPhysics, src/loop.js). Reads the game, changes only p.fat.
function stepFatigue(dt) {
  if (!fatigueOn()) return;
  const live = !rules.on || rules.phase === 'live';
  const pushed = {};
  for (const k in contact.pairs) { const c = contact.pairs[k]; if (c.on) { pushed[c.a] = 1; pushed[c.b] = 1; } }
  const byWho = { you: CTX.att, def: CTX.dfn, mate: CTX.off };
  for (const p of players) {
    if (!playerOn(p)) continue;
    const F = fatOf(p), m = fatMotion(p); if (!m) continue;
    if (F.role !== p.role) { F.role = p.role; F.air = m.air; F.mv = p === CTX.att ? ctl.move : null; }   // a new role: its jump and move state start here
    const sp = Math.hypot(m.vx, m.vz), jog = fatJogOf(p), sprint = sp > jog + 0.15 && fatSprintChoice(p), jogging = !sprint && sp > FAT_SLOW;
    const rate = Math.max(0, P.fatRate);
    let drain = (sprint ? P.fatSprint : jogging ? P.fatJog : 0) * dt;
    let again = false;   // a sprint launched with the bar already under the deep mark: draining it again (CJ: "draining it too many times back to back")
    F.spr = sprint;   // M79: read by tools/dunk-check.js (sprints by seat kind)
    if (sprint) { F.sprintT += dt; if (F.slow) { drain += P.fatLaunch; F.launches++; again = F.deepIn; } F.slow = false; }
    else if (sp < FAT_SLOW) F.slow = true;
    if (m.air && !F.air) { drain += P.fatJump; F.jumps++; }
    F.air = m.air;
    if (p === CTX.att) { if (ctl.move && ctl.move !== F.mv) { drain += P.fatMove; F.moves++; } F.mv = ctl.move; }
    for (const w in byWho) if (byWho[w] === p && pushed[w]) drain += P.fatContact * dt;
    if (pushed[p.id]) drain += P.fatContact * dt;   // M92 (contactAll): a fourth body's pairs are named by id
    F.s -= drain * rate;
    if (!sprint) { const half = Math.max(1, P.fatHalf) * (jogging && live ? Math.max(1, P.fatJogSlow) : 1); F.s += (F.c - F.s) * (1 - Math.exp(-Math.LN2 / half * dt)); }
    F.s = Math.max(0, Math.min(F.c, F.s));
    if (F.s < F.minS) F.minS = F.s;
    // THE MAXIMUM: a deep drain, stacked or not
    if (F.s >= P.fatRecover * F.c) F.armed = true;
    if ((!F.deepIn && F.s < P.fatDeep) || again) {
      F.deepIn = true; F.deeps++;
      const stack = !F.armed || simTime - F.deepAt < P.fatWindow;
      if (stack) {
        const c0 = F.c; F.c = Math.max(Math.min(F.c, P.fatMaxFloor), F.c - P.fatStep); F.stacked++;
        log('FATIGUE', p.name + ': stacked deep drain' + (again ? ', a sprint from under the deep mark' : '') + ' (' + (!F.armed ? 'bar not back above ' + Math.round(P.fatRecover * 100) + '% of the maximum' : 'within ' + P.fatWindow + ' s of the last') + '): maximum ' + c0.toFixed(2) + ' -> ' + F.c.toFixed(2));
      } else log('FATIGUE', p.name + ': deep drain (bar under ' + P.fatDeep + '), the first in a while: costs nothing');
      F.deepAt = simTime; F.armed = false;
    } else if (F.deepIn && F.s > P.fatDeep + 0.02) F.deepIn = false;
    // the maximum comes back slowly, walking, standing or at a dead ball
    if (F.c < 1 && (sp < FAT_SLOW || !live)) F.c = Math.min(1, F.c + P.fatMaxBack / 60 * dt);
  }
}

/* ---------------- on screen: the bar under each player, the lost part of the maximum darkened (2K's) ---------------- */
const FAT_DRAW = { g: {} };
function fatBarMesh(id) {
  if (FAT_DRAW.g[id]) return FAT_DRAW.g[id];
  const W = 0.8, H = 0.07, g = new THREE.Group();
  const mk = (col, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, H), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 5; g.add(m); return m; };
  const back = mk('#222831', 0.55), lost = mk('#05070a', 0.9), fill = mk('#4ade80', 0.95);
  back.scale.x = W;
  g.userData = { W, back, lost, fill };
  scene.add(g); FAT_DRAW.g[id] = g; return g;
}
// pos: the drawn feet of each seat this frame (src/loop.js renderState)
function fatDraw() {
  const show = fatigueOn() && P.fatBar > 0;
  for (const p of players) {
    const on = show && playerOn(p) && p.role && (p === CTX.att || p === CTX.dfn || p === CTX.off || p === CTX.help || fiveFreeOn());
    const g = FAT_DRAW.g[p.id] || (on ? fatBarMesh(p.id) : null); if (!g) continue;
    g.visible = !!on; if (!on) continue;
    const at = p === CTX.att ? player.position : p === CTX.dfn ? defGroup.position : p === CTX.off ? mateGroup.position : p.d.mesh.defGroup.position;
    const F = fatOf(p), { W, lost, fill } = g.userData, s = Math.max(0.001, F.s), c = Math.max(0.001, F.c);
    // flat on the floor, a little toward the camera, turned to face it
    const fx = Math.sin(viewYaw()), fz = Math.cos(viewYaw());
    g.position.set(at.x + fx * 0.55, 0.012, at.z + fz * 0.55); g.rotation.y = viewYaw();
    fill.scale.x = W * s; fill.position.x = -W / 2 + W * s / 2;
    lost.visible = c < 0.999; lost.scale.x = W * (1 - c); lost.position.x = W / 2 - W * (1 - c) / 2;
    fill.material.color.set(s < P.fatPenalty ? (s < P.fatDeep ? '#ef4444' : '#f59e0b') : '#4ade80');
  }
}
