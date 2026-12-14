// animview.js: the animation viewer (main menu or game menu: Tools > Animations). A list of every move; pick one and a scripted
// bot performs it live in the real game (free play, no rules), so you see exactly what the game draws, not a canned clip.
// Camera angles, a friendly time scale (0.1x to 1x, pause, step), loop and restart. A debugging tool: it never runs unless
// opened from the menu, and it is never remembered across reloads.
//
// HOW A MOVE IS LISTED. A scenario is a generator: each `yield` is one frame and gives the pad the bot holds that frame
// (the same pad object the game reads from a controller, see BOT_NEUTRAL in src/bot.js). It uses the game's real input path
// (stick, sprint, jump, the shot stick), so the animation you see is the one a person would trigger. Add your own with
// animViewRegister({ id, group, label, note, focus: 'player' | 'def', defence: false, run: function* () { ... } }).
// Dribble moves are read from MOVES (src/stance.js) every time the list opens, so a new entry there appears by itself.
//
// The viewer changes no game rules or physics. It sits on top: loop.js asks animViewScale() how fast game time runs and
// animViewCam() for a camera, and menu.js shows the Tools row (animViewRow).
'use strict';

const animView = { open: false };
const AV_NEUTRAL = BOT_NEUTRAL;
const AV = {
  idx: 0, speed: 0.5, paused: false, loop: true, cam: 'side', zoom: 1, step: 0,
  gen: null, pad: AV_NEUTRAL, endAt: 0, runs: 0, cp: null, hd: 0, orbit: 0, saved: null,
  registered: [], bot: null, el: null
};
const AV_SPEEDS = [0.1, 0.25, 0.5, 1];
const AV_CAMS = [['game', 'Game'], ['side', 'Side'], ['front', 'Front'], ['back', 'Back'], ['three', '3/4'], ['top', 'Top'], ['orbit', 'Orbit']];

/* ---------------- the list ---------------- */
function animViewRegister(e) { AV.registered = AV.registered.filter(x => x.id !== e.id); AV.registered.push(e); }
function animViewItems() {
  const out = AV_BUILTIN.slice();
  if (typeof MOVES !== 'undefined') for (const k in MOVES) out.push({ id: 'move-' + k, group: 'Dribble moves', label: MOVES[k].label[0].toUpperCase() + MOVES[k].label.slice(1), note: 'A jog with the ball, then the move.', run: () => avDribbleMove(k) });
  return out.concat(AV.registered);
}

/* ---------------- the bot's building blocks: each is a generator, `yield*` them ---------------- */
const avPad = o => Object.assign({}, AV_NEUTRAL, o);
// a spot d m from the rim along the court, ang degrees across it (0 = straight out from the rim)
function avSpot(d, ang) { const H = HOOPS[0], a = (ang || 0) * Math.PI / 180; return { x: H.x - H.s * d * Math.cos(a), z: H.z + d * Math.sin(a) }; }
function* avWait(sec, pad) { const t1 = simTime + sec; while (simTime < t1) yield pad || AV_NEUTRAL; }
// walk at a stick strength k (0 to 1; sprint holds R2) toward a point until close, or give up after max seconds
function* avGoTo(sp, o) {
  o = o || {}; const t1 = simTime + (o.max || 8), tol = o.tol || 0.4;
  for (;;) {
    const p = playerBody.translation(), dx = sp.x - p.x, dz = sp.z - p.z;
    if (Math.hypot(dx, dz) < tol || simTime > t1) return;
    yield avPad(Object.assign(botStick(dx, dz, o.k == null ? 1 : o.k), { sprint: !!o.sprint, protect: !!o.protect }));
  }
}
// set the scene: you on a spot facing the rim, the ball in your hands, the defender (if the move has one) in his guard spot
function* avStart(sp, o) {
  o = o || {};
  const H = HOOPS[0];
  playerBody.setTranslation({ x: sp.x, y: PLFEET, z: sp.z }, true); pl.vx = pl.vy = pl.vz = 0; pl.yaw = Math.atan2(H.x - sp.x, H.z - sp.z);
  ctl.pending = null; ctl.move = null; setState('free', 'viewer');
  defSetOn(!!o.def, true);
  A1.botDefends = !!o.def;
  placeBall(1.0, 1.0); ballBody.setTranslation({ x: sp.x, y: 1.0, z: sp.z }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  if (typeof snapPrev === 'function') snapPrev();
  const t1 = simTime + 3;
  while (ctl.state === 'free' && simTime < t1) yield AV_NEUTRAL;
  yield* avWait(o.settle == null ? 0.5 : o.settle);
}
function* avJump() { yield avPad({ jump: true }); yield* avWait(1.2); }
// the shot stick held for sec seconds, then let go (the meter's green centre is the clean release)
function* avStick(sec, extra) { const t1 = simTime + sec; while (simTime < t1) yield avPad(Object.assign({ rs: { x: 0, y: 1, m: 1 } }, extra)); yield AV_NEUTRAL; }
function* avJumpShot(from) {
  yield* avStart(from, { def: false });
  yield* avWait(0.4);
  const R = shooterRelease(pl); yield* avStick(Math.max(0.05, R.fill * R.at));
  yield* avWait(3);
}
// a drive at the rim from far out, then the finish (a layup: shot stick tap; a dunk: R2 held as well)
function* avDrive(dunk, from, at) {
  yield* avStart(from, {}); yield* avWait(0.3);
  const H = HOOPS[0];
  for (;;) {
    const p = playerBody.translation(), dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz);
    if (d <= at || ctl.state === 'free') break;
    yield avPad(Object.assign(botStick(dx, dz), { sprint: true }));
  }
  const t1 = simTime + P.flickWindow + 0.05, p = playerBody.translation(), mv = botStick(H.x - p.x, H.z - p.z);
  while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 }, x: mv.x, y: mv.y, sprint: dunk });
  const t2 = simTime + 3.5;
  while (simTime < t2) yield avPad({ sprint: dunk });
}
function* avDribbleMove(type) {
  for (let i = 0; i < 2; i++) {
    yield* avStart(avSpot(11, i ? -25 : 25), {});
    const to = avSpot(3, 0);
    for (const sec of [1.1, 1.5]) {
      const t1 = simTime + sec;
      while (simTime < t1) { const p = playerBody.translation(); yield avPad(botStick(to.x - p.x, to.z - p.z, 0.6)); }
      if (sec === 1.1 && ctl.state === 'dribble') requestMove(type, 'viewer');
    }
  }
}

/* ---------------- the built-in list ---------------- */
const AV_BUILTIN = [
  { id: 'idle', group: 'Movement', label: 'Standing, ball in hand', note: 'Stopped with the ball.', run: function* () { yield* avStart(avSpot(7, 20)); yield* avWait(4); } },
  { id: 'protect', group: 'Movement', label: 'Protecting the ball (L2)', note: 'The protect stance, standing and moving.', run: function* () { yield* avStart(avSpot(7, 20)); yield* avWait(1.5, avPad({ protect: true })); yield* avGoTo(avSpot(4, 20), { k: 0.5, protect: true }); yield* avWait(1, avPad({ protect: true })); } },
  { id: 'walk', group: 'Movement', label: 'Walk', note: 'Light stick: a walk with the dribble.', run: function* () { yield* avStart(avSpot(10, 15)); yield* avGoTo(avSpot(4, -15), { k: 0.3, max: 12, tol: 0.5 }); yield* avWait(0.6); } },
  { id: 'jog', group: 'Movement', label: 'Jog', note: 'Full stick.', run: function* () { yield* avStart(avSpot(10, 15)); yield* avGoTo(avSpot(3, -15), { k: 1, tol: 0.5 }); yield* avWait(0.6); } },
  { id: 'sprint', group: 'Movement', label: 'Sprint', note: 'Full stick with R2.', run: function* () { yield* avStart(avSpot(11, 15)); yield* avGoTo(avSpot(3, -15), { k: 1, sprint: true, tol: 0.5 }); yield* avWait(0.6); } },
  { id: 'cut', group: 'Movement', label: 'Hard cut', note: 'A sprint, a plant, and a sharp change of direction.', run: function* () {
    yield* avStart(avSpot(10, 25)); yield* avGoTo(avSpot(6, 5), { sprint: true, tol: 0.6 }); yield* avGoTo(avSpot(5, -35), { sprint: true, tol: 0.6 }); yield* avGoTo(avSpot(8, -10), { sprint: true, tol: 0.6 }); yield* avWait(0.6); } },
  { id: 'jump', group: 'Movement', label: 'Jump', note: 'A jump in place with the ball: take-off, air, landing.', run: function* () { yield* avStart(avSpot(7, 20)); yield* avWait(0.4); yield* avJump(); } },
  { id: 'jumper', group: 'Shots', label: 'Jump shot', note: 'Mid range, released on the green.', run: function* () { yield* avJumpShot(avSpot(5, 20)); } },
  { id: 'three', group: 'Shots', label: 'Three-pointer', note: 'From behind the arc, released on the green.', run: function* () { yield* avJumpShot(avSpot(7.4, -15)); } },
  { id: 'layup', group: 'Shots', label: 'Layup', note: 'A drive from the wing, then the shot stick.', run: function* () { yield* avDrive(false, avSpot(9, 30), 2.4); } },
  { id: 'dunk', group: 'Shots', label: 'Dunk', note: 'A sprint down the lane, R2 held at the finish.', run: function* () { yield* avDrive(true, avSpot(9, 10), 2.2); } },
  { id: 'guard', group: 'Defence', label: 'Guarding a dribbler', focus: 'def', note: 'The camera is on the defender: stance, slides, closing out.', run: function* () {
    yield* avStart(avSpot(9, 40), { def: true }); const legs = [avSpot(7, -40), avSpot(5, 30), avSpot(4, -20), avSpot(8, 10)];
    for (const sp of legs) { yield* avGoTo(sp, { k: 0.85, tol: 0.7, max: 4 }); if (ctl.state === 'dribble') requestMove('cross', 'viewer'); yield* avWait(0.5); } } },
  { id: 'contest', group: 'Defence', label: 'Contesting a shot', focus: 'def', note: 'The shooter pulls up with a defender on him.', run: function* () {
    yield* avStart(avSpot(8, 20), { def: true }); yield* avGoTo(avSpot(5.2, 5), { k: 0.8, tol: 0.5, max: 5 }); yield* avWait(0.25);
    const R = shooterRelease(pl); yield* avStick(Math.max(0.05, R.fill * R.at)); yield* avWait(3); } }
];

/* ---------------- running a scenario ---------------- */
function avItem() { const l = animViewItems(); AV.idx = Math.max(0, Math.min(l.length - 1, AV.idx)); return l[AV.idx]; }
function avBegin() {
  const it = avItem(); if (!it) return;
  AV.gen = it.run(); AV.pad = AV_NEUTRAL; AV.endAt = 0; AV.runs++;
  log('ANIMVIEW', 'Playing ' + it.label);
}
// the bot the viewer puts in your seat: offence() is the scenario's next frame; the defender is the game's own
AV.bot = { name: 'Animation viewer', reset() {}, defence() { return AV_NEUTRAL; }, offence() {
  if (!animView.open) return AV_NEUTRAL;
  if (!AV.gen) { if (AV.endAt && simTime >= AV.endAt) { if (AV.loop) avBegin(); } return AV_NEUTRAL; }
  const r = AV.gen.next();
  if (r.done) { AV.gen = null; AV.endAt = simTime + 1.0; return AV_NEUTRAL; }
  return r.value || AV_NEUTRAL;
} };

function animViewOpen() {
  if (animView.open) return;
  if (watch.on) watchSet(false, true);
  if (typeof twoOn === 'function' && twoOn()) { P.teamSize = 1; teamSizeSet(1); }
  mateSetOn(false, true); P.rulesMode = 'off'; defSetOn(false, true); rulesStart();
  AV.saved = { ctrl: H1.ctrl, bot: H1.bot };
  H1.ctrl = 'bot'; H1.bot = AV.bot;
  animView.open = true; AV.paused = false; AV.step = 0; AV.cp = null;
  avBuild(); avBegin(); avRender();
  log('ANIMVIEW', 'Opened');
}
function animViewClose() {
  if (!animView.open) return;
  animView.open = false; AV.gen = null;
  H1.ctrl = AV.saved ? AV.saved.ctrl : 'pad'; H1.bot = AV.saved ? AV.saved.bot : null; A1.botDefends = false;
  defSetOn(false, true); cancelAnimationFrame(AV.raf);
  AV.el.style.display = 'none'; document.body.classList.remove('av-on');
  log('ANIMVIEW', 'Closed');
  gameMenu.showTitle();
}
// the Tools row. Opening it replaces the game you are in, so from a game it asks first.
function animViewRow() {
  const go = () => { gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen(); };
  const base = { label: 'Animations', val: () => '›', off: () => net.role !== 'off', offWhy: 'Not while playing online. ',
    desc: () => 'Watch any move play out live: pick a camera and slow it down.' };
  if (gameMenu.title) return Object.assign(base, { action: go });
  return Object.assign(base, { head: 'This ends the current game.', sub: () => [{ label: 'Yes, open the animations', action: go }, { label: 'No, keep playing', action: () => gameMenu.close() }] });
}

/* ---------------- hooks for the frame loop ---------------- */
// How fast game time runs this frame, as a share of real time. 1 when the viewer is closed.
function animViewScale(dt) {
  if (!animView.open) return 1;
  if (AV.step > 0) { AV.step--; return (1 / P.hz) / Math.max(1e-6, dt * (P.timeScale || 1)); }
  return AV.paused ? 0 : AV.speed;
}
// A camera for the viewer, or null for the game's own. It follows the player (or the defender) and keeps its angle relative to him.
function animViewCam(dt) {
  if (!animView.open) return null;
  const it = avItem(), onDef = it && it.focus === 'def';
  const g = onDef ? defGroup : player, tx = g.position.x, tz = g.position.z, yaw = onDef ? defGroup.rotation.y : player.rotation.y;
  if (!AV.cp) { AV.cp = new THREE.Vector3(tx, 1, tz); AV.hd = yaw; }
  const k = 1 - Math.exp(-9 * dt);
  AV.cp.x += (tx - AV.cp.x) * k; AV.cp.z += (tz - AV.cp.z) * k;
  let dh = yaw - AV.hd; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); AV.hd += dh * (1 - Math.exp(-3 * dt));
  AV.orbit += dt * 0.5;
  const c = AV.cam; if (c === 'game') return null;
  let az = AV.hd, el = 12, dist = 5.5;
  if (c === 'side') az += Math.PI / 2; else if (c === 'back') az += Math.PI; else if (c === 'three') { az += Math.PI / 4; el = 18; } else if (c === 'top') { el = 82; dist = 8; } else if (c === 'orbit') { az = AV.orbit; el = 16; dist = 6; }
  dist *= AV.zoom;
  const e = el * Math.PI / 180;
  persp.position.set(AV.cp.x + Math.sin(az) * Math.cos(e) * dist, 1.0 + Math.sin(e) * dist, AV.cp.z + Math.cos(az) * Math.cos(e) * dist);
  persp.lookAt(AV.cp.x, 1.0, AV.cp.z);
  return persp;
}

/* ---------------- the screen ---------------- */
function avBuild() {
  for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) { for (const n in AV_PAD) { const b = g.buttons[AV_PAD[n]]; avPrev[n] = !!(b && b.pressed); } break; }   // the button that opened it does not also act here
  if (AV.el) { AV.el.style.display = 'block'; document.body.classList.add('av-on'); AV.raf = requestAnimationFrame(avPoll); return; }
  const el = AV.el = document.createElement('div'); el.id = 'animview'; document.body.appendChild(el);
  el.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('[data-a]') : null; if (!t) return;
    const a = t.dataset.a, v = t.dataset.v;
    if (a === 'item') { AV.idx = +v; avBegin(); } else if (a === 'cam') AV.cam = v; else if (a === 'speed') AV.speed = +v;
    else if (a === 'pause') AV.paused = !AV.paused; else if (a === 'step') avStepOnce(); else if (a === 'loop') AV.loop = !AV.loop;
    else if (a === 'restart') avBegin(); else if (a === 'exit') return animViewClose();
    avRender();
  });
  addEventListener('wheel', e => { if (!animView.open) return; AV.zoom = Math.max(0.35, Math.min(2.5, AV.zoom * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: true });
  document.body.classList.add('av-on'); AV.raf = requestAnimationFrame(avPoll);
}
function avStepOnce() { AV.paused = true; AV.step = 1; }
function avRender() {
  if (!AV.el) return;
  const items = animViewItems(); let group = '', list = '';
  items.forEach((it, i) => { if (it.group !== group) { group = it.group; list += '<h4>' + group + '</h4>'; } list += '<button data-a="item" data-v="' + i + '" class="' + (i === AV.idx ? 'on' : '') + '">' + it.label + '</button>'; });
  const it = avItem(), btn = (a, v, label, on) => '<button data-a="' + a + '"' + (v != null ? ' data-v="' + v + '"' : '') + (on ? ' class="on"' : '') + '>' + label + '</button>';
  AV.el.innerHTML = '<aside><header><b>Animations</b><button data-a="exit" title="Back to the main menu (Esc)">✕</button></header><div class="list">' + list + '</div></aside>' +
    '<footer><div class="now"><b>' + (it ? it.label : '') + '</b><span>' + (it && it.note || '') + '</span></div>' +
    '<div class="row"><span class="grp">' + AV_CAMS.map(c => btn('cam', c[0], c[1], AV.cam === c[0])).join('') + '</span>' +
    '<span class="grp">' + AV_SPEEDS.map(s => btn('speed', s, s + 'x', AV.speed === s)).join('') + '</span>' +
    '<span class="grp">' + btn('pause', null, AV.paused ? 'Play' : 'Pause', AV.paused) + btn('step', null, 'Step') + btn('loop', null, 'Loop', AV.loop) + btn('restart', null, 'Restart') + '</span></div></footer>';
  const on = AV.el.querySelector('.list .on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
}
function avMove(d) { const n = animViewItems().length; AV.idx = (AV.idx + d + n) % n; avBegin(); avRender(); }
function avCycle(arr, cur, d) { const i = arr.indexOf(cur); return arr[(i + d + arr.length) % arr.length]; }
function avKey(k) {
  if (k === 'up') avMove(-1); else if (k === 'down') avMove(1);
  else if (k === 'slower') AV.speed = avCycle(AV_SPEEDS, AV.speed, -1); else if (k === 'faster') AV.speed = avCycle(AV_SPEEDS, AV.speed, 1);
  else if (k === 'camL') AV.cam = avCycle(AV_CAMS.map(c => c[0]), AV.cam, -1); else if (k === 'camR') AV.cam = avCycle(AV_CAMS.map(c => c[0]), AV.cam, 1);
  else if (k === 'pause') AV.paused = !AV.paused; else if (k === 'step') avStepOnce(); else if (k === 'loop') AV.loop = !AV.loop;
  else if (k === 'restart') avBegin(); else if (k === 'exit') return animViewClose();
  avRender();
}
if (typeof addEventListener === 'function') {
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'slower', KeyA: 'slower', ArrowRight: 'faster', KeyD: 'faster', KeyQ: 'camL', KeyE: 'camR', KeyC: 'camR', Space: 'pause', Period: 'step', KeyL: 'loop', Enter: 'restart', KeyR: 'restart', Escape: 'exit', Backspace: 'exit' };
  addEventListener('keydown', e => {
    if (!animView.open) return;
    const k = KEYS[e.code]; if (!k) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat || k === 'up' || k === 'down') avKey(k);
  }, true);
}
// the pad: d-pad up/down the list, left/right speed, L1/R1 camera, Square pause, Triangle step, Cross restart, Select loop, Circle exit
const AV_PAD = { restart: 0, exit: 1, pause: 2, step: 3, camL: 4, camR: 5, loop: 8, up: 12, down: 13, slower: 14, faster: 15 };
const avPrev = {}; let avHeld = { dir: null, next: 0 };
function avPoll() {
  if (!animView.open) return;
  AV.raf = requestAnimationFrame(avPoll);
  const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(x => x && x.connected); if (!g) return;
  const down = {}; for (const n in AV_PAD) { const b = g.buttons[AV_PAD[n]]; down[n] = !!(b && b.pressed); }
  const ay = g.axes[1] || 0, ax = g.axes[0] || 0;
  if (Math.abs(ay) > Math.abs(ax)) { if (ay < -0.55) down.up = true; if (ay > 0.55) down.down = true; } else { if (ax < -0.55) down.slower = true; if (ax > 0.55) down.faster = true; }
  const now = performance.now();
  for (const n in AV_PAD) {
    if (down[n] && !avPrev[n]) { avKey(n); if (n === 'up' || n === 'down') avHeld = { dir: n, next: now + 380 }; }
    else if (down[n] && avHeld.dir === n && now >= avHeld.next) { avHeld.next = now + 140; avKey(n); }
    avPrev[n] = down[n];
  }
}
