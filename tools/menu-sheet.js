// menu-sheet.js: `node tools/menu-sheet.js [OUTDIR]` walks every screen the menus build (main menu, each pause menu, every sub-screen,
// the side-select setup screens, Rules) with a fake pad, and saves one PNG per screen plus an index (screens.json) for the contact
// sheets (tools/menu-sheet.py). It also shots My Player, Stats, the lobby and the Animations viewer where they can be reached
// without a real game. It changes nothing in the game. Needs CHROMIUM_PATH like the other browser tools.
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page');
const OUT = process.argv[2] || path.join(ROOT, 'out', 'menu-sheet');
fs.mkdirSync(OUT, { recursive: true });
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
(async () => {
  const browser = await launch(), { page, errors } = await open(await browser.newContext(), ROOT, { freeze: true });
  await page.evaluate(() => {
    const pad = { index: 0, connected: true, id: 'fake', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad];
    const BTN = { cross: 0, circle: 1, options: 9, up: 12, down: 13, left: 14, right: 15 };
    const frame = () => gameMenu.filter(input.sample());
    window.__tap = n => { pad.buttons[BTN[n]].pressed = true; frame(); pad.buttons[BTN[n]].pressed = false; frame(); };
    frame(); frame();
    window.__rows = () => [...document.querySelectorAll('#menu li:not(.sec)')].map(l => ({ name: (l.querySelector('.name') || {}).textContent || '', val: ((l.querySelector('.val') || {}).textContent || '').trim(), sel: l.classList.contains('sel'), off: l.classList.contains('off') }));
    window.__head = () => { const e = document.querySelector('#menu li.sec'); return e ? e.textContent : ''; };
    window.__side = () => !!document.querySelector('#menu .side');
  });
  const index = [], tap = n => page.evaluate(n => window.__tap(n), n);
  const rows = () => page.evaluate(() => window.__rows()), head = () => page.evaluate(() => window.__head() + '|' + window.__rows().map(r => r.name).join() + '|' + window.__side());
  const shot = async (group, trail, kind) => {
    const name = String(index.length + 1).padStart(2, '0') + '-' + slug(group + ' ' + trail.join(' '));
    const el = await page.$('#menu .box') || await page.$('#menu');
    await (el || page).screenshot({ path: path.join(OUT, name + '.png') });
    index.push({ file: name + '.png', group, trail, kind: kind || 'list', rows: await rows() });
  };
  // rows that leave the menu, change the game or open a screen of another kind are shot by hand below, not entered
  const SKIP = /^(Play|Multiplayer|Resume|Restart game|New game|Reset ball|Export bug log|Live stats|Main menu|Back to main menu|Stats|My player|Tools|Animations|Tuning panel|Quick Game|Practice|Host a game|Browse games|Join with a code)$/;
  async function walk(group, trail, depth) {
    await shot(group, trail, (await page.evaluate(() => window.__side())) ? 'setup screen' : 'list');
    if (await page.evaluate(() => window.__side())) return;
    const rs = await rows();
    for (let i = 0; i < rs.length && depth < 4; i++) {
      const r = rs[i]; if (r.val.startsWith('‹') || !r.val.endsWith('›') || r.off || (SKIP.test(r.name) && !(r.name === 'Tools'))) continue;
      const cur = (await rows()).findIndex(x => x.sel);
      for (let k = 0; k < Math.abs(i - cur); k++) await tap(i > cur ? 'down' : 'up');
      const h = await head(); await tap('cross');
      if ((await head()) === h) continue;
      await walk(group, trail.concat(r.name), depth + 1);
      for (let k = 0; k < 4 && ((await head()) !== h); k++) await tap('circle');
    }
  }
  const openTitle = () => page.evaluate(() => { watchSet(false, true); gameMenu.showTitle(true); });
  const openPause = ctx => page.evaluate(c => {
    net.role = c === 'host' ? 'host' : c === 'guest' ? 'guest' : 'off';
    if (c === 'watch') watchSet(true, true); else { watchSet(false, true); P.rulesMode = c === 'practice' ? 'off' : 'half'; }
    gameMenu.showTitle(true); gameMenu.close(); window.__tap('options'); if (c === 'guest') gameMenu.guestPause(true);
  }, ctx);
  await openTitle(); await walk('Main menu', [], 0);
  // the Play hub's own screens (Quick Game, the side-select setup)
  for (const c of ['quick', 'practice', 'watch', 'host', 'guest']) { await openPause(c); await walk('Pause: ' + c, [], 0); await page.evaluate(() => { gameMenu.close(); net.role = 'off'; }); }
  // Play > Quick Game > 1v1 / 2v2 (the side-select screen) and its Rules screen
  await openTitle();
  await page.evaluate(() => { window.__tap('cross'); });                 // Play
  await shot('Play', ['Play'], 'list');
  const names = async () => (await rows()).map(r => r.name);
  const go = async name => { const rs = await rows(); const i = rs.findIndex(r => r.name === name), cur = rs.findIndex(x => x.sel); for (let k = 0; k < Math.abs(i - cur); k++) await tap(i > cur ? 'down' : 'up'); await tap('cross'); };
  await go('Quick Game'); await shot('Play', ['Play', 'Quick Game'], 'list');
  await go('1v1'); await shot('Play', ['Play', 'Quick Game', '1v1'], 'setup screen');
  for (let k = 0; k < 4 && !(await names()).includes('2v2'); k++) await tap('circle');
  await go('2v2'); await shot('Play', ['Play', 'Quick Game', '2v2'], 'setup screen');
  // Rules screen from the side-select (down to the Rules pill, Cross)
  await page.evaluate(() => { for (let i = 0; i < 12 && !document.querySelector('#menu .pill.sel[data-pill="rules"]'); i++) window.__tap('down'); window.__tap('cross'); });
  await shot('Play', ['Play', 'Quick Game', '2v2', 'Rules'], 'list');
  // Multiplayer
  await openTitle(); await page.evaluate(() => { window.__tap('down'); window.__tap('cross'); });
  await shot('Multiplayer', ['Multiplayer'], 'list');
  await go('Host a game'); await shot('Multiplayer', ['Multiplayer', 'Host a game'], 'list');
  // the screens that are not menu lists
  await page.evaluate(() => { gameMenu.close(); });
  const full = async (group, label, setup, kind) => { try { await page.evaluate(setup); } catch (e) { console.log('skip ' + label + ': ' + e.message); return; } const name = String(index.length + 1).padStart(2, '0') + '-' + slug(group + ' ' + label); await page.screenshot({ path: path.join(OUT, name + '.png') }); index.push({ file: name + '.png', group, trail: [label], kind: kind || 'screen', rows: [] }); };
  await full('Screens', 'My Player gallery', () => { gameMenu.showTitle(true); galleryOpen(); });
  await page.evaluate(() => { try { galleryClose ? galleryClose() : GV.close(); } catch (e) { try { GV.close(); } catch (e2) {} } });
  await full('Screens', 'Stats', () => { gameMenu.showTitle(true); gameMenu.viaStats(); });
  await page.evaluate(() => { try { statsClose(); } catch (e) {} });
  await full('Screens', 'Lobby browse', () => { const L = { fmt: '2v2', court: 'half', state: 'lobby', seats: [{ who: 'host', pid: 'home1', label: 'Blue 1' }, { who: 'open', pid: 'home2', label: 'Blue 2' }, { who: 'open', pid: 'away1', label: 'Red 1' }, { who: 'bot', pid: 'away2', label: 'Red 2' }] }; LV.show = true; LV.mode = 'browse'; LV.busy = false; LV.found = [{ id: 'room', n: 1, L }]; lobbyRender(); });
  await page.evaluate(() => { LV.show = false; lobbyRender(); });
  await full('Screens', 'Tuning panel (H)', () => { gameMenu.close(); setPanel(true); });
  await page.evaluate(() => setPanel(false));
  await full('Screens', 'Online panel (Play online)', () => { netPanelOpen(true); });
  await page.evaluate(() => netPanelOpen(false));
  await full('Screens', 'Animations viewer', () => { gameMenu.close(); animViewOpen(); });
  fs.writeFileSync(path.join(OUT, 'screens.json'), JSON.stringify(index, null, 1));
  console.log(index.length + ' screens in ' + OUT + (errors.length ? '\npage errors: ' + errors.slice(0, 5).join(' | ') : ''));
  await browser.close();
})();
