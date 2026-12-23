// player.js: one man for the page: jogs under a stick (real-man.js), thrown back he does the 180 one way, and jogs on.   const m = Player.make('e', 'p9');  m.step(dt, stick) -> joints;  stick { x, z } in the world, up to 1
//   thrown back: he goes over 2.5 m/s and the stick points more than 135 degrees off his way for 0.05 s. While the set move plays the stick is not heard; everything else is real-man.js's own.
'use strict';
const Player = (() => {
  const W = typeof module !== 'undefined' ? require('./way-in.js') : WayIn, F = 120;
  function make(way, set, o = {}) {
    const m = { way, phase: 'jog', back: 0, T: null, L: null }; m.reset = (r = {}) => { m.g = W.jogger({ x: r.x || 0, z: r.z || 0, th: r.th || 0, v: r.v === undefined ? 4.5 : r.v, lot: o.lot }); m.phase = 'jog'; m.back = 0; m.T = m.L = null; m.J = m.J0 = m.g.J; }; m.reset(o);
    m.step = (dt, c) => { const l = Math.hypot(c.x, c.z), I = { x: c.x, z: c.z, walk: 4.5, ball: false }; let J;
      if (m.phase === 'set') { J = m.T.step(dt); if (m.T.q >= W.outAt(m.T.S) - 0.5) { m.L = W.leave(m.T, J, m.J, { lot: o.lot, stick: I }); m.g = m.L.g; m.phase = 'out'; } }
      else { const B = m.g.B, v = Math.hypot(B.vx, B.vz); m.back = m.phase === 'jog' && l > 0.5 && v > 2.5 && (B.vx * c.x + B.vz * c.z) / v / l < -0.7071 ? m.back + dt : 0; if (!m.back) m.was = I;   // while it is not yet sure that the stick was thrown back, he runs on as before
        J = m.phase === 'out' ? m.L.step(dt, I) : m.g.step(dt, m.back ? m.was : I); if (m.phase === 'out' && m.L.done) m.phase = 'jog';
        if (m.back >= W.OPT.DELAY - 1e-9) { m.T = W.join(way, set, m.g, J, m.J); m.phase = 'set'; m.back = 0; } }
      m.J0 = m.J; return m.J = J; };
    return m; }
  return { make };
})();
if (typeof module !== 'undefined') module.exports = Player;
