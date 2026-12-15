// model.js: the classic gait's planted-foot speed, worked out from the formulas in src/anim.js (animStep, the C = animClassic branch), and set against
// what footskate.js measures. If the cause named in docs/research/foot-skate.md is the right one, this closed-form number matches the measured stance.
//   node tools/footskate/model.js [last-run.json]
// In stance the classic foot is drawn at  along = A (1 - 2 t)  behind-to-ahead of the hips along the travel direction, t = 0..1 over the stance
// (src/anim.js, `foot`), so relative to the body it sweeps back 2A in the time one foot is down, duty / rate, where rate is cycles per second
// (`S.phase` advance). The floor sees the difference between the body's speed and that sweep:
//   foot speed over the floor  =  speed  -  2 A rate / duty          (zero when 2 A = speed duty / rate = the ground the body covers in one stance)
'use strict';
const fs = require('fs'), path = require('path');
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const AP = { animStride: 1 };
function steady(sp, H, slide) {             // a steady run (or slide) at speed sp for a body of height H, classic gait (src/anim.js lines quoted in the report)
  slide = slide || 0;
  const sc = H / 1.9, k = sm(0.08, 0.7, sp);
  const stepLen = Math.max(0.25, (0.45 + 0.24 * sp) * (1 - 0.45 * slide) * sc * AP.animStride);
  const duty = lerp(lerp(0.62, 0.24, sm(1.8, 6.5, sp)), 0.5, slide);
  const rate = sp > 0.35 ? Math.max(sp / (2 * stepLen), 1.0 * sm(0.35, 1.2, sp)) : 0;   // cycles per second (a cycle is two steps)
  const A = Math.min(stepLen * duty, (slide > 0.5 ? 0.11 : 0.15) * H) * k;
  const need = stepLen * duty;               // the half-sweep that would plant the foot: the ground one stance covers, halved (a share of it is the body's own travel)
  const stanceT = rate > 0 ? duty / rate : 0;
  const sweep = 2 * A * rate / duty;          // m/s the foot goes back relative to the hips
  const foot = sp - sweep;                   // m/s over the floor
  return { sp, H, stepLen, duty, rate, A, need, stanceT, sweep, foot, skateNet: foot * stanceT, bodyTravel: sp * stanceT, share: sp > 0 ? foot / sp : 0 };
}
module.exports = { steady };
if (require.main === module) {
  console.log('speed  height  stepLen duty  cycles/s  A (m)  A needed  stance s  foot m/s  of body  skate cm per stance');
  for (const H of [1.65, 1.9, 2.25]) for (const sp of [1.2, 2.5, 4.05, 5.5, 6.3, 7.5]) {
    const m = steady(sp, H); console.log(String(sp).padEnd(6), String(H).padEnd(7), m.stepLen.toFixed(2).padEnd(7), m.duty.toFixed(2).padEnd(5), m.rate.toFixed(2).padEnd(9), m.A.toFixed(2).padEnd(6), m.need.toFixed(2).padEnd(9), m.stanceT.toFixed(2).padEnd(9), m.foot.toFixed(2).padEnd(9), (m.share * 100).toFixed(0).padStart(3) + '%   ', (m.skateNet * 100).toFixed(0));
  }
}
