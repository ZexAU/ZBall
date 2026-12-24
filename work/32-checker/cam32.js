// Minutes of dribbling, shooting and fetching through the real page and a made-up pad (real dead zones), 60 pictures a second, nothing drawn; every picture's camera is kept.
// node cam32.js REPO SECS WxH OUT [panel=open|shut] [turn=0..3] [today]
'use strict';
const path = require('path'), fs = require('fs'), [, , REPO, SECS, WH, OUT, ...o] = process.argv, [width, height] = WH.split('x').map(Number), has = k => o.includes(k), turn = +((o.find(x => /^turn=/.test(x)) || 'turn=0').slice(5));
const { open, launch } = require(path.join(REPO, 'tools/page'));
const DEEP = +((o.find(x => /^deep=/.test(x)) || 'deep=10.5').slice(5));
(async () => {
  const b = await launch(), { page, errors } = await open(b, REPO, { freeze: true, query: '?man=new', viewport: { width, height } });
  await page.evaluate(d => { window.__deep = d; }, DEEP);
  const R = await page.evaluate(([secs, shut, turn, today]) => (0, eval)(`((secs, shut, turn, today) => {
    let now = performance.now(), s = 3232 + turn; Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); renderer.render = () => {};
    const gp = { connected: true, id: 'x', index: 0, mapping: 'standard', axes: [0,0,0,0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [gp];
    const DEEP = window.__deep; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647, pic = () => { now += 1000 / 60; frame(now); }; if (shut) setHelp(true); if (today) nmSet(false); isoYawTarget += turn * Math.PI / 2; for (let i = 0; i < 90; i++) pic();
    const panel = document.getElementById('help'), v = new THREE.Vector3(), W = innerWidth, H = innerHeight; let pr = null;
    const at = (x, y, z) => { v.set(x, y, z).project(activeCam); const X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; return [Math.abs(v.x) < 1 && Math.abs(v.y) < 1, X < pr.right && Y > pr.top && Y < pr.bottom && X > pr.left, X, Y]; };
    const way = (wx, wz, m) => { const l = Math.hypot(wx, wz) || 1, c = Math.cos(camYaw), n = Math.sin(camYaw); gp.axes[0] = (wx * c - wz * n) / l * m; gp.axes[1] = (wx * n + wz * c) / l * m; };   // the pad's up is -1
    const out = []; let until = 0, sh = 2, hold = 0, hoop = 1, go = [0, 0, 0], shots = 0, tilt = 0, swapAt = 3;
    for (let i = 0; i < secs * 60; i++) { const t = i / 60, p = playerBody.translation(), q = ballBody.translation(), mine = ctl.state === 'dribble' || ctl.state === 'held'; tilt = 0; gp.buttons[0].pressed = false;
      if (hold > 0) { hold--; gp.axes[3] = -1; if (!hold) { gp.axes[3] = 0; sh = t + 2 + 5 * rnd(); if (rnd() < 0.2) hoop = -hoop; } }
      else if (mine && !ctl.pending && t > sh && Math.hypot(hoop * 12.4 - p.x, p.z) < DEEP && Math.hypot(hoop * 12.4 - p.x, p.z) > 4) { hold = 27 + Math.floor(rnd() * 5); gp.axes[3] = -1; tilt = 1; shots++; if (rnd() < 0.4) go = [0, 0, 0]; }
      if (mine || ctl.pending) { if (t > until) { until = t + 0.35 + 1.1 * rnd(); const a = rnd() * 6.2832, far = Math.hypot(hoop * 12.4 - p.x, p.z), pull = far > 9 ? 2 : far < 4.5 ? -1.5 : 0; go = rnd() < 0.2 ? [0, 0, 0] : [Math.sin(a) + pull * (hoop * 12.4 - p.x) / far, Math.cos(a) - pull * p.z / far, rnd() < 0.25 ? 0.5 : 1]; if (Math.abs(p.z) > 6.3) go[1] = -Math.sign(p.z); if (Math.abs(p.x) > 12.6) go[0] = -Math.sign(p.x); }
        way(...go); if (t > swapAt && !hold) { gp.buttons[0].pressed = true; swapAt = t + 1.5 + 3 * rnd(); } }
      else { const l = Math.hypot(q.x - p.x, q.z - p.z); way(q.x - p.x, q.z - p.z, l > 0.3 && q.y < 2.4 && !(ctl.state === 'free' && ctl.cooldown > 0) ? 1 : 0); until = 0; }
      pic(); pr = panel.getBoundingClientRect(); const h = goalFor(p.x), P2 = playerBody.translation(), B = ballBody.translation(); activeCam.updateMatrixWorld();
      const ring = [[.235,0],[-.235,0],[0,.235],[0,-.235]].map(([a, c]) => at(h.x + a, 3.05, h.z + c)), hd = at(P2.x, P2.y - PLFEET + 1.9, P2.z), ft = at(P2.x, P2.y - PLFEET, P2.z), bl = at(B.x, B.y, B.z);
      const pd = ctl.pending; out.push([t, camTarget.x, camTarget.y, camTarget.z, activeCam.top, camYaw, P2.x, P2.z, Math.hypot(pl.vx, pl.vz), B.x, B.y, B.z, pd ? pd.finish || pd.kind : pl.finGather ? 'gather' : '', ctl.state, tilt, +ring.every(r => r[0]), +ring.some(r => r[1]), +(hd[0] && ft[0]), +(hd[1] || ft[1]), +bl[0], h.s, ballBody.linvel().y, Math.abs(ft[3] - hd[3]), ballState.bounces, +!!(NM && NM.ask), ft[2], ft[3], ring[0][2], ring[0][3], ctl.lastRelease ? ctl.lastRelease.t : 0].map(x => typeof x === 'number' ? +x.toFixed(5) : x)); }
    return { out, shots, makes: score.makes, zoom: P.isoZoom, pr: [pr.left, pr.top, pr.right, pr.bottom] }; })`)(secs, shut, turn, today), [+SECS, has('panel=shut'), turn, has('today')]);
  await b.close(); fs.writeFileSync(OUT, JSON.stringify(R)); console.log(OUT, 'shots', R.shots, 'made', R.makes, 'errors', errors.filter(e => !/Failed to load/.test(e)));
})().catch(e => { console.error(e); process.exit(1); });
