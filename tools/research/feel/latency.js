// latency.js (F1 research): from a press to the first change a player could see, in ZBall's headless game.
// Method: two copies of the game, same seed, same warm-up. At step k copy A gets the press, copy B goes on with the
// base input. Every physics step (8.3 ms at 120 Hz) both are read; the first step where A's drawn things (ball, body,
// facing, hand, the shot meter) differ from B's is the first visible change. Several press moments across a dribble
// cycle are tried, because where the ball is in its bounce can matter.
//   node latency.js [--offsets 12] [--seed 1]
'use strict';
const { createContext } = require('C:/Games/Claude/ZBallSwarm2/work/F1/game/sim/context');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OFFS = +arg('--offsets', 12), SEED = +arg('--seed', 1);
const HZ = 120, MS = 1000 / HZ;

// state read each step (in the game's context)
const READ = `(() => { const b = ballBody.translation(), p = playerBody.translation(); let h = null;
  try { const t = handTargets('you'); const k = t.R || t.L; if (k && t.kind) h = { x: k.x, y: k.y, z: k.z, w: k.w, kind: t.kind }; } catch (e) {}
  const pd = ctl.pending;
  return { b: [b.x, b.y, b.z], p: [p.x, p.y, p.z], yaw: pl.yaw, hand: stance.hand, st: ctl.state, pend: pd ? (pd.kind + (pd.finish ? ':fin' : '')) : null,
    meter: !!(pd && pd.kind === 'shot' && pd.meter !== undefined && pd.held), flick: !!stickShot.flick, gr: pl.grounded, v: [pl.vx, pl.vz],
    poke: !!(pdef.pending), pokeHand: h, mv: ctl.move ? ctl.move.type + ':' + ctl.move.phase : null, mode: stance.mode, mx: mate.x, mz: mate.z, t: simTime }; })()`;

const N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
const inp = o => JSON.stringify({ ...N, ...o });

async function game(settings) {
  const g = await createContext({ seed: SEED, logMax: 4000, settings: { defOn: false, ...(settings || {}) } });
  g.step = (n, o) => g.run(`window.__demo.control(${n}, ${inp(o || {})})`);
  g.read = () => g.run(READ);
  return g;
}
// warm-up shared by both copies: ball to the feet, held
async function warm(g, kind, extra) {
  g.step(60); g.run('window.__demo.recallBall()'); g.step(240);
  if (kind === 'dribble' || kind === 'move') { g.step(20, { x: 1, y: 0 }); g.step(100); }   // a stick push starts the dribble (Circle does not on a picked-up ball), then stand
  if (kind === 'move') g.step(90, { x: 1, y: 0 });            // move to the side (camera-relative right) for 0.75 s
  if (kind === 'mate') { g.run("requestPass('chest', 'mate')"); g.step(300); }   // set-up only: pass to the teammate, wait for the catch
  if (extra) g.step(extra, kind === 'move' ? { x: 1, y: 0 } : {});
}
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function diff(a, b) {
  const out = [];
  if (d3(a.b, b.b) > 0.005) out.push('ball ' + (d3(a.b, b.b) * 100).toFixed(1) + ' cm');
  if (d3(a.p, b.p) > 0.005) out.push('body ' + (d3(a.p, b.p) * 100).toFixed(1) + ' cm');
  let dy = Math.abs(Math.atan2(Math.sin(a.yaw - b.yaw), Math.cos(a.yaw - b.yaw))) * 180 / Math.PI; if (dy > 2) out.push('facing ' + dy.toFixed(0) + '°');
  if (a.meter !== b.meter) out.push('meter shown');
  if (a.hand !== b.hand) out.push('ball hand');
  const ah = a.pokeHand, bh = b.pokeHand;
  if ((ah && ah.w > 0.02) !== (bh && bh.w > 0.02) || (ah && bh && d3([ah.x, ah.y, ah.z], [bh.x, bh.y, bh.z]) > 0.02)) out.push('hand reaching (' + (ah ? ah.kind + ' w ' + ah.w.toFixed(2) : '-') + ')');
  return out;
}

// one trial: returns the steps after the press at which things first happen
async function trial(kind, extra, base, press, holdSteps, settings, watch = 180) {
  const A = await game(settings), B = await game(settings);
  await warm(A, kind, extra); await warm(B, kind, extra);
  const s0 = A.read(), r = { kind, extra, state0: s0.st + '/' + s0.mode, first: null, firstWhat: null, events: {} };
  for (let i = 0; i < watch; i++) {
    A.step(1, i < holdSteps ? { ...base, ...press } : (press.after || base)); B.step(1, base);
    const a = A.read(), b = B.read(), d = diff(a, b);
    if (d.length && r.first === null) { r.first = i + 1; r.firstWhat = d.join(', '); }
    const ev = (k, c) => { if (c && r.events[k] === undefined) r.events[k] = i + 1; };
    ev('pending ' + a.pend, a.pend && a.pend !== b.pend);
    ev('meter shown', a.meter && !b.meter);
    ev('ball hand changed', a.hand !== b.hand);
    ev('ball gone from hand (state ' + a.st + ')', a.st !== b.st);
    ev('ball >10 cm off baseline', d3(a.b, b.b) > 0.10);
    ev('body >5 cm off baseline', d3(a.p, b.p) > 0.05);
    ev('poke hand on its way', a.poke && !b.poke);
    if (r.events['poke hand on its way'] !== undefined) ev('poke landed (judged)', !a.poke);
    ev('move ' + a.mv, a.mv && a.mv !== b.mv);
    ev('airborne', !a.gr && b.gr);
  }
  return r;
}
const ms = n => n == null ? '-' : (n * MS).toFixed(0) + ' ms';

(async () => {
  const cases = [
    { name: 'Pass (Square), ball held, standing', kind: 'held', base: {}, press: { pass: true, y: 1 }, hold: 1 },
    { name: 'Pass (Square), dribbling, standing', kind: 'dribble', base: {}, press: { pass: true, y: 1 }, hold: 1 },
    { name: 'Shot (right stick up, held 0.5 s), ball held', kind: 'held', base: {}, press: { rs: { x: 0, y: 1, m: 1 } }, hold: 60 },
    { name: 'Shot (right stick up, held 0.5 s), dribbling', kind: 'dribble', base: {}, press: { rs: { x: 0, y: 1, m: 1 } }, hold: 60 },
    { name: 'Crossover: guarded, moving right, stick flipped hard left', kind: 'move', base: { x: 1, y: 0 }, press: { x: -1, y: 0 }, hold: 180, settings: { defOn: true, mateOn: false } },
    { name: 'Crossover, unguarded: moving right, stick turned 90 deg to up (away from the ball hand)', kind: 'move', base: { x: 1, y: 0 }, press: { x: 0, y: 1 }, hold: 180, settings: { mateOn: false } },
    { name: 'Crossover, guarded: moving right, stick turned 90 deg to up', kind: 'move', base: { x: 1, y: 0 }, press: { x: 0, y: 1 }, hold: 180, settings: { defOn: true, mateOn: false } },
    { name: 'Hand change, unguarded: moving right, stick flipped hard left', kind: 'move', base: { x: 1, y: 0 }, press: { x: -1, y: 0 }, hold: 180, settings: { mateOn: false } },
    { name: 'First move from a held ball: stick right', kind: 'held0', base: {}, press: { x: 1, y: 0 }, hold: 120 },
    { name: 'Jump (Cross), ball held', kind: 'held', base: {}, press: { jump: true }, hold: 1 },
    { name: 'Poke (right stick right, off the ball, teammate holding)', kind: 'mate', base: {}, press: { rs: { x: 1, y: 0, m: 1 } }, hold: 6 },
  ];
  const rows = [];
  for (const c of cases) {
    const kind = c.kind === 'held0' ? 'held' : c.kind;
    const offs = kind === 'dribble' || kind === 'move' ? Array.from({ length: OFFS }, (_, i) => i * 5) : [0, 13, 29];
    for (const e of offs) {
      const r = await trial(kind, e, c.base, c.press, c.hold, c.settings);
      rows.push({ name: c.name, ...r });
      console.log(c.name + ' | press at +' + e + ' steps | start state ' + r.state0 + ' | first visible ' + ms(r.first) + ' (' + r.firstWhat + ') | ' +
        Object.entries(r.events).map(([k, v]) => k + ' ' + ms(v)).join('; '));
    }
  }
  require('fs').writeFileSync(__dirname + '/latency-out.json', JSON.stringify(rows, null, 1));
})();
