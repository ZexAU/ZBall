// Physics bench: measures the ball against real-world numbers in the headless game, so a tuning change
// can be checked against the spec instead of by eye. See docs/ball-physics.md for the sources.
//
//   npm run bench                 run every test with the current tuning
//   npm run bench -- --set k=v    try other tuning values (repeat for more)
//
// Tests:
//   1. Floor drop (FIBA ball test): dropped from 1.80 m (bottom of the ball), the bounce must reach
//      1.035 to 1.085 m (bottom of the ball).
//   2. Board drop (FIBA backboard test): a ball arriving at the glass as fast as one dropped from 1.8 m
//      must come back with at least 50% of the height (here: of the normal speed squared).
//   3. Rim drop: dropped from 1.8 m onto the top of the front rim. FIBA says the ring and its support take
//      35-50% of the impact energy; the ball itself loses what it loses on the floor on top of that.
//   4. Spin at the rim: the same shot onto the front rim with 0, 3 Hz and 5 Hz backspin. Backspin should
//      take speed off the bounce (Okubo & Hubbard: backspin absorbs energy at the rim and helps capture).
//   5. Bank: the same bank shot with and without backspin. Backspin should send it down off the glass.
//   6. Air: a 7 m straight-on jump shot's flight time and speed loss, and how far 3 Hz backspin lifts it.
'use strict';
const { createContext } = require('../sim/context');

const args = process.argv.slice(2), settings = {};
for (let i = 0; i < args.length; i++) if (args[i] === '--set') { const [k, v] = args[++i].split('='); settings[k] = isNaN(+v) ? v : +v; }

const API = `({
  P, HOOPS, BOARD, ballBody, playerBody, ctl, setState,
  step() { stepPhysics(1 / P.hz); },
  park() { if (typeof def !== 'undefined' && def.on) defSetOn(false, true); playerBody.setTranslation({ x: 0, y: 1, z: -6 }, true); ctl.cooldown = 1e9; mate.cooldown = 1e9; mate.x = -10; mate.z = 6; },
  throwBall(p, v, w) {
    if (ctl.state !== 'free') setState('free', 'bench');
    ballBody.setTranslation(p, true); ballBody.setLinvel(v, true); ballBody.setAngvel(w || { x: 0, y: 0, z: 0 }, true);
    ballBody.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  },
})`;

async function main() {
  const g = await createContext({ seed: 1, settings, log: false });
  const A = g.run(API), P = A.P, H = A.HOOPS[0], r = P.ballRadius, dt = 1 / P.hz;
  A.park();
  const run = (p, v, w, n, each) => { A.throwBall(p, v, w); for (let i = 0; i < n; i++) { A.step(); A.park(); const b = A.ballBody.translation(), u = A.ballBody.linvel(); if (each(b, u, i) === false) break; } };
  const out = [], pct = x => (x * 100).toFixed(0) + '%';
  const line = (name, got, want, ok) => out.push((ok ? 'ok   ' : 'OFF  ') + name.padEnd(34) + String(got).padEnd(44) + want);

  // 1. floor drop
  { let peak = 0, bounced = false, prev = 0;
    run({ x: 0, y: 1.8 + r, z: 3 }, { x: 0, y: 0, z: 0 }, null, 600, (b, u) => { if (prev < -0.3 && u.y > 0.3) { if (bounced) return false; bounced = true; } if (bounced) peak = Math.max(peak, b.y - r); prev = u.y; });
    line('Floor drop 1.80 m', 'bounce ' + peak.toFixed(3) + ' m', 'FIBA 1.035-1.085 m', peak >= 1.035 && peak <= 1.085); }

  // 2. board drop: straight at the glass at the speed of a 1.8 m drop, mid-board
  { const v0 = Math.sqrt(2 * P.gravity * 1.8); let vout = 0;
    run({ x: H.boardX - H.s * (r + 0.3), y: 3.6, z: 0.5 }, { x: H.s * v0, y: 0, z: 0 }, null, 120, (b, u) => { if (-H.s * u.x > 0.5) { vout = -H.s * u.x; return false; } });
    const ratio = (vout / v0) ** 2; line('Board drop 1.80 m', 'rebound ' + pct(ratio) + ' of height', 'FIBA at least 50%', ratio >= 0.5); }

  // 3. rim drop: on top of the front of the ring (the side away from the board)
  { let vin = 0, vout = 0;
    run({ x: H.x - H.s * H.R, y: H.y + H.tube + r + 1.8, z: 0 }, { x: 0, y: 0, z: 0 }, null, 400, (b, u) => { if (u.y < -1) vin = Math.max(vin, -u.y); if (vin && Math.hypot(u.x, u.y, u.z) > 0 && u.y > 0.3) { vout = Math.hypot(u.x, u.y, u.z); return false; } });
    const e = vout / vin, eFloor = P.restitution, kept = (e / eFloor) ** 2;
    line('Rim drop (top of front rim)', 'e ' + e.toFixed(2) + ', ring keeps ' + pct(kept), 'FIBA ring absorbs 35-50%', kept >= 0.5 && kept <= 0.65); }

  // 4. spin at the rim: a 45° shot onto the top of the front rim, 6.5 m/s, at three backspin rates
  { const res = [];
    for (const hz of [0, 3, 5]) {
      const ang = 45 * Math.PI / 180, sp = 6.5, vx = H.s * sp * Math.cos(ang), vy = -sp * Math.sin(ang);
      const hit = { x: H.x - H.s * (H.R + 0.02), y: H.y + H.tube + r * 0.85 }, back = 0.5;
      const p = { x: hit.x - vx / sp * back, y: hit.y - vy / sp * back, z: 0 };
      let speedOut = null, prevS = sp, touched = false;
      run(p, { x: vx, y: vy, z: 0 }, { x: 0, y: 0, z: H.s * hz * 2 * Math.PI }, 200, (b, u) => {
        const s = Math.hypot(u.x, u.y, u.z); if (!touched && Math.abs(s - prevS) > 0.5) touched = true;
        if (touched && speedOut === null) { speedOut = s; return false; } prevS = s; });
      res.push(hz + ' Hz: ' + (speedOut === null ? 'no touch' : speedOut.toFixed(2)));
    }
    const v = res.map(s => parseFloat(s.split(': ')[1]));
    line('Front-rim hit, 6.5 m/s at 45°', res.join(', '), 'backspin leaves it slower', v[0] > v[1] && v[1] > v[2]); }

  // 5. bank: 7 m/s at 35° down onto the glass above the rim; downward speed after
  { const res = [];
    for (const hz of [0, 3]) {
      const sp = 7, ang = 35 * Math.PI / 180, vx = H.s * sp * Math.cos(ang), vy = -sp * Math.sin(ang);
      let vyOut = null;
      run({ x: H.boardX - H.s * (r + 0.4), y: 3.55, z: 0.2 }, { x: vx, y: vy, z: 0 }, { x: 0, y: 0, z: H.s * hz * 2 * Math.PI }, 120, (b, u) => { if (-H.s * u.x > 0.3) { vyOut = u.y; return false; } });
      res.push(hz + ' Hz: ' + vyOut.toFixed(2));
    }
    const v = res.map(s => parseFloat(s.split(': ')[1]));
    line('Bank off glass, vertical out', res.join(', ') + ' m/s', 'backspin drives it down', v[1] < v[0]); }

  // 6. air: a 7 m shot, released 2.4 m up at 52° and 9.4 m/s, 3 Hz backspin vs none
  { const res = [];
    for (const hz of [0, 3]) {
      const th = 52 * Math.PI / 180, sp = 9.4, x0 = H.x - H.s * 7;
      let t = 0, vEnd = 0, yAt = null;
      run({ x: x0, y: 2.4, z: -5 }, { x: H.s * sp * Math.cos(th), y: sp * Math.sin(th), z: 0 }, { x: 0, y: 0, z: H.s * hz * 2 * Math.PI }, 400, (b, u, i) => {
        if (H.s * (b.x - x0) >= 7) { t = (i + 1) * dt; yAt = b.y; vEnd = Math.hypot(u.x, u.y, u.z); return false; } });
      res.push({ hz, t, yAt, vEnd });
    }
    const vac = res[0];
    line('7 m shot, no spin', 'flight ' + vac.t.toFixed(2) + ' s, ' + vac.yAt.toFixed(2) + ' m high at 7 m', 'drag Cd 0.54: 9.4 m/s in, ' + vac.vEnd.toFixed(2) + ' at the rim', true);
    line('7 m shot, 3 Hz backspin', 'lifts it ' + ((res[1].yAt - vac.yAt) * 100).toFixed(1) + ' cm at the rim', 'lift CL about 0.6 S + 0.09', res[1].yAt > vac.yAt); }

  console.log('Tuning: restitution ' + P.restitution + ', rim bounce ' + P.rimBounce + ', rim grip ' + P.rimGrip + ', board bounce ' + P.boardBounce + ', board grip ' + P.boardGrip + ', drag ' + P.airDrag + ', magnus ' + P.magnus + ', ring ' + (2 * (H.R - H.tube) * 1000).toFixed(0) + ' mm inside, tube ' + (2 * H.tube * 1000).toFixed(0) + ' mm');
  console.log(out.join('\n'));
  process.exitCode = out.some(l => l.startsWith('OFF')) ? 1 : 0;
}
main().catch(e => { console.error(e); process.exit(2); });
