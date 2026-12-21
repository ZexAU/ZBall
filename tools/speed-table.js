// speed-table.js: top speed per way of moving, per build, with the old fixed caps and with own speeds (M43, P.ownSpeed), and a scripted
// 2-2 shuffle in the L2 stance against the measured one (S9: 1.23 to 1.40 s, data/reference/movement-speeds.json).
//
//   node tools/speed-table.js
//
// Builds: Balanced and Big (src/menu.js PLAYER_PRESETS), and the height ends 1.50 m and 2.40 m at the fastest their height allows
// (ratingCeiling('speed', h), src/ratings.js; sprint = 7.0 + (rating - 75) / SPEED_PTS). Speeds are read from the game's own values:
// stance slide = top x defSide, backpedal = top x defBack, run = top, run with the ball = sprint x the with-ball share (dribbleSpeedMult
// before, ownDribbleShare after). Before: the on-ball defender's top is defSpeed (5.5), the help bot's 0.92 of it in any direction.
// THE SHUFFLE: free play, the defender is a pad, the ball handler holds the ball still; L2 held, the stick full right in the stance until
// the defender has moved 2 m along its path, then full left until it has come 2 m back; the time is the 2-2 shuffle.
'use strict';
const { createContext } = require('../sim/context');

const BODY = `(() => {
  const out = [];
  const sprintAt = r => 7.0 + (r - 75) / SPEED_PTS;
  const b = PLAYER_PRESETS.balanced, g = PLAYER_PRESETS.big;
  const rows = [['Balanced', b.plHeight, b.sprintSpeed], ['Big', g.plHeight, g.sprintSpeed],
    ['1.50 m, fastest allowed', 1.50, sprintAt(Math.floor(ratingCeiling('speed', 1.50) + 1e-6))], ['2.40 m, fastest allowed', 2.40, sprintAt(Math.floor(ratingCeiling('speed', 2.40) + 1e-6))]];
  for (const [name, h, sp] of rows) out.push({ name, h, sprint: +sp.toFixed(2), defSpeed: P.defSpeed, helpTop: +(P.defSpeed * HELP.speed).toFixed(2), defSide: P.defSide, defBack: P.defBack, dribOld: P.dribbleSpeedMult, dribNew: P.ownDribbleShare });
  return JSON.stringify(out);
})()`;

const SHUFFLE = sprint => `(() => {
  if (!P.defOn) defSetOn(true, true);
  A1.ctrl = 'pad'; H1.ctrl = 'ai'; A1.kit.off.sprintSpeed = ${sprint};
  const D = window.__demo, pad = (x, l2) => ({ x, y: 0, sprint: false, protect: l2, rs: { x: 0, y: 0, m: 0 } });
  D.play(120, pad(0, false)); ctl.state = 'free'; setState('held', 'shuffle test'); D.play(120, pad(0, true));
  if (!def.stanceOn) return JSON.stringify({ err: 'stance not on' });
  let path = 0, t = 0, leg = 1, last = defBody.translation(), top = 0;
  const t0 = simTime;
  while (simTime - t0 < 5) {
    D.play(1, pad(leg, true));
    const n = defBody.translation(); path += Math.hypot(n.x - last.x, n.z - last.z); last = { x: n.x, z: n.z }; top = Math.max(top, Math.hypot(def.vx, def.vz));
    if (leg === 1 && path >= 2) leg = -1;
    else if (leg === -1 && path >= 4) return JSON.stringify({ t: +(simTime - t0).toFixed(3), top: +top.toFixed(2), stance: !!def.stanceOn });
  }
  return JSON.stringify({ err: 'did not finish', path });
})()`;

(async () => {
  const g0 = await createContext({ seed: 1 });
  const rows = JSON.parse(g0.run(BODY));
  const f = v => v.toFixed(2);
  console.log('| Build | Sprint (own top) | Stance slide before / after | Backpedal before / after | Run upright before / after | Run with the ball before / after | Help bot before (any way) |');
  console.log('|---|---|---|---|---|---|---|');
  for (const r of rows) console.log('| ' + r.name + ' (' + r.h.toFixed(2) + ' m) | ' + f(r.sprint) + ' | ' + f(r.defSpeed * r.defSide) + ' / ' + f(r.sprint * r.defSide) + ' | ' + f(r.defSpeed * r.defBack) + ' / ' + f(r.sprint * r.defBack)
    + ' | ' + f(r.defSpeed) + ' / ' + f(r.sprint) + ' | ' + f(r.sprint * r.dribOld) + ' / ' + f(r.sprint * r.dribNew) + ' | ' + f(r.helpTop) + ' |');
  console.log('\nSources: sprint from the speed rating (src/ratings.js, limits.js ceiling); defSide ' + rows[0].defSide + ', defBack ' + rows[0].defBack + ' (moveSide/moveBack, docs/research/movement-realism.md); with the ball ' + rows[0].dribOld + ' before (unsourced), ' + rows[0].dribNew + ' after (conte2020).');
  console.log('\n2-2 shuffle in the L2 stance (S9: 1.23 to 1.40 s):');
  for (const own of [0, 1]) for (const r of rows) {
    const g = await createContext({ seed: 1, settings: { ownSpeed: own } });
    const o = JSON.parse(g.run(SHUFFLE(r.sprint)));
    console.log('  ownSpeed ' + own + ', ' + r.name + ': ' + (o.err ? o.err : o.t.toFixed(3) + ' s, top ' + o.top.toFixed(2) + ' m/s' + (o.t >= 1.2 && o.t <= 1.45 ? ' (inside 1.2 to 1.45)' : ' (OUTSIDE 1.2 to 1.45)')));
  }
})().catch(e => { console.error(e); process.exit(1); });
