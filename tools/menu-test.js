// menu-test.js: `npm run check:menu`. The menu's guard test (docs/menu-spec.md §11). It walks every Play setup
// (Quick Game 1v1 and 2v2, Practice, Watch bots), reads the rows the menu really builds, and fails if
//   - a row appears where the validity matrix (src/menurules.js, spec §8) says it is impossible,
//   - a row the matrix says exists is missing,
//   - an offline screen offers a friend, an open seat, a room code or hosting (online lives in Multiplayer only),
//   - a seat is offered an occupant its context does not allow, or two seats are shown for one slot,
//   - the Practice flow still has a Rules step.
// It also checks the matrix itself in plain Node: every row has one entry per context, and slotOptions never returns
// Friend or Open outside a lobby.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { open, launch, ROOT } = require('./page');
let failed = 0;
const fail = m => { console.log('FAIL: ' + m); failed++; };

// 1. the table, in Node, from the same file the browser loads
const sandbox = {}; vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/menurules.js'), 'utf8') + '\nthis.R = { SLOT_IDS, MENU_CONTEXTS, MENU_RULES, menuState, slotsOf, slotOptions, setupRowIds, menuContext };', sandbox);
const R = sandbox.R;
for (const [row, s] of Object.entries(R.MENU_RULES)) {
  if (s.length !== R.MENU_CONTEXTS.length) fail('MENU_RULES.' + row + ' has ' + s.length + ' entries for ' + R.MENU_CONTEXTS.length + ' contexts');
  if (/[^YR\-L]/.test(s)) fail('MENU_RULES.' + row + ' has a character that is not Y, R, - or L');
}
for (const ctx of R.MENU_CONTEXTS) for (const slot of R.SLOT_IDS) {
  const o = R.slotOptions(ctx, slot), lobby = ctx.startsWith('lobby');
  if (!lobby && o.some(x => x === 'friend' || x === 'open')) fail(ctx + ' ' + slot + ' offers a friend or an open seat');
  if (o.length && !R.slotsOf(ctx, 2).includes(slot)) fail(ctx + ' ' + slot + ' has options but no seat');
}
for (const ctx of R.MENU_CONTEXTS) if (!ctx.startsWith('lobby') && R.menuState(ctx, 'friend', 1) !== '-') fail(ctx + ' allows Friend / Open / room codes outside a lobby');
if (R.menuState('quick2', 'skip', 2) !== '-' || R.menuState('quick1', 'skip', 1) !== 'Y') fail('their possessions must be a 1v1 option');

// 2. the screens the menu builds
(async () => {
  const browser = await launch(), { page, errors } = await open(await browser.newContext(), ROOT, { freeze: true });
  const cases = [['versus', '1v1'], ['versus', '2v2'], ['free', '1v1'], ['watch', '1v1'], ['watch', '2v2']];
  const OFFLINE_BAD = /friend|online|room code|\bhost\b|\bopen\b/i;
  for (const [type, format] of cases) {
    const r = await page.evaluate(([t, f]) => window.__menu.model(t, f), [type, format]);
    const tag = type + ' ' + format;
    if (type === 'free') { if (r.m) fail(tag + ': Practice has a side-select model'); continue; }
    const m = r.m, ctx = m.ctx, size = m.size;
    const want = R.slotsOf(ctx, size), got = m.boxes.map(b => b.slot);
    if (want.join() !== got.join()) fail(tag + ': boxes ' + got.join() + ', the matrix says ' + want.join());
    if (type === 'versus' && size === 1 && got.some(s => s === 'b2' || s === 'r2')) fail(tag + ': a 1v1 shows a second seat');
    if (type === 'versus' && size === 2 && got.length !== 4) fail(tag + ': 2v2 must show four seats');
    const ids = m.pills.map(p => p.id);
    for (const [id, row] of [['rules', 'rules'], ['speed', 'speed']]) if ((R.menuState(ctx, row, size) !== '-') !== ids.includes(id)) fail(tag + ': pill ' + id + ' disagrees with the matrix');
    if (m.roster !== (R.menuState(ctx, 'myPlayer', size) !== '-')) fail(tag + ': roster pick disagrees with the matrix (bots have their own builds)');
    if (m.token !== (type !== 'watch')) fail(tag + ': human token only when someone plays');
    for (const b of m.boxes) if (OFFLINE_BAD.test(b.occupant + ' ' + b.player)) fail(tag + ': box ' + b.slot + ' says ' + b.occupant);
    for (const l of [...r.hub, ...r.quickSub, ...r.rules]) if (OFFLINE_BAD.test(l)) fail(tag + ': an offline row mentions online: ' + l);
    if (r.hub.some(l => /watch/i.test(l))) fail('Play has a Watch entry (watching is its own mode)');
    console.log((failed ? '' : 'ok   ') + tag + ' (' + ctx + '): seats ' + got.join(' ') + ', pills ' + ids.join(' '));
  }
  const r = await page.evaluate(() => window.__menu.model('versus', '1v1'));
  const t = r.title.join('|');
  if (r.title.some(l => l.startsWith('Watch Bots'))) fail('Watch Bots must not be a main menu entry: the background game is the way in');
  for (const need of ['Play', 'Multiplayer']) if (!r.title.some(l => l.startsWith(need))) fail('the main menu has no ' + need);
  if (/join a friend/i.test(t)) fail('the main menu still has "Join a friend\'s game"');
  if (!r.multiplayer.some(l => l.startsWith('Host a game')) || !r.multiplayer.some(l => l.startsWith('Browse games')) || !r.multiplayer.some(l => l.startsWith('Join with a code'))) fail('Multiplayer lacks Host a game, Browse games or Join with a code');
  if (!r.hub.some(l => l.startsWith('Quick Game')) || !r.hub.some(l => l.startsWith('Practice'))) fail('Play lacks Quick Game or Practice');
  // the pause menus, one per context (spec 7.9)
  const PAUSE = { quick: 'Resume|Restart game|Game setup|My Player|Stats|Settings|Tools|Quit to main menu', practice: 'Resume|Teammate|Defender|Defender build|Jumps at shots|Reset ball|Reset score|My Player|Stats|Settings|Tools|Quit to main menu',
    watch: 'Resume|Watch speed|Live stats|Watch setup|Settings|Tools|Back to main menu', host: 'Resume|My Player|Settings|Tools|Leave game', guest: 'Settings|Leave game' };
  for (const [ctx, want] of Object.entries(PAUSE)) {
    const got = (await page.evaluate(c => window.__menu.pause(c), ctx)).join('|');
    if (got !== want) fail('pause menu ' + ctx + ': ' + got + ' (expected ' + want + ')');
    if (ctx !== 'host' && ctx !== 'guest' && /friend|online|lobby/i.test(got)) fail('pause menu ' + ctx + ' mentions online');
    if ((ctx === 'quick' || ctx === 'practice') && /watch/i.test(got)) fail('pause menu ' + ctx + ' mentions watching');
  }
  console.log('ok   pause menus: ' + Object.keys(PAUSE).join(', '));
  // the background game: starts behind the main menu, Tab steps in, Quick Game replaces it, Multiplayer and the Display switch stop it
  const bd = await page.evaluate(() => {
    const o = {}; gameMenu.showTitle(true); gameMenu.tick();
    o.start = [watch.on, gameMenu.backdrop, gameMenu.paused];
    o.liveLine = getComputedStyle(document.querySelector('#menu .live')).display !== 'none' && /view game in progress/.test(document.querySelector('#menu .live').textContent);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab', bubbles: true }));
    o.stepIn = [watch.on, gameMenu.open, gameMenu.backdrop];
    gameMenu.toTitle(); gameMenu.tick(); o.back = [watch.on, gameMenu.backdrop];
    setup.type = 'versus'; setup.format = '1v1'; setup.seated = true; setupFix(); setupStart();
    o.quick = [watch.on, gameMenu.open];
    bdPrefSet(false); gameMenu.showTitle(true); gameMenu.tick(); o.off = [watch.on, gameMenu.backdrop]; bdPrefSet(true);
    return o;
  });
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(bd.start, [true, true, false])) fail('background game did not start behind the menu: ' + JSON.stringify(bd.start));
  if (!bd.liveLine) fail('no "Select to view game in progress" line on the main menu');
  if (!eq(bd.stepIn, [true, false, false])) fail('Tab did not step into the game: ' + JSON.stringify(bd.stepIn));
  if (!eq(bd.back, [true, true])) fail('the game does not keep running behind the menu after Back to main menu: ' + JSON.stringify(bd.back));
  if (!eq(bd.quick, [false, false])) fail('Quick Game did not replace the background game: ' + JSON.stringify(bd.quick));
  if (!eq(bd.off, [false, false])) fail('the Display switch did not turn the background game off: ' + JSON.stringify(bd.off));
  console.log('ok   background game');
  const bad = errors.filter(e => !/Failed to load resource/.test(e)); if (bad.length) fail('page errors: ' + bad.join(' | '));
  await browser.close();
  console.log(failed ? failed + ' menu check(s) failed' : 'Menu check passed');
  process.exit(failed ? 1 : 0);
})();
