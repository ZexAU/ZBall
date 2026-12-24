// The stick held into a wall, straight and slanting, with and without the ball: does he stop, run on the spot, glide; where today's man stops. Also: standing still for 20 s with the ball, and the stick let go early.
'use strict';
const { visit, rng, step, grab, q } = require('./lib');
(async () => {
  const g = await visit(6, 0), dirs = [['right wall straight', 11, 2, 1, 0], ['far wall straight', 3, 6, 0, 1], ['near the hoop base', 11.5, 0, 1, 0], ['right wall slanting', 11, -3, 0.8, 0.6], ['far wall slanting', -5, 6, 0.6, 0.8], ['corner', 11, 6, 0.7, 0.7]];
  for (const [n, x, z, sx, sz] of dirs) for (const mode of ['his, ball', 'his, no ball', 'today']) {
    g.run(`setState('free','c'); ctl.pending = null; P.newMan = 1; playerBody.setTranslation({ x: ${x}, y: PLFEET, z: ${z} }, true); nmReset({ x: ${x}, z: ${z}, yaw: ${Math.atan2(sx, sz)}, ball: ${mode !== 'his, no ball'} });` + (mode === 'today' ? 'NM.b = null; P.newMan = 0; ctl.phase = "hand"; CTX.att.anim = ANIM.player = animNewState(); placeHand();' : mode === 'his, no ball' ? 'ballBody.setTranslation({x:-10,y:0.12,z:-6},true); ballBody.setLinvel({x:0,y:0,z:0},true);' : ''));
    let steps = 0, glide = 0, prev = null, anchor = [null, null], through = 0, still = 0, p = null, bw = 0; const W = JSON.parse(g.run('JSON.stringify([WALL_X, WALL_Z, PR])'));
    for (let s = 0; s < 600; s++) { step(g, { x: sx, y: -sz }); const o = grab(g); p = o.p; bw = Math.max(bw, Math.abs(o.b[0]) - W[0], Math.abs(o.b[2]) - W[1]);
      if (mode !== 'today' && s > 240) { if (prev) [0, 1].forEach(k => { const f = o.J['ball' + (k ? -1 : 1)]; if (o.down[k] && !prev.down[k]) steps++; if (o.down[k]) { if (!anchor[k] || !prev.down[k]) anchor[k] = f; glide = Math.max(glide, Math.hypot(f[0] - anchor[k][0], f[2] - anchor[k][2])); } }); for (const k in o.J) through = Math.max(through, Math.abs(o.J[k][0]) - W[0], Math.abs(o.J[k][2]) - W[1]); prev = o; } }
    console.log(n.padEnd(22), mode.padEnd(13), 'ends at', p[0].toFixed(2), p[2].toFixed(2), '| speed', Math.hypot(...JSON.parse(g.run('JSON.stringify([pl.vx, pl.vz])'))).toFixed(2), mode === 'today' ? '' : `| from 2 to 5 s: feet put down ${steps} times, a foot on the floor glides at most ${(glide * 100).toFixed(1)} cm, a joint past the wall ${(through * 100).toFixed(0)} cm, the ball's middle past it ${(bw * 100).toFixed(0)} cm`);
  }
})();
