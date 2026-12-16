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
// Teams take controllers: 'home' (alias 'you') and 'away' (the defender's team). Each step the team with the ball
// drives its player on offence (input(sim, 'offence') -> applyControl), and the other team drives its player on defence
// (input(sim, 'defence') -> def.input) if its controller says it defends (c.defends); otherwise the built-in guarding.
// Every player keeps their own body (src/players.js); a team without an away controller can't attack, so P.oppBot is
// off until one is set. The teammate still runs its own logic.
'use strict';
const { createContext } = require('./context');

// What a controller returns each step: the same shape the pad fills in src/input.js.
const NEUTRAL = Object.freeze({ x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: { x: 0, y: 0, m: 0 } });

// Handles into the game's own scope. Everything here reads or calls the src files directly.
const API_SRC = `({
  P, mate, roles,
  get ctl() { return ctl; }, get pl() { return pl; }, get def() { return def; }, get stickShot() { return stickShot; },
  get playerBody() { return playerBody; }, get defBody() { return defBody; },
  makeBot: o => new Bot(o),
  setDefInput(inp) { def.input = inp; }, score, HOOPS, rules, rulesStart,
  track: () => track,
  time: () => simTime,
  camYaw: () => camYaw,
  hoopFor, ballBody,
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
    // The opponent plays the game's own default build (DEFAULTS.oppBuild, as in the browser), so each side keeps its own body all game
    // (M20). Until 17 Dec this said oppBuild: 'mirror' (both teams attacking with your build, defending with the defender's: sizes
    // followed the role, docs/rules.md "Body per player, M8"); a tool that wants that even test passes oppBuild: 'mirror' itself.
    const g = await createContext({ seed: opts.seed === undefined ? 1 : opts.seed, settings: { oppBot: false, ...(opts.settings || {}) }, log: opts.log, logMax: opts.logMax });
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
  setController(team, c) {
    if (team === 'you') team = 'home';
    if (team !== 'home' && team !== 'away') throw new Error('Controllers are per team: "home" (or "you") and "away"');
    this.controllers[team] = c;
    if (team === 'away') this.api.P.oppBot = !!c;
    if (c && c.attach) c.attach(this, team);
  }
  // Steps the physics n times at the fixed rate, asking each controller for its input before every step.
  step(n = 1) {
    const a = this.api;
    for (let i = 0; i < n; i++) {
      const on = a.rules.on ? a.roles.pl : 'home', off = this.controllers[on], dc = this.controllers[on === 'home' ? 'away' : 'home'];
      a.setDefInput(dc && dc.defends ? dc.input(this, 'defence') || null : null);
      a.step(off ? off.input(this, 'offence') || NEUTRAL : NEUTRAL);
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
      rules: a.rules.on ? { onBall: a.roles.pl, mode: a.rules.mode, phase: a.rules.phase, poss: a.rules.poss, shotClock: a.rules.shot, gameClock: a.rules.game, home: a.rules.box.home.pts, away: a.rules.box.away.pts } : null,
    };
  }
  log(tag, msg) { this.api.log(tag, msg); }
  logText() { return this.api.logText(); }
  // Runs code inside the game's scope (for drills and tools that need a game function directly).
  run(code) { return this.g.run(code); }
}

module.exports = { Sim, NEUTRAL };
