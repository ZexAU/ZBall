// node try-page.js GAME PAGE OUT : opens the built page with no WebRTC, presses every button, plays with a made-up pad, reads the state back, takes stills
const [, , G, PG, OUT] = process.argv, { open, launch } = require(G + '/tools/page.js'), fs = require('fs');
(async () => {
  const b = await launch(), bad = [];
  // our own page (page.js would seed and mark it): served the same way, with the frame loop running
  const page0 = b.newPage.bind(b); b.newPage = async o => { const p = await page0(o); await p.addInitScript(() => { delete window.RTCPeerConnection; delete window.webkitRTCPeerConnection; Object.defineProperty(window, '__noTitle', { get: () => undefined, set: () => {} });
    window.__pad = null; navigator.getGamepads = () => window.__pad ? [window.__pad] : []; window.pad = (lx = 0, ly = 0, o = {}) => { window.__pad = { index: 0, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', connected: true, mapping: 'standard', timestamp: performance.now(), axes: [lx, ly, o.rx || 0, o.ry || 0], buttons: Array.from({ length: 17 }, (_, i) => { const v = (o.b || {})[i] || 0; return { value: v, pressed: v > .5, touched: v > 0 }; }) }; }; }); return p; };
  const { page, errors } = await open(b, PG, { viewport: { width: 1280, height: 760 } });
  const g = c => page.evaluate(c => { const v = (0, eval)(c); return v === undefined ? null : v; }, c), st = () => g('({on: duelOn(), way: DUEL.way, only: DUEL.only, team: DUEL.s && DUEL.s.team, phase: DUEL.phase, rounds: DUEL.rows.length, zoom: P.isoZoom, NM: !!NM.on, ctl: ctl.state, rtc: typeof RTCPeerConnection, t: +simTime.toFixed(1), me: H1.ctrl, he: A1.ctrl, say: document.getElementById("say").textContent})');
  const still = n => page.screenshot({ path: OUT + '/' + n + '.jpg', type: 'jpeg', quality: 80 });
  await page.waitForTimeout(2500); console.log('start', JSON.stringify(await st())); await still('start');
  for (const id of ['wH', 'mD', 'zoom', 'zoom', 'again', 'mA', 'wG', 'mS']) { await page.click('#' + id); await page.waitForTimeout(700); console.log(id, JSON.stringify(await st())); if (id === 'mD' || id === 'zoom') await still(id); }
  console.log('errors', JSON.stringify(errors.slice(0, 8))); await b.close();
})().catch(e => { console.log(String(e.stack || e)); process.exit(1); });
