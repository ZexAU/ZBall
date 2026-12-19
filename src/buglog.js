// buglog.js: THE BUG LOG. A recorder that is always on, so a glitch can be read afterwards instead of guessed at, and
// the last two minutes can be PLAYED AGAIN in the headless sim (docs/bug-log.md says how to read and replay a file).
//
// What it keeps (the last 120 s, at the physics rate, 120 Hz):
//   TICKS    one row per physics step: the clocks, the ball (position, velocity, spin, who has it, its state), the score,
//            and for each of the four players their place, velocity, facing, role, controller, state, pivot foot,
//            whether they are on the ground, and the input driving them (stick, buttons, right stick).
//   FRAMES   one record per input read (before each physics step, M124; per drawn frame with inputPerStep 0) of what a replay has to be given: the pad as the game read it, each online
//            friend's pad, the draws of Math.random the game made, the steps that frame took.
//   EVENTS   catch, dribble start/end, pick-up, pass, shot (with its release numbers), block, steal, foul, violation,
//            rebound, possession, button presses, your marks, and every session log line worth reading.
//   CHECKPOINTS  the whole game state (src/bugstate.js) every 10 s and after anything the frames cannot replay (a menu
//            change, a setting, a key); the export starts from the oldest one at least 120 s old, so the file replays.
//
// MARK: the touchpad click or both sticks clicked in (N on the keyboard) tags the moment a glitch happens, with a note.
// EXPORT: the game menu, the session log (L) and the online panel each have Export bug log (Shift+N too): ONE file,
// JSON, gzipped, with a version, the schema and the units at the top (src/bugsummary.js writes the summary under them).
//
// ONLINE the host records everything; the guest has no simulation, so its file holds its own pad per frame plus the
// host's rows as they arrived (each snapshot carries the host's newest row and the events since the last one).
//
// It only reads the game. Nothing it does changes what the game does: no Math.random draw of its own (it only
// records the game's), no session log lines, no game state written. The headless sim runs the same code with
// recording off, so the regression baseline is untouched.
'use strict';

const BUG = { hz: 120, secs: 120, ckEvery: 10, maxEvents: 6000, version: 2 };
const BUG_IDS = ['h1', 'a1', 'h2', 'a2'];   // the players in src/players.js order: home 1 (you), away 1, home 2, away 2
// A column: [name, unit, step]. step: values are stored as whole numbers of this size (a position to the millimetre),
// 'w' is a word kept in the file's word list, 1 is a whole number. A missing value (not known here) is stored as null.
const BUG_G = [
  ['sim', 's', 1e-4], ['frame', 'count', 1], ['logT', 's', 1e-3],
  ['poss', 'team', 'w'], ['hold', 'free | held | dribble | mate', 'w'], ['bstate', 'live | caught | dead | held | flight | loose | mate', 'w'], ['phase', 'rules phase', 'w'], ['owner', 'player id', 'w'],
  ['bx', 'm', 1e-3], ['by', 'm', 1e-3], ['bz', 'm', 1e-3], ['bvx', 'm/s', 1e-3], ['bvy', 'm/s', 1e-3], ['bvz', 'm/s', 1e-3], ['bwx', 'rad/s', 0.1], ['bwy', 'rad/s', 0.1], ['bwz', 'rad/s', 0.1],
  ['shotClock', 's', 1e-2], ['gameClock', 's', 1e-2], ['scoreHome', 'points', 1], ['scoreAway', 'points', 1],
  ['pivot', '-1 left, 1 right, 0 both feet, null none', 1], ['pivotX', 'm', 1e-3], ['pivotZ', 'm', 1e-3],
];
const BUG_P = [
  ['on', '1 on the floor', 1], ['role', 'att | dfn | off | help', 'w'], ['ctrl', 'pad | remote | bot | ai', 'w'],
  ['x', 'm', 1e-3], ['y', 'm', 1e-3], ['z', 'm', 1e-3], ['vx', 'm/s', 1e-3], ['vy', 'm/s', 1e-3], ['vz', 'm/s', 1e-3], ['yaw', 'rad', 1e-3],
  ['state', 'the role\'s state machine', 'w'], ['air', '1 off the ground', 1],
  ['ix', 'stick x, -1..1', 1e-2], ['iy', 'stick y, -1..1 (up is forward)', 1e-2], ['sprint', '1 held', 1], ['protect', '1 held (L2)', 1],
  ['btn', 'bits: 1 jump, 2 shoot, 4 pass, 8 lob, 16 bounce, 32 dribble (Circle), 64 reset', 1], ['rsx', 'right stick x', 1e-2], ['rsy', 'right stick y', 1e-2], ['rsm', 'right stick length', 1e-2],
  // the drawn feet (src/anim.js, the pose the renderer draws; known only where the poses run: a browser, not the headless sim). L = the left foot.
  ['fLx', 'm, world x of the left ankle', 1e-3], ['fLy', 'm above the floor', 1e-3], ['fLz', 'm, world z', 1e-3], ['fLc', '1 planted (on the floor, body grounded; planted gait, from M68: and not in its swing)', 1], ['fLs', 'm slid since planted (0 while off the floor)', 1e-3],
  ['fRx', 'm, world x of the right ankle', 1e-3], ['fRy', 'm above the floor', 1e-3], ['fRz', 'm, world z', 1e-3], ['fRc', '1 planted', 1], ['fRs', 'm slid since planted', 1e-3],
  // Realistic movement (src/movereal.js): still | run | brake (braking steps before a plant) | plant (foot down) | air | other (shooting, pivot, gather, protect); arcade leaves it empty
  ['mv', 'movement phase', 'w'], ['plantT', 's left on the plant foot', 1e-3],
  // Fatigue (src/fatigue.js, M77): the fast bar and its maximum; empty with fatigueOn off
  ['fatS', 'fatigue bar, 0 to the maximum', 1e-3], ['fatC', 'fatigue maximum, falls when deep drains stack', 1e-3],
];
const BUG_BTN = ['jump', 'shoot', 'pass', 'lob', 'bounce', 'dribble', 'reset'];
const BUG_COLS = BUG_G.map(c => c[0]).concat(...BUG_IDS.map(id => BUG_P.map(c => id + '.' + c[0])));
const BUG_DEF = BUG_G.concat(...BUG_IDS.map(id => BUG_P.map(c => [id + '.' + c[0], c[1], c[2]])));
const BUG_NC = BUG_COLS.length, BUG_CAP = (BUG.secs + BUG.ckEvery + 6) * BUG.hz;
const BUG_WORD = BUG_DEF.map(c => c[2] === 'w');
const BUG_PAD_KEYS = ['x', 'y', 'sprint', 'protect', 'jump', 'shoot', 'pass', 'lob', 'bounce', 'dribble', 'reset', 'noRecall', 'rs.x', 'rs.y', 'rs.m'];
// Tags whose session log lines are something the person (or a menu) did to the game, outside what a frame record
// replays: a checkpoint is taken at once so the replay can start again from there.
const BUG_EXTERNAL = new Set(['MENU', 'TUNE', 'TEST', 'WATCH', 'ANIMVIEW', 'NET', 'CAM', 'ADMIN', 'MOUSE']);
const BUG_LOG_KEEP = new Set(['SHOT', 'FOUL', 'RULES', 'PASS', 'HANDLE', 'REACH', 'FINISH', 'MOVE', 'LOOSE', 'OOP', 'BUMP', 'CALL', 'BALL', 'RIM', 'BOARD', 'NEAR', 'DRIBBLE', 'MARK', 'DEFEND', 'PDEF', 'STANCE', 'WARN', 'ERROR', 'PERF', 'NET', 'INPUT', 'MATE', 'WATCH', 'MENU', 'TUNE', 'ADMIN', 'MOUSE', 'TEST']);

const bug = {
  mode: 'off',                    // 'rec' (the browser, always), 'replay' (tools/buglog.js: rows only), 'off' (the headless sim)
  T: null, tickN: 0,              // the tick ring (made on the first row) and the number of ticks so far
  words: [''], wordIx: new Map([['', 0]]),
  frames: [], frameN: 0, fr: null,    // frame records, and the one being filled
  events: [], marks: [], cks: [], lastCk: -1e9, lastCkTick: -1e9, dirty: false, mouseDown: false,
  rec: false, rnd: null,          // recording Math.random draws (only between a frame's input and its last step)
  pad: null, prevBtn: 0, padWas: false, gapOn: false,
  prev: null, hostRows: [], hostEvents: [], hostRowT: 0,
  cost: { ms: 0, n: 0, ck: 0, ckMs: 0, frames: 0, total: 0, max: 0, fc: 0, maxCk: 0 },   // what the recorder itself costs (ms), measured by itself: per frame, and the worst frame
};
const bugNow = () => window.__log.now ? window.__log.now() : performance.now() / 1000;   // the session log's clock, so rows and log lines line up
const bugWord = s => { s = s == null ? '' : String(s); let i = bug.wordIx.get(s); if (i === undefined) { i = bug.words.length; bug.words.push(s); bug.wordIx.set(s, i); } return i; };
const bugNum = v => typeof v === 'number' ? v : v === true ? 1 : v === false ? 0 : NaN;
const bugFmt = v => typeof v === 'number' ? +v.toFixed(3) : v;

// Math.random, wrapped once: between a frame's input and its last physics step every draw is also written to the frame
// record, so a replay can be handed the same numbers. (The game's own seeded copy, in the headless sim, is untouched.)
{ const r0 = Math.random; Math.random = function () { const v = r0(); if (bug.rec) bug.rnd.push(v); return v; }; }

/* ---------------- events ---------------- */
function bugEvent(type, who, data) {
  const e = [bug.tickN, +bugNow().toFixed(3), type, who || '', data === undefined ? '' : data];
  bug.events.push(e);
  if (bug.events.length > BUG.maxEvents) bug.events.splice(0, bug.events.length - BUG.maxEvents);
  return e;
}
const bugWho = p => p ? p.id : '';
// the session log's lines, as they are written (src/core.js calls this for every line)
function bugLogTap(tag, msg) {
  if (bug.mode === 'off') return;
  if (BUG_EXTERNAL.has(tag) && !(tag === 'NET' && /^(Snap|Ping)/.test(msg))) bug.dirty = true;
  if (!BUG_LOG_KEEP.has(tag)) return;
  const e = bugEvent('log', '', tag + ' ' + msg);
  // a typed event for what a person looks for: foul, violation, pass, shot
  if (tag === 'FOUL' && /FOUL on|REACH-IN/.test(msg)) bugEvent('foul', '', msg.slice(0, 200));
  else if (tag === 'RULES' && /travel|violation|5 second|shot clock|out of bounds|double dribble|backcourt|three second|illegal|carry/i.test(msg)) bugEvent('violation', '', msg.slice(0, 200));
  else if (tag === 'PASS' && /first hit|Passing/.test(msg)) bugEvent('pass', '', msg.slice(0, 200));
  return e;
}
// the local pad this frame (src/loop.js on the host and offline, src/net.js on the guest); passes it on
function bugPad(inp) { bug.pad = inp; return inp; }
const bugAxis = v => Object.is(v, -0) ? '-0' : bugNum(v) || 0;   // M132: JSON writes -0 as 0, and the two give opposite angles
const bugPack = pad => { const rs = (pad && pad.rs) || {}; return [bugAxis(pad.x), bugAxis(pad.y), +!!pad.sprint, +!!pad.protect, +!!pad.jump, +!!pad.shoot, +!!pad.pass, +!!pad.lob, +!!pad.bounce, +!!pad.dribble, +!!pad.reset, +!!pad.noRecall, bugAxis(rs.x), bugAxis(rs.y), bugNum(rs.m) || 0]; };
const bugBtns = a => a[4] | a[5] << 1 | a[6] << 2 | a[7] << 3 | a[8] << 4 | a[9] << 5 | a[10] << 6;
function bugUnpack(a) { return { x: +a[0], y: +a[1], sprint: !!a[2], protect: !!a[3], jump: !!a[4], shoot: !!a[5], pass: !!a[6], lob: !!a[7], bounce: !!a[8], dribble: !!a[9], reset: !!a[10], noRecall: !!a[11], rs: { x: +a[12], y: +a[13], m: a[14] } }; }

// What only a physics step changes, as numbers: if it differs from the end of the last frame, something outside the
// frames (a menu, a hook, a tool) moved the game, and a checkpoint is taken so the replay can start again from here.
function bugFingerprint() {
  const b = ballBody.translation(), p = playerBody.translation(), d = defBody.translation();
  return [b.x, b.y, b.z, p.x, p.z, d.x, d.z, mate.x, mate.z, simTime, rules.on ? rules.shot : 0, rules.on ? rules.game : 0, P.rulesMode, P.teamSize, roles.pl, rules.phase, ctl.state, players.map(q => q.ctrl + q.role).join()];
}
function bugSame(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }

/* ---------------- once per input, first thing in controlFrame (src/players.js) ---------------- */
function bugInput(pad, now) {
  if (bug.mode !== 'rec') return;
  const c0 = performance.now(), t = bugNow();
  if (typeof mouse !== 'undefined') { if (mouse.drag) bug.mouseDown = true; else if (bug.mouseDown) { bug.mouseDown = false; bug.dirty = true; } }
  if (bug.fp && !bug.dirty && !bugSame(bug.fp, bugFingerprint())) bug.dirty = true;   // the state moved between frames without a log line (a script, a hook): start the replay again from here
  if (bug.dirty || bug.tickN - bug.lastCkTick >= BUG.ckEvery * BUG.hz) bugCheckpoint(bug.dirty ? 'external' : 'periodic');
  const a = bugPack(pad), btn = bugBtns(a);
  for (let k = 0; k < BUG_BTN.length; k++) if ((btn & 1 << k) && !(bug.prevBtn & 1 << k)) bugEvent('press', (typeof localPlayer === 'function' && localPlayer() || {}).id || '', BUG_BTN[k]);
  bug.prevBtn = btn;
  bug.rnd = []; bug.rec = true;
  bug.fr = { i: bug.frameN++, tick: bug.tickN, n: 0, now, t: +t.toFixed(3), pad: a, rem: {}, rnd: bug.rnd, cam: camYaw, ng: bugNetIn() };
  bug.frames.push(bug.fr);
  bug.cost.fc += performance.now() - c0;
}
// host: what the friend's connection says right now, read by the teammate body outside the pad (src/net.js netMateStep):
// [their latest input, the button counters already used, your own input as a teammate input]
function bugNetIn() {
  if (typeof net === 'undefined' || net.role !== 'host' || !net.guests || !net.guests[0]) return 0;
  const g = net.guests[0], r = netRemote(g);
  return [r ? JSON.parse(JSON.stringify(r)) : null, g.seen ? { ...g.seen } : {}, net.hostIn ? { ...net.hostIn } : null];
}
// an online friend's pad, as controlFrame read it (src/players.js)
function bugRemote(p, pad) { if (bug.fr) bug.fr.rem[p.id] = bugPack(pad); return pad; }
// right after the last physics step of the frame (src/loop.js)
function bugStepsEnd() { bug.rec = false; }
// how far between the last two steps the frame was drawn, and the time the poses moved on (the feet columns need them to replay)
// M124: a record is one input, read before a step, so a picture with no step has no record of its own: it is kept as one more drawing (dr: a, ad, a, ad, ...) of the last one
function bugRenderArgs(a, ad) {
  const f = bug.fr; if (bug.mode !== 'rec' || !f) return;
  if (f.al === undefined) { f.al = a; f.ad = ad; }
  else if (ad === 0 && a === f.la) {   // M132: the same picture again (a pause, a freeze). It is kept, as a count (rp: which picture, how many more times, ...): drawing it again still moves the feet of a man in the air (src/anim.js lerps them once a drawing)
    const k = f.dr ? f.dr.length / 2 : 0, r = f.rp = f.rp || [];
    if (r.length && r[r.length - 2] === k) r[r.length - 1]++; else r.push(k, 1);
  } else (f.dr = f.dr || []).push(a, ad);
  f.la = a;
}

/* ---------------- checkpoints ---------------- */
function bugCheckpoint(why) {
  const t0 = performance.now(), t = bugNow();
  bug.cks.push({ why, tick: bug.tickN, frame: bug.frameN, t: +t.toFixed(3), snap: bugCapture() });
  bug.lastCk = t; bug.lastCkTick = bug.tickN; bug.dirty = false; bug.fp = null;
  if (why !== 'periodic') bugPrimePrev();   // replay starts again here: what changed outside the frames is not an event
  // keep the newest checkpoint that is at least BUG.secs of GAME time old (steps, not the clock: a slow page plays less in a second), and everything after it
  let keep = 0; for (let i = 0; i < bug.cks.length; i++) if (bug.tickN - bug.cks[i].tick >= BUG.secs * BUG.hz) keep = i;
  if (keep > 0) bug.cks.splice(0, keep);
  const c0 = bug.cks[0], f0 = c0.frame;
  while (bug.frames.length && bug.frames[0].i < f0) bug.frames.shift();
  while (bug.events.length && bug.events[0][0] < c0.tick) bug.events.shift();
  const ms = performance.now() - t0; bug.cost.ck++; bug.cost.ckMs += ms; if (ms > bug.cost.maxCk) bug.cost.maxCk = ms;
}

/* ---------------- one row per physics step (end of stepPhysics in src/loop.js) ---------------- */
// One player's columns. The bound names (pl, def, mate, ...) are the truth for the players of the current matchup.
function bugPlayer(p, r, o) {
  const role = p.role, att = role === 'att', dfn = role === 'dfn', off = role === 'off';
  const t = p.body.translation();
  const PL = p === CTX.att ? pl : p.o.pl, ST = p === CTX.att ? stance : p.o.stance, D = p === CTX.dfn ? def : p.d.def;
  const M = att ? PL : dfn ? D : off ? (p === CTX.off ? mate : p.f.mate) : p.h;
  const inp = att ? (p === CTX.att ? frameInput : p.o.frameInput) : dfn ? D.input : off ? (p === CTX.off ? CTX.offIn : null) : p === CTX.help ? CTX.helpIn : null;
  r[o] = playerOn(p) ? 1 : 0; r[o + 1] = bugWord(role); r[o + 2] = bugWord(p.ctrl);
  // off the ball and helping, the role's own state has the position (the guest's copy never moves those bodies)
  r[o + 3] = att || dfn ? t.x : bugNum(M.x); r[o + 4] = t.y; r[o + 5] = att || dfn ? t.z : bugNum(M.z);
  r[o + 6] = bugNum(M.vx); r[o + 7] = bugNum(M.vy); r[o + 8] = bugNum(M.vz); r[o + 9] = bugNum(M.yaw);
  r[o + 10] = bugWord(att ? ST.mode + (ctl.pending && p === CTX.att ? '+' + (ctl.pending.kind || 'shot') : '') + (ctl.move && p === CTX.att ? '+' + ctl.move.type : '') + (PL.finGather && p === CTX.att ? '+gather' : '') : dfn ? D.stance + (D.stanceOn ? '' : '') : off ? (M.receiving ? 'receiving' : M.callT >= 0 ? 'calling' : 'off') : M.open === false ? 'stance' : 'open');
  r[o + 11] = att || dfn ? +!M.grounded : 0;
  if (inp) {
    r[o + 12] = bugNum(inp.x); r[o + 13] = bugNum(inp.y); r[o + 14] = +!!inp.sprint; r[o + 15] = +!!inp.protect;
    r[o + 16] = (inp.jump ? 1 : 0) | (inp.shoot ? 2 : 0) | (inp.pass ? 4 : 0) | (inp.lob ? 8 : 0) | (inp.bounce ? 16 : 0) | (inp.dribble ? 32 : 0) | (inp.reset ? 64 : 0);
    const rs = inp.rs; r[o + 17] = rs ? bugNum(rs.x) : 0; r[o + 18] = rs ? bugNum(rs.y) : 0; r[o + 19] = rs ? bugNum(rs.m) : 0;
  } else for (let k = 12; k < 20; k++) r[o + k] = NaN;
  const S = bugAnimOf(p), W = S && S.feetW;
  if (W) { for (let f = 0; f < 2; f++) { const q = o + 20 + 5 * f, w = W[f]; r[q] = w.x; r[q + 1] = w.y; r[q + 2] = w.z; r[q + 3] = S.ftOn[f]; r[q + 4] = S.ftSlip[f]; } }
  else for (let k = 20; k < 30; k++) r[o + k] = NaN;
  r[o + 30] = att || dfn ? bugWord(M.mvPh || '') : bugWord(''); r[o + 31] = att || dfn ? bugNum(M.plantT || 0) : NaN;
  const F = fatigueOn() && p.fat; r[o + 32] = F ? bugNum(F.s) : NaN; r[o + 33] = F ? bugNum(F.c) : NaN;
}
// the pose state (src/anim.js) of one player: you, the teammate, the defender, the help defender
function bugAnimOf(p) { return p.anim || null; }
// the row for the state the game is in now, into r at o
function bugFill(r, o) {
  const b = ballBody.translation(), v = ballBody.linvel(), w = ballBody.angvel(), fr = bug.fr;
  let i = o;
  const st = ctl.state, att = CTX.att;
  const bstate = st === 'free' ? (ctl.lastRelease ? 'flight' : 'loose') : st === 'mate' ? 'mate' : ctl.dead ? 'dead' : ctl.caught ? 'caught' : st === 'dribble' ? 'live' : 'held';
  r[i++] = simTime; r[i++] = fr ? fr.i : NaN; r[i++] = fr ? fr.t : NaN;
  r[i++] = bugWord(roles.pl); r[i++] = bugWord(st); r[i++] = bugWord(bstate); r[i++] = bugWord(rules.phase); r[i++] = bugWord(st === 'free' ? '' : st === 'mate' ? CTX.off && CTX.off.id : att && att.id);
  r[i++] = b.x; r[i++] = b.y; r[i++] = b.z; r[i++] = v.x; r[i++] = v.y; r[i++] = v.z; r[i++] = w.x; r[i++] = w.y; r[i++] = w.z;
  r[i++] = rules.on ? rules.shot : NaN; r[i++] = rules.on ? rules.game : NaN; r[i++] = rules.on ? rules.box.home.pts : NaN; r[i++] = rules.on ? rules.box.away.pts : NaN;
  r[i++] = ctl.pivot ? ctl.pivot.foot : NaN; r[i++] = ctl.pivot ? ctl.pivot.x : NaN; r[i++] = ctl.pivot ? ctl.pivot.z : NaN;
  for (let k = 0; k < BUG_IDS.length; k++) { bugPlayer(players[k], r, i); i += BUG_P.length; }   // the first four seats (5v5's extra six are not in the file yet, src/five.js)
}
function bugTick() {
  if (bug.mode === 'off') return;
  const c0 = performance.now();
  const r = bug.T || (bug.T = new Float64Array(BUG_CAP * BUG_NC)), o = (bug.tickN % BUG_CAP) * BUG_NC, fr = bug.fr;
  bugFill(r, o);
  if (fr) fr.n++;
  bugDerive(r, o);
  bug.tickN++;
  const ms = performance.now() - c0; bug.cost.ms += ms; bug.cost.n++; bug.cost.fc += ms;
}
// What the next row will be compared with: the state of the game now. The recorder keeps it from the last row; a replay that
// starts from a checkpoint asks for it (tools/buglog-replay.js) so its first row yields the same events.
function bugPrimePrev() { const r = new Float64Array(BUG_NC); bugFill(r, 0); bug.prev = bugCurOf(r, 0); }
// Events from what changed since the last row: the ball's hold, a catch, a dribble, a possession, the box score, a shot.
function bugCurOf(r, o) {
  const c = bugCol;
  const cur = { hold: r[o + c.hold], bstate: r[o + c.bstate], poss: r[o + c.poss], owner: r[o + c.owner], shot: typeof STATS !== 'undefined' ? STATS.cur : null, nShots: typeof STATS !== 'undefined' ? STATS.shots.length : 0, box: null, sp: rules.on ? rules.shot : 0 };
  if (rules.on) { const bh = rules.box.home, ba = rules.box.away; cur.box = [bh.stl, ba.stl, bh.oreb, ba.oreb, bh.dreb, ba.dreb, bh.tov, ba.tov, bh.pts, ba.pts, bh.pf, ba.pf]; }
  return cur;
}
function bugDerive(r, o) {
  const P0 = bug.prev, who = att => att ? att.id : '', cur = bugCurOf(r, o);
  if (P0) {
    const W = bug.words, owner = W[cur.owner];
    if (cur.hold !== P0.hold) {
      const a = W[P0.hold], n = W[cur.hold];
      if (a === 'free' && (n === 'held' || n === 'dribble')) bugEvent(W[cur.bstate] === 'dead' ? 'pickup' : 'catch', owner, a + ' > ' + n);
      else if (a === 'mate' && n !== 'free') bugEvent('catch', owner, 'from the teammate');
      else if (n === 'free') bugEvent('release', W[P0.owner], a + ' > free' + (ctl.lastRelease ? ' (' + ctl.lastRelease.kind + ')' : ''));
      else if (n === 'dribble') bugEvent('dribble_start', owner, '');
      else if (a === 'dribble' && n === 'held') bugEvent('dribble_end', owner, '');
      else bugEvent('hold', owner, a + ' > ' + n);
    }
    if (cur.bstate !== P0.bstate && W[cur.bstate] === 'dead' && W[P0.bstate] !== 'dead' && cur.hold === P0.hold) bugEvent('pickup', owner, 'dribble picked up: a dead ball');
    if (cur.bstate !== P0.bstate && W[cur.bstate] === 'caught' && cur.hold === P0.hold) bugEvent('catch', owner, 'live ball caught');
    if (cur.poss !== P0.poss) bugEvent('possession', '', W[P0.poss] + ' > ' + W[cur.poss]);
    if (cur.box && P0.box) {
      const names = ['steal', 'steal', 'rebound', 'rebound', 'rebound', 'rebound', 'turnover', 'turnover', 'points', 'points', 'foul', 'foul'], teams = ['home', 'away'], kinds = ['', '', 'offensive', 'offensive', 'defensive', 'defensive', '', '', '', '', '', ''];
      for (let k = 0; k < 12; k++) if (cur.box[k] !== P0.box[k]) bugEvent(names[k], teams[k & 1], (kinds[k] ? kinds[k] + ' ' : '') + '+' + (cur.box[k] - P0.box[k]));
    }
    if (cur.shot && cur.shot !== P0.shot) {
      const s = cur.shot, lr = ctl.lastRelease;
      bugEvent('shot', s.player || who(CTX.att), JSON.stringify({ kind: s.kind, d: bugFmt(s.d), x: bugFmt(s.x), y: bugFmt(s.y), zone: s.zone, three: !!s.three, contest: bugFmt(s.contest), defDist: bugFmt(s.defDist), meter: s.meter, meterAt: bugFmt(s.meterAt), chance: bugFmt(s.chance), shotClock: bugFmt(s.clock), release: lr && lr.v ? { vx: bugFmt(lr.v.x), vy: bugFmt(lr.v.y), vz: bugFmt(lr.v.z), x: bugFmt(lr.x), z: bugFmt(lr.z), finish: lr.finish || null } : null }));
    }
    if (cur.nShots > P0.nShots) { const s = STATS.shots[STATS.shots.length - 1]; if (s) { const made = !!s.made, how = s.how; bugEvent(how === 'blocked' ? 'block' : 'shot_result', s.player || '', (made ? 'made' : 'missed') + (how ? ' (' + how + ')' : '')); } }
  }
  bug.prev = cur;
}
const bugCol = {}; BUG_COLS.forEach((n, k) => { bugCol[n] = k; });

/* ---------------- marks ---------------- */
// by: 'you', or 'friend' when the other screen marked it (then it is not sent back). note: what the person saw, if they said.
function bugMark(by = 'you', note) {
  const t = bugNow(), who = typeof localPlayer === 'function' && localPlayer();
  bug.marks.push({ tick: bug.tickN, t: +t.toFixed(3), by, note: note || '' });
  bugEvent('mark', who ? who.id : '', 'MARK by ' + by + (note ? ': ' + note : ''));
  log('MARK', 'Moment marked for the bug log' + (by === 'you' ? '' : ' (by your ' + by + ')'));
  if (by === 'you' && net.link) net.link.send({ k: 'mark' });
  toast(by === 'you' ? 'Marked for the bug log' : 'Your friend marked a moment');
}

/* ---------------- once a frame, last thing in frame() (src/loop.js) ---------------- */
function bugFrame(dt, steps) {
  if (bug.mode !== 'rec') return;
  const c0 = performance.now();
  // the mark buttons: the touchpad click (17), or both sticks clicked in together (10 + 11)
  let down = false;
  for (const g of navigator.getGamepads ? navigator.getGamepads() : []) {
    if (!g || !g.connected) continue;
    const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
    if (b(17) || (b(10) && b(11))) down = true;
  }
  if (down && !bug.padWas) bugMark();
  bug.padWas = down;
  if (net.role === 'guest') bugGuestFrame(dt);
  else if (bug.fr && bug.fr.n === 0 && steps === 0 && dt > 0.25) bugEvent('hitch', '', Math.round(dt * 1000) + ' ms between frames');
  bug.fp = bugFingerprint();
  const c = bug.cost; c.fc += performance.now() - c0; c.frames++; c.total += c.fc; if (c.fc > c.max) c.max = c.fc; c.fc = 0;
}
// GUEST: the guest steps nothing; each frame it keeps its own pad (a frame record with no steps) and notes gaps in the host's snapshots
function bugGuestFrame(dt) {
  const t = bugNow(), a = bug.pad ? bugPack(bug.pad) : null;
  if (a) {
    bug.fr = { i: bug.frameN++, tick: bug.hostRows.length ? bug.hostRows[bug.hostRows.length - 1][0] : 0, n: 0, now: +performance.now().toFixed(1), t: +t.toFixed(3), pad: a, rem: {}, rnd: [], cam: camYaw };
    bug.frames.push(bug.fr);
    const cutF = bug.frameN - BUG.secs * 75; while (bug.frames.length && bug.frames[0].i < cutF) bug.frames.shift();
    const btn = bugBtns(a);
    for (let k = 0; k < BUG_BTN.length; k++) if ((btn & 1 << k) && !(bug.prevBtn & 1 << k)) bugEvent('press', 'guest', BUG_BTN[k]);
    bug.prevBtn = btn;
  }
  if (net.rx) {
    const late = performance.now() - net.rxAt > 250;
    if (late && !bug.gapOn) bugEvent('net', '', 'No snapshot for 250 ms (last was ' + net.rx.n + ')');
    if (!late && bug.gapOn) bugEvent('net', '', 'Snapshots are back (' + net.rx.n + ')');
    bug.gapOn = late;
  }
  const cut = t - BUG.secs; while (bug.events.length && bug.events[0][1] < cut) bug.events.shift();
}
// HOST: the newest row (words as words) and the events since the last one, for the guest's file (src/net.js sends them with each snapshot)
function bugNetRow() {
  if (bug.mode !== 'rec' || !bug.tickN) return null;
  const o = ((bug.tickN - 1) % BUG_CAP) * BUG_NC, row = new Array(BUG_NC + 1);
  row[0] = bug.tickN - 1;
  for (let c = 0; c < BUG_NC; c++) { const v = bug.T[o + c]; row[c + 1] = BUG_WORD[c] ? bug.words[v] || '' : Number.isFinite(v) ? +v.toFixed(4) : null; }
  const ev = []; for (let k = bug.events.length - 1; k >= 0 && bug.events[k][0] >= bug.hostRowT; k--) ev.unshift(bug.events[k]);
  bug.hostRowT = bug.tickN;
  return { r: row, e: ev };
}
// GUEST: a host row arrived
function bugNetGot(lg) {
  if (!lg || !Array.isArray(lg.r)) return;
  bug.hostRows.push(lg.r);
  if (bug.hostRows.length > BUG.secs * 32) bug.hostRows.splice(0, bug.hostRows.length - BUG.secs * 32);
  for (const e of lg.e || []) bug.hostEvents.push(e);
  if (bug.hostEvents.length > BUG.maxEvents) bug.hostEvents.splice(0, bug.hostEvents.length - BUG.maxEvents);
}

/* ---------------- export ---------------- */
// A column as whole numbers of its step, each as the difference from the one before (a missing value is null and
// does not move the chain). tools/buglog.js and src/bugsummary.js read them back with bugDecode.
function bugEncodeCol(get, n, step) {
  const out = new Array(n); let prev = 0;
  for (let i = 0; i < n; i++) {
    const v = get(i);
    if (!Number.isFinite(v)) { out[i] = null; continue; }
    const q = step === 'w' || step === 1 ? Math.round(v) : Math.round(v / step);
    out[i] = step === 'w' ? q : q - prev; prev = q;
  }
  return out;
}
function bugTable() {
  const first = bug.cks.length ? bug.cks[0].tick : Math.max(0, bug.tickN - BUG.secs * BUG.hz), n = bug.tickN - first, cols = {}, src = bug.T;
  if (src && n > 0) for (let c = 0; c < BUG_NC; c++) { const step = BUG_DEF[c][2]; cols[BUG_COLS[c]] = bugEncodeCol(i => src[((first + i) % BUG_CAP) * BUG_NC + c], n, step); }
  return { tick0: first, n: src ? n : 0, cols };
}
function bugGuestTable() {   // the host's rows as the guest got them: the tick numbers come from the host
  const rows = bug.hostRows, n = rows.length, cols = {};
  cols.tick = bugEncodeCol(i => rows[i][0], n, 1);
  for (let c = 0; c < BUG_NC; c++) { const step = BUG_DEF[c][2]; cols[BUG_COLS[c]] = step === 'w' ? rows.map(r => { const w = r[c + 1]; return w == null ? null : bugWord(w); }) : bugEncodeCol(i => r2n(rows[i][c + 1]), n, step); }
  return { tick0: n ? rows[0][0] : 0, n, cols };
}
const r2n = v => v == null ? NaN : v;
function bugHeader() {
  const k = typeof document !== 'undefined' && document.querySelector ? document.querySelector('script[src*="boot.js"]') : null;
  const m = k && /[?&]v=([0-9a-f]+)/.exec(k.src || ''), settings = {};
  for (const key in P) { const v = P[key]; if (v === null || typeof v !== 'object') settings[key] = v; }
  return {
    commit: m ? m[1] : null, page: typeof location !== 'undefined' ? location.host + location.pathname : '', userAgent: navigator.userAgent,
    net: { role: net.role, mode: net.mode, handler: net.handler, linked: !!net.link, rttMs: net.rtt == null ? null : Math.round(net.rtt), snapshots: net.role === 'guest' ? (net.rx ? net.rx.n : 0) : net.snapSeq },
    game: { teamSize: twoOn() ? 2 : 1, rules: P.rulesMode, halfOrFull: P.rulesMode, watchBots: watch.on, camera: camMode, localPlayer: (localPlayer() || {}).id || null, hz: P.hz },
    seed: null, randomness: 'every draw of Math.random inside a frame is recorded in the frame (rnd): replays need no seed',
    players: players.slice(0, BUG_IDS.length).map((p, i) => ({ col: BUG_IDS[i], id: p.id, team: p.team, name: p.name, ctrl: p.ctrl, role: p.role, on: playerOn(p), ratings: p.kit, bot: p.bot ? { style: p.bot.style || null, profile: p.bot.profile || null, iq: p.bot.iqSpec === undefined ? null : p.bot.iqSpec } : null, botDefends: !!p.botDefends })),
    settings,
  };
}
function bugData() {
  const guest = net.role === 'guest', t1 = bugNow();
  const d = {
    zballBugLog: BUG.version,
    readme: 'ZBall bug log, format 2. Read: node tools/buglog.js FILE. Replay in the headless sim: node tools/buglog.js FILE --replay. Docs: docs/bug-log.md.',
    exported: new Date().toISOString(), clock: +t1.toFixed(3), hz: BUG.hz, windowSecs: BUG.secs,
    header: bugHeader(),
    schema: {
      note: 'ticks.cols[name] is one column, one value per physics step from tick0. Numbers are whole multiples of the step in columns[].step, each stored as the difference from the one before (null = not known, and it does not move the chain); a step of "w" is an index into words and is not differenced. Decode with bugDecode (src/bugsummary.js) or tools/buglog.js.',
      columns: BUG_DEF.map(c => ({ name: c[0], unit: c[1], step: c[2] })),
      ids: BUG_IDS, buttons: BUG_BTN,
      frame: { fields: ['i', 'tick', 'n', 'now', 't', 'pad', 'rem', 'rnd', 'cam', 'ng', 'al', 'ad', 'dr'], pad: BUG_PAD_KEYS, note: 'one record per input read: with inputPerStep 1 (M124) one before each physics step, n 1, with 0 one a drawn picture. i record number, tick its first physics step, n steps it took, now the clock the game saw (ms), t the session log clock (s), pad the local pad as the game read it (fields in pad[]), rem each online friend\'s pad by player id, rnd the Math.random draws made from the pad read to the last step, cam the camera yaw the stick was read against (rad; the stick is camera relative), ng what an online friend\'s connection said, al and ad how the picture after it was drawn (blend, pose time; null: none was), dr the further pictures drawn before the next step (al, ad, al, ad, ...). Pictures drawn = records with al, plus half the length of every dr' },
      event: { fields: ['tick', 't', 'type', 'who', 'data'], types: ['catch', 'pickup', 'release', 'dribble_start', 'dribble_end', 'hold', 'pass', 'shot', 'shot_result', 'block', 'steal', 'rebound', 'turnover', 'foul', 'violation', 'possession', 'points', 'press', 'mark', 'hitch', 'net', 'log'] },
    },
    words: null,
    marks: bug.marks.slice(), hostRole: guest ? 'guest' : net.role === 'host' ? 'host' : 'solo',
    ticks: guest ? bugGuestTable() : bugTable(),
    frames: bug.frames.map(f => [f.i, f.tick, f.n, f.now, f.t, f.pad, f.rem, f.rnd, f.cam, f.ng, f.al, f.ad, f.dr || 0, f.rp || 0]),
    events: (guest ? bug.hostEvents.concat(bug.events).sort((a, b) => a[1] - b[1]) : bug.events).map(e => e.slice()),
    checkpoints: guest ? [] : bug.cks.map((c, k) => ({ tick: c.tick, frame: c.frame, t: c.t, why: k === 0 ? 'start' : c.why, snap: c.snap })),
    log: window.__log.lines ? window.__log.lines().filter(l => { const tt = parseFloat(l); return tt >= t1 - BUG.secs - BUG.ckEvery - 1; }) : [],
    cost: { frames: bug.cost.frames, msPerFrame: bug.cost.frames ? +(bug.cost.total / bug.cost.frames).toFixed(4) : 0, worstFrameMs: +bug.cost.max.toFixed(2), ticks: bug.cost.n, msPerTick: bug.cost.n ? +(bug.cost.ms / bug.cost.n).toFixed(4) : 0, checkpoints: bug.cost.ck, msPerCheckpoint: bug.cost.ck ? +(bug.cost.ckMs / bug.cost.ck).toFixed(2) : 0 },
  };
  d.words = bug.words.slice();
  d.summary = bugSummarize(d);
  return d;
}
// The file is gzipped where the browser can (the columns shrink about tenfold); tools/buglog.js reads both.
async function bugExport() {
  const d = bugData(), z = n => String(n).padStart(2, '0'), now = new Date();
  let name = 'zball-buglog-' + now.getFullYear() + z(now.getMonth() + 1) + z(now.getDate()) + '-' + z(now.getHours()) + z(now.getMinutes()) + z(now.getSeconds()) + (net.role === 'off' ? '' : '-' + net.role) + '.json';
  let blob = new Blob([JSON.stringify(d)], { type: 'application/json' });
  const done = () => {
    log('MARK', 'Bug log exported: ' + name + ' (' + d.ticks.n + ' ticks, ' + d.frames.length + ' frames, ' + d.events.length + ' events, ' + bug.marks.length + ' mark' + (bug.marks.length === 1 ? '' : 's') + ', ' + Math.round(blob.size / 1024) + ' KB)');
    toast('Bug log saved: send the file in the chat');
    return name;
  };
  // The claude.ai play link runs in a frame that refuses a page's own downloads: there the file goes through the
  // platform's downloads capability, which asks you to confirm and takes plain .json (not .gz).
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await Promise.race([window.claude.use('downloads'), new Promise(ok => setTimeout(() => ok(null), 5000))]).catch(() => null);
    if (dl) {
      try { await dl.save({ filename: name, data: blob }); return done(); }
      catch (e) { log('MARK', 'Bug log not saved: ' + (e && (e.code || e.message) || e)); toast(e && e.code === 'declined' ? 'Bug log not saved' : 'Could not save here: export from the GitHub Pages site'); return null; }
    }
  }
  if (typeof CompressionStream === 'function') {
    try { blob = await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob(); blob = new Blob([blob], { type: 'application/gzip' }); name += '.gz'; } catch (e) {}
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  bug.lastExport = { name, bytes: blob.size, ticks: d.ticks.n };
  return done();
}
// the browser records; the headless sim does not (tools/buglog.js turns rows on for a replay)
if (navigator.userAgent !== 'node') bug.mode = 'rec';
window.__buglog = { data: bugData, mark: bugMark, export: bugExport, state: bug, cols: BUG_COLS };

// N marks, Shift+N exports. Not while typing in a box (chat, room code, sliders, the log).
addEventListener('keydown', e => {
  if (e.code !== 'KeyN' || e.repeat || (e.target && e.target.closest && e.target.closest('.lil-gui, #logp, input, textarea'))) return;
  if (e.shiftKey) bugExport(); else bugMark();
});
{ const b = $('logexport'); if (b && b.addEventListener) b.addEventListener('click', () => { bugExport(); canvas.focus(); }); }
