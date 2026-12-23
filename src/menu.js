// menu.js: The game menu: player-facing options (your player's build and skills, opponent, shot mode, camera, what is on screen), kept apart from the
// tuning panel's dev sliders. Options on the pad or O on the keyboard opens it and pauses the game.
// MENU_ROWS is the library of rows; the screens below (SCREENS section) arrange them into the flow.
'use strict';

/* ============================================================
   GAME MENU
   Each row reads and writes the same live values (P) as the tuning panel,
   so the two always agree. Rows are a choice (left and right cycle through opts), a number (num), an action
   (Cross runs it) or a sub-screen (sub). This list is only the library: which screen a row lives on is set in the
   MENU SCREENS section below.
   ============================================================ */
const MENU_PAD = { view: 8, open: 9, select: 0, back: 1, up: 12, down: 13, left: 14, right: 15 };   // 9 Options, 0 Cross, 1 Circle, 12-15 d-pad

// The control closest to list[from] in a direction, by where they are on screen (the cross-axis counts double, and it must lie within a cone of about 63 degrees that way). -1: nothing that way.
const padCentre = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function padNearest(list, from, dir) {
  const [fx, fy] = padCentre(list[from]), v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir]; let best = -1, bs = 1e9;
  list.forEach((e, i) => { if (i === from) return; const [x, y] = padCentre(e), dx = x - fx, dy = y - fy, along = dx * v[0] + dy * v[1], across = Math.abs(dx * v[1]) + Math.abs(dy * v[0]);
    if (along > 1 && across <= 2 * along && along + 2 * across < bs) { bs = along + 2 * across; best = i; } });
  return best;
}

// PAD FOCUS FOR A PLAIN HTML SCREEN (the online lobby): d-pad or left stick moves a highlight to the nearest control in that direction,
// Cross presses it (a text box takes focus), Circle runs `back`. The highlight shows once the pad is used. Same buttons as the menu.
function padOverlay(rootEl, selector, back) {
  const prev = {}, hold = { dir: '', next: 0 }; let idx = 0, was = false, used = false;
  const pad = () => { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) return g; return null; };
  const down = (g, n) => { const b = g.buttons[MENU_PAD[n]]; return !!(b && b.pressed); };
  const items = () => [...rootEl.querySelectorAll(selector)].filter(e => !e.disabled && e.offsetParent !== null);
  return { get used() { return used; },
    poll(shown) {
      const g = pad();
      if (!shown || !g) { was = false; used = false; for (const e of rootEl.querySelectorAll('.padsel')) e.classList.remove('padsel'); return; }
      if (!was) { was = true; idx = 0; for (const n in MENU_PAD) prev[n] = down(g, n); }   // the press that opened it does not act here
      const edge = n => { const d = down(g, n), e = d && !prev[n]; prev[n] = d; return e; };
      const e = {}; for (const n of ['select', 'back', 'up', 'down', 'left', 'right']) e[n] = edge(n);
      const list = items(); if (!list.length) return;
      idx = Math.min(idx, list.length - 1);
      const x = g.axes[0] || 0, y = g.axes[1] || 0, now = performance.now();
      let dir = e.up ? 'up' : e.down ? 'down' : e.left ? 'left' : e.right ? 'right' : '';
      const sd = Math.abs(y) > 0.55 && Math.abs(y) >= Math.abs(x) ? (y > 0 ? 'down' : 'up') : Math.abs(x) > 0.55 ? (x > 0 ? 'right' : 'left') : '';
      if (!dir && sd) { if (sd !== hold.dir) { hold.dir = sd; hold.next = now + 380; dir = sd; } else if (now >= hold.next) { hold.next = now + 160; dir = sd; } } else if (!sd) hold.dir = '';
      if (dir) { used = true; const k = padNearest(list, idx, dir); if (k >= 0) idx = k; }
      if (e.select) { used = true; const t = list[idx]; if (t.tagName === 'INPUT') t.focus(); else t.click(); }
      if (e.back) { used = true; back(); }
      const now2 = items(); idx = Math.min(idx, now2.length - 1);
      now2.forEach((el, i) => el.classList.toggle('padsel', used && i === idx));
    } };
}
const STORE_HUD = 'courtPhysics.hudHidden';
const setHud = show => { $('hud').style.display = show ? '' : 'none'; try { localStorage.setItem(STORE_HUD, show ? '' : '1'); } catch (e) {} };
// Hidden until the player turns it on: only the Controls box shows by default. '' saved = chosen on, unset = never chosen.
try { if (localStorage.getItem(STORE_HUD) !== '') setHud(false); } catch (e) { setHud(false); }
const menuSync = () => { for (const c of gui.controllersRecursive()) c.updateDisplay(); save(); };
const buildText = k => { const b = DEF_PRESETS[k]; return b.defHeight.toFixed(2) + ' m tall, ' + b.defWingspan.toFixed(2) + ' m wingspan, ' + b.defWeight + ' kg, strength ' + b.defStrength + ', ' + Math.round(b.defVertical * 100) + ' cm jump, block ' + b.defBlock + ', perimeter defence ' + b.defPerim + '.'; };

// Player builds: one pick sets your ratings together; each stays adjustable in the menu and the tuning panel.
// Only values that change play today. A build costs its overall (src/ratings.js); one over the cap is a special.
const PLAYER_PRESETS = {
  balanced: { label: 'Balanced', plHeight: 1.90, plWingspan: 1.98, plWeight: 95, rateStrength: 60, rateClose: 75, rateMid: 75, rateThree: 75, rateFree: 75, rateDunk: 75, rateHandle: 75, rateBlock: 50, ratePerim: 50, jogSpeed: 4.5, sprintSpeed: 7.0, jumpSpeed: 4.6, accel: 38 },
  shooter:  { label: 'Sharpshooter', plHeight: 1.93, plWingspan: 1.98, plWeight: 90, rateStrength: 45, rateClose: 70, rateMid: 88, rateThree: 95, rateFree: 90, rateDunk: 55, rateHandle: 78, rateBlock: 40, ratePerim: 45, jogSpeed: 4.4, sprintSpeed: 6.8, jumpSpeed: 4.4, accel: 38 },
  slasher:  { label: 'Slasher', plHeight: 1.96, plWingspan: 2.06, plWeight: 98, rateStrength: 65, rateClose: 92, rateMid: 70, rateThree: 55, rateFree: 70, rateDunk: 90, rateHandle: 82, rateBlock: 55, ratePerim: 60, jogSpeed: 5.0, sprintSpeed: 7.7, jumpSpeed: 5.0, accel: 44 },
  big:      { label: 'Big', plHeight: 2.08, plWingspan: 2.20, plWeight: 116, rateStrength: 85, rateClose: 90, rateMid: 60, rateThree: 35, rateFree: 60, rateDunk: 85, rateHandle: 55, rateBlock: 85, ratePerim: 40, jogSpeed: 4.0, sprintSpeed: 6.2, jumpSpeed: 4.3, accel: 30 },
  unicorn:  { label: 'Unicorn', plHeight: 2.21, plWingspan: 2.40, plWeight: 109, rateStrength: 70, rateClose: 95, rateMid: 88, rateThree: 87, rateFree: 85, rateDunk: 92, rateHandle: 80, rateBlock: 85, ratePerim: 55, jogSpeed: 4.7, sprintSpeed: 7.3, jumpSpeed: 5.0, accel: 38 },
};
const PLAYER_KEYS = ['plHeight', 'plWingspan', 'plWeight', 'rateStrength', 'rateClose', 'rateMid', 'rateThree', 'rateFree', 'rateDunk', 'rateHandle', 'rateBlock', 'ratePerim', 'jogSpeed', 'sprintSpeed', 'jumpSpeed', 'accel'];
const DECEL_PER_ACCEL = DEFAULTS.decel / DEFAULTS.accel;   // quickness moves speeding up and stopping together
const setQuick = a => { P.accel = a; P.decel = Math.round(a * DECEL_PER_ACCEL); };
const playerPresetNow = () => Object.keys(PLAYER_PRESETS).find(k => PLAYER_KEYS.every(n => Math.abs(P[n] - PLAYER_PRESETS[k][n]) < 1e-6)) || 'custom';
// your block and perimeter ratings defend for you from the next possession you defend (rules.js keeps it in your defending kit)
const syncBlock = () => { const d = H1.kit && H1.kit.def; if (d && 'defBlock' in d) { d.defBlock = P.rateBlock; d.defPerim = P.ratePerim; d.defRebound = P.rateRebound; } };
// what a preset would cost, without keeping it
function presetOverall(k) { const was = pickBuild(); for (const n of PLAYER_KEYS) P[n] = PLAYER_PRESETS[k][n]; setQuick(P.accel); const o = buildOverall().overall; Object.assign(P, was); return o; }
function applyPlayerPreset(k) {
  const b = PLAYER_PRESETS[k]; if (!b) return;
  for (const n of PLAYER_KEYS) P[n] = b[n];
  setQuick(b.accel); applyPlayerSize(); syncBlock(); menuSync(); myPreset(k);
  const o = buildOverall().overall;
  log('MENU', 'Player build: ' + b.label + ', overall ' + o + (buildCapOn() && o > P.buildCap ? ' (over the ' + P.buildCap + ' cap: a special)' : '') + ' (' + b.plHeight + ' m tall, ' + b.plWingspan + ' m wingspan, ' + b.plWeight + ' kg, strength ' + b.rateStrength + ', close ' + b.rateClose + ', mid ' + b.rateMid + ', three ' + b.rateThree + ', free throws ' + b.rateFree + ', dunk ' + b.rateDunk + ', handling ' + b.rateHandle + ', block ' + b.rateBlock + ', perimeter defence ' + b.ratePerim + ', jog ' + b.jogSpeed + ' m/s, sprint ' + b.sprintSpeed + ' m/s, jump ' + jumpCm(b.jumpSpeed) + ' cm, quickness ' + b.accel + ')');
}
const bodyPushText = (kg, s) => 'Most push when set: ' + Math.round(kg * P.gravity * (P.pushBase + P.pushStrength * s / 99)) + ' N.';
const jumpCm = v => Math.round(v * v / (2 * P.gravity) * 100);
const ratingDesc = (range, k) => 'Your shooting rating ' + range + '. 75 is competent: an open green goes in ' + Math.round(P.greenOpen * 100) + '%. Higher also widens your green. Now ' + P[k] + '.';

// RATINGS IN THE MENU: one row per rating, priced against the cap. The cap is soft for your own player (buildTry in src/ratings.js
// never refuses), so an over-cap overall just shows as over.
const ceilText = id => { const c = Math.floor(ratingCeiling(id) + 1e-6); return c < 99 ? ' At ' + P.plHeight.toFixed(2) + ' m the most you can reach is ' + c + '.' : ''; };
const RATING_DESC = {
  three: () => ratingDesc('behind the three-point line', 'rateThree'),
  mid: () => ratingDesc('from ' + P.closeRange + ' m to the three-point line', 'rateMid'),
  free: () => 'Your free-throw rating: the green and make chance at the line, as the mid-range rating does for jump shots. Now ' + P.rateFree + '.',
  close: () => ratingDesc('under ' + P.closeRange + ' m', 'rateClose') + ' Layups use it too.',
  dunk: () => 'Your dunk rating. R2 + the shot stick near the rim always tries a dunk. 75 is competent: a clean, open dunk goes in ' + Math.round(P.dunkOpen * 100) + '%. Coming up short on reach lowers it. Now ' + P.rateDunk + '.',
  handle: () => 'Your ball handling. The ball changes hands by itself as you move (crossover, through the legs, behind the back, a body turn). 75 is competent; higher keeps more speed through each one' + (P.pokeHand > 0 ? '' : ' and leaves a poke less time while the ball crosses in front of you') + '. Now ' + P.rateHandle + '.',
  rebound: () => 'Your rebounding: when you jump for a loose ball or a rebound, how much the take-off leans toward where your hands can meet it (75 is competent; 0 still gets a quarter of it). A stick pushed away from the ball always wins. Not priced in the build yet. Now ' + P.rateRebound + '.',
  perim: () => 'Your perimeter defence when you defend in a game: how quick your slide is in the L2 stance, how strongly L2 keeps a driver in front of you, and the closeout part of your contest (50 is an average wing). Now ' + P.ratePerim + '.',
  strength: () => 'How hard your legs drive into a body you lean on: holding a box-out, backing a defender down in the post (L2 near the rim), or staying on your line through a bump. 60 is average, 99 the best bench press tested. ' + bodyPushText(P.plWeight, P.rateStrength) + ceilText('strength'),
  weight: () => 'Body weight. Heavier carries more into a collision and pushes harder (with strength): better box-outs, backdowns and drives through contact, but no faster. Changing height keeps your build (BMI). ' + bodyPushText(P.plWeight, P.rateStrength),
  block: () => 'Your block rating when you defend in a game: a bigger blocking hand and a stronger contest (50 is an average wing, 99 an elite rim protector). Now ' + P.rateBlock + '.',
  height: () => 'Taller means a bigger body, higher hands, a higher release that is harder to block, and longer reach on defence. It also makes athleticism cost more. Standing reach now ' + (0.5 * P.plHeight + 0.79 * P.plWingspan).toFixed(2) + ' m.',
  wingspan: () => 'Longer arms raise your release point, let you catch wider and higher, and reach further on defence. Priced by how much longer than your height it is. Standing reach now ' + (0.5 * P.plHeight + 0.79 * P.plWingspan).toFixed(2) + ' m.',
  speed: () => 'Top speed: ' + P.sprintSpeed.toFixed(1) + ' m/s with R2 held, ' + P.jogSpeed.toFixed(1) + ' m/s jogging. 99 is the fastest anyone has been timed, a guard.' + ceilText('speed'),
  quick: () => 'How fast you speed up, stop and change direction: ' + Math.round(P.accel) + ' m/s² to speed up, ' + P.decel + ' to stop. 99 is the best lane-agility time ever tested.' + ceilText('quick'),
  vertical: () => 'How high you jump: ' + jumpCm(P.jumpSpeed) + ' cm. Jump shots rise with it, so a higher release is harder to block. 99 is the best vertical ever tested.' + ceilText('vertical'),
};
function buildChange(id, fn) {
  const was = pickBuild();
  buildTry(fn);
  if (id === 'height' || id === 'wingspan') applyPlayerSize();
  if (id === 'block' || id === 'perim') syncBlock();
  if (id === 'height') { const c = ratingsClampToBody(); if (c) { log('MENU', 'New height lowers the ceilings: ' + c); toast('Taller or shorter changes your limits: ' + c); } }
  myTweak(was); menuSync();
}
// what a rating costs now, and what one more step of it (a point, a cm, a kg) would add to the overall (height also
// changes what athleticism costs, so the step is priced on the whole build)
const BODY_STEP = { height: ['plHeight', 0.01, 'cm'], wingspan: ['plWingspan', 0.01, 'cm'], weight: ['plWeight', 1, 'kg'] };
function costText(id) {
  const o = buildOverall(), c = o.cost[id], r = ratingOf(id), was = pickBuild(), b = BODY_STEP[id];
  if (b) { if (id === 'height') P.plWeight = weightAtHeight(P.plWeight, P.plHeight, P.plHeight + b[1]); P[b[0]] += b[1]; } else ratingSetRaw(id, r + 1);
  const next = buildOverall().exact - o.exact; Object.assign(P, was);
  return ' Costs ' + c.toFixed(1) + ' of your ' + o.overall + ' overall' + (!b && r >= 99 ? ' (maxed).' : '; the next ' + (b ? b[2] : 'point') + ' adds ' + next.toFixed(2) + '.');
}
function ratingRow(id) {
  const R = RATINGS[id], desc = () => RATING_DESC[id]() + costText(id);
  if (id === 'height') return { label: 'Height', num: [P.heightMin, P.heightMax, 0.01], get: () => P.plHeight, set: v => buildChange(id, () => { P.plWeight = Math.round(weightAtHeight(P.plWeight, P.plHeight, v)); P.plHeight = v; }), fmt: v => v.toFixed(2) + ' m', desc };
  if (id === 'wingspan') return { label: 'Wingspan', num: [1.6, 2.5, 0.01], get: () => P.plWingspan, set: v => buildChange(id, () => { P.plWingspan = v; }), fmt: v => v.toFixed(2) + ' m', desc };
  if (id === 'weight') return { label: 'Weight', num: [65, 150, 1], get: () => P.plWeight, set: v => buildChange(id, () => { P.plWeight = v; }), fmt: v => v + ' kg', desc };
  const put = v => buildChange(id, () => ratingSetRaw(id, v)), capNote = v => { if (R.capped && v > Math.floor(ratingCeiling(id) + 1e-6)) toast(R.label + ' tops out at ' + Math.floor(ratingCeiling(id) + 1e-6) + ' at ' + P.plHeight.toFixed(2) + ' m'); };
  if (R.set) return { label: R.label, num: [0, 99, 1], get: () => Math.round(ratingOf(id)), set: v => { capNote(v); put(v); }, fmt: v => v + '  ·  ' + R.face(), desc };
  return { label: R.label, num: [0, 99, 1], get: () => P[R.key], set: v => { capNote(v); put(v); }, fmt: v => v, desc };
}
const overallText = () => { const o = buildOverall().overall; return buildCapOn() ? o + ' / ' + P.buildCap : String(o); };
// A sub-menu per category: Cross (or right) opens it, Circle comes back.
const categoryRows = () => RATING_CATS.map(c => c.subs.reduce((n, x) => n + x.ids.length, 0) === 1 ? ratingRow(c.subs[0].ids[0]) : ({ label: c.label, val: () => Math.round(buildOverall().cats[c.key]) + ' pts  ›',
  desc: () => c.desc + ' Costs ' + buildOverall().cats[c.key].toFixed(1) + ' of your ' + overallText() + ' overall.',
  crumb: () => 'overall ' + overallText(), sub: [].concat(...c.subs.map(s => (s.label ? [{ section: s.label }] : []).concat(s.ids.map(ratingRow)))) }));

// The menu background game setting: On by default, Off by default on touch screens and with reduced motion.
const STORE_BD = 'zball.menuBackdrop';
const bdPref = () => { let v = null; try { v = localStorage.getItem(STORE_BD); } catch (e) {} if (v === '1') return true; if (v === '0') return false;
  return typeof matchMedia === 'function' && !matchMedia('(pointer: coarse)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches; };
const bdPrefSet = v => { try { localStorage.setItem(STORE_BD, v ? '1' : '0'); } catch (e) {} };
// The last run-out at this setting, in numbers (L2STOP, src/defender.js).
const l2LastText = () => { const N = L2STOP.last[P.defHelp]; return N ? ' Last time: L2 pressed ' + N.at.toFixed(1) + ' m from him, nearest ' + N.near.toFixed(1) + ' m.' : ''; };
const MENU_ROWS = [
  { label: 'Resume', action: () => gameMenu.close() },
  { label: 'Export bug log', action: () => { bugExport(); }, desc: () => 'Saw a glitch? This saves one file of the last 120 s of play (every input, player and the ball), to send in the chat. Mark a glitch the instant it happens: touchpad click, or both sticks clicked in (N on the keyboard).' },
  { section: 'Game' },
  { label: 'Rules', get: () => P.rulesMode, opts: Object.entries(RULE_MODES).map(([k, v]) => [k, v]), set: v => { P.rulesMode = v; menuSync(); rulesStart(); }, logs: true,
    desc: () => ({ off: 'No rules: practise anything, anywhere.', half: 'One basket. Check the ball at the top after every make and turnover. Take it back behind the arc after a rebound or steal.', full: 'Both baskets. Inbound under the basket after a make, from the sideline or baseline after a turnover.' })[P.rulesMode] },
  { label: 'Game length', num: [1, 48, 1], get: () => P.gameMinutes, set: v => { P.gameMinutes = v; menuSync(); }, fmt: v => v + ' min', off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => 'Game clock, one period. Starts with the next new game.' },
  { label: 'Shot clock', num: [0, 35, 1], get: () => P.shotClock, set: v => { P.shotClock = v; menuSync(); }, fmt: v => v ? v + ' s' : 'Off', off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => P.shotClock ? 'Get off a shot that hits the rim within ' + P.shotClock + ' s.' : 'No shot clock.' },
  { label: 'Fouls', get: () => P.foulsOn, opts: [[true, 'On'], [false, 'Off']], set: v => { P.foulsOn = v; menuSync(); },
    off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => P.foulsOn ? 'Hard contact, mistimed pokes and hands on a shooter are called: fouls, the bonus, free throws and foul-outs. Walking into someone is only a bump.' : 'No whistles: bodies still bump and push (back-downs, box-outs), but nothing is called and there are no free throws.' },
  { label: 'Pause after a make', num: [0, 5, 0.5], get: () => P.makePause, set: v => { P.makePause = v; menuSync(); }, fmt: v => v ? v.toFixed(1) + ' s' : 'Dead ball only', off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ',
    desc: () => 'How long play stops after a made basket before the next possession (the clocks stay stopped), so the moment can land. Now ' + P.makePause.toFixed(1) + ' s.' },
  { label: 'Watch speed', get: () => watch.speed, opts: () => (P.directorCam > 0 ? [[0.125, '1/8x'], [0.25, '1/4x'], [0.5, '1/2x']] : []).concat([[1, '1x'], [2, '2x'], [4, '4x']]), set: v => { watch.speed = v; }, off: () => !watch.on, offWhy: 'Turn on Watch bots to use this. ', desc: () => 'How fast the game runs while you watch.' },
  { label: 'Decisions', get: () => liveWho(), opts: () => LIVE_WHO.map((n, i) => [i, n]), set: v => liveWhoSet(v), off: () => !watch.on, offWhy: 'Turn on Watch bots to use this. ',
    desc: () => ['Nobody\'s decisions show.', 'The man with the ball shows what he is weighing, and his defender what he is doing.', 'Also what the ball side\'s other players have chosen to do.', 'What every player on the floor has chosen to do.'][liveWho()] + ' Shown above their heads; d-pad right or I changes it while you watch.' },
  { label: 'L2 on defence', get: () => P.defHelp, opts: [[0, 'As before'], [1, 'Lock on'], [2, 'Harder stop'], [3, 'Both']], set: v => { P.defHelp = v; menuSync(); },   // M193: to flip between while playing
    desc: () => ['L2 does not help you stop.', 'Run at the man with the ball and hold L2: you brake in time to stop in front of him. Let the stick go and push again to close in.', 'With L2 held you brake harder.', 'You brake in time to stop in front of him, and harder.'][P.defHelp] + l2LastText() },
  { label: 'Live stats', get: () => LIVE.mode, opts: [['watch', 'Watch bots only'], ['always', 'Always'], ['off', 'Off']], set: v => liveSet(v), off: () => P.rulesMode === 'off' && !watch.on, offWhy: 'Pick half or full court to use this. ',
    desc: () => ({ watch: 'While you watch bots: a live box score, each shot\'s quality, what the bot on the ball is thinking, and graphs of the score, win chance and reaction times.', always: 'The live stats panel in your own games too, to scout the bot: it shows what the opponent is weighing when it has the ball.', off: 'No live stats panel.' })[LIVE.mode] },
  { label: 'New game', action: () => { rulesStart(); gameMenu.close(); }, off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => 'Restart the score and clocks.' },
  { section: 'Practice' },
  { label: 'Reset ball', action: () => { placeBall(1.0, 1.0); toast('Ball reset'); log('BALL', 'Reset requested (menu)'); }, desc: () => 'Puts the ball back in front of you.' },
  { section: 'Build' },
  { label: 'Player build', get: playerPresetNow, opts: Object.entries(PLAYER_PRESETS).map(([k, b]) => [k, b.label + (presetOverall(k) > DEFAULTS.buildCap ? ' (special)' : '')]), set: applyPlayerPreset, logs: true,
    desc: () => { const k = playerPresetNow(), o = buildOverall().overall, special = buildCapOn() && o > P.buildCap ? ' A special: over the ' + P.buildCap + ' cap.' : '';
      return (({ balanced: 'Competent everywhere, average athlete.', shooter: 'Elite from three and mid-range, ordinary at the rim, light and easy to move.', slasher: 'Fast and bouncy, finishes at the rim, shaky from deep.', big: 'Heavy and strong: wins box-outs, backs defenders down and protects the rim. Slower, little range.', unicorn: 'Big-man finishing with a guard\'s shooting touch and speed.' })[k] || 'Custom: your own mix from the ratings below.') + ' Overall ' + o + '.' + special; } },
  { label: 'Overall', show: () => overallText(), fill: () => Math.min(1, buildOverall().exact / (P.buildCap || 99)), warn: () => buildOverCap(),
    desc: () => 'What your ratings cost. Each rating costs more the higher it goes, and ratings that win more games cost more (a three-point point costs more than a free-throw point). ' + (buildCapOn() ? (buildOverCap() ? 'Over the ' + P.buildCap + ' cap: fine for your own player (a special), but bots and fair play stay under it.' : Math.max(0, Math.floor(buildRoom())) + ' left to spend.') : 'No cap: anything goes.') },
  { section: 'Ratings' },
  ...categoryRows(),
  { section: 'Defender' },
  { label: 'Defender', get: () => P.defOn, opts: [[true, 'On'], [false, 'Off']],
    set: v => { defSetOn(v); menuSync(); }, desc: () => P.defOn ? 'One defender guards whoever has the ball.' : 'No defender: practise on your own.' },
  { label: 'Defender build', get: () => P.defPreset, opts: Object.entries(DEF_PRESETS).map(([k, b]) => [k, b.label]),
    set: v => applyDefPreset(v, 'MENU'), logs: true, off: () => !P.defOn, desc: () => DEF_PRESETS[P.defPreset] ? buildText(P.defPreset) : 'Custom build from the tuning panel.' },
  { label: 'Jumps at shots', get: () => P.defJumps, opts: [['auto', 'Auto'], ['always', 'Always'], ['never', 'Never']],
    set: v => { P.defJumps = v; menuSync(); }, off: () => !P.defOn,
    desc: () => ({ auto: 'Jumps at shots started close to them, otherwise contests with a hand up.', always: 'Jumps at every shot.', never: 'Stays down with a hand up: fewer blocks, weaker contests.' })[P.defJumps] },
  { section: 'Controls and camera' },
  { label: 'Shot mode', get: () => P.shotMode, opts: [['stick', 'Stick'], ['split', 'Split']],
    set: v => { P.shotMode = v; menuSync(); },
    desc: () => P.shotMode === 'split' ? 'Cross jumps and the right stick shoots: a set shot on the ground, a jump shot in the air.' : 'The right stick jumps and shoots in one input.' },
  { label: 'Touch controls', get: () => P.touchControls, opts: [['off', 'Off'], ['auto', 'Auto']],
    set: v => { P.touchControls = v; menuSync(); if (v === 'off') touchUI.show(false); },
    desc: () => P.touchControls === 'auto' ? 'On a touch screen: a thumb stick on the left (all the way out sprints), Shoot, Jump and Pass on the right, and a Menu button. A key or a pad hides them.' : 'No on-screen controls.' },
  { label: 'Camera', get: () => camMode, opts: [['iso', 'Isometric'], ['follow', 'Follow']],
    set: v => setCamMode(v), logs: true, desc: () => camMode === 'iso' ? 'Arcade view from above at a fixed angle.' : 'Behind the player, turning with them.' },
  { section: 'Presentation' },
  { label: 'Sound effects', get: () => FX.sound, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('sound', v), desc: () => 'Ball, rim, net, sneakers, whistle, horn and crowd, all synthesized. M toggles it. A key press or click starts it (browsers keep pages quiet until you use them).' },
  { label: 'Volume', num: [0, 10, 1], get: () => FX.volume, set: v => fxSet('volume', v), fmt: v => v ? v * 10 + '%' : 'Muted', off: () => !FX.sound, offWhy: 'Turn the sound on to use this. ', desc: () => 'Master volume.' },
  { label: 'Crowd', get: () => FX.crowd, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('crowd', v), off: () => !FX.sound, offWhy: 'Turn the sound on to use this. ', desc: () => 'The crowd murmurs, cheers your buckets and groans at theirs. Louder in a game than in free play.' },
  { label: 'Callouts', get: () => FX.callouts, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('callouts', v), desc: () => 'Big words on screen for dunks, threes, swishes, blocks, steals and and-ones.' },
  { label: 'Camera shake', get: () => FX.shake, opts: [[true, 'On'], [false, 'Off']], set: v => fxSet('shake', v), desc: () => 'The camera shakes and punches in on dunks, and shakes on blocks and hard rim hits.' },
  { label: 'Arena', get: () => FX.arena, opts: [['arcade', 'Arcade'], ['plain', 'Plain']], set: v => fxSet('arena', v), desc: () => FX.arena === 'arcade' ? 'Stands and a crowd, LED boards, a glossy floor, rims that light up on a make and shot clocks over the boards.' : 'The bare practice court.' },
  { label: 'Scoreboard', get: () => FX.board, opts: [['arcade', 'Arcade'], ['plain', 'Plain']], set: v => fxSet('board', v), desc: () => FX.board === 'arcade' ? 'A big lit scoreboard with the clocks in LED digits.' : 'The small plain scoreboard.' },
  { section: 'Screen' },
  { label: 'Controls help', get: () => !$('help').classList.contains('min'), opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setHelp(!v), desc: () => 'The controls box in the bottom corner.' },
  { label: 'Menu background game', get: bdPref, opts: [[true, 'On'], [false, 'Off']], set: v => bdPrefSet(v), desc: () => 'A bot game plays behind the main menu; Select (or Tab) steps into it. Off shows the plain court.' },
  { label: 'Shot stats box', get: () => $('hud').style.display !== 'none', opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setHud(v), desc: () => 'Ball and player numbers in the top corner.' },
  { label: 'Tuning panel', get: () => !gui._hidden, opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setPanel(v), desc: () => 'The developer sliders. H also hides and shows it.' },
];

/* ============================================================
   MENU SCREENS
   One menu, one flow. The main menu (title) and the pause menu are two roots of the same screen stack: a row with
   sub: [rows] (or a function returning them) opens a screen, Circle / Escape goes back one. Every row lives in one place:

     Main menu          Play (a stepped flow: Players, Builds, Rules, Ready) · Join a friend's game · My player ·
                        Stats · Settings (Controls, Sound, Display) · Tools
     Pause menu         Resume · New game · Players · Builds · Rules (live, the same pages as the flow) ·
                        Settings · Tools · Main menu

   The Play flow collects its picks in `setup` and applies them all at once on Start (setupStart); the pause menu's
   Players and Rules screens change the running game directly, as the old pause rows did. Builds, Settings and Tools are
   the same screens in both. Nothing here runs in the headless sim, and nothing changes a game value until you pick it.
   ============================================================ */
// THE SETUP: what the Play flow collects. Who plays is a list of SLOTS (src/menurules.js, menu-spec §5), never loose
// teammate / opponent fields. The engine's own switches (P.mateOn, P.teamSize, the defender) are set from the slots in setupStart.
const setup = { type: 'versus', format: '1v1', slots: { b1: 'you', b2: 'bot', r1: 'bot', r2: 'bot' }, court: 'half', speed: 1 };
const setupMode = () => setup.type === 'versus' ? 'quick' : setup.type === 'free' ? 'practice' : 'watch';
const setupSize = () => setup.type !== 'free' && setup.format === '2v2' ? 2 : 1;
const setupCtx = () => menuContext(setupMode(), setupSize());
const menuOn = row => menuState(setupCtx(), row, setupSize()) !== '-';
const menuRow = label => MENU_ROWS.find(r => r.label === label);
const withOff = (label, off, why) => Object.assign({}, menuRow(label), { off, offWhy: why });
const tagged = (mid, r) => Object.assign({}, r, { mid });
const has2v2 = () => typeof teamSizeSet === 'function';
// Online play needs WebRTC, which the claude.ai play link's frame blocks (docs/online.md).
const onlineWhy = () => typeof netEls === 'undefined' || !netEls ? 'This browser cannot play online. ' : window.top !== window.self ? 'Online play needs the GitHub Pages site (zexau.github.io/ZBall), not this framed page. ' : '';
const courtName = () => setup.type === 'free' ? 'Free play' : setup.court === 'full' ? 'Full court' : 'Half court';
const diffName = () => (IQ_LEVELS[iqLevelOf(P.oppIQ)] || {}).label || 'Custom';
// keep the picks valid for the context: every seat holds something slotOptions allows, seats that do not exist are empty
function setupFix() {
  if (!has2v2()) setup.format = '1v1';
  const ctx = setupCtx(), here = slotsOf(ctx, setupSize());
  for (const s of SLOT_IDS) {
    const opts = here.includes(s) ? slotOptions(ctx, s) : [];
    if (!opts.includes(setup.slots[s])) setup.slots[s] = opts.length ? (s === 'b2' && ctx === 'practice' ? 'none' : opts[0]) : 'none';
  }
}
setupFix();
// The rules rows: the pause menu's live ones (flow false) and the Rules pill's draft ones (flow true). Only contexts the table
// allows show them (Practice has no rules), and Their possessions only in a 1v1.
const rulesRows = flow => {
  if (!flow) return [menuRow('Rules'), menuRow('Game length'), menuRow('Shot clock'), menuRow('Fouls'), menuRow('Pause after a make'), menuRow('Opponent\'s ball')];
  const out = [
    { mid: 'rules', label: 'Court', get: () => setup.court, opts: [['half', 'Half court'], ['full', 'Full court']], set: v => { setup.court = v; },
      desc: () => ({ half: 'One basket. Check the ball at the top after every make and turnover.', full: 'Both baskets, inbounds after makes and turnovers.' })[setup.court] },
    ...['Game length', 'Shot clock', 'Fouls', 'Pause after a make'].map(l => tagged('rules', withOff(l, () => false)))];
  if (menuOn('skip')) out.push(tagged('skip', withOff('Opponent\'s ball', () => false)));
  return out;
};
// My Player: your build and ratings (bots and the defender are set where they are chosen: side select, Practice's pause menu)
const myPlayerRows = () => [menuRow('Player build'), menuRow('Overall'), ...categoryRows()];

// apply the flow's picks to the engine, then play. The slots say who is in the game; the engine's switches (the teammate,
// the defender, team size, watching) follow from them.
function setupStart() {
  setupFix(); slotCfgFill();
  const t = setup.type, s = setup.slots;
  if (watch.on && t !== 'watch') watchSet(false);
  const two = setupSize() === 2 && has2v2();
  if (two) { P.rulesMode = setup.court; P.oppBot = true; if (!P.defOn) defSetOn(true, true); teamSizeSet(2); }
  else { if (has2v2() && twoOn()) { P.teamSize = 1; teamSizeSet(1); } mateSetOn(t === 'free' && s.b2 === 'bot', true); }
  if (t === 'free') { P.rulesMode = 'off'; defSetOn(s.r1 === 'bot', true); }
  else if (t === 'versus') { P.rulesMode = setup.court; if (!P.defOn) defSetOn(true, true); }   // 1v1: "Their possessions" is the player's pick (P.oppBot); 2v2 forced it above
  else { const was = P.rulesMode; P.rulesMode = setup.court; if (watch.on) rulesStart(); else { watchSet(true); watch.saved.rulesMode = was; } }
  log('MENU', 'Play: ' + courtName() + ', ' + (t === 'watch' ? 'watch bots, ' + setup.format + ', ' + watch.speed + 'x' : t === 'free' ? 'free play' : setup.format + ' vs bots, ' + diffName()));
  if (t !== 'watch' && !two) rulesStart();   // teamSizeSet and watchSet start their own game
  menuSync(); gameMenu.close();
}
function titleOnline(how) {
  gameMenu.stopBackdrop(); gameMenu.close(); netPanelOpen(true);
  if (how === 'host') netEls.panel.querySelector('#nethost').click();
  else { netEls.inp.focus(); }
  log('MENU', 'Play online, ' + how);
}
// Online lives here and nowhere in Play (menu-spec M2). A game online is a lobby (src/lobby.js): the host's seats are Blue 1,
// Blue 2, Red 1 and Red 2, each Host, Friend, Open or Bot; friends click an open box to sit there.
const hostPick = { size: '1v1', pub: 'public' };
function hostLobby() {
  setup.type = 'versus'; setup.format = hostPick.size; setup.seated = true; setupFix(); setupStart();   // the game as a Quick Game, then its room
  lobbyHost(hostPick.size, hostPick.pub === 'public');
}
const multiplayerRows = () => [
  { section: 'Online' },
  { label: 'Host a game', val: () => '›', head: 'Multiplayer  ›  Host a game', off: () => !!onlineWhy(), offWhy: onlineWhy, desc: () => 'Open a lobby: friends take the open Blue and Red boxes, bots play the rest.', sub: () => [
    { label: 'Team size', get: () => hostPick.size, opts: [['1v1', '1v1'], ['2v2', '2v2']], set: v => { hostPick.size = v; }, desc: () => hostPick.size === '2v2' ? 'Up to four people: Blue 1 is you, three more seats.' : 'One on one: you and one friend, or a bot.' },
    { label: 'Who can find it', get: () => hostPick.pub, opts: [['public', 'Public list'], ['private', 'Room code only']], set: v => { hostPick.pub = v; }, desc: () => hostPick.pub === 'public' ? 'Listed under Browse games for anyone.' : 'Not listed: send the room code or invite link.' },
    { label: 'Open the lobby', focus: true, action: hostLobby, desc: () => 'Sets up the game with these rules (change them in Play first) and opens the lobby.' }] },
  { label: 'Join a game', val: () => '›', off: () => !!onlineWhy(), offWhy: onlineWhy, action: () => lobbyBrowse(), desc: () => 'The public lobbies open right now. Click an open box to join, or type the room code your friend sent (at the bottom of the list).' },
];

// SETTINGS and TOOLS: the same in both menus
const SETTINGS_SUBS = [
  { label: 'Controls and camera', rows: ['Shot mode', 'Touch controls', 'Camera'], desc: 'How you shoot, the touch controls, and the view.' },
  { label: 'Sound', rows: ['Sound effects', 'Volume', 'Crowd'], desc: 'Volume and the crowd.' },
  { label: 'Display', rows: ['Callouts', 'Camera shake', 'Arena', 'Scoreboard', 'Controls help', 'Shot stats box', 'Menu background game'], desc: 'Effects, the arena and what is on screen.' },
];
const settingsRows = () => SETTINGS_SUBS.map(s => ({ label: s.label, val: () => '›', desc: () => s.desc, sub: () => s.rows.map(menuRow) }));
// TOOLS are the main menu's alone (menu-spec 10.2). The two a game needs stay in its pause menu as rows of their own: Live stats and Export bug log.
const toolsRows = () => [menuRow('Export bug log'), menuRow('Live stats'), menuRow('Tuning panel'), animViewRow(), ...(typeof fiveRow === 'function' ? fiveRow() : [])];

// the two roots
const TITLE_ROOT = () => [
  { section: 'Play' },
  { label: 'Play', val: () => '›', name: 'Play', head: 'Play', sub: playHubRows },
  { label: 'Multiplayer', val: () => '›', head: 'Multiplayer', sub: multiplayerRows },
  { section: 'Yours' },
  { label: 'My player', val: () => '›', action: () => galleryOpen(), desc: () => 'Your players: look at them, build new ones, and choose who Quick Game offers.' },
  { label: 'Stats', val: () => typeof statsOpen === 'function' ? '›' : 'Soon', off: () => typeof statsOpen !== 'function', offWhy: 'Coming soon. ', action: () => gameMenu.viaStats(), desc: () => 'Shot charts and numbers from your games.' },
  { section: 'Game' },
  { label: 'Settings', val: () => '›', sub: settingsRows, desc: () => 'Controls, camera, sound and what is on screen.' },
  { label: 'Tools', val: () => '›', sub: toolsRows, desc: () => 'Stats, the bug log export, live stats and the tuning panel.' },
];
// THE PAUSE MENUS, one per context (spec 7.9). Anything that changes team size, slots or rules lives behind Game setup, which
// restarts the game; only Practice has live gameplay toggles.
const pauseCtx = () => net.role === 'host' ? 'host' : net.role === 'guest' ? 'guest' : watch.on ? 'watch' : P.rulesMode === 'off' ? 'practice' : 'quick';
const confirmRow = (label, ask, yes, action) => ({ label, val: () => '›', head: ask, sub: () => [{ label: yes, action }, { label: 'No, go back', action: () => gameMenu.back() }] });
const setupRow = (label, mode) => ({ label, val: () => '›', head: label, custom: sideScreen(mode, true), pre: () => { setup.format = twoOn() ? '2v2' : '1v1'; setup.seated = true; } });
// One order for every pause menu: Resume, the mode's own actions, its setup (one grouped screen), Live stats, then the shared tail
// (My Player, Stats, Settings, Export bug log, Quit). Practice has live toggles, so its setup screen applies at once (no restart).
const practiceSetup = () => ({ label: 'Practice setup', val: () => '›', head: 'Practice setup', desc: () => 'Who is on the court with you. Changes apply at once.', sub: () => [
  { section: 'Your side' }, { label: 'Teammate', get: () => P.mateOn, opts: [[false, 'None'], [true, 'On']], set: v => { mateSetOn(v); menuSync(); }, desc: () => P.mateOn ? 'A teammate to pass to who passes back.' : 'Nobody to pass to.' },
  { section: 'Their side' }, menuRow('Defender'), menuRow('Defender build'), menuRow('Jumps at shots')] });
const pauseDesc = (row, text) => Object.assign(row, { desc: () => text });
const pauseRatingsRow = () => pauseDesc({ label: 'My ratings', val: () => '›', sub: myPlayerRows }, 'Your build and ratings for this game: height, speed, shooting and the rest.');
const pauseStatsRow = () => pauseDesc({ label: 'Stats', val: () => '›', action: () => gameMenu.viaStats() }, 'Shot charts and numbers from every game you finish. Circle comes back here.');
const pauseSettingsRow = () => pauseDesc({ label: 'Settings', val: () => '›', sub: settingsRows }, 'Controls, camera, sound and what is on screen.');
const pauseResumeRow = () => pauseDesc(Object.assign({}, menuRow('Resume')), 'Back to the game.');
const pauseExitRow = (label, ask, yes, action) => pauseDesc(confirmRow(label, ask, yes, action), 'Leaves this game. You are asked first.');
const pauseQuitRow = () => pauseExitRow('Quit to main menu', 'Leave this game?', 'Yes, leave', () => gameMenu.toTitle());
const PAUSE_ROWS = {
  quick: () => [pauseResumeRow(), menuRow('L2 on defence'), pauseDesc(Object.assign({}, menuRow('New game'), { label: 'Restart game' }), 'Restart the score and clocks with the same setup.'), pauseDesc(setupRow('Game setup', 'quick'), 'Change the sides, the bots and the rules. The game restarts when you apply.'), menuRow('Live stats'), pauseRatingsRow(), pauseStatsRow(), pauseSettingsRow(), menuRow('Export bug log'), pauseQuitRow()],
  practice: () => [pauseResumeRow(), menuRow('Reset ball'), practiceSetup(), pauseRatingsRow(), pauseStatsRow(), pauseSettingsRow(), menuRow('Export bug log'), pauseQuitRow()],
  watch: () => [pauseResumeRow(), menuRow('Watch speed'), menuRow('Decisions'), pauseDesc(setupRow('Watch setup', 'watch'), 'Change the sides, the bots and the rules. The game restarts when you apply.'), menuRow('Live stats'), pauseStatsRow(), pauseSettingsRow(), menuRow('Export bug log'), pauseQuitRow()],
  host: () => [pauseResumeRow(), menuRow('L2 on defence'), menuRow('Live stats'), pauseRatingsRow(), pauseSettingsRow(), menuRow('Export bug log'), pauseExitRow('Leave game', 'Leave this game?', 'Yes, leave', () => { netLeave(); gameMenu.close(); gameMenu.toTitle(); })],
  guest: () => [pauseSettingsRow(), menuRow('Export bug log'), pauseExitRow('Leave game', 'Leave this game?', 'Yes, leave', () => { netLeave(); gameMenu.guestPause(false); gameMenu.toTitle(); })],   // opens only when the host pauses (spec 7.11)
};
const PAUSE_NAMES = { quick: 'Quick game', practice: 'Practice', watch: 'Watch bots', host: 'Online game', guest: 'Online game' };
const PAUSE_ROOT = () => PAUSE_ROWS[pauseCtx()]();

const gameMenu = (() => {
  const el = document.createElement('div');
  el.id = 'menu'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Game menu');
  el.innerHTML = '<div class="box"><header><b>Game menu</b><span>Paused</span></header><ul></ul><p class="desc"></p>' +
    '<footer><span><i>↑↓</i> choose</span><span><i>←→</i> change</span><span><i>✕</i> select</span><span class="bk"><i>○</i> <em>back / close</em></span></footer></div>';
  document.body.appendChild(el);
  const list = el.querySelector('ul'), descEl = el.querySelector('.desc');
  const liveEl = document.createElement('div'); liveEl.className = 'live'; liveEl.setAttribute('role', 'button'); el.appendChild(liveEl);   // outside the panel, below it
  const head = el.querySelector('header b'), headSub = el.querySelector('header span'), foot = el.querySelector('footer'), footDefault = foot.innerHTML;
  // title: the main menu is showing (and the Play flow under it). Otherwise the pause menu.
  let title = false, open = false, frozenRs = null;
  // THE BACKGROUND GAME (spec 7.0): a bot game plays behind the main menu like a wallpaper; a shortcut steps into it.
  let bdOn = false;
  const bdAllowed = () => bdPref() && net.role === 'off' && typeof watchSet === 'function';
  const inMulti = () => subs.length > 0 && subs[0].row && subs[0].row.label === 'Multiplayer';
  const bdActive = () => title && open && bdOn && !inMulti();
  function bdTick() {
    const want = title && open && bdAllowed();
    if (want && !bdOn && !inMulti()) { if (!watch.on) { slotCfgFill(); watchSet(true, true); } bdOn = true; render(); }
    else if (!want && bdOn) { bdOn = false; if (title && open && !bdPref() && watch.on) watchSet(false, true); render(); }
  }
  function watchLive() {
    if (!bdActive()) return;
    bdOn = false; leaveTitle(); log('MENU', 'Watching the game in progress');
  }
  liveEl.addEventListener('click', watchLive);
  let rows = [], items = [], sel = 0, rootSel = 0, cust = null;   // cust: a custom screen (src/menuplay.js) draws itself instead of rows
  const subs = [];                              // the screens you are in, innermost last: { rows, items, sel, row }
  const seenPad = {};
  const optsOf = r => typeof r.opts === 'function' ? r.opts() : r.opts;
  const setRows = rs => { rows = rs; items = rs.filter(x => !('section' in x) && !x.info); };
  const root = () => (title ? TITLE_ROOT : PAUSE_ROOT)();
  const screenRows = r => {
    const base = typeof r.sub === 'function' ? r.sub() : r.sub;
    const names = subs.map(s => s.row.name || s.row.label);
    const head = typeof r.head === 'function' ? r.head() : r.head;
    const here = head || (title ? 'Main menu' : 'Pause') + '  ›  ' + names.join('  ›  ');
    return [{ section: () => here + (r.crumb ? '  ·  ' + r.crumb() : '') }].concat(base);
  };
  function enterSub(r) {
    subs.push({ rows, items, sel, row: r, cust });
    if (r.pre) r.pre();
    cust = r.custom ? r.custom() : null;
    if (cust) { cust.setOpenRules(() => enterSub({ label: 'Rules', name: 'Rules', head: 'Rules', sub: rulesPillRows })); setRows([]); sel = 0; log('MENU', 'Opened ' + r.label); render(); return; }
    setRows(screenRows(r));
    const f = items.findIndex(x => x.focus);
    sel = f >= 0 ? f : 0;
    log('MENU', 'Opened ' + r.label); list.scrollTop = 0; render();
  }
  // a row that changes which rows the screen has (rebuild: true) rebuilds it, keeping the focus on the same row
  function refresh() {
    if (!subs.length) return;
    const lab = items[sel] && items[sel].label;
    setRows(screenRows(subs[subs.length - 1].row));
    const k = items.findIndex(x => x.label === lab); sel = k >= 0 ? k : Math.min(sel, items.length - 1);
  }
  function leaveSub() { if (!subs.length) return; ({ rows, items, sel, cust } = subs.pop()); list.scrollTop = 0; render(); }
  const back = () => { if (cust && cust.back && cust.back()) return render(); subs.length ? leaveSub() : title ? null : setOpen(false); };
  const prevBtn = {}, stick = { dir: 0, next: 0 };

  function render() {
    el.classList.toggle('title', title); el.classList.toggle('deep', subs.length > 0);
    head.textContent = title ? 'ZBall' : PAUSE_NAMES[pauseCtx()]; headSub.textContent = title ? (subs.length ? '' : 'Pick how to play') : netIsGuest() ? 'Paused by host' : 'Paused';
    el.classList.toggle('bd', bdActive());
    liveEl.style.display = bdActive() && !subs.length ? 'block' : 'none'; liveEl.textContent = 'Select to view game in progress';
    list.innerHTML = '';
    foot.innerHTML = cust ? cust.legend() : footDefault;
    if (!cust) { foot.querySelector('em').textContent = subs.length ? 'back' : 'close'; foot.querySelector('.bk').style.display = title && !subs.length ? 'none' : ''; }
    if (cust) {
      cust.render(list, render); descEl.textContent = cust.desc();
      const r = subs[subs.length - 1].row, c = document.createElement('div'); c.className = 'crumb'; c.textContent = typeof r.head === 'function' ? r.head() : (r.head || r.label);
      list.insertBefore(c, list.firstChild); return;
    }
    for (const r of rows) {
      const li = document.createElement('li');
      if ('section' in r) { li.className = 'sec'; li.textContent = typeof r.section === 'function' ? r.section() : r.section; list.appendChild(li); continue; }
      const i = items.indexOf(r), off = r.off && r.off();
      li.className = (i === sel ? 'sel ' : '') + (off ? 'off ' : '') + (r.action || r.sub || r.custom ? 'act' : '') + (r.num ? ' num' : '') + (r.warn && r.warn() ? ' warn' : '');
      const name = document.createElement('span'); name.className = 'name'; name.textContent = r.label; li.appendChild(name);
      if (r.show || r.sub || r.custom || r.val) {   // a read-out (with a bar when it has a fill), or a sub-menu with its summary
        const val = document.createElement('span'); val.className = 'val ro';
        const em = document.createElement('em'); em.textContent = r.show ? r.show() : r.val ? r.val() : '›'; val.appendChild(em);
        if (r.fill) { const bar = document.createElement('i'); bar.className = 'bar'; bar.style.setProperty('--f', r.fill().toFixed(3)); em.appendChild(bar); }
        li.appendChild(val);
      }
      if (r.opts || r.num) {
        const cur = r.num ? [0, String(r.fmt(r.get()))] : optsOf(r).find(o => o[0] === r.get());
        const val = document.createElement('span'); val.className = 'val';
        val.innerHTML = '<button type="button" class="l" aria-label="Previous">‹</button><em></em><button type="button" class="r" aria-label="Next">›</button>';
        val.querySelector('em').textContent = cur ? cur[1] : 'Custom';
        val.querySelector('.l').addEventListener('click', e => { e.stopPropagation(); sel = i; change(-1); });
        val.querySelector('.r').addEventListener('click', e => { e.stopPropagation(); sel = i; change(1); });
        if (r.num) { const bar = document.createElement('i'); bar.className = 'bar'; bar.style.setProperty('--f', ((r.get() - r.num[0]) / (r.num[1] - r.num[0])).toFixed(3)); val.querySelector('em').appendChild(bar); }
        li.appendChild(val);
      }
      li.addEventListener('click', () => { sel = i; if (title && off) return render(); activate(); });
      list.appendChild(li);
    }
    const s = list.querySelector('.sel'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest' });
    const r = items[sel];
    const why = r && r.off && r.off() ? (typeof r.offWhy === 'function' ? r.offWhy() : r.offWhy || 'Turn the defender on to use this. ') : '';
    descEl.textContent = r && r.desc ? why + r.desc() : why;
  }
  function move(d) { if (!items.length) return; sel = (sel + d + items.length) % items.length; render(); }
  const numLog = {};
  function change(d) {
    const r = items[sel]; if (!r) return;
    if (r.sub || r.custom) return;   // left and right only change a value: they never open or confirm (menu-spec 10.1)
    if (r.num) {
      const [lo, hi, st] = r.num, v = Math.round(Math.min(hi, Math.max(lo, r.get() + d * st)) / st) * st, nv = +v.toFixed(3);
      if (nv === r.get()) return;
      r.set(nv); render();
      clearTimeout(numLog[r.label]); numLog[r.label] = setTimeout(() => log('MENU', r.label + ': ' + r.fmt(r.get())), 400);   // one log line per adjustment, not per step
      return;
    }
    if (!r.opts || (title && r.off && r.off())) return;
    const os = optsOf(r), k = os.findIndex(o => o[0] === r.get());
    const next = os[((k < 0 ? (d > 0 ? -1 : 0) : k) + d + os.length) % os.length];
    r.set(next[0]);
    if (!r.logs) log('MENU', r.label + ': ' + next[1]);
    if (r.rebuild) refresh();
    render();
  }
  function activate() {
    const r = items[sel]; if (!r) return;
    if (r.off && r.off() && title) return;
    if (r.sub || r.custom) return enterSub(r);
    if (r.action) r.action(); else if (!r.num && r.opts) change(1);
    if (open) render();
  }
  function setOpen(v, force) {
    if (v === open) return;
    if (v && netIsGuest() && !force) { toast('Only the host can pause'); return; }   // an online guest's menu opens only when the host pauses (src/net.js)
    if (!v && netIsGuest() && net.ps === 1 && !force) return;                         // and only the host resumes
    if (!netIsGuest()) { if (v) netPauseCancel(); else netResumeStart(); }               // online host: closing the menu starts the 2 s countdown
    open = v; el.classList.toggle('open', open);
    if (typeof ctxMenu === 'function' && !netIsGuest()) ctxMenu(open);   // the build items edit your values and the defender's, whoever has the ball (src/players.js)
    if (open) { frozenRs = frameInput.rs || null; subs.length = 0; cust = null; setRows(root()); sel = 0; list.scrollTop = 0; render(); log('MENU', 'Opened, game paused'); }
    else { subs.length = 0; cust = null; log('MENU', 'Closed, game resumed'); canvas.focus(); }
  }
  // The main menu. quiet: on load, where it logs nothing (the session log and the regression baseline stay as they were).
  function showTitle(quiet) {
    if (open && !title) { open = false; if (typeof ctxMenu === 'function') ctxMenu(false); }
    title = true; open = true; el.classList.add('open'); subs.length = 0; cust = null;
    setRows(root()); sel = Math.min(rootSel, items.length - 1); list.scrollTop = 0; render();
    if (!quiet) log('MENU', 'Main menu');
  }
  function leaveTitle() {
    if (!title) return;
    rootSel = subs.length ? subs[0].sel : sel; subs.length = 0; cust = null;
    title = false; open = false; el.classList.remove('open', 'title', 'deep'); canvas.focus();
  }
  // Stats opens over the menu; closing it puts you back on the screen you left
  function viaStats() {
    const chain = subs.map(s => s.row), wasTitle = title;
    if (title) leaveTitle(); else setOpen(false);
    statsOpen({ onClose: () => {
      if (wasTitle) showTitle(true); else setOpen(true);
      for (const r of chain) { const f = items.find(x => x.label === r.label); if (!f) break; sel = items.indexOf(f); enterSub(f); }
    } });
  }

  // Keyboard: O opens and closes; with the menu open, arrows or WASD move, Enter or Space selects, Escape or Backspace goes back.
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('.lil-gui, #logp')) return;
    if (typeof statsView !== 'undefined' && statsView.open) return;   // the Stats screen has the keys (src/statsdash.js)
    if (typeof galleryView !== 'undefined' && galleryView.open) return;   // so does the My Player gallery (src/gallery.js)
    if (animView.open) return;   // and the animation viewer (src/animview.js)
    if (e.code === 'KeyO' && !e.repeat) { if (!title) setOpen(!open); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!open) return;
    const k = e.code;
    if (k === 'Tab' && title && !subs.length && bdActive()) { watchLive(); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (cust && k !== 'KeyH' && k !== 'KeyL') {
      const m = { Escape: 'back', Backspace: 'back', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'select', Space: 'select', KeyQ: 'l1', KeyE: 'r1', Tab: 'tri' }[k];
      if (m) { if (m === 'back') back(); else { cust.key(m); render(); } e.preventDefault(); e.stopImmediatePropagation(); return; }
    }
    if (k === 'Escape' || k === 'Backspace') back();
    else if (k === 'ArrowUp' || k === 'KeyW') move(-1);
    else if (k === 'ArrowDown' || k === 'KeyS') move(1);
    else if (k === 'ArrowLeft' || k === 'KeyA') change(-1);
    else if (k === 'ArrowRight' || k === 'KeyD') change(1);
    else if (k === 'Enter' || k === 'Space') activate();
    else if (k !== 'KeyH' && k !== 'KeyL') return;   // panel and log keys still work with the menu open
    if (k !== 'KeyH' && k !== 'KeyL') { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // Gamepad: read every frame. Options toggles; with the menu open the d-pad or left stick moves, Cross selects, Circle goes back one screen.
  function pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const g of pads) {
      if (!g || !g.connected) continue;
      // a pad shows up on its first press: that press only wakes it, so it can't pick the first row of the main menu
      if (!seenPad[g.index]) { seenPad[g.index] = true; for (const n in MENU_PAD) { const b = g.buttons[MENU_PAD[n]]; prevBtn[n] = !!(b && b.pressed); } continue; }
      const edge = name => { const b = g.buttons[MENU_PAD[name]], d = !!(b && b.pressed), e = d && !prevBtn[name]; prevBtn[name] = d; return e; };
      const e = {}; for (const n in MENU_PAD) e[n] = edge(n);
      if (e.open) { if (!title) setOpen(!open); return; }
      if (!open) return;
      if (e.view && title && !subs.length) { watchLive(); return; }
      if (e.back) { back(); return; }
      if (cust) { const m = e.select ? 'select' : e.tri ? 'tri' : e.l1 ? 'l1' : e.r1 ? 'r1' : null; if (m) { cust.key(m); render(); return; } }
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
  const step = dir => cust ? (cust.key(dir === -2 ? 'up' : dir === 2 ? 'down' : dir < 0 ? 'left' : 'right'), render()) : Math.abs(dir) === 2 ? move(dir / 2) : change(dir);
  // the buttons as they are, without acting on them (so the button that closes the Stats screen doesn't also act here)
  function syncPad() { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) { if (!g || !g.connected) continue; for (const n in MENU_PAD) { const b = g.buttons[MENU_PAD[n]]; prevBtn[n] = !!(b && b.pressed); } return; } }
  const NEUTRAL = { x: 0, y: 0, sprint: false, protect: false, jump: false, reset: false, shoot: false, pass: false, bounce: false, lob: false };

  return {
    get open() { return open; },
    get title() { return title; },
    get cust() { return cust; },
    close: () => title ? leaveTitle() : setOpen(false),
    // M28 touch layout (src/input.js touchUI): 'open' is the Menu button, 'select' Shoot, 'back' Jump; a number is the joystick's
    // direction in menus (-2 up, 2 down, -1 left, 1 right), as the pad's stick (step). Screens with their own keys are left alone.
    touch: cmd => {
      if ((typeof statsView !== 'undefined' && statsView.open) || (typeof galleryView !== 'undefined' && galleryView.open) || animView.open) return;
      if (cmd === 'open') { if (!title) setOpen(!open); return; }
      if (!open) return;
      if (cmd === 'back') back();
      else if (cmd === 'select') { if (cust) { cust.key('select'); render(); } else activate(); }
      else if (typeof cmd === 'number') step(cmd);
    },
    back,
    toggle: () => { if (!title) setOpen(!open); },
    toTitle: () => showTitle(),
    guestPause: v => setOpen(v, true),
    get backdrop() { return bdActive(); },
    get paused() { return open && !bdActive(); },
    tick: bdTick, watchLive, stopBackdrop() { if (bdOn) { bdOn = false; if (watch.on) watchSet(false, true); } },
    showTitle, viaStats,
    // called by the frame loop with the sampled input: polls the menu buttons, and swallows game input while open
    filter(inp) {
      const was = open;
      if (typeof lobbyPadActive === 'function' && lobbyPadActive()) { syncPad(); lobbyPadPoll(); return Object.assign({}, NEUTRAL, { rs: frozenRs || undefined }); }   // the lobby screen has the pad (src/lobby.js)
      if ((typeof statsView !== 'undefined' && statsView.open) || (typeof galleryView !== 'undefined' && galleryView.open) || animView.open) { syncPad(); return Object.assign({}, NEUTRAL, { rs: frozenRs || undefined }); }   // the Stats screen has the pad
      pollPad();
      if (!was) return inp;               // the button that closes the menu (Cross on Resume) does not reach the game
      return Object.assign({}, NEUTRAL, { rs: frozenRs || undefined });
    }
  };
})();

