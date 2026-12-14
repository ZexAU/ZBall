// menuplay.js: the Play flow's screens (docs/menu-spec-play.md): the Play hub, the 1v1 / 2v2 choice and the side-select screen,
// which Watch Bots reuses with no human token. The screen is a stage: Blue boxes on the left, a centre lane, Red boxes on the
// right. Every box is a seat from the slot model (src/menurules.js); your token starts in the centre and sits in a box.
// Seating on Red needs the engine to stop assuming you are Blue (spec section 3.1, [engine]), so for now only Blue 1 takes a
// human (seatable()). The screen edits a draft and applies it on Start (menu-spec M4). Loaded after src/menu.js.
'use strict';

const STORE_MENU = 'zball.menuSetup', STORE_MINE = 'zball.myPlayer';
// remembered between sessions (menu-spec section 9): the last mode, size, court, whether you were seated, and your own build
try { const m = JSON.parse(localStorage.getItem(STORE_MENU) || 'null'); if (m) { Object.assign(setup, { format: m.format === '2v2' ? '2v2' : '1v1', court: m.court === 'full' ? 'full' : 'half', speed: [1, 2, 4].includes(m.watchSpeed) ? m.watchSpeed : 1 }); setup.seated = !!m.seated; setup.last = m.last || null; } } catch (e) {}
const menuRemember = () => { try { localStorage.setItem(STORE_MENU, JSON.stringify({ format: setup.format, court: setup.court, watchSpeed: setup.speed, seated: !!setup.seated, last: setup.last || null })); } catch (e) {} };
let myBuild = null; try { myBuild = JSON.parse(localStorage.getItem(STORE_MINE) || 'null'); } catch (e) {}
const buildSnap = () => { const o = {}; for (const n of PLAYER_KEYS) o[n] = P[n]; return o; };

// THE ROSTER: prebuilt players. "My Player" is the build from the My Player screen; the others are the presets.
const ROSTER = () => ['mine', ...Object.keys(PLAYER_PRESETS)];
const rosterName = k => k === 'mine' ? 'My Player' : PLAYER_PRESETS[k].label;
const overallOf = b => { const was = buildSnap(); for (const n of PLAYER_KEYS) P[n] = b[n]; setQuick(P.accel); const o = buildOverall().overall; Object.assign(P, was); return o; };
const rosterOverall = k => overallOf(k === 'mine' ? (myBuild || (playerPresetNow() === 'custom' ? buildSnap() : PLAYER_PRESETS.balanced)) : PLAYER_PRESETS[k]);
const rosterNow = () => playerPresetNow() === 'custom' ? 'mine' : playerPresetNow();
function rosterApply(k) {
  if (k === 'mine') { if (myBuild) { for (const n of PLAYER_KEYS) P[n] = myBuild[n]; setQuick(P.accel); applyPlayerSize(); syncBlock(); menuSync(); } return; }
  if (playerPresetNow() === 'custom') { myBuild = buildSnap(); try { localStorage.setItem(STORE_MINE, JSON.stringify(myBuild)); } catch (e) {} }   // keep your own build before a preset replaces it
  applyPlayerPreset(k);
}

// who may sit where. Blue 1 only until the engine can seat a human anywhere (spec 3.1).
const seatable = slot => slot === 'b1' ? '' : slot[0] === 'r' ? 'Playing as Red is coming: it needs engine work. Blue 1 for now. ' : 'Only Blue 1 can take a human for now. ';
const LEVEL_KEYS = Object.keys(IQ_LEVELS);
const pips = k => { const i = LEVEL_KEYS.indexOf(k); return i < 0 ? '' : '●'.repeat(i + 1) + '○'.repeat(LEVEL_KEYS.length - i - 1); };

// The boxes and buttons for the current setup, as plain data. The screen draws this; `npm run check:menu` reads it.
function sideModel(watching, d) {
  const ctx = setupCtx(), here = slotsOf(ctx, setupSize()), seated = !!setup.seated;
  const boxes = here.map(s => {
    const occ = setup.slots[s], human = occ === 'you' && !watching && seated;
    return { slot: s, name: SLOT_NAMES[s], kind: human ? 'you' : 'bot', occupant: human ? 'You' : 'Bot', level: human || (!watching && s[0] === 'b') ? null : d.level, editable: !human, seatable: !watching && !seatable(s),
      player: human ? rosterName(d.player) : 'Balanced' };
  });
  const pills = [];
  if (watching && menuOn('teamSize')) pills.push({ id: 'size', label: 'Team size', val: setup.format });
  if (menuOn('speed')) pills.push({ id: 'speed', label: 'Speed', val: setup.speed + 'x' });
  if (menuOn('rules')) pills.push({ id: 'rules', label: 'Rules', val: courtName() });
  return { ctx, size: setupSize(), boxes, pills, roster: !watching && menuOn('myPlayer'), start: watching ? 'Start watching' : 'Start game', token: !watching };
}

// THE SCREEN. mode: 'quick' | 'watch'. Returns the custom-screen object the menu drives (see gameMenu in src/menu.js).
function sideScreen(mode) {
  return () => {
    const watching = mode === 'watch';
    setup.type = watching ? 'watch' : 'versus'; setupFix();
    if (watching) setup.seated = false;
    // the draft: read from the game now, written back on Start
    const d = { level: IQ_LEVELS[iqLevelOf(P.oppIQ)] ? iqLevelOf(P.oppIQ) : 'allstar', style: P.oppProfile, build: P.defPreset, player: rosterNow() };
    const S = { r: 0, c: 0, tok: { side: 'c', idx: 0 }, panel: null };
    let redraw = () => {};
    const model = () => sideModel(watching, d);
    const grid = () => { const m = model(), rows = []; for (let i = 0; i < (m.size === 2 ? 2 : 1); i++) rows.push([m.boxes.find(b => b.slot === 'b' + (i + 1)), m.boxes.find(b => b.slot === 'r' + (i + 1))].filter(Boolean).map(b => ({ box: b })));
      rows.push([...m.pills.map(p => ({ pill: p })), { start: true }]); return rows; };
    const clamp = () => { const g = grid(); S.r = Math.max(0, Math.min(g.length - 1, S.r)); S.c = Math.max(0, Math.min(g[S.r].length - 1, S.c)); return g[S.r][S.c]; };
    const startWhy = () => watching || setup.seated ? '' : 'Pick a side first: move your token to Blue and press Cross. ';
    const toast2 = m => toast(m.trim());
    const cycle = (list, cur, dir) => list[(list.indexOf(cur) + dir + list.length) % list.length];
    const setLevel = dir => { d.level = LEVEL_KEYS.includes(d.level) ? cycle(LEVEL_KEYS, d.level, dir) : 'rookie'; };
    const STYLES = () => ['hand', ...Object.keys(BOT_PROFILES)], BUILDS = () => Object.keys(DEF_PRESETS);
    const PANEL = [
      { label: 'Level', val: () => (IQ_LEVELS[d.level] || {}).label + '  ' + pips(d.level), step: dir => setLevel(dir), desc: () => (IQ_LEVELS[d.level] || {}).desc },
      { label: 'Style', val: () => d.style === 'hand' ? 'Hand-tuned' : (BOT_PROFILES[d.style] || {}).label, step: dir => { d.style = cycle(STYLES(), d.style, dir); }, desc: () => 'What the bot likes to do; the level is how well it reads the game.' },
      { label: 'Player', val: () => (DEF_PRESETS[d.build] || {}).label || 'Custom', step: dir => { d.build = cycle(BUILDS(), d.build, dir); }, desc: () => 'The bots\' body. One build serves every bot for now.' },
    ];
    const start = () => {
      const why = startWhy(); if (why) return toast2(why);
      if (LEVEL_KEYS.includes(d.level)) P.oppIQ = IQ_LEVELS[d.level].iq;
      if (d.style !== P.oppProfile) { P.oppProfile = d.style; oppBotApply(); }
      if (d.build !== P.defPreset && DEF_PRESETS[d.build]) applyDefPreset(d.build, 'MENU');
      if (!watching) rosterApply(d.player);
      setup.last = { type: setup.type, format: setup.format }; menuRemember();
      setupStart();
    };
    const press = it => {
      if (it.start) return start();
      if (it.pill) {
        const id = it.pill.id;
        if (id === 'size') { setup.format = setup.format === '2v2' ? '1v1' : '2v2'; setupFix(); }
        else if (id === 'speed') setup.speed = cycle([1, 2, 4], setup.speed, 1);
        else if (id === 'rules') return openRules();
        menuRemember(); return;
      }
      const b = it.box;
      if (b.kind === 'you') { setup.seated = false; S.tok = { side: 'b', idx: 0 }; return; }
      S.panel = 0;   // a bot box opens its panel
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
    const seatedKey = k => {
      const g = grid(), it = clamp();
      if (k === 'left') { if (it.box && it.box.kind === 'you') { d.player = cycle(ROSTER(), d.player, -1); return; } S.c--; }
      else if (k === 'right') { if (it.box && it.box.kind === 'you') { d.player = cycle(ROSTER(), d.player, 1); return; } S.c++; }
      else if (k === 'up') S.r--; else if (k === 'down') S.r++;
      else if (k === 'select') press(it);
      else if (k === 'l1' || k === 'r1') { if (it.box && it.box.kind === 'bot') setLevel(k === 'r1' ? 1 : -1); }
      else if (k === 'tri') start();
      const n = clamp();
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
        if (S.panel !== null) return '<span><i>↑↓</i> row</span><span><i>←→</i> change</span><span><i>L1 R1</i> level</span><span class="bk"><i>○</i> <em>close</em></span>';
        if (!watching && !setup.seated) return '<span><i>←→</i> move your token</span><span><i>↑↓</i> box</span><span><i>✕</i> sit here</span><span class="bk"><i>○</i> <em>back</em></span>';
        return '<span><i>↑↓←→</i> move</span><span><i>✕</i> select</span><span><i>L1 R1</i> bot level</span><span><i>△</i> start</span><span class="bk"><i>○</i> <em>' + (watching ? 'back' : 'stand up') + '</em></span>';
      },
      desc() {
        const { m, sel } = target();
        if (S.panel !== null) return PANEL[S.panel].desc() + (m.boxes.some(b => b.slot[0] === 'r') ? ' Applies to every bot for now. ' : '');
        if (!sel) { const t = S.tok; return t.side === 'c' ? 'You are in the middle. Move left for Blue. ' : t.side === 'r' ? seatable('r1') : 'Press Cross to sit in this box. '; }
        if (sel.start) return startWhy() || 'Tip off. Options or O opens the pause menu in the game.';
        if (sel.pill) return ({ size: 'One on one or two a side.', speed: 'How fast the game runs while you watch.', rules: 'Court, game length, shot clock, fouls and the pause after a make.' })[sel.pill.id];
        const b = sel.box;
        return b.kind === 'you' ? 'You. Left and right pick your player; Cross stands you up. ' : (IQ_LEVELS[d.level] ? IQ_LEVELS[d.level].label + ': ' + IQ_LEVELS[d.level].desc + ' ' : '') + 'L1 / R1 changes the level, Cross edits the bot. Applies to every bot for now.';
      },
      render(host, redrawFn) {
        redraw = redrawFn;
        const m = model(), sel = watching || setup.seated ? clamp() : null;
        const el = document.createElement('div'); el.className = 'side';
        const boxHtml = b => {
          const isSel = sel && sel.box === m.boxes.find(x => x.slot === b.slot), hover = !sel && S.tok.side === b.slot[0] && S.tok.idx === +b.slot[1] - 1 && S.tok.side !== 'c';
          const lock = !b.seatable && !watching && b.kind === 'bot', lvl = b.level ? (IQ_LEVELS[b.level] || {}).label + ' ' + pips(b.level) : '';
          return '<div class="sbox ' + b.kind + (isSel ? ' sel' : '') + (hover ? ' hover' : '') + '" data-slot="' + b.slot + '"><div class="port">' + (b.kind === 'you' ? '●' : '▪') + '</div><div class="who"><b>' + b.occupant + '</b><small>' + b.player + (lvl ? ' · ' + lvl : '') + '</small></div>' + (b.kind === 'you' ? '<small class="ov">' + rosterOverall(d.player) + '</small>' : '') + '</div>';
        };
        const col = (name, cls, side) => '<div class="scol ' + cls + '"><h5>' + name + '</h5>' + m.boxes.filter(b => b.slot[0] === side).map(boxHtml).join('') + '</div>';
        const tokenSide = !watching && !setup.seated ? S.tok.side : null;
        el.innerHTML = '<div class="stage">' + col('BLUE', 'blue', 'b') + '<div class="lane">' + (m.token ? '<div class="tok ' + (tokenSide || 'gone') + '">●<small>You</small></div>' : '<small>Bots only</small>') + '</div>' + col('RED', 'red', 'r') + '</div>' +
          '<div class="pills">' + m.pills.map(p => '<button type="button" class="pill' + (sel && sel.pill && sel.pill.id === p.id ? ' sel' : '') + '" data-pill="' + p.id + '"><span>' + p.label + '</span> <b>' + p.val + '</b></button>').join('') +
          '<button type="button" class="pill go' + (sel && sel.start ? ' sel' : '') + (startWhy() ? ' off' : '') + '" data-start="1">' + m.start + '</button></div>' +
          (S.panel !== null ? '<div class="bpanel">' + PANEL.map((r, i) => '<div class="prow' + (i === S.panel ? ' sel' : '') + '" data-prow="' + i + '"><span>' + r.label + '</span><b>‹ ' + r.val() + ' ›</b></div>').join('') + '</div>' : '');
        host.appendChild(el);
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
  ...(setup.last && setup.last.type !== 'watch' && (setup.last.type === 'free' || setup.seated) ? [{ label: 'Play again', val: () => lastText() + '  ›', action: playAgain, desc: () => 'Start the same game as last time: ' + lastText() + '.' }] : []),
  { label: 'Quick Game', val: () => '›', name: 'Quick Game', head: 'Play  ›  Quick Game', sub: () => [
    { section: 'Game mode' },
    { label: '1v1', val: () => 'You vs a bot  ›', focus: setup.format === '1v1', custom: sideScreen('quick'), pre: () => { setup.format = '1v1'; }, name: '1v1', head: 'Play  ›  1v1', desc: () => 'One on one, the rules on. Pick your side, then Start.' },
    { label: '2v2', val: () => 'You, a teammate and two bots  ›', focus: setup.format === '2v2', custom: sideScreen('quick'), pre: () => { setup.format = '2v2'; }, name: '2v2', head: 'Play  ›  2v2', desc: () => 'Two a side: you, a bot teammate, and two red bots.' },
  ], desc: () => 'A real game against bots: score, clocks and fouls. 1v1 or 2v2.' },
  { label: 'Practice', val: () => '›', action: practiceStart, desc: () => 'Straight in: free play, no clock. The teammate and the defender are in the pause menu.' },
];
const watchRow = () => ({ label: 'Watch Bots', val: () => '›', custom: sideScreen('watch'), name: 'Watch Bots', head: 'Watch Bots', desc: () => 'Sit back: bots play every player and the camera follows the ball. Edit the bots, then start.' });

// Test hook for `npm run check:menu` (tools/menu-test.js): the model of each screen as plain data.
if (typeof window !== 'undefined') window.__menu = {
  setup,
  model(type, format) {
    setup.type = type; setup.format = format; setup.seated = type !== 'watch'; setupFix();
    const d = { level: 'allstar', style: 'hand', build: P.defPreset, player: rosterNow() };
    const m = type === 'free' ? null : sideModel(type === 'watch', d);
    const rows = rs => rs.filter(r => !('section' in r)).map(r => r.label + ' ' + (r.val ? r.val() : ''));
    return { m, hub: rows(playHubRows()), title: rows(TITLE_ROOT()), multiplayer: rows(multiplayerRows()), quickSub: rows(playHubRows().find(r => r.label === 'Quick Game').sub()), rules: rows(rulesPillRows()) };
  },
};
