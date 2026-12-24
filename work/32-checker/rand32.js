// Random pad through the real page: node rand32.js REPO SECS SEED OUT
'use strict';
const path = require('path'), fs = require('fs'), [, , REPO, SECS, SEED, OUT] = process.argv, { open, launch } = require(path.join(REPO, 'tools/page'));
(async () => { const b = await launch(), { page, errors } = await open(b, REPO, { freeze: true, query: '?man=new', viewport: { width: 1280, height: 800 } });
 const R = await page.evaluate(([secs, seed]) => (0, eval)(`((secs, seed) => {
  let now = performance.now(), s = seed; Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); renderer.render = () => {}; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647;
  const gp = { connected: true, id: 'x', index: 0, mapping: 'standard', axes: [0,0,0,0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [gp];
  let sl = 0, sr = 0, bt = Array(8).fill(0), prev = null; const bad = [], who = {}, sts = {}; let gameSince = 0, freeSince = 0, wmax = 0, fmax = 0, shots = 0, rel = null, pops = [], askLong = 0, askT = null, thr = null, maxV = 0, slide = 0, hand = 0; const note = (k, x) => { if (bad.length < 60) bad.push([+(now/1000).toFixed(2), +simTime.toFixed(2), k, x]); };
  for (let i = 0; i < secs * 60; i++) { const t = i / 60;
   if (t > sl) { sl = t + 0.1 + 1.2 * rnd(); const a = rnd() * 6.2832, m = rnd() < 0.2 ? 0 : rnd() < 0.3 ? 0.5 : 1, p = playerBody.translation(), q = ballBody.translation(); if (ctl.state === 'free' && rnd() < 0.6) { const c = Math.cos(camYaw), n = Math.sin(camYaw), x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z) || 1; gp.axes[0] = (x * c - z * n) / l; gp.axes[1] = (x * n + z * c) / l; } else { gp.axes[0] = m * Math.sin(a); gp.axes[1] = m * Math.cos(a); } }
   if (t > sr) { sr = t + 0.05 + (rnd() < 0.5 ? 0.6 : 2.5) * rnd(); const on = rnd() < 0.4, a = rnd() * 6.2832; gp.axes[2] = on ? Math.sin(a) : 0; gp.axes[3] = on ? Math.cos(a) : 0; }
   for (let k = 0; k < 8; k++) { if (t > bt[k]) { const b = gp.buttons[k], on = !b.pressed && rnd() < (k === 6 || k === 7 ? 0.3 : 0.5); b.pressed = on; b.value = +on; bt[k] = t + (on ? 0.05 + 0.6 * rnd() : 0.5 + 3 * rnd()); } }
   now += 1000 / 60; try { frame(now); } catch (e) { note('threw', String(e.stack).slice(0, 300)); if (bad.length > 20) break; }
   const p = playerBody.translation(), q = ballBody.translation(), F = NM && NM.F; if (![p.x, p.y, p.z, q.x, q.y, q.z, camTarget.x, activeCam.top].every(Number.isFinite)) { note('NaN', ctl.state); break; }
   who[NM.who + (NM.b ? '+ball' : '')] = (who[NM.who + (NM.b ? '+ball' : '')] || 0) + 1; sts[ctl.state] = (sts[ctl.state] || 0) + 1;
   if (NM.who === 'game') { if (simTime - gameSince > 6) { note('the game has the body over 6 s', ctl.state + ' ' + (ctl.pending && ctl.pending.kind) + ' grounded ' + pl.grounded + ' L2 ' + gp.buttons[6].pressed); gameSince = simTime + 1e3; } } else gameSince = simTime;
   if (NM.ask) { if (askT === null) askT = simTime; askLong = Math.max(askLong, simTime - askT); } else askT = null;
   if (Math.abs(q.x) > 40 || q.y < -1 || q.y > 25) note('ball away', [q.x, q.y, q.z].map(v => +v.toFixed(1)).join());
   if (ctl.lastRelease && ctl.lastRelease !== rel) { rel = ctl.lastRelease; shots++; }
   if (F) { const J = [F.P0, F.nb, F.head, F.knee[1], F.knee[-1], F.ank[1], F.ank[-1], F.el[1], F.el[-1], F.wr[1], F.wr[-1]].map(v => [v.x, v.y, v.z]); if (prev) { let m = 0, w = 0; J.forEach((v, j) => { const d = Math.hypot(v[0]-prev.J[j][0], v[1]-prev.J[j][1], v[2]-prev.J[j][2]) * 60; if (d > m) { m = d; w = j; } }); maxV = Math.max(maxV, m); if (m > 16) pops.push([+simTime.toFixed(2), 'P0 nb head kneeL kneeR ankL ankR elL elR wrL wrR'.split(' ')[w], +m.toFixed(1), prev.who + '>' + NM.who, ctl.state, ctl.pending ? ctl.pending.finish || ctl.pending.kind : '-']); } prev = { J, who: NM.who }; if (J.some(v => v[1] < -0.02)) slide++; } }
  return { who, sts, shots, bad, pops: pops.length, popEx: pops.sort((a, b) => b[2] - a[2]).slice(0, 12), maxV, askLong, below: slide, makes: score.makes, on: nmOn() }; })`)(secs, seed), [+SECS, +SEED]);
 await b.close(); R.errors = errors.filter(e => !/Failed to load/.test(e)); fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(path.basename(REPO), SECS, SEED, JSON.stringify(R)); })().catch(e => { console.error(e); process.exit(1); });
