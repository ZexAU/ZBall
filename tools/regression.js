// Regression check: loads index.html in headless Chromium, drives the game with a fixed script
// (walk, dribble, every pass, every shot mode, a poke, test shots, a drop test, the defender, sprint and protect, dunks and layups,
// a game with the rules on, fouls and free throws, and the teammate's pass to you on the run) using seeded
// randomness, and compares positions, score and the session log with tools/baseline.txt.
//
//   npm install            (once)
//   npm run check          compare with the baseline, in the browser and in the headless sim
//   npm run check:update   accept the current behaviour as the new baseline (written from the browser)
//   npm run check:node     the headless sim only (no browser needed)
//
// Run it after any change meant to keep behaviour the same. When a change is meant to alter
// behaviour, look at the diff it prints, and update the baseline if the change is right.
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page');
const BASE = path.join(__dirname, 'baseline.txt');
const UPDATE = process.argv.includes('--update');
// --set key=value[,key=value]: tuning values for the headless sim run (M77: a switch's off path, e.g. --node --set fatigueOn=0); never with --update
const SETS = (() => { const i = process.argv.indexOf('--set'), o = {}; if (i < 0) return null; for (const kv of (process.argv[i + 1] || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); o[k] = isNaN(+v) ? v : +v; } return o; })();
if (SETS && UPDATE) { console.log('--set is for checks only: the baseline is written from the defaults.'); process.exit(1); }

const SCRIPT = async () => {
  const D = window.__demo, out = [];
  window.__reseed();
  const snap = tag => { const b = D.ballBody.translation(), p = D.playerBody.translation(); out.push(tag + ' ball ' + [b.x, b.y, b.z].map(n => n.toFixed(6)) + ' player ' + [p.x, p.y, p.z].map(n => n.toFixed(6)) + ' ctl ' + D.ctl.state + ' score ' + D.score.makes + '/' + D.score.att + ' mate ' + D.mate.x.toFixed(5) + ',' + D.mate.z.toFixed(5)); };
  const pos = () => D.playerBody.translation(), DEF_GUARD = D.P.defGuard;
  if (D.defSetOn) D.defSetOn(false, true);   // the original script runs without the defender; the defender has its own section at the end
  D.sim(90, 0, 0); snap('idle');
  // walk to the ball until held
  for (let i = 0; i < 300 && D.ctl.state === 'free'; i++) { const b = D.ballBody.translation(), p = pos(); const yaw = D.camYaw(); const dx = b.x - p.x, dz = b.z - p.z; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; D.sim(1, x / l, y / l); }
  snap('pickup');
  D.sim(240, 1, 0.3); snap('dribble right');
  D.sim(240, -0.6, -1); snap('dribble back');
  D.sim(60, 0, 0); snap('stop');
  D.sim(1, 0, 0, { pass: true }); D.sim(300, 0, 0); snap('chest pass');
  if (D.ctl.state === 'mate') { D.sim(1, 0, 0, { pass: true }); D.sim(300, 0, 0); snap('called back'); }
  D.sim(200, 0.5, 0.5); snap('after');
  D.sim(1, 0, 0, { bounce: true }); D.sim(300, 0, 0); snap('bounce pass');
  D.sim(1, 0, 0, { pass: true }); D.sim(300, 0, 0); snap('call 2');
  D.sim(1, 0, 0, { lob: true }); D.sim(300, 0, 0); snap('lob');
  D.recallBall(); D.sim(300, 0, 0); snap('recall');
  D.sim(1, 0, 0, { shoot: true }); D.sim(400, 0, 0); snap('F shot');
  D.recallBall(); D.sim(200, 0, 0); snap('recall 2');
  D.stickShot.held = true; D.sim(1, 0, 0, { stickShot: true }); D.sim(55, 0, 0); D.stickShot.held = false; D.sim(400, 0, 0); snap('stick shot');
  D.P.shotMode = 'split'; D.recallBall(); D.sim(200, 0, 0);
  D.pl.jumpBuf = 0.12; D.sim(10, 0, 0); D.stickShot.held = true; D.sim(1, 0, 0, { stickShot: true }); D.sim(50, 0, 0); D.stickShot.held = false; D.sim(400, 0, 0); snap('split shot');
  D.P.shotMode = 'stick';
  D.recallBall(); D.sim(200, 0, 0); D.knockLoose({ x: 2, y: 1, z: 0.5 }, 'test'); D.sim(200, 0, 0); snap('poke');
  for (const s of [{ x: 8, z: 0 }, { x: 10, z: 3 }, { x: 6, z: -4 }, { x: -9, z: 1 }, { x: 12.2, z: 0.4 }]) { D.testShot(s); D.sim(500, 0, 0); snap('test shot ' + s.x + ',' + s.z); }
  D.placeBall(1.8, 1.2); D.sim(400, 0, 0); snap('drop test');
  // DEFENDER: guarding, a contested shot, a block, a dodged and a landed poke, guarding the teammate
  const snapD = tag => { const t = D.defBody.translation(); snap(tag); out[out.length - 1] += ' def ' + [t.x, t.y, t.z].map(n => n.toFixed(6)); };
  const stick = (wx, wz) => { const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const green = () => { D.stickShot.held = true; D.sim(1, 0, 0, { stickShot: true }); D.sim(55, 0, 0); D.stickShot.held = false; D.sim(400, 0, 0); };
  D.defSetOn(true); D.recallBall(); D.sim(240, 0, 0); snapD('defender guards');
  green(); snapD('contested shot');
  D.P.defGuard = 1.0; D.recallBall(); D.sim(240, 0, 0); green(); snapD('blocked shot'); D.P.defGuard = DEF_GUARD;
  D.recallBall(); D.sim(240, 0, 0);
  const H = D.hoopFor(pos().x); let st = stick(H.x - pos().x, H.z - pos().z); D.sim(240, st[0], st[1]); snapD('drive into defender (poked)');
  D.recallBall(); D.sim(240, 0, 0); st = stick(0, 1); D.sim(240, st[0], st[1]); snapD('dribble sideways');
  D.sim(120, 0, 0); st = stick(D.mate.x - pos().x, D.mate.z - pos().z); D.sim(1, st[0], st[1], { pass: true }); D.sim(300, 0, 0); snapD('pass to teammate');
  // STANCE: jog, sprint (R2) and back to a jog, then the protect stance (L2) shielding the dribble from the defender
  if (D.stance) {
    const snapS = tag => { snapD(tag); out[out.length - 1] += ' stance ' + D.stance.mode + ' speed ' + Math.hypot(D.pl.vx, D.pl.vz).toFixed(4) + ' yaw ' + D.pl.yaw.toFixed(4); };
    D.defSetOn(false, true); D.recallBall(); D.sim(240, 0, 0);
    st = stick(-1, 0); D.sim(120, st[0], st[1]); snapS('jog');
    D.sim(120, st[0], st[1], null, { sprint: true }); snapS('sprint');
    st = stick(0, 1); D.sim(30, st[0], st[1], null, { sprint: true }); snapS('sprint cut');
    D.sim(60, st[0], st[1]); snapS('back to jog');
    D.sim(120, 0, 0);
    D.defSetOn(true); D.recallBall(); D.sim(240, 0, 0); D.sim(30, 0.3, 0);
    D.sim(120, 0, 0, null, { protect: true }); snapS('protect');
    const dp = D.defBody.translation(), pp = pos(); st = stick(dp.x - pp.x, dp.z - pp.z);
    D.sim(240, st[0], st[1], null, { protect: true }); snapS('protect backing in');
    D.sim(60, 0, 0); snapS('protect released');
    // SQUARE STANCE AND MOVES: guarded, slide across the basket line and back (a plant), backpedal until the hips open,
    // then every dribble move, and a flick read for each direction
    if (D.requestMove) {
      const snapM = tag => { snapS(tag); out[out.length - 1] += ' hand ' + D.stance.hand + ' def stance ' + D.def.stance; };
      D.recallBall(); D.sim(240, 0, 0); snapM('square');
      const Hs = D.hoopFor(pos().x), bx = Hs.x - pos().x, bz = Hs.z - pos().z, bl = Math.hypot(bx, bz);
      st = stick(-bz / bl, bx / bl); D.sim(120, st[0], st[1]); snapM('slide');
      st = stick(bz / bl, -bx / bl); D.sim(120, st[0], st[1]); snapM('slide back (plant)');
      st = stick(-bx, -bz); D.sim(90, st[0], st[1]); snapM('backpedal, hips open');
      D.sim(60, 0, 0); if (D.ctl.state === 'free') { D.recallBall(); D.sim(120, 0, 0); }
      st = stick(-bz / bl, bx / bl); D.sim(60, st[0], st[1]);
      for (const m of ['cross', 'legs', 'behind', 'inout', 'hesi']) { D.requestMove(m, 'regression'); for (let n = 0; n < 240 && D.ctl.move; n++) D.sim(1, st[0], st[1]); snapM('move ' + m); D.sim(30, st[0], st[1]); }
      const fl = []; for (let a = 0; a < 360; a += 45) { const f = D.flickMove(Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)); fl.push(a + ':' + f.type); }
      out.push('flicks ' + fl.join(' '));
      // off the ball: no stance without L2, the defensive stance with it
      D.knockLoose({ x: 0, y: 0.5, z: 0 }, 'regression'); D.sim(30, 0, 0);
      st = stick(1, 0); D.sim(60, st[0], st[1]); snapM('off ball, no L2');
      D.sim(120, st[0], st[1], null, { protect: true }); snapM('off ball, L2 defensive stance');
      // YOUR DEFENCE: give the teammate the ball, raise the arm, then chase and poke left and right
      if (D.pdefInput) {
        D.defSetOn(false, true); D.recallBall(); D.sim(120, 0, 0);
        { const q = pos(), mx = Math.max(-9, Math.min(9, q.x + (q.x > 0 ? -2.5 : 2.5))); Object.assign(D.mate, { x: mx, z: q.z, px: mx, pz: q.z, wx: mx, wz: q.z, wait: 2 }); }
        D.mateGive(); D.sim(60, 0, 0);
        D.pdefInput({ x: 0, y: 1, m: 1 }); D.sim(10, 0, 0); const armWas = D.pdef.armUp; D.pdefInput({ x: 0, y: 0, m: 0 }); snapM('teammate has it, arm up ' + armWas);
        let n = 0;
        for (let i = 0; i < 3000 && n < 10 && D.ctl.state === 'mate'; i++) {
          const dx = D.mate.x - pos().x, dz = D.mate.z - pos().z, d = Math.hypot(dx, dz);
          st = d > 0.7 ? stick(dx, dz) : [0, 0]; D.sim(1, st[0], st[1], null, { protect: true });
          if (d < 1.0 && D.pdef.pokeCd <= 0) { D.pdefInput({ x: n % 2 ? -1 : 1, y: 0, m: 1 }); D.pdefInput({ x: 0, y: 0, m: 0 }); n++; }
        }
        D.sim(60, 0, 0); snapM('pokes ' + n);
        // timing: a poke landing inside the catch window steals; one on a settled ball does not
        const pokeAt = () => { const q = pos(), yaw = D.pl.yaw, mx = q.x + Math.sin(yaw) * 1.0, mz = q.z + Math.cos(yaw) * 1.0; Object.assign(D.mate, { x: mx, z: mz, px: mx, pz: mz, wx: mx, wz: mz, vx: 0, vz: 0, wait: 5, yaw: yaw + Math.PI, pyaw: yaw + Math.PI }); };
        D.recallBall(); D.sim(60, 0, 0); pokeAt(); D.mateGive(); D.sim(1, 0, 0); D.pdefInput({ x: 1, y: 0, m: 1 }); D.pdefInput({ x: 0, y: 0, m: 0 }); D.sim(60, 0, 0); snapM('poke at the catch');
        D.recallBall(); D.sim(120, 0, 0); pokeAt(); D.mateGive(); D.sim(80, 0, 0); D.pdefInput({ x: -1, y: 0, m: 1 }); D.pdefInput({ x: 0, y: 0, m: 0 }); D.sim(60, 0, 0); snapM('poke on a settled ball');
      }
    }
  }
  // FINISHES: a sprinting dunk (R2), a driving layup (no R2), a dunk short on reach, and a contested dunk
  if (D.finishFor) {
    const Hf = D.HOOPS[0], JS = D.P.jumpSpeed;
    const drive = (tag, sprint, at, setup) => {
      D.defSetOn(false, true);
      D.playerBody.setTranslation({ x: Hf.x - 6, y: 1.0, z: 0.3 }, true); D.pl.vx = D.pl.vz = 0; D.recallBall(); D.sim(120, 0, 0);
      for (let i = 0; i < 480 && D.ctl.state === 'free'; i++) D.sim(1, 0, 0);   // the recall has landed
      let fired = false;
      for (let i = 0; i < 400; i++) {
        const p = pos(), s2 = stick(Hf.x - p.x, Hf.z - p.z);
        if (!fired && Math.hypot(Hf.x - p.x, Hf.z - p.z) < at && D.pl.grounded && D.ctl.state !== 'free') { if (setup) setup(); D.stickShot.held = true; D.sim(1, s2[0], s2[1], { stickShot: true }, { sprint }); D.stickShot.held = false; fired = true; continue; }
        D.sim(1, fired ? 0 : s2[0], fired ? 0 : s2[1], null, { sprint });
        if (fired && D.ctl.state === 'free' && D.pl.grounded) break;
      }
      D.sim(240, 0, 0); snapD(tag);
    };
    drive('dunk', true, 2.4);
    drive('layup', false, 2.6);
    D.P.jumpSpeed = 3.4; drive('short dunk', true, 2.4); D.P.jumpSpeed = JS;
    drive('contested dunk', true, 2.4, () => { D.defSetOn(true, true); D.defBody.setTranslation({ x: Hf.x - 0.9, y: 1.0, z: 0.1 }, true); D.defBody.setNextKinematicTranslation({ x: Hf.x - 0.9, y: 1.0, z: 0.1 }); });
    D.defSetOn(false, true);
  }
  // CONTROLLER: the same pad input the browser reads each frame, applied through applyControl (src/control.js): walk with
  // the left stick, a right stick shot held for the green, a chest pass on Square and the double-tap recall
  if (D.control) {
    const N = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, rs: { x: 0, y: 0, m: 0 } };
    D.defSetOn(false, true); D.recallBall(); D.sim(240, 0, 0);
    D.control(60, { ...N, x: 0.6, y: 0.4 }); snap('controller walk');
    D.control(1, N); D.control(58, { ...N, rs: { x: 0, y: 1, m: 1 } }); D.control(400, N); snap('controller stick shot');
    D.recallBall(); D.sim(240, 0, 0);
    D.control(1, { ...N, pass: true }); D.control(300, N); snap('controller chest pass');
    D.control(1, { ...N, pass: true }); D.control(10, N); D.control(1, { ...N, pass: true }); D.control(300, N); snap('controller double tap recall');
  }
  // RULES (src/rules.js): half court 1v1 from the check ball: a shot, a quick (early) shot the defender can rebound, the
  // ball handler stepping over the half-court line, a shot clock violation; then full court: the inbound and the final horn
  if (D.rulesStart) {
    if (D.P.catchPivot !== undefined) D.P.catchPivot = false;   // these walk scripts start a dribble with the stick from a restart or catch; catch rules have their own block below
    const N = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, rs: { x: 0, y: 0, m: 0 } };
    const snapR = tag => { snapD(tag); const R = D.rules; out[out.length - 1] += ' rules ' + R.mode + ' ' + R.phase + ' poss ' + R.poss + ' shot ' + R.shot.toFixed(3) + ' game ' + R.game.toFixed(3) + ' pts ' + R.box.home.pts + '-' + R.box.away.pts + ' box ' + JSON.stringify(R.box.home); };
    const shoot = steps => { D.control(1, N); D.control(steps, { ...N, rs: { x: 0, y: 1, m: 1 } }); D.control(400, N); };
    D.mateSetOn(false, true); D.defSetOn(true, true); D.P.oppBot = false; D.P.rulesMode = 'half'; D.P.gameMinutes = 2; D.rulesStart(); snapR('half court check ball');
    shoot(58); snapR('rules: shot from the top');
    D.sim(200, 0, 0); snapR('rules: restart');
    shoot(20); D.sim(240, 0, 0); snapR('rules: early shot and the rebound');
    st = stick(-1, 0); D.sim(400, st[0], st[1], null, { protect: true }); snapR('rules: over the half-court line');
    D.sim(200, 0, 0); D.rules.shot = 1; D.sim(240, 0, 0); snapR('rules: shot clock violation');
    D.P.rulesMode = 'full'; D.rulesStart(); snapR('full court inbound');
    D.rules.game = 0.5; D.sim(240, 0, 0); snapR('rules: final horn');
    D.P.rulesMode = 'off'; D.P.gameMinutes = 10; D.rulesStart(); D.mateSetOn(true, true); D.defSetOn(false, true);
  }
  // FOULS AND FREE THROWS (src/fouls.js): a charge into a set defender, a dunk on a defender standing in the restricted
  // area (shooting foul, then two free throws: one green, one early), and slow dribbles into the defender's pokes
  // (reach-ins) until the bonus gives two more free throws and the defender fouls out
  if (D.rules && D.rules.pf) {
    const N = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, rs: { x: 0, y: 0, m: 0 } };
    const R = D.rules, snapF = tag => { snapD(tag); out[out.length - 1] += ' rules ' + R.phase + ' pts ' + R.box.home.pts + '-' + R.box.away.pts + ' pf ' + JSON.stringify(R.pf) + ' box ' + JSON.stringify(R.box.home) + ' away ' + JSON.stringify(R.box.away); };
    const shoot = steps => { D.control(1, N); D.control(steps, { ...N, rs: { x: 0, y: 1, m: 1 } }); D.control(400, N); };
    const Hf = D.HOOPS[0], place = (x, z) => { const y = pos().y; D.playerBody.setTranslation({ x, y, z }, true); D.playerBody.setNextKinematicTranslation({ x, y, z }); };
    D.mateSetOn(false, true); D.defSetOn(true, true); D.P.rulesMode = 'half'; D.P.gameMinutes = 4; D.rulesStart(); D.sim(120, 0, 0);
    const reachIns = (n, tag) => { for (let k = 0; k < 12 && (R.pf.def || 0) < n && R.phase !== 'ft'; k++) { st = stick(Hf.x - pos().x, 1.5 - pos().z); D.sim(120, st[0] * 0.5, st[1] * 0.5); if (R.phase === 'dead') D.sim(150, 0, 0); } snapF(tag); };
    const RH = D.P.reachInHand, PC = D.P.pickupCrowd; D.P.reachInHand = 0.6; D.P.pickupCrowd = -0.01;   // a wide hand: most pokes on this slow dribble land on it (no forced pick-ups here)
    reachIns(5, 'fouls: slow dribbles into pokes, reach-ins into the bonus');
    D.sim(200, 0, 0); shoot(58); snapF('fouls: bonus free throw 1 (green)');
    D.sim(200, 0, 0); shoot(30); snapF('fouls: bonus free throw 2 (early)');
    D.sim(200, 0, 0); reachIns(6, 'fouls: sixth foul, the defender fouls out');
    D.sim(200, 0, 0); shoot(58); D.sim(200, 0, 0); shoot(58); D.sim(200, 0, 0); snapF('fouls: two more free throws');
    D.P.reachInHand = RH;
    const DT = D.P.dribbleTouch; D.P.dribbleTouch = 0;   // M153: the charge itself; with it on the ball meets him before the bodies do, and is loose
    st = stick(Hf.x - pos().x, Hf.z - pos().z); D.sim(150, st[0], st[1], null, { sprint: true }); snapF('fouls: sprint into the set defender (charge)'); D.P.dribbleTouch = DT;
    D.sim(200, 0, 0);
    const SP = D.P.defSpeed, DJ = D.P.defJumps; D.P.defSpeed = 0; D.P.defJumps = 'never';
    place(Hf.x - 5.5, 0.3); D.defBody.setTranslation({ x: Hf.x - 0.9, y: 1.0, z: 0.25 }, true); D.defBody.setNextKinematicTranslation({ x: Hf.x - 0.9, y: 1.0, z: 0.25 }); D.sim(30, 0, 0);
    let fired = false;
    for (let i = 0; i < 400; i++) {
      const p = pos(), s2 = stick(Hf.x - p.x, Hf.z - p.z);
      if (!fired && Math.hypot(Hf.x - p.x, Hf.z - p.z) < 2.4 && D.pl.grounded && D.ctl.state !== 'free') { D.stickShot.held = true; D.sim(1, s2[0], s2[1], { stickShot: true }, { sprint: true }); D.stickShot.held = false; fired = true; continue; }
      D.sim(1, fired ? 0 : s2[0], fired ? 0 : s2[1], null, { sprint: true });
      if (fired && D.ctl.state === 'free' && D.pl.grounded) break;
    }
    D.sim(60, 0, 0); D.P.defSpeed = SP; D.P.defJumps = DJ; snapF('fouls: dunk on a defender in the restricted area (shooting foul)');
    D.sim(200, 0, 0); shoot(58); D.sim(200, 0, 0); if (R.phase === 'ft') shoot(58); D.sim(200, 0, 0); snapF('fouls: and-one or two free throws');
    D.P.pickupCrowd = PC;
    D.P.rulesMode = 'off'; D.P.gameMinutes = 10; D.rulesStart(); D.mateSetOn(true, true); D.defSetOn(false, true);
  }
  // DEAD DRIBBLE (src/handling.js, src/player.js, src/rules.js): half court 1v1 against a defender standing still.
  // Dribble, jump stop (the dribble is picked up: dead, both feet down), the stick only steps round the pivot foot (src/pivot.js) and never dribbles again, the defender
  // steps up and the closely-guarded count runs out (5 seconds); a jump holding the ball that comes down with it
  // (travelling); a dribble walked into the defender, bouncing at its feet (a forced pick-up)
  if (D.rules && D.P.deadDribble !== undefined) {
    const R = D.rules, hz = D.P.hz || 120;
    const snapX = tag => { snapD(tag); const c = D.ctl; out[out.length - 1] += ' rules ' + R.phase + ' dead ' + !!c.dead + ' pivot ' + (c.pivot ? (c.pivot.foot > 0 ? 'right foot ' : c.pivot.foot < 0 ? 'left foot ' : 'either foot ') + c.pivot.x.toFixed(4) + ',' + c.pivot.z.toFixed(4) : '-') + ' close ' + R.closeT.toFixed(3) + ' tov ' + R.box.home.tov + ' viol ' + R.box.home.tovViol + ' forced ' + R.box.home.forced; };
    const putDef = (x, z) => { const y = D.defBody.translation().y; D.defBody.setTranslation({ x, y, z }, true); D.defBody.setNextKinematicTranslation({ x, y, z }); };
    const SP = D.P.defSpeed, DJ = D.P.defJumps; D.P.defSpeed = 0; D.P.defJumps = 'never';
    D.mateSetOn(false, true); D.defSetOn(true, true); D.P.oppBot = false; D.P.rulesMode = 'half'; D.P.gameMinutes = 4; D.rulesStart(); D.sim(30, 0, 0);
    putDef(9, 0); D.sim(10, 0, 0);
    st = stick(0, 1); D.sim(80, st[0], st[1]); D.pl.jumpBuf = 0.12; D.sim(150, 0, 0); snapX('dead dribble: jump stop picks it up');
    st = stick(0, 1); D.sim(120, st[0], st[1]); snapX('dead dribble: the stick only pivots');
    { const p = pos(); putDef(p.x + 1.2, p.z); } D.sim(Math.ceil(5.3 * hz), 0, 0); snapX('dead dribble: closely guarded 5 seconds');
    D.sim(200, 0, 0); putDef(9, 0); D.sim(10, 0, 0); D.pl.jumpBuf = 0.12; D.sim(120, 0, 0); snapX('dead dribble: travelling (came down with the ball)');
    const PK = D.P.defPokeReach; D.P.defPokeReach = 0;   // no pokes: the bounce at its feet is what stops the dribble
    D.sim(200, 0, 0); { const p = pos(); putDef(p.x + 1.0, p.z); }
    for (let i = 0; i < 360 && R.box.home.forced === 0 && D.ctl.state !== 'free'; i++) { const p = pos(), t = D.defBody.translation(); st = stick(t.x - p.x, t.z - p.z); D.sim(1, st[0] * 0.4, st[1] * 0.4); }
    D.sim(20, 0, 0); snapX('dead dribble: dribble into the defender, forced pick-up');
    // OUT OF BOUNDS IN THE AIR: a player is where they last touched the floor until they land. Sprint at the sideline
    // without the ball, jump just inside it and catch the ball over the line: a shot let go before the landing is a
    // save; coming down out there with the ball is out
    const CZ = 7.5, place = (x, z) => { const y = pos().y; D.playerBody.setTranslation({ x, y, z }, true); D.playerBody.setNextKinematicTranslation({ x, y, z }); };
    const overLine = (save, tag) => {
      D.rulesStart(); D.sim(30, 0, 0); putDef(9, -5); place(8, CZ - 4); D.sim(10, 0, 0);
      D.knockLoose({ x: 0, y: 0, z: 0 }, 'test: drop'); D.ballBody.setTranslation({ x: 11, y: 0.2, z: -2 }, true); D.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
      let jumped = false, air = false, caught = false, released = false, overZ = 0, n = 0, outAtCatch = null;
      for (; n < 600; n++) {
        const p = pos();
        if (!jumped && D.pl.grounded && p.z > CZ - 0.6) { D.pl.jumpBuf = 0.12; jumped = true; }
        if (jumped && !D.pl.grounded) { air = true; overZ = Math.max(overZ, p.z); }
        if (air && outAtCatch === null && !D.pl.grounded && p.z > CZ + 0.05) {
          D.ctl.cooldown = 0; D.ballBody.setTranslation(D.anchor('hold'), true); D.ballBody.setLinvel({ x: D.pl.vx, y: D.pl.vy, z: D.pl.vz }, true);
          D.sim(1, 0, 0); caught = D.ctl.state === 'held'; outAtCatch = R.phase; continue;
        }
        if (save && caught && !released && !D.pl.grounded) { D.stickShot.held = true; D.sim(1, 0, 0, { stickShot: true }); D.sim(12, 0, 0); D.stickShot.held = false; released = true; continue; }
        if (air && D.pl.grounded) break;
        st = stick(0, 1); D.sim(1, jumped ? 0 : st[0], jumped ? 0 : st[1], null, { sprint: !jumped });
      }
      D.sim(30, 0, 0);
      snapX(tag + ': in the air to z ' + overZ.toFixed(2) + ' (the line at ' + CZ + '), ' + (caught ? 'caught over the line (' + outAtCatch + ')' : 'NOT CAUGHT') + ', ' + (R.box.home.tovOut > 0 ? 'called out' : 'not out'));
    };
    overLine(true, 'out of bounds: caught in the air over the line, shot before landing (a save)');
    overLine(false, 'out of bounds: caught in the air over the line, came down with it');
    D.P.defPokeReach = PK; D.P.defSpeed = SP; D.P.defJumps = DJ; D.P.rulesMode = 'off'; D.P.gameMinutes = 10; D.rulesStart(); D.mateSetOn(true, true); D.defSetOn(false, true);
  }
  // TEAMMATE PASS TO A RUNNER: sprint (and jog) away, across and toward the teammate, call for it, and the pass must
  // meet you on the run (a sprint away used to land short, the pass guessing a flight time it could not make)
  if (D.mateGive && D.mateSetOn) {
    D.mateSetOn(true, true); D.defSetOn(false, true);
    const runs = [[0, 1, true], [1, 0, true], [-0.7, -0.7, true], [0, 1, false], [-1, 0.3, true]];
    for (const [sx, sy, sprint] of runs) {
      D.recallBall(); D.sim(60, 0, 0);
      D.playerBody.setTranslation({ x: -6, y: D.playerBody.translation().y, z: 0 }, true);
      Object.assign(D.mate, { x: 0, z: 4, px: 0, pz: 4, wx: 0, wz: 4, wait: 50, vx: 0, vz: 0 });
      D.mateGive(); D.sim(30, 0, 0);
      D.sim(45, sx, sy, null, { sprint }); D.sim(1, sx, sy, { pass: true }, { sprint });
      let n = 0; while (n < 360 && D.ctl.state !== 'held' && D.ctl.state !== 'dribble') { D.sim(1, sx, sy, null, { sprint }); n++; }
      snap('pass to a ' + (sprint ? 'sprint' : 'jog') + ' (stick ' + sx + ',' + sy + '): ' + (n < 360 ? 'caught after ' + n + ' steps' : 'NOT CAUGHT'));
    }
    D.recallBall(); D.sim(60, 0, 0);
  }
  // REACH FOR THE BALL (src/reach.js): a ball dropping onto your head is caught by the hands standing, and higher
  // up when you jump for it, instead of bouncing off the head. The teammate's hands do the same over its head.
  if (D.reaches) {
    D.mateSetOn(false, true); D.defSetOn(false, true);
    for (const jump of [false, true]) {
      D.recallBall(); D.sim(60, 0, 0); D.knockLoose({ x: 0, y: 0, z: 0 }, 'test: reach'); D.ctl.cooldown = 0;
      const p = pos(); D.ballBody.setTranslation({ x: p.x + 0.1, y: 4.5, z: p.z }, true); D.ballBody.setLinvel({ x: 0, y: -1, z: 0 }, true); D.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
      let n = 0, y = 0; while (n < 240 && D.ctl.state === 'free') { if (jump && n === 20) D.pl.jumpBuf = 0.12; D.sim(1, 0, 0); n++; y = D.ballBody.translation().y; }
      snap('ball onto your head, ' + (jump ? 'jumping' : 'standing') + ': ' + (D.ctl.state === 'held' ? 'caught ' + y.toFixed(2) + ' m high after ' + n + ' steps' : 'NOT CAUGHT'));
    }
    D.mateSetOn(true, true); D.recallBall(); D.sim(60, 0, 0); D.knockLoose({ x: 0, y: 0, z: 0 }, 'test: reach'); D.mate.cooldown = 0;
    Object.assign(D.mate, { x: 3, z: 3, px: 3, pz: 3, wx: 3, wz: 3, wait: 50, vx: 0, vz: 0 });
    D.ballBody.setTranslation({ x: 3.1, y: 4.5, z: 3 }, true); D.ballBody.setLinvel({ x: 0, y: -1, z: 0 }, true);
    let m = 0; while (m < 240 && D.ctl.state === 'free') { D.sim(1, 0, 0); m++; }
    snap('ball onto the teammate\'s head: ' + (D.ctl.state === 'mate' ? 'caught after ' + m + ' steps' : 'NOT CAUGHT'));
    D.recallBall(); D.sim(60, 0, 0);
    // REBOUND JUMP ASSIST: a ball coming down 2 m to your side. Jumping with the stick let go leans the take-off toward
    // it and catches it; with the assist off, or the stick pushed the other way, the jump goes straight up and misses.
    if (D.P.reboundAssist !== undefined) {
      D.mateSetOn(false, true);
      const A0 = D.P.reboundAssist;
      for (const [assist, sx, tag] of [[1, 0, 'stick let go'], [0, 0, 'assist off'], [1, -1, 'stick away']]) {
        D.P.reboundAssist = assist; D.recallBall(); D.sim(60, 0, 0); D.knockLoose({ x: 0, y: 0, z: 0 }, 'test: rebound jump'); D.ctl.cooldown = 0;
        const p = pos(), yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
        D.ballBody.setTranslation({ x: p.x + rx * 2, y: 4, z: p.z + rz * 2 }, true); D.ballBody.setLinvel({ x: -rx * 0.4, y: 0.5, z: -rz * 0.4 }, true); D.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
        D.sim(28, 0, 0); D.pl.jumpBuf = 0.12;
        let n = 0, air = false; while (n < 200 && D.ctl.state === 'free') { D.sim(1, sx, 0); n++; air = !D.pl.grounded; }
        snap('rebound jump to the side, ' + tag + ': ' + (D.ctl.state === 'held' && air ? 'caught in the air ' + D.ballBody.translation().y.toFixed(2) + ' m high' : D.ctl.state === 'held' ? 'picked up off the floor' : 'missed, still loose'));
      }
      D.P.reboundAssist = A0; D.mateSetOn(true, true); D.recallBall(); D.sim(240, 0, 0);
    }
  }
  // AUTOMATIC HAND CHANGES: how you move picks how the ball changes hands (autoMoves). Turning around in the open goes
  // through the legs, a sprint cut goes behind the back, turning your back square to a close defender is a body turn,
  // and the ball handling rating changes the speed kept and how long a poke needs while a crossover is out in front.
  if (D.P.autoMoves !== undefined) {
    const snapH = tag => { snap(tag); out[out.length - 1] += ' hand ' + D.stance.hand + ' move ' + (D.ctl.move ? D.ctl.move.type : '-') + ' stance ' + D.stance.mode; };
    const stk = (wx, wz) => { const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    // turn back on yourself 160°, toward the empty hand side of where you face
    const back = () => { const y = D.pl.yaw, h = D.stance.hand, c = Math.cos(160 * Math.PI / 180), s2 = Math.sin(160 * Math.PI / 180); return stk(Math.sin(y) * c + Math.cos(y) * h * s2, Math.cos(y) * c - Math.sin(y) * h * s2); };
    D.mateSetOn(false, true); D.defSetOn(false, true);
    D.playerBody.setTranslation({ x: 0, y: D.playerBody.translation().y, z: 0 }, true);
    D.recallBall(); D.sim(120, 0, 0);
    let st = stk(1, 0); D.sim(150, st[0], st[1]); snapH('auto: jogging');
    st = back(); D.sim(100, st[0], st[1]); snapH('auto: turn around in the open');
    D.sim(60, st[0], st[1]); snapH('auto: after the turn');
    st = stk(0, 1); D.sim(120, st[0], st[1], null, { sprint: true });
    const y0 = D.pl.yaw, h0 = D.stance.hand, cut = 50 * Math.PI / 180;   // a 50° cut toward the empty hand at a sprint
    st = stk(Math.sin(y0) * Math.cos(cut) + Math.cos(y0) * h0 * Math.sin(cut), Math.cos(y0) * Math.cos(cut) - Math.sin(y0) * h0 * Math.sin(cut));
    D.sim(90, st[0], st[1], null, { sprint: true }); snapH('auto: sprint cut');
    D.sim(60, 0, 0);
    // square to a close defender: turn your back toward the empty hand side
    D.playerBody.setTranslation({ x: -4, y: D.playerBody.translation().y, z: 1 }, true); D.recallBall(); D.defSetOn(true, true); D.sim(240, 0, 0); snapH('auto: guarded');
    st = back(); D.sim(80, st[0], st[1]); snapH('auto: turn your back on the defender');
    D.sim(60, 0, 0);
    // a front crossover square to the defender at handling 30, 99 and 75: speed kept and poke time
    const REACH = D.P.defPokeReach; D.P.defPokeReach = 1.05;   // a long reach so the crossover in front is in it
    for (const r of [30, 99, 75]) {
      D.P.rateHandle = r;
      D.playerBody.setTranslation({ x: -4, y: D.playerBody.translation().y, z: 1 }, true); D.recallBall(); D.defSetOn(true, true); D.sim(240, 0, 0);
      const y = D.pl.yaw, h = D.stance.hand; st = stk(-Math.cos(y) * -h, Math.sin(y) * -h);   // straight across to the empty hand side
      D.sim(70, st[0], st[1]); snapH('auto: crossover at handling ' + r);
      D.sim(60, 0, 0);
    }
    D.P.defPokeReach = REACH;
    D.defSetOn(false, true); D.mateSetOn(true, true); D.recallBall(); D.sim(60, 0, 0);
  }
  // ALLEY-OOPS (src/oop.js): R1 off the ball calls for the lob, you sprint at the rim and jump for it. R2 at the catch
  // dunks it, the shot stick lays it in; a jump far too early comes up empty, and a short player's dunk is short.
  if (D.P.oopOn !== undefined) {
    const Hf = D.HOOPS[0], stk = (wx, wz) => { const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    const oop = (tag, early, r2, layin, setup) => {
      D.mateSetOn(true, true); D.defSetOn(false, true); D.recallBall(); D.sim(60, 0, 0);
      D.playerBody.setTranslation({ x: Hf.x - 7, y: D.playerBody.translation().y, z: 2.5 }, true); D.pl.vx = D.pl.vz = 0;
      Object.assign(D.mate, { x: Hf.x - 6, z: -4, px: Hf.x - 6, pz: -4, wx: Hf.x - 6, wz: -4, wait: 50, vx: 0, vz: 0 });
      if (setup) setup();
      D.mateGive(); D.sim(30, 0, 0);
      let s = stk(Hf.x - pos().x, Hf.z - pos().z); D.sim(30, s[0], s[1], null, { sprint: true }); D.sim(1, s[0], s[1], { lob: true }, { sprint: true });
      let jumped = false, since = -1, n = 0;
      for (; n < 600; n++) {
        const p = pos(), inc = D.ctl.incoming; s = stk(Hf.x - p.x, Hf.z - p.z);
        if (since >= 0) since++; else if (inc && inc.oop) since = 0;
        if (!jumped && inc && inc.oop && D.pl.grounded && inc.oop.at - inc.t - since / D.P.hz - early <= 0.4) { D.pl.jumpBuf = 0.12; jumped = true; }
        if (layin && jumped) D.stickShot.held = true;
        D.sim(1, jumped ? 0 : s[0], jumped ? 0 : s[1], null, { sprint: r2 });
        if (jumped && D.pl.grounded && !D.ctl.pending && n > 10 && D.ctl.state !== 'held') break;
      }
      D.stickShot.held = false; D.sim(240, 0, 0); snap('oop: ' + tag);
    };
    oop('dunk on time', 0, true, false);
    oop('lay-in on time', 0, false, true);
    oop('jumped far too early', 0.25, true, false);
    const JS = D.P.jumpSpeed; oop('short player dunk', 0, true, false, () => { D.P.jumpSpeed = 3.6; }); D.P.jumpSpeed = JS;
    D.recallBall(); D.sim(60, 0, 0);
  }
  // BOTH TEAMS PLAY (src/players.js): half court 1v1, a bot for each team, each on its own body the whole game. Steals
  // and defensive rebounds keep the ball live: the player who wins it attacks from where they are, no swap, no restart.
  if (D.players && D.play) {
    const N = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, rs: { x: 0, y: 0, m: 0 } };
    const snapP = tag => { const R = D.rules, ps = D.players.map(p => { const t = p.body.translation(); return p.id + ' ' + p.role + ' ' + [t.x, t.z].map(n => n.toFixed(5)); }).join(' | ');
      out.push(tag + ' ball ' + ['x', 'y', 'z'].map(k => D.ballBody.translation()[k].toFixed(5)) + ' ctl ' + D.ctl.state + ' ' + ps + ' rules ' + R.phase + ' poss ' + R.poss + ' pts ' + R.box.home.pts + '-' + R.box.away.pts + ' home ' + JSON.stringify(R.box.home) + ' away ' + JSON.stringify(R.box.away)); };
    const H1 = D.H1, ctrl0 = H1.ctrl;
    D.mateSetOn(false, true); D.defSetOn(true, true); D.P.oppBot = true; D.P.rulesMode = 'half'; D.P.gameMinutes = 2;
    H1.ctrl = 'bot'; H1.bot = new D.Bot({ name: 'Home bot' }); H1.botDefends = true; D.A1.botDefends = true;
    D.rulesStart(); snapP('both teams: tip-off');
    for (let s = 1; s <= 8; s++) { D.play(600, N); snapP('both teams: ' + (s * 5) + ' s'); }
    H1.ctrl = ctrl0; H1.bot = null; H1.botDefends = false; D.A1.botDefends = false;
    D.P.rulesMode = 'off'; D.P.gameMinutes = 10; D.P.oppBot = false; D.rulesStart(); D.mateSetOn(true, true); D.defSetOn(false, true);
    // 2v2 (src/players.js, src/help.js): a bot on all four players, half court. Passes are caught by full players who
    // play on from there, the off-ball defenders guard and help, and whoever wins a loose ball attacks.
    if (D.teamSizeSet) {
      for (const p of D.players) { p.ctrl0 = [p.ctrl, p.bot, p.botDefends]; p.ctrl = 'bot'; p.botDefends = true; }
      D.H1.bot = new D.Bot({ name: 'Home bot' });
      D.P.oppBot = true; D.P.rulesMode = 'half'; D.P.gameMinutes = 2; D.defSetOn(true, true); D.teamSizeSet(2);
      snapP('2v2: tip-off');
      for (let s = 1; s <= 8; s++) { D.play(600, N); snapP('2v2: ' + (s * 5) + ' s'); }
      for (const p of D.players) { [p.ctrl, p.bot, p.botDefends] = p.ctrl0; delete p.ctrl0; }
      D.P.rulesMode = 'off'; D.P.gameMinutes = 10; D.P.oppBot = false; D.teamSizeSet(1); D.mateSetOn(true, true); D.defSetOn(false, true);
    }
    // ONE BUILD ON BOTH ENDS: change your build mid-game (as the game menu does) and you defend at that size and jump
    if (D.rolesSwap) {
      const B = { plHeight: D.P.plHeight, plWingspan: D.P.plWingspan, jumpSpeed: D.P.jumpSpeed };
      D.P.rulesMode = 'half'; D.P.oppBot = true; D.mateSetOn(false, true); D.defSetOn(true, true); D.rulesStart();
      Object.assign(D.P, { plHeight: 2.21, plWingspan: 2.4, jumpSpeed: 5 });
      D.rolesSwap('away', true); const dh = [D.P.defHeight, D.P.defWingspan, D.P.defVertical];
      D.rolesSwap('home', true); out.push('build on defence: ' + dh.join(' ') + ', back on offence ' + D.P.plHeight + ' ' + D.P.plWingspan + ' ' + D.P.jumpSpeed);
      Object.assign(D.P, B); D.P.rulesMode = 'off'; D.P.oppBot = false; D.rulesStart(); D.mateSetOn(true, true); D.defSetOn(false, true);
    }
    // ONE SIZE IN EVERY ROLE (2v2): a tall build is as tall and long off the ball and helping as on the ball and guarding it
    // (off the ball and helping, a player used to be the 1.9 m reference body: they shrank when a teammate had the ball)
    if (D.bodySize && D.teamSizeSet) {
      const B = { plHeight: D.P.plHeight, plWingspan: D.P.plWingspan }, sz = p => { const s = D.bodySize(p); return p.role + ' ' + s.h + ' ' + s.ws; };
      Object.assign(D.P, { plHeight: 2.21, plWingspan: 2.4 });
      D.P.rulesMode = 'half'; D.P.oppBot = true; D.defSetOn(true, true); D.teamSizeSet(2);
      const r = [sz(D.H1)];
      D.bindFor(D.H2); const m = D.reachBody('mate'); r.push(sz(D.H1) + ' (reach body ' + m.h + ' ' + m.ws + ')');
      D.rolesSwap('away', true, D.A1); r.push(sz(D.H1));
      D.bindFor(D.A2); r.push(sz(D.H1));
      D.rolesSwap('home', true, D.H1); r.push(sz(D.H1));
      out.push('size in every role: ' + r.join(', ') + '; teammate ' + sz(D.H2) + ', red ' + sz(D.A1) + ' and ' + sz(D.A2));
      Object.assign(D.P, B); D.P.rulesMode = 'off'; D.P.oppBot = false; D.teamSizeSet(1); D.mateSetOn(true, true); D.defSetOn(false, true);
    }
  }
  return out.join('\n') + '\n---LOG---\n' + window.__log.text();
};
const norm = t => t.split('\n').map(l => l.replace(/^\s*[\d.]+s /, '')).filter(l => !/Physics engine ready|Page opened|Screen \d/.test(l)).join('\n');


// The same script, played by the headless sim in Node (sim/context.js): no browser, no drawing.
// It must give exactly the same lines as the browser, which is what shows the headless sim is the game.
async function runNode() {
  const { createContext } = require('../sim/context');
  const g = await createContext({ seed: 12345, settings: SETS });
  return norm(await g.run('(' + SCRIPT.toString() + ')()'));
}
async function runBrowser() {
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true });
  const got = norm(await page.evaluate(SCRIPT));
  await browser.close();
  const bad = errors.filter(e => !/Failed to load resource/.test(e));
  if (bad.length) { console.log('Page errors:\n' + bad.join('\n')); process.exitCode = 1; }
  return got;
}
function compare(label, got, want) {
  if (got === want) { console.log(label + ': same as baseline: behaviour unchanged.'); return true; }
  const a = want.split('\n'), b = got.split('\n');
  let shown = 0;
  console.log(label + ': different from baseline.');
  for (let i = 0; i < Math.max(a.length, b.length) && shown < 20; i++) if (a[i] !== b[i]) { console.log('line ' + (i + 1) + '\n  was: ' + (a[i] ?? '(none)') + '\n  now: ' + (b[i] ?? '(none)')); shown++; }
  process.exitCode = 1;
  return false;
}

// npm run check runs both, browser first. --node runs only the headless sim (no browser needed),
// --browser only the page.
(async () => {
  const NODE_ONLY = process.argv.includes('--node'), BROWSER_ONLY = process.argv.includes('--browser');
  const got = NODE_ONLY ? await runNode() : await runBrowser();
  if (UPDATE || !fs.existsSync(BASE)) { fs.writeFileSync(BASE, got); console.log('Baseline written (' + got.split('\n').length + ' lines).'); }
  const want = fs.readFileSync(BASE, 'utf8');
  let ok = compare(NODE_ONLY ? 'Headless sim' : 'Browser', got, want);
  if (!NODE_ONLY && !BROWSER_ONLY) ok = compare('Headless sim', await runNode(), want) && ok;
  if (!ok) console.log('If the change is intended, run: npm run check:update (and check that the browser and the headless sim agree).');
})();
