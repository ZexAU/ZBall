// menuplay.js: the Play flow's screens (docs/menu-spec-play.md): the Play hub, the 1v1 / 2v2 choice and the side-select screen,
// which Watch Bots reuses with no human token. The screen is a stage: Blue boxes on the left, a centre lane, Red boxes on the
// right. Every box is a seat from the slot model (src/menurules.js); your token starts in the centre and sits in a box.
// Seating on Red needs the engine to stop assuming you are Blue (spec section 3.1, [engine]), so for now only Blue 1 takes a
// human (seatable()). The screen edits a draft and applies it on Start (menu-spec M4). Loaded after src/menu.js.
'use strict';

const STORE_MENU = 'zball.menuSetup', STORE_MINE = 'zball.myPlayer';
// remembered between sessions (menu-spec section 9): the last mode, size, court, whether you were seated, and your own build
try { const m = JSON.parse(localStorage.getItem(STORE_MENU) || 'null'); if (m) { Object.assign(setup, { format: m.format === '2v2' ? '2v2' : '1v1', court: m.court === 'full' ? 'full' : 'half', speed: [1, 2, 4].includes(m.watchSpeed) ? m.watchSpeed : 1 }); setup.seated = !!m.seated; setup.last = m.last || null; } } catch (e) {}
const menuRemember = () => { if (window.__manVisit) return; try { localStorage.setItem(STORE_MENU, JSON.stringify({ format: setup.format, court: setup.court, watchSpeed: setup.speed, seated: !!setup.seated, last: setup.last || null })); } catch (e) {} };
let myBuild = null; try { myBuild = JSON.parse(localStorage.getItem(STORE_MINE) || 'null'); } catch (e) {}
const buildSnap = () => { const o = {}; for (const n of PLAYER_KEYS) o[n] = P[n]; return o; };

// THE ROSTER: the Play Now list of the My Player gallery (src/gallery.js, docs/menu-spec-players.md). A player id is a MyZBall player or a default.
const ROSTER = () => MY.now ? ['now', ...gpPlayNow()] : gpPlayNow();
// 'now': a default you have changed in My ratings. Defaults are read only, so the change lives in your seat until you pick another player (M144).
const rosterName = k => k === 'now' ? (gpGet(MY.id) || { name: 'Player' }).name + ' (changed)' : (gpGet(k) || { name: 'Player' }).name;
const overallOf = b => { const was = buildSnap(); for (const n of PLAYER_KEYS) P[n] = b[n]; setQuick(P.accel); const o = buildOverall().overall; Object.assign(P, was); return o; };
const rosterOverall = k => k === 'now' ? gpInfo({ ...pickBuild(), ...ownOff() }).overall : gpInfo((gpGet(k) || gpGet(gpPlayNow()[0])).b).overall;
// Who you are playing as (src/gallery.js MY), never read from the values in play: those can be a bot's.
const rosterNow = () => { const l = ROSTER(); return MY.now ? 'now' : l.includes(MY.id) ? MY.id : l[0]; };
// Your seat takes player k, wherever your own values are kept now (src/rules.js LENT). Nothing here writes to a saved player.
function rosterApply(k) {
  const p = gpGet(k); if (!p) return;                                   // 'now': you stay as you are
  MY.id = k; MY.now = false;
  const off = Object.fromEntries(OFF_KEYS.map(n => [n, p.b[n]]));
  for (const n of BUILD_KEYS) if (!OFF_KEYS.includes(n)) P[n] = p.b[n];   // block and perimeter defence: yours alone, nobody else's go through P
  if (LENT.off) LENT.off = off;
  else if (CTX.menu || CTX.att === H1) { Object.assign(P, off); applyPlayerSize(); syncBlock(); }
  else H1.kit.off = off;
  menuSync();
}

// THE BOTS' SETTINGS, one set per seat: difficulty, style and build (a My Player / gallery build, or Standard: the game-wide bot as it is
// today). Seeded from what the game has now, applied seat by seat on Start (src/rules.js SLOT_CFG).
const BUILD_CHOICES = () => [null, ...gpAll().map(p => p.id)];
const buildLabel = id => { const g = id == null ? null : gpGet(id); return g ? g.name + ' ' + gpInfo(g.b).overall : 'Standard'; };
const styleLabel = k => k === 'hand' || !k ? 'Hand-tuned' : (BOT_PROFILES[k] || {}).label || k;
function seedBot(s) {
  const p = SLOT_PLAYER()[s], c = SLOT_CFG[p.id] || {}, b = s === 'b1' ? homeBot : p.bot;
  const spec = c.iq != null ? c.iq : b && typeof b.iqSpec === 'number' ? b.iqSpec : P.oppIQ, lv = iqLevelOf(spec);
  return { level: IQ_LEVELS[lv] ? lv : 'allstar', style: c.profile !== undefined ? c.profile : (b && b.profile) || (s[0] === 'r' ? P.oppProfile : 'hand') || 'hand', build: c.build && gpGet(c.build) ? c.build : null };
}
const draftBots = () => Object.fromEntries(SLOT_IDS.map(s => [s, seedBot(s)]));

// who may sit where. Blue 1 only until the engine can seat a human anywhere (spec 3.1).
const seatable = slot => slot === 'b1' ? '' : slot[0] === 'r' ? 'Playing as Red is coming: it needs engine work. Blue 1 for now. ' : 'Only Blue 1 can take a human for now. ';
const LEVEL_KEYS = Object.keys(IQ_LEVELS);
const pips = k => { const i = LEVEL_KEYS.indexOf(k); return i < 0 ? '' : '●'.repeat(i + 1) + '○'.repeat(LEVEL_KEYS.length - i - 1); };

// The boxes and buttons for the current setup, as plain data. The screen draws this; `npm run check:menu` reads it.
function sideModel(watching, d, applying) {
  const ctx = setupCtx(), here = slotsOf(ctx, setupSize()), seated = !!setup.seated;
  const boxes = here.map(s => {
    const occ = setup.slots[s], human = occ === 'you' && !watching && seated, bb = d.bots[s];
    return { slot: s, name: SLOT_NAMES[s], kind: human ? 'you' : 'bot', occupant: human ? 'You' : 'Bot', level: human ? null : bb.level, style: human ? null : bb.style, build: human ? null : bb.build, editable: !human, seatable: !watching && !seatable(s),
      player: human ? rosterName(d.player) : buildLabel(bb.build) };
  });
  const pills = [];
  if (watching && menuOn('teamSize')) pills.push({ id: 'size', label: 'Team size', val: setup.format });
  if (menuOn('rules')) pills.push({ id: 'rules', label: 'Rules', val: courtName() });
  return { ctx, size: setupSize(), boxes, pills, roster: !watching && menuOn('myPlayer'), start: applying ? 'Apply and restart' : watching ? 'Start watching' : 'Start game', token: !watching };
}

// THE SCREEN. mode: 'quick' | 'watch'. Returns the custom-screen object the menu drives (see gameMenu in src/menu.js).
function sideScreen(mode, applying) {
  return () => {
    const watching = mode === 'watch';
    setup.type = watching ? 'watch' : 'versus'; setupFix();
    if (watching) setup.seated = false;
    // the draft: read from the game now, written back on Start
    const d = { bots: draftBots(), player: rosterNow() };
    const S = { r: 0, c: 0, tok: { side: 'c', idx: 0 }, panel: null, slot: null };
    let redraw = () => {};
    const model = () => sideModel(watching, d, applying);
    const grid = () => { const m = model(), rows = []; for (let i = 0; i < (m.size === 2 ? 2 : 1); i++) rows.push([m.boxes.find(b => b.slot === 'b' + (i + 1)), m.boxes.find(b => b.slot === 'r' + (i + 1))].filter(Boolean).map(b => ({ box: b })));
      for (const p of m.pills) rows.push([{ pill: p }]);
      rows.push([{ start: true }]); return rows; };
    const clamp = () => { const g = grid(); S.r = Math.max(0, Math.min(g.length - 1, S.r)); S.c = Math.max(0, Math.min(g[S.r].length - 1, S.c)); return g[S.r][S.c]; };
    const startWhy = () => watching || setup.seated ? '' : 'Pick a side first: move your token to Blue and press Cross. ';
    const toast2 = m => toast(m.trim());
    const cycle = (list, cur, dir) => list[(list.indexOf(cur) + dir + list.length) % list.length];
    const sb = () => d.bots[S.slot] || d.bots.r1;
    const setLevel = dir => { const b = sb(); b.level = LEVEL_KEYS.includes(b.level) ? cycle(LEVEL_KEYS, b.level, dir) : 'rookie'; };
    const STYLES = () => ['hand', ...Object.keys(BOT_PROFILES)];
    const PANEL = [
      { label: 'Style', val: () => styleLabel(sb().style), step: dir => { sb().style = cycle(STYLES(), sb().style, dir); }, desc: () => 'What this bot likes to do; its difficulty is how well it reads the game.' },
      { label: 'Difficulty', val: () => (IQ_LEVELS[sb().level] || {}).label + '  ' + pips(sb().level), step: dir => setLevel(dir), desc: () => (IQ_LEVELS[sb().level] || {}).desc },
      { label: 'Build', val: () => buildLabel(sb().build), step: dir => { sb().build = cycle(BUILD_CHOICES(), sb().build, dir); }, desc: () => 'The body and ratings this bot plays with: any player from My Player or the defaults. Standard is the game\'s own bot.' },
    ];
    const start = () => {
      const why = startWhy(); if (why) return toast2(why);
      for (const k in SLOT_CFG) delete SLOT_CFG[k];
      const at = SLOT_PLAYER();
      for (const bx of model().boxes) if (bx.kind === 'bot') { const c = d.bots[bx.slot]; SLOT_CFG[at[bx.slot].id] = { iq: (IQ_LEVELS[c.level] || {}).iq, profile: c.style, build: c.build }; }
      const r1 = d.bots.r1; if (IQ_LEVELS[r1.level]) P.oppIQ = IQ_LEVELS[r1.level].iq; if (r1.style !== P.oppProfile) { P.oppProfile = r1.style; oppBotApply(); }   // the game-wide readouts follow Red 1
      if (!watching) rosterApply(d.player);
      setup.last = { type: setup.type, format: setup.format }; menuRemember();
      setupStart();
    };
    const press = (it, dir = 1) => {
      if (it.start) return start();
      if (it.pill) {
        const id = it.pill.id;
        if (id === 'size') { setup.format = setup.format === '2v2' ? '1v1' : '2v2'; setupFix(); S.r = grid().findIndex(r => r[0].pill && r[0].pill.id === 'size'); }   // the row count changes: stay on Team size
        else if (id === 'rules') return openRules();
        menuRemember(); return;
      }
      const b = it.box;
      if (b.kind === 'you') { setup.seated = false; S.tok = { side: 'b', idx: 0 }; return; }
      S.panel = 0; S.slot = b.slot;   // a bot box opens its panel
    };
    let openRules = () => {};
    const unseatedKey = k => {
      const t = S.tok, two = setupSize() === 2;
      if (k === 'left') t.side = t.side === 'r' ? 'c' : 'b';
      else if (k === 'right') t.side = t.side === 'b' ? 'c' : 'r';
      else if (k === 'up' && t.side !== 'c') t.idx = 0;
      else if (k === 'down' && t.side !== 'c' && two) t.idx = 1;
      else if (k === 'select') {
        if (t.side === 'c') return toast2('Move your token to a side first: left for Blue. ');
        const slot = (t.side === 'b' ? 'b' : 'r') + (t.idx + 1), why = seatable(slot);
        if (why) return toast2(why);
        setup.seated = true; menuRemember(); S.r = 0; S.c = 0; log('MENU', 'Seated at ' + SLOT_NAMES[slot]);
      } else if (k === 'tri') toast2(startWhy());
    };
    // Where the D-pad goes is decided by where the controls are on screen (the nearest one that way), not by list position. A selector
    // (Team size, Speed, your player) uses left and right to change; a button (Rules, Apply) and the bot seats do not (menu-spec 10.1).
    const spatial = k => {
      const nodes = S.host ? [...S.host.querySelectorAll('[data-r]')] : [];
      const at = nodes.findIndex(n => +n.dataset.r === S.r && +n.dataset.c === S.c);
      if (at < 0) return;
      const to = padNearest(nodes, at, k); if (to >= 0) { S.r = +nodes[to].dataset.r; S.c = +nodes[to].dataset.c; }
    };
    const seatedKey = k => {
      const it = clamp();
      if (k === 'left' || k === 'right') {
        if (it.box && it.box.kind === 'you') { d.player = cycle(ROSTER(), d.player, k === 'right' ? 1 : -1); return; }
        if (it.pill && it.pill.id !== 'rules') { press(it, k === 'right' ? 1 : -1); return; }
        spatial(k);
      }
      else if (k === 'up' || k === 'down') spatial(k);
      else if (k === 'select') press(it);
      else if (k === 'l1' || k === 'r1') { if (it.box && it.box.kind === 'bot') { S.slot = it.box.slot; setLevel(k === 'r1' ? 1 : -1); } }
      else if (k === 'tri') start();
      clamp();
    };
    const panelKey = k => {
      const row = PANEL[S.panel];
      if (k === 'up') S.panel = (S.panel + PANEL.length - 1) % PANEL.length; else if (k === 'down') S.panel = (S.panel + 1) % PANEL.length;
      else if (k === 'left') row.step(-1); else if (k === 'right') row.step(1);
      else if (k === 'l1') setLevel(-1); else if (k === 'r1') setLevel(1);
      else if (k === 'select' || k === 'back') S.panel = null;
    };
    const target = () => { const m = model(); const sel = watching || setup.seated ? clamp() : null; return { m, sel }; };

    return {
      setOpenRules(fn) { openRules = fn; },
      focus(r, c) { S.r = r; S.c = c; redraw(); },   // for the pad test: put the focus on a control

      key(k) {
        if (S.panel !== null) panelKey(k);
        else if (!watching && !setup.seated) unseatedKey(k);
        else seatedKey(k);
        redraw();
      },
      // Circle: close the panel, stand up, and only then leave the screen
      back() {
        if (S.panel !== null) { S.panel = null; return true; }
        if (!watching && setup.seated) { setup.seated = false; S.tok = { side: 'b', idx: 0 }; return true; }
        return false;
      },
      legend() {
        if (S.panel !== null) return '<span><i>↑↓</i> row</span><span><i>←→</i> change</span><span><i>L1 R1</i> difficulty</span><span class="bk"><i>○</i> <em>close</em></span>';
        if (!watching && !setup.seated) return '<span><i>←→</i> move your token</span><span><i>↑↓</i> box</span><span><i>✕</i> sit here</span><span class="bk"><i>○</i> <em>back</em></span>';
        return '<span><i>↑↓←→</i> move</span><span><i>✕</i> select</span><span><i>L1 R1</i> difficulty</span><span><i>△</i> start</span><span class="bk"><i>○</i> <em>' + (watching ? 'back' : 'stand up') + '</em></span>';
      },
      desc() {
        const { m, sel } = target();
        if (S.panel !== null) return SLOT_NAMES[S.slot] + ': ' + PANEL[S.panel].desc();
        if (!sel) { const t = S.tok; return t.side === 'c' ? 'You are in the middle. Move left for Blue. ' : t.side === 'r' ? seatable('r1') : 'Press Cross to sit in this box. '; }
        if (sel.start) return startWhy() || 'Tip off. Options or O opens the pause menu in the game.';
        if (sel.pill) return ({ size: 'One on one or two a side.', rules: 'Court, game length, shot clock, fouls and the pause after a make.' })[sel.pill.id];
        const b = sel.box;
        return b.kind === 'you' ? 'You. Left and right pick your player; Cross stands you up. ' : (IQ_LEVELS[b.level] ? IQ_LEVELS[b.level].label + ': ' + IQ_LEVELS[b.level].desc + ' ' : '') + 'L1 / R1 changes its difficulty, Cross sets its style, difficulty and build. Only this bot.';
      },
      render(host, redrawFn) {
        redraw = redrawFn; S.host = host;
        const m = model(), sel = watching || setup.seated ? clamp() : null;
        const el = document.createElement('div'); el.className = 'side';
        const boxHtml = b => {
          const isSel = sel && sel.box && sel.box.slot === b.slot, hover = !sel && S.tok.side === b.slot[0] && S.tok.idx === +b.slot[1] - 1 && S.tok.side !== 'c';
          const lock = !b.seatable && !watching && b.kind === 'bot', lvl = b.level ? (IQ_LEVELS[b.level] || {}).label + ' ' + pips(b.level) : '';
          return '<div class="sbox ' + b.kind + (isSel ? ' sel' : '') + (hover ? ' hover' : '') + '" data-slot="' + b.slot + '"><div class="port">' + (b.kind === 'you' ? '●' : '▪') + '</div><div class="who"><b>' + b.occupant + '</b><small>' + (b.kind === 'bot' ? styleLabel(b.style) + ' · ' : '') + b.player + (lvl ? ' · ' + lvl : '') + '</small></div>' + (b.kind === 'you' ? '<small class="ov">' + rosterOverall(d.player) + '</small>' : '') + '</div>';
        };
        const col = (name, cls, side) => '<div class="scol ' + cls + '"><h5>' + name + '</h5>' + m.boxes.filter(b => b.slot[0] === side).map(boxHtml).join('') + '</div>';
        const tokenSide = !watching && !setup.seated ? S.tok.side : null;
        el.innerHTML = '<div class="stage">' + col('BLUE', 'blue', 'b') + '<div class="lane">' + (m.token ? '<div class="tok ' + (tokenSide || 'gone') + '">●<small>You</small></div>' : '<small>Bots only</small>') + '</div>' + col('RED', 'red', 'r') + '</div>' +
          '<div class="pills col">' + m.pills.map(p => '<button type="button" class="pill' + (sel && sel.pill && sel.pill.id === p.id ? ' sel' : '') + '" data-pill="' + p.id + '"><span>' + p.label + '</span> <b>' + (p.id === 'rules' ? p.val + ' ›' : '‹ ' + p.val + ' ›') + '</b></button>').join('') +
          '<button type="button" class="pill go' + (sel && sel.start ? ' sel' : '') + (startWhy() ? ' off' : '') + '" data-start="1">' + m.start + '</button></div>' +
          (S.panel !== null ? '<div class="bpanel"><div class="phead"><span>' + SLOT_NAMES[S.slot] + '</span></div>' + PANEL.map((r, i) => '<div class="prow' + (i === S.panel ? ' sel' : '') + '" data-prow="' + i + '"><span>' + r.label + '</span><b>‹ ' + r.val() + ' ›</b></div>').join('') + '</div>' : '');
        host.appendChild(el);
        grid().forEach((row, r) => row.forEach((it, c) => { const n = it.box ? el.querySelector('.sbox[data-slot="' + it.box.slot + '"]') : it.pill ? el.querySelector('.pill[data-pill="' + it.pill.id + '"]') : el.querySelector('.pill.go'); if (n) { n.dataset.r = r; n.dataset.c = c; } }));   // where each control sits in the grid, for the D-pad
        const go = (r, c) => { S.r = r; S.c = c; };
        el.querySelectorAll('.sbox').forEach(n => n.addEventListener('click', () => {
          const slot = n.dataset.slot, b = m.boxes.find(x => x.slot === slot);
          if (!watching && !setup.seated) { const why = seatable(slot); if (why) return toast2(why); setup.seated = true; menuRemember(); }
          else { const g = grid(); g.forEach((row, r) => row.forEach((it, c) => { if (it.box && it.box.slot === slot) go(r, c); })); press({ box: b }); }
          redraw();
        }));
        el.querySelectorAll('.pill').forEach(n => n.addEventListener('click', () => { const it = n.dataset.start ? { start: true } : { pill: m.pills.find(p => p.id === n.dataset.pill) }; if (!n.dataset.start) press(it); else start(); redraw(); }));
        el.querySelectorAll('.prow').forEach(n => n.addEventListener('click', () => { S.panel = +n.dataset.prow; PANEL[S.panel].step(1); redraw(); }));
        const tk = el.querySelector('.tok'); if (tk) tk.addEventListener('click', () => { if (S.tok.side === 'c') S.tok.side = 'b'; redraw(); });
      },
    };
  };
}

// The rules pill opens the ordinary rules rows (court, length, clocks, fouls, pause, their possessions) as a short screen.
const rulesPillRows = () => rulesRows(true);

// THE PLAY HUB and the mode screen (spec 1 and 2). Practice goes straight in.
const lastText = () => setup.last ? (setup.last.type === 'free' ? 'Practice' : setup.last.format + ' vs bots, ' + (setup.court === 'full' ? 'full' : 'half') + ' court') : '';
function practiceStart() {
  setup.type = 'free'; setup.format = '1v1'; setup.slots.b2 = P.mateOn ? 'bot' : 'none'; setup.slots.r1 = P.defOn ? 'bot' : 'none'; setupFix();
  setup.last = { type: 'free', format: '1v1' }; menuRemember(); setupStart();
}
function playAgain() {
  const l = setup.last; if (!l) return;
  if (l.type === 'free') return practiceStart();
  setup.type = l.type === 'watch' ? 'watch' : 'versus'; setup.format = l.format; setup.seated = true; setupFix(); setupStart();
}
const playHubRows = () => [
  ...(setup.last && setup.last.type !== 'watch' && (setup.last.type === 'free' || setup.seated) ? [{ label: 'Play again', val: () => lastText(), action: playAgain }] : []),
  { label: 'Quick Game', val: () => '›', name: 'Quick Game', head: 'Play  ›  Quick Game', sub: () => [
    { label: '1v1', val: () => 'You vs a bot  ›', focus: setup.format === '1v1', custom: sideScreen('quick'), pre: () => { setup.format = '1v1'; }, name: '1v1', head: 'Play  ›  1v1' },
    { label: '2v2', val: () => 'You, a teammate and two bots  ›', focus: setup.format === '2v2', custom: sideScreen('quick'), pre: () => { setup.format = '2v2'; }, name: '2v2', head: 'Play  ›  2v2' },
  ] },
  ...(NM ? [omRow()] : []),   // M207: only in the visit ?man=new
  { label: 'Practice', action: practiceStart },
];

// Test hook for `npm run check:menu` (tools/menu-test.js): the model of each screen as plain data.
if (typeof window !== 'undefined') window.__menu = {
  setup,
  pause: ctx => PAUSE_ROWS[ctx]().map(r => r.label),
  model(type, format) {
    setup.type = type; setup.format = format; setup.seated = type !== 'watch'; setupFix();
    const d = { bots: draftBots(), player: rosterNow() };
    const m = type === 'free' ? null : sideModel(type === 'watch', d);
    const rows = rs => rs.filter(r => !('section' in r)).map(r => r.label + ' ' + (r.val ? r.val() : ''));
    return { m, hub: rows(playHubRows()), title: rows(TITLE_ROOT()), multiplayer: rows(multiplayerRows()), quickSub: rows(playHubRows().find(r => r.label === 'Quick Game').sub()), rules: rows(rulesPillRows()) };
  },
};
