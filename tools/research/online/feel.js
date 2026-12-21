// feel.js (N1): how late does a guest see his own player answer his stick? Measured in the real page, headless Chrome.
//   set CHROMIUM_PATH=... & node feel.js [oneWayMs 0] [trials 8]
// Host and guest are two separate browser windows (contexts), so both draw at full rate. Their link is the fake PeerJS of
// tools/lobby-test.js, but its BroadcastChannel is replaced by a relay through this Node script that holds every message
// oneWayMs before delivering it (an added network delay; the relay itself costs a little, measured with 0).
// A 2v2 lobby (the guest takes a seat, bots elsewhere). Each trial: the guest's stick is let go for 2 s, then pushed full in
// one direction; on the guest's clock we note the push, and the arrival of the first snapshot in which the guest's own
// player has moved 3 cm from where he stood. The drawing starts moving toward that snapshot from its arrival
// (blend between the last two snapshots, src/net.js netGuestFrame), so arrival = first visible movement.
'use strict';
const G = 'C:/Games/Claude/ZBallSwarm2/work/N1/game';
const { open, ROOT } = require(G + '/tools/page');
const fs = require('fs');
const D = +(process.argv[2] || 0), TRIALS = +(process.argv[3] || 8);
const src = fs.readFileSync(G + '/tools/lobby-test.js', 'utf8');
const FAKE = eval('(' + src.slice(src.indexOf('const FAKE = ') + 13, src.indexOf('};\n(async') + 1) + ')');
const SHIM = () => {
  window.__bcs = [];
  window.BroadcastChannel = class { constructor(n) { this.n = n; window.__bcs.push(this); } postMessage(m) { window.__relay(JSON.stringify(m)); } close() {} };
  window.__deliver = s => { const m = JSON.parse(s); for (const b of window.__bcs) if (b.onmessage) b.onmessage({ data: m }); };
};
(async () => {
  const browser = await require(G + '/node_modules/playwright').chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const pages = [];
  const mk = async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
    const me = pages.length;
    await ctx.exposeFunction('__relay', s => { setTimeout(() => { for (let i = 0; i < pages.length; i++) if (i !== me && pages[i]) pages[i].page.evaluate(x => window.__deliver(x), s).catch(() => {}); }, D); });
    await ctx.addInitScript(SHIM); await ctx.addInitScript(FAKE);
    const p = await open(ctx, ROOT, { freeze: false }); pages[me] = p; return p;
  };
  const H = await mk(), Gu = await mk();
  for (const P of [H, Gu]) await P.page.evaluate(() => { renderer.render = () => {}; });
  const wait = async (p, fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { if (await p.page.evaluate(fn)) return true; await p.page.waitForTimeout(100); } return false; };
  await H.page.evaluate(() => { hostPick.size = '2v2'; hostPick.pub = 'public'; hostLobby(); });
  if (!await wait(H, () => net.lobbyId)) throw new Error('no lobby');
  await Gu.page.evaluate(() => lobbyBrowse());
  if (!await wait(Gu, () => LV.found.length === 1 && !LV.busy)) throw new Error('not found');
  await Gu.page.evaluate(() => lobbyJoin(LV.found[0].id, LV.found[0].n));
  if (!await wait(Gu, () => net.role === 'guest' && net.me)) throw new Error('no seat');
  await H.page.evaluate(() => lobbyStart());
  await H.page.waitForTimeout(1500);
  // guest: scripted stick and a record of where his own player is in each snapshot
  await Gu.page.evaluate(() => {
    const W = window.__f = { stick: null, pushAt: 0, rows: [], frames: [] };
    input.sample = () => ({ x: W.stick ? W.stick.x : 0, y: W.stick ? W.stick.y : 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: { x: 0, y: 0, m: 0 } });
    const O = netApply;
    window.netApply = function (s) {
      const i = s.c ? s.c.indexOf(net.me) : -1;
      const pos = i === 0 ? [s.p[0], s.p[2]] : i === 1 ? [s.d[0], s.d[2]] : i === 2 && s.o.mate ? [s.o.mate.x, s.o.mate.z] : i === 3 && s.hl ? [s.hl.x, s.hl.z] : null;
      W.rows.push([performance.now(), pos, s.n]);
      return O(s);
    };
    let last = performance.now(); const F = () => { const t = performance.now(); W.frames.push(t - last); last = t; requestAnimationFrame(F); }; requestAnimationFrame(F);
  });
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]], res = [];
  for (let k = 0; k < TRIALS; k++) {
    await Gu.page.evaluate(() => { window.__f.stick = null; });
    await Gu.page.waitForTimeout(2000);
    const d = dirs[k % 4];
    await Gu.page.evaluate(d => { const W = window.__f; W.rows = []; W.pushAt = performance.now(); W.stick = { x: d[0], y: d[1] }; }, d);
    await Gu.page.waitForTimeout(1200);
    res.push(await Gu.page.evaluate(() => {
      const W = window.__f, r = W.rows; if (!r.length || !r[0][1]) return { err: 'no position', n: r.length };
      // where he stood: the last snapshot that arrived before the push (or the first after)
      const base = r[0][1];
      const hit = r.find(x => x[1] && Math.hypot(x[1][0] - base[0], x[1][1] - base[1]) > 0.03);
      return hit ? { ms: Math.round(hit[0] - W.pushAt) } : { err: 'never moved' };
    }));
  }
  const fr = await Gu.page.evaluate(() => { const a = window.__f.frames.slice(10).sort((x, y) => x - y); return +a[Math.floor(a.length / 2)].toFixed(1); });
  const ok = res.filter(r => r.ms != null).map(r => r.ms).sort((a, b) => a - b);
  console.log(JSON.stringify({ addedOneWayMs: D, trials: res, medianMs: ok[Math.floor(ok.length / 2)], minMs: ok[0], maxMs: ok[ok.length - 1], guestFrameMedianMs: fr, seat: await Gu.page.evaluate(() => net.me) }));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
