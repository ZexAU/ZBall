// net-test.js: online play smoke test. Two tabs of one headless browser join one room over a BroadcastChannel (no
// internet), the guest walks the teammate with the keyboard and passes to the host, and both screens are compared.
//   node tools/net-test.js [--shots DIR]
const path = require('path');
const { open, launch, ROOT } = require('./page');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
(async () => {
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const H = await open(ctx, ROOT, { freeze: false }), G = await open(ctx, ROOT, { freeze: false });
  const fail = m => { console.log('FAIL: ' + m); process.exitCode = 1; };
  const code = await H.page.evaluate(() => window.__net.hostLocal());
  await G.page.evaluate(c => window.__net.joinLocal(c), code);
  await G.page.waitForTimeout(500);
  const roles = await Promise.all([H.page, G.page].map(p => p.evaluate(() => window.__net.net.role + (window.__net.net.link ? ' linked' : ''))));
  console.log('Room', code, 'roles', roles.join(', '));
  if (roles[0] !== 'host linked' || roles[1] !== 'guest linked') fail('not connected');
  // headless WebGL draws two tabs slowly, so waits count game time on the host, not wall time
  const waitSim = async sec => { const t0 = await H.page.evaluate(() => window.__net.simTime()); for (let i = 0; i < 600; i++) { await H.page.waitForTimeout(100); if (await H.page.evaluate(() => window.__net.simTime()) - t0 >= sec) return; } };
  const mateAt = p => p.evaluate(() => [window.__demo.mate.x, window.__demo.mate.z]);
  const m0 = await mateAt(H.page);
  await G.page.focus('#c'); await G.page.keyboard.down('KeyD'); await waitSim(1.5); await G.page.keyboard.up('KeyD');
  await waitSim(0.5);
  const m1 = await mateAt(H.page), g1 = await mateAt(G.page);
  const moved = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]), agree = Math.hypot(m1[0] - g1[0], m1[1] - g1[1]);
  console.log('Teammate moved ' + moved.toFixed(2) + ' m on the host; guest view off by ' + agree.toFixed(3) + ' m');
  if (moved < 1.0) fail('the guest did not move the teammate');
  if (agree > 0.3) fail('the guest sees the teammate somewhere else');
  // give the teammate the ball, the guest presses pass (G), the ball comes to the host
  await H.page.evaluate(() => window.__demo.mateGive());
  await waitSim(0.5);
  const gs = await G.page.evaluate(() => window.__demo.ctl.state);
  console.log('Guest sees ball state', gs);
  if (gs !== 'mate') fail('guest does not see the teammate holding the ball');
  await G.page.keyboard.down('KeyG'); await waitSim(0.2); await G.page.keyboard.up('KeyG'); await waitSim(2.5);
  const hs = await H.page.evaluate(() => window.__demo.ctl.state);
  console.log('After the friend\'s pass the host has the ball:', hs);
  if (hs !== 'held' && hs !== 'dribble') fail('the pass did not reach the host');
  if (shots) { await H.page.screenshot({ path: path.join(shots, 'host.png') }); await G.page.screenshot({ path: path.join(shots, 'guest.png') }); }
  const errs = [...H.errors, ...G.errors].filter(e => !/ERR_FAILED/.test(e));   // fonts and PeerJS are not served offline if (errs.length) fail('page errors: ' + errs.join(' | '));
  await browser.close();
  console.log(process.exitCode ? 'Online test failed' : 'Online test passed');
})();
