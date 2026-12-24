// Line 2 on the checker's own sticks: the game's own frame() at 30, 60 or 144 pictures a second (or steps alone), its real camera angle; every stick the game heard is played into A5's own files.
//   node same.js --kind ball|free|low --fps 0|30|60|144 [--n 10] [--secs 20] [--place open|wall] [--maths game|node]
'use strict';
const { visit, a5, rng, step, PAD, arg, q } = require('./lib');
(async () => {
  const kind = arg('--kind', 'ball'), fps = +arg('--fps', 0), N = +arg('--n', 10), SECS = +arg('--secs', 20), place = arg('--place', 'open'), has = kind === 'ball', low = kind === 'low', { Man, Ball } = a5(arg('--maths', 'game')), g = await visit(3), names = Man.keys;
  g.run(`var __rec = null, __swap = false; { const ni = nmInput; nmInput = inp => { if (inp.jump && NM.b) __swap = true; return ni(inp); }; const so = stepOnce; stepOnce = h => { so(h); if (__rec) __rec(); }; renderer.render = () => {}; let c = 1e6; globalThis.__clock = () => c; globalThis.__tick = d => { c += d; }; try { Object.defineProperty(performance, 'now', { value: () => c, configurable: true }); } catch (e) { performance.now = () => c; } if (gameMenu.close) gameMenu.close(); }`);
  let worst = 0, worstB = 0, at = '', parted = 0, met = 0, stops = [], steps = 0;
  for (let i = 0; i < N; i++) {
    const r = rng(90001 + i * 131 + kind.length * 7 + fps), a0 = r() * 6.28, x0 = place === 'wall' ? (r() < 0.5 ? -1 : 1) * 12 : 0, z0 = place === 'wall' ? (r() < 0.5 ? -1 : 1) * 6.5 : 0;
    g.run(`${has ? '' : "setState('free', 'check');"} nmReset({ x: ${x0}, z: ${z0}, yaw: ${a0}, ball: ${has} }); ${has ? '' : 'ballBody.setTranslation({ x: ' + (place === 'wall' ? 0 : 14) + ', y: 0.12, z: ' + (place === 'wall' ? 0 : 9) + ' }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);'} __swap = false;`);
    const m = Man.make({ x: x0, z: z0, yaw: a0 }); let J = Man.step(m, { x: 0, z: 0 }, 1 / 120); const b = has ? Ball.make(m, J) : null; let gone = false, n = 0, out = 0;
    const [lx, lz] = JSON.parse(g.run('JSON.stringify([WALL_X - PR - 0.1, WALL_Z - PR - 0.1])'));
    g.ctx.__cb = s => {
      if (gone) return; const o = JSON.parse(s); steps++; if (o.sw && b) Ball.swap(b);
      const st = { x: o.sx, z: o.sz, low: o.low }; J = b ? Ball.go(b, m, st, 1 / 120) : Man.step(m, st, 1 / 120); let d = 0, nm = '';
      for (const k of names) { const e = Math.hypot(J[k].x - o.J[k][0], J[k].y - o.J[k][1], J[k].z - o.J[k][2]); if (e > d) { d = e; nm = k; } } const bd = b ? Math.hypot(b.x - o.b[0], b.y - o.b[1], b.z - o.b[2]) : 0;
      if ((Math.abs(o.p[0]) > lx - 0.02 || Math.abs(o.p[2]) > lz - 0.02 || (b && (Math.abs(o.b[0]) > lx + 0.05 || Math.abs(o.b[2]) > lz + 0.05)))) { gone = true; met++; stops.push(+o.t.toFixed(2)); return; }   // at the wall itself he may part
      if (d > worst) { worst = d; at = nm + ', stick ' + i + ', step ' + n; } worstB = Math.max(worstB, bd); n++; if (Math.max(d, bd) > 0.01) { gone = true; parted++; console.log('   parts: stick', i, 'step', n, nm, d.toFixed(4), 'ball', bd.toFixed(4)); }
    };
    g.run(`__rec = () => { const fx = -NmMath.sin(camYaw), fz = -NmMath.cos(camYaw), rx = -fz, rz = fx, p = playerBody.translation(), b = ballBody.translation(), J = {}; for (const k in NM.J) if (NM.J[k] && NM.J[k].x !== undefined) J[k] = [NM.J[k].x, NM.J[k].y, NM.J[k].z]; const s = JSON.stringify({ sx: rx * frameInput.x + fx * frameInput.y, sz: rz * frameInput.x + fz * frameInput.y, low: NM.low, sw: __swap, J, b: [b.x, b.y, b.z], p: [p.x, p.y, p.z], t: simTime }); __swap = false; __cb(s); };`);
    // sticks of my own: held, let go, half, a slow sweep, thrown back, quick zigzag; x often or seldom
    let until = 0, mode = 0, a = 0, l = 1, w = 0, nx = 0.4 + r(), press = 0; const T0 = 0;
    const padAt = t => { if (t >= until) { mode = Math.floor(r() * 6); until = t + (mode === 5 ? 0.15 + 0.2 * r() : 0.25 + 1.4 * r()); l = mode === 0 ? 0 : mode === 1 ? 0.3 + 0.5 * r() : 1; a = mode === 4 ? a + Math.PI + (r() - 0.5) * 0.4 : r() * 6.2832; w = mode === 2 ? (r() - 0.5) * 6 : 0; if (place === 'open' && Math.hypot(m.x, m.z * 1.6) > 7) { const c = +g.run('camYaw'), tx = -m.x, tz = -m.z; a = Math.atan2(tx * Math.cos(c) - tz * Math.sin(c), -(tx * Math.sin(c) + tz * Math.cos(c))); l = 1; w = 0; until = t + 0.8; } }
      a += w / 60; if (t >= nx) { nx = t + 0.35 + 1.6 * r(); press = 1; } const j = press > 0; press = 0; return { ...PAD, x: l * Math.sin(a), y: l * Math.cos(a), protect: low, jump: j && has }; };
    if (!fps) for (let s = 0; s < SECS * 120 && !gone; s++) step(g, padAt(s / 120));
    else { g.ctx.__padAt = null; g.run('last = performance.now(); acc = 0;'); for (let f = 0; f < SECS * fps && !gone; f++) { g.ctx.__p = padAt(f / fps); g.run(`input.sample = () => __p; __tick(${1000 / fps}); frame(__clock());`); } }
    g.run('__rec = null');
  }
  console.log(`${kind} | ${place} | ${fps || 'steps alone'} | ${N} sticks of ${SECS} s, ${steps} steps compared | joints at most ${(worst * 1000).toFixed(4)} mm (${at}) | ball ${(worstB * 1000).toFixed(4)} mm | parted over 1 cm: ${parted} | came to a wall, compared up to there: ${met}`);
})().catch(e => { console.error(e); process.exit(1); });
