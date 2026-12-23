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
  if (!r.multiplayer.some(l => l.startsWith('Host a game')) || !r.multiplayer.some(l => l.startsWith('Join a game'))) fail('Multiplayer lacks Host a game or Join a game');
  if (r.multiplayer.some(l => /Browse games|Join with a code/.test(l))) fail('Multiplayer still has two rows for one lobby list (spec 14.3 #9)');
  if (r.hub.some(l => /^Practice.*›/.test(l))) fail('Practice starts a game: a chevron means "opens another screen" and it opens none (spec 14.1)');
  if (!r.hub.some(l => l.startsWith('Quick Game')) || !r.hub.some(l => l.startsWith('Practice'))) fail('Play lacks Quick Game or Practice');
  // the pause menus, one per context (spec 7.9)
  const PAUSE = { quick: 'Resume|L2 on defence|Restart game|Game setup|Live stats|My ratings|Stats|Settings|Export bug log|Quit to main menu', practice: 'Resume|Reset ball|Practice setup|My ratings|Stats|Settings|Export bug log|Quit to main menu',
    watch: 'Resume|Watch speed|Decisions|Watch setup|Live stats|Stats|Settings|Export bug log|Quit to main menu', host: 'Resume|L2 on defence|Live stats|My ratings|Settings|Export bug log|Leave game', guest: 'Settings|Export bug log|Leave game' };
  for (const [ctx, want] of Object.entries(PAUSE)) {
    const got = (await page.evaluate(c => window.__menu.pause(c), ctx)).join('|');
    if (got !== want) fail('pause menu ' + ctx + ': ' + got + ' (expected ' + want + ')');
    if (ctx !== 'host' && ctx !== 'guest' && /friend|online|lobby/i.test(got)) fail('pause menu ' + ctx + ' mentions online');
    if ((ctx === 'quick' || ctx === 'practice') && /watch/i.test(got)) fail('pause menu ' + ctx + ' mentions watching');
  }
  // one exit pattern (spec 14.3 #5): every pause menu ends in a row that opens "Leave this game?", and its No goes back one screen, not out of the menu
  const exits = await page.evaluate(() => { const o = [];
    for (const c of ['quick', 'practice', 'watch', 'host', 'guest']) { const rows = PAUSE_ROWS[c](), last = rows[rows.length - 1], sub = last.sub ? last.sub() : [];
      o.push([c, last.label, typeof last.head === 'string' ? last.head : '', sub.map(r => r.label).join('/')]); }
    return o; });
  for (const [c, label, ask, subs] of exits) { if (!/^(Quit to main menu|Leave game)$/.test(label) || ask !== 'Leave this game?' || subs !== 'Yes, leave/No, go back') fail('pause menu ' + c + ' does not end in the one exit pattern: ' + [label, ask, subs].join(' | ')); }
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

  // My Player ceilings (docs/physical-limits.md, brief 4): the rows a pad or a mouse steps go through the same set, so a rating never passes its height's ceiling,
  // and a new height pulls it down (speed, vertical, quickness, strength).
  const caps = await page.evaluate(() => {
    const out = [], was = pickBuild();
    for (const [id, h] of [['speed', 2.25], ['vertical', 2.25], ['quick', 2.25], ['strength', 1.75]]) {
      P.plHeight = h; const r = ratingRow(id), c = Math.floor(ratingCeiling(id) + 1e-6);
      r.set(99); const top = Math.round(ratingOf(id)); r.set(Math.max(0, c - 1)); r.set(c); r.set(c + 1);   // one step past the ceiling changes nothing
      out.push({ id, h, c, top, after: Math.round(ratingOf(id)) });
    }
    P.plHeight = 1.95; ratingSetRaw('quick', 95); ratingSetRaw('strength', 95); const hr = ratingRow('height'); hr.set(2.25);
    out.push({ id: 'height 2.25 pulls down', quick: Math.round(ratingOf('quick')), strength: Math.round(ratingOf('strength')), cq: Math.floor(ratingCeiling('quick') + 1e-6), cs: Math.floor(ratingCeiling('strength') + 1e-6) });
    Object.assign(P, was); return out;
  });
  for (const c of caps) {
    if (c.id.startsWith('height')) { if (c.quick > c.cq || c.strength > c.cs || c.quick >= 95) fail('My Player: a new height did not pull quickness and strength down to the ceiling: ' + JSON.stringify(c)); }
    else if (c.top > c.c || c.after !== c.c) fail('My Player: ' + c.id + ' at ' + c.h + ' m went past its ceiling ' + c.c + ': ' + JSON.stringify(c));
  }
  console.log('ok   My Player ceilings: ' + caps.filter(c => !c.id.startsWith('height')).map(c => c.id + ' ' + c.c + ' at ' + c.h + ' m').join(', '));

  // the pad alone (CJ, 15 Dec: "i cant dpad up to them to change the settings"): a fake pad drives the same frame the browser runs
  // (gameMenu.filter(input.sample())). Every pause menu: every row reachable with the d-pad, every value changeable with left/right, Circle backs out.
  const padRun = await page.evaluate(() => {
    const out = { fails: [], notes: [] }, fail = m => out.fails.push(m);
    const pad = { index: 0, connected: true, id: 'fake', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad];
    const BTN = { cross: 0, circle: 1, options: 9, up: 12, down: 13, left: 14, right: 15 };
    let last = null;
    const frame = () => { last = gameMenu.filter(input.sample()); return last; };
    const tap = n => { pad.buttons[BTN[n]].pressed = true; const r = frame(); pad.buttons[BTN[n]].pressed = false; frame(); return r; };
    const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
    const selName = () => { const e = q('#menu li.sel .name'); return e ? e.textContent : null; };
    const names = () => qa('#menu li:not(.sec) .name').map(e => e.textContent);
    const head = () => { const e = q('#menu li.sec'); return e ? e.textContent : ''; };
    const em = () => { const e = q('#menu li.sel .val em'); return e ? e.textContent : null; };
    frame(); frame();   // the pad wakes on its first frame
    // walk one list screen: every row gets focus from the d-pad; value rows change with right (or left at the end of a range) and come back
    function walk(tag, depth) {
      const want = names(); if (!want.length) return;
      if (!selName()) fail(tag + ': no row has the focus when the screen opens');
      const seen = new Set(); let guard = 0;
      while (seen.size < want.length && guard++ < want.length + 2) { seen.add(selName()); tap('down'); }
      for (const n of want) if (!seen.has(n)) fail(tag + ': the d-pad never reached "' + n + '"');
      for (let i = 0; i < want.length; i++) {   // from each row in turn
        const row = qa('#menu li:not(.sec)')[qa('#menu li:not(.sec)').findIndex(l => l.classList.contains('sel'))], name = selName();
        const val = row && row.querySelector('.val button.l');
        if (val && !row.classList.contains('off')) {
          const was = em();
          tap('right'); let now = em(); if (now === was) { tap('left'); now = em(); }
          if (now === was) fail(tag + ' > ' + name + ': left and right do not change "' + was + '"'); else { out.notes.push(tag + ' > ' + name); tap(now === em() && was !== now ? 'left' : 'left'); if (em() !== was) tap('right'); }
        }
        if (row && !val) {   // directions never confirm: left and right on a button or a sub-menu change nothing
          const snap = () => head() + '|' + names().join() + '|' + selName() + '|' + P.rulesMode + '|' + watch.on + '|' + twoOn() + '|' + (q('#menu .side') ? 1 : 0) + '|' + gameMenu.open + '|' + gameMenu.title;
          const s0 = snap(), box0 = rules.box; tap('right'); tap('left');
          if (snap() !== s0 || rules.box !== box0) fail(tag + ' > ' + name + ': left or right acted on a row that is not a selector');
          out.notes.push('no-confirm ' + tag + ' > ' + name);
        }
        if (row && !val && /›/.test((row.querySelector('.val.ro em') || {}).textContent || '') && depth < 3 && !/Animation|Stats$|Quit|Leave|Main menu|Export|Resume|restart|New game|Reset ball|setup|online|My player|Multiplayer|Practice|Join|Host|Start/i.test(name)) {
          const h = head(); tap('cross');
          if (head() !== h) { walk(tag + ' > ' + name, depth + 1); for (let k = 0; k < 3 && head() !== h; k++) tap('circle'); if (head() !== h) fail(tag + ' > ' + name + ': Circle did not come back'); }
        }
        tap('down');
      }
    }
    const openPause = () => { gameMenu.showTitle(true); gameMenu.close(); tap('options'); if (!gameMenu.open) fail('Options did not open the pause menu'); };
    const ctxs = { quick: () => { watchSet(false, true); P.rulesMode = 'half'; }, practice: () => { watchSet(false, true); P.rulesMode = 'off'; }, watch: () => { watchSet(true, true); } };
    for (const [c, setCtx] of Object.entries(ctxs)) {
      setCtx(); openPause(); if (pauseCtx() !== c) fail('wanted the ' + c + ' pause menu, got ' + pauseCtx());
      walk('pause ' + c, 0);
      // Circle at the top closes it, and does not fire a gameplay action
      gameMenu.close();
    }
    // the main menu, walked the same way (right and left never open or confirm anything there either)
    gameMenu.showTitle(true); walk('main menu', 1); gameMenu.close();
    // Watch setup: the screenshot case. Focus is visible from the first frame and every control is reachable
    watchSet(true, true); openPause();
    let g = 0; while (selName() !== 'Watch setup' && g++ < 12) tap('down');
    tap('cross');
    const sel = () => qa('#menu .sbox.sel, #menu .pill.sel').map(e => e.dataset.slot || e.dataset.pill || (e.dataset.start ? 'start' : '?'));
    if (sel().join() !== 'b1') fail('Watch setup: the first box is not highlighted (' + sel().join() + ')');
    tap('right'); if (sel().join() !== 'r1') fail('Watch setup: right did not reach the red box (' + sel().join() + ')');
    if (setupSize() === 2) { tap('down'); if (sel().join() !== 'r2') fail('Watch setup: down did not reach red 2 (' + sel().join() + ')'); }
    tap('down'); if (sel().join() !== 'size') fail('Watch setup: down from Red did not reach Team size (' + sel().join() + ')');
    const fmt = setup.format; tap('right'); if (setup.format === fmt) fail('Watch setup: right did not change Team size'); tap('cross'); if (setup.format !== fmt) fail('Watch setup: Cross did not step Team size forward');
    tap('down'); if (sel().join() !== 'rules') fail('Watch setup: down from Team size did not reach Rules (' + sel().join() + ')'); const box0 = rules.box; tap('cross'); if (!/Rules/.test(head())) fail('Watch setup: Cross on Rules did not open it'); tap('circle');
    tap('down'); if (sel().join() !== 'start') fail('Watch setup: down did not reach Apply and restart');
    tap('up'); tap('up'); if (!sel().length) fail('Watch setup: up from the pills lost the focus');
    tap('circle'); if (!gameMenu.open || !names().includes('Watch setup')) fail('Watch setup: Circle should come back to the pause menu');
    gameMenu.close();
    // opening and closing with the pad does not also act in the game: the held button never reaches play
    P.rulesMode = 'half'; watchSet(false, true); gameMenu.showTitle(true); gameMenu.close();
    pad.buttons[0].pressed = true; frame(); pad.buttons[0].pressed = false; frame();   // Cross in the game itself still jumps
    const open1 = tap('options'); if (open1.jump) fail('opening the menu fired a jump');
    pad.buttons[0].pressed = true; const during = frame(); if (during.jump) fail('Cross in the menu leaked a jump to the game');   // Cross held on Resume
    const closed = gameMenu.open; pad.buttons[0].pressed = true; frame(); 
    gameMenu.close(); const after = frame(); if (after.jump) fail('closing the menu with Cross held fired a jump the frame after');
    pad.buttons[0].pressed = false; frame();
    // the online lobby: a plain screen that had no pad at all
    const L = { fmt: '1v1', court: 'half', state: 'lobby', seats: [{ who: 'host', pid: 'home1', label: 'Blue 1' }, { who: 'open', pid: 'away1', label: 'Red 1' }] };
    let joined = null; try { netJoin = (...a) => { joined = a; }; } catch (e) {}
    LV.show = true; LV.mode = 'browse'; LV.busy = false; LV.found = [{ id: 'room', n: 1, L }]; lobbyRender();
    frame();
    const txt = () => { const e = q('#lobby .padsel'); return e ? e.textContent : null; };
    const lj = tap('down'); if (lj.jump) fail('lobby: the pad reached the game');
    tap('down'); tap('down'); tap('up');
    const stops = new Set(); for (let i = 0; i < 6; i++) { stops.add(txt()); tap('right'); } for (let i = 0; i < 6; i++) { stops.add(txt()); tap('left'); }
    for (const want of ['Join', 'Refresh', 'Back']) if (![...stops].some(t => t === want)) fail('lobby: the pad never reached "' + want + '" (' + [...stops].join(', ') + ')');
    tap('circle'); if (LV.show) fail('lobby: Circle did not go back');
    LV.show = false; lobbyRender();
    out.joined = joined;
    return out;
  });
  for (const f of padRun.fails) fail('pad: ' + f);
  if (!padRun.fails.length) console.log('ok   gamepad only: every pause menu row reachable, ' + padRun.notes.length + ' values changed, Watch setup, lobby, no gameplay leak');

  // Each bot seat on its own (CJ, 15 Dec): a 2v2 where all four seats get a different style, difficulty and build, set with the pad only;
  // after Apply and restart every player has exactly theirs. One of the builds is a saved My Player build.
  const seats = await page.evaluate(() => {
    const out = { fails: [], rows: [] }, fail = m => out.fails.push(m);
    const pad = navigator.getGamepads()[0], BTN = { cross: 0, circle: 1, options: 9, up: 12, down: 13, left: 14, right: 15 };
    const frame = () => gameMenu.filter(input.sample());
    const tap = (n, k = 1) => { for (let i = 0; i < k; i++) { pad.buttons[BTN[n]].pressed = true; frame(); pad.buttons[BTN[n]].pressed = false; frame(); } };
    const q = s => document.querySelector(s), selSlot = () => { const e = q('#menu .sbox.sel, #menu .pill.sel'); return e ? e.dataset.slot || (e.dataset.start ? 'start' : e.dataset.pill) : null; };
    GP.mine.push({ id: 'ztest', name: 'Test', colour: '#ffffff', b: gpFull({ ...PLAYER_PRESETS.big, plHeight: 2.14 }) }); gpSave();
    if (!BUILD_CHOICES().includes('ztest')) fail('a build saved in My Player is not in the build list');
    watchSet(false, true); watchSet(true, true); teamSizeSet(2);
    gameMenu.showTitle(true); gameMenu.close(); tap('options');
    let g = 0; while (q('#menu li.sel .name').textContent !== 'Watch setup' && g++ < 12) tap('down');
    tap('cross');
    const seed = Object.fromEntries(SLOT_IDS.map(s => [s, seedBot(s)]));
    const STY = ['hand', ...Object.keys(BOT_PROFILES)], LV = Object.keys(IQ_LEVELS), BC = BUILD_CHOICES();
    const plan = { b1: [1, 1, BC.length - 1], r1: [2, 2, 0], r2: [3, 3, BC.indexOf('ztest')], b2: [0, 4, 5] };   // style steps, difficulty steps, build steps
    const want = {};
    const edit = (slot, [a, b, c]) => {
      if (selSlot() !== slot) fail('the pad did not reach ' + slot + ' (on ' + selSlot() + ')');
      tap('cross'); tap('right', a); tap('down'); tap('right', b); tap('down'); tap('right', c); tap('circle');
      want[slot] = { style: STY[(STY.indexOf(seed[slot].style) + a) % STY.length], level: LV[(LV.indexOf(seed[slot].level) + b) % LV.length], build: BC[(BC.indexOf(seed[slot].build) + c) % BC.length] };
    };
    edit('b1', plan.b1); tap('right'); edit('r1', plan.r1); tap('down'); edit('r2', plan.r2); tap('left'); edit('b2', plan.b2);
    for (let i = 0; i < 5 && selSlot() !== 'start'; i++) tap('down');
    if (selSlot() !== 'start') fail('the pad did not reach Apply and restart'); else tap('cross');
    const at = { b1: H1, b2: H2, r1: A1, r2: A2 };
    for (const s of ['b1', 'b2', 'r1', 'r2']) {
      const p = at[s], w = want[s], bot = p.bot, g = w.build ? gpGet(w.build) : null;
      const got = { style: bot.profile || 'hand', iq: bot.iqSpec, height: p.kit.off.plHeight, vertical: p.kit.off.jumpSpeed };
      out.rows.push(s + ': ' + w.style + ', ' + w.level + ', ' + (w.build || 'Standard') + ' -> ' + got.style + ', iq ' + got.iq + ', ' + got.height);
      if (got.style !== w.style) fail(s + ' style is ' + got.style + ', wanted ' + w.style);
      if (got.iq !== IQ_LEVELS[w.level].iq) fail(s + ' difficulty is iq ' + got.iq + ', wanted ' + w.level);
      if (g && (Math.abs(p.kit.off.plHeight - g.b.plHeight) > 1e-9 || Math.abs(p.kit.off.jumpSpeed - g.b.jumpSpeed) > 1e-9 || Math.abs(p.kit.def.defBlock - g.b.rateBlock) > 1e-9)) fail(s + ' does not play with its build ' + g.name);
    }
    if (new Set(SLOT_IDS.map(s => at[s].bot.iqSpec)).size < 4) fail('the four seats do not all have a different difficulty');
    if (!(at.r2.kit.off.plHeight > 2.13 && at.r2.kit.off.plHeight < 2.15)) fail('the saved build did not reach Red 2 (' + at.r2.kit.off.plHeight + ')');
    watchSet(false, true); GP.mine = GP.mine.filter(p => p.id !== 'ztest'); gpSave(); for (const k in SLOT_CFG) delete SLOT_CFG[k];
    return out;
  });
  for (const f of seats.fails) fail('seats: ' + f);
  if (!seats.fails.length) console.log('ok   each bot seat on its own, pad only (' + seats.rows.join(' | ') + ')');

  // The side-select screens: the D-pad goes to the nearest control that way by where it is on screen, never lands nowhere it should not, and
  // left and right never confirm a button or a seat (CJ, 15 Dec).
  const spatial = await page.evaluate(() => {
    const out = { fails: [], n: 0 }, fail = m => out.fails.push(m);
    const pad = navigator.getGamepads()[0], BTN = { cross: 0, circle: 1, options: 9, up: 12, down: 13, left: 14, right: 15 };
    const frame = () => gameMenu.filter(input.sample());
    const tap = n => { pad.buttons[BTN[n]].pressed = true; frame(); pad.buttons[BTN[n]].pressed = false; frame(); };
    const nodes = () => [...document.querySelectorAll('#menu [data-r]')];
    const id = n => n.dataset.slot || (n.dataset.start ? 'start' : n.dataset.pill);
    const selId = () => { const n = document.querySelector('#menu .sbox.sel, #menu .pill.sel'); return n ? id(n) : null; };
    const ctr = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const V = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    for (const [type, format, mode, seated] of [['watch', '1v1', 'watch'], ['watch', '2v2', 'watch'], ['versus', '2v2', 'quick', true], ['versus', '1v1', 'quick', true]]) {
      watchSet(false, true); if (type === 'watch') watchSet(true, true); else { P.rulesMode = 'half'; }
      if (format === '2v2') teamSizeSet(2); else teamSizeSet(1);
      gameMenu.showTitle(true); gameMenu.close(); tap('options');
      let g = 0; while (document.querySelector('#menu li.sel .name').textContent !== (type === 'watch' ? 'Watch setup' : 'Game setup') && g++ < 12) tap('down');
      tap('cross'); const cust = gameMenu.cust; if (!cust) { fail(type + ' ' + format + ': the setup screen did not open'); continue; }
      const total = nodes().length;
      for (let i = 0; i < total; i++) {
        const here = nodes()[i], me = id(here), pos = ctr(here);
        for (const dir of ['up', 'down', 'left', 'right']) {
          cust.focus(+here.dataset.r, +here.dataset.c);
          const isSel = here.classList.contains('pill') && !here.classList.contains('go') && here.dataset.pill !== 'rules', you = here.classList.contains('you');
          if ((dir === 'left' || dir === 'right') && (isSel || you)) continue;   // a selector: left and right change it
          const before = rules.box, fmt = setup.format, spd = setup.speed;
          tap(dir); const at = selId(); out.n++;
          if (document.querySelector('#menu .bpanel') || rules.box !== before || setup.format !== fmt || setup.speed !== spd || /^Rules/.test((document.querySelector('#menu li.sec') || {}).textContent || '')) fail(type + ' ' + format + ': ' + dir + ' on ' + me + ' opened or changed something');
          const to = nodes().find(n => id(n) === at);
          if (!to) { fail(type + ' ' + format + ': ' + dir + ' on ' + me + ' lost the focus'); continue; }
          if (at === me) { const any = nodes().some(n => { if (id(n) === me) return false; const k = ctr(n), al = (k[0] - pos[0]) * V[dir][0] + (k[1] - pos[1]) * V[dir][1], cr = Math.abs((k[0] - pos[0]) * V[dir][1]) + Math.abs((k[1] - pos[1]) * V[dir][0]); return al > 1 && cr <= 2 * al; }); if (any) fail(type + ' ' + format + ': ' + dir + ' on ' + me + ' stayed although something is that way'); continue; }
          const c = ctr(to), along = (c[0] - pos[0]) * V[dir][0] + (c[1] - pos[1]) * V[dir][1], across = Math.abs((c[0] - pos[0]) * V[dir][1]) + Math.abs((c[1] - pos[1]) * V[dir][0]);
          if (along <= 0) fail(type + ' ' + format + ': ' + dir + ' on ' + me + ' went to ' + at + ', which is not that way');
          for (const n of nodes()) { if (id(n) === me || n === to) continue; const k = ctr(n), a2 = (k[0] - pos[0]) * V[dir][0] + (k[1] - pos[1]) * V[dir][1], x2 = Math.abs((k[0] - pos[0]) * V[dir][1]) + Math.abs((k[1] - pos[1]) * V[dir][0]);
            if (a2 > 0 && a2 < along && x2 < across) fail(type + ' ' + format + ': ' + dir + ' on ' + me + ' skipped ' + id(n) + ' for ' + at); }
        }
      }
      // the two the screenshot was about: down from either side lands on the first setting under it
      if (type === 'watch') for (const s of ['b1', 'r1', ...(format === '2v2' ? ['b2', 'r2'] : [])]) {
        const n = nodes().find(x => x.dataset.slot === s); const last = s === 'b1' || s === 'r1' ? (format === '2v2' ? null : 'size') : 'size';
        if (!last) continue; cust.focus(+n.dataset.r, +n.dataset.c); tap('down'); if (selId() !== 'size') fail('Watch setup ' + format + ': down from ' + s + ' did not reach Team size (' + selId() + ')');
      }
      gameMenu.close();
    }
    watchSet(false, true);
    return out;
  });
  for (const f of spatial.fails) fail('spatial: ' + f);
  if (!spatial.fails.length) console.log('ok   setup screens: ' + spatial.n + ' D-pad presses land on the nearest control that way and none confirms anything');

  // Standard (menu-spec 10.1): a sub-menu is a group of several controls, never one setting
  const lone = await page.evaluate(() => {
    const bad = [], seen = (rows, at) => { for (const r of rows) { if (!r || 'section' in r || !r.sub || r.custom) continue; const sub = (typeof r.sub === 'function' ? r.sub() : r.sub).filter(x => x && !('section' in x)); if (sub.length < 2) bad.push(at + ' > ' + r.label); seen(sub, at + ' > ' + r.label); } };
    seen(TITLE_ROOT(), 'main'); for (const c of ['quick', 'practice', 'watch', 'host', 'guest']) seen(PAUSE_ROWS[c](), c);
    return bad;
  });
  for (const b of lone) fail('a sub-menu holds one control: ' + b);
  if (!lone.length) console.log('ok   every sub-menu is a group of several controls');

  // Context map (menu-spec 10.2): in one context (the main menu, or one pause menu) an option appears in exactly one place, and Tools is the main menu's alone
  const ctxs = await page.evaluate(() => {
    const out = { dups: [], tools: [], maps: {} };
    const extras = r => [...(r.label === 'Watch setup' ? ['Team size', 'Apply and restart'] : r.label === 'Game setup' ? ['Apply and restart'] : ['Start game']), 'Style', 'Difficulty', 'Build', ...rulesPillRows(true).filter(r => !('section' in r)).map(r => r.label)];   // what the setup screens hold (src/menuplay.js)
    function collect(rows, acc, trail, st) {
      for (const r of rows) {
        if (!r || 'section' in r) continue;
        acc.push({ label: r.label, at: trail.join(' > ') || '(top)' });
        if (r.custom && !st.extras) { st.extras = true; for (const l of extras(r)) acc.push({ label: l, at: trail.concat(r.label).join(' > ') }); }
        if (r.sub && !r.custom) collect(typeof r.sub === 'function' ? r.sub() : r.sub, acc, trail.concat(r.label), st);
      }
    }
    const roots = { 'main menu': TITLE_ROOT, 'pause quick': PAUSE_ROWS.quick, 'pause practice': PAUSE_ROWS.practice, 'pause watch': PAUSE_ROWS.watch, 'pause host': PAUSE_ROWS.host, 'pause guest': PAUSE_ROWS.guest };
    for (const [name, fn] of Object.entries(roots)) {
      const acc = []; collect(fn(), acc, [], {});
      out.maps[name] = acc.map(a => a.at + ' > ' + a.label);
      const seen = {}; for (const a of acc) { if (a.label === 'No, go back') continue;   // M57: a confirm's answer (menu.js confirmRow, animview.js, five.js), not an option; with fiveOn on by default two confirms share it
        if (seen[a.label]) out.dups.push(name + ': "' + a.label + '" is in ' + seen[a.label] + ' and in ' + a.at); else seen[a.label] = a.at; }
      if (name !== 'main menu' && acc.some(a => /^Tools$/.test(a.label) || /Animations|Tuning panel/.test(a.label))) out.tools.push(name);
    }
    return out;
  });
  for (const d of ctxs.dups) fail('duplicate option: ' + d);
  for (const t of ctxs.tools) fail('Tools (or the animation viewer or tuning panel) is reachable from ' + t);
  if (!ctxs.dups.length && !ctxs.tools.length) console.log('ok   every option once per menu, and Tools only on the main menu (' + Object.entries(ctxs.maps).map(([k, v]) => k + ' ' + v.length).join(', ') + ')');
  // M144: every seat plays what its box says, and starting a game changes no saved player. Through the real screen with the pad, from the main menu
  // (the game behind it running, another man on the ball each time) and by Apply and restart, also after watching. A page of its own, so nothing
  // above has set anything.
  const own = await open(await browser.newContext(), ROOT, { freeze: true }), seatPlay = await own.page.evaluate(async () => {
    const out = { fails: [], starts: 0, applies: 0, watched: 0, checks: 0, seats: 0, onBall: {}, wrong: 0, body: 0, savedChanged: 0 }, fail = m => { if (out.fails.length < 12) out.fails.push(m); };
    const pad = { index: 0, connected: true, id: 'fake', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad];
    const BTN = { cross: 0, circle: 1, view: 8, options: 9, up: 12, down: 13, left: 14, right: 15 };
    const frame = () => { const i = gameMenu.filter(input.sample()); gameMenu.tick(); return i; };
    const tap = (n, k = 1) => { for (let i = 0; i < k; i++) { pad.buttons[BTN[n]].pressed = true; frame(); pad.buttons[BTN[n]].pressed = false; frame(); } };
    const q = s => document.querySelector(s), selName = () => { const e = q('#menu li.sel .name'); return e ? e.textContent : null; };
    const go = name => { let g = 0; while (selName() !== name && g++ < 20) tap('down'); if (selName() !== name) throw new Error('the pad did not reach "' + name + '"'); tap('cross'); };
    const selId = () => { const e = q('#menu .sbox.sel, #menu .pill.sel'); return e ? e.dataset.slot || (e.dataset.start ? 'start' : e.dataset.pill) : null; };
    const N0 = { x: 0, y: 0, sprint: false, protect: false };
    const play = s => { for (let i = 0; i < s * P.hz; i++) window.__demo.play(1, { ...N0 }); };
    const at = { b1: H1, b2: H2, r1: A1, r2: A2 };
    // two saved players, the first as CJ's; what is saved now is what must be saved at the end
    GP.mine = [{ id: 'monkey', name: 'Dunk monkey', colour: '#ff7a2f', b: gpFull({ ...PLAYER_PRESETS.balanced, plHeight: 2.20, plWingspan: 2.31, plWeight: 121, rateThree: 25, rateMid: 25, rateFree: 25, rateDunk: 99, rateHandle: 31, rateBlock: 91, jumpSpeed: 4.9 }) },
      { id: 'guard', name: 'Small one', colour: '#4aa8ff', b: gpFull({ ...PLAYER_PRESETS.shooter, plHeight: 1.75, plWingspan: 1.80, plWeight: 76, rateThree: 91 }) }];
    GP.playNow = ['monkey', 'guard', ...Object.keys(PLAYER_PRESETS)]; gpSave();
    const key = 'zball.gallery', saved = localStorage.getItem(key), mine = JSON.stringify(GP.mine);
    const savedSame = tag => { if (localStorage.getItem(key) !== saved || JSON.stringify(GP.mine) !== mine) { out.savedChanged++; fail(tag + ': a saved player changed'); GP = JSON.parse(saved); gpSave(); } };
    // what a box's words mean: a gallery player's build, or Standard (the default defender's body, balanced ratings)
    const D0 = DEFAULTS, STD = { plHeight: D0.defHeight, plWingspan: D0.defWingspan, plWeight: D0.defWeight, rateStrength: D0.defStrength, vert: D0.defVertical, jumpSpeed: PLAYER_PRESETS.balanced.jumpSpeed, rateDunk: 75, rateThree: 75, rateMid: 75, rateClose: 75, rateHandle: 75, sprintSpeed: PLAYER_PRESETS.balanced.sprintSpeed, accel: PLAYER_PRESETS.balanced.accel, rateBlock: D0.defBlock, ratePerim: D0.defPerim };
    const boxes = () => Object.fromEntries([...document.querySelectorAll('#menu .sbox')].map(n => {
      const you = n.classList.contains('you'), t = n.querySelector('.who small').textContent, name = you ? t : t.split(' · ')[1];
      const g = name === 'Standard' ? null : gpAll().find(p => name === (you ? p.name : p.name + ' ' + gpInfo(p.b).overall));
      if (name !== 'Standard' && !g) fail('a box says "' + name + '", which is nobody');
      return [n.dataset.slot, { name, b: g ? { ...g.b, vert: kitVertical(g.b) } : STD }];
    }));
    const OFF = ['plHeight', 'plWingspan', 'plWeight', 'rateStrength', 'jumpSpeed', 'rateDunk', 'rateThree', 'rateMid', 'rateClose', 'rateHandle', 'sprintSpeed', 'accel'];
    const DEF = { plHeight: 'defHeight', plWingspan: 'defWingspan', plWeight: 'defWeight', rateStrength: 'defStrength', vert: 'defVertical', rateBlock: 'defBlock', ratePerim: 'defPerim' };
    const read = (tag, box) => { for (const s in box) {
      const p = at[s], w = box[s].b, a = p === CTX.att ? P : p.kit.off, d = p === CTX.dfn ? P : p.kit.def, bad = [];
      for (const k of OFF) if (!(Math.abs(a[k] - w[k]) < 1e-9) && !(k === 'rateHandle' && !('rateHandle' in p.kit.off) && Math.abs(P.rateHandle - w[k]) < 1e-9)) bad.push(k + ' ' + (k in a ? a[k] : P[k]) + ' for ' + w[k]);
      for (const k in DEF) if (!(Math.abs(d[DEF[k]] - w[k]) < 1e-9)) bad.push(DEF[k] + ' ' + d[DEF[k]] + ' for ' + w[k]);
      if (Math.abs(bodySize(p).h - w.plHeight) > 1e-9) bad.push('body ' + bodySize(p).h + ' m for ' + w.plHeight);
      out.checks++; if (bad.some(m => !m.startsWith('rateHandle'))) out.body++; if (bad.length) { out.wrong++; fail(tag + ', ' + s + ' (box: ' + box[s].name + '): ' + bad.join(', ')); }
    } };
    // the focus on a control (how the d-pad gets there is checked above)
    const on = id => { const n = document.querySelector(id === 'size' ? '#menu .pill[data-pill="size"]' : '#menu .sbox[data-slot="' + id + '"]'); gameMenu.cust.focus(+n.dataset.r, +n.dataset.c); if (selId() !== id) throw new Error('the focus is on ' + selId() + ', not on ' + id); };
    // sit every bot seat on a build: n steps right on its Build row
    const pick = (n, two, watching) => {
      (two ? ['b1', 'r1', 'r2', 'b2'] : ['b1', 'r1']).forEach((s, i) => { on(s);
        if (s === 'b1' && !watching) { tap('right', n % 3); return; }
        tap('cross'); tap('down', 2); let g = 0, want = BUILD_CHOICES()[(n * 3 + i * 2) % (BUILD_CHOICES().length + 3)] || null;   // about a third of the seats on Standard
        const now = () => document.querySelector('#menu .prow.sel b').textContent.replace(/[‹›]/g, '').trim();
        while (now() !== buildLabel(want) && g++ < 12) tap('right'); tap('circle'); });
    };
    const begin = (tag, two) => {   // read the boxes, press Start, read the players now and after 30 s of play
      const box = boxes(); out.seats += Object.keys(box).length; let g = 0; while (selId() !== 'start' && g++ < 6) tap('down'); tap('cross');
      if (gameMenu.open) throw new Error(tag + ': Start did not start');
      savedSame(tag + ', at Start'); read(tag + ', at Start', box); play(15); read(tag + ', after 15 s', box); play(15); read(tag + ', after 30 s', box); savedSame(tag + ', after 30 s');
    };
    const yes = () => { tap('options'); go('Quit to main menu'); go('Yes, leave'); };
    try {
      frame(); gameMenu.showTitle(true); frame();
      for (let n = 0; n < 20; n++) {
        const two = n % 2 === 1, tag = 'round ' + n + (two ? ' 2v2' : ' 1v1');
        if (!gameMenu.backdrop) throw new Error('no game behind the main menu');
        // the game behind the menu runs until the next man has the ball
        const men = twoOn() ? [H2, A1, A2, H1] : [A1, H1], man = men[(n >> 1) % men.length];
        for (let i = 0; i < 240 && !(CTX.att === man && i > 1); i++) play(0.5);
        out.onBall[CTX.att.id] = (out.onBall[CTX.att.id] || 0) + 1;
        const watchFirst = n % 4 === 2;
        if (watchFirst) {   // step into the game behind the menu, set its seats, watch it, and come back
          tap('view'); if (gameMenu.open || !watch.on) throw new Error('could not step into the game');
          tap('options'); go('Watch setup'); if (n % 8 === 2) { on('size'); tap('right'); }
          pick(n + 1, setupSize() === 2, true); begin(tag + ' watched', setupSize() === 2); out.applies++; out.watched++; yes(); frame();
        }
        go('Play'); go('Quick Game'); go(two ? '2v2' : '1v1');
        if (!q('#menu .sbox.you')) { tap('left'); tap('cross'); }
        pick(n, two, false); begin(tag + ' from the main menu', two); out.starts++;
        if (!watchFirst) { tap('options'); go('Game setup'); pick(n + 5, two, false); begin(tag + ' Apply and restart', two); out.applies++; }
        yes(); frame();
      }
      // A change in My ratings while you play: yours, at once, only what you changed; still there after Restart, Apply and a new Start, whoever had the ball
      const you = () => { const a = CTX.att === H1 ? P : H1.kit.off; return a.rateDunk; };
      const change = () => { tap('options'); go('My ratings'); go('Finishing'); let g = 0; while (selName() !== 'Dunk' && g++ < 5) tap('down'); tap('left'); tap('circle', 3); };
      const start = who => { go('Play'); go('Quick Game'); go('1v1'); if (!q('#menu .sbox.you')) { tap('left'); tap('cross'); } let g = 0; while (!q('#menu .sbox.you .who small').textContent.startsWith(who) && g++ < 12) tap('right'); if (g > 11) throw new Error('no ' + who); g = 0; while (selId() !== 'start' && g++ < 6) tap('down'); tap('cross'); };
      out.tweak = [];
      for (const ball of ['home', 'away']) {
        start('Dunk monkey'); for (let i = 0; i < 400 && roles.pl !== ball; i++) play(0.5);
        const was = JSON.parse(JSON.stringify(GP.mine)), d0 = you(); change(); const d1 = you();
        tap('options'); go('Restart game'); const d2 = you(); tap('options'); go('Game setup'); let g = 0; while (selId() !== 'start' && g++ < 6) tap('down'); tap('cross'); const d3 = you(); yes(); frame(); play(20); start('Dunk monkey'); const d4 = you();
        out.tweak.push([ball, d0, d1, d2, d3, d4]);
        if (d1 !== d0 - 1 || d2 !== d1 || d3 !== d1 || d4 !== d1) fail('a change in My ratings did not last (' + ball + ' on the ball): ' + [d0, d1, d2, d3, d4].join(', '));
        was[0].b.rateDunk = d1; if (JSON.stringify(was) !== JSON.stringify(GP.mine)) fail('a change in My ratings changed more than that rating of that player');
        yes(); frame();
      }
      // playing a default, which is read only: the change stays in your seat, and no saved player gets it
      const kept = JSON.stringify(GP.mine); start('Slasher'); const s0 = you(); change(); yes(); frame(); play(20);
      go('Play'); go('Quick Game'); go('1v1'); const said = q('#menu .sbox.you .who small').textContent; let g = 0; while (selId() !== 'start' && g++ < 6) tap('down'); tap('cross'); const s1 = you();
      out.tweak.push(['default', s0, s1, said]);
      if (s1 !== s0 - 1 || said !== 'Slasher (changed)') fail('a change to a default did not last: ' + [s0, s1, said].join(', ')); if (JSON.stringify(GP.mine) !== kept) fail('a change to a default was written to a saved player');
      yes(); frame();
      // the tuning panel's defender: not Standard, but Free play and Practice, whatever was played since
      watchSet(false, true); P.rulesMode = 'off'; rulesStart(); P.defHeight = 2.05; P.defBlock = 77; gameMenu.showTitle(true); frame(); play(20);
      start('Small one'); if (P.defHeight !== D0.defHeight || A1.kit.def.defBlock !== D0.defBlock) fail('Standard took the tuning panel\'s defender: ' + P.defHeight); for (let i = 0; i < 400 && roles.pl !== 'away'; i++) play(0.5); save();
      const st = JSON.parse(localStorage.getItem(STORE)); if (st.defHeight !== 2.05 || st.plHeight !== 1.75) fail('the saved settings hold somebody else\'s body: ' + st.defHeight + ', you ' + st.plHeight);
      yes(); frame(); play(20); go('Play'); go('Practice'); if (watch.on || rules.on) throw new Error('Practice did not start');
      out.practice = [P.defHeight, P.defBlock, P.plHeight]; if (P.defHeight !== 2.05 || P.defBlock !== 77 || P.plHeight !== 1.75) fail('Practice: defender ' + P.defHeight + ' m, block ' + P.defBlock + ', you ' + P.plHeight + ' m');
    } catch (e) { out.fails.push('stopped: ' + e.message); }
    return out;
  });
  for (const f of seatPlay.fails) fail('seat bodies: ' + f);
  for (const e of own.errors.filter(e => !/Failed to load resource/.test(e))) fail('seat bodies, page error: ' + e);
  console.log((seatPlay.fails.length ? '     ' : 'ok   ') + 'every seat plays its box: ' + seatPlay.starts + ' starts from the main menu (on the ball behind it: ' + Object.entries(seatPlay.onBall).map(([k, v]) => k + ' ' + v).join(', ') + '), ' + seatPlay.applies + ' Apply and restart (' + seatPlay.watched + ' watched), ' +
    seatPlay.checks + ' readings, ' + seatPlay.wrong + ' differ (' + seatPlay.body + ' in more than handling); saved players changed ' + seatPlay.savedChanged + ' times; My ratings ' + JSON.stringify(seatPlay.tweak) + ', Practice ' + JSON.stringify(seatPlay.practice));
  const bad = errors.filter(e => !/Failed to load resource/.test(e)); if (bad.length) fail('page errors: ' + bad.join(' | '));
  await browser.close();
  console.log(failed ? failed + ' menu check(s) failed' : 'Menu check passed');
  process.exit(failed ? 1 : 0);
})();
