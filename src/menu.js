// menu.js: The game menu: player-facing options (your player's build and skills, opponent, shot mode, camera, what is on screen), kept apart from the
// tuning panel's dev sliders. Options on the pad or O on the keyboard opens it and pauses the game.
'use strict';

/* ============================================================
   GAME MENU
   Each row reads and writes the same live values (P) as the tuning panel,
   so the two always agree. Rows are either a choice (left and right cycle
   through opts) or an action (Cross runs it). { tab: 'Name' } starts a tab:
   add one anywhere in MENU_ROWS and it gets its own tab. L1 / R1 switch tabs.
   ============================================================ */
const MENU_PAD = { open: 9, select: 0, back: 1, up: 12, down: 13, left: 14, right: 15, tabL: 4, tabR: 5 };   // 9 Options, 0 Cross, 1 Circle, 12-15 d-pad, 4 / 5 L1 / R1
const STORE_HUD = 'courtPhysics.hudHidden';
const setHud = show => { $('hud').style.display = show ? '' : 'none'; try { localStorage.setItem(STORE_HUD, show ? '' : '1'); } catch (e) {} };
try { if (localStorage.getItem(STORE_HUD)) setHud(false); } catch (e) {}
const menuSync = () => { for (const c of gui.controllersRecursive()) c.updateDisplay(); save(); };
const buildText = k => { const b = DEF_PRESETS[k]; return b.defHeight.toFixed(2) + ' m tall, ' + b.defWingspan.toFixed(2) + ' m wingspan, ' + b.defWeight + ' kg, strength ' + b.defStrength + ', ' + Math.round(b.defVertical * 100) + ' cm jump, block ' + b.defBlock + ', perimeter defence ' + b.defPerim + '.'; };

// Player builds: one pick sets your skills together; each stays adjustable in the menu and the tuning panel.
// Only values that change play today.
const PLAYER_PRESETS = {
  balanced: { label: 'Balanced', plHeight: 1.90, plWingspan: 1.98, plWeight: 95, rateStrength: 60, rateClose: 75, rateMid: 75, rateThree: 75, rateDunk: 75, rateHandle: 75, jogSpeed: 4.5, sprintSpeed: 7.0, jumpSpeed: 4.6, accel: 38 },
  shooter:  { label: 'Sharpshooter', plHeight: 1.93, plWingspan: 1.98, plWeight: 90, rateStrength: 45, rateClose: 70, rateMid: 88, rateThree: 95, rateDunk: 55, rateHandle: 78, jogSpeed: 4.5, sprintSpeed: 6.8, jumpSpeed: 4.4, accel: 38 },
  slasher:  { label: 'Slasher', plHeight: 1.96, plWingspan: 2.06, plWeight: 98, rateStrength: 65, rateClose: 92, rateMid: 70, rateThree: 55, rateDunk: 90, rateHandle: 82, jogSpeed: 4.8, sprintSpeed: 7.8, jumpSpeed: 5.0, accel: 44 },
  big:      { label: 'Big', plHeight: 2.08, plWingspan: 2.20, plWeight: 116, rateStrength: 85, rateClose: 90, rateMid: 60, rateThree: 35, rateDunk: 85, rateHandle: 55, jogSpeed: 4.0, sprintSpeed: 6.2, jumpSpeed: 4.3, accel: 30 },
  unicorn:  { label: 'Unicorn', plHeight: 2.21, plWingspan: 2.40, plWeight: 109, rateStrength: 70, rateClose: 95, rateMid: 88, rateThree: 87, rateDunk: 92, rateHandle: 80, jogSpeed: 4.6, sprintSpeed: 7.3, jumpSpeed: 5.0, accel: 38 },
};
const PLAYER_KEYS = ['plHeight', 'plWingspan', 'plWeight', 'rateStrength', 'rateClose', 'rateMid', 'rateThree', 'rateDunk', 'rateHandle', 'jogSpeed', 'sprintSpeed', 'jumpSpeed', 'accel'];
const DECEL_PER_ACCEL = DEFAULTS.decel / DEFAULTS.accel;   // quickness moves speeding up and stopping together
const setQuick = a => { P.accel = a; P.decel = Math.round(a * DECEL_PER_ACCEL); };
const playerPresetNow = () => Object.keys(PLAYER_PRESETS).find(k => PLAYER_KEYS.every(n => Math.abs(P[n] - PLAYER_PRESETS[k][n]) < 1e-6)) || 'custom';
function applyPlayerPreset(k) {
  const b = PLAYER_PRESETS[k]; if (!b) return;
  for (const n of PLAYER_KEYS) P[n] = b[n];
  setQuick(b.accel); applyPlayerSize(); menuSync();
  log('MENU', 'Player build: ' + b.label + ' (' + b.plHeight + ' m tall, ' + b.plWingspan + ' m wingspan, ' + b.plWeight + ' kg, strength ' + b.rateStrength + ', close ' + b.rateClose + ', mid ' + b.rateMid + ', three ' + b.rateThree + ', dunk ' + b.rateDunk + ', handling ' + b.rateHandle + ', jog ' + b.jogSpeed + ' m/s, sprint ' + b.sprintSpeed + ' m/s, jump ' + jumpCm(b.jumpSpeed) + ' cm, quickness ' + b.accel + ')');
}
const bodyPushText = (kg, s) => 'Most push when set: ' + Math.round(kg * P.gravity * (P.pushBase + P.pushStrength * s / 99)) + ' N.';
const jumpCm = v => Math.round(v * v / (2 * P.gravity) * 100);
const ratingDesc = (range, k) => 'Your shooting rating ' + range + '. 75 is competent: an open green goes in ' + Math.round(P.greenOpen * 100) + '%. Higher also widens your green. Now ' + P[k] + '.';

const MENU_ROWS = [
  { tab: 'Menu' },
  { label: 'Resume', action: () => gameMenu.close(), desc: () => 'Back to the game.' },
  { section: 'Game' },
  { label: 'Rules', get: () => P.rulesMode, opts: Object.entries(RULE_MODES).map(([k, v]) => [k, v]), set: v => { P.rulesMode = v; menuSync(); rulesStart(); }, logs: true,
    desc: () => ({ off: 'No rules: practise anything, anywhere.', half: 'One basket. Check the ball at the top after every make and turnover. Take it back behind the arc after a rebound or steal.', full: 'Both baskets. Inbound under the basket after a make, from the sideline or baseline after a turnover.' })[P.rulesMode] },
  { label: 'Players', get: () => twoOn() ? '2v2' : P.mateOn ? 'mate' : '1v1', opts: [['1v1', '1v1'], ['mate', '1v1 + teammate'], ['2v2', '2v2']], logs: true,
    set: v => { if (v === '2v2') teamSizeSet(2); else { if (twoOn()) { P.teamSize = 1; teamSizeSet(1); } mateSetOn(v === 'mate'); } menuSync(); },
    desc: () => twoOn() ? 'Two a side. Your teammate and red\'s second player are full players (bots): they dribble, shoot and pass, and the off-ball defenders guard and help. Square off the ball calls for it.' : P.mateOn ? 'You and the defender, with a teammate to pass to who passes back.' : 'Just you against the defender.' },
  { label: 'Game length', num: [1, 48, 1], get: () => P.gameMinutes, set: v => { P.gameMinutes = v; menuSync(); }, fmt: v => v + ' min', off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => 'Game clock, one period. Starts with the next new game.' },
  { label: 'Shot clock', num: [0, 35, 1], get: () => P.shotClock, set: v => { P.shotClock = v; menuSync(); }, fmt: v => v ? v + ' s' : 'Off', off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => P.shotClock ? 'Get off a shot that hits the rim within ' + P.shotClock + ' s.' : 'No shot clock.' },
  { label: 'Fouls', get: () => P.foulsOn, opts: [[true, 'On'], [false, 'Off']], set: v => { P.foulsOn = v; menuSync(); },
    off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => P.foulsOn ? 'Hard contact, mistimed pokes and hands on a shooter are called: fouls, the bonus, free throws and foul-outs. Walking into someone is only a bump.' : 'No whistles: bodies still bump and push (back-downs, box-outs), but nothing is called and there are no free throws.' },
  { label: 'Opponent\'s ball', get: () => P.oppBot ? 'bot' : 'skip', opts: [['bot', 'Bot plays it'], ['skip', 'Skipped']], set: v => { P.oppBot = v === 'bot'; menuSync(); }, logs: true,
    off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => P.oppBot ? (P.mateOn ? 'Only 1v1: with the teammate on, their possessions are still skipped.' : 'The defender\'s team attacks with a bot and you defend: your stick moves you, Cross jumps. Contests and pokes are automatic. A steal or a defensive rebound is yours to play on.') : 'The defender never attacks: its possessions are skipped and the ball comes straight back.' },
  { label: 'Watch bots', get: () => watch.on, opts: [[false, 'Off'], [true, 'On']], set: v => { watchSet(v); menuSync(); }, logs: true, off: () => net.role !== 'off', offWhy: 'Not while playing online. ',
    desc: () => watch.on ? 'A bot plays every player, both teams, and the camera follows the ball. Games run back to back. Turn this off to play again.' : 'Sit back: a bot plays every player and you watch.' },
  { label: 'Watch speed', get: () => watch.speed, opts: [[1, '1x'], [2, '2x'], [4, '4x']], set: v => { watch.speed = v; }, off: () => !watch.on, offWhy: 'Turn on Watch bots to use this. ', desc: () => 'How fast the game runs while you watch.' },
  { label: 'New game', action: () => { rulesStart(); gameMenu.close(); }, off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => 'Restart the score and clocks.' },
  { section: 'Practice' },
  { label: 'Reset ball', action: () => { placeBall(1.0, 1.0); toast('Ball reset'); log('BALL', 'Reset requested (menu)'); }, desc: () => 'Puts the ball back in front of you.' },
  { label: 'Reset score', action: () => { score.makes = score.att = score.streak = 0; updateScore(); log('SHOT', 'Score reset (menu)'); toast('Score reset'); }, desc: () => 'Clears the makes and attempts counter.' },
  { tab: 'Player' },
  { section: 'Build' },
  { label: 'Player build', get: playerPresetNow, opts: Object.entries(PLAYER_PRESETS).map(([k, b]) => [k, b.label]), set: applyPlayerPreset, logs: true,
    desc: () => ({ balanced: 'Competent everywhere, average athlete.', shooter: 'Elite from three and mid-range, ordinary at the rim, light and easy to move.', slasher: 'Fast and bouncy, finishes at the rim, shaky from deep.', big: 'Heavy and strong: wins box-outs and backs defenders down. Slower, little range.', unicorn: 'Big-man finishing with a guard\'s shooting touch and speed.' })[playerPresetNow()] || 'Custom: your own mix from the sliders below.' },
  { section: 'Skills' },
  { label: 'Height', num: [1.6, 2.35, 0.01], get: () => P.plHeight, set: v => { P.plWeight = Math.round(P.plWeight * (v / P.plHeight) ** 2); P.plHeight = v; applyPlayerSize(); menuSync(); }, fmt: v => v.toFixed(2) + ' m', desc: () => 'Taller means a bigger body, higher hands and a higher release that is harder to block. Standing reach now ' + (0.5 * P.plHeight + 0.79 * P.plWingspan).toFixed(2) + ' m.' },
  { label: 'Wingspan', num: [1.6, 2.5, 0.01], get: () => P.plWingspan, set: v => { P.plWingspan = v; applyPlayerSize(); menuSync(); }, fmt: v => v.toFixed(2) + ' m', desc: () => 'Longer arms raise your release point and let you catch wider and higher. Standing reach now ' + (0.5 * P.plHeight + 0.79 * P.plWingspan).toFixed(2) + ' m.' },
  { label: 'Weight', num: [65, 150, 1], get: () => P.plWeight, set: v => { P.plWeight = v; menuSync(); }, fmt: v => v + ' kg',
    desc: () => 'Body weight. Heavier carries more into a collision and pushes harder (with strength): better box-outs, backdowns and drives through contact, but no faster. Changing height keeps your build (BMI). ' + bodyPushText(P.plWeight, P.rateStrength) },
  { label: 'Strength', num: [0, 99, 1], get: () => P.rateStrength, set: v => { P.rateStrength = v; menuSync(); }, fmt: v => v,
    desc: () => 'How hard your legs drive into a body you lean on: holding a box-out, backing a defender down in the post (L2 near the rim), or staying on your line through a bump. 60 is average. ' + bodyPushText(P.plWeight, P.rateStrength) },
  { label: 'Close shooting', num: [0, 99, 1], get: () => P.rateClose, set: v => { P.rateClose = v; menuSync(); }, fmt: v => v, desc: () => ratingDesc('under ' + P.closeRange + ' m', 'rateClose') },
  { label: 'Mid-range shooting', num: [0, 99, 1], get: () => P.rateMid, set: v => { P.rateMid = v; menuSync(); }, fmt: v => v, desc: () => ratingDesc('from ' + P.closeRange + ' m to the three-point line', 'rateMid') },
  { label: 'Three-pointers', num: [0, 99, 1], get: () => P.rateThree, set: v => { P.rateThree = v; menuSync(); }, fmt: v => v, desc: () => ratingDesc('behind the three-point line', 'rateThree') },
  { label: 'Ball handling', num: [0, 99, 1], get: () => P.rateHandle, set: v => { P.rateHandle = v; menuSync(); }, fmt: v => v, desc: () => 'Your ball handling. The ball changes hands by itself as you move (crossover, through the legs, behind the back, a body turn). 75 is competent; higher keeps more speed through each one and leaves a poke less time while the ball crosses in front of you. Now ' + P.rateHandle + '.' },
  { label: 'Dunking', num: [0, 99, 1], get: () => P.rateDunk, set: v => { P.rateDunk = v; menuSync(); }, fmt: v => v, desc: () => 'Your dunk rating. R2 + the shot stick near the rim always tries a dunk. 75 is competent: a clean, open dunk goes in ' + Math.round(P.dunkOpen * 100) + '%. Coming up short on reach lowers it. Now ' + P.rateDunk + '.' },
  { label: 'Sprint speed', num: [5, 9.5, 0.1], get: () => P.sprintSpeed, set: v => { P.sprintSpeed = v; menuSync(); }, fmt: v => v.toFixed(1) + ' m/s', desc: () => 'Top speed with R2 held. NBA players top out around 8 to 9 m/s.' },
  { label: 'Jog speed', num: [3, 6, 0.1], get: () => P.jogSpeed, set: v => { P.jogSpeed = v; menuSync(); }, fmt: v => v.toFixed(1) + ' m/s', desc: () => 'Top speed at full stick without R2.' },
  { label: 'Quickness', num: [20, 60, 1], get: () => P.accel, set: v => { setQuick(v); menuSync(); }, fmt: v => v, desc: () => 'How fast you speed up, stop and change direction (m/s² to speed up; stopping scales with it).' },
  { label: 'Jump height', num: [3.5, 6, 0.1], get: () => P.jumpSpeed, set: v => { P.jumpSpeed = v; menuSync(); }, fmt: v => jumpCm(v) + ' cm', desc: () => 'How high you jump. Jump shots rise with it, so a higher release is harder to block.' },
  { tab: 'Opponent' },
  { section: 'Bot' },
  { label: 'Difficulty', get: () => iqLevelOf(P.oppIQ), opts: Object.entries(IQ_LEVELS).map(([k, l]) => [k, l.label]),
    set: v => { P.oppIQ = IQ_LEVELS[v].iq; menuSync(); log('MENU', 'Difficulty: ' + IQ_LEVELS[v].label + ' (opponent IQ ' + P.oppIQ + ')'); }, logs: true,
    desc: () => (IQ_LEVELS[iqLevelOf(P.oppIQ)] ? IQ_LEVELS[iqLevelOf(P.oppIQ)].desc + ' ' : 'Your own IQ setting. ') + 'Difficulty is the bot\'s basketball IQ: how well it reads the game. Its ratings stay what its build says.' },
  { label: 'Basketball IQ', num: [0, 100, 1], get: () => P.oppIQ, set: v => { P.oppIQ = v; menuSync(); }, fmt: v => v,
    desc: () => 'How well the opponent bot judges its options, 0 to 100: which shots it takes, how well it knows its own shooting, how quickly it reads your defence, the shot clock. Now ' + P.oppIQ + '.' },
  { section: 'Defender' },
  { label: 'Defender', get: () => P.defOn, opts: [[true, 'On'], [false, 'Off']],
    set: v => { defSetOn(v); menuSync(); }, desc: () => P.defOn ? 'One defender guards whoever has the ball.' : 'No defender: practise on your own.' },
  { label: 'Defender build', get: () => P.defPreset, opts: Object.entries(DEF_PRESETS).map(([k, b]) => [k, b.label]),
    set: v => applyDefPreset(v, 'MENU'), logs: true, off: () => !P.defOn, desc: () => DEF_PRESETS[P.defPreset] ? buildText(P.defPreset) : 'Custom build from the tuning panel.' },
  { label: 'Jumps at shots', get: () => P.defJumps, opts: [['auto', 'Auto'], ['always', 'Always'], ['never', 'Never']],
    set: v => { P.defJumps = v; menuSync(); }, off: () => !P.defOn,
    desc: () => ({ auto: 'Jumps at shots started close to them, otherwise contests with a hand up.', always: 'Jumps at every shot.', never: 'Stays down with a hand up: fewer blocks, weaker contests.' })[P.defJumps] },
  { tab: 'Settings' },
  { section: 'Controls and camera' },
  { label: 'Shot mode', get: () => P.shotMode, opts: [['stick', 'Stick'], ['split', 'Split']],
    set: v => { P.shotMode = v; menuSync(); },
    desc: () => P.shotMode === 'split' ? 'Cross jumps and the right stick shoots: a set shot on the ground, a jump shot in the air.' : 'The right stick jumps and shoots in one input.' },
  { label: 'Camera', get: () => camMode, opts: [['iso', 'Isometric'], ['follow', 'Follow']],
    set: v => setCamMode(v), logs: true, desc: () => camMode === 'iso' ? 'Arcade view from above at a fixed angle.' : 'Behind the player, turning with them.' },
  { section: 'Presentation' },
  { label: 'Sound', get: () => FX.sound, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('sound', v), desc: () => 'Ball, rim, net, sneakers, whistle, horn and crowd, all synthesized. M toggles it. A key press or click starts it (browsers keep pages quiet until you use them).' },
  { label: 'Volume', num: [0, 10, 1], get: () => FX.volume, set: v => fxSet('volume', v), fmt: v => v ? v * 10 + '%' : 'Muted', off: () => !FX.sound, offWhy: 'Turn the sound on to use this. ', desc: () => 'Master volume.' },
  { label: 'Crowd', get: () => FX.crowd, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('crowd', v), off: () => !FX.sound, offWhy: 'Turn the sound on to use this. ', desc: () => 'The crowd murmurs, cheers your buckets and groans at theirs. Louder in a game than in free play.' },
  { label: 'Callouts', get: () => FX.callouts, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('callouts', v), desc: () => 'Big words on screen for dunks, threes, swishes, blocks, steals and and-ones.' },
  { label: 'Camera shake', get: () => FX.shake, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('shake', v), desc: () => 'The camera shakes and punches in on dunks, and shakes on blocks and hard rim hits.' },
  { label: 'Arena', get: () => FX.arena, opts: [['arcade', 'Arcade'], ['plain', 'Plain']], set: v => fxSet('arena', v), desc: () => FX.arena === 'arcade' ? 'Stands and a crowd, LED boards, a glossy floor, rims that light up on a make and shot clocks over the boards.' : 'The bare practice court.' },
  { label: 'Scoreboard', get: () => FX.board, opts: [['arcade', 'Arcade'], ['plain', 'Plain']], set: v => fxSet('board', v), desc: () => FX.board === 'arcade' ? 'A big lit scoreboard with the clocks in LED digits.' : 'The small plain scoreboard.' },
  { section: 'Screen' },
  { label: 'Players', get: () => VIEW.body, opts: [['ghost', 'Skeleton + capsule'], ['stick', 'Skeleton'], ['capsule', 'Capsule']],
    set: v => { setBodyView(v); menuSync(); }, desc: () => 'How players are drawn. The skeleton is sized from height and wingspan; the capsule is what the ball hits.' },
  { label: 'Controls help', get: () => !$('help').classList.contains('min'), opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setHelp(!v), desc: () => 'The controls box in the bottom corner.' },
  { label: 'Stats box', get: () => $('hud').style.display !== 'none', opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setHud(v), desc: () => 'Ball and player numbers in the top corner.' },
  { label: 'Tuning panel', get: () => !gui._hidden, opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => gui.show(v), desc: () => 'The developer sliders. H also hides and shows it.' },
];

const gameMenu = (() => {
  const el = document.createElement('div');
  el.id = 'menu'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Game menu');
  el.innerHTML = '<div class="box"><header><b>Game menu</b><span>Paused</span></header><nav class="tabs"></nav><ul></ul><p class="desc"></p>' +
    '<footer><span><i>L1 R1</i> tab</span><span><i>↑↓</i> choose</span><span><i>←→</i> change</span><span><i>✕</i> select</span><span><i>○</i> close</span></footer></div>';
  document.body.appendChild(el);
  const list = el.querySelector('ul'), descEl = el.querySelector('.desc'), nav = el.querySelector('.tabs');
  // split MENU_ROWS at each { tab } marker: TABS[i] = { name, rows, items } (items: the rows you can select)
  const TABS = [];
  for (const r of MENU_ROWS) { if ('tab' in r) TABS.push({ name: r.tab, rows: [] }); else TABS[TABS.length - 1].rows.push(r); }
  for (const t of TABS) t.items = t.rows.filter(r => !('section' in r));
  let tab = 0, rows = TABS[0].rows, items = TABS[0].items;
  let sel = 0, open = false, frozenRs = null, lastTab = 0;   // reopening returns to the tab you were on
  const selIn = TABS.map(() => 0);              // each tab remembers its cursor while the menu is open
  function setTab(i) {
    selIn[tab] = sel; tab = (i + TABS.length) % TABS.length; rows = TABS[tab].rows; items = TABS[tab].items; sel = selIn[tab];
    list.scrollTop = 0; render();
  }
  const prevBtn = {}, stick = { dir: 0, next: 0 };

  function render() {
    nav.innerHTML = '';
    TABS.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t.name; if (i === tab) b.className = 'on'; b.addEventListener('click', () => setTab(i)); nav.appendChild(b); });
    list.innerHTML = '';
    for (const r of rows) {
      const li = document.createElement('li');
      if ('section' in r) { li.className = 'sec'; li.textContent = r.section; list.appendChild(li); continue; }
      const i = items.indexOf(r);
      li.className = (i === sel ? 'sel ' : '') + (r.off && r.off() ? 'off ' : '') + (r.action ? 'act' : '') + (r.num ? ' num' : '');
      const name = document.createElement('span'); name.className = 'name'; name.textContent = r.label; li.appendChild(name);
      if (r.opts || r.num) {
        const cur = r.num ? [0, String(r.fmt(r.get()))] : r.opts.find(o => o[0] === r.get());
        const val = document.createElement('span'); val.className = 'val';
        val.innerHTML = '<button type="button" class="l" aria-label="Previous">‹</button><em></em><button type="button" class="r" aria-label="Next">›</button>';
        val.querySelector('em').textContent = cur ? cur[1] : 'Custom';
        val.querySelector('.l').addEventListener('click', e => { e.stopPropagation(); sel = i; change(-1); });
        val.querySelector('.r').addEventListener('click', e => { e.stopPropagation(); sel = i; change(1); });
        if (r.num) { const bar = document.createElement('i'); bar.className = 'bar'; bar.style.setProperty('--f', ((r.get() - r.num[0]) / (r.num[1] - r.num[0])).toFixed(3)); val.querySelector('em').appendChild(bar); }
        li.appendChild(val);
      }
      li.addEventListener('click', () => { sel = i; if (r.action) r.action(); else if (!r.num) change(1); render(); });
      list.appendChild(li);
    }
    const s = list.querySelector('.sel'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest' });
    const r = items[sel];
    descEl.textContent = r && r.desc ? (r.off && r.off() ? (r.offWhy || 'Turn the defender on to use this. ') : '') + r.desc() : '';
  }
  function move(d) { sel = (sel + d + items.length) % items.length; render(); }
  const numLog = {};
  function change(d) {
    const r = items[sel];
    if (r.num) {
      const [lo, hi, st] = r.num, v = Math.round(Math.min(hi, Math.max(lo, r.get() + d * st)) / st) * st, nv = +v.toFixed(3);
      if (nv === r.get()) return;
      r.set(nv); render();
      clearTimeout(numLog[r.label]); numLog[r.label] = setTimeout(() => log('MENU', r.label + ': ' + r.fmt(r.get())), 400);   // one log line per adjustment, not per step
      return;
    }
    if (!r.opts) return;
    const k = r.opts.findIndex(o => o[0] === r.get());
    const next = r.opts[((k < 0 ? (d > 0 ? -1 : 0) : k) + d + r.opts.length) % r.opts.length];
    r.set(next[0]);
    if (!r.logs) log('MENU', r.label + ': ' + next[1]);
    render();
  }
  function activate() { const r = items[sel]; if (r.action) r.action(); else if (!r.num) change(1); if (open) render(); }
  function setOpen(v) {
    if (v === open) return;
    if (v && netIsGuest()) { toast('Only the host can change settings'); return; }   // online guest: no settings (net.js)
    open = v; el.classList.toggle('open', open);
    if (typeof ctxMenu === 'function') ctxMenu(open);   // the build items edit your values and the defender's, whoever has the ball (src/players.js)
    if (open) { frozenRs = frameInput.rs || null; selIn.fill(0); sel = 0; setTab(lastTab); log('MENU', 'Opened, game paused'); }
    else { lastTab = tab; log('MENU', 'Closed, game resumed'); canvas.focus(); }
  }

  // Keyboard: O opens and closes; with the menu open, arrows or WASD move, Q / E or Tab switch tabs, Enter or Space selects, Escape closes.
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
    else if (k === 'KeyQ' || (k === 'Tab' && e.shiftKey)) setTab(tab - 1);
    else if (k === 'KeyE' || k === 'Tab') setTab(tab + 1);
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
      if (e.tabL) { setTab(tab - 1); return; }
      if (e.tabR) { setTab(tab + 1); return; }
      if (e.select) { activate(); return; }
      // d-pad or left stick: a push moves once, holding it repeats (so sliders can run)
      const x = g.axes[0] || 0, y = g.axes[1] || 0, now = performance.now(), held = n => prevBtn[n];
      const dir = held('up') ? -2 : held('down') ? 2 : held('left') ? -1 : held('right') ? 1 :
        Math.abs(y) > 0.55 && Math.abs(y) >= Math.abs(x) ? (y > 0 ? 2 : -2) : Math.abs(x) > 0.55 ? (x > 0 ? 1 : -1) : 0;
      if (dir !== stick.dir) { stick.dir = dir; stick.next = now + 380; if (dir) step(dir); }
      else if (dir && now >= stick.next) { stick.next = now + (Math.abs(dir) === 1 ? 70 : 130); step(dir); }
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
