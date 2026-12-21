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


// A scripted scorer for games with the rules on (src/rules.js). Not a bot: no reads, no choices worth the name.
// With the ball it picks a spot in a random zone, dribbles there and shoots it like ScriptedShooter (hold time =
// the green's centre plus a timing error). It shoots early when the shot clock is nearly out, goes after loose
// balls (its own rebounds), calls for the ball when the teammate has it, and does nothing while the ball is dead.
// In half court, after a change of possession it first takes the ball out behind the arc (the rules' "clear").
//   zones       zones to pick spots from (see sim/match.js), picked evenly
//   lateShot    s left on the shot clock when it shoots from wherever it is (default 3)
//   giveUp      s of dribbling toward a spot before it shoots from where it is (default 4)
//   protectAt   m: it protects the dribble (L2) while the defender is this close (default 1.3)
class ScriptedPlayer {
  constructor(opts = {}) {
    this.shooter = new ScriptedShooter({ seed: opts.seed, timingSd: opts.timingSd, settle: opts.settle || [0.15, 0.5] });
    this.rng = seeded((opts.seed ?? 1) * 6007 + 29);
    this.zones = opts.zones || ['close', 'mid', 'long2', 'corner3', 'three'];
    this.lateShot = opts.lateShot ?? 3; this.giveUp = opts.giveUp ?? 4; this.protectAt = opts.protectAt ?? 1.3;
    this.spot = null; this.callT = 0;
  }
  input(sim) {
    const a = sim.api, R = a.rules, now = a.time(), st = a.ctl.state, inHand = st === 'held' || st === 'dribble';
    if (R.phase === 'ft') { this.spot = null; if (R.restart) { this.shooter.phase = 'wait'; return NEUTRAL; } return inHand || this.shooter.phase === 'hold' ? this.shooter.input(sim) : NEUTRAL; }   // at the line: shoot it like any shot
    if (R.phase !== 'live') { this.spot = null; this.shooter.phase = 'wait'; return NEUTRAL; }
    if (this.shooter.phase === 'hold' || this.shooter.phase === 'released' || (this.shooter.phase === 'settle' && inHand)) return this.shooter.input(sim);
    if (st === 'mate') { if (now > this.callT) { this.callT = now + 1; return { ...NEUTRAL, pass: true }; } return NEUTRAL; }
    if (!inHand) {
      this.spot = null; this.shooter.phase = 'wait';
      const tr = a.track();
      if (st !== 'free' || (tr && tr.kind === 'shot' && !tr.rim && !tr.board)) return NEUTRAL;   // shot on its way: watch it
      const b = a.ballBody.translation(), p = a.playerBody.translation();
      if (Math.hypot(b.x - p.x, b.z - p.z) < 0.3) return NEUTRAL;
      const s = sim.stick(b.x - p.x, b.z - p.z);
      return { ...NEUTRAL, x: s.x, y: s.y, sprint: true };                                   // go get it
    }
    if (a.ctl.pending) return NEUTRAL;
    const H = R.mode === 'half' ? a.HOOPS[0] : a.HOOPS.find(h => h.s > 0), p = a.playerBody.translation();
    if (!this.spot) {
      const { pickSpot } = require('./match');
      const zone = this.zones[Math.floor(this.rng() * this.zones.length)];
      this.spot = { ...pickSpot(zone, H, this.rng), zone, t: now };
      a.log('SIM', 'Scorer heads for a ' + zone + ' shot at ' + this.spot.x.toFixed(2) + ', ' + this.spot.z.toFixed(2));
    }
    const target = R.mode === 'half' && !R.cleared ? { x: H.x - 7.6, z: 0 } : this.spot;
    const back = R.mode === 'full' && p.x * H.s < 1;       // full court: bring it up first (sprint), the spot clock starts in the frontcourt
    if (back) this.spot.t = now;
    const dx = target.x - p.x, dz = target.z - p.z, d = Math.hypot(dx, dz);
    const late = a.P.shotClock > 0 && R.shot < this.lateShot, stuck = now - this.spot.t > this.giveUp, there = d < 0.35 && target === this.spot;
    if ((there || late || stuck || R.game < 2) && (R.mode !== 'half' || R.cleared)) {
      if (late || stuck) a.log('SIM', 'Scorer shoots from here: ' + (late ? 'shot clock ' + R.shot.toFixed(1) + ' s' : 'could not reach the spot in ' + this.giveUp + ' s'));
      this.shooter.phase = 'wait';
      return this.shooter.input(sim);                       // starts the settle, then the shot
    }
    // protect the dribble (L2) while the defender is in poke range
    const q = a.defBody.translation(), close = a.def.on && Math.hypot(q.x - p.x, q.z - p.z) < this.protectAt;
    const s = sim.stick(dx, dz), k = Math.min(1, d / 0.8 + 0.2);
    return { ...NEUTRAL, x: s.x * k, y: s.y * k, protect: close, sprint: back && !close, dribble: !!a.ctl.caught };   // a caught ball needs the dribble button before the stick moves it
  }
}

// A 1v1 bot (src/bot.js): the game's own Bot, run inside the game, so the browser's opponent and the sim's bots are
// one piece of code. It attacks when its team has the ball and defends (through the pad, Cross to jump) when not.
//   name, timingSd (s), react (s), style ('balanced', 'gunner', 'slasher'): see src/bot.js
class BotController {
  constructor(opts = {}) { this.opts = opts; this.bot = null; this.defends = opts.defends !== false; }
  attach(sim) { this.bot = sim.api.makeBot(this.opts); }
  input(sim, role) { return role === 'defence' ? this.bot.defence() : this.bot.offence(); }
}

module.exports = { ScriptedController, ScriptedShooter, ScriptedPlayer, BotController, NEUTRAL };
