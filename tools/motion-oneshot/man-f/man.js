// man.js : the man by name, for node. man('new') with the stand of M209, man('F') as he was, man('before') the one CJ called right in M209, without the stop of M210. { make(at) -> m (m.ballOf the ball), step(m, { x, z, swap }, dt) -> J }
'use strict';
const ManOf = require('./man3.js'), BallOf = require('./hand.js'), StandOf = require('./stand.js'), POOL = require('./pool3.js'); let F;
module.exports = n => { F = F || ManOf(POOL, { own: /^(102_|[MF]\d_|06_|bp)/ }); let Ball; const Man = n === 'F' ? F : StandOf(F, () => Ball && Ball.S, { stop: n !== 'before' }); Ball = BallOf(Man);
  return { Man, Ball, fixed: Man.clips, make: a => { const m = F.make(a); m.last = F.step(m, { x: 0, z: 0 }, 1 / 120); const b = m.ballOf = Ball.make(m, m.last); b.o = { lean: 0, wait: 1 }; return m; }, step: (m, s, dt) => { const b = m.ballOf; if (s.swap) Ball.swap(b); if (b.log.length > 40) b.log.length = 0; if (m.log.length > 60) m.log.splice(0, 30); return m.last = Ball.go(b, m, s, dt); } }; };
