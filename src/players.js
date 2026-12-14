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
  const p = Object.assign({ id: 'p', team: 'home', name: 'Player', colour: '#888888', ctrl: 'ai', bot: null, botDefends: false, kit: { off: {}, def: {} }, role: null, reach: null }, o);
  p.o = Object.assign({ pl: newPl(), ctl: newCtl(), stance: newStance(), stickShot: newStickShot(), handleInput: {}, frameInput: { x: 0, y: 0, sprint: false, protect: false },
    pdef: newPdef(), lastPassTap: -1e9, ...newInterp() }, o.o || {});
  p.d = Object.assign({ def: newDef(), fouls: newFouls() }, o.d || {});
  return p;
}

// HOME 1 is you: the body, meshes and state the files above made first. AWAY 1 is the defender's team's player: the
// defender's body and meshes, plus a ball handler's set in its colour.
const H1 = makePlayer({ id: 'home1', team: 'home', name: 'You', colour: '#2f5bd3', ctrl: 'pad',
  body: playerBody, col: playerCol, cc, ph: plPH, feet: PLFEET, skel: skel.you, anim: ANIM.player,
  o: { pl, ctl, stance, stickShot, handleInput, frameInput, pdef, lastPassTap, prev, cur, mesh: { player, body, nose, ring, pointer, handMesh, plArm } } });
H1.d.mesh = defMeshes(H1.colour, handMesh.material);
H1.d.def.on = true;
const A1 = makePlayer({ id: 'away1', team: 'away', name: 'Defender', colour: '#d8432e', ctrl: 'bot', bot: oppBot,
  body: defBody, col: defCol, cc: defCC, ph: PH, feet: FEET, skel: skel.def, anim: ANIM.def,
  d: { def, fouls, mesh: { defMat, defGroup, defBodyMesh, defNose, defRing, defArm, defHand, defReachRing } } });
{ const m = plMeshes(A1.colour, handMesh.material); A1.o.mesh = { ...m, plArm: makePlArm(m.body.material) }; A1.o.mesh.plArm.castShadow = true; A1.o.mesh.plArm.visible = false; scene.add(A1.o.mesh.plArm); }
// HOME 2 is the teammate: the off-ball body, meshes and state teammate.js made first (role 'off', src/teammate.js runs
// it while their team has the ball and someone else is on it).
const H2 = makePlayer({ id: 'home2', team: 'home', name: 'Teammate', colour: '#3fb0e0', ctrl: 'ai',
  body: mateBody, col: mateCol, cc: mateCC, ph: PH, feet: FEET, skel: skel.mate, anim: ANIM.mate, role: 'off' });
H2.f = { mate, mesh: { mateGroup, mateRing, mateHand } };
const players = [H1, A1, H2];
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
  const t = p.body.translation(), y = t.y + (ph - p.ph), on = p.col.isEnabled();
  world.removeCollider(p.col, false);
  p.col = world.createCollider(RAPIER.ColliderDesc.capsule(ph, PR).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), p.body);
  p.col.setEnabled(on);
  p.body.setTranslation({ x: t.x, y, z: t.z }, true); p.body.setNextKinematicTranslation({ x: t.x, y, z: t.z });
  p.ph = ph; p.feet = ph + PR + 0.02;
}
// A player starts playing a role: their state for it picks up where their body is and how it is moving.
function roleEnter(p, role) {
  if (p.role === role) return;
  const was = p.role; p.role = role;
  const t = p.body.translation();
  if (role === 'att') {
    const P0 = p.o.pl, D = p.d.def;
    if (was === 'dfn') Object.assign(P0, { vx: D.vx, vy: D.vy, vz: D.vz, yaw: D.yaw, grounded: D.grounded, jumpBuf: 0, coyote: 0 });
    p.o.prev.p.set(t.x, t.y, t.z); p.o.cur.p.set(t.x, t.y, t.z); p.o.prev.yaw = p.o.cur.yaw = P0.yaw;
  } else {
    const P0 = p.o.pl, D = p.d.def;
    bodyResize(p, PH);                     // the defending body is the reference capsule (its reach comes from the defender build)
    const u = p.body.translation();
    if (was === 'att') Object.assign(D, { vx: P0.vx, vy: P0.vy, vz: P0.vz, yaw: P0.yaw, pyaw: P0.yaw, grounded: P0.grounded, jumpAt: -1, riseG: 0 });
    Object.assign(D, { px: u.x, py: u.y, pz: u.z });
  }
  playerShow(p);
}
// Each player is drawn with the meshes of the role they are playing.
function playerShow(p) {
  const att = p.role === 'att', m = p.o.mesh, dm = p.d.mesh;
  if (m) { m.player.visible = att; m.ring.visible = m.pointer.visible = att; if (!att) { m.handMesh.visible = false; m.plArm.visible = false; } }
  if (dm) { const on = !att && p.d.def.on; dm.defGroup.visible = dm.defRing.visible = dm.defHand.visible = dm.defReachRing.visible = on; if (!on) dm.defArm.visible = false; }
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
ctxBind(H1, A1);
skelApplyView();   // the second set of capsules looks like the first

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
   CONTROL: each frame (the browser), who drives what
   ============================================================ */
// The pad is the person at this screen. While their team has the ball it drives them; while the other team has it, it
// drives them on defence (def.input), and the opponent's bot attacks. A bot defends through the built-in guarding.
// 'remote' is the online friend (src/net.js netRemotePad): their pad, read once a frame.
function controlFrame(pad, now) {
  const att = CTX.att, dfn = CTX.dfn;
  const remote = att.ctrl === 'remote' || dfn.ctrl === 'remote' ? netRemotePad() : null;
  def.input = dfn.ctrl === 'pad' ? pad : dfn.ctrl === 'remote' ? remote : dfn.ctrl === 'bot' && dfn.botDefends && dfn.bot ? dfn.bot.defence() : null;
  applyControl(att.ctrl === 'pad' ? pad : att.ctrl === 'remote' ? remote : att.ctrl === 'bot' && att.bot ? att.bot.offence() : BOT_NEUTRAL, now);
}

/* ============================================================
   WATCH BOTS: a bot in every slot, the camera on the ball
   ============================================================ */
// The game menu's Watch bots row. Every player gets a bot that attacks and defends, rules go on (half court unless a
// mode is already picked), and a finished game starts the next one after a short pause. Your pad drives nobody; the
// menu still opens. speed runs the game clock faster (the physics steps more often per frame, same 120 Hz steps).
const watch = { on: false, speed: 1, saved: null, nextAt: 0 };
const homeBot = new Bot({ name: 'Home bot' });
function watchSet(on) {
  if (on === watch.on) return;
  watch.on = on;
  if (on) {
    watch.saved = { rulesMode: P.rulesMode, mateOn: P.mateOn, defOn: P.defOn, oppBot: P.oppBot, ctrl: players.map(p => [p.ctrl, p.bot, p.botDefends]) };
    if (P.mateOn) mateSetOn(false, true);
    if (!P.defOn) defSetOn(true, true);
    P.oppBot = true; if (P.rulesMode === 'off') P.rulesMode = 'half';
    Object.assign(TEAM_NAME, { home: 'Blue', away: 'Red' });   // the scoreboard and calls name the teams by colour
    H1.bot = homeBot;
    for (const p of players) { p.ctrl = 'bot'; p.botDefends = true; }
    log('WATCH', 'Watching bots: ' + players.map(p => p.team + ' bot').join(' against ') + ', ' + RULE_MODES[P.rulesMode] + ', speed ' + watch.speed + 'x');
    toast('Watching bots: Options or O to stop');
    rulesStart();
  } else {
    const s = watch.saved; watch.saved = null;
    players.forEach((p, i) => { [p.ctrl, p.bot, p.botDefends] = s.ctrl[i]; });
    P.oppBot = s.oppBot; P.rulesMode = s.rulesMode;
    if (!s.defOn) defSetOn(false, true);
    if (s.mateOn) mateSetOn(true, true);
    Object.assign(TEAM_NAME, { home: 'You', away: 'Defender' });
    log('WATCH', 'Stopped watching: your pad drives your player again');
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
