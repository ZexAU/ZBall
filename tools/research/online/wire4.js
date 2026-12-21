// wire4.js (N1): what the wire carries in a 2v2 lobby with the host and 0..3 guests, in the real page (headless Chrome),
// over the fake PeerJS of tools/lobby-test.js (BroadcastChannel, no internet, no real network delay).
//   set CHROMIUM_PATH=...chrome.exe & node wire4.js [guests 3] [seconds 20]
// The host's link to each guest is wrapped to count messages and JSON bytes by kind; each guest counts snapshots it
// draws. Also: the host's time in netHostTick (building and sending) per snapshot, with that many guests.
'use strict';
const G = 'C:/Games/Claude/ZBallSwarm2/work/N1/game';
const { open, launch, ROOT } = require(G + '/tools/page');
const fs = require('fs');
const NG = +(process.argv[2] || 3), SECS = +(process.argv[3] || 20);
const src = fs.readFileSync(G + '/tools/lobby-test.js', 'utf8');
const FAKE = eval('(' + src.slice(src.indexOf('const FAKE = ') + 13, src.indexOf('};\n(async') + 1) + ')');
(async () => {
  const browser = await require(G + '/node_modules/playwright').chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] }), ctx = await browser.newContext({ viewport: { width: 800, height: 500 } });
  await ctx.addInitScript(FAKE);
  const H = await open(ctx, ROOT, { freeze: false }), guests = [];
  for (let i = 0; i < NG; i++) guests.push(await open(ctx, ROOT, { freeze: false }));
  const wait = async (p, fn, ms = 12000) => { for (let t = 0; t < ms; t += 100) { if (await p.page.evaluate(fn)) return true; await p.page.waitForTimeout(100); } return false; };
  for (const P of [H, ...guests]) await P.page.evaluate(() => { renderer.render = () => {}; });
  await H.page.evaluate(() => { hostPick.size = '2v2'; hostPick.pub = 'public'; hostLobby(); });
  await wait(H, () => net.lobbyId);
  for (const P of guests) {
    await P.page.evaluate(() => lobbyBrowse());
    await wait(P, () => LV.found.length === 1 && !LV.busy);
    await P.page.evaluate(() => lobbyJoin(LV.found[0].id, LV.found[0].n));
    await wait(P, () => net.role === 'guest' && net.me && LV.L);
  }
  await H.page.evaluate(() => lobbyStart());
  await H.page.bringToFront();   // only the front tab gets full-rate frames in headless Chrome: the host's rate is what is measured
  await H.page.waitForTimeout(2000);
  // count on the host: every send to every guest, by kind; time in netHostTick
  await H.page.evaluate(() => {
    window.__w = { byKind: {}, perGuest: [], tick: [], t0: performance.now() };
    net.guests.forEach((g, i) => { const s = g.link.send; window.__w.perGuest[i] = { n: 0, b: 0 }; g.link.send = o => { const j = JSON.stringify(o), k = o.k; const e = window.__w.byKind[k] = window.__w.byKind[k] || { n: 0, b: 0, max: 0 }; e.n++; e.b += j.length; e.max = Math.max(e.max, j.length); window.__w.perGuest[i].n++; window.__w.perGuest[i].b += j.length; s(o); }; });
    netSyncLink();
    const T = netHostTick; window.netHostTick = function (dt) { const t = performance.now(), before = net.snapSeq; T(dt); if (net.snapSeq !== before) window.__w.tick.push(performance.now() - t); };
    window.__w.in = { n: 0, b: 0 }; const O = netOnData; window.netOnData = function (d, g) { if (d && d.k === 'in') { window.__w.in.n++; window.__w.in.b += JSON.stringify(d).length; } return O(d, g); };
  });
  for (const P of guests) await P.page.evaluate(() => { window.__g = { n: 0, gaps: [], last: 0 }; const O = netApply; window.netApply = function (s) { const t = performance.now(); if (window.__g.last) window.__g.gaps.push(t - window.__g.last); window.__g.last = t; window.__g.n++; return O(s); }; });
  await H.page.waitForTimeout(SECS * 1000);
  const h = await H.page.evaluate(() => { const w = window.__w, secs = (performance.now() - w.t0) / 1000, t = w.tick.sort((a, b) => a - b); return { secs: +secs.toFixed(1), guests: net.guests.length, ctl: players.map(p => p.id + ':' + p.ctrl).join(' '), byKind: Object.fromEntries(Object.entries(w.byKind).map(([k, e]) => [k, { perSec: +(e.n / secs).toFixed(1), meanBytes: Math.round(e.b / e.n), maxBytes: e.max, kbitPerSec: Math.round(e.b * 8 / secs / 1000) }])), uploadKbitPerSecTotal: Math.round(w.perGuest.reduce((a, g) => a + g.b, 0) * 8 / secs / 1000), perGuestKbit: w.perGuest.map(g => Math.round(g.b * 8 / secs / 1000)), inputsReceivedPerSec: +(w.in.n / secs).toFixed(1), inputMeanBytes: Math.round(w.in.b / Math.max(1, w.in.n)), downloadKbitPerSec: Math.round(w.in.b * 8 / secs / 1000), hostTickMs: { median: +t[Math.floor(t.length / 2)].toFixed(2), p95: +t[Math.floor(t.length * 0.95)].toFixed(2) }, snapsSent: w.tick.length }; });
  const g = [];
  for (const P of guests) g.push(await P.page.evaluate(() => { const a = window.__g.gaps.sort((x, y) => x - y); return { me: net.me, snapsDrawnPerSec: null, n: window.__g.n, gapMedianMs: a.length ? +a[Math.floor(a.length / 2)].toFixed(1) : null, gapP95Ms: a.length ? +a[Math.floor(a.length * 0.95)].toFixed(1) : null }; }));
  console.log(JSON.stringify({ host: h, guests: g }, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
