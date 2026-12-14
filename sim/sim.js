// sim.js: the Sim object: one headless copy of the game, stepped at the fixed physics rate, with every
// controlled player driven by a controller.
//
//   const sim = await Sim.create({ seed: 1 });
//   sim.setController('you', new ScriptedShooter({ ... }));
//   sim.step(120);                       // one second at 120 Hz
//   sim.state()                          // positions, ball, score, time
//
// Same seed, same settings and same controllers give the same match, bit for bit.
//
// Players today: 'you' is the controlled player and takes a controller. The teammate ('mate') and the
// defender ('def') still run their own built-in logic; giving them controllers is issue #2.
'use strict';
const { createContext } = require('./context');

// What a controller returns each step: the same shape the pad fills in src/input.js.
const NEUTRAL = Object.freeze({ x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, rs: { x: 0, y: 0, m: 0 } });

// Handles into the game's own scope. Everything here reads or calls the src files directly.
const API_SRC = `({
  P, ctl, pl, def, mate, score, stickShot, HOOPS, rules, rulesStart,
  track: () => track,
  time: () => simTime,
  camYaw: () => camYaw,
  hoopFor, playerBody, ballBody, defBody,
  step(inp) { applyControl(inp, simTime * 1000); stepPhysics(1 / P.hz); },
  log: (tag, msg) => log(tag, msg),
  logText: () => window.__log.text(),
})`;

class Sim {
  /**
   * seed      seeds the game's randomness (shot rolls, the teammate's wandering)
   * settings  tuning values to start from, as a person would set them in the panel
   * log       false switches the session log off
   */
  static async create(opts = {}) {
    const g = await createContext({ seed: opts.seed === undefined ? 1 : opts.seed, settings: opts.settings, log: opts.log, logMax: opts.logMax });
    return new Sim(g, opts);
  }
  constructor(g, opts) {
    this.g = g;
    this.seed = opts.seed === undefined ? 1 : opts.seed;
    this.api = g.run(API_SRC);
    this.controllers = {};
    this.steps = 0;
  }
  get P() { return this.api.P; }
  get time() { return this.api.time(); }
  get dt() { return 1 / this.api.P.hz; }
  setController(player, c) {
    if (player !== 'you') throw new Error('Only "you" takes a controller so far; the teammate and defender get them with issue #2');
    this.controllers[player] = c;
    if (c && c.attach) c.attach(this, player);
  }
  // Steps the physics n times at the fixed rate, asking each controller for its input before every step.
  step(n = 1) {
    const c = this.controllers.you;
    for (let i = 0; i < n; i++) {
      this.api.step(c ? c.input(this) || NEUTRAL : NEUTRAL);
      this.steps++;
    }
  }
  // World direction -> left stick (x right, y forward), relative to the camera like a person's stick.
  stick(wx, wz) {
    const yaw = this.api.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
    const x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y);
    return l > 1e-9 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
  }
  state() {
    const a = this.api, b = a.ballBody.translation(), p = a.playerBody.translation(), d = a.defBody.translation();
    return {
      time: a.time(),
      ball: { x: b.x, y: b.y, z: b.z, state: a.ctl.state },
      you: { x: p.x, y: p.y, z: p.z, vx: a.pl.vx, vz: a.pl.vz, yaw: a.pl.yaw, grounded: a.pl.grounded },
      mate: { x: a.mate.x, z: a.mate.z },
      def: a.def.on ? { x: d.x, y: d.y, z: d.z } : null,
      score: { makes: a.score.makes, att: a.score.att },
      rules: a.rules.on ? { mode: a.rules.mode, phase: a.rules.phase, poss: a.rules.poss, shotClock: a.rules.shot, gameClock: a.rules.game, home: a.rules.box.home.pts, away: a.rules.box.away.pts } : null,
    };
  }
  log(tag, msg) { this.api.log(tag, msg); }
  logText() { return this.api.logText(); }
  // Runs code inside the game's scope (for drills and tools that need a game function directly).
  run(code) { return this.g.run(code); }
}

module.exports = { Sim, NEUTRAL };
