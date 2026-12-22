// spin.js: node tools/motion-oneshot/spin.js : which stick makes the sandbox's man spin while L2 is held (M188). Holds L2 as the page does (crouch 1, 2.8 m/s, the facing he had when it was
// pressed), pushes the stick one way for a second, then another way, for every pair of ways, and adds up how far his hips turn. The facing the game gives never changes: any turn is the drawing's own.
'use strict';
const Body = require('./body.js'), Motion = require('./motion.js'), D = Math.PI / 180, NAME = { 0: 'forward', 45: 'forward-left', 90: 'left', 135: 'back-left', 180: 'back', 225: 'back-right', 270: 'right', 315: 'forward-right' };
function hold(a, b, t1 = 1, low = true) {
  const B = Body.make({}); let min = 0, max = 0, face = 0, was = null; Motion.pose(B, 1 / 120);
  for (let i = 0; i < 120 * 2.5; i++) { const d = (i / 120 < t1 ? a : b) * D; Body.step(B, { x: Math.sin(d), z: Math.cos(d), ...(low ? { crouch: 1, walk: 2.8, face: 0 } : {}) }, 1 / 120); Motion.pose(B, 1 / 120); min = Math.min(min, B.mem.hy); max = Math.max(max, B.mem.hy); face = Math.max(face, Math.abs(B.yaw)); if (B.plant && !was) was = Math.round(B.plant.ang); }
  return { turn: (max - min) / D, end: B.mem.hy / D, face: face / D, cut: was };
}
module.exports = { hold };
if (require.main === module) {
  const all = []; for (const a in NAME) for (const b in NAME) if (a !== b) all.push({ a, b, ...hold(+a, +b) });
  all.sort((x, y) => y.turn - x.turn); console.log('L2 held, the stick one way for 1 s, then another. How far his hips turn (the game asks for 0):'); for (const r of all.filter(r => r.turn > 60)) console.log('  ' + (NAME[r.a] + ' then ' + NAME[r.b]).padEnd(34) + r.turn.toFixed(0).padStart(4) + '°   ends at ' + r.end.toFixed(0) + '°' + (r.cut ? '   a cut of ' + r.cut + '°' : ''));
  const rest = all.filter(r => r.turn <= 60); console.log('  the other ' + rest.length + ' of ' + all.length + ' pairs: at most ' + Math.max(...rest.map(r => r.turn)).toFixed(0) + '°');
}
