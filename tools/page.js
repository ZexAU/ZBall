// page.js: opens the game in headless Chromium for the tools in this folder. The CDN libraries are
// served from node_modules, Math.random is seeded, saved settings are cleared, and with freeze the
// frame loop is stopped so a tool steps the physics itself through window.__demo.sim.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
// --gait classic|planted on a tool's command line does what ZBALL_GAIT does (M57: npm run check pins the animation-reference checks to
// the classic gait they were written for, on any OS)
const GAIT_ARG = (i => i >= 0 ? process.argv[i + 1] : '')(process.argv.indexOf('--gait')) || process.env.ZBALL_GAIT || '';
const ROOT = path.join(__dirname, '..'), NM = path.join(ROOT, 'node_modules');
// The page loads its libraries from a CDN; serve the same versions from node_modules instead.
const CDN = {
  'https://cdn.jsdelivr.net/npm/three@0.170.0/': NM + '/three/',
  'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/': NM + '/@dimforge/rapier3d-compat/',
  'https://cdn.jsdelivr.net/npm/lil-gui@0.20.0/': NM + '/lil-gui/',
};
const type = f => /\.m?js$/.test(f) ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.wasm') ? 'application/wasm' : 'text/html';

const serve = root => route => {
    const u = route.request().url();
    for (const [pre, dir] of Object.entries(CDN)) if (u.startsWith(pre)) return route.fulfill({ path: dir + u.slice(pre.length), contentType: type(u) });
    if (u.startsWith('http://game.test/')) { const f = path.join(root, u.slice(17).split('?')[0] || 'index.html'); return fs.existsSync(f) ? route.fulfill({ path: f, contentType: type(f) }) : route.fulfill({ status: 404, body: 'nf' }); }
    return route.abort();
};
const initPage = ({ freeze, noTitle, gait, apx }) => {
    let s = 12345; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__reseed = () => { s = 12345; };   // the script restarts the sequence, so objects created at load (three.js ids use Math.random) don't shift it
    try { localStorage.clear(); if (gait) localStorage.setItem('zball.anim.v1', JSON.stringify(Object.assign({ animGait: gait }, JSON.parse(apx || '{}')))); } catch (e) {}   // ZBALL_GAIT=planted runs any tool on the planted gait (T30)
    if (freeze) window.requestAnimationFrame = () => 0;
    if (!freeze || noTitle) window.__noTitle = true;   // tools that run the frame loop start in the game, not on the main menu (src/main.js)
  };
async function open(browser, root, opts) {
  const page = await browser.newPage({ viewport: opts.viewport || { width: 1280, height: 800 }, ...(opts.touch ? { hasTouch: true, isMobile: true } : {}) });   // opts.touch: a phone with a touch screen (M28)
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', serve(root));
  await page.addInitScript(initPage, { freeze: opts.freeze, noTitle: opts.noTitle, gait: GAIT_ARG, apx: process.env.ZBALL_AP || '' });
  await page.goto('http://game.test/index.html');
  try { await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000, polling: 100 }); }
  catch (e) { console.log('Page did not start. Errors:', errors, await page.evaluate(() => window.__log && window.__log.text())); throw e; }
  return { page, errors };
}

// A second game page as a popup window of `opener` (same context, so a local room's BroadcastChannel reaches it). Two pages of one
// context opened with newPage are tabs of one window, and headless Chromium gives the tab behind far fewer frames (M25, the online
// test); a popup is a window of its own, so both pages run alike. Same files, seeded random and start-up as open().
async function openPopup(opener, root, opts) {
  const ctx = opener.context(), errors = [];
  await ctx.route('**/*', serve(root));
  await ctx.addInitScript(initPage, { freeze: opts.freeze, noTitle: opts.noTitle, gait: GAIT_ARG, apx: process.env.ZBALL_AP || '' });
  const [page] = await Promise.all([ctx.waitForEvent('page'), opener.evaluate(() => { window.open('http://game.test/index.html', '_blank', 'popup,width=1280,height=800'); })]);
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  try { await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000, polling: 100 }); }
  catch (e) { console.log('Page did not start. Errors:', errors, await page.evaluate(() => window.__log && window.__log.text())); throw e; }
  return { page, errors };
}


// WebGL without a GPU. CHROMIUM_PATH picks a browser other than Playwright's own.
async function launch() {
  const args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  return chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args } : { args });
}
module.exports = { open, openPopup, launch, ROOT };
