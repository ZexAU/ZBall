// dribble-export.js: writes every dribble clip as plain JSON (joint world positions per frame at 60 Hz, ball, hand-contact flags) so a
// retargeting / per-joint comparison tool can read them without importing the model. Usage: node tools/dribble-export.js [outdir]
// Format: { move, fps, joints: [names], frames: [ { t, ball: [x,y,z], touch: -1|index, j: [[x,y,z] per joint, in the order of joints] } ] }
// Units metres, world axes x lateral, y up, z run direction; the player faces +z at yaw 0, right hand is +x.
const fs = require('fs'), path = require('path');
const ZD = require('../demo/dribble/dribble.js'); globalThis.ZD = ZD; const ZM = require('../demo/dribble/moves.js');
const out = process.argv[2] || (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/dribble-poses' : path.join(__dirname, '..', 'dribble-poses'));
fs.mkdirSync(out, { recursive: true });
const joints = ['pelvis', 'chest', 'neck', 'head', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'palmL', 'palmR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'toeR'];
const r3 = a => a.map(x => Math.round(x * 1e4) / 1e4);
for (const id of Object.keys(ZM.MOVES)) {
  const bk = ZD.bake(ZM.build(id)), frames = [];
  for (let i = 0; i < bk.frames.length; i += 2) { const f = bk.frames[i]; frames.push({ t: +f.t.toFixed(4), ball: r3(f.ball), touch: f.touch, j: joints.map(n => r3(f.J[n])) }); }
  fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify({ move: id, fps: 60, joints, frames }));
  console.log('wrote', id, frames.length, 'frames');
}
