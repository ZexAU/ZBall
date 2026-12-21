// director-check.js (M110): does flying the director's camera change the game? The real page, its own frame loop at 60 frames a second, one seeded 5v5 game, played several times:
//   untouched     nobody touches anything
//   touched       a scripted pad, mouse and keyboard turn, move, zoom, cut through every view, follow every man, freeze, step, change speed, and click and drag on the ball, all the time
//   camYaw        THE JUDGE: the same script, and the game's own camera angle turned too. It must come out different, or this check cannot see anything
// Compared after every physics step: the ball and all ten men. Then the bug log's checkpoints (none more than untouched) and its mark (L3 + R3 with a stick held over).
// And a camera that follows a man keeps its angle: three men, 20 s each, how far they ran and turned and how far the picture turned; then the next man, and a turn by the stick.
//   node tools/director-check.js [--secs 60] [--seed 3] [--off]     --off: also the old way (directorCam 0) at 60 and at 30 frames a second
'use strict';
const { open, launch, ROOT } = require('./page');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, SECS = +arg('--secs', 60), SEED = +arg('--seed', 3);
const RUN = (mode, fps, cam) => `(() => {
  const rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const game = rng(${SEED}), draw = rng(99), me = rng(7); let inGame = true, seq = bug.rec; const R0 = Math.random; Math.random = () => inGame ? game() : draw();   // three.js takes random ids when something is first drawn: not the game's numbers
  let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); renderer.render = () => {}; canvas.setPointerCapture = () => {};
  P.directorCam = ${cam}; P.gameMinutes = 10; gameMenu.stopBackdrop(); gameMenu.close(); fiveWatch(); inGame = false;
  const rows = [], so = stepOnce, cf = controlFrame; controlFrame = (...a) => { inGame = true; bug.rec = true; cf(...a); }; let steps = 0;
  stepOnce = h => { inGame = true; so(h); const b = ballBody.translation(), r = [b.x, b.y, b.z]; for (const p of players) if (playerOn(p)) { const t = fivePos(p); r.push(t.x, t.z, fiveHigh(p)); } rows.push(r); inGame = false; };
  let outside = 0, ck = 0; const bc = bugCheckpoint; bugCheckpoint = w => { ck++; if (w !== 'periodic') outside++; bc(w); };
  const pad = { connected: true, index: 0, id: 'test', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }, touched = ${mode !== 'untouched'}; if (touched) navigator.getGamepads = () => [pad];
  const press = (i, on) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; }, key = (code, up) => canvas.dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { code, bubbles: true, cancelable: true }));
  const ptr = (type, x, y, button = 0) => canvas.dispatchEvent(type === 'wheel' ? new WheelEvent('wheel', { deltaY: x, bubbles: true, cancelable: true }) : new PointerEvent(type, { clientX: x, clientY: y, button, pointerId: 1, bubbles: true, cancelable: true }));
  const did = {}, seen = { views: {}, men: {}, speeds: {}, frozen: 0, frames: 0, low: 9 }, logs0 = window.__log.lines().length; const n = k => { did[k] = (did[k] || 0) + 1; };
  const ball = () => { const v = new THREE.Vector3().copy(ballMesh.position).project(activeCam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  let held = null, mark = null; const marks0 = bug.marks.length;
  for (let k = 0; rows.length < ${SECS} * 120 && k < ${SECS} * 60 * 40; k++) {
    if (touched && k > 5) {
      if (k % 23 === 0) for (let i = 0; i < 4; i++) pad.axes[i] = me() < 0.4 ? 0 : me() * 2 - 1;
      if (k % 31 === 0) { press(6, me() < 0.3); press(7, me() < 0.3); }
      if (held !== null) { press(held, false); held = null; } else if (k % 7 === 0) { const B = [0, 1, 2, 3, 3, 4, 5, 5, 12, 12, 13]; held = B[Math.floor(me() * B.length)]; press(held, true); n('pad ' + held); }
      if (k % 11 === 0) { const K = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Space', 'Period', 'Minus', 'Equal', 'Escape', 'KeyH', 'Tab', 'KeyC', 'KeyQ', 'KeyE'], c = K[Math.floor(me() * K.length)]; key(c); key(c, true); n('key ' + c); }
      if (k % 37 === 0) { const [x, y] = ball(), b = me() < 0.5 ? 2 : 0; ptr('pointerdown', x, y, b); ptr('pointermove', x + 40, y - 25, b); ptr('pointermove', x + 90, y + 30, b); ptr('pointerup', x + 90, y + 30, b); n(b ? 'right-drag on the ball' : 'left-drag on the ball'); }
      if (k % 41 === 0) { ptr('wheel', me() * 400 - 200); n('wheel'); }
      if (k % 53 === 0) { const [x, y] = ball(); canvas.dispatchEvent(new MouseEvent('dblclick', { clientX: x, clientY: y, bubbles: true })); n('double-click'); }
      if (DIR.frozen && me() < 0.1) { key('Space'); key('Space', true); }
      if (k === 400) { pad.axes[0] = 0.9; press(10, true); press(11, true); } if (k === 403) { mark = bug.marks.length - marks0; press(10, false); press(11, false); }
      ${mode === 'camYaw' ? "if (k % 60 === 0) camYaw += 0.3;" : ''}
    }
    now += 1000 / ${fps}; frame(now); seen.frames++; if (dirOn()) { seen.views[DIR.view] = 1; if (DIR.man) seen.men[DIR.man.id] = 1; seen.speeds[watch.speed] = 1; if (DIR.frozen) seen.frozen++; seen.low = Math.min(seen.low, DIR.cam.position.y); }
  }
  return JSON.stringify({ rows, outside, ck, mark, did, frames: seen.frames, frozen: seen.frozen, views: Object.keys(seen.views), men: Object.keys(seen.men), speeds: Object.keys(seen.speeds).map(Number).sort(), low: seen.low, err: !!fxFrame.err, t: simTime,
    log: window.__log.lines().slice(logs0).map(l => (l.match(/s (\\w+)\\s/) || [])[1]).reduce((a, t) => (a[t] = (a[t] || 0) + 1, a), {}) });
})()`;
const FOLLOW = `(() => {
  let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); renderer.render = () => {};
  P.directorCam = 1; P.gameMinutes = 10; gameMenu.stopBackdrop(); gameMenu.close(); fiveWatch(); const go = s => { for (let i = 0; i < s * 60; i++) { now += 1000 / 60; frame(now); each && each(); } }; let each = null; go(8);
  const look = () => DIR.cam.getWorldDirection(new THREE.Vector3()), q = () => DIR.cam.quaternion.clone(), deg = r => r * 180 / Math.PI, ang = (a, b) => { const d = a.clone().invert().multiply(b); return deg(2 * Math.atan2(Math.hypot(d.x, d.y, d.z), Math.abs(d.w))); }, head = d => deg(Math.atan2(-d.x, -d.z));
  const out = { men: [] }, h0 = head(look());
  for (let i = 0; i < 3; i++) {
    if (i === 0) dirFollow(CTX.att); else dirNext(); const p = DIR.man; now += 1000 / 60; frame(now);
    const q0 = q(); if (i === 0) out.start = Math.abs(head(look()) - h0); let m = dirAt(p), ry = m.rotation.y, x = m.position.x, z = m.position.z, ran = 0, turned = 0, cam = 0; if (i) out.next = Math.max(out.next || 0, ang(out.q, q0)); out.q = q0;
    each = () => { const g = dirAt(p), d = g.rotation.y - ry; turned += Math.abs(deg(Math.atan2(Math.sin(d), Math.cos(d)))); ry = g.rotation.y; ran += Math.hypot(g.position.x - x, g.position.z - z); x = g.position.x; z = g.position.z; cam = Math.max(cam, ang(q0, q())); }; go(20); each = null;
    out.men.push({ id: p.id, ran, turned, cam, same: DIR.man === p });
  }
  const b = head(look()); dirTurn(0.5, 10); go(0.1); const q1 = q(); out.stick = head(look()) - b; dirNext(); go(0.1); out.kept = ang(q1, q()); dirView('man'); go(0.1); out.again = ang(q1, q()); delete out.q;
  return JSON.stringify(out);
})()`;
(async () => {
  const play = async (mode, fps = 60, cam = 1) => { const b = await launch(), { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true }); try { const r = JSON.parse(await page.evaluate(RUN(mode, fps, cam))); r.errors = errors.filter(e => !/ERR_FAILED/.test(e)); return r; } finally { await b.close(); } };
  const diff = (a, b) => { let m = 0, at = -1; const n = Math.min(a.rows.length, b.rows.length); for (let i = 0; i < n; i++) for (let j = 0; j < a.rows[i].length; j++) { const d = Math.abs(a.rows[i][j] - b.rows[i][j]); if (d > 0 && at < 0) at = i; m = Math.max(m, d); } return { n, max: m, at }; };
  const [u, t] = await Promise.all([play('untouched'), play('touched')]), j = await play('camYaw'), d = diff(u, t), dj = diff(u, j);
  console.log(`touched: ${t.frames} frames for ${t.rows.length} steps (untouched ${u.frames}), frozen in ${t.frozen}; views ${t.views.join(' ')}; men followed ${t.men.length}; speeds ${t.speeds.join(' ')}; camera's lowest ${t.low.toFixed(2)} m`);
  console.log('  asked: ' + Object.entries(t.did).sort().map(([k, n]) => k + ' ' + n).join(', '));
  console.log(`GAME, touched against untouched: ${d.n} steps compared, largest difference ${d.max} m${d.at >= 0 ? ', first at step ' + d.at : ''}`);
  console.log(`JUDGE, the game's own camera turned: largest difference ${dj.max.toFixed(3)} m, first at step ${dj.at}`);
  console.log(`bug log checkpoints: untouched ${u.ck} (${u.outside} from outside), touched ${t.ck} (${t.outside}); marks from L3 + R3 with the stick over: ${t.mark}`);
  const T = new Set([...Object.keys(u.log), ...Object.keys(t.log)]); console.log('log lines that differ in number, untouched / touched: ' + ([...T].filter(k => (u.log[k] || 0) !== (t.log[k] || 0)).map(k => k + ' ' + (u.log[k] || 0) + '/' + (t.log[k] || 0)).join(', ') || 'none'));
  if (process.argv.includes('--off')) { const [a, b] = await Promise.all([play('untouched', 60, 0), play('untouched', 30, 0)]), [c, e] = await Promise.all([play('untouched', 30, 1), play('untouched', 144, 1)]), q = diff(a, b), r = diff(u, c), s = diff(u, e);
    console.log(`the old way (directorCam 0), 60 against 30 frames a second: ${q.max.toFixed(3)} m, first at step ${q.at}; with the director's camera 60 against 30: ${r.max} m, 60 against 144: ${s.max} m`); }
  const fb = await launch(), F = JSON.parse(await (await open(fb, ROOT, { freeze: true, noTitle: true })).page.evaluate(FOLLOW)); await fb.close();
  console.log('following: ' + F.men.map(m => `${m.id} ran ${m.ran.toFixed(0)} m and turned ${m.turned.toFixed(0)} degrees in 20 s, the camera turned ${m.cam.toFixed(6)}`).join('; '));
  console.log(`  starting to follow turned the picture by ${F.start.toFixed(6)} degrees; the next man by ${F.next.toFixed(6)}; the stick by ${F.stick.toFixed(1)}, and the next man after it by ${F.kept.toFixed(6)}, 5 pressed again by ${F.again.toFixed(6)}`);
  const bad = []; if (Math.max(F.start, F.next, F.kept, F.again, ...F.men.map(m => m.cam)) > 1e-4) bad.push('the camera turned by itself'); if (Math.abs(F.stick) < 1 || F.men.some(m => m.turned < 180 || !m.same)) bad.push('the follow test tried nothing'); if (d.max !== 0 || d.n < SECS * 120) bad.push('the game changed'); if (!(dj.max > 0)) bad.push('the judge sees nothing'); if (t.outside > u.outside) bad.push('more checkpoints from outside'); if (t.mark !== 1) bad.push('the mark'); if (t.low < 0.2) bad.push('under the floor');
  if (t.views.length < 7 || t.men.length < 10 || t.speeds.length < 6) bad.push('not everything was tried'); if (t.err || t.errors.length) bad.push('errors: ' + t.errors.join(' | '));
  console.log(bad.length ? 'DIRECTOR CHECK FAILED: ' + bad.join('; ') : 'Director check passed'); if (bad.length) process.exitCode = 1;
})().catch(e => { console.error('DIRECTOR CHECK FAILED: ' + (e && e.message || e)); process.exit(1); });
