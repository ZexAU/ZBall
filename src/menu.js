// menu.js: The game menu: player-facing options (opponent, shot mode, camera, what is on screen), kept apart from the
// tuning panel's dev sliders. Options on the pad or O on the keyboard opens it and pauses the game.
'use strict';

/* ============================================================
   GAME MENU
   Each row reads and writes the same live values (P) as the tuning panel,
   so the two always agree. Rows are either a choice (left and right cycle
   through opts) or an action (Cross runs it).
   ============================================================ */
const MENU_PAD = { open: 9, select: 0, back: 1, up: 12, down: 13, left: 14, right: 15 };   // 9 Options, 0 Cross, 1 Circle, 12-15 d-pad
const STORE_HUD = 'courtPhysics.hudHidden';
const setHud = show => { $('hud').style.display = show ? '' : 'none'; try { localStorage.setItem(STORE_HUD, show ? '' : '1'); } catch (e) {} };
try { if (localStorage.getItem(STORE_HUD)) setHud(false); } catch (e) {}
const menuSync = () => { for (const c of gui.controllersRecursive()) c.updateDisplay(); save(); };
const buildText = k => { const b = DEF_PRESETS[k]; return b.defHeight.toFixed(2) + ' m tall, ' + b.defWingspan.toFixed(2) + ' m wingspan, ' + Math.round(b.defVertical * 100) + ' cm jump, block ' + b.defBlock + '.'; };

const MENU_ROWS = [
  { section: 'Opponent' },
  { label: 'Defender', get: () => P.defOn, opts: [[true, 'On'], [false, 'Off']],
    set: v => { defSetOn(v); menuSync(); }, desc: () => P.defOn ? 'One defender guards whoever has the ball.' : 'No defender: practise on your own.' },
  { label: 'Defender build', get: () => P.defPreset, opts: Object.entries(DEF_PRESETS).map(([k, b]) => [k, b.label]),
    set: v => applyDefPreset(v, 'MENU'), logs: true, off: () => !P.defOn, desc: () => DEF_PRESETS[P.defPreset] ? buildText(P.defPreset) : 'Custom build from the tuning panel.' },
  { label: 'Jumps at shots', get: () => P.defJumps, opts: [['auto', 'Auto'], ['always', 'Always'], ['never', 'Never']],
    set: v => { P.defJumps = v; menuSync(); }, off: () => !P.defOn,
    desc: () => ({ auto: 'Jumps at shots started close to them, otherwise contests with a hand up.', always: 'Jumps at every shot.', never: 'Stays down with a hand up: fewer blocks, weaker contests.' })[P.defJumps] },
  { section: 'Your game' },
  { label: 'Shot mode', get: () => P.shotMode, opts: [['stick', 'Stick'], ['split', 'Split']],
    set: v => { P.shotMode = v; updateModeNote(); menuSync(); },
    desc: () => P.shotMode === 'split' ? 'Cross jumps and the right stick shoots: a set shot on the ground, a jump shot in the air.' : 'The right stick jumps and shoots in one input.' },
  { label: 'Camera', get: () => camMode, opts: [['iso', 'Isometric'], ['follow', 'Follow']],
    set: v => setCamMode(v), logs: true, desc: () => camMode === 'iso' ? 'Arcade view from above at a fixed angle.' : 'Behind the player, turning with them.' },
  { section: 'Screen' },
  { label: 'Controls help', get: () => !$('help').classList.contains('min'), opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setHelp(!v), desc: () => 'The controls box in the bottom corner.' },
  { label: 'Stats box', get: () => $('hud').style.display !== 'none', opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setHud(v), desc: () => 'Ball and player numbers in the top corner.' },
  { label: 'Tuning panel', get: () => !gui._hidden, opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => gui.show(v), desc: () => 'The developer sliders. H also hides and shows it.' },
  { section: '' },
  { label: 'Reset ball', action: () => { placeBall(1.0, 1.0); toast('Ball reset'); log('BALL', 'Reset requested (menu)'); }, desc: () => 'Puts the ball back in front of you.' },
  { label: 'Reset score', action: () => { score.makes = score.att = score.streak = 0; updateScore(); log('SHOT', 'Score reset (menu)'); toast('Score reset'); }, desc: () => 'Clears the makes and attempts counter.' },
  { label: 'Resume', action: () => gameMenu.close(), desc: () => 'Back to the game.' },
];

const gameMenu = (() => {
  const el = document.createElement('div');
  el.id = 'menu'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Game menu');
  el.innerHTML = '<div class="box"><header><b>Game menu</b><span>Paused</span></header><ul></ul><p class="desc"></p>' +
    '<footer><span><i>↑↓</i> choose</span><span><i>←→</i> change</span><span><i>✕</i> select</span><span><i>○</i> or <i>Options</i> close</span></footer></div>';
  document.body.appendChild(el);
  const list = el.querySelector('ul'), descEl = el.querySelector('.desc');
  const rows = MENU_ROWS;
  const items = rows.filter(r => !('section' in r));
  let sel = 0, open = false, frozenRs = null;
  const prevBtn = {}, stick = { dir: 0, next: 0 };

  function render() {
    list.innerHTML = '';
    for (const r of rows) {
      const li = document.createElement('li');
      if ('section' in r) { li.className = 'sec'; li.textContent = r.section; list.appendChild(li); continue; }
      const i = items.indexOf(r);
      li.className = (i === sel ? 'sel ' : '') + (r.off && r.off() ? 'off ' : '') + (r.action ? 'act' : '');
      const name = document.createElement('span'); name.className = 'name'; name.textContent = r.label; li.appendChild(name);
      if (r.opts) {
        const cur = r.opts.find(o => o[0] === r.get());
        const val = document.createElement('span'); val.className = 'val';
        val.innerHTML = '<button type="button" class="l" aria-label="Previous">‹</button><em></em><button type="button" class="r" aria-label="Next">›</button>';
        val.querySelector('em').textContent = cur ? cur[1] : 'Custom';
        val.querySelector('.l').addEventListener('click', e => { e.stopPropagation(); sel = i; change(-1); });
        val.querySelector('.r').addEventListener('click', e => { e.stopPropagation(); sel = i; change(1); });
        li.appendChild(val);
      }
      li.addEventListener('click', () => { sel = i; if (r.action) r.action(); else change(1); render(); });
      list.appendChild(li);
    }
    const r = items[sel];
    descEl.textContent = r && r.desc ? (r.off && r.off() ? 'Turn the defender on to use this. ' : '') + r.desc() : '';
  }
  function move(d) { sel = (sel + d + items.length) % items.length; render(); }
  function change(d) {
    const r = items[sel];
    if (!r.opts) return;
    const k = r.opts.findIndex(o => o[0] === r.get());
    const next = r.opts[((k < 0 ? (d > 0 ? -1 : 0) : k) + d + r.opts.length) % r.opts.length];
    r.set(next[0]);
    if (!r.logs) log('MENU', r.label + ': ' + next[1]);
    render();
  }
  function activate() { const r = items[sel]; if (r.action) r.action(); else change(1); if (open) render(); }
  function setOpen(v) {
    if (v === open) return;
    open = v; el.classList.toggle('open', open);
    if (open) { frozenRs = frameInput.rs || null; sel = 0; render(); log('MENU', 'Opened, game paused'); }
    else { log('MENU', 'Closed, game resumed'); canvas.focus(); }
  }

  // Keyboard: O opens and closes; with the menu open, arrows or WASD move, Enter or Space selects, Escape closes.
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('.lil-gui, #logp')) return;
    if (e.code === 'KeyO' && !e.repeat) { setOpen(!open); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!open) return;
    const k = e.code;
    if (k === 'Escape' || k === 'Backspace') setOpen(false);
    else if (k === 'ArrowUp' || k === 'KeyW') move(-1);
    else if (k === 'ArrowDown' || k === 'KeyS') move(1);
    else if (k === 'ArrowLeft' || k === 'KeyA') change(-1);
    else if (k === 'ArrowRight' || k === 'KeyD') change(1);
    else if (k === 'Enter' || k === 'Space') activate();
    else if (k !== 'KeyH' && k !== 'KeyL') return;   // panel and log keys still work with the menu open
    if (k !== 'KeyH' && k !== 'KeyL') { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // Gamepad: read every frame. Options toggles; with the menu open the d-pad or left stick moves, Cross selects, Circle closes.
  function pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const g of pads) {
      if (!g || !g.connected) continue;
      const edge = name => { const b = g.buttons[MENU_PAD[name]], d = !!(b && b.pressed), e = d && !prevBtn[name]; prevBtn[name] = d; return e; };
      const e = {}; for (const n in MENU_PAD) e[n] = edge(n);
      if (e.open) { setOpen(!open); return; }
      if (!open) return;
      if (e.back) { setOpen(false); return; }
      if (e.up) move(-1); if (e.down) move(1); if (e.left) change(-1); if (e.right) change(1);
      if (e.select) { activate(); return; }
      // left stick: a push moves once, holding it repeats
      const x = g.axes[0] || 0, y = g.axes[1] || 0, now = performance.now();
      const dir = Math.abs(y) > 0.55 && Math.abs(y) >= Math.abs(x) ? (y > 0 ? 2 : -2) : Math.abs(x) > 0.55 ? (x > 0 ? 1 : -1) : 0;
      if (dir !== stick.dir) { stick.dir = dir; stick.next = now + 380; if (dir) step(dir); }
      else if (dir && now >= stick.next) { stick.next = now + 130; step(dir); }
      return;
    }
  }
  const step = dir => Math.abs(dir) === 2 ? move(dir / 2) : change(dir);
  const NEUTRAL = { x: 0, y: 0, sprint: false, protect: false, jump: false, reset: false, shoot: false, pass: false, bounce: false, lob: false };

  return {
    get open() { return open; },
    close: () => setOpen(false),
    toggle: () => setOpen(!open),
    // called by the frame loop with the sampled input: polls the menu buttons, and swallows game input while open
    filter(inp) {
      const was = open;
      pollPad();
      if (!was) return inp;               // the button that closes the menu (Cross on Resume) does not reach the game
      return Object.assign({}, NEUTRAL, { rs: frozenRs || undefined });
    }
  };
})();
