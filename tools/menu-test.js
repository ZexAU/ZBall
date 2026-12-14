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

// 2. the rows the menu builds
const EXPECT = {   // the model row ids each context's flow must show, expanded to the ids menu.js tags its rows with
  rules: ['rules'], botLevel: ['botLevel'], skip: ['skip'], speed: ['speed'], myPlayer: ['myPlayer'], teamSize: ['teamSize'],
};
(async () => {
  const browser = await launch(), { page, errors } = await open(await browser.newContext(), ROOT, { freeze: true });
  const cases = [['versus', '1v1'], ['versus', '2v2'], ['free', '1v1'], ['watch', '1v1'], ['watch', '2v2']];
  for (const [type, format] of cases) {
    const r = await page.evaluate(([t, f]) => window.__menu.rowsFor(t, f), [type, format]);
    const tag = type + ' ' + format + ' (' + r.ctx + ')';
    const rows = [].concat(...Object.values(r.screens)), mids = rows.map(x => x.mid).filter(Boolean);
    const want = R.setupRowIds(r.ctx, r.size);
    // every model row the matrix allows is on a screen; none it forbids is
    for (const id of want) if (!mids.includes(id)) fail(tag + ': the matrix has ' + id + ' but no screen shows it');
    for (const m of new Set(mids)) if (!want.includes(m)) fail(tag + ': a row tagged ' + m + ' is shown but the matrix says it is not here');
    // each seat once, and only the seats this context has
    const seats = mids.filter(m => m.startsWith('slot:')), slots = R.slotsOf(r.ctx, r.size).map(s => 'slot:' + s);
    if (seats.length !== slots.length || slots.some(s => seats.filter(x => x === s).length !== 1)) fail(tag + ': seats shown ' + seats.join(',') + ', expected ' + slots.join(','));
    // no friend, host, room or online wording on any offline Play screen
    for (const x of rows) if (/friend|online|room code|\bhost\b|\bopen\b/i.test([x.label, x.val, ...(x.opts || [])].join(' '))) fail(tag + ': offline row "' + x.label + '" mentions ' + (x.opts || [x.val]).join('/'));
    // the steps: Practice has no rules to set
    if (type === 'free' && r.steps.includes('Rules')) fail(tag + ': Practice has a Rules step');
    if (type !== 'free' && !r.steps.includes('Rules')) fail(tag + ': no Rules step');
    // Quick Game 1v1 has no teammate row of any kind
    if (r.size === 1 && type === 'versus' && rows.some(x => /teammate/i.test(x.label))) fail(tag + ': a 1v1 game shows a teammate row');
    console.log((failed ? '' : 'ok   ') + tag + ': ' + mids.filter((m, i) => mids.indexOf(m) === i).join(' '));
  }
  // the main menu: online is its own entry, with hosting and joining under it
  const r = await page.evaluate(() => window.__menu.rowsFor('versus', '1v1'));
  if (!r.title.some(x => x.label === 'Multiplayer')) fail('the main menu has no Multiplayer entry');
  if (r.title.some(x => /join a friend/i.test(x.label))) fail('the main menu still has "Join a friend\'s game"');
  if (!r.multiplayer.some(x => x.label === 'Host a game') || !r.multiplayer.some(x => x.label === 'Join a game')) fail('Multiplayer lacks Host a game or Join a game');
  const bad = errors.filter(e => !/Failed to load resource/.test(e)); if (bad.length) fail('page errors: ' + bad.join(' | '));
  await browser.close();
  console.log(failed ? failed + ' menu check(s) failed' : 'Menu check passed');
  process.exit(failed ? 1 : 0);
})();
