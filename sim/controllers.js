// controllers.js: things that drive a player in the headless sim. A controller has one method,
// input(sim), called before every physics step, that returns what a pad would report that step:
//   { x, y, sprint, protect, jump, shoot, pass, lob, bounce, reset, rs: { x, y, m } }
// (x, y: left stick relative to the camera; rs: right stick). It goes through applyControl in
// src/control.js, the same function the browser calls with the real pad, so a controller can only do
// what a person with a pad can do. The pad itself is the human controller: src/input.js reads it and
// src/loop.js hands it to applyControl each frame.
'use strict';
const { NEUTRAL } = require('./sim');
const { seeded } = require('./context');

// Any function of (sim, time) that returns pad input. Handy for tests and one-off scripts.
class ScriptedController {
  constructor(fn) { this.fn = fn; }
  input(sim) { return this.fn(sim, sim.time) || NEUTRAL; }
}

function gauss(rng) { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// A catch-and-shoot shooter: whenever it holds the ball it waits a moment, then shoots with the right
// stick like a person, holding it for the green's centre plus a timing error drawn from its rating.
//   timingSd   s: spread of the hold time around the green's centre (the AI doc's example: 0.025 for a
//              shooter, 0.07 for a big). The meter grades the hold, so this is where misses come from.
//   settle     [min, max] s it waits with the ball before starting the shot
//   seed       its own random stream, separate from the game's
class ScriptedShooter {
  constructor(opts = {}) {
    this.timingSd = opts.timingSd ?? 0.045;
    this.settle = opts.settle || [0.3, 1.2];
    this.rng = seeded((opts.seed ?? 1) * 7919 + 17);
    this.phase = 'wait';      // wait (no ball) -> settle -> hold -> released
    this.t = 0; this.hold = 0;
    this.last = null;         // the last shot's planned hold: { target, hold }
  }
  input(sim) {
    const a = sim.api, inHand = a.ctl.state === 'held' || a.ctl.state === 'dribble', now = a.time();
    switch (this.phase) {
      case 'wait':
        if (inHand && !a.ctl.pending) { this.phase = 'settle'; this.t = now + this.settle[0] + this.rng() * (this.settle[1] - this.settle[0]); }
        return NEUTRAL;
      case 'settle':
        if (!inHand) { this.phase = 'wait'; return NEUTRAL; }
        if (now < this.t) return NEUTRAL;
        {
          // the green's centre for this shooter: what a person aims their release at
          const target = a.P.meterFill * a.P.meterGreenAt;
          this.hold = Math.max(0.05, target + gauss(this.rng) * this.timingSd);
          this.last = { target, hold: this.hold };
          this.phase = 'hold'; this.t = now;
        }
        // falls through: the stick goes up on this step
      case 'hold':
        // the meter counts from the tilt; let go once the planned hold has passed
        if (now - this.t + 1e-9 < this.hold) {
          if (!inHand && !a.ctl.pending && !a.stickShot.held && !a.stickShot.flick) { this.phase = 'wait'; return NEUTRAL; }   // lost the ball before the shot started
          return { ...NEUTRAL, rs: { x: 0, y: 1, m: 1 } };
        }
        this.phase = 'released';
        return NEUTRAL;
      case 'released':
        if (!inHand) this.phase = 'wait';
        else if (!a.ctl.pending && now - this.t > this.hold + 1) this.phase = 'wait';   // the shot never started: try again
        return NEUTRAL;
    }
    return NEUTRAL;
  }
}

module.exports = { ScriptedController, ScriptedShooter, NEUTRAL };
