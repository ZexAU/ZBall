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
const MENU_PAD = { open: 9, select: 0, back: 1, up: 12, down: 13, left: 14, right: 15 };   // 9 Options, 0 Cross, 1 Circle, 12-15 d-pad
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
  slasher:  { label: 'Slasher', plHeight: 1.96, plWingspan: 2.06, plWeight: 98, rateStrength: 65, rateClose: 92, rateMid: 70, rateThree: 55, rateFree: 70, rateDunk: 90, rateHandle: 82, rateBlock: 55, ratePerim: 60, jogSpeed: 5.0, sprintSpeed: 7.8, jumpSpeed: 5.0, accel: 44 },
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
  setQuick(b.accel); applyPlayerSize(); syncBlock(); menuSync();
  const o = buildOverall().overall;
  log('MENU', 'Player build: ' + b.label + ', overall ' + o + (buildCapOn() && o > P.buildCap ? ' (over the ' + P.buildCap + ' cap: a special)' : '') + ' (' + b.plHeight + ' m tall, ' + b.plWingspan + ' m wingspan, ' + b.plWeight + ' kg, strength ' + b.rateStrength + ', close ' + b.rateClose + ', mid ' + b.rateMid + ', three ' + b.rateThree + ', free throws ' + b.rateFree + ', dunk ' + b.rateDunk + ', handling ' + b.rateHandle + ', block ' + b.rateBlock + ', perimeter defence ' + b.ratePerim + ', jog ' + b.jogSpeed + ' m/s, sprint ' + b.sprintSpeed + ' m/s, jump ' + jumpCm(b.jumpSpeed) + ' cm, quickness ' + b.accel + ')');
}
const bodyPushText = (kg, s) => 'Most push when set: ' + Math.round(kg * P.gravity * (P.pushBase + P.pushStrength * s / 99)) + ' N.';
const jumpCm = v => Math.round(v * v / (2 * P.gravity) * 100);
const ratingDesc = (range, k) => 'Your shooting rating ' + range + '. 75 is competent: an open green goes in ' + Math.round(P.greenOpen * 100) + '%. Higher also widens your green. Now ' + P[k] + '.';

// RATINGS IN THE MENU: one row per rating, priced against the cap. The cap is soft for your own player (buildTry in src/ratings.js
// never refuses), so an over-cap overall just shows as over.
const RATING_DESC = {
  three: () => ratingDesc('behind the three-point line', 'rateThree'),
  mid: () => ratingDesc('from ' + P.closeRange + ' m to the three-point line', 'rateMid'),
  free: () => 'Your free-throw rating: the green and make chance at the line, as the mid-range rating does for jump shots. Now ' + P.rateFree + '.',
  close: () => ratingDesc('under ' + P.closeRange + ' m', 'rateClose') + ' Layups use it too.',
  dunk: () => 'Your dunk rating. R2 + the shot stick near the rim always tries a dunk. 75 is competent: a clean, open dunk goes in ' + Math.round(P.dunkOpen * 100) + '%. Coming up short on reach lowers it. Now ' + P.rateDunk + '.',
  handle: () => 'Your ball handling. The ball changes hands by itself as you move (crossover, through the legs, behind the back, a body turn). 75 is competent; higher keeps more speed through each one and leaves a poke less time while the ball crosses in front of you. Now ' + P.rateHandle + '.',
  rebound: () => 'Your rebounding: when you jump for a loose ball or a rebound, how much the take-off leans toward where your hands can meet it (75 is competent; 0 still gets a quarter of it). A stick pushed away from the ball always wins. Not priced in the build yet. Now ' + P.rateRebound + '.',
  perim: () => 'Your perimeter defence when you defend in a game: how quick your slide is in the L2 stance, how strongly L2 keeps a driver in front of you, and the closeout part of your contest (50 is an average wing). Now ' + P.ratePerim + '.',
  strength: () => 'How hard your legs drive into a body you lean on: holding a box-out, backing a defender down in the post (L2 near the rim), or staying on your line through a bump. 60 is average. ' + bodyPushText(P.plWeight, P.rateStrength),
  weight: () => 'Body weight. Heavier carries more into a collision and pushes harder (with strength): better box-outs, backdowns and drives through contact, but no faster. Changing height keeps your build (BMI). ' + bodyPushText(P.plWeight, P.rateStrength),
  block: () => 'Your block rating when you defend in a game: a bigger blocking hand and a stronger contest (50 is an average wing, 99 an elite rim protector). Now ' + P.rateBlock + '.',
  height: () => 'Taller means a bigger body, higher hands, a higher release that is harder to block, and longer reach on defence. It also makes athleticism cost more. Standing reach now ' + (0.5 * P.plHeight + 0.79 * P.plWingspan).toFixed(2) + ' m.',
  wingspan: () => 'Longer arms raise your release point, let you catch wider and higher, and reach further on defence. Priced by how much longer than your height it is. Standing reach now ' + (0.5 * P.plHeight + 0.79 * P.plWingspan).toFixed(2) + ' m.',
  speed: () => 'Top speed: ' + P.sprintSpeed.toFixed(1) + ' m/s with R2 held, ' + P.jogSpeed.toFixed(1) + ' m/s jogging. NBA players top out around 8 to 9 m/s.',
  quick: () => 'How fast you speed up, stop and change direction: ' + Math.round(P.accel) + ' m/s² to speed up, ' + P.decel + ' to stop.',
  vertical: () => 'How high you jump: ' + jumpCm(P.jumpSpeed) + ' cm. Jump shots rise with it, so a higher release is harder to block.',
};
function buildChange(id, fn) {
  buildTry(fn);
  if (id === 'height' || id === 'wingspan') applyPlayerSize();
  if (id === 'block' || id === 'perim') syncBlock();
  menuSync();
}
// what a rating costs now, and what one more step of it (a point, a cm, a kg) would add to the overall (height also
// changes what athleticism costs, so the step is priced on the whole build)
const BODY_STEP = { height: ['plHeight', 0.01, 'cm'], wingspan: ['plWingspan', 0.01, 'cm'], weight: ['plWeight', 1, 'kg'] };
function costText(id) {
  const o = buildOverall(), c = o.cost[id], r = ratingOf(id), was = pickBuild(), b = BODY_STEP[id];
  if (b) { if (id === 'height') P.plWeight = P.plWeight * ((P.plHeight + b[1]) / P.plHeight) ** 2; P[b[0]] += b[1]; } else ratingSetRaw(id, r + 1);
  const next = buildOverall().exact - o.exact; Object.assign(P, was);
  return ' Costs ' + c.toFixed(1) + ' of your ' + o.overall + ' overall' + (!b && r >= 99 ? ' (maxed).' : '; the next ' + (b ? b[2] : 'point') + ' adds ' + next.toFixed(2) + '.');
}
function ratingRow(id) {
  const R = RATINGS[id], desc = () => RATING_DESC[id]() + costText(id);
  if (id === 'height') return { label: 'Height', num: [1.6, 2.35, 0.01], get: () => P.plHeight, set: v => buildChange(id, () => { P.plWeight = Math.round(P.plWeight * (v / P.plHeight) ** 2); P.plHeight = v; }), fmt: v => v.toFixed(2) + ' m', desc };
  if (id === 'wingspan') return { label: 'Wingspan', num: [1.6, 2.5, 0.01], get: () => P.plWingspan, set: v => buildChange(id, () => { P.plWingspan = v; }), fmt: v => v.toFixed(2) + ' m', desc };
  if (id === 'weight') return { label: 'Weight', num: [65, 150, 1], get: () => P.plWeight, set: v => buildChange(id, () => { P.plWeight = v; }), fmt: v => v + ' kg', desc };
  if (R.set) return { label: R.label, num: [0, 99, 1], get: () => Math.round(ratingOf(id)), set: v => buildChange(id, () => R.set(v)), fmt: v => v + '  ·  ' + R.face(), desc };
  return { label: R.label, num: [0, 99, 1], get: () => P[R.key], set: v => buildChange(id, () => { P[R.key] = v; }), fmt: v => v, desc };
}
const overallText = () => { const o = buildOverall().overall; return buildCapOn() ? o + ' / ' + P.buildCap : String(o); };
// A sub-menu per category: Cross (or right) opens it, Circle comes back.
const categoryRows = () => RATING_CATS.map(c => ({ label: c.label, val: () => Math.round(buildOverall().cats[c.key]) + ' pts  ›',
  desc: () => c.desc + ' Costs ' + buildOverall().cats[c.key].toFixed(1) + ' of your ' + overallText() + ' overall.',
  crumb: () => 'overall ' + overallText(), sub: [].concat(...c.subs.map(s => (s.label ? [{ section: s.label }] : []).concat(s.ids.map(ratingRow)))) }));

const MENU_ROWS = [
  { label: 'Resume', action: () => gameMenu.close(), desc: () => 'Back to the game.' },
  { label: 'Main menu', action: () => { if (net.role === 'off') gameMenu.toTitle(); }, off: () => net.role !== 'off', offWhy: 'Leave online play first (Play online, then Leave). ',
    desc: () => 'Back to the main menu to pick another way to play. This game stays paused behind it.' },
  { label: 'Export bug log', action: () => { bugExport(); }, desc: () => 'Saw a glitch? This saves a file of the last 60 s of play, and of every moment you marked, to send in the chat. Mark a glitch the instant it happens: touchpad click, or both sticks clicked in (N on the keyboard).' },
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
  { label: 'Pause after a make', num: [0, 5, 0.5], get: () => P.makePause, set: v => { P.makePause = v; menuSync(); }, fmt: v => v ? v.toFixed(1) + ' s' : 'Dead ball only', off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ',
    desc: () => 'How long play stops after a made basket before the next possession (the clocks stay stopped), so the moment can land. Now ' + P.makePause.toFixed(1) + ' s.' },
  { label: 'Opponent\'s ball', get: () => P.oppBot ? 'bot' : 'skip', opts: [['bot', 'Bot plays it'], ['skip', 'Skipped']], set: v => { P.oppBot = v === 'bot'; menuSync(); }, logs: true,
    off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => P.oppBot ? (P.mateOn ? 'Only 1v1: with the teammate on, their possessions are still skipped.' : 'The defender\'s team attacks with a bot and you defend: your stick moves you, Cross jumps. Contests and pokes are automatic. A steal or a defensive rebound is yours to play on.') : 'The defender never attacks: its possessions are skipped and the ball comes straight back.' },
  { label: 'Watch bots', get: () => watch.on, opts: [[false, 'Off'], [true, 'On']], set: v => { watchSet(v); menuSync(); }, logs: true, off: () => net.role !== 'off', offWhy: 'Not while playing online. ',
    desc: () => watch.on ? 'A bot plays every player, both teams, and the camera follows the ball. Games run back to back. Turn this off to play again.' : 'Sit back: a bot plays every player and you watch.' },
  { label: 'Watch speed', get: () => watch.speed, opts: [[1, '1x'], [2, '2x'], [4, '4x']], set: v => { watch.speed = v; }, off: () => !watch.on, offWhy: 'Turn on Watch bots to use this. ', desc: () => 'How fast the game runs while you watch.' },
  { label: 'Live stats', get: () => LIVE.mode, opts: [['watch', 'Watch bots only'], ['always', 'Always'], ['off', 'Off']], set: v => liveSet(v), off: () => P.rulesMode === 'off' && !watch.on, offWhy: 'Pick half or full court to use this. ',
    desc: () => ({ watch: 'While you watch bots: a live box score, each shot\'s quality, what the bot on the ball is thinking, and graphs of the score, win chance and reaction times.', always: 'The live stats panel in your own games too, to scout the bot: it shows what the opponent is weighing when it has the ball.', off: 'No live stats panel.' })[LIVE.mode] },
  { label: 'New game', action: () => { rulesStart(); gameMenu.close(); }, off: () => P.rulesMode === 'off', offWhy: 'Pick half or full court to use this. ', desc: () => 'Restart the score and clocks.' },
  { label: 'Stats', action: () => gameMenu.viaStats(), desc: () => 'Every game you finish is kept: shot charts, box scores, comparisons by build and difficulty, trends. Circle or Esc comes back here.' },
  { section: 'Practice' },
  { label: 'Reset ball', action: () => { placeBall(1.0, 1.0); toast('Ball reset'); log('BALL', 'Reset requested (menu)'); }, desc: () => 'Puts the ball back in front of you.' },
  { label: 'Reset score', action: () => { score.makes = score.att = score.streak = 0; updateScore(); log('SHOT', 'Score reset (menu)'); toast('Score reset'); }, desc: () => 'Clears the makes and attempts counter.' },
  { section: 'Build' },
  { label: 'Player build', get: playerPresetNow, opts: Object.entries(PLAYER_PRESETS).map(([k, b]) => [k, b.label + (presetOverall(k) > DEFAULTS.buildCap ? ' (special)' : '')]), set: applyPlayerPreset, logs: true,
    desc: () => { const k = playerPresetNow(), o = buildOverall().overall, special = buildCapOn() && o > P.buildCap ? ' A special: over the ' + P.buildCap + ' cap.' : '';
      return (({ balanced: 'Competent everywhere, average athlete.', shooter: 'Elite from three and mid-range, ordinary at the rim, light and easy to move.', slasher: 'Fast and bouncy, finishes at the rim, shaky from deep.', big: 'Heavy and strong: wins box-outs, backs defenders down and protects the rim. Slower, little range.', unicorn: 'Big-man finishing with a guard\'s shooting touch and speed.' })[k] || 'Custom: your own mix from the ratings below.') + ' Overall ' + o + '.' + special; } },
  { label: 'Overall', show: () => overallText(), fill: () => Math.min(1, buildOverall().exact / (P.buildCap || 99)), warn: () => buildOverCap(),
    desc: () => 'What your ratings cost. Each rating costs more the higher it goes, and ratings that win more games cost more (a three-point point costs more than a free-throw point). ' + (buildCapOn() ? (buildOverCap() ? 'Over the ' + P.buildCap + ' cap: fine for your own player (a special), but bots and fair play stay under it.' : Math.max(0, Math.floor(buildRoom())) + ' left to spend.') : 'No cap: anything goes.') },
  { section: 'Ratings' },
  ...categoryRows(),
  { section: 'Bot' },
  { label: 'Bot style', get: () => P.oppProfile, opts: [['hand', 'Hand-tuned'], ...Object.entries(BOT_PROFILES).map(([k, b]) => [k, b.label])], set: v => { P.oppProfile = v; oppBotApply(); menuSync(); }, logs: true,
    desc: () => (P.oppProfile === 'hand' ? 'The bot\'s tendencies as written by hand, before any tuning.' : (BOT_PROFILES[P.oppProfile] || {}).desc || '') + ' Its style is what it likes to do; the difficulty is how well it reads the game.' },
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
  { label: 'Player bodies', get: () => VIEW.body, opts: [['ghost', 'Skeleton + capsule'], ['stick', 'Skeleton'], ['capsule', 'Capsule']],
    set: v => { setBodyView(v); menuSync(); }, desc: () => 'How players are drawn. The skeleton is sized from height and wingspan; the capsule is what the ball hits.' },
  { label: 'Controls help', get: () => !$('help').classList.contains('min'), opts: [[true, 'Shown'], [false, 'Hidden']],
    set: v => setHelp(!v), desc: () => 'The controls box in the bottom corner.' },
  { label: 'Stats box', get: () => $('hud').style.display !== 'none', opts: [[true, 'Shown'], [false, 'Hidden']],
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
const playSteps = () => setup.type === 'free' ? ['Players', 'Builds', 'Ready'] : ['Players', 'Builds', 'Rules', 'Ready'];
const STEP_DESC = { Players: 'who plays', Builds: 'your build and the bots', Rules: 'court, clocks and fouls', Ready: 'check it and tip off' };
const stepHead = name => () => { const s = playSteps(); return 'Play  ›  step ' + (s.indexOf(name) + 1) + ' of ' + s.length + '  ·  ' + name; };
const stepRow = (name, sub, val) => ({ label: 'Next: ' + name, name, head: stepHead(name), val: val || (() => '›'), sub,
  desc: () => { const s = playSteps(); return 'Step ' + (s.indexOf(name) + 1) + ' of ' + s.length + ': ' + STEP_DESC[name] + '.'; } });
// the step after this one: Practice has no rules to set
const nextStep = (after, subs) => { const s = playSteps(), name = s[s.indexOf(after) + 1]; return stepRow(name, subs[name]); };

// One row per seat. A seat with one possible occupant is a read-out; a seat with a choice is a row. Friend and Open are
// lobby-only (menurules.js), so no offline screen can offer them.
const slotRows = () => {
  const ctx = setupCtx(), practice = ctx === 'practice';
  const rowFor = s => {
    const opts = slotOptions(ctx, s), label = practice ? ({ b1: 'You', b2: 'Teammate', r1: 'Defender' })[s] : SLOT_NAMES[s];
    const occ = () => occupantLabel(ctx, s, setup.slots[s]);
    const desc = () => ({
      b1: () => setup.type === 'watch' ? 'A bot plays this player while you watch.' : 'You, on the pad or the keyboard.',
      b2: () => setup.slots.b2 === 'none' ? 'Just you on your side.' : practice ? 'A teammate to pass to who passes back.' : setup.type === 'watch' ? 'A bot plays your side\'s second player.' : 'A bot plays your teammate: it dribbles, shoots, passes and defends.',
      r1: () => practice ? (setup.slots.r1 === 'none' ? 'No defender: practise on your own.' : 'One defender guards whoever has the ball. Its build is on the Builds screen.') : 'A bot plays red: you attack, then defend its possessions.',
      r2: () => 'A bot plays red\'s second player.',
    })[s]();
    if (opts.length > 1) return { mid: 'slot:' + s, label, get: () => setup.slots[s], opts: opts.map(o => [o, occupantLabel(ctx, s, o)]), set: v => { setup.slots[s] = v; setupFix(); }, desc };
    return { mid: 'slot:' + s, label, info: true, val: () => occ() + (setup.slots[s] === 'bot' && !practice ? '  ·  ' + diffName() : ''), desc };
  };
  const here = slotsOf(ctx, setupSize()), out = [];
  const team = (name, ids) => { const rs = ids.filter(s => here.includes(s)).map(rowFor); if (rs.length) out.push({ section: name }, ...rs); };
  team(practice ? 'Your side' : 'Blue team', ['b1', 'b2']);
  team(practice ? 'Other side' : 'Red team', ['r1', 'r2']);
  return out;
};

// STEP 1: who plays
const playersStep = () => [
  { section: 'Game' },
  { label: 'Game', get: () => setup.type, opts: [['versus', 'Versus bots'], ['free', 'Free play'], ['watch', 'Watch bots']], set: v => { setup.type = v; setupFix(); }, rebuild: true,
    desc: () => ({ versus: 'A real game: score, clocks and rules, against bots.', free: 'Practise anything, anywhere: no clock, no score to chase.', watch: 'Sit back: a bot plays every player and the camera follows the ball.' })[setup.type] },
  ...(menuOn('teamSize') ? [{ mid: 'teamSize', label: 'Team size', get: () => setup.format, opts: [['1v1', '1v1'], ['2v2', '2v2']], set: v => { setup.format = v; setupFix(); }, rebuild: true, off: () => !has2v2(),
    offWhy: 'Coming soon. ', desc: () => setup.format === '2v2' ? 'Two a side: you, a teammate, and two red players.' : 'One on one.' }] : []),
  ...slotRows(),
  stepRow('Builds', () => buildsRows(true)),
];

// STEP 2 (and the pause menu's Builds): your player and the bots. A row that is impossible in the setup's context is not shown.
const buildsRows = flow => {
  const on = row => !flow || menuOn(row), out = [];
  if (on('myPlayer')) out.push({ section: 'Your player' }, tagged('myPlayer', menuRow('Player build')), tagged('myPlayer', menuRow('Overall')), ...categoryRows().map(r => tagged('myPlayer', r)));
  if (!flow) out.push({ section: 'Opponent bot' }, menuRow('Bot style'), menuRow('Difficulty'), menuRow('Basketball IQ'), { section: 'Defender' }, menuRow('Defender'), menuRow('Defender build'), menuRow('Jumps at shots'));
  else {
    const practice = setup.type === 'free', noDef = () => setup.slots.r1 === 'none', why = 'Turn the defender on in Players to use this. ';
    if (!practice && on('botLevel')) out.push({ section: setup.type === 'watch' ? 'Bots' : 'Opponent bots' }, tagged('botLevel', menuRow('Bot style')), tagged('botLevel', menuRow('Difficulty')), tagged('botLevel', menuRow('Basketball IQ')));
    if (on('botLevel')) out.push({ section: practice ? 'Defender' : 'Bot bodies' },
      tagged('botLevel', Object.assign({}, menuRow('Defender build'), { label: practice ? 'Defender build' : 'Opponent build', off: practice ? noDef : () => false, offWhy: why })),
      tagged('botLevel', Object.assign({}, menuRow('Jumps at shots'), { off: practice ? noDef : () => false, offWhy: why })));
    out.push(nextStep('Builds', { Rules: () => rulesRows(true), Ready: readyRows }));
  }
  return out;
};

// STEP 3 (and the pause menu's Rules). Practice has no rules, so its flow skips this step.
const rulesRows = flow => {
  if (!flow) return [{ section: 'Rules' }, menuRow('Rules'), menuRow('Game length'), menuRow('Shot clock'), menuRow('Fouls'), menuRow('Pause after a make'), menuRow('Opponent\'s ball')];
  const out = [{ section: 'Rules' },
    { mid: 'rules', label: 'Court', get: () => setup.court, opts: [['half', 'Half court'], ['full', 'Full court']], set: v => { setup.court = v; },
      desc: () => ({ half: 'One basket. Check the ball at the top after every make and turnover.', full: 'Both baskets, inbounds after makes and turnovers.' })[setup.court] },
    ...['Game length', 'Shot clock', 'Fouls', 'Pause after a make'].map(l => tagged('rules', withOff(l, () => false)))];
  if (menuOn('skip')) out.push(tagged('skip', withOff('Opponent\'s ball', () => false)));
  if (menuOn('speed')) out.push({ mid: 'speed', label: 'Speed', get: () => setup.speed, opts: [[1, '1x'], [2, '2x'], [4, '4x']], set: v => { setup.speed = v; }, desc: () => 'How fast the game runs while you watch.' });
  out.push(nextStep('Rules', { Ready: readyRows }));
  return out;
};

// STEP 4: the summary, and the button
const startLabel = () => setup.type === 'watch' ? 'Start watching' : setup.type === 'free' ? 'Start practice' : 'Start game';
const teamsText = () => { const s = setup.slots, who = o => o === 'you' ? 'You' : o === 'bot' ? 'Bot' : null, side = ids => ids.map(i => who(s[i])).filter(Boolean).join(' + ') || 'nobody';
  return setup.type === 'free' ? 'You' + (s.b2 === 'bot' ? ' + passing teammate' : '') + (s.r1 === 'bot' ? ', defender on' : ', no defender') : side(setupSize() === 2 ? ['b1', 'b2'] : ['b1']) + ' vs ' + side(setupSize() === 2 ? ['r1', 'r2'] : ['r1']); };
const readyRows = () => [
  { section: 'Ready' },
  { label: startLabel(), focus: true, action: () => setupStart(), desc: () => 'Tip off. Options or O opens the pause menu in the game.' },
  { info: true, label: 'Game', val: () => setup.type === 'watch' ? 'Watch bots · ' + setup.format : setup.type === 'free' ? 'Free play' : 'Versus · ' + setup.format, off: () => true, desc: () => 'From Players.' },
  { info: true, label: 'Teams', val: teamsText, desc: () => 'From Players.' },
  ...(menuOn('rules') ? [{ info: true, label: 'Court', val: courtName, off: () => true, desc: () => 'From Rules.' }] : []),
  ...(menuOn('myPlayer') ? [{ info: true, label: 'You', val: () => 'Overall ' + overallText(), off: () => true, desc: () => 'From Builds.' }] : []),
  ...(menuOn('botLevel') && setup.type !== 'free' ? [{ info: true, label: 'Opponent', val: diffName, off: () => true, desc: () => 'From Builds.' }] : []),
];

// apply the flow's picks to the engine, then play. The slots say who is in the game; the engine's switches (the teammate,
// the defender, team size, watching) follow from them.
function setupStart() {
  setupFix();
  const t = setup.type, s = setup.slots;
  if (watch.on && t !== 'watch') watchSet(false);
  const two = setupSize() === 2 && has2v2();
  if (two) { P.rulesMode = setup.court; P.oppBot = true; if (!P.defOn) defSetOn(true, true); teamSizeSet(2); }
  else { if (has2v2() && twoOn()) { P.teamSize = 1; teamSizeSet(1); } mateSetOn(t === 'free' && s.b2 === 'bot', true); }
  if (t === 'free') { P.rulesMode = 'off'; defSetOn(s.r1 === 'bot', true); }
  else if (t === 'versus') { P.rulesMode = setup.court; if (!P.defOn) defSetOn(true, true); }   // 1v1: "Their possessions" is the player's pick (P.oppBot); 2v2 forced it above
  else { const was = P.rulesMode; P.rulesMode = setup.court; watch.speed = setup.speed; if (watch.on) rulesStart(); else { watchSet(true); watch.saved.rulesMode = was; } }
  log('MENU', 'Play: ' + courtName() + ', ' + (t === 'watch' ? 'watch bots, ' + setup.format + ', ' + setup.speed + 'x' : t === 'free' ? 'free play' : setup.format + ' vs bots, ' + diffName()));
  if (t !== 'watch' && !two) rulesStart();   // teamSizeSet and watchSet start their own game
  menuSync(); gameMenu.close();
}
function titleOnline(how) {
  gameMenu.close(); netPanelOpen(true);
  if (how === 'host') netEls.panel.querySelector('#nethost').click();
  else { netEls.inp.focus(); }
  log('MENU', 'Play online, ' + how);
}
// Online lives here and nowhere in Play (menu-spec M2). The lobby thread replaces these two rows with the lobby screens.
const multiplayerRows = () => [
  { section: 'Online' },
  { label: 'Host a game', val: () => '›', off: () => !!onlineWhy(), offWhy: onlineWhy, action: () => titleOnline('host'), desc: () => 'Open a room and send the code to a friend. In the panel you pick whether they play on your team or against you.' },
  { label: 'Join a game', val: () => '›', off: () => !!onlineWhy(), offWhy: onlineWhy, action: () => titleOnline('join'), desc: () => 'Type the room code your friend sent. The host has the settings.' },
];

// PAUSE MENU's Players: the running game's team size and watching (the Play flow's Players step, live)
const livePlayersRows = () => [
  { section: 'Players' },
  menuRow('Players'), menuRow('Watch bots'), menuRow('Watch speed'),
  { label: 'Play online', val: () => '›', off: () => !!onlineWhy(), offWhy: onlineWhy, action: () => { gameMenu.close(); netPanelOpen(true); },
    desc: () => 'Host a room for a friend, or join theirs, in the online panel. The friend is your teammate or plays red against you (their pick there).' },
];

// SETTINGS and TOOLS: the same in both menus
const SETTINGS_SUBS = [
  { label: 'Controls and camera', rows: ['Shot mode', 'Camera'], desc: 'How you shoot, and the view.' },
  { label: 'Sound', rows: ['Sound', 'Volume', 'Crowd'], desc: 'Volume and the crowd.' },
  { label: 'Display', rows: ['Callouts', 'Camera shake', 'Arena', 'Scoreboard', 'Player bodies', 'Controls help', 'Stats box'], desc: 'Effects, the arena and what is on screen.' },
];
const settingsRows = () => SETTINGS_SUBS.map(s => ({ label: s.label, val: () => '›', desc: () => s.desc, sub: () => s.rows.map(menuRow) }));
const toolsRows = () => [
  { section: 'Look at the game' },
  menuRow('Stats'), menuRow('Live stats'),
  { section: 'Something wrong?' },
  menuRow('Export bug log'),
  { section: 'Practice and developer' },
  menuRow('Reset ball'), menuRow('Reset score'), menuRow('Tuning panel'),
];

// the two roots
const TITLE_ROOT = () => [
  { section: 'Play' },
  { label: 'Play', val: () => (setup.type === 'watch' ? 'Watch bots' : setup.type === 'free' ? 'Free play' : setup.format + ' ' + courtName().toLowerCase()) + '  ›', head: stepHead('Players'), name: 'Players',
    desc: () => 'Pick the players, builds and rules, then tip off. A few short steps; Circle goes back one.', sub: playersStep },
  { label: 'Multiplayer', val: () => '›', head: 'Multiplayer', sub: multiplayerRows, desc: () => 'Play online with a friend: host a room or join one.' },
  { section: 'Yours' },
  { label: 'My player', val: () => 'Overall ' + overallText() + '  ›', head: 'My player', sub: () => buildsRows(false), desc: () => 'Your build and ratings, spent from the overall budget (and the bot and defender builds).' },
  { label: 'Stats', val: () => typeof statsOpen === 'function' ? '›' : 'Soon', off: () => typeof statsOpen !== 'function', offWhy: 'Coming soon. ', action: () => gameMenu.viaStats(), desc: () => 'Shot charts and numbers from your games.' },
  { section: 'Game' },
  { label: 'Settings', val: () => '›', sub: settingsRows, desc: () => 'Controls, camera, sound and what is on screen.' },
  { label: 'Tools', val: () => '›', sub: toolsRows, desc: () => 'Stats, the bug log export, live stats and the tuning panel.' },
];
const PAUSE_ROOT = () => [
  { section: 'Game' },
  menuRow('Resume'), menuRow('New game'),
  { label: 'Players', val: () => (twoOn() ? '2v2' : P.mateOn ? '1v1 + mate' : '1v1') + (watch.on ? ' · watching' : '') + '  ›', sub: livePlayersRows, desc: () => 'Team size, watching bots and online play.' },
  { label: 'Builds', val: () => 'Overall ' + overallText() + '  ›', sub: () => buildsRows(false), desc: () => 'Your build and ratings, the bot and the defender.' },
  { label: 'Rules', val: () => RULE_MODES[P.rulesMode] + '  ›', sub: () => rulesRows(false), desc: () => 'Court, clocks, fouls and pauses.' },
  { section: 'More' },
  { label: 'Settings', val: () => '›', sub: settingsRows, desc: () => 'Controls, camera, sound and what is on screen.' },
  { label: 'Tools', val: () => '›', sub: toolsRows, desc: () => 'Stats, the bug log export, live stats and the tuning panel.' },
  menuRow('Main menu'),
];

const gameMenu = (() => {
  const el = document.createElement('div');
  el.id = 'menu'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Game menu');
  el.innerHTML = '<div class="box"><header><b>Game menu</b><span>Paused</span></header><ul></ul><p class="desc"></p>' +
    '<footer><span><i>↑↓</i> choose</span><span><i>←→</i> change</span><span><i>✕</i> select</span><span class="bk"><i>○</i> <em>back / close</em></span></footer></div>';
  document.body.appendChild(el);
  const list = el.querySelector('ul'), descEl = el.querySelector('.desc');
  const head = el.querySelector('header b'), headSub = el.querySelector('header span'), backKey = el.querySelector('footer em'), backWrap = el.querySelector('footer .bk');
  // title: the main menu is showing (and the Play flow under it). Otherwise the pause menu.
  let title = false, open = false, frozenRs = null;
  let rows = [], items = [], sel = 0, rootSel = 0;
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
    return [{ section: () => here + (r.crumb ? '  ·  ' + r.crumb() : '') }, { label: '‹ Back', action: leaveSub, desc: () => 'Back to ' + (subs.length > 1 ? subs[subs.length - 2].row.name || subs[subs.length - 2].row.label : title ? 'the main menu' : 'the pause menu') + '.' }].concat(base);
  };
  function enterSub(r) {
    subs.push({ rows, items, sel, row: r });
    setRows(screenRows(r));
    const f = items.findIndex(x => x.focus);
    sel = f >= 0 ? f : Math.min(1, items.length - 1);
    log('MENU', 'Opened ' + r.label); list.scrollTop = 0; render();
  }
  // a row that changes which rows the screen has (rebuild: true) rebuilds it, keeping the focus on the same row
  function refresh() {
    if (!subs.length) return;
    const lab = items[sel] && items[sel].label;
    setRows(screenRows(subs[subs.length - 1].row));
    const k = items.findIndex(x => x.label === lab); sel = k >= 0 ? k : Math.min(sel, items.length - 1);
  }
  function leaveSub() { if (!subs.length) return; ({ rows, items, sel } = subs.pop()); list.scrollTop = 0; render(); }
  const back = () => subs.length ? leaveSub() : title ? null : setOpen(false);
  const prevBtn = {}, stick = { dir: 0, next: 0 };

  function render() {
    el.classList.toggle('title', title); el.classList.toggle('deep', subs.length > 0);
    head.textContent = title ? 'ZBall' : 'Game menu'; headSub.textContent = title ? (subs.length ? '' : 'Pick how to play') : 'Paused';
    backKey.textContent = subs.length ? 'back' : 'close'; backWrap.style.display = title && !subs.length ? 'none' : '';
    list.innerHTML = '';
    for (const r of rows) {
      const li = document.createElement('li');
      if ('section' in r) { li.className = 'sec'; li.textContent = typeof r.section === 'function' ? r.section() : r.section; list.appendChild(li); continue; }
      const i = items.indexOf(r), off = r.off && r.off();
      li.className = (i === sel ? 'sel ' : '') + (off ? 'off ' : '') + (r.action || r.sub ? 'act' : '') + (r.num ? ' num' : '') + (r.warn && r.warn() ? ' warn' : '');
      const name = document.createElement('span'); name.className = 'name'; name.textContent = r.label; li.appendChild(name);
      if (r.show || r.sub || r.val) {   // a read-out (with a bar when it has a fill), or a sub-menu with its summary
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
    if (r.sub) { if (d > 0) enterSub(r); return; }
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
    if (r.sub) return enterSub(r);
    if (r.action) r.action(); else if (!r.num && r.opts) change(1);
    if (open) render();
  }
  function setOpen(v) {
    if (v === open) return;
    if (v && netIsGuest()) { toast('Only the host can change settings'); return; }   // online guest: no settings (net.js)
    open = v; el.classList.toggle('open', open);
    if (typeof ctxMenu === 'function') ctxMenu(open);   // the build items edit your values and the defender's, whoever has the ball (src/players.js)
    if (open) { frozenRs = frameInput.rs || null; subs.length = 0; setRows(root()); sel = 0; list.scrollTop = 0; render(); log('MENU', 'Opened, game paused'); }
    else { subs.length = 0; log('MENU', 'Closed, game resumed'); canvas.focus(); }
  }
  // The main menu. quiet: on load, where it logs nothing (the session log and the regression baseline stay as they were).
  function showTitle(quiet) {
    if (open && !title) { open = false; if (typeof ctxMenu === 'function') ctxMenu(false); }
    title = true; open = true; el.classList.add('open'); subs.length = 0;
    setRows(root()); sel = Math.min(rootSel, items.length - 1); list.scrollTop = 0; render();
    if (!quiet) log('MENU', 'Main menu');
  }
  function leaveTitle() {
    if (!title) return;
    rootSel = subs.length ? subs[0].sel : sel; subs.length = 0;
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
    if (e.code === 'KeyO' && !e.repeat) { if (!title) setOpen(!open); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!open) return;
    const k = e.code;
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
      if (e.back) { back(); return; }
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
  // the buttons as they are, without acting on them (so the button that closes the Stats screen doesn't also act here)
  function syncPad() { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) { if (!g || !g.connected) continue; for (const n in MENU_PAD) { const b = g.buttons[MENU_PAD[n]]; prevBtn[n] = !!(b && b.pressed); } return; } }
  const NEUTRAL = { x: 0, y: 0, sprint: false, protect: false, jump: false, reset: false, shoot: false, pass: false, bounce: false, lob: false };

  return {
    get open() { return open; },
    get title() { return title; },
    close: () => title ? leaveTitle() : setOpen(false),
    toggle: () => { if (!title) setOpen(!open); },
    toTitle: () => showTitle(),
    showTitle, viaStats,
    // called by the frame loop with the sampled input: polls the menu buttons, and swallows game input while open
    filter(inp) {
      const was = open;
      if (typeof statsView !== 'undefined' && statsView.open) { syncPad(); return Object.assign({}, NEUTRAL, { rs: frozenRs || undefined }); }   // the Stats screen has the pad
      pollPad();
      if (!was) return inp;               // the button that closes the menu (Cross on Resume) does not reach the game
      return Object.assign({}, NEUTRAL, { rs: frozenRs || undefined });
    }
  };
})();

// Test hook for `npm run check:menu` (tools/menu-test.js): every row of the Play flow for a given setup, as plain data.
if (typeof window !== 'undefined') window.__menu = {
  setup, setupFix, rowsFor(type, format) {
    setup.type = type; setup.format = format; setupFix();
    const plain = rows => rows.filter(r => !('section' in r)).map(r => ({ mid: r.mid || null, label: r.label, opts: r.opts ? (typeof r.opts === 'function' ? r.opts() : r.opts).map(o => o[1]) : null, val: r.val && !r.sub ? r.val() : null }));
    const screens = { Players: playersStep(), Builds: buildsRows(true), Ready: readyRows() };
    if (playSteps().includes('Rules')) screens.Rules = rulesRows(true);
    const out = {}; for (const k in screens) out[k] = plain(screens[k]);
    return { steps: playSteps(), ctx: setupCtx(), size: setupSize(), screens: out, title: plain(TITLE_ROOT()), multiplayer: plain(multiplayerRows()), slots: Object.assign({}, setup.slots) };
  },
};
