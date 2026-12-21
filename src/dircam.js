// dircam.js: THE DIRECTOR'S CAMERA (M110, switch P.directorCam): while a person watches bots (Watch 5v5, 2v2, 1v1) the pad, the mouse and the keys fly a camera of its own
// and run the clock: freeze, one step, slow motion. Not behind the main menu, not in a game you play, not online.
//
// IT NEVER TOUCHES THE GAME. camYaw, camMode and P belong to the game (the bots turn their stick by camYaw) and are only read here; the pad reaches no player; the mouse's
// ball tools (src/mouse.js) are off. And the game does not notice how it is being watched: the bots are asked for their input before every physics step on the game's own
// clock (dirSteps), as the headless sim does, not once a drawn frame: otherwise slow motion, a freeze or a slow computer would change what they do.
//
//   pad     left stick moves, right stick turns and tilts, L2/R2 zoom, L1/R1 view, Triangle next man, Cross freeze, Square one step (held: on and on),
//           d-pad down/up slower and faster, d-pad right whose decisions show (M140, src/live.js), Circle back to today's view at full speed. Options, Select, the touchpad and L3 + R3 as ever.
//   mouse   left-drag moves, right-drag turns, wheel zooms, double-click a man to follow him
//   keys    WASD or arrows move, 1 to 6 the views (3 again: the other basket), Q/E view, Tab next man, Space freeze, full stop one step, - and + speed, Escape back,
//           H a clean picture, I whose decisions show. Taken while watching: C, Q and E (they turn the game's own camera), and H (the tuning panel: Shift+H here).
'use strict';

const DIR_SPEEDS = [0.125, 0.25, 0.5, 1, 2, 4], DIR_SPEED_NAME = { 0.125: '1/8', 0.25: '1/4', 0.5: '1/2', 1: '1', 2: '2', 4: '4' };
const DIR_VIEWS = ['game', 'tv', 'east', 'west', 'top', 'man', 'free'];
const DIR_NAME = { game: 'Game view', tv: 'Sideline', east: 'Behind the basket', west: 'Behind the other basket', top: 'Overhead', man: 'Following', free: 'Free camera' };
// az: the angle round the target the camera sits at (0: the near sideline), el: degrees above the floor, dist: metres from the target (the baskets a little to one side, or the pole stands in the middle)
const DIR_SET = { tv: { az: 0, el: 22, dist: 19 }, east: { az: Math.PI / 2 - 0.3, el: 26, dist: 11.5 }, west: { az: -Math.PI / 2 - 0.3, el: 26, dist: 11.5 }, top: { az: 0, el: 88, dist: 30 }, man: { az: 0, el: 14, dist: 5.5 } };
const DIR = {
  on: false, view: 'game', man: null, frozen: false, step: 0, clockOff: 0, clean: false, dev: 'keys',
  az: 0, el: 0, zoom: 1, px: 0, pz: 0,          // what you have done to the view: turned, tilted, zoomed, moved
  t: new THREE.Vector3(), hd: 0, cut: true,      // the eased target; hd: the angle a man is followed from; cut: take the target as it is this frame
  pos: new THREE.Vector3(0, 4, 12), fa: 0, fe: 15,   // the free camera: where it is, which way it looks
  persp: new THREE.PerspectiveCamera(40, 1, 0.05, 200), ortho: new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), cam: null, yaw: 0,
  keys: new Set(), prev: {}, seen: {}, hold: 0, drag: null, inputT: -99, el_: null, said: ''
};
const dirOn = () => DIR.on;
const dirWanted = () => P.directorCam > 0 && watch.on && net.role === 'off' && !gameMenu.title && !gameMenu.backdrop && !animView.open;
const dirListening = () => DIR.on && !gameMenu.open && !statsView.open && !galleryView.open;
const dirTime = () => DIR.frozen ? 0 : watch.speed;
const dirClock = () => simTime * 1000 + DIR.clockOff;          // ms, running with the game and not with the wall
const dirMen = () => liveOn('home').concat(liveOn('away'));

function dirReset() { Object.assign(DIR, { view: 'game', man: null, frozen: false, step: 0, az: 0, el: 0, zoom: 1, px: 0, pz: 0, cut: true }); }
// Once a frame, first: is this a game to direct, and what do the pad and the keys ask for.
function dirFrame(dt) {
  const w = dirWanted();
  if (w !== DIR.on) {
    DIR.on = w; dirReset(); DIR.keys.clear(); DIR.drag = null; DIR.clockOff = performance.now() - simTime * 1000; DIR.inputT = performance.now(); DIR.dev = lastSource === 'gamepad' ? 'pad' : 'keys';
    if (!w) { if (watch.speed < 1) watch.speed = 1; DIR.clean = false; document.body.classList.remove('dir-clean'); canvas.style.cursor = ''; }
  }
  if (DIR.on) { dirPad(dt); if (dirListening()) dirHeld(dt); }
  dirBar();
}
// THE GAME'S STEPS while watching: the bots' input before each one. Returns how many ran. left: seconds of game time to run.
function dirSteps(h) {
  if (DIR.step > 0) { acc += DIR.step * 2 * h + 1e-9; DIR.step = 0; }   // one step is a drawn frame's worth at 60 a second: two of the game's
  const most = 10 * Math.max(1, watch.speed); let n = 0;
  while (acc >= h && n < most) {
    if (n) bug.fp = null;                                              // the state moved since the last input by this frame's own step, not from outside (src/buglog.js)
    controlFrame(BOT_NEUTRAL, dirClock()); stepOnce(h); bugStepsEnd(); watchFrame(dirClock());
    acc -= h; n++;
  }
  if (n >= most) acc = 0;
  return n;
}
// how long the poses move on in a frame that drew n steps (src/loop.js renderState): real time at full speed or faster, as ever; the game's own time when slower
const dirAnim = (dt, n, h) => DIR.frozen ? n * h : dt * Math.min(1, watch.speed);

/* ---------------- what can be asked ---------------- */
function dirView(v) {
  if (v === 'free' && DIR.cam && DIR.view !== 'free') {                // the free camera starts where you are looking from
    const c = DIR.cam, d = new THREE.Vector3(); c.getWorldDirection(d);
    if (c.isOrthographicCamera) DIR.pos.copy(DIR.t).addScaledVector(d, -(c.top - c.bottom) / (c.zoom * 2 * Math.tan(20 * Math.PI / 180)));   // the iso camera stands 60 m off: as near as shows as much
    else DIR.pos.copy(c.position);
    DIR.fa = Math.atan2(-d.x, -d.z); DIR.fe = Math.asin(Math.max(-1, Math.min(1, -d.y))) * 180 / Math.PI;
  }
  if (v === 'man' && !DIR.man) return dirFollow(CTX.att && playerOn(CTX.att) ? CTX.att : dirMen()[0]);
  // Following: from the angle the picture has now (its height stays the view's own). From man to man both stay as you have turned them.
  const on = v === 'man' && DIR.view === 'man', el = on ? DIR.el : 0;
  if (v === 'man') DIR.hd = on ? DIR.hd + DIR.az : DIR.view === 'free' ? DIR.fa : DIR.cam ? DIR.yaw : camYaw;
  Object.assign(DIR, { view: v, az: 0, el, zoom: 1, px: 0, pz: 0, cut: true });
}
function dirFollow(p) {
  if (!p) return; DIR.man = p; dirView('man'); log('VIEW', 'Camera follows ' + p.id);   // not one of the bug log's outside tags: no checkpoint
}
function dirNext(d = 1) { const M = dirMen(), i = M.indexOf(DIR.man); dirFollow(DIR.man && DIR.view !== 'man' && i >= 0 ? DIR.man : M[(i + d + M.length) % M.length]); }
function dirCycle(d) {
  const V = DIR_VIEWS.filter(v => v !== 'west' || rules.mode !== 'half'), i = V.indexOf(DIR.view); dirView(V[(i + d + V.length) % V.length]);
}
function dirSpeed(d) { const i = DIR_SPEEDS.indexOf(watch.speed); watch.speed = DIR_SPEEDS[Math.max(0, Math.min(DIR_SPEEDS.length - 1, (i < 0 ? 3 : i) + d))]; DIR.frozen = false; }
const DIR_DO = {
  freeze: () => { DIR.frozen = !DIR.frozen; }, step: () => { DIR.frozen = true; DIR.step++; }, slower: () => dirSpeed(-1), faster: () => dirSpeed(1),
  next: () => dirNext(), viewL: () => dirCycle(-1), viewR: () => dirCycle(1), back: () => { dirReset(); watch.speed = 1; },
  who: () => liveWhoSet((liveWho() + 1) % LIVE_WHO.length),
  clean: () => { DIR.clean = !DIR.clean; document.body.classList.toggle('dir-clean', DIR.clean); },
  v1: () => dirView('game'), v2: () => dirView('tv'), v3: () => dirView(DIR.view === 'east' && rules.mode !== 'half' ? 'west' : 'east'), v4: () => dirView('top'), v5: () => dirView('man'), v6: () => dirView('free')
};
function dirDo(k, dev) { DIR.dev = dev; DIR.inputT = performance.now(); DIR_DO[k](); }

/* ---------------- moving it: x, z -1 to 1 across the picture and into it; ax, ay -1 to 1 right and down; zoom: e-folds ---------------- */
const dirDist = () => DIR.view === 'game' ? 26 : DIR.view === 'free' ? 8 : DIR_SET[DIR.view].dist / DIR.zoom;
function dirMove(x, z) {   // metres on the floor, as the picture lies
  const s = Math.sin(DIR.yaw), c = Math.cos(DIR.yaw), wx = c * x - s * z, wz = -s * x - c * z;
  if (DIR.view === 'free') { DIR.pos.x = Math.max(-40, Math.min(40, DIR.pos.x + wx)); DIR.pos.z = Math.max(-40, Math.min(40, DIR.pos.z + wz)); } else { DIR.px = Math.max(-25, Math.min(25, DIR.px + wx)); DIR.pz = Math.max(-25, Math.min(25, DIR.pz + wz)); }
}
function dirTurn(a, e) { if (DIR.view === 'free') { DIR.fa -= a; DIR.fe = Math.max(-80, Math.min(88, DIR.fe + e)); } else { DIR.az -= a; DIR.el = Math.max(-90, Math.min(90, DIR.el + e)); } }
function dirZoom(f) { DIR.zoom = Math.max(0.4, Math.min(12, DIR.zoom * f)); }
// the held keys: WASD and the arrows move, the full stop steps on
function dirHeld(dt) {
  const K = DIR.keys, x = (K.has('KeyD') || K.has('ArrowRight')) - (K.has('KeyA') || K.has('ArrowLeft')), z = (K.has('KeyW') || K.has('ArrowUp')) - (K.has('KeyS') || K.has('ArrowDown'));
  if (x || z) { const v = Math.min(14, dirDist() * 0.9) * dt; dirMove(x * v, z * v); DIR.dev = 'keys'; DIR.inputT = performance.now(); }
  if (K.has('Period') || DIR.prev.step) { DIR.hold += dt; if (DIR.hold > 0.35) { DIR.hold -= 0.07; DIR.step++; DIR.inputT = performance.now(); } } else DIR.hold = 0;
}
const DIR_PAD = { freeze: 0, back: 1, step: 2, next: 3, viewL: 4, viewR: 5, faster: 12, slower: 13, who: 15 };
function dirPad(dt) {
  const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(x => x && x.connected); if (!g) { DIR.prev = {}; return; }
  const ok = dirListening() && DIR.seen[g.index]; DIR.seen[g.index] = true;   // a pad shows up on its first press: that one only wakes it, as in the menus
  for (const k in DIR_PAD) { const b = g.buttons[DIR_PAD[k]], d = !!(b && b.pressed); if (d && !DIR.prev[k] && ok && !DIR.shut) dirDo(k, 'pad'); DIR.prev[k] = d && (ok || k !== 'step'); }
  DIR.shut = !dirListening();                                                  // the press that closes the pause menu does not reach the camera
  if (!ok) return;
  const ax = i => { const v = g.axes[i] || 0, a = Math.abs(v); return a < 0.15 ? 0 : Math.sign(v) * (a - 0.15) / 0.85; }, tr = i => { const b = g.buttons[i]; return b && b.value > 0.08 ? b.value : 0; };
  const x = ax(0), z = -ax(1), rx = ax(2), ry = ax(3), zo = tr(7) - tr(6);
  if (x || z) { const v = Math.min(14, dirDist() * 0.9) * dt; dirMove(x * v, z * v); }
  if (rx || ry) dirTurn(rx * dt * 2.2, ry * dt * 55);
  if (zo) dirZoom(Math.exp(zo * dt * 1.6));
  if (x || z || rx || ry || zo) { DIR.dev = 'pad'; DIR.inputT = performance.now(); }
}
{
  const KEYS = { Digit1: 'v1', Digit2: 'v2', Digit3: 'v3', Digit4: 'v4', Digit5: 'v5', Digit6: 'v6', Space: 'freeze', Period: 'step', Minus: 'slower', NumpadSubtract: 'slower', Equal: 'faster', NumpadAdd: 'faster',
    Escape: 'back', KeyH: 'clean', KeyQ: 'viewL', KeyE: 'viewR', KeyC: 'viewR', Tab: 'next', KeyI: 'who' };
  const HELD = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Period']);
  addEventListener('keydown', e => {
    if (!dirListening() || e.ctrlKey || e.metaKey || e.altKey || (e.target && e.target.closest && e.target.closest('.lil-gui, #logp, input, textarea'))) return;
    if (e.code === 'KeyH' && e.shiftKey) return;                       // the tuning panel, as ever
    const k = KEYS[e.code], held = HELD.has(e.code); if (!k && !held) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (held) DIR.keys.add(e.code); if (k && !e.repeat) dirDo(k, 'keys');
  }, true);
  addEventListener('keyup', e => { if (DIR.keys.delete(e.code)) e.stopImmediatePropagation(); }, true);
  addEventListener('blur', () => DIR.keys.clear());
}
/* the mouse, from src/mouse.js, which leaves its ball tools alone while this is on */
function dirMouse(kind, e) {
  if (!dirListening()) { DIR.drag = null; return; }
  if (kind === 'down') { canvas.focus(); DIR.drag = { b: e.button, x: e.clientX, y: e.clientY }; return; }
  if (kind === 'up') { DIR.drag = null; return; }
  if (kind === 'wheel') dirZoom(Math.exp(-e.deltaY * 0.001));
  else if (kind === 'dbl') { const p = dirPick(e); if (!p) return; dirFollow(p); }
  else if (DIR.drag) {
    const dx = e.clientX - DIR.drag.x, dy = e.clientY - DIR.drag.y; DIR.drag.x = e.clientX; DIR.drag.y = e.clientY;
    if (DIR.drag.b === 2) dirTurn(dx * 0.006, -dy * 0.25);
    else { const c = DIR.cam, m = (c && c.isOrthographicCamera ? c.top - c.bottom : 2 * dirDist() * Math.tan(20 * Math.PI / 180)) / innerHeight; dirMove(-dx * m, dy * m); }   // the floor stays under the pointer, near enough
  } else return;
  DIR.dev = 'keys'; DIR.inputT = performance.now();
}
function dirPick(e) {   // the man nearest the pointer, within half a metre of the line of sight
  const r = rayFrom(e); let best = null, bd = 0.6;
  for (const p of dirMen()) { const t = dirAt(p).position; for (const y of [0.4, 1.0, 1.6]) { const d = Math.sqrt(r.distanceSqToPoint(new THREE.Vector3(t.x, y, t.z))); if (d < bd) { bd = d; best = p; } } }
  return best;
}

/* ---------------- the picture ---------------- */
// a man as he is drawn this frame: his group (place and facing), whichever role draws him
const dirAt = p => p === CTX.att ? player : p === CTX.dfn ? defGroup : p === CTX.off ? mateGroup : p.d.mesh.defGroup;
// The camera for this frame, or null. game: the game's own camera as it has just been set (src/camera.js), which goes on by itself; bp: the ball as drawn.
function dirCam(dt, game, bp) {
  if (!DIR.on) return null;
  const v = DIR.view, w = innerWidth / innerHeight, k = r => DIR.cut ? 1 : 1 - Math.exp(-r * dt), C = DIR.persp; let cam = C;
  C.aspect = w; C.fov = v === 'free' ? Math.max(6, Math.min(75, 40 / DIR.zoom)) : 40;
  if (v === 'free') {
    const e = DIR.fe * Math.PI / 180; DIR.pos.y = Math.max(0.25, Math.min(30, DIR.pos.y)); DIR.yaw = DIR.fa; C.position.copy(DIR.pos);
    C.lookAt(DIR.pos.x - Math.sin(DIR.fa) * Math.cos(e), DIR.pos.y - Math.sin(e), DIR.pos.z - Math.cos(DIR.fa) * Math.cos(e));
  } else if (v === 'game') {
    if (!DIR.az && !DIR.el && !DIR.px && !DIR.pz && DIR.zoom === 1) { DIR.t.copy(camTarget); DIR.yaw = camYaw; DIR.cut = false; return DIR.cam = game; }   // untouched: the game's own picture
    const iso = game.isOrthographicCamera, dist = iso ? 60 : Math.hypot(P.followDist, P.followHeight - 1) / DIR.zoom, el = iso ? P.isoPitch : Math.atan2(P.followHeight - 1, P.followDist) * 180 / Math.PI;
    DIR.t.set(camTarget.x + DIR.px, iso ? camTarget.y : 1, camTarget.z + DIR.pz); cam = iso ? DIR.ortho : C;
    dirOrbit(cam, camYaw + DIR.az, el, dist);
    if (iso) { const hh = (five() ? P.fiveZoom : P.isoZoom) / 2 / DIR.zoom; Object.assign(cam, { left: -hh * w, right: hh * w, top: hh, bottom: -hh }); }
  } else {
    const s = DIR_SET[v], g = { x: 0, y: 1, z: 0 }; let az = s.az, rate = 9;
    if (v === 'tv') { g.x = Math.max(-9, Math.min(9, bp.x)); rate = 2.5; } else if (v === 'east' || v === 'west') g.x = (v === 'east' ? 1 : -1) * 8.5; else if (v === 'top') { g.x = rules.mode === 'half' ? 7 : 0; g.y = 0; }
    else {
      if (!DIR.man || !playerOn(DIR.man)) DIR.man = dirMen()[0];
      const m = dirAt(DIR.man); g.x = m.position.x; g.z = m.position.z; az = DIR.hd;   // it moves with him and keeps its angle (CJ, 19 Dec): only you turn it
    }
    g.x += DIR.px; g.z += DIR.pz; const e = k(rate), t = DIR.t; t.set(t.x + (g.x - t.x) * e, g.y, t.z + (g.z - t.z) * e);
    dirOrbit(C, az + DIR.az, s.el, Math.max(1, s.dist / DIR.zoom));
  }
  DIR.cut = false; cam.updateProjectionMatrix(); return DIR.cam = cam;
}
function dirOrbit(cam, az, el0, dist) {
  const low = Math.asin(Math.max(-1, Math.min(1, (0.25 - DIR.t.y) / dist))) * 180 / Math.PI, el = Math.max(low, Math.min(88, el0 + DIR.el)), e = el * Math.PI / 180;
  DIR.el = el - el0; DIR.yaw = az;                                     // never under the floor, and no tilt stored up past the end
  cam.position.set(DIR.t.x + Math.sin(az) * Math.cos(e) * dist, DIR.t.y + Math.sin(e) * dist, DIR.t.z + Math.cos(az) * Math.cos(e) * dist); cam.lookAt(DIR.t);
}
// Which way the picture is seen from, for what turns to face it (the stamina bars) and what hides for it (a wall and its stand: those the camera is behind).
const viewYaw = () => DIR.on ? DIR.yaw : camYaw;
function viewHides(nx, nz) {
  if (!DIR.on || !DIR.cam || DIR.cam.isOrthographicCamera) return nx * Math.sin(viewYaw()) + nz * Math.cos(viewYaw()) >= 0.3;
  return DIR.cam.position.x * nx + DIR.cam.position.z * nz > (nx ? WALL_X : WALL_Z) - 0.5;
}

/* ---------------- the line at the bottom ---------------- */
const DIR_HELP = {
  pad: 'Left stick move · Right stick turn · L2 R2 zoom · L1 R1 view · △ next man · ✕ freeze · □ step · D-pad ↑↓ speed · D-pad → decisions · ○ reset',
  keys: 'Drag move · Right-drag turn · Wheel zoom · Double-click a man · 1 to 6 view · Tab next man · Space freeze · . step · − + speed · Esc reset · I decisions · H clean'
};
function dirBar() {
  const now = performance.now(), show = DIR.on && !gameMenu.open && !statsView.open && !galleryView.open;
  const st = !show ? '' : [DIR.view === 'man' ? 'Following ' + liveName(DIR.man) : DIR.view !== 'game' ? DIR_NAME[DIR.view] : '', DIR.frozen ? 'Frozen' : '', watch.speed !== 1 ? DIR_SPEED_NAME[watch.speed] + ' speed' : '', now - LIVE.whoT < 2500 ? 'Decisions: ' + LIVE_WHO[liveWho()] : ''].filter(Boolean).join(' · ');
  const help = show && now - DIR.inputT < 5000 ? DIR_HELP[DIR.dev] : '', g = $('livegraphs'), R = show && g && g.offsetHeight ? g.getBoundingClientRect() : null, key = st + '|' + help + '|' + (R ? [R.top, R.left, R.width].map(Math.round) : ''); if (key === DIR.said) return; DIR.said = key;
  if (!DIR.el_) { DIR.el_ = document.createElement('div'); DIR.el_.id = 'dirbar'; DIR.el_.innerHTML = '<b></b><span></span>'; document.body.appendChild(DIR.el_); }
  Object.assign(DIR.el_.style, R ? { bottom: innerHeight - R.top + 8 + 'px', left: R.left + R.width / 2 + 'px', maxWidth: R.width + 'px' } : { bottom: '', left: '', maxWidth: '' });                        // above the live graphs when they are there
  DIR.el_.querySelector('b').textContent = st; DIR.el_.querySelector('span').textContent = help;
}
