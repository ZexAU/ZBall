#!/usr/bin/env python3
"""python3 patch.py GAME : puts the duel into a fresh checkout of main (81b8db1). Every place is checked; nothing is done twice."""
import sys, pathlib, shutil
G = pathlib.Path(sys.argv[1]); HERE = pathlib.Path(__file__).resolve().parent
def sub(f, *pairs):
    p = G / 'src' / f; s = p.read_text()
    for a, b in pairs:
        if b in s and a not in s.replace(b, ''): continue
        assert s.count(a) == 1, (f, s.count(a), a[:80]); s = s.replace(a, b)
    p.write_text(s)
sub('boot.js', ("'newman/newman'];", "'newman/newman', 'newman/duel'];"), ("get('man') === 'new';", "get('man') === 'new' || !!window.__duelPage;"))
sub('loop.js', ("if (nmOn() && NM.b) nmBallSet();", "if (nmOn() && NM.b && ctl.state === 'dribble') nmBallSet(); if (duelOn()) duelBall();"),
  ("  dribbleMeets();  ", "  if (!(duelOn() && nmOn())) dribbleMeets();  "),
  ("if (nmOn()) nmPose(dt);  ", "if (duelOn()) duelTick(dt); if (nmOn()) duelOn() ? duelPose(dt) : nmPose(dt);  "),
  ("if (!nmOn() || P.mateOn || def.on) drawSkeletons(pp, player.rotation.y); if (nmOn()) nmDraw(a);", "if (!nmOn() || !duelOn() && (P.mateOn || def.on)) drawSkeletons(pp, player.rotation.y); if (nmOn()) duelOn() ? duelDraw(a) : nmDraw(a);"))
sub('player.js', ("let NM = null;", "let NM = null; var duelOn = () => false, duelMan = () => false;".replace("var duelOn = () => false, duelMan = () => false;", "")))
sub('sbody.js', ("if (NM !== null && (NM.cap || nmOn()) && CTX.att.skel === rig) {", "if (duelOn() && NM && NM.cap && CTX.dfn.skel === rig) { if (GM) GM.G = sbJointsFrom(pose.J, k); return true; }\n  if (NM !== null && (NM.cap || nmOn()) && CTX.att.skel === rig) {"))
sub('newman/newman.js', ("function nmGamePose(dt) {", "function nmGamePose(dt) { return duelOn() ? NM.G : nmGamePose0(dt); }\nfunction nmGamePose0(dt) {"),
  ("const st = { x: sx, z: sz, low: NM.low };", "const D0 = duelOn(), x0 = m.x, z0 = m.z, st = D0 ? { ...duelStick('you', sx, sz, Man.S.jog), low: NM.low } : { x: sx, z: sz, low: NM.low };"),
  ("  const go = nmStop(p, m.x, m.z),", "  if (D0) duelTouch('you', m, J, x0, z0, dt);\n  const go = D0 ? nmWall(m.x, m.z) : nmStop(p, m.x, m.z),"))
sub('newman/man.js', ("m.low = !!stick.low; m.face = m.yaw; m.wrong = 0; m.stick.due = true; }", "m.low = !!stick.low; m.face = m.yaw; m.wrong = 0; m.stick.due = true; } if (stick.face !== undefined) { m.face = stick.face; m.pace = stick.pace; m.faceTurn = stick.turn; }"),
  ("const jog = m.low ? S.jogLow : S.jog,", "const jog = m.low ? m.pace || S.jogLow : S.jog,"),
  ("st = { x: x0, z: z0, low }, mag", "st = { x: x0, z: z0, low, face: stick.face, pace: stick.pace, turn: stick.turn }, mag"),
  ("    m.info.turn = turned / dt;", "    if (m.low && m.faceTurn) { const e = wrap(m.face - m.yaw), t = clamp(e / 0.2, -m.faceTurn, m.faceTurn) * dt * clamp((Math.abs(e) - 0.12) / 0.2, 0, 1); if (t) { const o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c2 = Math.cos(t), s2 = Math.sin(t), qx = m.x - o.x, qz = m.z - o.z; m.x = o.x + qx * c2 + qz * s2; m.z = o.z - qx * s2 + qz * c2; m.yaw += t; turned += t; } }   // topic 26: his chest to his man, round the foot he stands on\n    m.info.turn = turned / dt;"))
sub('handling.js', ("  setState('free', 'knocked loose: ' + reason);", "  if (duelOn() && dribbleOff && dribbleOff.by) duelSay('poked');\n  setState('free', 'knocked loose: ' + reason);"))
sub('newman/ball.js', ("if (M_ && (S.spin || S.air) && (b.n || b.loose))", "if (M_ && !b.touched && (S.spin || S.air) && (b.n || b.loose))"))
sub('defender.js', ("  contactWant('def', def.wantX, def.wantZ); { const c = contactVel(", "  if (!(duelOn() && duelLead(dt, t, seen))) {   // topic 26\n  contactWant('def', def.wantX, def.wantZ); { const c = contactVel("),
  ("  if (P.pokeHand > 0) pokeSee();   // M155", "  }\n  if (P.pokeHand > 0) pokeSee();   // M155"))
sub('players.js', ("  applyControl(att.ctrl === 'pad' ? pad :", "  if (duelOn()) { if (DUEL.phase !== 'live') def.input = { ...BOT_NEUTRAL }; return applyControl(duelInputs(pad), now); }\n  applyControl(att.ctrl === 'pad' ? pad :"))
sub('dribble.js', ("&& (rules.on || p.team === roles.pl));", "&& (rules.on || duelOn() || p.team === roles.pl));"),
  ("  LOOSE.on = false; m.wr = m.wl = 0; ", "  if (duelOn() && p !== CTX.att) { LOOSE.on = false; return duelGot(p); }\n  LOOSE.on = false; m.wr = m.wl = 0; "))
sub('main.js', ("else if (window.__manVisit) nmStart();", "else if (window.__manVisit) { nmStart(); if (window.__duelPage) window.__duelPage(); }"))
sub('camera.js', ("const goal = playerPos.clone().lerp(ballPos, P.ballBias);", "const goal = playerPos.clone().lerp(ballPos, P.ballBias); if (duelOn()) { const t = defBody.translation(); goal.set((playerPos.x + t.x) / 2, 0, (playerPos.z + t.z) / 2); }"))
# a plain visit does not load his files: the two questions need an answer there
p = G / 'src/core.js'; s = p.read_text()
if '__duel0' not in s: p.write_text(s + "\nvar duelOn = () => false; /* __duel0, topic 26: src/newman/duel.js gives the real one */\n")
d = (HERE / 'duel.js').read_text().replace("const duelOn = () => DUEL.on, duelMan", "duelOn = () => DUEL.on; const duelMan"); (G / 'src/newman/duel.js').write_text(d)
print('in')
