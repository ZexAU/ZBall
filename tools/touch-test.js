// M28: the touch layout on a phone (src/input.js touchUI), driven by real touch events (Chrome DevTools Input.dispatchTouchEvent,
// so the page sees trusted pointer events of type touch, several fingers at once). Landscape and portrait; a desktop page with no
// touch screen must draw nothing and change no input. Screenshots go to /tmp/touch-*.png (--shots DIR to put them elsewhere).
// CHROMIUM_PATH=/usr/bin/google-chrome node tools/touch-test.js
const { open, launch, ROOT } = require('./page');
const path = require('path');
const shotDir = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : '/tmp';
let fails = 0;
const real = errs => errs.filter(e => !/Failed to load resource/.test(e));   // the web font is not served offline
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

async function phone(browser, name, viewport) {
  console.log('\n== ' + name + ' ' + viewport.width + 'x' + viewport.height);
  const { page, errors } = await open(browser, ROOT, { freeze: false, noTitle: true, touch: true, viewport });
  await page.evaluate(() => {
    renderer.render = (() => { const r = renderer.render.bind(renderer); return (...a) => { if (window.__draw) r(...a); }; })();   // drawing only for screenshots (M21)
    P.touchControls = 'auto';
    const s = input.sample.bind(input); window.__in = null; input.sample = () => (window.__in = s());
  });
  const cdp = await page.context().newCDPSession(page);
  const fingers = new Map();
  const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...fingers.entries()].map(([id, p]) => ({ x: p.x, y: p.y, id })) });
  const down = async (id, x, y) => { fingers.set(id, { x, y }); await send('touchStart'); };
  const move = async (id, x, y) => { fingers.set(id, { x, y }); await send('touchMove'); };
  const up = async id => { const p = fingers.get(id); fingers.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [...fingers.entries()].map(([i, q]) => ({ x: q.x, y: q.y, id: i })) }); void p; };
  const wait = ms => page.waitForTimeout(ms);
  const box = async sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, shown: r.width > 0 && getComputedStyle(document.querySelector(s)).display !== 'none' }; }, sel);
  const st = () => page.evaluate(() => { const p = playerBody.translation(); return { x: p.x, z: p.z, y: p.y, grounded: pl.grounded, ctl: ctl.state, sprint: !!(window.__in && window.__in.sprint), mode: stance.mode, menu: gameMenu.open, src: window.__in }; });
  const logSince = async n => page.evaluate(n => window.__log.text().split('\n').slice(n), n);
  const logLen = () => page.evaluate(() => window.__log.text().split('\n').length);
  const ensureBall = async () => { for (let i = 0; i < 40; i++) { const s = await st(); if (s.ctl === 'held' || s.ctl === 'dribble') return true;
    if (i % 10 === 0) await page.evaluate(() => placeBall(0.9, 0.35)); await wait(150); } return false; };

  // first touch shows the layout (on an empty spot of the court: it lands in the joystick area, so it is also a tiny stick touch)
  const jx = viewport.width * 0.2, jy = viewport.height * 0.75;
  ok(!(await page.evaluate(() => document.querySelector('.touchui'))), 'nothing drawn before the first touch');
  await down(1, jx, jy); await wait(80); await up(1); await wait(200);
  const shown = await box('.touchui');
  ok(shown.shown, 'first touch shows the controls');
  for (const s of ['.tshoot', '.tjump', '.tpass', '.tmenu']) { const b = await box(s); ok(b.shown && b.w >= 64 && b.h >= 64, s.slice(1) + ' button ' + b.w.toFixed(0) + 'x' + b.h.toFixed(0) + ' px (at least 64)'); }

  await ensureBall();
  // drag moves (half way out: no sprint)
  let a = await st();
  await down(1, jx, jy); await move(1, jx + 25, jy - 25); await wait(700);
  let b = await st();
  const moved = Math.hypot(b.x - a.x, b.z - a.z);
  ok(moved > 0.3, 'drag moves the player ' + moved.toFixed(2) + ' m in 0.7 s, input ' + JSON.stringify({ x: +b.src.x.toFixed(2), y: +b.src.y.toFixed(2) }));
  // that way: the world direction the stick asks for (the camera mapping src/bot.js uses) against the way the player went
  const want = await page.evaluate(i => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw); return { x: i.x * -fz + i.y * fx, z: i.x * fx + i.y * fz }; }, b.src);
  const ang = Math.acos(Math.max(-1, Math.min(1, ((b.x - a.x) * want.x + (b.z - a.z) * want.z) / (moved * Math.hypot(want.x, want.z) || 1)))) * 180 / Math.PI;
  ok(ang < 30, 'the player went the way of the drag: ' + ang.toFixed(0) + ' degrees off the stick direction (up to 30 allowed: turning)');
  ok(!b.sprint, 'joystick at ' + (Math.hypot(25, 25) / 60 * 100).toFixed(0) + '% does not sprint (stance ' + b.mode + ')');
  await move(1, jx + 54, jy - 15); await wait(300);   // 93%: still no sprint
  b = await st(); ok(!b.sprint, 'joystick at ' + (Math.hypot(54, 15) / 60 * 100).toFixed(0) + '% (under 95%) does not sprint');
  await move(1, jx + 70, jy - 30); await wait(500);   // past the edge: full tilt
  b = await st(); ok(b.sprint && b.mode === 'sprint', 'full tilt sprints (input sprint ' + b.sprint + ', stance ' + b.mode + ')');
  await up(1); await wait(500);

  // Jump
  await ensureBall();
  const jb = await box('.tjump');
  const y0 = (await st()).y;
  await down(2, jb.x, jb.y); await wait(60); await up(2);
  let peak = y0, air = false;
  for (let i = 0; i < 12; i++) { await wait(50); const s = await st(); peak = Math.max(peak, s.y); if (!s.grounded) air = true; }
  ok(air && peak - y0 > 0.1, 'Jump jumps: off the floor ' + air + ', rose ' + (peak - y0).toFixed(2) + ' m');
  await wait(900);

  // joystick and Shoot together; Shoot held 0.5 s, then released: a shot with a meter reading
  await ensureBall();
  const sb = await box('.tshoot');
  let n = await logLen();
  a = await st();
  await down(1, jx, jy); await move(1, jx + 30, jy - 20);
  await wait(250);
  await down(3, sb.x, sb.y); await wait(500);
  b = await st();
  const both = b.src && Math.hypot(b.src.x, b.src.y) > 0.3 && b.src.rs.m === 1;
  await up(3); await wait(80); await up(1);
  await wait(1500);
  let L = await logSince(n);
  const meter = L.find(l => /Meter .* at \d+%/.test(l));
  ok(both, 'joystick and Shoot together: stick ' + (b.src ? Math.hypot(b.src.x, b.src.y).toFixed(2) : '-') + ', right stick m ' + (b.src && b.src.rs.m));
  ok(!!meter, 'Shoot held 0.5 s and released makes a shot: ' + (meter ? meter.trim().slice(0, 140) : L.filter(l => /SHOT/.test(l)).slice(0, 3).join(' | ')));
  await wait(1500);

  // Pass with a teammate
  await page.evaluate(() => { mateSetOn(true); });
  await wait(1500);
  await ensureBall();
  n = await logLen();
  const pb = await box('.tpass');
  await down(4, pb.x, pb.y); await wait(60); await up(4); await wait(1200);
  L = await logSince(n);
  const pass = L.find(l => /Passing to teammate|PASS/.test(l));
  ok(!!pass, 'Pass with a teammate passes: ' + (pass ? pass.trim().slice(0, 120) : 'no PASS line'));
  await wait(800);

  // screenshot of the game with the controls (a finger on the joystick so it shows)
  await down(1, jx, jy); await move(1, jx + 30, jy - 10); await wait(100);
  await page.evaluate(() => { window.__draw = true; }); await wait(400);
  await page.screenshot({ path: path.join(shotDir, 'touch-' + name + '.png') });
  await page.evaluate(() => { window.__draw = false; });
  await up(1); await wait(200);

  // Menu button opens the pause menu; the joystick moves the focus; Shoot opens a row; Jump goes back and closes
  const mb = await box('.tmenu');
  await down(5, mb.x, mb.y); await wait(60); await up(5); await wait(300);
  let m = await page.evaluate(() => ({ open: gameMenu.open, focus: (document.querySelector('#menu .sel, #menu .focus, #menu [aria-selected=true]') || {}).textContent || '', path: document.querySelector('#menu') && document.querySelector('#menu').innerText.split('\n')[0] }));
  ok(m.open, 'Menu button opens the pause menu (' + m.path + ')');
  const f0 = m.focus;
  const zb = await box('.tzone');
  const zx = zb.x, zy = zb.y;
  await down(1, zx, zy); await move(1, zx, zy + 50); await wait(150); await up(1); await wait(150);
  m = await page.evaluate(() => ({ focus: (document.querySelector('#menu .sel, #menu .focus, #menu [aria-selected=true]') || {}).textContent || '' }));
  ok(m.focus !== f0, 'joystick down moves the focus: "' + f0.trim().slice(0, 30) + '" -> "' + m.focus.trim().slice(0, 30) + '"');
  // on to Settings (a row that opens a screen; Reset ball, the row under Resume, acts and closes the menu)
  const focusTxt = () => page.evaluate(() => ((document.querySelector('#menu .sel, #menu .focus, #menu [aria-selected=true]') || {}).textContent || '').trim());
  for (let i = 0; i < 9 && !/^Settings/.test(await focusTxt()); i++) { await down(1, zx, zy); await move(1, zx, zy + 50); await wait(150); await up(1); await wait(150); }
  console.log('     focus on "' + (await focusTxt()).slice(0, 30) + '"');
  const t0 = await page.evaluate(() => document.querySelector('#menu').innerText.slice(0, 200));
  const sb2 = await box('.tshoot');
  await down(3, sb2.x, sb2.y); await wait(60); await up(3); await wait(300);
  const t1 = await page.evaluate(() => document.querySelector('#menu').innerText.slice(0, 200));
  ok(t1 !== t0, 'Shoot opens the row: screen now "' + t1.split('\n').slice(0, 3).join(' / ') + '"');
  await page.evaluate(() => { window.__draw = true; }); await wait(400);
  await page.screenshot({ path: path.join(shotDir, 'touch-' + name + '-menu.png') });
  await page.evaluate(() => { window.__draw = false; });
  const jb2 = await box('.tjump');
  for (let i = 0; i < 4 && await page.evaluate(() => gameMenu.open); i++) { await down(2, jb2.x, jb2.y); await wait(60); await up(2); await wait(300); }
  ok(!(await page.evaluate(() => gameMenu.open)), 'Jump goes back, and closes the menu');
  ok(real(errors).length === 0, 'no page errors' + (real(errors).length ? ': ' + real(errors).slice(0, 2).join(' | ') : ''));
  await page.close();
}

async function desktop(browser) {
  console.log('\n== desktop, no touch screen');
  const { page, errors } = await open(browser, ROOT, { freeze: false, noTitle: true });
  await page.evaluate(() => { renderer.render = () => {}; P.touchControls = 'auto'; const s = input.sample.bind(input); window.__ins = []; input.sample = () => { const r = s(); window.__ins.push(JSON.stringify(r)); return r; }; });
  await page.mouse.click(300, 600); await page.mouse.click(1000, 600);
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => ({ el: !!document.querySelector('.touchui'), touch: navigator.maxTouchPoints, src: input.source ? input.source() : null, moved: window.__ins.slice(-20).some(s => { const o = JSON.parse(s); return o.x || o.y || o.jump || o.pass || (o.rs && o.rs.m); }) }));
  ok(!r.el, 'desktop: nothing drawn (maxTouchPoints ' + r.touch + ')');
  ok(!r.moved, 'desktop: clicks give no input');
  ok(real(errors).length === 0, 'desktop: no page errors' + (real(errors).length ? ': ' + real(errors).slice(0, 2).join(' | ') : ''));
  await page.close();
}

(async () => {
  const browser = await launch();
  try {
    await desktop(browser);
    await phone(browser, 'landscape', { width: 844, height: 390 });
    await phone(browser, 'portrait', { width: 390, height: 844 });
  } finally { await browser.close(); }
  console.log('\n' + (fails ? fails + ' FAILED' : 'touch test passed'));
  process.exitCode = fails ? 1 : 0;
})();
