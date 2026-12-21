// measure.js (CN1 checker): before reading N1's scripts, measure today's online build by itself.
//  1. snapshot size (bytes of the JSON PeerJS would send, serialization 'json') and rate, 1v1 team and 2v2
//  2. the delay a guest has on their own player (the teammate body) against the host on their own player,
//     both measured stick-down -> first drawn movement, over a local BroadcastChannel (zero network delay).
// Usage: node measure.js <gameDir> [reps]
const path = require('path');
const GAME = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'game'));
const REPS = +(process.argv[3] || 8);
const { open, openPopup, launch, ROOT } = require(path.join(GAME, 'tools', 'page.js'));
const wall = () => performance.timeOrigin + performance.now();

const HOOK = () => {
  const T = () => performance.timeOrigin + performance.now();
  window.__m = { sent: [], stick: null, stickAt: 0, frames: [] };
  const pm = BroadcastChannel.prototype.postMessage;
  BroadcastChannel.prototype.postMessage = function (m) {
    try { if (m && m.d && m.d.k) window.__m.sent.push({ k: m.d.k, t: T(), len: new TextEncoder().encode(JSON.stringify(m.d)).length, keys: m.d.k === 'snap' ? Object.keys(m.d) : null, o: m.d.k === 'snap' ? Object.fromEntries(Object.entries(m.d.o || {}).map(([k, v]) => [k, JSON.stringify(v).length])) : null, dom: m.d.dom ? JSON.stringify(m.d.dom).length : 0, ks: m.d.k === 'snap' ? Object.fromEntries(Object.entries(m.d).map(([k, v]) => [k, JSON.stringify(v).length])) : null, P: m.d.P ? JSON.stringify(m.d.P).length : 0 }); } catch (e) {}
    return pm.call(this, m);
  };
  const s0 = input.sample.bind(input);
  input.sample = function () { const p = s0(); const st = window.__m.stick; return st ? Object.assign({}, p, { x: st.x, y: st.y }) : p; };
};

(async () => {
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const H = await open(ctx, ROOT, { freeze: false }), G = await openPopup(H.page, ROOT, { freeze: false });
  for (const T of [H, G]) await T.page.evaluate(() => { renderer.render = () => {}; });
  for (const T of [H, G]) await T.page.evaluate(HOOK);
  // guest: record the drawn teammate position each frame (the same blend loop.js:85 draws with)
  await G.page.evaluate(() => {
    const T = () => performance.timeOrigin + performance.now();
    const f0 = netGuestFrame;
    netGuestFrame = function () { const a = f0(); const mx = mate.px + (mate.x - mate.px) * a, mz = mate.pz + (mate.z - mate.pz) * a; window.__m.frames.push({ t: T(), x: mx, z: mz, rx: mate.x, rz: mate.z }); if (window.__m.frames.length > 4000) window.__m.frames.splice(0, 2000); return a; };
  });
  // host: record its own player's body and the teammate each frame
  await H.page.evaluate(() => {
    const T = () => performance.timeOrigin + performance.now();
    const f0 = netHostTick;
    netHostTick = function (dt) { const p = playerBody.translation(); window.__m.frames.push({ t: T(), x: p.x, z: p.z, mx: mate.x, mz: mate.z }); if (window.__m.frames.length > 4000) window.__m.frames.splice(0, 2000); return f0(dt); };
  });
  const code = await H.page.evaluate(() => window.__net.hostLocal());
  await G.page.evaluate(c => window.__net.joinLocal(c), code);
  await H.page.waitForTimeout(3000);
  const roles = await Promise.all([H.page, G.page].map(p => p.evaluate(() => window.__net.net.role + (window.__net.net.link ? ' linked' : ''))));
  console.log('roles', roles.join(', '));

  // ---- 1. snapshot size, 1v1 team (ball with the host)
  const sizes = async (label, secs) => {
    await H.page.evaluate(() => { window.__m.sent = []; });
    await H.page.waitForTimeout(secs * 1000);
    const s = await H.page.evaluate(() => window.__m.sent);
    const snaps = s.filter(m => m.k === 'snap'), L = snaps.map(m => m.len).sort((a, b) => a - b);
    const dur = (snaps[snaps.length - 1].t - snaps[0].t) / 1000;
    const q = p => L[Math.min(L.length - 1, Math.floor(p * L.length))];
    const sum = L.reduce((a, b) => a + b, 0);
    const big = snaps.reduce((a, m) => (m.len > a.len ? m : a), snaps[0]);
    const avgO = {}; for (const m of snaps) for (const k in m.o) avgO[k] = (avgO[k] || 0) + m.o[k] / snaps.length;
    const domShare = snaps.reduce((a, m) => a + m.dom, 0) / sum, PShare = snaps.reduce((a, m) => a + m.P, 0) / sum;
    console.log(`\n[${label}] ${snaps.length} snapshots in ${dur.toFixed(1)} s = ${(snaps.length / dur).toFixed(1)} /s; bytes median ${q(0.5)}, p10 ${q(0.1)}, p90 ${q(0.9)}, max ${L[L.length - 1]}, mean ${(sum / L.length).toFixed(0)}`);
    console.log(`  -> ${(sum / dur / 1000).toFixed(1)} kB/s per guest (JSON text, before SCTP/DTLS/UDP/IP headers); dom ${(100 * domShare).toFixed(0)}% of bytes, settings P ${(100 * PShare).toFixed(0)}%`);
    console.log('  mean bytes per state object in o:', Object.entries(avgO).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', '));
    const avgK = {}; for (const m of snaps) for (const k in m.ks) avgK[k] = (avgK[k] || 0) + m.ks[k] / snaps.length;
    console.log('  mean bytes per top-level key:', Object.entries(avgK).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', '));
    console.log('  largest snapshot keys:', big.keys.join(','));
    const ins = await G.page.evaluate(() => window.__m.sent.filter(m => m.k === 'in').slice(-200).map(m => m.len));
    if (ins.length) console.log(`  guest input messages: ${ins.length} recent, bytes median ${ins.sort((a, b) => a - b)[ins.length >> 1]}`);
    return { label, n: snaps.length, rate: snaps.length / dur, median: q(0.5), p90: q(0.9), max: L[L.length - 1], mean: sum / L.length, kBps: sum / dur / 1000 };
  };
  const out = { team1v1: await sizes('1v1 team, idle', 6) };

  // ---- 2. delay on one's own player
  const stepTest = async (who, page, field) => {
    const res = [];
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let i = 0; i < REPS; i++) {
      // stand still 1.5 s, then hold a direction for 0.8 s
      await G.page.evaluate(() => { window.__m.stick = { x: 0, y: 0 }; }); await H.page.evaluate(() => { window.__m.stick = { x: 0, y: 0 }; });
      await page.waitForTimeout(1500);
      const [dx, dy] = dirs[i % 4];
      const t0 = await page.evaluate(([dx, dy]) => { window.__m.frames = []; window.__m.stick = { x: dx, y: dy }; return performance.timeOrigin + performance.now(); }, [dx, dy]);
      await page.waitForTimeout(800);
      const fr = await page.evaluate(() => window.__m.frames);
      await page.evaluate(() => { window.__m.stick = { x: 0, y: 0 }; });
      if (!fr.length) continue;
      const b = fr[0], f = fr.find(q => Math.hypot(q[field[0]] - b[field[0]], q[field[1]] - b[field[1]]) > 0.005);
      const hf = who === 'guest' ? await H.page.evaluate(() => window.__m.frames) : null;
      let hostMoved = null;
      if (hf && hf.length) { const hb = hf.find(q => q.t >= t0) || hf[0]; const hm = hf.find(q => q.t >= t0 && Math.hypot(q.mx - hb.mx, q.mz - hb.mz) > 0.005); hostMoved = hm ? hm.t - t0 : null; }
      // frame spacing on the measuring page
      const gaps = fr.slice(1).map((q, j) => q.t - fr[j].t).sort((a, b) => a - b);
      res.push({ ms: f ? f.t - t0 : null, hostMoved, frameMs: gaps[gaps.length >> 1] });
    }
    const v = res.map(r => r.ms).filter(x => x != null).sort((a, b) => a - b);
    const hm = res.map(r => r.hostMoved).filter(x => x != null).sort((a, b) => a - b);
    console.log(`\n[${who} own player, stick down -> first drawn movement > 5 mm] n=${v.length}: median ${v[v.length >> 1].toFixed(0)} ms, min ${v[0].toFixed(0)}, max ${v[v.length - 1].toFixed(0)}; frame median ${res[0].frameMs.toFixed(1)} ms` + (hm.length ? `; the host's own copy moved after median ${hm[hm.length >> 1].toFixed(0)} ms` : ''));
    console.log('  each:', res.map(r => (r.ms == null ? '-' : r.ms.toFixed(0)) + (r.hostMoved != null ? '/' + r.hostMoved.toFixed(0) : '')).join(' '));
    return { who, n: v.length, median: v[v.length >> 1], min: v[0], max: v[v.length - 1], hostMovedMedian: hm.length ? hm[hm.length >> 1] : null, all: res };
  };
  out.hostOwn = await stepTest('host', H.page, ['x', 'z']);
  out.guestOwn = await stepTest('guest', G.page, ['x', 'z']);

  // ---- 3. 2v2: friend on their own body, bots the other two
  await H.page.evaluate(() => { P.teamSize = 2; if (typeof bindFor === 'function') bindFor(teamLead(roles.pl)); });
  await H.page.waitForTimeout(1500);
  const two = await H.page.evaluate(() => typeof twoOn === 'function' && twoOn());
  console.log('\n2v2 on:', two);
  out.two2v2 = await sizes('2v2 team, game running', 6);
  out.errors = { host: H.errors.slice(0, 5), guest: G.errors.slice(0, 5) };
  console.log('\npage errors:', JSON.stringify(out.errors));
  require('fs').writeFileSync(path.join(__dirname, 'measure-result.json'), JSON.stringify(out, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
