// players.js: every player on the floor is a Player: a team, a body of their own (a Rapier capsule with its own
// character controller), their ratings (kit), a controller, and their own copy of every piece of state a player has
// (movement, stance, hold on the ball, shot stick, defence, reach, animation, meshes). Issue #2.
//
// THE MATCHUP. The game's code was written for one ball handler (pl, playerBody, ctl, stance, ...) and one defender
// (def, defBody, ...). Those names are kept, and bound to the players of the current matchup: ctxBind(att, dfn) points
// pl, ctl, playerBody and the rest at the attacker's own objects, and def, defBody and the rest at the defender's.
// So a player on offence runs the ball handler's code on their own body, and on defence the defender's code, and the
// same player keeps their body, colour, ratings and controller through every change of possession. Nothing swaps.
//
// RATINGS. P holds the live values the code reads. A player's kit is their own values of the keys that differ by player
// (OFF_KEYS for attacking, DEF_KEYS for defending, src/rules.js). Binding a matchup first keeps what P says about the
// players bound now (a slider or menu change), then loads the new pair's.
//
// CONTROLLERS. ctrl is 'pad' (the person at this screen), 'remote' (the online friend, src/net.js), 'bot' (p.bot, a Bot from src/bot.js: offence() on the ball,
// defence() off it if p.botDefends, else the built-in guarding), or 'ai' (built-in guarding only; it never attacks).
// The headless sim drives players through its own controllers (sim/sim.js).
'use strict';

// A player. o: their state while on offence (the names ctxBind points at), d: while defending.
function makePlayer(o) {
  const p = Object.assign({ id: 'p', team: 'home', name: 'Player', colour: '#888888', head: null, ctrl: 'ai', bot: null, botDefends: false, kit: { off: {}, def: {} }, role: null, reach: null }, o);
  p.o = Object.assign({ pl: newPl(), ctl: newCtl(), stance: newStance(), stickShot: newStickShot(), handleInput: {}, frameInput: { x: 0, y: 0, sprint: false, protect: false },
    pdef: newPdef(), lastPassTap: -1e9, ...newInterp() }, o.o || {});
  p.d = Object.assign({ def: newDef(), fouls: newFouls() }, o.d || {});
  return p;
}

// HOME 1 is you: the body, meshes and state the files above made first. AWAY 1 is the defender's team's player: the
// defender's body and meshes, plus a ball handler's set in its colour.
const H1 = makePlayer({ id: 'home1', team: 'home', name: 'You', ...kitOf('home', 1), ctrl: 'pad',
  body: playerBody, col: playerCol, cc, ph: plPH, feet: PLFEET, skel: skel.you, anim: ANIM.player,
  o: { pl, ctl, stance, stickShot, handleInput, frameInput, pdef, lastPassTap, prev, cur, mesh: { player, body, nose, ring, pointer, handMesh, plArm } } });
H1.d.mesh = defMeshes(H1.colour, handMesh.material, H1.head);
H1.d.def.on = true;
const A1 = makePlayer({ id: 'away1', team: 'away', name: 'Defender', ...kitOf('away', 1), ctrl: 'bot', bot: oppBot,
  body: defBody, col: defCol, cc: defCC, ph: PH, feet: FEET, skel: skel.def, anim: ANIM.def,
  d: { def, fouls, mesh: { defMat, defGroup, defBodyMesh, defNose, defRing, defArm, defHand, defReachRing } } });
// A ball handler's mesh set in a player's colour (hidden until they attack).
function attMeshes(colour, head) {
  const m = plMeshes(colour, handMesh.material, head), plArm = makePlArm(m.body.material);
  plArm.castShadow = true; plArm.visible = false; scene.add(plArm);
  m.player.visible = m.ring.visible = m.pointer.visible = m.handMesh.visible = false;
  return { ...m, plArm };
}
A1.o.mesh = attMeshes(A1.colour, A1.head);
// HOME 2 is the teammate: the off-ball body, meshes and state teammate.js made first (role 'off', src/teammate.js runs
// it while their team has the ball and someone else is on it).
const H2 = makePlayer({ id: 'home2', team: 'home', name: 'Teammate', ...kitOf('home', 2), ctrl: 'ai',
  body: mateBody, col: mateCol, cc: mateCC, ph: PH, feet: FEET, skel: skel.mate, anim: ANIM.mate, role: 'off' });
H2.f = { mate, mesh: { mateGroup, mateRing, mateHand } };
// 2v2 (P.teamSize 2): the teammate is a full player too, and AWAY 2 joins red. Every player can then play any role:
// 'att' (on the ball), 'dfn' (guarding the ball), 'off' (their team has it, someone else is on it: teammate.js runs
// them) and 'help' (guarding the off-ball attacker: src/help.js). Meshes for every role, made now and hidden.
function hideMeshes(o) { for (const k in o) if (o[k] && o[k].isObject3D) o[k].visible = false; }
function offMeshes(colour, head) { const m = mateMeshes(colour, handMesh.material, head); hideMeshes(m); return m; }
// The collider comes the first time the player steps on the floor (playerShow): even a disabled collider in the world
// changes the order Rapier meets the others in, and 1v1 must play exactly as it did before 2v2 existed.
function playerBodyAt(x, z) {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x, FEET, z));
  return { body, col: null, cc: makeCC(), ph: PH, feet: FEET };
}
function playerColMake(p) {
  if (!p.col) { p.col = world.createCollider(RAPIER.ColliderDesc.capsule(p.ph, PR).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), p.body); ownColFit(p); }
  return p.col;
}
H2.o.mesh = attMeshes(H2.colour, H2.head);
H2.d.mesh = defMeshes(H2.colour, handMesh.material, H2.head); hideMeshes(H2.d.mesh);
H2.bot = new Bot({ name: 'Teammate bot' }); H2.botDefends = true; H2.d.def.on = true;
const A2 = makePlayer({ id: 'away2', team: 'away', name: 'Defender 2', ...kitOf('away', 2), ctrl: 'bot', bot: new Bot({ name: 'Away bot 2', iq: 'opp' }), botDefends: true,
  ...playerBodyAt(8, -4), skel: skelRig(TEAM_BODY.away, HEAD_SHADE.away[1]), anim: animNewState(), role: 'help' });
A2.skel.g.visible = false;
A2.o.mesh = attMeshes(A2.colour, A2.head);
A2.d.mesh = defMeshes(A2.colour, handMesh.material, A2.head); hideMeshes(A2.d.mesh);
A2.f = { mate: newMate(8, -4), mesh: offMeshes(A2.colour, A2.head) }; A2.d.def.on = true;
H1.f = { mate: newMate(), mesh: offMeshes(H1.colour, H1.head) };
A1.f = { mate: newMate(), mesh: offMeshes(A1.colour, A1.head) };
const players = [H1, A1, H2, A2];
for (const p of players) p.h = { x: 0, z: 0, px: 0, pz: 0, vx: 0, vz: 0, yaw: 0, pyaw: 0, jy: 0, jvy: 0, jb: 0 };   // their state while helping (src/help.js)
// The opponent each player guards, and their teammate.
const guardOf = p => (p.odGuard && offDefOn() ? p.odGuard : p.guard) || (p === H1 ? A1 : p === A1 ? H1 : p === H2 ? A2 : H2);   // p.guard: the matchup table's entry for a 5v5 seat (src/five.js)
const mateOf = p => fiveFreeOn() ? fiveMate(p) : p === H1 ? H2 : p === H2 ? H1 : p === A1 ? A2 : A1;
const fiveFreeOn = () => five() && !!CTX.free;   // M90 (P.fiveFree, read at the start of a game): any of the ten can fill any role (src/five.js fiveMate)
const five = () => !!P.fiveOn && P.teamSize === 5;   // 5v5 (src/five.js): today's 2v2 for four of them, placeholders for six
const twoOn = () => (P.teamSize === 2 || five()) && P.mateOn;
const teamLead = team => team === 'home' ? H1 : A1;

/* ============================================================
   THE CURRENT MATCHUP
   ============================================================ */
const CTX = { att: null, dfn: null, off: H2 };   // off: the attacking team's player off the ball (teammate.js runs them)
// Keep the bound names that the code reassigns (not just mutates) in their players' records.
function ctxSave() {
  const a = CTX.att, d = CTX.dfn;
  if (a) { Object.assign(a.o, { pl, ctl, stance, stickShot, handleInput, frameInput, pdef, lastPassTap, prev, cur }); a.col = playerCol; a.ph = plPH; a.feet = PLFEET; a.reach = reaches.you; }
  if (d) { d.d.def = def; d.d.fouls = fouls; d.col = defCol; d.reach = reaches.def; }
}
// A capsule of half height ph for p's body, keeping the feet where they are.
function bodyResize(p, ph) {
  if (Math.abs(p.ph - ph) < 1e-9) return;
  if (!p.col) { const t = p.body.translation(), y = t.y + (ph - p.ph); p.body.setTranslation({ x: t.x, y, z: t.z }, true); p.ph = ph; p.feet = ph + PR + 0.02; return; }
  const t = p.body.translation(), y = t.y + (ph - p.ph), on = p.col.isEnabled();
  world.removeCollider(p.col, false);
  p.col = world.createCollider(RAPIER.ColliderDesc.capsule(ph, PR).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), p.body);
  p.col.setEnabled(on);
  p.body.setTranslation({ x: t.x, y, z: t.z }, true); p.body.setNextKinematicTranslation({ x: t.x, y, z: t.z });
  p.ph = ph; p.feet = ph + PR + 0.02;
}
// OWN COLLISION BODY OFF THE BALL AND ON DEFENCE (M13, switch ownCapsule). The defender's and the off-ball players' code reads
// their feet as the body's origin minus FEET (the reference capsule's), so the origin stays where the reference puts it and only
// the collider takes the player's own size: a capsule of their own half height, moved inside the body by (own - PH) so its bottom
// is on the floor and its top at their own height. The attacker's own capsule stays centred (applyPlayerSize moves the origin
// instead); the fit is keyed on the collider itself, so a collider remade at a role change is fitted again. Off: nothing happens.
function ownColFit(p) {
  if (!p.col || p.role === 'att') return;
  const on = P.ownCapsule > 0, own = on ? Math.max(0.2, bodySize(p).h / 2 - PR) : PH;
  if (p.colFit === p.col ? p.colOwn === own : !on) return;          // already this size (or the switch is off and it was never fitted)
  const live = p.col.isEnabled();
  world.removeCollider(p.col, false);
  p.col = world.createCollider(RAPIER.ColliderDesc.capsule(own, PR).setTranslation(0, own - PH, 0).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), p.body);
  p.col.setEnabled(live); p.colFit = p.col; p.colOwn = own;
  if (p === CTX.dfn) defCol = p.col;                                // the bound names hold the live collider (ctxSave copies them back)
  if (p === CTX.off) mateCol = p.col;
}
// Every player off the ball or on defence (at a new game, and when the switch changes).
function ownColAll() { for (const p of players) ownColFit(p); }
// How p is moving in the role they are playing now.
function roleMotion(p) {
  if (p.role === 'att') return p.o.pl;
  if (p.role === 'dfn') return p.d.def;
  const m = p.role === 'off' ? p.f.mate : p.h;
  return { vx: m.vx, vy: m.jy > 0 ? m.jvy : 0, vz: m.vz, yaw: m.yaw, grounded: !(m.jy > 0) };   // off the ball and helping can be in the air (src/help.js hopStep)
}
// M107 (P.roleSpeedKeep): HE MOVES ON EXACTLY AS HE WAS MOVING. How he moves is read from the role he leaves (it was read after the new role was set, so from
// that role's old record: he took the speed and facing he had the last time he played it), with his height and, between attacking and guarding, the plant or
// braking step he is in (src/movereal.js). What the new role's record still held of the last time (a plant, a shot's landing, a grip on the rim, a seal) is cleared.
function roleLeaves(p) {
  const s = p.role === 'att' ? p.o.pl : p.role === 'dfn' ? p.d.def : null, m = { vy: 0, grounded: true, ...roleMotion(p) };
  return { vx: m.vx, vy: m.vy, vz: m.vz, yaw: m.yaw, grounded: m.grounded, plant: { rp: s && s.rp || null, plantT: s && s.plantT || 0, mvPh: s && s.mvPh || 'run', stopLogged: !!(s && s.stopLogged) } };
}
function roleClear(p, role, M, up) {
  if (role === 'att') Object.assign(p.o.pl, M.plant, { finGather: null, facingLock: false, gathered: false, capJump: false, reboundJump: false, jumpHeld: false, dunkGrip: null, shotLand: null, recoverT: 0, landT: 0, airV0: up > 0 ? Math.hypot(M.vx, M.vz) : 0 });
  else if (role === 'dfn') Object.assign(p.d.def, M.plant, { boxing: null, posting: null, riseG: 0 });
  else if (role === 'off') p.f.mate.cvT = -9;
  else p.h.cvT = -9;
}
// The contacts (src/contact.js) are kept by role name ('you', 'def', 'mate', else the id): after a change of roles each pair's speed, and what each man wants, stays with the men.
const roleNames = () => new Map(players.filter(playerOn).map(p => [p, p === CTX.att ? 'you' : p === CTX.dfn ? 'def' : p === CTX.off ? 'mate' : p.id]));
function roleContacts(old) {
  if (!(P.roleSpeedKeep > 0) || !old) return;
  const now = roleNames(), to = {}, order = ['you', 'def', 'mate', ...players.map(p => p.id)], pairs = {};
  for (const [p, n] of old) to[n] = now.get(p);
  if (Object.keys(to).every(n => to[n] === n)) return;
  for (const c of Object.values(contact.pairs)) {
    const a = to[c.a], b = to[c.b]; if (!a || !b) continue;
    const flip = order.indexOf(a) > order.indexOf(b), q = flip ? { ...c, a: b, b: a, v: -c.v, nx: -c.nx, nz: -c.nz, gave: -c.gave, fA: -c.fB, fB: -c.fA, wA: -c.wB, wB: -c.wA } : { ...c, a, b };
    pairs[q.a + '|' + q.b] = q;
  }
  contact.pairs = pairs;
  for (const k of ['wish', 'give', 'gave']) if (contact[k]) contact[k] = Object.fromEntries(Object.entries(contact[k]).filter(([n]) => to[n]).map(([n, v]) => [to[n], v]));
}
// A player starts playing a role: their state for it picks up where their body is and how it is moving.
function roleEnter(p, role) {
  if (p.role === role) return;
  const keep = P.roleSpeedKeep > 0, was = p.role, K = keep && was ? roleLeaves(p) : null; p.role = role;
  const t = p.body.translation(), M = K || (was ? roleMotion(p) : null);
  // M90: 5v5 with any seat in any role: a man in the air keeps his height and his vertical speed through the change (he never drops to the floor in one step)
  const up = M && !M.grounded && (keep || fiveFreeOn()) ? Math.max(0, t.y - (was === 'att' ? p.feet : FEET)) : 0, vUp = up > 0 ? M.vy || 0 : 0;
  if (role === 'att') {
    const P0 = p.o.pl, D = p.d.def;
    if (was === 'dfn') Object.assign(P0, { vx: D.vx, vy: D.vy, vz: D.vz, yaw: D.yaw, grounded: D.grounded, jumpBuf: 0, coyote: 0 });
    else if (M) Object.assign(P0, { vx: M.vx, vy: 0, vz: M.vz, yaw: M.yaw, grounded: true, jumpBuf: 0, coyote: 0 });
    p.o.prev.p.set(t.x, t.y, t.z); p.o.cur.p.set(t.x, t.y, t.z); p.o.prev.yaw = p.o.cur.yaw = P0.yaw;
    if (up > 0 && was !== 'dfn') Object.assign(P0, { vy: vUp, grounded: false });
  } else {
    bodyResize(p, PH);                     // off the ball and on defence the body is the reference capsule (reach comes from the build)
    ownColFit(p);                          // M13 (ownCapsule): the same origin, a collider of the player's own size inside it
    const u = p.body.translation();
    if (role === 'dfn') {
      const P0 = p.o.pl, D = p.d.def;
      if (was === 'att') Object.assign(D, { vx: P0.vx, vy: P0.vy, vz: P0.vz, yaw: P0.yaw, pyaw: P0.yaw, grounded: P0.grounded, jumpAt: -1, riseG: 0 });
      else if (M) Object.assign(D, { vx: M.vx, vy: 0, vz: M.vz, yaw: M.yaw, pyaw: M.yaw, grounded: true, jumpAt: -1, riseG: 0 });
      if (up > 0 && was !== 'att') Object.assign(D, { vy: vUp, grounded: false });
      Object.assign(D, { px: u.x, py: u.y, pz: u.z });
    } else if (role === 'off') {
      const v = M || { vx: 0, vz: 0, yaw: p.f.mate.yaw };
      Object.assign(p.f.mate, { x: u.x, z: u.z, px: u.x, pz: u.z, vx: v.vx, vz: v.vz, yaw: v.yaw, pyaw: v.yaw, jy: 0, jvy: 0, jb: 0, wx: u.x, wz: u.z, wait: 0.4,
        receiving: false, plan: null, callT: -1, cooldown: 0.4, holdIntent: null, calledT: -1, spot: null, pickT: -1 });
      if (up > 0) { p.f.mate.jy = up; p.f.mate.jvy = vUp; }
    } else {
      const v = M || { vx: 0, vz: 0, yaw: p.h.yaw };
      Object.assign(p.h, { x: u.x, z: u.z, px: u.x, pz: u.z, vx: v.vx, vz: v.vz, yaw: v.yaw, pyaw: v.yaw, jy: 0, jvy: 0, jb: 0 });
      if (up > 0) { p.h.jy = up; p.h.jvy = vUp; }
    }
  }
  if (K) roleClear(p, role, K, up);
  playerShow(p);
}
// Is p on the floor? You and red's first player always; the teammate with P.mateOn; red's second in 2v2.
const playerOn = p => p === H1 || p === A1 || (p === H2 ? P.mateOn : p.seat > 2 ? five() : twoOn());
// Each player is drawn with the meshes of the role they are playing.
function playerShow(p) {
  const att = p.role === 'att', m = p.o.mesh, dm = p.d.mesh, on = playerOn(p);
  if (m) { m.player.visible = att; m.ring.visible = m.pointer.visible = att; if (!att) { m.handMesh.visible = false; m.plArm.visible = false; } }
  if (dm) { const show = p.role === 'help' || p.role === 'spot' ? on : !att && p.role !== 'off' && p.d.def.on; dm.defGroup.visible = dm.defRing.visible = dm.defHand.visible = dm.defReachRing.visible = show; if (!show) dm.defArm.visible = false; }
  if (p.f && p !== H2) { const show = on && p.role === 'off'; p.f.mesh.mateGroup.visible = p.f.mesh.mateRing.visible = show; if (!show) p.f.mesh.mateHand.visible = false; }
  if (p.f && p === H2 && p.role !== 'off') { p.f.mesh.mateGroup.visible = p.f.mesh.mateRing.visible = p.f.mesh.mateHand.visible = false; }
  if (p.f && p === H2 && p.role === 'off') { p.f.mesh.mateGroup.visible = p.f.mesh.mateRing.visible = P.mateOn; }
  if (!on) { if (m) m.player.visible = m.ring.visible = m.pointer.visible = false; p.skel.g.visible = false; if (p.col) p.col.setEnabled(false); }
  else if (p === A2 || p.seat > 2) playerColMake(p).setEnabled(true);
}
// Bind the off-ball names teammate.js runs (mate, mateBody, its meshes, rig and animation) to p.
function offBind(p) {
  roleEnter(p, 'off');
  CTX.off = p;
  ({ mate } = p.f); ({ mateGroup, mateRing, mateHand } = p.f.mesh);
  mateBody = p.body; mateCol = p.col; mateCC = p.cc;
  skel.mate = p.skel; ANIM.mate = p.anim;
}
// 2v2: att has the ball. Their guard defends the ball, their teammate is off the ball, and the teammate's guard helps.
function bindFor(att) {
  const dfn = guardOf(att), off = mateOf(att), help = guardOf(off);
  if (CTX.att === att && CTX.dfn === dfn && CTX.off === off && CTX.help === help) return;
  for (const p of players) if (playerOn(p)) playerColMake(p);
  const names = CTX.att && CTX.off ? roleNames() : null;   // M107
  CTX.help = null;
  if (CTX.att !== att || CTX.dfn !== dfn) ctxBind(att, dfn);
  offBind(off);
  roleEnter(help, 'help'); CTX.help = help;
  if (five()) { CTX.want = null; for (const p of players) if (p !== att && p !== dfn && p !== off && p !== help) roleEnter(p, 'spot'); }   // M90: whoever lost a role plays a 5v5 spot (nothing to do with fiveFree off)
  roleContacts(names);
  for (const p of players) playerShow(p);
}
// Leaving 2v2: the teammate goes back to being the off-ball teammate and red's second player leaves the floor.
function bindOne() {
  CTX.help = null;
  if (CTX.att !== teamLead(roles.pl) || CTX.dfn !== teamLead(other(roles.pl))) ctxBind(teamLead(roles.pl), teamLead(other(roles.pl)));
  if (CTX.off !== H2) offBind(H2);
  roleEnter(A2, 'help');
  for (const p of players) playerShow(p);
}
// ONE BODY PER PLAYER: a player is as tall, long-armed, heavy, strong and bouncy on defence as on offence. Their body
// lives in both halves of their kit (plHeight, plWingspan, plWeight, rateStrength to attack; the def... keys to defend), so whichever half was just
// changed (a menu build, a slider) is copied to the other. Mirror builds (P.oppBuild 'mirror', for even bot tests)
// keep their two halves apart on purpose.
// Your jump on defence follows your jump height: an average defender's vertical at the balanced build's jump, scaled by
// the jump's height (speed squared), so a bouncier build jumps higher at shots too.
const kitVertical = o => +(DEF_PRESETS.average.defVertical * (o.jumpSpeed / DEFAULTS.jumpSpeed) ** 2).toFixed(3);
function kitSize(p, from) {
  if (P.oppBuild === 'mirror') return;
  const o = p.kit.off, d = p.kit.def;
  if (from === 'off') {
    const v = p.kit.jumpFromOff ? kitVertical(o) : d.defVertical;   // only a player whose defending build comes from their own (you)
    if (d.defHeight === o.plHeight && d.defWingspan === o.plWingspan && d.defWeight === o.plWeight && d.defStrength === o.rateStrength && d.defVertical === v) return;
    Object.assign(d, { defHeight: o.plHeight, defWingspan: o.plWingspan, defWeight: o.plWeight, defStrength: o.rateStrength, defVertical: v, defPreset: 'custom' });
  } else Object.assign(o, { plHeight: d.defHeight, plWingspan: d.defWingspan, plWeight: d.defWeight, rateStrength: d.defStrength });
}
// THE SIZE p's BODY HAS NOW, in any role: { h, ws } (height, wingspan). The bound ball handler's and defender's live in
// P (while the game menu is open, yours and the opponent's do: ctxMenu); everyone else's in their kit: the attacking
// half off the ball, the defending half while helping (they differ only for mirror builds). Before the first game
// nobody has a kit, and a body is the reference one. Off the ball and helping, a player used to be drawn, and to
// reach, as the 1.9 m reference body whatever their build: a tall player shrank each time a teammate had the ball.
function bodySize(p) {
  if (p === (CTX.menu ? H1 : CTX.att)) return { h: P.plHeight, ws: P.plWingspan };
  if (p === (CTX.menu ? A1 : CTX.dfn)) return { h: P.defHeight, ws: P.defWingspan };
  const o = p.kit.off, d = p.kit.def, def = p.role === 'help' || p.role === 'dfn';
  const h = def ? d.defHeight || o.plHeight : o.plHeight || d.defHeight, ws = def ? d.defWingspan || o.plWingspan : o.plWingspan || d.defWingspan;
  return { h: h || PL_REF.h, ws: ws || PL_REF.w };
}
// Bind the game's ball handler names to att and its defender names to dfn.
function ctxBind(att, dfn) {
  if (CTX.att === att && CTX.dfn === dfn) return;
  if (CTX.menu) ctxMenu(false);   // a new game started from the menu: P goes back to the bound pair first
  if (CTX.att) { CTX.att.kit.off = pickKeys(OFF_KEYS); kitSize(CTX.att, 'off'); }
  if (CTX.dfn) { CTX.dfn.kit.def = pickKeys(DEF_KEYS); kitSize(CTX.dfn, 'def'); }
  ctxSave();
  roleEnter(att, 'att'); roleEnter(dfn, 'dfn');
  CTX.att = att; CTX.dfn = dfn;
  const o = att.o;
  ({ pl, ctl, stance, stickShot, handleInput, frameInput, pdef, lastPassTap, prev, cur } = o);
  ({ player, body, nose, ring, pointer, handMesh, plArm } = o.mesh);
  playerBody = att.body; playerCol = att.col; cc = att.cc; plPH = att.ph; PLFEET = att.feet;
  ({ def, fouls } = dfn.d);
  ({ defMat, defGroup, defBodyMesh, defNose, defRing, defArm, defHand, defReachRing } = dfn.d.mesh);
  defBody = dfn.body; defCol = dfn.col; defCC = dfn.cc;
  reaches = ctxReaches(att, dfn);
  skel = { you: att.skel, mate: CTX.off.skel, def: dfn.skel };
  ANIM = { player: att.anim, mate: CTX.off.anim, def: dfn.anim };
  Object.assign(P, att.kit.off, dfn.kit.def);
  if (typeof applyPlayerSize === 'function') applyPlayerSize();
}
// reaches.you / .def / .mate, kept on the players
function ctxReaches(att, dfn) {
  return { get you() { return att.reach; }, set you(v) { att.reach = v; }, get def() { return dfn.reach; }, set def(v) { dfn.reach = v; },
    get mate() { return CTX.off.reach; }, set mate(v) { CTX.off.reach = v; } };
}
// after the bug log put a saved game state back (src/bugstate.js): `reaches` is built from closures over att and dfn, so it is made again from CTX
function bugRebind() { reaches = ctxReaches(CTX.att, CTX.dfn); }
ctxBind(H1, A1);
skelApplyView();   // the second set of capsules looks like the first
for (const p of players) playerShow(p);
if (twoOn()) { H2.ctrl = 'bot'; bindFor(H1); }   // saved as 2v2

// The player on offence in this matchup took or let go of the ball: every other player's ctl says so. 'mate': a
// teammate has it, 'opp': the other team has it.
function ctlShare(st) {
  const me = CTX.att;
  for (const p of players) {
    if (p === me) continue;
    const c = p.o.ctl;
    const v = st === 'free' ? 'free' : p.team === me.team ? 'mate' : 'opp';
    if (c.state !== v) { c.state = v; c.t = 0; c.pending = null; c.move = null; }
  }
}

// THE GAME MENU edits your build (OFF_KEYS) and the defender's (DEF_KEYS) through P. While the other team has the
// ball, P holds their attacker's values and yours as a defender: so while the menu is open, P holds yours and the
// opponent's instead, and closing it puts the bound pair's back (the game is paused in between).
function ctxMenu(open) {
  const a = CTX.att, d = CTX.dfn, me = H1, opp = A1;
  if (open) {
    if (CTX.menu || (a === me && d === opp)) return;
    a.kit.off = pickKeys(OFF_KEYS); d.kit.def = pickKeys(DEF_KEYS); Object.assign(P, me.kit.off, opp.kit.def);
    CTX.menu = true;
  } else if (CTX.menu) {
    CTX.menu = false;
    me.kit.off = pickKeys(OFF_KEYS); opp.kit.def = pickKeys(DEF_KEYS); kitSize(me, 'off'); kitSize(opp, 'def');
    Object.assign(P, a.kit.off, d.kit.def); applyPlayerSize();
  }
}

/* ============================================================
   CONTROL: before each physics step (src/loop.js playSteps), who drives what
   ============================================================ */
// The pad is the person at this screen. While their team has the ball it drives them; while the other team has it, it
// drives them on defence (def.input), and the opponent's bot attacks. A bot defends through the built-in guarding.
// 'remote' is the online friend (src/net.js netRemotePad): their pad, read once a call.
function controlFrame(pad, now) {
  newsStep();           // M129: what the ball came off, and who has it since when (src/bot.js)
  bugInput(pad, now);   // the bug log keeps this input for a replay (src/buglog.js)
  const att = CTX.att, dfn = CTX.dfn, off = CTX.off, help = CTX.help;
  const rem = new Map();   // each online player's pad, read once a call (a press is used once)
  const remoteOf = p => { if (!p || p.ctrl !== 'remote') return null; if (!rem.has(p)) rem.set(p, bugRemote(p, netRemotePad(p))); return rem.get(p); };
  // 2v2: a person off the ball (teammate.js offPadStep) or helping (src/help.js); a copy, so a press is used once
  CTX.offIn = off && (off.ctrl === 'pad' ? { ...pad } : off.ctrl === 'remote' ? { ...remoteOf(off) } : null);
  CTX.helpIn = help && (help.ctrl === 'pad' ? { ...pad } : help.ctrl === 'remote' ? { ...remoteOf(help) } : null);
  def.input = dfn.ctrl === 'pad' ? pad : dfn.ctrl === 'remote' ? remoteOf(dfn) : dfn.ctrl === 'bot' && dfn.botDefends && dfn.bot ? dfn.bot.defence() : null;
  applyControl(att.ctrl === 'pad' ? pad : att.ctrl === 'remote' ? remoteOf(att) : att.ctrl === 'bot' && att.bot ? att.bot.offence() : BOT_NEUTRAL, now);
}

// THE CAMERA follows the person at this screen. Watching bots it follows the ball. On the ball or guarding it, the
// ball handler (as always: you and your man are together). Off the ball or helping in 2v2, a point between you and
// the ball, so you can see both. Online in 1v1 team play, whichever body you are on (src/net.js netSelfPos).
const camMid = new THREE.Vector3();
const localPlayer = () => net.role === 'guest' ? netFriend() : players.find(p => p.ctrl === 'pad') || null;
function camFocus(pp, bp) {
  if (watch.on) return bp;
  const legacy = netSelfPos(); if (legacy) return legacy;
  const me = localPlayer();
  if (!me || !twoOn() || me.role === 'att' || me.role === 'dfn') return pp;
  const at = me.role === 'off' ? (me.f.mesh.mateGroup || mateGroup).position : me.d.mesh.defGroup.position;
  return camMid.copy(at).lerp(bp, 0.35);
}
// THE GAME MENU's Players row: 1v1 or 2v2. 2v2 puts the teammate on as a full player and red's second player on the
// floor; bots play every player but you (and the online friend). Back to 1v1, the teammate is the passing teammate.
function teamSizeSet(n) {
  P.teamSize = n === 2 ? 2 : n === 5 && P.fiveOn ? 5 : 1;
  if (P.teamSize !== 1 && !P.mateOn) mateSetOn(true, true);
  if (five()) fiveMake();   // the six more seats, made the first time (src/five.js)
  if (twoOn()) { H2.ctrl = H2.ctrl === 'ai' ? 'bot' : H2.ctrl; bindFor(teamLead(roles.pl)); }
  else { H2.ctrl = 'ai'; bindOne(); }
  netSlotApply();   // online: the friend keeps their player (src/net.js)
  if (net.role === 'host' && net.link) netSetStatus(netConnectedText());
  for (const p of players) if (p.seat > 2) playerShow(p);   // 5v5's extra seats on or off the floor
  log('MENU', 'Players: ' + (five() ? '5v5' : twoOn() ? '2v2' : '1v1' + (P.mateOn ? ' with the teammate' : '')));
  rulesStart();
}

/* ============================================================
   WATCH BOTS: a bot in every slot, the camera on the ball
   ============================================================ */
// The game menu's Watch bots row. Every player gets a bot that attacks and defends, rules go on (half court unless a
// mode is already picked), and a finished game starts the next one after a short pause. Your pad drives nobody; the
// menu still opens. speed runs the game clock faster (the physics steps more often per frame, same 120 Hz steps).
const watch = { on: false, speed: 1, saved: null, nextAt: 0 };
const homeBot = new Bot({ name: 'Home bot' });
function watchSet(on, quiet) {
  if (on === watch.on) return;
  watch.on = on;
  if (on) {
    watch.saved = { rulesMode: P.rulesMode, mateOn: P.mateOn, defOn: P.defOn, oppBot: P.oppBot, build: pickBuild(), ctrl: players.map(p => [p.ctrl, p.bot, p.botDefends]) };
    if (P.mateOn && !twoOn()) mateSetOn(false, true);   // 1v1 with the passing teammate: they have no bot, so 1v1; 2v2 stays 2v2
    if (!P.defOn) defSetOn(true, true);
    P.oppBot = true; if (P.rulesMode === 'off') P.rulesMode = 'half';
    Object.assign(TEAM_NAME, { home: 'Blue', away: 'Red' });   // the scoreboard and calls name the teams by colour
    H1.bot = homeBot;
    for (const p of players) { p.ctrl = 'bot'; p.botDefends = true; }
    if (!quiet) log('WATCH', 'Watching bots: ' + players.map(p => p.team + ' bot').join(' against ') + ', ' + RULE_MODES[P.rulesMode] + ', speed ' + watch.speed + 'x');
    if (!quiet) toast('Watching bots: Options or O to stop');
    rulesStart();
  } else {
    const s = watch.saved; watch.saved = null;
    players.forEach((p, i) => { if (s.ctrl[i]) [p.ctrl, p.bot, p.botDefends] = s.ctrl[i]; });   // a 5v5 seat made while watching has nothing saved
    P.oppBot = s.oppBot; P.rulesMode = s.rulesMode;
    if (SLOT_CFG.home1 && s.build) { Object.assign(P, s.build); applyPlayerSize(); syncBlock(); }   // watching Blue 1 with a build of its own borrowed your values: give them back
    if (!s.defOn) defSetOn(false, true);
    if (s.mateOn) mateSetOn(true, true);
    Object.assign(TEAM_NAME, { home: 'You', away: 'Defender' });
    if (s.fiveFrom && P.teamSize !== s.fiveFrom) teamSizeSet(s.fiveFrom);   // Watch 5v5 (src/five.js) goes back to the team size it came from
    if (!quiet) log('WATCH', 'Stopped watching: your pad drives your player again');
    rulesStart();
  }
}
// Each frame while watching: the next game starts 4 s after the final horn.
function watchFrame(now) {
  if (!watch.on) return;
  if (rules.phase !== 'over') { watch.nextAt = 0; return; }
  if (!watch.nextAt) watch.nextAt = now + 4000;
  else if (now >= watch.nextAt) { watch.nextAt = 0; log('WATCH', 'Next game'); rulesStart(); }
}

// SAVED SETTINGS are your build and the defender's build, whoever has the ball when they are saved (src/tuning.js save):
// while the other team attacks, P holds their attacker's values and yours as a defender.
function ctxSaveView() {
  const a = CTX.att, d = CTX.dfn;
  if (!a || CTX.menu || (a === H1 && d === A1)) return P;
  return Object.assign({}, P, a === A1 ? H1.kit.off : null, d === H1 ? A1.kit.def : null);
}

// 2v2: the off-ball player caught a pass or a loose ball: they are on the ball now, the passer is off the ball, and the
// two defenders change jobs to match. Nobody moves; only who plays what.
function teamCatch(why) {
  bindFor(CTX.off);
  ctl.state = 'free'; setState('held', why);
  ctl.cooldown = 0; ctl.buffer = null; ctl.incoming = null;
  stickShot.held = false; stickShot.flick = null; stickShot.t0 = null;
  snapPrev();
}
