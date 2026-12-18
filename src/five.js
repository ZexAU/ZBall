// five.js: 5v5, first cut (M33; switch P.fiveOn, team size 5). Ten seats: the first four are today's players (H1, A1, H2, A2 in
// src/players.js, made at load, in the same order as always, so 1v1 and 2v2 play exactly as before); the six more are made here
// the first time 5v5 is put on, each with their own body (playerBodyAt, playerColMake: their own size with ownCapsule), kit, rig
// and meshes. The matchup table (p.guard, read by guardOf) pairs seat n of each team.
//
// Who plays what: the ball handler, their guard, one off-ball attacker and their help defender play today's 2v2 code
// unchanged (CTX.att, dfn, off, help). The other six play the role 'spot': fivePlaceholderStep below moves them. They are real
// bodies: everyone else's character controller runs into them.
//
// A seat's state while it plays 'spot' is its p.h (the same record the help defender uses), so roleMotion, roleEnter and the
// drawing read it as they read a help defender's.
'use strict';

const FIVE = { made: false, seats: [] };

// The six more seats: Blue 3 to 5 and Red 3 to 5, each guarding the other team's same seat.
function fiveMake() {
  if (FIVE.made) return;
  FIVE.made = true;
  for (const seat of [3, 4, 5]) for (const team of ['home', 'away']) {
    const spot = fiveSpot(team === 'home' ? HOOPS[0] : HOOPS[1], seat);
    const p = makePlayer({ id: team + seat, team, seat, name: (team === 'home' ? 'Blue ' : 'Red ') + seat, ...kitOf(team, seat), ctrl: 'bot', bot: null, botDefends: true,
      ...playerBodyAt(spot.x, spot.z), skel: skelRig(TEAM_BODY[team], HEAD_SHADE[team][seat - 1]), anim: animNewState(), role: null });
    p.skel.g.visible = false;
    p.o.mesh = attMeshes(p.colour, p.head);
    p.d.mesh = defMeshes(p.colour, handMesh.material, p.head); hideMeshes(p.d.mesh);
    p.f = { mate: newMate(spot.x, spot.z), mesh: offMeshes(p.colour, p.head) };
    p.d.def.on = true;
    p.h = { x: spot.x, z: spot.z, px: spot.x, pz: spot.z, vx: 0, vz: 0, yaw: 0, pyaw: 0, jy: 0, jvy: 0, jb: 0 };
    p.kit = { off: { ...A1.kit.off }, def: { ...A1.kit.def } };   // as H2 and A2 (src/rules.js rolesInit); rolesInit copies it again each game
    players.push(p); FIVE.seats.push(p);
  }
  for (const p of FIVE.seats) { p.guard = FIVE.seats.find(q => q.seat === p.seat && q.team !== p.team); roleEnter(p, 'spot'); }
  skelApplyView();   // M52: the body view (stick by default) reaches the new seats' meshes too: their head caps were left showing as discs
  log('FIVE', '5v5: six more players made (Blue 3 to 5, Red 3 to 5)');
}

// A spot on the floor for seat 3, 4 or 5 of the team attacking hoop H: the two corners and the top of the key.
function fiveSpot(H, seat) {
  const out = -H.s;                                          // from the hoop towards half court
  if (seat === 3) return { x: H.x + out * 0.9, z: 6.4 };
  if (seat === 4) return { x: H.x + out * 0.9, z: -6.4 };
  return { x: H.x + out * 7.6, z: 0 };
}

// PLACEHOLDER, to be replaced by the open action set (CJ, 17 Dec 11:52: "open up the rules to allow them to do anything rather
// than coding in specific off-ball movements"). The six extra seats only: an attacker holds their spot at the end their team
// attacks; a defender stays between their man and the basket, 1.2 m off them. They move through their own character controller
// (helpMove, src/help.js) at the defender's speed, facing the ball. This is the only off-ball movement 5v5 adds.
function fivePlaceholderStep(dt) {
  if (!five() || !FIVE.made) return;
  const b = ballBody.translation(), atk = rules.on ? roles.pl : 'home', H = attacks(atk);
  const top = P.defSpeed * HELP.speed, k = 1 - Math.exp(-HELP.accel / Math.max(1, top) * dt);
  const free = fiveFreeOn();
  for (const p of players) {
    if (p.role !== 'spot') continue;   // M90: by role, not by seat: a seat playing the ball is moved by its role's own code
    const h = p.h;
    h.px = h.x; h.pz = h.z; h.pyaw = h.yaw;
    if (h.jy > 0) hopStep(h, false, 0, dt, p.name);   // M90: he was in the air when he lost his role: he comes down
    let g;
    if (p.team === atk) g = fiveSpot(H, free ? fiveSpotFor(p) : p.seat);
    else {
      const m = free ? fivePos(guardOf(p)) : p.guard.h, dx = H.x - m.x, dz = H.z - m.z, d = Math.hypot(dx, dz) || 1, off = Math.min(1.2, d * 0.4);
      g = { x: m.x + dx / d * off, z: m.z + dz / d * off };
    }
    if (ownSpeedOn()) {   // M43: own speed; an attacker runs to their spot upright, a defender guards in their stance or runs back
      const back = p.team !== atk && runBackScore(p.team, h.x, h.z) > 1;
      if (back !== !!h.runBack) { h.runBack = back; log('DEFEND', p.name + (back ? ' runs back: stands up and runs for the paint' : ' level with the ball: back to guarding')); }
      ownBodyStep(p, back ? runBackSpot(p.team) : g, dt, back || p.team === atk, back);   // M79: running back is worth a sprint (src/fatigue.js fatBotSprint)
      helpMove(p, dt);
      continue;
    }
    const dx = g.x - h.x, dz = g.z - h.z, d = Math.hypot(dx, dz);
    let tx = 0, tz = 0;
    if (d > 0.15) { const sp = Math.min(top, d * 3); tx = dx / d * sp; tz = dz / d * sp; }
    h.wantX = tx; h.wantZ = tz;
    h.vx += (tx - h.vx) * k; h.vz += (tz - h.vz) * k;
    h.yaw = Math.atan2(b.x - h.x, b.z - h.z);
    h.crouch = p.team === atk ? 0 : 0.4; h.open = true; h.cap = top;
    helpMove(p, dt);
  }
}

/* ---------------- M90 (P.fiveFree): ANY OF THE TEN PLAYS THE BALL ----------------
   The game has four live roles (on the ball, guarding it, off the ball, helping). Which seat fills "off the ball" is chosen as play
   moves: the man a pass is for (CTX.want, bound as the pass starts: Bot.act, Bot.throwIn), then the passer once it is caught, and after a change
   of possession the team-mate nearest the ball. His guard helps (the matchup table). Everyone else plays 'spot' above. A man in the air is
   never re-bound by a pass choice (fiveCanBind); a change that has to happen (a catch, a steal) keeps his height and speed (roleEnter). */
function fiveStart() {
  CTX.free = P.fiveFree > 0; CTX.want = null;
  for (const p of FIVE.seats) { if (CTX.free && !p.ownBot) p.ownBot = new Bot({ name: p.name + ' bot', ...(p.team === 'away' ? { iq: 'opp' } : {}) }); p.bot = CTX.free ? p.ownBot : null; }   // as Teammate bot and Away bot 2
  if (CTX.att !== H1 || CTX.off !== H2) { CTX.want = H2; bindFor(H1); }
}
// Where a seat is now, whatever it plays.
const fivePos = p => p === CTX.att ? playerBody.translation() : p === CTX.dfn ? defBody.translation() : p === CTX.off ? mate : p.h;
function fiveMate(p) {
  const ok = q => q && q !== p && q.team === p.team;
  if (ok(CTX.want)) return CTX.want;
  if (ok(CTX.att)) return CTX.att;
  if (ok(CTX.off)) return CTX.off;
  const a = fivePos(p); let best = null, bd = Infinity;
  for (const q of players) { if (!ok(q)) continue; const t = fivePos(q), d = Math.hypot(t.x - a.x, t.z - a.z); if (d < bd) { bd = d; best = q; } }
  return best;
}
const fiveCanBind = q => q === CTX.off || (!(mate.jy > 0) && !(CTX.help && CTX.help.h.jy > 0) && !(q.h.jy > 0) && !(guardOf(q).h.jy > 0));
function fiveBindOff(q) { if (q === CTX.off) return; CTX.want = q; bindFor(CTX.att); mate.cooldown = 0; }   // his hands are ready: the pass is for him
// The spot an attacker without the ball goes to (until he chooses for himself): seats 3 to 5 their own, seats 1 and 2 one left empty by a seat that has the ball.
function fiveSpotFor(p) {
  if (p.seat > 2) return p.seat;
  const T = players.filter(q => q.team === p.team), left = [3, 4, 5].filter(n => T.find(q => q.seat === n).role !== 'spot'), me = T.filter(q => !(q.seat > 2) && q.role === 'spot').indexOf(p);
  return left[me] || 5;
}

// M90: his own pose, carried over from the role he just left; null only before his first frame (then he is drawn standing, not in skelPose's legacy crouch).
const fiveAnimPose = p => AP.animOn && p.anim && p.anim.lastYaw !== null ? p.anim.pose : null;

// Each drawn frame: the six extra seats in their defending meshes and rig, blended between the last two steps (as drawHelp).
function fiveDraw(a) {
  if (!FIVE.made) return;
  const on = five();
  for (const p of players) {
    if (p.role !== 'spot') continue;
    const m = p.d.mesh;
    m.defGroup.visible = m.defRing.visible = on; m.defHand.visible = false; m.defArm.visible = false; m.defReachRing.visible = false;
    p.skel.g.visible = on && VIEW.body !== 'capsule';
    if (!on) continue;
    const h = p.h, x = h.px + (h.x - h.px) * a, z = h.pz + (h.z - h.pz) * a;
    let dy = h.yaw - h.pyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const yaw = h.pyaw + dy * a;
    const { h: Ht, ws: W } = bodySize(p), sc = Ht / (2 * (PH + PR));
    m.defGroup.position.set(x, h.jy, z); m.defGroup.rotation.y = yaw;
    m.defBodyMesh.scale.set(1, sc, 1); m.defBodyMesh.position.y = Ht / 2; m.defNose.position.set(0, Ht * 0.737, PR); headCapFit(m.defGroup, Ht / 2, sc);
    m.defRing.position.set(x, 0.006, z);
    if (p.skel.g.visible) {
      skelDraw(p.skel, skelPose({ x, feetY: h.jy, z, yaw, H: Ht, W, vx: h.vx, vz: h.vz, air: h.jy > 0, crouch: fiveFreeOn() ? 0 : h.crouch || 0, gait: p.skel.gait, hands: { L: null, R: null }, anim: fiveFreeOn() ? fiveAnimPose(p) : AP.animOn && p.anim && p.anim.stepped ? p.anim.pose : null }));   // M52: the locomotion layer's pose (src/anim.js updateAnim), as the help seat, once it has one; anim: null drew crouch x height, a deep squat
      skelGait(p.skel, x, z, Ht);
    }
  }
}

// Tools > Watch 5v5: a full-court bot game, ten players, the camera on the ball. Stopping watching goes back to the team size
// it came from (watchSet in src/players.js).
function fiveWatch() {
  if (watch.on) watchSet(false, true);
  const was = P.teamSize, mode = P.rulesMode, defWas = P.defOn;
  P.rulesMode = 'full';
  if (!P.defOn) defSetOn(true, true);
  teamSizeSet(5);
  watchSet(true);
  Object.assign(watch.saved, { fiveFrom: was === 5 ? 1 : was, rulesMode: mode, defOn: defWas });
  log('FIVE', 'Watch 5v5: full court, ten players');
}
function fiveRow() {
  if (!P.fiveOn) return [];
  const go = () => { gameMenu.stopBackdrop(); gameMenu.close(); fiveWatch(); };
  const base = { label: 'Watch 5v5', val: () => '›', off: () => net.role !== 'off', offWhy: 'Not while playing online. ',
    desc: () => '5v5 first cut: ten bots, full court. Four play the 2v2 game; the other six hold a spot or stay with their man.' };
  if (gameMenu.title) return [Object.assign(base, { action: go })];
  return [Object.assign(base, { head: 'This ends the current game.', sub: () => [{ label: 'Yes, watch 5v5', action: go }, { label: 'No, go back', action: () => gameMenu.back() }] })];
}
