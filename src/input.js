// input.js: Keyboard and gamepad read into one shape. PAD holds the PS button mapping. Also the camera yaw and the per-frame stick input that movement is relative to.
'use strict';

/* ============================================================
   INPUT: every source reports the same shape, so a stick can
   drive the player exactly like the keyboard does.
   move: {x: right, y: forward}, length 0..1 (analog)
   ============================================================ */
const keys = new Set();
const LOGKEYS = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','KeyR','KeyT','KeyC','KeyQ','KeyE','KeyV','KeyH','KeyL','KeyF','KeyG','KeyB','KeyJ','KeyK','KeyZ','KeyX']);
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
    const walk = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (walk) { x *= P.walkFraction; y *= P.walkFraction; }
    return { x, y, sprint: keys.has('KeyZ'), protect: keys.has('KeyX'), jump: pressed.has('Space'), reset: pressed.has('KeyR'), shoot: pressed.has('KeyF'), pass: pressed.has('KeyG'), bounce: pressed.has('KeyB'), lob: pressed.has('KeyJ'), active: m > 0 || pressed.size > 0 };
  }
};
const padPrev = {};
// Gamepad layout (standard / XInput order). Swap numbers here to remap.
// 0 A/Cross (south), 1 B/Circle (east), 2 X/Square (west), 3 Y/Triangle (north), 4 LB, 5 RB, 6 LT/L2, 7 RT/R2, 8 Select/View
// 9 Options/Start opens the game menu (MENU_PAD in src/menu.js)
const PAD = {
  buttons: { jump: 0, pass: 2, bounce: 4, lob: 5, reset: 8 }, // pass = chest pass on ball, call for it off ball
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
let lastSource = 'keyboard';
const input = {
  sample() {
    const k = keyboardSource.read();
    const g = gamepadSource.read();
    pressed.clear();
    const was = lastSource;
    if (g && g.active) lastSource = 'gamepad'; else if (k.active) lastSource = 'keyboard';
    if (was !== lastSource) log('INPUT', 'Now using ' + lastSource);
    if (!g) return k;
    const useG = Math.hypot(g.x, g.y) > Math.hypot(k.x, k.y);
    return { x: useG ? g.x : k.x, y: useG ? g.y : k.y, sprint: k.sprint || g.sprint, protect: k.protect || g.protect, jump: k.jump || g.jump, reset: k.reset || g.reset, shoot: k.shoot, pass: k.pass || g.pass, bounce: k.bounce || g.bounce, lob: k.lob || g.lob, rs: g.rs };
  }
};

let camYaw = Math.PI / 4;            // shared by both cameras, for camera-relative movement
let frameInput = { x: 0, y: 0, sprint: false, protect: false };
