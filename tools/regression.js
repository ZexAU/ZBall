// Regression check: loads index.html in headless Chromium, drives the game with a fixed script
// (walk, dribble, every pass, every shot mode, a poke, test shots, a drop test, the defender, sprint and protect) using seeded
// randomness, and compares positions, score and the session log with tools/baseline.txt.
//
//   npm install            (once)
//   npm run check          compare with the baseline
//   npm run check:update   accept the current behaviour as the new baseline
//
// Run it after any change meant to keep behaviour the same. When a change is meant to alter
// behaviour, look at the diff it prints, and update the baseline if the change is right.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), NM = path.join(ROOT, 'node_modules');
const BASE = path.join(__dirname, 'baseline.txt');
const UPDATE = process.argv.includes('--update');
// The page loads its libraries from a CDN; serve the same versions from node_modules instead.
const CDN = {
  'https://cdn.jsdelivr.net/npm/three@0.170.0/': NM + '/three/',
  'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/': NM + '/@dimforge/rapier3d-compat/',
  'https://cdn.jsdelivr.net/npm/lil-gui@0.20.0/': NM + '/lil-gui/',
};
const type = f => /\.m?js$/.test(f) ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.wasm') ? 'application/wasm' : 'text/html';

async function open(browser, root, opts) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', route => {
    const u = route.request().url();
    for (const [pre, dir] of Object.entries(CDN)) if (u.startsWith(pre)) return route.fulfill({ path: dir + u.slice(pre.length), contentType: type(u) });
    if (u.startsWith('http://game.test/')) { const f = path.join(root, u.slice(17).split('?')[0] || 'index.html'); return fs.existsSync(f) ? route.fulfill({ path: f, contentType: type(f) }) : route.fulfill({ status: 404, body: 'nf' }); }
    return route.abort();
  });
  await page.addInitScript(({ freeze }) => {
    let s = 12345; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__reseed = () => { s = 12345; };   // the script restarts the sequence, so objects created at load (three.js ids use Math.random) don't shift it
    try { localStorage.clear(); } catch (e) {}
    if (freeze) window.requestAnimationFrame = () => 0;
  }, { freeze: opts.freeze });
  await page.goto('http://game.test/index.html');
  try { await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000, polling: 100 }); }
  catch (e) { console.log('Page did not start. Errors:', errors, await page.evaluate(() => window.__log && window.__log.text())); throw e; }
  return { page, errors };
}

const SCRIPT = async () => {
  const D = window.__demo, out = [];
  window.__reseed();
  const snap = tag => { const b = D.ballBody.translation(), p = D.playerBody.translation(); out.push(tag + ' ball ' + [b.x, b.y, b.z].map(n => n.toFixed(6)) + ' player ' + [p.x, p.y, p.z].map(n => n.toFixed(6)) + ' ctl ' + D.ctl.state + ' score ' + D.score.makes + '/' + D.score.att + ' mate ' + D.mate.x.toFixed(5) + ',' + D.mate.z.toFixed(5)); };
  const pos = () => D.playerBody.translation(), DEF_GUARD = D.P.defGuard;
  if (D.defSetOn) D.defSetOn(false, true);   // the original script runs without the defender; the defender has its own section at the end
  D.sim(90, 0, 0); snap('idle');
  // walk to the ball until held
  for (let i = 0; i < 300 && D.ctl.state === 'free'; i++) { const b = D.ballBody.translation(), p = pos(); const yaw = D.camYaw(); const dx = b.x - p.x, dz = b.z - p.z; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; D.sim(1, x / l, y / l); }
  snap('pickup');
  D.sim(240, 1, 0.3); snap('dribble right');
  D.sim(240, -0.6, -1); snap('dribble back');
  D.sim(60, 0, 0); snap('stop');
  D.sim(1, 0, 0, { pass: true }); D.sim(300, 0, 0); snap('chest pass');
  if (D.ctl.state === 'mate') { D.sim(1, 0, 0, { pass: true }); D.sim(300, 0, 0); snap('called back'); }
  D.sim(200, 0.5, 0.5); snap('after');
  D.sim(1, 0, 0, { bounce: true }); D.sim(300, 0, 0); snap('bounce pass');
  D.sim(1, 0, 0, { pass: true }); D.sim(300, 0, 0); snap('call 2');
  D.sim(1, 0, 0, { lob: true }); D.sim(300, 0, 0); snap('lob');
  D.recallBall(); D.sim(300, 0, 0); snap('recall');
  D.sim(1, 0, 0, { shoot: true }); D.sim(400, 0, 0); snap('F shot');
  D.recallBall(); D.sim(200, 0, 0); snap('recall 2');
  D.stickShot.held = true; D.sim(1, 0, 0, { stickShot: true }); D.sim(55, 0, 0); D.stickShot.held = false; D.sim(400, 0, 0); snap('stick shot');
  D.P.shotMode = 'split'; D.recallBall(); D.sim(200, 0, 0);
  D.pl.jumpBuf = 0.12; D.sim(10, 0, 0); D.stickShot.held = true; D.sim(1, 0, 0, { stickShot: true }); D.sim(50, 0, 0); D.stickShot.held = false; D.sim(400, 0, 0); snap('split shot');
  D.P.shotMode = 'stick';
  D.recallBall(); D.sim(200, 0, 0); D.knockLoose({ x: 2, y: 1, z: 0.5 }, 'test'); D.sim(200, 0, 0); snap('poke');
  for (const s of [{ x: 8, z: 0 }, { x: 10, z: 3 }, { x: 6, z: -4 }, { x: -9, z: 1 }, { x: 12.2, z: 0.4 }]) { D.testShot(s); D.sim(500, 0, 0); snap('test shot ' + s.x + ',' + s.z); }
  D.placeBall(1.8, 1.2); D.sim(400, 0, 0); snap('drop test');
  // DEFENDER: guarding, a contested shot, a block, a dodged and a landed poke, guarding the teammate
  const snapD = tag => { const t = D.defBody.translation(); snap(tag); out[out.length - 1] += ' def ' + [t.x, t.y, t.z].map(n => n.toFixed(6)); };
  const stick = (wx, wz) => { const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const green = () => { D.stickShot.held = true; D.sim(1, 0, 0, { stickShot: true }); D.sim(55, 0, 0); D.stickShot.held = false; D.sim(400, 0, 0); };
  D.defSetOn(true); D.recallBall(); D.sim(240, 0, 0); snapD('defender guards');
  green(); snapD('contested shot');
  D.P.defGuard = 1.0; D.recallBall(); D.sim(240, 0, 0); green(); snapD('blocked shot'); D.P.defGuard = DEF_GUARD;
  D.recallBall(); D.sim(240, 0, 0);
  const H = D.hoopFor(pos().x); let st = stick(H.x - pos().x, H.z - pos().z); D.sim(240, st[0], st[1]); snapD('drive into defender (poked)');
  D.recallBall(); D.sim(240, 0, 0); st = stick(0, 1); D.sim(240, st[0], st[1]); snapD('dribble sideways');
  D.sim(120, 0, 0); st = stick(D.mate.x - pos().x, D.mate.z - pos().z); D.sim(1, st[0], st[1], { pass: true }); D.sim(300, 0, 0); snapD('pass to teammate');
  // STANCE: jog, sprint (R2) and back to a jog, then the protect stance (L2) shielding the dribble from the defender
  if (D.stance) {
    const snapS = tag => { snapD(tag); out[out.length - 1] += ' stance ' + D.stance.mode + ' speed ' + Math.hypot(D.pl.vx, D.pl.vz).toFixed(4) + ' yaw ' + D.pl.yaw.toFixed(4); };
    D.defSetOn(false, true); D.recallBall(); D.sim(240, 0, 0);
    st = stick(-1, 0); D.sim(120, st[0], st[1]); snapS('jog');
    D.sim(120, st[0], st[1], null, { sprint: true }); snapS('sprint');
    st = stick(0, 1); D.sim(30, st[0], st[1], null, { sprint: true }); snapS('sprint cut');
    D.sim(60, st[0], st[1]); snapS('back to jog');
    D.sim(120, 0, 0);
    D.defSetOn(true); D.recallBall(); D.sim(240, 0, 0); D.sim(30, 0.3, 0);
    D.sim(120, 0, 0, null, { protect: true }); snapS('protect');
    const dp = D.defBody.translation(), pp = pos(); st = stick(dp.x - pp.x, dp.z - pp.z);
    D.sim(240, st[0], st[1], null, { protect: true }); snapS('protect backing in');
    D.sim(60, 0, 0); snapS('protect released');
  }
  return out.join('\n') + '\n---LOG---\n' + window.__log.text();
};
const norm = t => t.split('\n').map(l => l.replace(/^\s*[\d.]+s /, '')).filter(l => !/Physics engine ready|Page opened|Screen \d/.test(l)).join('\n');


(async () => {
  const args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];   // WebGL without a GPU
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args } : { args });
  const { page, errors } = await open(browser, ROOT, { freeze: true });
  const got = norm(await page.evaluate(SCRIPT));
  await browser.close();
  const bad = errors.filter(e => !/Failed to load resource/.test(e));
  if (bad.length) { console.log('Page errors:\n' + bad.join('\n')); process.exitCode = 1; }
  if (UPDATE || !fs.existsSync(BASE)) { fs.writeFileSync(BASE, got); console.log('Baseline written (' + got.split('\n').length + ' lines).'); return; }
  const want = fs.readFileSync(BASE, 'utf8');
  if (got === want) { console.log('Same as baseline: behaviour unchanged.'); return; }
  const a = want.split('\n'), b = got.split('\n');
  let shown = 0;
  for (let i = 0; i < Math.max(a.length, b.length) && shown < 20; i++) if (a[i] !== b[i]) { console.log('line ' + (i + 1) + '\n  was: ' + (a[i] ?? '(none)') + '\n  now: ' + (b[i] ?? '(none)')); shown++; }
  console.log('Different from baseline. If the change is intended, run: npm run check:update');
  process.exitCode = 1;
})();
