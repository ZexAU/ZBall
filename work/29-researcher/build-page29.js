// build-page29.js GAME OUT.html : the page "The sprint 2" as one file. Court, drawn man and stick are the page of Trial A5 and A6 (tools/motion-oneshot/man-a/page.html), the buttons are trial/trial.js; every change to either is listed here.
// Three men behind letters. The lot was drawn once, here, so that whoever reads the page's store later needs only this line. Comments stay here, not on the page
'use strict';
const LETTERS = { H: 'N2', P: 'N', T: 'L' };   // men29.js: N2 start, lean, arms while he drives, ball; N all of it; L as in topic 27
const fs = require('fs'), path = require('path'), G = path.resolve(process.argv[2]) + '/tools/motion-oneshot/', { bare } = require(G + 'trial/men.js'), { FLAGS } = require('./men29.js'), R = f => fs.readFileSync(f, 'utf8'), plain = f => bare(R(f)).replace(/if\s*\(typeof module[^\n]*/g, '');
let s = R(G + 'man-a/page.html'), t = R(G + 'trial/trial.js').replace('// Kept in', '//'), of = 's';
const swap = (src, a, b) => { const k = src.split(a).length - 1; if (k !== 1) throw Error(k + ' times: ' + a.slice(0, 80)); return src.replace(a, () => b); }, put = (a, b) => { s = swap(s, a, b); }, cut = (a, b, n) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('not there: ' + a.slice(0, 60)); s = s.slice(0, i) + n + s.slice(j); };
// the buttons: these letters, no second lot; he keeps his ball, or none, when the man is changed; he can be put somewhere (restart)
t = swap(t, 'L = i => String.fromCharCode(65 + i)', `L = i => '${Object.keys(LETTERS).join('')}'[i]`);
t = swap(t, 'if (!order) { order = men.map((_, i) => i); for (let i = N - 1;', 'order = men.map((_, i) => i); if (0) { for (let i = N - 1;');
t = swap(t, 'const { x, z, yaw } = man; cur = i;', 'const { x, z, yaw } = man, ball = !!man.ballOf; cur = i;'); t = swap(t, 'enter({ x, z, yaw }); show(); }', 'enter({ x, z, yaw, ball }); show(); }');
t = swap(t, 'return { step, get man() { return man; } };', 'return { step, restart: enter, get letter() { return L(cur); }, get man() { return man; } };');
t = plain0(t); function plain0(x) { return bare(x).replace(/if\s*\(typeof module[^\n]*/g, ''); }
// the page
s = s.split('/*TITLE*/').join('The sprint 2');
cut('<meta name="claude:search"', '<meta name="viewport"', '<meta name="claude:search" content="The sprint 2: a stick-drawn basketball player with a ball on a wooden court. Hold R2, Shift or the Sprint button and he sprints, with the ball or without it. Three men behind the letters ' + Object.keys(LETTERS).join(', ') + '; buttons to say which one is right and to mark a weird moment. Steer with a gamepad, W A S D or a finger; turn the camera with the right stick, the mouse or Q and E.">\n');
cut('h1{position', '#pad{', `#top{position:fixed;left:12px;top:12px;padding:8px 14px 12px;background:rgba(10,20,22,.84);border-radius:6px;width:316px}
h1{margin:0;font-size:26px;line-height:1.1}
p{margin:4px 0 8px;color:#b9c7c4;font-size:16px}
#top button{height:44px;width:100%;margin-top:6px;border:2px solid #f3efe6;border-radius:6px;background:transparent;color:#f3efe6;font:inherit;cursor:pointer}
#top button:hover{background:rgba(243,239,230,.16)}#top button:focus-visible{outline:3px solid #e2672c;outline-offset:2px}
#speed{margin:8px 0 0;font-size:20px;font-variant-numeric:tabular-nums}
`);
put('#low{position:fixed;right:26px;bottom:58px;', '#fast{position:fixed;right:26px;bottom:58px;width:104px;height:104px;border:0;border-radius:50%;background:#e2672c;color:#1b1310;font:inherit;touch-action:none;user-select:none;-webkit-user-select:none;display:none}\n#fast.on{background:#f3efe6}\n#low{position:fixed;right:144px;bottom:58px;');
cut('#ball{position:fixed', '#hand{', ''); put('#hand{position:fixed;right:26px;bottom:158px;', '#hand{position:fixed;right:26px;bottom:176px;'); put('#pad,#low,#hand{display:block}', '#pad,#low,#fast,#hand{display:block}');
put('@media(max-width:620px){#trial{top:196px!important}}', '@media(max-width:620px){#top{width:auto;right:196px;padding:6px 10px 10px}p{display:none}h1{font-size:20px}#trial{width:176px!important}#trial small{display:none}#top button{padding:0 4px}}');
cut('<h1>', '<div id="pad">', `<div id="top"><h1>The sprint 2</h1><p>Sprint: hold R2, or Shift<br>Steer: left stick, or W A S D<br>Camera: right stick, mouse, or Q and E<br>Start at one end: △ / Y, or R<br>Change hands: ✕ / A, or Space<br>Get down: hold L2, or C</p>
<button id="end" type="button">Start at one end</button><button id="ball" type="button">Take the ball away</button><div id="speed" aria-hidden="true">0.0 m/s</div></div>
`);
put('<button id="ball" type="button">Take the ball away</button>\n<small>', '<button id="fast" type="button">Sprint</button>\n<small>');
cut('<script>/*TRIAL*/', '<script type="module">', '<script>' + ['pool.js', 'pool-ball.js', 'arms.js'].map(f => plain(G + 'man-a/' + f)).join('\n') + '\n' + plain(__dirname + '/cycle-data.js') + '</script>\n<script>' + plain(__dirname + '/man-sprint29.js') + '\n' + plain(__dirname + '/ball-sprint29.js') + '</script>\n<script>' + t + `</script>
<script>const TOP = 7, men = ${JSON.stringify(Object.entries(LETTERS).map(([l, n]) => [l, FLAGS[n]]))}.map(([name, fl]) => { const Man = ManOf('a', fl), Ball = BallOf(Man, !!fl);
  return { name, Man, Ball, fixed: Man.clips, drop: ['log', 'says'], piece: m => m.gen ? 'sprint' : m.c.id,
    make: at => { const m = Man.make(at); m.last = Man.step(m, { x: 0, z: 0 }, 1 / 120); m.ballOf = at.ball === false ? null : Ball.make(m, m.last, at.hand || 1, { here: at.ball === true }); return m; },
    step: (m, s, dt) => { Man.sync(m); if (s.away) { if (m.ballOf) { Ball.take(m.ballOf, m); m.ballOf = null; } else m.ballOf = Ball.make(m, m.last, -1, { here: true }); } const b = m.ballOf; Man.SP.top = TOP * (b ? 0.95 : 1); if (b) { if (s.swap) Ball.swap(b); if (b.log.length > 40) b.log.length = 0; } if (m.says && m.says.length > 40) m.says.length = 0; return m.last = b ? Ball.go(b, m, s, dt) : Man.step(m, s, dt); } }; });</script>
`);
// keys: Shift sprints, C gets him down; R2 is button 7
put("(e.code === 'KeyC' || e.key === 'Shift') && !e.target.matches('input,textarea')) held.key = true;", "e.code === 'KeyC' && !e.target.matches('input,textarea')) held.key = true; if (e.key === 'Shift' && !e.target.matches('input,textarea')) held.run = true;");
put("if (e.code === 'KeyC' || e.key === 'Shift') held.key = false;", "if (e.code === 'KeyC') held.key = false; if (e.key === 'Shift') held.run = false;"); put("addEventListener('blur', () => held.key = false);", "addEventListener('blur', () => held.key = held.run = false);");
put("{ const b = $('low'), set = v => { held.touch = v; b.classList.toggle('on', v); };", "for (const [id, k] of [['low', 'touch'], ['fast', 'tapRun']]) { const b = $(id), set = v => { held[k] = v; b.classList.toggle('on', v); }; b.oncontextmenu = e => e.preventDefault();");
put('function stick() {', "function fast() { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected && g.buttons[7] && (g.buttons[7].pressed || g.buttons[7].value > 0.3)) return true; return !!(held.run || held.tapRun); }\nfunction stick() {");
// the edge of the court comes sooner the faster he is, and there is more floor round the lines: he needs some metres to stop
put('if (Math.abs(man.x) > CX - 0.3 && wx * man.x > 0) wx = 0; if (Math.abs(man.z) > CZ - 0.3 && wz * man.z > 0) wz = 0; return { x: wx, z: wz, low: low() };', "const room = v => 0.3 + 0.8 * Math.max(0, Math.abs(v) - 4); if (Math.abs(man.x) > CX - room(man.vx) && wx * man.x > 0) wx = 0; if (Math.abs(man.z) > CZ - room(man.vz) && wz * man.z > 0) wz = 0; return { x: wx, z: wz, low: low(), fast: fast() };");
put('WX = 16, WZ = 9.5', 'WX = 21, WZ = 14.5');
put('low: s.low };', 'low: s.low, fast: s.fast };');
put("trial = await Trial.start({ id: /*ID*/, men, dt: DT, at: { yaw: -Math.PI / 4 + Math.PI / 2 } })", "END = { x: -CX + 0.9, z: 0, yaw: Math.PI / 2 }, trial = await Trial.start({ id: 'the-sprint-2', men, dt: DT, at: END })"); put('cam.userData.yaw = Math.PI / 4;', 'cam.userData.yaw = 0.3; cam.userData.tilt = 14;');
// start at one end: button 3 of the pad, R. He looks down the court; ball or no ball stays as it was
put('let b0 = at(), b1 = b0,', "let fresh = false; const atEnd = () => { trial.restart({ ...END, ball: !!man.ballOf }); fresh = true; }; $('end').onclick = () => { atEnd(); $('end').blur(); }; addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.target.matches('input,textarea')) atEnd(); }); let y3 = false; let b0 = at(), b1 = b0,");
// the camera: right stick, Q and E, or drag. Nearer than on Trial A6
put('acc += el; press(); const s = stick();', "acc += el; press(); turnCam(el); const s = stick();");
put('function frame(now) {', `const spin = { l: 0, r: 0 }; addEventListener('keydown', e => { if (e.target.matches('input,textarea') || e.ctrlKey || e.metaKey) return; if (e.code === 'KeyQ') spin.l = 1; if (e.code === 'KeyE') spin.r = 1; }); addEventListener('keyup', e => { if (e.code === 'KeyQ') spin.l = 0; if (e.code === 'KeyE') spin.r = 0; }); addEventListener('blur', () => spin.l = spin.r = 0);
const tiltTo = v => cam.userData.tilt = Math.max(4, Math.min(60, v)); canvas.onpointerdown = e => canvas.setPointerCapture(e.pointerId); canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) { cam.userData.yaw -= e.movementX * 0.008; tiltTo(cam.userData.tilt + e.movementY * 0.2); } };
function turnCam(el) { let x = spin.r - spin.l, y = 0, b3 = false; for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) { const a = g.axes[2] || 0, c = g.axes[3] || 0; if (Math.abs(a) > 0.15) x += a; if (Math.abs(c) > 0.15) y += c; if (g.buttons[3] && g.buttons[3].pressed) b3 = true; } if (b3 && !y3) atEnd(); y3 = b3; cam.userData.yaw += x * 2.4 * el; if (y) tiltTo(cam.userData.tilt + y * 45 * el); }
function frame(now) {`);
put('while (acc >= DT) { P = J;', 'if (man !== trial.man) fresh = true; while (acc >= DT) { P = J;'); put('b1 = at(); b0 = b0 || b1; acc -= DT; }', 'b1 = at(); b0 = b0 || b1; if (fresh) { fresh = false; P = J; b0 = b1; } acc -= DT; }');
put('hh = 2.3 * Math.max(1, 0.8 / asp)', 'hh = 1.75 * Math.max(1, 0.9 / asp)'); put('p = 24 * Math.PI / 180', 'p = cam.userData.tilt * Math.PI / 180'); put('look = new THREE.Vector3((man = trial.man).x, 0.8, man.z)', 'look = new THREE.Vector3((man = trial.man).x, 0.95, man.z)');
put('k = 1 - Math.exp(-7 * el); look.x += (man.x + man.vx * 0.12 - look.x) * k; look.z += (man.z + man.vz * 0.12 - look.z) * k;', 'k = 1 - Math.exp(-7 * el); if (Math.hypot(man.x - look.x, man.z - look.z) > 6) { look.x = man.x; look.z = man.z; } look.x += (man.x + man.vx * 0.2 - look.x) * k; look.z += (man.z + man.vz * 0.2 - look.z) * k;');
put('Object.assign(window, { man, stickNow: stick, ballNow: () => ball }); requestAnimationFrame(frame);', `setInterval(() => $('speed').textContent = Math.hypot(man.vx, man.vz).toFixed(1) + ' m/s', 150);
{ const pad = $('pad'), nub = pad.firstElementChild, set = (x, y) => { touch.x = x; touch.y = y; nub.style.transform = 'translate(' + x * 40 + 'px,' + y * 40 + 'px)'; }, go = e => { const r = pad.getBoundingClientRect(); let x = (e.clientX - r.left - 66) / 46, y = (e.clientY - r.top - 66) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } set(x, y); }; pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); go(e); }; pad.onpointermove = e => { if (pad.hasPointerCapture(e.pointerId)) go(e); }; pad.onpointerup = pad.onpointercancel = () => set(0, 0); }
window.sprintPage = { now: () => ({ man: trial.letter, v: Math.hypot(man.vx, man.vz), piece: man.c.id, sprinting: !!man.gen, ball: !!man.ballOf, air: man.ballOf ? man.ballOf.state : null, x: man.x, z: man.z, yaw: man.yaw, cam: cam.userData.yaw, tilt: cam.userData.tilt, stick: stick() }) }; requestAnimationFrame(frame);`);
fs.writeFileSync(process.argv[3], s); console.log((s.length / 1e6).toFixed(2) + ' MB');
