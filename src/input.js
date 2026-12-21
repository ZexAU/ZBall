// input.js: Keyboard and gamepad read into one shape. PAD holds the PS button mapping. Also the camera yaw and the per-frame stick input that movement is relative to.
'use strict';

/* ============================================================
   INPUT: every source reports the same shape, so a stick can
   drive the player exactly like the keyboard does.
   move: {x: right, y: forward}, length 0..1 (analog)
   ============================================================ */
const keys = new Set();
const LOGKEYS = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyR','KeyT','KeyC','KeyQ','KeyE','KeyV','KeyH','KeyL','KeyF','KeyG','KeyB','KeyJ','KeyK','KeyZ','KeyX']);
const pressed = new Set();
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('.lil-gui, #logp')) return;
  if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  if (!e.repeat) { pressed.add(e.code); if (LOGKEYS.has(e.code)) log('KEY', e.code + ' down'); }
  keys.add(e.code);
});
addEventListener('keyup', e => { if (keys.has(e.code) && LOGKEYS.has(e.code)) log('KEY', e.code + ' up'); keys.delete(e.code); });
addEventListener('blur', () => { if (keys.size) log('KEY', 'Window lost focus, released ' + [...keys].join(' ')); keys.clear(); });
addEventListener('gamepadconnected', e => log('INPUT', 'Gamepad connected: ' + e.gamepad.id));
addEventListener('gamepaddisconnected', e => log('INPUT', 'Gamepad disconnected: ' + e.gamepad.id));

const keyboardSource = {
  name: 'keyboard',
  read() {
    let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    let y = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x, y, sprint: keys.has('KeyZ'), protect: keys.has('KeyX'), jump: pressed.has('Space'), reset: pressed.has('KeyR'), shoot: pressed.has('KeyF'), pass: pressed.has('KeyG'), bounce: pressed.has('KeyB'), lob: pressed.has('KeyJ'), dribble: pressed.has('KeyM'), active: m > 0 || pressed.size > 0 };
  }
};
const padPrev = {};
// Gamepad layout (standard / XInput order). Swap numbers here to remap.
// 0 A/Cross (south), 1 B/Circle (east), 2 X/Square (west), 3 Y/Triangle (north), 4 LB, 5 RB, 6 LT/L2, 7 RT/R2, 8 Select/View
// 9 Options/Start opens the game menu (MENU_PAD in src/menu.js)
const PAD = {
  buttons: { jump: 0, dribble: 1, pass: 2, bounce: 4, lob: 5, reset: 8 }, // pass = chest pass on ball, call for it off ball
  holds: { sprint: 7, protect: 6 },                            // held while down: R2 sprint, L2 protect the ball
  triggerOn: 0.35,                                             // analog trigger pull that counts as held
  rightX: 2, rightY: 3                                         // right stick: hold to load a shot, release to shoot
};
const gamepadSource = {
  name: 'gamepad',
  read() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const g of pads) {
      if (!g || !g.connected) continue;
      let x = g.axes[0] || 0, y = -(g.axes[1] || 0);
      const m = Math.hypot(x, y), dead = 0.15;
      if (m < dead) { x = 0; y = 0; }
      else { const s = Math.min(1, (m - dead) / (1 - dead)) / m; x *= s; y *= s; }
      const btn = i => !!(g.buttons[i] && g.buttons[i].pressed);
      const out = { x, y, active: m >= dead };
      for (const [act, i] of Object.entries(PAD.buttons)) { const d = btn(i); out[act] = d && !padPrev[act]; padPrev[act] = d; if (d) out.active = true; }
      for (const [act, i] of Object.entries(PAD.holds)) { const b = g.buttons[i]; out[act] = !!b && (b.value >= PAD.triggerOn || (b.pressed && b.value === undefined)); if (out[act]) out.active = true; }
      const sx = g.axes[PAD.rightX] || 0, sy = -(g.axes[PAD.rightY] || 0);
      out.rs = { x: sx, y: sy, m: Math.hypot(sx, sy) };
      if (out.rs.m > 0.3) out.active = true;
      return out;
    }
    return null;
  }
};
// TOUCH (M28, setting touchControls: 'off' / 'auto'): a simple layout for testing on a phone, not every control. Shown on a touch
// screen from the first touch (Auto), hidden again by a key press or a pad. Left: a joystick where the thumb lands (the left stick,
// the pad's dead zone; at touchSprintAt of its reach or more it also holds R2). Right: Shoot (held = the right stick held up at full
// tilt, let go = its release, so the meter, layups and dunks work as with the stick), Jump (Cross) and Pass (Square). A Menu button
// in the corner opens the pause menu. In menus the joystick moves the focus, Shoot picks and Jump goes back (gameMenu.touch).
const touchUI = (() => {
  const R = 60, DEAD = 0.15;                                     // joystick reach in px; dead zone as the pad's
  const T = { shown: false, stick: null, x: 0, y: 0, raw: 0, shoot: false, edge: { jump: false, pass: false }, menuDir: 0, rep: null };
  let root = null, zone, base, knob;
  const can = () => P.touchControls === 'auto' && (navigator.maxTouchPoints > 0 || 'ontouchstart' in window);
  const menuOpen = () => typeof gameMenu !== 'undefined' && (gameMenu.open || gameMenu.title);
  const el = (cls, html, parent) => { const d = document.createElement('div'); d.className = cls; if (html) d.textContent = html; (parent || root).appendChild(d); return d; };
  function build() {
    root = document.createElement('div'); root.className = 'touchui'; document.body.appendChild(root);
    zone = el('tzone'); base = el('tbase'); knob = el('tknob', '', base);
    const btn = (cls, label, down, up) => { const b = el('tbtn ' + cls, label);
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); b.classList.add('on'); down(); });
      const end = e => { if (!b.classList.contains('on')) return; b.classList.remove('on'); if (up) up(); };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); return b; };
    btn('tshoot', 'Shoot', () => { if (menuOpen()) gameMenu.touch('select'); else T.shoot = true; }, () => { T.shoot = false; });
    btn('tjump', 'Jump', () => { if (menuOpen()) gameMenu.touch('back'); else T.edge.jump = true; });
    btn('tpass', 'Pass', () => { if (!menuOpen()) T.edge.pass = true; });
    btn('tmenu', 'Menu', () => gameMenu.touch('open'));
    zone.addEventListener('pointerdown', e => {
      e.preventDefault(); if (T.stick !== null) return;
      zone.setPointerCapture(e.pointerId); T.stick = e.pointerId; T.cx = e.clientX; T.cy = e.clientY;
      base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; base.classList.add('on'); move(e);
    });
    zone.addEventListener('pointermove', e => { if (e.pointerId === T.stick) move(e); });
    const end = e => { if (e.pointerId !== T.stick) return; T.stick = null; T.x = T.y = T.raw = 0; base.classList.remove('on'); knob.style.transform = ''; menuDir(0); };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  }
  function move(e) {
    let dx = e.clientX - T.cx, dy = e.clientY - T.cy; const d = Math.hypot(dx, dy), k = d > R ? R / d : 1;
    knob.style.transform = 'translate(' + (dx * k) + 'px,' + (dy * k) + 'px)';
    const m = Math.min(1, d / R); T.raw = m;
    if (m < DEAD) { T.x = T.y = 0; } else { const s = Math.min(1, (m - DEAD) / (1 - DEAD)) / (d || 1); T.x = dx * s; T.y = -dy * s; }
    // in menus: up / down move the focus, left / right change a choice (held, it repeats as the pad's stick does)
    menuDir(!menuOpen() ? 0 : Math.abs(dy) > 0.55 * R && Math.abs(dy) >= Math.abs(dx) ? (dy > 0 ? 2 : -2) : Math.abs(dx) > 0.55 * R ? (dx > 0 ? 1 : -1) : 0);
  }
  function menuDir(dir) {
    if (dir === T.menuDir) return;
    T.menuDir = dir; clearTimeout(T.rep);
    if (!dir) return;
    gameMenu.touch(dir);
    const again = () => { if (T.menuDir !== dir || !menuOpen()) return; gameMenu.touch(dir); T.rep = setTimeout(again, Math.abs(dir) === 1 ? 70 : 130); };
    T.rep = setTimeout(again, 380);
  }
  function show(on) {
    if (on === T.shown) return;
    if (on && !root) build();
    T.shown = on; if (root) root.classList.toggle('on', on);
    if (!on) { T.stick = null; T.x = T.y = T.raw = 0; T.shoot = false; T.edge.jump = T.edge.pass = false; menuDir(0); }
    log('INPUT', on ? 'Touch controls shown' : 'Touch controls hidden');
  }
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.isTrusted !== false && can()) show(true); }, true);
  addEventListener('keydown', e => { if (T.shown && e.isTrusted) show(false); }, true);
  return {
    T, show, can,
    read() {
      if (!T.shown) return null;
      if (!can()) { show(false); return null; }
      const inMenu = menuOpen(); if (inMenu !== T.inMenu) { T.inMenu = inMenu; root.classList.toggle('menu', inMenu); root.classList.toggle('title', typeof gameMenu !== 'undefined' && gameMenu.title); }
      const sprint = P.touchSprintAt < 1 && T.raw >= P.touchSprintAt;
      const out = { x: T.x, y: T.y, sprint, protect: false, jump: T.edge.jump, pass: T.edge.pass, rs: T.shoot ? { x: 0, y: 1, m: 1 } : { x: 0, y: 0, m: 0 },
        active: T.stick !== null || T.shoot || T.edge.jump || T.edge.pass };
      T.edge.jump = T.edge.pass = false;
      return out;
    }
  };
})();
const touchSource = { name: 'touch', read: () => touchUI.read() };
let lastSource = 'keyboard';
const input = {
  sample() {
    const t = touchSource.read();
    if (t) return touchMerge(this.sample0(), t);
    return this.sample0();
  },
  sample0() {
    const k = keyboardSource.read();
    const g = gamepadSource.read();
    pressed.clear();
    const was = lastSource;
    if (g && g.active) { lastSource = 'gamepad'; if (touchUI.T.shown) touchUI.show(false); } else if (k.active) lastSource = 'keyboard';
    if (was !== lastSource) log('INPUT', 'Now using ' + lastSource);
    if (!g) return k;
    const useG = Math.hypot(g.x, g.y) > Math.hypot(k.x, k.y);
    return { x: useG ? g.x : k.x, y: useG ? g.y : k.y, sprint: k.sprint || g.sprint, protect: k.protect || g.protect, jump: k.jump || g.jump, reset: k.reset || g.reset, shoot: k.shoot, pass: k.pass || g.pass, bounce: k.bounce || g.bounce, lob: k.lob || g.lob, dribble: k.dribble || g.dribble, rs: g.rs };
  }
};

// WHAT A PHYSICS STEP READS (M124, P.inputPerStep). The pad and the keys are looked at once a drawn picture, the game asks before each step, and a fast screen draws
// pictures with no step in them. padKeep holds the newest look: the stick and the held buttons as they stand, and every press until a step has read it (padTake), once.
// The right stick shoots by how long it is held, so a tilt that came and went between two steps is read as held for one step (stickKeep, stickTake; an online friend's too, src/net.js).
const PAD_PRESS = ['jump', 'shoot', 'pass', 'lob', 'bounce', 'dribble', 'reset'], STICK_REST = { x: 0, y: 0, m: 0 };
const padWait = { pad: null, stick: {} };
function stickKeep(w, rs) { if (rs && rs.m > P.shotStick && !w.down) w.tilt = rs; }                     // w.down: the last step read it tilted, so this is no new tilt
function stickTake(w, rs) { const r = w.tilt && !(rs && rs.m > P.shotStick) ? w.tilt : rs; w.tilt = null; w.down = !!r && r.m > P.shotStick; return r || STICK_REST; }
function padKeep(pad) {
  const was = padWait.pad, p = { ...pad };
  if (was) for (const k of PAD_PRESS) p[k] = !!(p[k] || was[k]);
  padWait.pad = p; stickKeep(padWait.stick, p.rs);
}
function padTake() {
  const p = padWait.pad, out = { ...p, rs: stickTake(padWait.stick, p.rs) };
  for (const k of PAD_PRESS) p[k] = false;
  return out;
}

// a shown touch layout joins the other sources: the larger stick wins, buttons add, Shoot's stick replaces a resting right stick
function touchMerge(o, t) {
  if (t.active && lastSource !== 'touch') { lastSource = 'touch'; log('INPUT', 'Now using touch'); }
  const useT = Math.hypot(t.x, t.y) > Math.hypot(o.x, o.y);
  return { ...o, x: useT ? t.x : o.x, y: useT ? t.y : o.y, sprint: o.sprint || t.sprint, jump: o.jump || t.jump, pass: o.pass || t.pass,
    rs: t.rs.m > 0 || !o.rs ? t.rs : o.rs };
}

let camYaw = Math.PI / 4;            // shared by both cameras, for camera-relative movement
let frameInput = { x: 0, y: 0, sprint: false, protect: false };
