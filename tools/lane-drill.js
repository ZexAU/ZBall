// lane-drill.js: the NBA combine lane agility drill played with the game's own movement rules, in one dimension (docs/physical-limits.md, brief 4).
//   node tools/lane-drill.js     lane time against quickness (accel, with decel in the game's ratio), at Balanced speeds
// The drill: 2 laps of the 4.88 x 5.79 m lane (16 x 19 ft), each lap sprint 5.79 m, slide 4.88 m, backpedal 5.79 m, slide 4.88 m, every corner a stop
// and a plant. Movement is src/player.js and src/stance.js: speed up at accel to the jog speed, then at sprintAccel (9) to the top speed; brake at decel
// (x sprintDecel above a jog); slide and backpedal at moveSide and moveBack of the jog speed; plantTime (0.08 s) at each corner.
// It is a reference, not a rule: it shows what the game's quickness changes (see the docs). Read-only.
const fs = require('fs'), path = require('path'), vm = require('vm');
const sb = {}; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'tuning.js'), 'utf8') + '\nthis.D = DEFAULTS;', sb);
const D = sb.D, LANE_W = 4.88, LANE_L = 5.79, DT = 0.001;
function leg(len, top, accel, decel, jog) {   // rest to rest over len metres
  let x = 0, v = 0, t = 0;
  while (t < 60) {
    const brake = decel * (v > jog + 0.05 ? D.sprintDecel : 1), stop = v * v / (2 * brake);
    if (v > 0 && len - x <= stop) v = Math.max(0, v - brake * DT);
    else v = Math.min(top, v + (v < jog ? accel : D.sprintAccel) * DT);
    x += v * DT; t += DT;
    if (x >= len - 1e-4 || (v === 0 && x > 0)) break;
  }
  return t;
}
function laneTime(accel, o = {}) {
  const jog = o.jog || D.jogSpeed, sprint = o.sprint || D.sprintSpeed, decel = Math.round(accel * D.decel / D.accel); let t = 0;
  for (let lap = 0; lap < 2; lap++) for (const [len, top] of [[LANE_L, sprint], [LANE_W, jog * D.moveSide], [LANE_L, jog * D.moveBack], [LANE_W, jog * D.moveSide]]) t += leg(len, top, accel, decel, jog) + D.plantTime;
  return t;
}
module.exports = { laneTime };
if (require.main === module) {
  console.log('lane drill, game movement (jog ' + D.jogSpeed + ', sprint ' + D.sprintSpeed + ' m/s), by accel (m/s^2, quickness rating 75 + 2.4 per m/s^2 above 38):');
  for (const a of [30, 38, 44, 48, 60, 80, 120]) console.log('  accel ' + String(a).padStart(3) + '  rating ' + (75 + (a - 38) * 2.4).toFixed(0).padStart(3) + '  lane time ' + laneTime(a).toFixed(2) + ' s');
  console.log('  top speed 7.76 m/s at accel 38: ' + laneTime(38, { sprint: 7.76, jog: 4.5 * 7.76 / 7 }).toFixed(2) + ' s');
}
