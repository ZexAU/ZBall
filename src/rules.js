// rules.js: The game rules (issue #3): possessions, made baskets worth 2 or 3, out of bounds and who it goes to, the
// check ball (half court) and inbound (full court) restarts, offensive and defensive rebounds, steals, the shot clock
// and the game clock, and a box score. Free play (the default) switches all of it off and the game is the sandbox it
// always was. Every decision is logged under RULES in plain words (design principle 8).
//
// Teams: home is you and the teammate, away is the defender. ROLES: every player has their own body (src/players.js).
// The team with the ball runs the ball handler's code (pl, playerBody: dribbling, shooting, finishing) on its player's
// body and the other team the defender's (def, defBody: guarding, contests, blocks, pokes); rolesSwap rebinds them when
// the ball changes hands, at a restart or live (a steal or defensive rebound: rulesTakeOver). So the defender's team
// plays its own possessions, driven by a bot (src/bot.js) or, in the sim, any controller. A team that can't play (the
// opponent bot switched off with P.oppBot, or 2v1 with the teammate on) has its possession counted as skipped, and the
// ball goes straight back with the restart that possession would have ended in.
'use strict';

const RULE_MODES = { off: 'Free play', half: 'Half court', full: 'Full court' };
const TEAM_NAME = { home: 'You', away: 'Defender' };
const other = t => t === 'home' ? 'away' : 'home';
// can this team attack? away: in 1v1 with the opponent bot on (it has one player, and no bot for a second one yet)
const teamCanPlay = team => team === 'home' || ((!!P.oppBot || A1.ctrl === 'remote') && (!P.mateOn || twoOn()) && def.on);   // 2v2: red has two players (src/players.js)   // remote: the online friend plays red (src/net.js)
// ROLES: which team has the ball. Each player keeps their own body, colour and ratings: the team with the ball runs
// the ball handler's code on its player's body and the other team the defender's (src/players.js binds the matchup).
const roles = { pl: 'home' };
goalRule = x => rules.on ? attacks(roles.pl) : hoopFor(x);   // src/hoop.js goalFor
const OFF_KEYS = ['plHeight', 'plWingspan', 'plWeight', 'rateStrength', 'rateClose', 'rateMid', 'rateThree', 'rateDunk', 'rateFree', 'rateRebound', 'rateHandle', 'jogSpeed', 'sprintSpeed', 'jumpSpeed', 'accel', 'decel'];
const DEF_KEYS = ['defPreset', 'defHeight', 'defWingspan', 'defWeight', 'defStrength', 'defVertical', 'defBlock', 'defPerim', 'defRebound'];
const pickKeys = keys => Object.fromEntries(keys.map(k => [k, P[k]]));
// WHOSE VALUES ARE WHOSE (M144). P holds the values of whoever is on the ball and whoever guards him, so it says nothing about your own player or
// about the tuning panel's defender. Those two live with their players (H1's attacking half, A1's defending half). When a seat is given another
// body for a game (a build picked on the setup screen, Standard, Blue 1 while you watch) what was there is kept in LENT until the next game starts.
const LENT = { off: null, def: null };
const ownOff = () => LENT.off || (CTX.menu || CTX.att === H1 ? pickKeys(OFF_KEYS) : H1.kit.off);
const ownDef = () => LENT.def || (CTX.menu || CTX.dfn === A1 ? pickKeys(DEF_KEYS) : A1.kit.def);
// Before a new game: your player and the panel's defender have their own values again, and P says so for rolesInit (game) or for the men bound now (free play).
function ownBack(game) {
  const off = ownOff(), def = ownDef();
  if (CTX.menu) ctxMenu(false);
  if (!game && !LENT.off && !LENT.def) return;
  LENT.off = LENT.def = null;
  H1.kit.off = { ...off }; A1.kit.def = { ...def };
  if (game || CTX.att === H1) Object.assign(P, off);
  if (game || CTX.dfn === A1) Object.assign(P, def);
  if (typeof applyPlayerSize === 'function' && !game) applyPlayerSize();
}
const teamOf = who => who === 'def' || who === 'help' ? other(roles.pl) : roles.pl;
// Each player's values for both ends: home attacks with your build and defends with your height, wingspan, weight, strength
// and jump (src/players.js kitVertical) and your block and perimeter defence ratings (src/ratings.js); away defends with the defender's build and attacks with the opponent's
// player build (P.oppBuild) at the defender's height and wingspan. Called at the start of each game.
function rolesInit() {
  rolesSwap('home', true);
  const ob = (typeof PLAYER_PRESETS !== 'undefined' && PLAYER_PRESETS[P.oppBuild]) || null, avg = DEF_PRESETS.average;
  H1.kit = { off: pickKeys(OFF_KEYS), def: { defPreset: 'custom', defHeight: P.plHeight, defWingspan: P.plWingspan, defWeight: P.plWeight, defStrength: P.rateStrength, defVertical: kitVertical(P), defBlock: P.rateBlock ?? avg.defBlock, defPerim: P.ratePerim ?? avg.defPerim, defRebound: P.rateRebound ?? avg.defRebound }, jumpFromOff: true };
  const off = pickKeys(OFF_KEYS);
  if (ob) { for (const k of OFF_KEYS) if (ob[k] !== undefined) off[k] = ob[k]; off.decel = Math.round(off.accel * DEFAULTS.decel / DEFAULTS.accel); }
  off.plHeight = P.defHeight; off.plWingspan = P.defWingspan; off.plWeight = P.defWeight; off.rateStrength = P.defStrength; off.rateRebound = P.defRebound;   // one body: same size, weight and strength at both ends
  A1.kit = { off, def: pickKeys(DEF_KEYS) };
  // mirror: both teams the same, attacking with your build and defending with the defender's (fair bot-vs-bot tests)
  if (P.oppBuild === 'mirror') { A1.kit.off = pickKeys(OFF_KEYS); H1.kit.def = pickKeys(DEF_KEYS); }
  // 2v2: the teammate and red's second player play the opponent's build at both ends
  H2.kit = { off: { ...A1.kit.off }, def: { ...A1.kit.def } }; A2.kit = { off: { ...A1.kit.off }, def: { ...A1.kit.def } };
  for (const p of players) if (p.seat > 2) p.kit = { off: { ...A1.kit.off }, def: { ...A1.kit.def } };   // 5v5's extra seats (src/five.js) the same
}
// PER-SLOT SETTINGS (the setup screens, src/menuplay.js): each bot seat has its own difficulty, style and build, kept here by player id
// ({ iq, profile, build: a gallery player id, or null for Standard }, any of them missing = as the game-wide settings say). Applied after every new game's
// kits are made (rulesStart), so Restart game keeps the lineup. Nothing here changes how a bot plays or what a rating does.
const SLOT_CFG = {};
const SLOT_PLAYER = () => ({ b1: H1, b2: H2, r1: A1, r2: A2 });
// the kit a gallery build makes: the same two halves rolesInit makes for you (one body at both ends, your vertical from your jump)
function kitFromBuild(b) {
  const keys = [...OFF_KEYS, ...DEF_KEYS, ...BUILD_KEYS], was = pickKeys(keys);
  for (const k of BUILD_KEYS) if (b[k] !== undefined) P[k] = b[k];
  const off = pickKeys(OFF_KEYS), def = { defPreset: 'custom', defHeight: P.plHeight, defWingspan: P.plWingspan, defWeight: P.plWeight, defStrength: P.rateStrength, defVertical: kitVertical(P), defBlock: P.rateBlock, defPerim: P.ratePerim, defRebound: P.rateRebound };
  Object.assign(P, was);
  return { off, def };
}
// STANDARD: the game's own bot, always the same man: the default defender's body with the balanced ratings (what rolesInit gives red with nothing changed)
function kitStandard() {
  const off = { ...Object.fromEntries(OFF_KEYS.map(k => [k, DEFAULTS[k]])), ...Object.fromEntries(OFF_KEYS.filter(k => k in PLAYER_PRESETS.balanced).map(k => [k, PLAYER_PRESETS.balanced[k]])) };
  off.decel = Math.round(off.accel * DEFAULTS.decel / DEFAULTS.accel);
  const def = Object.fromEntries(DEF_KEYS.map(k => [k, DEFAULTS[k]]));
  return { off: Object.assign(off, { plHeight: def.defHeight, plWingspan: def.defWingspan, plWeight: def.defWeight, rateStrength: def.defStrength, rateRebound: def.defRebound }), def };
}
// The menu's games (src/menu.js): a seat nobody has set plays Standard, as its box says.
function slotCfgFill() { const at = SLOT_PLAYER(); for (const s in at) { const c = SLOT_CFG[at[s].id] = SLOT_CFG[at[s].id] || {}; if (c.build === undefined) c.build = null; } }
function slotCfgApply() {
  const at = SLOT_PLAYER();
  for (const s in at) {
    const p = at[s], c = SLOT_CFG[p.id]; if (!c || (s === 'b1' && !watch.on)) continue;   // Blue 1 is you unless you are watching
    const bot = s === 'b1' && typeof homeBot !== 'undefined' && watch.on ? homeBot : p.bot;
    if (bot) {
      if (c.iq != null) bot.iqSpec = c.iq;
      if (c.profile !== undefined) bot.configure({ profile: c.profile === 'hand' || !c.profile ? undefined : c.profile });
    }
    if (c.build === undefined) continue;
    const g = c.build && typeof gpGet === 'function' ? gpGet(c.build) : null, k = g ? kitFromBuild(g.b) : kitStandard();
    if (p === H1) LENT.off = p.kit.off;
    if (p === A1) LENT.def = p.kit.def;
    p.kit.off = k.off; p.kit.def = k.def;
  }
  if (CTX.att && CTX.dfn) { Object.assign(P, CTX.att.kit.off, CTX.dfn.kit.def); if (typeof applyPlayerSize === 'function') applyPlayerSize(); }   // the bound pair's values live in P
}
// Give `team` the ball: its player runs the ball handler's code, the other team's the defender's.
// by: the player who has it (2v2: whoever won the ball), else the team's first player.
function rolesSwap(team, quiet, by) {
  if (roles.pl === team) return;
  const was = roles.pl;
  roles.pl = team;
  if (twoOn()) bindFor(by || teamLead(team)); else { const names = roleNames(); ctxBind(teamLead(team), teamLead(was)); roleContacts(names); }   // M107
  def.input = null; stickShot.held = false; stickShot.flick = null; stickShot.t0 = null;
  if (!quiet) log('RULES', 'Possession: ' + TEAM_NAME[team].toLowerCase() + ' on the ball, ' + TEAM_NAME[was].toLowerCase() + ' defending. ' +
    P.plHeight.toFixed(2) + ' m attacking (three ' + P.rateThree + ', mid ' + P.rateMid + ', close ' + P.rateClose + '), ' + P.defHeight.toFixed(2) + ' m defending (block ' + P.defBlock + ')');
}
// Which basket each team attacks. Half court: both teams play at the east basket (HOOPS[0]).
const attacks = team => rules.mode === 'half' || team === 'home' ? HOOPS[0] : HOOPS[1];

const blankBox = () => ({ poss: 0, skipped: 0, pts: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, oreb: 0, dreb: 0, stl: 0, tov: 0, tovOut: 0, tovSteal: 0, tovClock: 0, tovViol: 0, forced: 0, noBasket: 0,
  pf: 0, pfOff: 0, fta: 0, ftm: 0, andOne: 0, tovFoul: 0, foulOuts: 0 });
const rules = {
  on: false, mode: 'off', phase: 'off',  // phase: live | dead (waiting to restart) | over
  poss: 'home', shot: 0, game: 0, shotRunning: true, horn: false,
  lastTouch: null, lastBy: null, holder: null, reb: false, rimSinceControl: false, cleared: true,
  restart: null, box: { home: blankBox(), away: blankBox() }, hudT: 0, events: [],
  pf: {}, ft: null, foulShot: null, closeT: 0, holdWho: null, afterMake: null, inbound: null,   // afterMake: M51, the free ball after a made basket   // personal fouls by player, the free throws being shot, a shooting foul waiting on its shot
};

function rulesSay(msg, toastText) {
  log('RULES', msg);
  rules.events.push({ t: +simTime.toFixed(3), msg });
  if (rules.events.length > 400) rules.events.shift();
  if (toastText) toast(toastText);
}
const clockText = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (s < 60 ? r.toFixed(1).padStart(4, '0') : String(Math.floor(r)).padStart(2, '0')); };
const scoreText = () => TEAM_NAME.home + ' ' + rules.box.home.pts + ', ' + TEAM_NAME.away + ' ' + rules.box.away.pts;

// Start a new game in the current mode (or switch the rules off for free play).
function rulesStart() {
  if (typeof fatReset === 'function') fatReset('a new game');   // M77: every bar and maximum full (src/fatigue.js)
  rules.mode = RULE_MODES[P.rulesMode] ? P.rulesMode : 'off';
  rules.on = rules.mode !== 'off';
  if (roles.pl !== 'home') rolesSwap('home');
  if (five()) fiveStart();   // M90: the first four on the ball, and whether the other six may have it this game (src/five.js)
  ownBack(rules.on);
  if (rules.on) { rolesInit(); slotCfgApply(); }
  if (typeof ownColAll === 'function') ownColAll();   // M13: players who start the game in a role they keep get their own collider too (nothing with ownCapsule off)
  rules.box = { home: blankBox(), away: blankBox() }; statsNewGame();
  rules.events = []; rules.restart = null; rules.afterMake = null; rules.inbound = null; rules.pf = {}; rules.ft = null; rules.foulShot = null; rules.horn = false; rules.gameHorn = false; rules.reb = false; rules.lastTouch = null; rules.holder = null;
  rulesHud(true);
  if (!rules.on) { rules.phase = 'off'; log('RULES', 'Free play: no rules, clocks or possessions'); return; }
  rules.game = P.gameMinutes * 60;
  rulesSay('New game, ' + RULE_MODES[rules.mode].toLowerCase() + ': ' + P.gameMinutes + ' min, shot clock ' + (P.shotClock > 0 ? P.shotClock + ' s' : 'off') +
    ', teammate ' + (P.mateOn ? 'on' : 'off') + ', defender ' + (def.on ? 'on' : 'off') + '. You have the ball first.', 'New game');
  rulesGive('home', 'the opening possession', null);
}

// TOUCHES: every place a player's hands or body meet the ball reports here (cheap, no logging). Out of bounds goes
// against the team that touched it last.
function rulesTouch(who, p = null) { rules.lastTouch = who; rules.lastBy = p; if (who === 'def') def.touchT = simTime; newsTouch(who, p); }   // M129: newsTouch (src/bot.js): what the ball came off last

// A shot left the hand (or a loose ball is dropping at the rim): remember what it would be worth.
function rulesShotStart(t) {
  if (!rules.on || t.kind === 'test') return;
  if (rules.phase === 'ft' && rules.ft && !rules.restart && t.kind === 'shot') { t.rules = { team: rules.ft.team, ft: true, who: 'you' }; rules.box[rules.ft.team].fta++; return; }
  if (rules.phase !== 'live') return;
  if (t.kind === 'shot') {
    const feet = shotFeet(), three = isThreeSpot(feet, t.h);
    t.rules = { team: roles.pl, three, who: 'you', clock: rules.shot };
    const b = rules.box[roles.pl]; b.fga++; if (three) b.tpa++;
  } else t.rules = { team: teamOf(rules.lastTouch || 'you'), three: false, who: rules.lastTouch, tip: true };
}
// The shot tracker decided make or miss (src/scoring.js).
function rulesShotEnd(t, made, why) {
  if (!rules.on || !t.rules) return;
  if (t.rules.ft) return rulesFtEnd(t, made);
  if (rules.phase !== 'live') return;
  const r = t.rules;
  if (!made && rules.foulShot && t.kind === 'shot') {   // fouled on a miss: no field goal attempt, two or three free throws
    const b = rules.box[r.team]; b.fga--; if (r.three) b.tpa--; statsShotFlag('fouled');
    return rulesShootingFts(r.three ? 3 : 2, 'a shooting foul on a missed ' + (r.three ? 'three' : 'shot'));
  }
  if (!made) {
    if (t.kind === 'shot') { rules.reb = true; if (t.rim || t.board) rules.rimSinceControl = true; }
    if (rules.horn && !t.rim) return rulesViolation('shot clock', 'the shot clock ran out and the shot missed the rim');
    if (rules.horn) rules.horn = false;
    return;
  }
  // a made basket counts for the team attacking that basket
  const H = t.h, scorer = rules.mode === 'half' ? (H === HOOPS[0] ? rules.poss : null) : H === attacks('home') ? 'home' : H === attacks('away') ? 'away' : null;
  if (!scorer) { rulesSay('Basket at the west hoop does not count in half court', 'No basket'); return rulesDead(other(rules.poss), 'a basket at the wrong hoop', 'check'); }
  if (rules.mode === 'half' && !rules.cleared && scorer === rules.poss) {
    rules.box[scorer].noBasket++; statsShotFlag('noBasket');
    rulesSay('No basket: ' + TEAM_NAME[scorer].toLowerCase() + ' never cleared the ball behind the arc after taking it over', 'No basket: not cleared');
    return rulesDead(other(scorer), 'an uncleared basket', 'check');
  }
  const pts = r.three && scorer === r.team ? 3 : 2, b = rules.box[scorer];
  b.pts += pts; if (r.team === scorer && t.kind === 'shot') { b.fgm++; if (r.three) b.tpm++; }
  rules.horn = false;
  const andOne = rules.foulShot && t.kind === 'shot' && scorer === r.team;
  rulesSay((r.tip ? 'Basket (ball went in off ' + (r.who || 'a loose ball') + ')' : (r.three ? 'Three-pointer' : 'Two-pointer')) + ' for ' + TEAM_NAME[scorer].toLowerCase() + ': +' + pts + '. ' + scoreText(), '+' + pts + '  ' + rules.box.home.pts + ' : ' + rules.box.away.pts);
  if (andOne) { b.andOne++; return rulesShootingFts(1, 'an and-one'); }
  // M51 (liveAfterMake): full court, play never stops after a make: the ball is a free ball under the net for the team scored on
  if (P.liveAfterMake > 0 && rules.mode === 'full' && teamCanPlay(other(scorer))) return rulesLiveMake(other(scorer), 'the made basket');
  // after a make the other team takes it out: under that basket in full court, a check at the top in half court
  rulesDead(other(scorer), 'the made basket', rules.mode === 'half' ? 'check' : { x: H.x - H.s * 0.9, z: 1.2 }, true);
  // M41 (clockOnMakes): as in the NBA (Official Rules, Rule 5 Section V(b), data/reference/nba-clock-rules.json), a made field goal does not
  // stop the game clock: it runs through the make pause and the inbound, except in the last 2:00 (ZBall's one period is the NBA's last
  // 2:00 of the fourth). The shot clock stays stopped as before; free throws are not field goals and stop it as today.
  if (P.clockOnMakes > 0 && rules.restart) {
    rules.restart.clockRuns = rules.game > 120;
    rulesSay(rules.restart.clockRuns ? 'Game clock runs after the made basket (' + clockText(rules.game) + ' left, more than 2:00)' : 'Game clock stops after the made basket (' + clockText(rules.game) + ' left, the last 2:00)');
  }
}

// M51 (P.liveAfterMake, full court): AFTER A MADE BASKET PLAY NEVER STOPS. No dead phase, nobody placed, no speed zeroed. The ball falls
// through the net and is a free ball that only `team` (the team scored on) may take: possession and the roles go to that team at once
// (rolesSwap, each on their own body from where they are, as after a steal), the team's player nearest the ball (rulesInbounder, M37) is the
// one bound to it and goes for it at his own speed as for any loose ball (his bot: Bot.rebound; a person: their own stick), and the team
// that scored defends: its players may not take or secure the ball until it is taken (reachFreeBall, rulesDefSecure, rulesDefChase,
// helpSecure are gated). The shot clock starts when the team takes the ball (Rule 7, data/reference/nba-clock-rules.json); the game clock
// runs, except in the last 2:00 with clockOnMakes (M41), and always stops with clockOnMakes off (as today's dead ball). A ball that goes out
// of bounds before it is taken is a dead ball for `team` (today's restart). With liveRestarts on this is M81 instead (below): the end-line throw-in.
function rulesLiveMake(team, why) {
  const b = rules.box[team], bt = ballBody.translation();
  b.poss++; statsPoss(team, why);
  rules.poss = team; rules.reb = false; rules.rimSinceControl = false; rules.cleared = true; rules.horn = false; rules.closeT = 0;
  rules.shot = P.shotClock; rules.shotRunning = false; rules.restart = null; rules.phase = 'live'; rules.defHas = false; rules.foulShot = null; rules.inbound = null;
  const who = rulesInbounder(team, bt);
  rolesSwap(team, false, twoOn() ? who : undefined);
  if (twoOn()) { if (CTX.att !== who) bindFor(who); } else if (CTX.help) bindOne();
  Object.assign(def, { jumpAt: -1, pokeT: 0, pokeCd: 0, shotStart: -1, blockDone: true, ghost: false, guarding: 'you' });
  ctl.cooldown = 0; ctl.buffer = null; ctl.incoming = null; mate.cooldown = 0;
  rules.holder = null; rules.lastTouch = null;
  const stops = P.clockOnMakes > 0 ? rules.game <= 120 : true, t = playerBody.translation();
  if (P.liveRestarts > 0) {   // M81: the end-line throw-in
    const hs = Math.sign(bt.x) || 1, sz = Math.sign(bt.z) || 1, spot = { x: hs * (COURT_X + 0.35), z: Math.abs(bt.z) < 1.1 && !(P.hoopBack > 0) ? sz * 1.1 : Math.max(-COURT_Z + 0.3, Math.min(COURT_Z - 0.3, bt.z)) };   // M115: no base there: straight out behind the board
    rules.afterMake = null;
    rules.inbound = { team, spot, t: simTime, stage: 'fetch', why, who: who && who.name, ballMoved: 0, endLine: true, gameStops: stops, wasOut: false, outT: null };
    return rulesSay('After ' + why + ': the ball is dead under the basket. ' + (who ? who.name : 'Their player') + ' (' + TEAM_NAME[team].toLowerCase() + ', ' + Math.hypot(t.x - bt.x, t.z - bt.z).toFixed(1) + ' m away) takes it, steps behind the end line (he may run along it) and passes it in: 5 s from when he has it. Shot clock starts on the touch inside; game clock ' + (stops ? 'stopped until then (' + clockText(rules.game) + ' left)' : 'runs') + '. ' + scoreText(), 'Throw-in');
  }
  rules.afterMake = { team, t: simTime, gameStops: stops, who: who && who.name };
  rulesSay('Live after the made basket: ' + TEAM_NAME[team].toLowerCase() + ' ball under the net, ' + (who ? who.name : 'their player') + ' nearest (' + Math.hypot(t.x - bt.x, t.z - bt.z).toFixed(1) + ' m) goes for it. Shot clock starts when they have it; game clock ' + (stops ? 'stopped until then (' + clockText(rules.game) + ' left)' : 'runs') + '. ' + scoreText());
}
// M51: the team that scored may not take the ball until the team scored on has it (true: this one may not touch it now)
const rulesMakeKeepOff = who => !!((rules.afterMake && teamOf(who) !== rules.afterMake.team) || (typeof ballInNet === 'function' && ballInNet()) || rulesInboundKeepOff(who));   // M71: the throw-in's ball is the inbounder's   // M53: nobody takes a ball dead in the net

// M71 (P.liveRestarts, full court): A RESTART OTHER THAN A MAKE IS UNBROKEN. Out of bounds, violations (shot clock, 5 seconds,
// travelling, ...) and fouls with no free throws: nobody is placed and no speed is zeroed. The ball is dead at the throw-in spot: where
// it went out, or for a violation or foul the place nearest to where the game was stopped, never directly behind the backboard (FIBA
// Art. 17, NBA Rule 8; data/reference/throw-in-rule.json). The team's player nearest the spot (rulesInbounder) walks or runs to it at
// his own speed and takes it (nobody else may: rulesMakeKeepOff); from then he has 5 s to pass it in (Rule 10), with the game's pass,
// which can be intercepted; he may not dribble. The game and shot clocks start when the ball is touched inside (Rule 5 VIII,
// data/reference/nba-clock-rules.json). Everyone else keeps playing the whole time. 1v1 has nobody to pass to: the ball is in play when
// the inbounder steps onto the court with it. Off, half court, a team that cannot play, or after a make: rulesDead as before.
function rulesRestart(team, why, spot) {
  if (P.liveRestarts > 0 && rules.mode === 'full' && rules.phase !== 'over' && teamCanPlay(team)) {
    const b = ballBody.translation();
    return rulesLiveInbound(team, why, spot && typeof spot === 'object' ? spot : { x: b.x, z: b.z });
  }
  return rulesDead(team, why, spot);
}
// The throw-in spot for a point on or near the court: on the nearest boundary line, 0.35 m outside it, not behind the backboard.
function rulesInboundSpot(x, z) {
  const out = 0.35, bx = COURT_X - Math.abs(x), bz = COURT_Z - Math.abs(z), sx = Math.sign(x) || 1, sz = Math.sign(z) || 1;
  if (bz <= bx) return { x: Math.max(-COURT_X + 0.3, Math.min(COURT_X - 0.3, x)), z: sz * (COURT_Z + out) };   // a sideline
  return { x: sx * (COURT_X + out), z: Math.abs(z) < 1.1 ? sz * 1.1 : Math.max(-COURT_Z + 0.3, Math.min(COURT_Z - 0.3, z)) };   // a baseline, beside the backboard
}
function rulesLiveInbound(team, why, from) {
  const b = rules.box[team];
  if (rules.poss !== team) { b.poss++; statsPoss(team, why); }
  rules.poss = team; rules.reb = false; rules.rimSinceControl = false; rules.cleared = true; rules.horn = false; rules.gameHorn = false; rules.closeT = 0; rules.holdWho = null;
  rules.shot = P.shotClock; rules.shotRunning = false; rules.restart = null; rules.phase = 'live'; rules.defHas = false; rules.foulShot = null; rules.afterMake = null;
  if (track) { if (typeof statsShotDrop === 'function') statsShotDrop('dropped at a restart: inbound'); track = null; }
  const spot = rulesInboundSpot(from.x, from.z), bt = ballBody.translation();
  // the ball, dead, at the spot (an official's hands): where it went out it is already there; from a player's hands it is put down there
  if (ctl.state !== 'free') { ctl.pending = null; setState('free', 'dead ball: ' + why); }
  const moved = Math.hypot(bt.x - spot.x, bt.z - spot.z);
  ballBody.setGravityScale(1, true); ballBody.setTranslation({ x: spot.x, y: P.ballRadius, z: spot.z }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  stickShot.held = false; stickShot.flick = null; stickShot.t0 = null;
  const who = rulesInbounder(team, spot);
  if (roles.pl !== team) rolesSwap(team, false, twoOn() ? who : undefined);
  if (twoOn()) { if (CTX.att !== who) bindFor(who); } else if (CTX.help) bindOne();
  Object.assign(def, { jumpAt: -1, pokeT: 0, pokeCd: 0, shotStart: -1, blockDone: true, ghost: false, guarding: 'you' });
  ctl.cooldown = 0; ctl.buffer = null; ctl.incoming = null; mate.cooldown = 0;
  rules.holder = null; rules.lastTouch = null;
  const t = playerBody.translation();
  rules.inbound = { team, spot, t: simTime, stage: 'fetch', why, who: who && who.name, ballMoved: moved };
  rulesSay('Throw-in for ' + TEAM_NAME[team].toLowerCase() + ' after ' + why + ' at ' + spot.x.toFixed(1) + ', ' + spot.z.toFixed(1) + ' (the ball ' + moved.toFixed(1) + ' m from there): ' + (who ? who.name : 'their player') + ' (' + Math.hypot(t.x - spot.x, t.z - spot.z).toFixed(1) + ' m away) goes to it, nobody placed. Clocks stopped until it is touched inside. ' + scoreText(), 'Throw-in');
}
// M81 (liveAfterMake with liveRestarts): AFTER A MADE BASKET (or a last made free throw) THE BALL IS DEAD UNDER THE BASKET. The team
// scored on's player nearest the ball (rulesInbounder, M51's choice) takes it where it lies, steps behind the end line and passes it in
// (M71's throw-in, M80's limits, except that he may run along the end line: FIBA Art. 17.3.1, NBA Rule 8 II.3,
// data/reference/throw-in-rule.json 'endline-after-score'). Until he is out he cannot pass, dribble or shoot; once out, stepping back on
// with the ball is a violation. 5 s from when he has it. Nobody is placed. Game clock as M41 (ib.gameStops); shot clock from the touch inside.
// A pass to a team-mate also behind the line (allowed by the source) is not built: the pass goes in.
const rulesEndLineIn = () => !!(rules.inbound && rules.inbound.endLine && rules.inbound.stage === 'hold' && !rules.inbound.wasOut);   // M81: holding it, not yet behind the line
// M71: true while `who` may not take the ball (the throw-in's ball before the inbounder has it)
const rulesInboundKeepOff = who => !!(rules.inbound && rules.inbound.stage === 'fetch' && (who !== 'you' || (P.liveRestarts > 0 && !rules.inbound.endLine && !rulesYouOut(-0.15))));   // M80: picked up only with his centre 0.15 m past the line (both feet out)   // M80: the inbounder takes it only from outside the line
// M80: THE THROW-IN'S LIMITS (FIBA Art. 17.3.1, NBA Rule 8 III.1; data/reference/throw-in-rule.json): the thrower takes the ball from
// outside the line and keeps it there: along the line no more than 1 m from the spot in all (straight back from the line as far as he likes),
// no dribble (src/handling.js), no shot or finish (rulesNoShot), and stepping onto the court with it is a violation. After a made basket on
// the end line he may run along it (M81: ib.endLine).
const rulesYouOut = (pad = 0.12) => { const p = playerBody.translation(); return isOut(p.x, p.z, pad); };   // pad 0.12: a foot on the line counts as out; -0.15: clearly out
const rulesNoShot = () => !!(rules.on && rules.inbound && rules.inbound.stage === 'hold' && P.liveRestarts > 0);
// M96 (P.inboundGuard): NOBODY CROWDS THE THROWER. While he holds the throw-in, and until his pass has crossed the line, no opponent's body may be over
// the boundary line (NBA Rule 8 Section II) nor come within P.inboundSpace of him (FIBA Art. 17; data/reference/throw-in-rule.json 'defender-off-line'). It
// holds for a person and a bot alike, as the thrower's own limit does: the body slows to a stop at the limit (inboundStop), nobody is moved and
// nothing is called. Someone already too close, or already outside, may only move away, or in. The bots also choose it (inboundGoal).
function inboundGuardOn() {
  const ib = rules.inbound; if (!(P.inboundGuard > 0) || !rules.on || !ib || !(P.liveRestarts > 0)) return false;
  if (ib.stage === 'hold') return true;
  if (ib.stage !== 'pass') return false;
  const b = ballBody.translation(); return isOut(b.x, b.z, 0);
}
// The velocity an opponent at (x, z) may have this step.
function inboundStop(team, x, z, vx, vz, dt) {
  if (!inboundGuardOn() || team === rules.inbound.team) return { vx, vz };
  const most = gap => gap <= 0 ? 0 : Math.min(gap / dt, Math.sqrt(2 * P.defAccel * gap));   // the speed he can still stop from inside the gap
  const p = playerBody.translation(), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), LX = COURT_X - PR, LZ = COURT_Z - PR;
  const line = () => {
    if (vx * Math.sign(x) > 0) vx = Math.sign(x) * Math.min(Math.abs(vx), most(LX - Math.abs(x)));
    if (vz * Math.sign(z) > 0) vz = Math.sign(z) * Math.min(Math.abs(vz), most(LZ - Math.abs(z))); };
  line();
  if (d > 1e-6 && d < P.inboundSpace + 2) {
    const into = (vx * dx + vz * dz) / d, his = Math.max(0, -(pl.vx * dx + pl.vz * dz) / d), ok = Math.max(0, most(d - P.inboundSpace) - his);   // his: the thrower coming at him takes part of the gap
    if (into > ok) { vx -= (into - ok) * dx / d; vz -= (into - ok) * dz / d; line(); }
  }
  return { vx, vz };
}
// Where a bot goes instead of g while the other team has a throw-in: inside the line, off the thrower (or off where the ball will be taken, while it
// is being fetched), and round him when he is in the way.
function inboundGoal(team, x, z, g) {
  const ib = rules.inbound;
  if (!(P.inboundGuard > 0) || !rules.on || !ib || !(P.liveRestarts > 0) || team === ib.team || (ib.stage === 'pass' && !inboundGuardOn())) return g;
  const LX = COURT_X - PR - 0.1, LZ = COURT_Z - PR - 0.1, inside = q => ({ ...q, x: Math.max(-LX, Math.min(LX, q.x)), z: Math.max(-LZ, Math.min(LZ, q.z)) });
  // the thrower, 0.25 s on: they clear the way he is walking (out from under the basket after a make)
  const at = playerBody.translation(), p = ib.stage === 'fetch' && !ib.endLine ? ib.spot : { x: at.x + pl.vx * 0.25, z: at.z + pl.vz * 0.25 }, R = P.inboundSpace > 0 ? P.inboundSpace + 0.3 : 0;
  // off him: straight away from him (into the court when there is no telling)
  const off = q => { let ox = q.x - p.x, oz = q.z - p.z, l = Math.hypot(ox, oz); if (l >= R) return q;
    if (l < 0.05) { ox = -p.x; oz = -p.z; l = Math.hypot(ox, oz) || 1; }
    const a = inside({ x: p.x + ox / l * R, z: p.z + oz / l * R }); if (Math.hypot(a.x - p.x, a.z - p.z) >= R - 0.05) return { ...q, ...a };
    const b = inside(p), il = Math.hypot(b.x - p.x, b.z - p.z) || 1; return { ...q, x: p.x + (b.x - p.x) / il * R, z: p.z + (b.z - p.z) / il * R }; };   // squeezed against the line: in front of him
  g = off(inside(g));
  const mx = x - p.x, mz = z - p.z, md = Math.hypot(mx, mz);
  if (R > 0 && md < R) {                                                                  // too close now: away first, and out of his way sideways when he is coming
    let ox = mx / (md || 1), oz = mz / (md || 1); const sp = Math.hypot(pl.vx, pl.vz);
    if (sp > 0.5) { const s = (mx * pl.vz - mz * pl.vx) >= 0 ? 1 : -1; ox += s * pl.vz / sp; oz += -s * pl.vx / sp; const l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l; }
    const a = inside({ x: x + ox * 1.5, z: z + oz * 1.5 }); return { ...g, ...(Math.hypot(a.x - p.x, a.z - p.z) > md + 0.1 ? a : off(inside({ x, z }))) };
  }
  const ax = g.x - x, az = g.z - z, L = Math.hypot(ax, az);
  if (R > 0 && L > 1e-6) {
    const al = -(mx * ax + mz * az) / L, sd = (mx * az - mz * ax) / L;                        // he is al ahead on the way and sd to one side of it
    if (al > 0 && al < L && Math.abs(sd) < R - 0.1) { const s = sd >= 0 ? 1 : -1, w = k => inside({ x: p.x + az / L * k * R * 1.1, z: p.z - ax / L * k * R * 1.1 }), a = w(s), b = w(-s);
      const c = Math.hypot(a.x - p.x, a.z - p.z) >= R * 0.9 ? a : b; return { ...g, x: c.x, z: c.z }; }
  }
  return g;
}
// The thrower stops short of an opponent's body instead of pressing into it (it would stop him anyway); along it he walks on.
function inboundShort(vx, vz, dt) {
  if (!(P.inboundGuard > 0) || !rulesNoShot()) return { vx, vz };
  const p = playerBody.translation();
  for (const q of players) {
    if (!playerOn(q) || q.team === rules.inbound.team) continue;
    const t = fivePos(q), dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz), gap = d - 2 * PR - CONTACT_GAP - 0.02; if (d < 1e-6 || gap > 1.5) continue;
    const into = (vx * dx + vz * dz) / d, ok = gap <= 0 ? 0 : Math.min(gap / dt, Math.sqrt(2 * P.decel * gap)); if (into > ok) { vx -= (into - ok) * dx / d; vz -= (into - ok) * dz / d; }
  }
  return { vx, vz };
}
// M92's contact never carries the thrower toward the court: what a push adds that way is taken off again.
function inboundPushed(p, v0x, v0z, vx, vz) {
  if (!(P.inboundGuard > 0) || !rulesNoShot() || !rulesYouOut(0)) return { vx, vz };
  if (Math.abs(p.x) > COURT_X) { const s = -Math.sign(p.x); if (vx * s > Math.max(0, v0x * s)) vx = s * Math.max(0, v0x * s); }
  if (Math.abs(p.z) > COURT_Z) { const s = -Math.sign(p.z); if (vz * s > Math.max(0, v0z * s)) vz = s * Math.max(0, v0z * s); }
  return { vx, vz };
}
function rulesThrowInLimit(p, vx, vz, dt) {   // src/player.js: the thrower's velocity, held within 1 m of the spot along the line
  const ib = rules.inbound; if (!rulesNoShot() || ib.endLine || !(P.liveRestarts > 0)) return null;
  const side = Math.abs(ib.spot.z) > COURT_Z, along = side ? p.x - ib.spot.x : p.z - ib.spot.z, v = side ? vx : vz, next = along + v * dt;
  if (Math.abs(next) <= 1.0 || Math.abs(next) < Math.abs(along)) return null;
  return side ? { vx: 0, vz } : { vx, vz: 0 };
}

// The ball becomes dead: possession goes to `team`, and play restarts at `spot` after P.deadBall seconds (after a made
// basket P.makePause if longer, so the moment can land; both clocks stay stopped while the ball is dead;
// with clockOnMakes the game clock runs after a made field goal outside the last 2:00, M41).
// spot: 'check' (half court: top of the key), or a floor point to inbound from.
function rulesDead(team, why, spot, made) {
  const pause = made ? Math.max(P.deadBall, P.makePause) : P.deadBall;
  if (rules.phase === 'over') return;
  rules.phase = 'dead'; rules.horn = false; rules.foulShot = null; rules.closeT = 0; rules.afterMake = null; rules.inbound = null;
  rules.restart = { at: simTime + pause, team, why, spot, made: !!made };
  ctl.cooldown = Math.max(ctl.cooldown, pause + 0.2); mate.cooldown = Math.max(mate.cooldown, pause + 0.2);   // nobody picks up a dead ball
}
// TRAVELLING (src/player.js): came down from a jump still holding a ball held at the take-off
function rulesTravel(why) { if (rules.on && rules.phase === 'live' && P.deadDribble) rulesViolation('travelling', why); }
function rulesViolation(kind, detail) {
  const team = rules.poss, b = rules.box[team];
  b.tov++; if (kind === 'shot clock') b.tovClock++; else b.tovViol++; statsCredit('you', 'tov');
  rulesSay(TEAM_NAME[team] + ': ' + kind + ' violation (' + detail + '). Ball to ' + TEAM_NAME[other(team)].toLowerCase() + '.', cap(kind) + ' violation');
  return rulesRestart(other(team), kind, null);
}

// RESTART: give `team` the ball. A team that can't carry the ball yet has its possession counted as skipped and the
// ball comes back to the other team where that possession would have ended: a check at the top in half court, and in
// full court an inbound under the basket the other team defends (as after a make there).
function rulesGive(team, why, spot, made) {
  const b = rules.box[team];
  if (!teamCanPlay(team)) {
    b.poss++; b.skipped++; rules.poss = team; rules.defHas = false; statsPoss(team, why, true);
    rulesSay(TEAM_NAME[team] + ' ball after ' + why + ': skipped, the defender can\'t carry the ball yet (issue #2). Back to ' + TEAM_NAME[other(team)].toLowerCase() + '.');
    const H = attacks(team);
    return rulesGive(other(team), 'their skipped possession', rules.mode === 'half' ? 'check' : { x: H.x - H.s * 0.9, z: 1.2 });
  }
  const half = rules.mode === 'half', H = attacks(team);
  let at, kind;
  if (half || spot === 'check' || !spot) { at = { x: H.x - H.s * 7.6, z: 0 }; kind = half ? 'Check ball at the top' : 'Inbound'; }
  else { at = { x: Math.max(-COURT_X + 0.5, Math.min(COURT_X - 0.5, spot.x)), z: Math.max(-COURT_Z + 0.5, Math.min(COURT_Z - 0.5, spot.z)) }; kind = 'Inbound'; }
  if (!half && !spot) at = { x: -H.x + H.s * 0.9, z: 1.2 };   // full court, no spot: from under the basket you defend
  if (rules.poss !== team || why === 'the opening possession') { b.poss++; statsPoss(team, why); }
  rules.poss = team; rules.reb = false; rules.rimSinceControl = false; rules.cleared = true; rules.horn = false;
  rules.shot = P.shotClock; rules.shotRunning = true; rules.restart = null; rules.phase = 'live'; rules.defHas = false; rules.foulShot = null;
  if (roles.pl !== team) rolesSwap(team);
  // M37 (keepAfterMake): full court, after a make, the inbounder is the team's player nearest the spot and nobody else moves
  const keep = P.keepAfterMake > 0 && made && !half && spot && typeof spot === 'object';
  if (keep) { const who = rulesInbounder(team, at); if (twoOn()) bindFor(who); else if (CTX.help) bindOne(); }
  else if (twoOn()) bindFor(teamLead(team)); else if (CTX.help) bindOne();   // a restart goes to the team's first player
  rulesPlaceYou(at, H, kind, keep);
  rulesSay(kind + ' for ' + TEAM_NAME[team].toLowerCase() + ' after ' + why + ' at ' + at.x.toFixed(1) + ', ' + at.z.toFixed(1) + '. Shot clock ' + (P.shotClock > 0 ? P.shotClock : 'off') + ', game clock ' + clockText(rules.game) + '. ' + scoreText(), kind);
}
// Place the players for a restart: you at `at` with the ball facing basket H, the defender on its guard spot, the teammate on a wing.
// M37: the inbounder after a make, the team's player nearest the spot among those who can take the ball: the team's first player, and
// in 2v2 (and the 2v2 four in 5v5's first cut) their teammate. 1v1 has one.
function rulesInbounder(team, at, not) {
  const can = twoOn() ? players.filter(p => p.team === team && playerOn(p) && (!(p.seat > 2) || fiveFreeOn())) : [teamLead(team)];
  let best = can[0], bd = Infinity;
  for (const p of can) { if (not && not.includes(p.id)) continue; const t = p.body.translation(), d = Math.hypot(t.x - at.x, t.z - at.z); if (d < bd) { bd = d; best = p; } }
  return best;
}
// M92 (P.takerFailsafe): CJ'S FAIL-SAFE (18 Dec 03:39). The named taker of a throw-in, or of the ball after a make, who has got no nearer to it
// for takerStuck s is replaced by the next nearest of his team who has not had his turn; when all have, they start again. Nobody is moved: only
// who is bound to the ball changes (bindFor, as when the throw-in was given). 1v1 has nobody else. Also keeps how long each body has stood still
// (p.still: moved less than 0.1 m since t), for the look-ahead (src/intercept.js icBodies).
function stepTakerFailsafe() {
  if (!(P.takerFailsafe > 0)) return;
  for (const p of players) { if (!playerOn(p)) { p.still = null; continue; } const t = p.body.translation(), q = p.still; if (!q || Math.hypot(t.x - q.x, t.z - q.z) > 0.1) p.still = { x: t.x, z: t.z, t: simTime }; }
  const ib = rules.inbound && rules.inbound.stage === 'fetch' ? rules.inbound : rules.afterMake;
  if (!ib || !twoOn() || ctl.state !== 'free') return;
  const t = playerBody.translation(), b = ballBody.translation(), d = Math.hypot(t.x - b.x, t.z - b.z);
  // headway: nearer by 5 cm than the furthest he has been since his last headway (a man who runs past the ball and turns back is on his way, not
  // stuck). One who goes round and round without ever getting nearer than his best for four times as long is replaced too.
  const F = ib.fs && ib.fs.id === CTX.att.id ? ib.fs : (ib.fs = { id: CTX.att.id, ref: d, best: d, t: simTime, tb: simTime, tried: ib.fs ? ib.fs.tried : [] });
  F.ref = Math.max(F.ref, d);
  if (d < F.best - 0.05) { F.best = d; F.tb = simTime; }
  if (d < F.ref - 0.05) { F.ref = d; F.t = simTime; }
  if (simTime - F.t < P.takerStuck && simTime - F.tb < 4 * P.takerStuck) return;
  const was = CTX.att, tried = ib.fs.tried.concat(was.id);
  let who = rulesInbounder(ib.team, b, tried);
  if (!who || tried.includes(who.id)) { tried.length = 0; tried.push(was.id); who = rulesInbounder(ib.team, b, tried); }
  if (!who || who === was) { F.t = F.tb = simTime; return; }
  bindFor(who);
  Object.assign(def, { jumpAt: -1, pokeT: 0, pokeCd: 0, shotStart: -1, blockDone: true, ghost: false, guarding: 'you' });
  if (ctl.state !== 'free') setState('free', 'fail-safe: the ball is still on the floor');
  ctl.cooldown = 0; ctl.buffer = null; ctl.incoming = null; mate.cooldown = 0;
  ib.who = who.name; ib.fs = { id: who.id, ref: 0, best: Infinity, t: simTime, tb: simTime, tried };
  log('FAILSAFE', was.name + ' has got no nearer the ball for ' + P.takerStuck + ' s (' + d.toFixed(2) + ' m): ' + who.name + ' takes over');
}
function rulesPlaceYou(at, H, kind, keep) {
  const yaw = Math.atan2(H.x - at.x, H.z - at.z), y = playerBody.translation().y;
  playerBody.setTranslation({ x: at.x, y, z: at.z }, true); playerBody.setNextKinematicTranslation({ x: at.x, y, z: at.z });
  Object.assign(pl, { vx: 0, vz: 0, vy: Math.min(0, pl.vy), yaw }); if (P.roleSpeedKeep > 0) pl.rp = def.rp = null;   // M107: placed, so out of any plant he was in
  if (typeof statsShotDrop === 'function') statsShotDrop('dropped at a restart: ' + kind.toLowerCase());   // M42: the record ends a shot still in the air as the box counts it (a missed attempt)
  track = null; stickShot.held = false; stickShot.flick = null; stickShot.t0 = null; ctl.buffer = null; ctl.incoming = null;
  const h = plAnchor('hold', { x: at.x, y, z: at.z }, yaw);
  ballBody.setTranslation(h, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  ctl.state = 'free'; setState('held', 'given the ball: ' + kind.toLowerCase());
  ctl.cooldown = 0; rules.holder = 'you'; rules.lastTouch = 'you';
  if (keep) { if (typeof snapPrev === 'function') snapPrev(); return; }   // M37: everyone else stays where they are
  if (P.mateOn) { const wx = H.x - H.s * 5, wz = at.z > 0 ? -5 : 5; Object.assign(mate, { x: wx, z: wz, px: wx, pz: wz, wx, wz, vx: 0, vz: 0, wait: 1, receiving: false, plan: null, callT: -1, cooldown: 0.5 }); }
  if (twoOn() && CTX.help) {   // 2v2: the help defender starts between the teammate and the basket
    const hx = mate.x + (H.x - mate.x) * 0.25, hz = mate.z + (H.z - mate.z) * 0.25;
    Object.assign(CTX.help.h, { x: hx, z: hz, px: hx, pz: hz, vx: 0, vz: 0, yaw: Math.atan2(at.x - hx, at.z - hz) });
    CTX.help.body.setTranslation({ x: hx, y: FEET, z: hz }, true);
  }
  if (def.on) defSetOn(true, true);
  if (typeof newsPlaced === 'function') newsPlaced();   // round 3 (placeSee): what the bots saw before this is another floor
  if (typeof snapPrev === 'function') snapPrev();
}

// Who controls the ball now: you, the teammate, or nobody.
const rulesHolder = () => ctl.state === 'held' || ctl.state === 'dribble' ? 'you' : ctl.state === 'mate' ? 'mate' : null;

// A team took control of a live ball.
function rulesGained(who) {
  const team = teamOf(who), b = rules.box[team];
  if (rules.inbound) { const ib = rules.inbound;   // M71
    if (ib.stage === 'fetch' && who === 'you' && team === ib.team) { ib.stage = 'hold'; ib.holdT = simTime; rulesSay(cap(whoName('you')) + ' has the throw-in, ' + (simTime - ib.t).toFixed(2) + ' s after the ball went dead: 5 s to pass it in'); return; }
    rules.inbound = null; rulesSay('Throw-in touched in by ' + whoName(who) + (team === ib.team ? '' : ' (intercepted)') + ', ' + (simTime - ib.t).toFixed(2) + ' s after the ball went dead. Clocks start.');
  }
  if (rules.afterMake) { const m = rules.afterMake; rules.afterMake = null;   // M51: the team scored on has the ball: the shot clock starts
    rulesSay((who === 'you' ? cap(whoName('you')) : who === 'mate' ? 'The teammate' : cap(whoName(who))) + ' took the ball after the made basket, ' + (simTime - m.t).toFixed(2) + ' s after it went through. Shot clock ' + (P.shotClock > 0 ? 'starts' : 'off') + '.'); }
  if (team === rules.poss) {
    if (rules.reb) {
      b.oreb++; rules.reb = false; statsCredit(who, 'oreb');
      const was = rules.shot;
      if (rules.rimSinceControl && P.shotClock > 0) rules.shot = Math.max(rules.shot, Math.min(P.shotClock, P.shotClockOreb));
      rulesSay('Offensive rebound, ' + (who === 'you' ? 'you' : who === 'mate' ? 'the teammate' : who) + '. Shot clock ' + (P.shotClock > 0 ? was.toFixed(1) + ' -> ' + rules.shot.toFixed(1) : 'off'));
    }
    rules.rimSinceControl = false; rules.shotRunning = true;
    return;
  }
  // change of possession on a live ball
  const lost = rules.poss, wasReb = rules.reb;
  if (wasReb) { b.dreb++; statsCredit(who, 'dreb'); rulesSay('Defensive rebound, ' + TEAM_NAME[team].toLowerCase() + '.', 'Defensive rebound'); }
  else { b.stl++; rules.box[lost].tov++; rules.box[lost].tovSteal++; statsCredit(who, 'stl'); statsCredit(rules.holder === 'mate' ? 'mate' : 'you', 'tov'); rulesSay('Steal by ' + TEAM_NAME[team].toLowerCase() + ' (' + TEAM_NAME[lost].toLowerCase() + ' last had it).', 'Steal'); }
  rules.reb = false; rules.rimSinceControl = false;
  // a team that can't attack (no bot for it): play stops and it restarts with the ball (half court: a check at the top,
  // so the clear is done). The defender holds the ball until then.
  if (!teamCanPlay(team)) { if (who === 'def') rules.defHas = true; return rulesDead(team, wasReb ? 'a defensive rebound' : 'a steal', null); }
  rules.poss = team; b.poss++; statsPoss(team, wasReb ? 'a defensive rebound' : 'a steal'); rules.shot = P.shotClock; rules.shotRunning = true;
  if (rules.mode === 'half') { rules.cleared = false; rulesSay(TEAM_NAME[team] + ' must clear the ball behind the arc before scoring'); }
  if (who === 'def' || who === 'help') rulesTakeOver(team, wasReb ? 'defensive rebound' : 'steal', who === 'help' ? CTX.help : CTX.dfn);
}
// The defender won the ball on a live ball: play goes on. Its player now has the ball and attacks, and the player who
// lost it defends, each on their own body, from where they are.
function rulesTakeOver(team, why, by) {
  rolesSwap(team, false, by);
  const p = playerBody.translation();
  Object.assign(def, { hist: [{ t: simTime, x: p.x, z: p.z, who: 'you', bh: null }], jumpAt: -1, pokeT: 0, pokeCd: 0, shotStart: -1, blockDone: true, ghost: false, stance: 'square', plantT: 0, guarding: 'you' });
  ctl.state = 'free'; setState('held', why + ', play on');
  ctl.cooldown = 0; ctl.buffer = null; ctl.incoming = null;
  rules.holder = 'you'; rules.lastTouch = 'you';
}

// The defender secures a loose ball within its reach (rules on only). It cannot carry it yet, so this ends the play.
function rulesDefSecure() {
  if (passLeaving()) return false;                                                 // a pass just leaving the passer's hands
  if (reachCanSecure('def')) { log('REACH', 'The defender ' + reachSecured('def')); return true; }   // the hands went up and got it (src/reach.js)
  if (!def.on || !def.grounded || def.ghost || ctl.state !== 'free' || mouse.drag) return false;
  if (track && track.kind === 'shot' && !track.rim && !track.board) return false;   // a shot on its way up: only a block can touch it
  if (simTime - (def.touchT ?? -1e9) < P.defSecureDelay) return false;            // just deflected it: not in its hands yet
  const t = defBody.translation(), b = ballBody.translation();
  const d = Math.hypot(b.x - t.x, b.z - t.z), hgt = b.y - (t.y - FEET);
  const got = d <= P.defSecureReach && hgt > 0 && hgt < defReach();
  if (got) reaches.def = null;
  return got;
}
// Where the defender goes for a loose ball (rules on): a missed shot off the rim or board, a poke, a stray pass.
// With look-ahead on (src/intercept.js) it goes only for a ball it can reach before the ball is dead and before an opponent
// can: `bot` is the Bot whose anticipation sets how well it judges that (none: the scripted defender, which judges it exactly).
const defIcSt = {};
function rulesDefChase(bot) {
  const rd = !def.ghost ? passReadGo(CTX.dfn) : null; if (rd) return rd;   // P2 (passRead, src/passread.js): a pass read from the passer's wind-up
  if (!passSeen(CTX.dfn)) return null;   // P2: a pass in the air he has not seen yet
  if (!rules.on || rules.phase !== 'live' || ctl.state !== 'free' || mouse.drag || def.ghost || rulesMakeKeepOff('def') || !looseSeen(CTX.dfn)) return null;
  if (track && track.kind === 'shot' && !track.rim && !track.board) return null;
  if (P.interceptOn > 0) {
    const look = bot ? bot.look('def') : (A => icChase(defIcSt, A.me, A.foes, A.mates, 100, 0.12))(icBodies('def'));
    if (!bot && !look.reading && look.go !== defIcSt.said) { defIcSt.said = look.go; log('DEFEND', 'Loose ball: ' + (look.go ? 'goes for it' + (look.mine ? ', there in ' + look.mine.t.toFixed(2) + ' s' : '') : 'lets it go: ' + look.why)); }
    if (!look.go) return null;
  }
  const b = ballBody.translation(), v = ballBody.linvel();
  return { x: b.x + v.x * 0.25, z: b.z + v.z * 0.25 };
}

const isOut = (x, z, pad) => Math.abs(x) > COURT_X - pad || Math.abs(z) > COURT_Z - pad || (rules.mode === 'half' && x < pad);

// Called at the end of every physics step (src/loop.js).
function stepRules(dt) {
  if (!rules.on) return;
  rules.hudT += dt; if (rules.hudT >= 0.1) { rules.hudT = 0; rulesHud(); }
  if (rules.phase === 'over') return;
  if (rules.phase === 'ft') return stepFreeThrows();
  if (rules.phase === 'dead') {
    if (rules.defHas) {                              // the defender holds the ball until play restarts
      const t = defBody.translation(), h = anchorWorld('hold', { x: t.x, y: t.y, z: t.z }, def.yaw);
      ballBody.setGravityScale(0, true); ballBody.setTranslation(h, true); ballBody.setLinvel({ x: def.vx, y: 0, z: def.vz }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
    if (rules.restart.clockRuns) {                   // M41: the game clock runs through the pause after a made field goal
      rules.game -= dt;
      if (rules.game <= 0) { rules.game = 0; rules.restart = null; return rulesFinal(); }
    }
    if (simTime >= rules.restart.at) { const r = rules.restart; rules.restart = null; if (rules.game <= 0) return rulesFinal(); rulesGive(r.team, r.why, r.spot, r.made); }
    return;
  }
  stepTakerFailsafe();   // M92
  // a shooting foul whose shot never got away (lost before the release): the free throws for a missed shot
  if (rules.foulShot && !track && !pl.finGather && !(ctl.pending && ctl.pending.kind === 'shot') && simTime - rules.foulShot.t > 0.05) return rulesShootingFts(rules.foulShot.three ? 3 : 2, 'a shooting foul (the shot never got away)');
  // CLOCKS
  if (!(rules.afterMake && rules.afterMake.gameStops) && !(rules.inbound && !(rules.inbound.endLine && !rules.inbound.gameStops))) rules.game -= dt;   // M81: after a make the game clock runs as M41   // M71: stopped until the throw-in is touched inside   // M51: stopped until the ball is taken after a make in the last 2:00 (or with clockOnMakes off)
  if (P.shotClock > 0 && rules.shotRunning) rules.shot -= dt;
  if (track && track.rim && rules.shotRunning && track.kind === 'shot') { rules.shotRunning = false; rules.rimSinceControl = true; }   // shot clock stops once a shot hits the rim
  const shotUp = track && track.kind === 'shot';
  if (P.shotClock > 0 && rules.shot <= 0 && rules.shotRunning && !rules.horn) {
    rules.shot = 0;
    if (shotUp) { rules.horn = true; rulesSay('Shot clock horn with the shot in the air: it has to hit the rim'); }
    else return rulesViolation('shot clock', P.shotClock + ' s without a shot that hit the rim');
  }
  if (rules.game <= 0) {
    rules.game = 0;
    if (shotUp) { if (!rules.gameHorn) { rules.gameHorn = true; rulesSay('Game clock horn with the shot in the air: it counts if it goes in'); } }
    else { rules.gameHorn = false; return rulesFinal(); }
  }
  // OUT OF BOUNDS: the ball touching the floor on or past a line or the wall, or the ball handler on a line. The lines
  // are on the floor, not walls in the air: a player in the air is where they last touched the floor (their take-off
  // spot) until they land, so a jump from inbounds can save a ball over the line by letting it go before the landing
  const b = ballBody.translation(), r = P.ballRadius, holder = rulesHolder();
  const inbOut = rules.inbound && rules.inbound.stage !== 'pass';   // M71: the throw-in's ball and its thrower are outside the line until the pass
  if (inbOut) {   // no out-of-bounds while the throw-in is taken; until the inbounder has it the dead ball stays at the spot (an official holds it: a body
    // that runs into it does not knock it behind the basket support, where the inbounder could not get to it: 5v5 seed 4, 449 s)
    if (rules.inbound.stage === 'fetch' && ctl.state === 'free' && !rules.inbound.endLine) { const q = rules.inbound.spot; ballBody.setTranslation({ x: q.x, y: P.ballRadius, z: q.z }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true); }
  }
  else if (holder) {
    const p = holder === 'you' ? playerBody.translation() : { x: mate.x, z: mate.z };
    const air = holder === 'you' && !pl.grounded, at = air ? pl.takeoffPos : p;
    if (at && isOut(at.x, at.z, 0.12)) {
      const team = teamOf(holder);
      rules.box[team].tov++; rules.box[team].tovOut++; statsCredit(holder, 'tov');
      rulesSay((holder === 'you' ? 'You' : 'The teammate') + (air ? ' took off from out of bounds at ' : ' stepped out of bounds with the ball at ') + at.x.toFixed(2) + ', ' + at.z.toFixed(2) + (rules.mode === 'half' && at.x < 0.12 ? ' (the half-court line)' : '') + '. Ball to ' + TEAM_NAME[other(team)].toLowerCase() + '.', 'Out of bounds');
      return rulesRestart(other(team), 'out of bounds', { x: at.x, z: at.z });
    }
  } else if (!mouse.drag && !(track && track.kind === 'test')) {
    const onFloor = b.y - r < 0.03, wall = Math.abs(b.x) > WALL_X - r - 0.03 || Math.abs(b.z) > WALL_Z - r - 0.03;
    if ((onFloor && isOut(b.x, b.z, 0.025)) || wall) {
      if (rules.afterMake) { const m = rules.afterMake; rulesSay('Ball out of bounds at ' + b.x.toFixed(2) + ', ' + b.z.toFixed(2) + ' before ' + TEAM_NAME[m.team].toLowerCase() + ' took it after the made basket: their ball, inbound there'); return rulesDead(m.team, 'the made basket (out before it was taken)', { x: b.x, z: b.z }); }   // M51
      const touched = rules.lastTouch || (rules.poss === roles.pl ? 'you' : 'def'), team = teamOf(touched);
      if (track) { endShot(false, 'out of bounds'); if (rules.phase !== 'live') return; }
      // a missed shot that goes out is a team rebound for the other side, not a turnover
      if (team === rules.poss && !rules.reb) { rules.box[team].tov++; rules.box[team].tovOut++; statsCredit(rules.lastBy || touched, 'tov'); }   // lastBy (M91): the man himself, when he touched it at a spot
      rulesSay('Ball out of bounds at ' + b.x.toFixed(2) + ', ' + b.z.toFixed(2) + (wall ? ' (hit the wall)' : rules.mode === 'half' && b.x < 0.025 ? ' (past the half-court line)' : '') + ', last touched by ' + (touched === 'you' ? 'you' : touched === 'mate' ? 'the teammate' : 'the defender') + '. Ball to ' + TEAM_NAME[other(team)].toLowerCase() + '.', 'Out of bounds');
      return rulesRestart(other(team), 'out of bounds', { x: b.x, z: b.z });
    }
  }
  // CONTROL: who has the ball now
  if (holder && holder !== rules.holder) rulesGained(holder);
  rules.holder = holder;
  if (!holder && !looseOn() && fiveTake()) return;   // M91: 5v5, a man at a spot has it (an attacker: he is the handler now; a defender is the helper from here on and secures it on the next line)
  if (!holder && !looseOn() && !rulesMakeKeepOff('help') && helpSecure()) {   // 2v2: the off-ball defender's hands on a loose ball (src/help.js)
    rulesTouch('help');
    rulesSay(CTX.help.name + ' secured the loose ball ' + (b.y).toFixed(2) + ' m high');
    if (track) { endShot(false, 'rebounded by ' + CTX.help.name); if (rules.phase !== 'live') return; }
    rulesGained('help');
    return;
  }
  if (!holder && !looseOn() && !rulesMakeKeepOff('def') && rulesDefSecure()) {
    rulesTouch('def');
    rulesSay(cap(whoName('def')) + ' secured the loose ball ' + (b.y).toFixed(2) + ' m high');
    if (track) { endShot(false, 'rebounded by the defender'); if (rules.phase !== 'live') return; }
    rulesGained('def');
    return;
  }
  // M71: THE THROW-IN. Holding it outside: 5 s to pass it in (no dribble, src/handling.js); 1v1 (nobody to pass to): in play when the
  // inbounder steps onto the court with it. Once it leaves the thrower's hands it is a pass; the first touch inside ends the throw-in.
  if (rules.inbound) {
    const ib = rules.inbound;
    if (ib.stage === 'hold') {
      const p = playerBody.translation();
      if (ib.endLine && !ib.wasOut && holder === 'you' && Math.abs(p.x) > COURT_X + 0.15) { ib.wasOut = true; ib.outT = simTime; rulesSay(cap(whoName('you')) + ' is behind the end line with the ball, ' + (simTime - ib.holdT).toFixed(2) + ' s after taking it'); }   // M81
      if (P.liveRestarts > 0 && holder === 'you' && twoOn() && (!ib.endLine || ib.wasOut) && !rulesYouOut(0)) { rules.inbound = null; return rulesViolation('throw-in', 'stepped onto the court holding the throw-in at ' + p.x.toFixed(2) + ', ' + p.z.toFixed(2)); }   // M80: his centre over the line: the front foot is on the court
      if (holder === 'you') { rules.lastTouch = 'you'; if (ctl.state === 'dribble') ib.dribbled = true; }   // M88: in his hands he is the last to touch it (a throw-in out untouched is the other team's ball); a body it hits as it leaves them is after him
      if (holder !== 'you') { ib.stage = 'pass'; ib.passT = simTime;
        rulesSay('Throw-in pass, ' + (simTime - ib.t).toFixed(2) + ' s after the ball went dead (' + (simTime - ib.holdT).toFixed(2) + ' s held)'); }
      else if (!twoOn() && !isOut(p.x, p.z, 0.12) && (!(P.liveRestarts > 0) || (ib.dribbled && (!ib.endLine || ib.wasOut)))) { rules.inbound = null;   // M80: 1v1, in play once on the court and he has dribbled (M88: also if that dribble has ended: he plays on as with any dead dribble)
        rules.shotRunning = true; rulesSay('Throw-in: ' + cap(whoName('you')) + ' stepped onto the court with it (1v1). Clocks start.'); }
      else if (simTime - ib.holdT >= 5) { rules.inbound = null; return rulesViolation('5 seconds (throw-in)', 'held the throw-in 5 s without passing it in'); }
    }
    if (rules.inbound) return;   // no held count while the throw-in is taken
  }
  // HELD (holdCount 'held', M36, CJ 17 Dec: "make it if you hold it pivoted for 5 seconds, dead ball"): while a player holds the ball
  // the count runs whatever the distance to the defender; a pivot, a fake or the defender moving does not reset it, only the ball
  // leaving the hands (a dribble, pass, shot or loose ball) or the other team getting it. In the air or winding up it waits.
  if (P.holdCount === 'held') {
    const held = holder === 'you' ? ctl.state === 'held' : holder === 'mate';
    if (P.closeGuard > 0 && held) {
      const who = holder + ':' + roles.pl;
      if (rules.holdWho !== who) { rules.holdWho = who; rules.closeT = 0; }
      if (holder === 'you' ? !ctl.pending && pl.grounded : !mate.receiving) {
        const p = holder === 'you' ? playerBody.translation() : { x: mate.x, z: mate.z }, t = defBody.translation(), d = def.on ? Math.hypot(p.x - t.x, p.z - t.z) : -1;
        if (rules.closeT === 0) log('RULES', 'Holding the ball: ' + P.closeGuard + ' s count starts, the defender ' + (d < 0 ? 'off' : d.toFixed(2) + ' m away') + (ctl.dead ? ' (dead ball)' : ''));
        rules.closeT += dt;
        if (rules.closeT >= P.closeGuard) {
          const secs = rules.closeT; rules.closeT = 0; rules.holdWho = null;
          return rulesViolation('5 seconds', 'held the ball ' + secs.toFixed(3) + ' s without dribbling, passing or shooting, the defender ' + (d < 0 ? 'off' : d.toFixed(2) + ' m away'));
        }
      }
    } else { rules.closeT = 0; rules.holdWho = null; }
  } else
  // CLOSELY GUARDED: holding the ball (not dribbling) with the defender within closeGuardDist for closeGuard s
  if (P.closeGuard > 0 && holder === 'you' && ctl.state === 'held' && !ctl.pending && def.on && pl.grounded) {
    const p = playerBody.translation(), t = defBody.translation(), d = Math.hypot(p.x - t.x, p.z - t.z);
    if (d <= P.closeGuardDist) {
      if (rules.closeT === 0) log('RULES', 'Closely guarded: the defender is ' + d.toFixed(2) + ' m away, ' + P.closeGuard + ' s count starts' + (ctl.dead ? ' (dead ball)' : ''));
      rules.closeT += dt;
      if (rules.closeT >= P.closeGuard) { rules.closeT = 0; return rulesViolation('5 seconds', 'held the ball ' + P.closeGuard + ' s closely guarded, the defender within ' + P.closeGuardDist + ' m'); }
    } else rules.closeT = 0;
  } else rules.closeT = 0;
  // HALF COURT: after taking the ball over on a live ball, the new offence clears it behind the arc
  if (rules.mode === 'half' && !rules.cleared && holder) {
    const p = holder === 'you' ? playerBody.translation() : { x: mate.x, z: mate.z };
    if (isThreeSpot(p, HOOPS[0])) { rules.cleared = true; rulesSay('Ball cleared behind the arc'); }
  }
}

/* ============================================================
   FOULS AND FREE THROWS. The fouls themselves are judged from the
   physics in src/fouls.js; this is what the rules make of them.
   ============================================================ */
// Who is 'you' (the player on the ball handler's side of the matchup), 'mate' and 'def' (the one defending). Which
// player that is changes with the ball (roles), so fouls are counted on the player: 'you' for your team's player,
// 'def' for the defender's.
const foulKey = who => who === 'mate' ? 'mate' : teamOf(who) === 'home' ? 'you' : 'def';
const FOUL_NAME = { you: 'you', mate: 'the teammate', def: 'the defender' };
const whoName = who => FOUL_NAME[foulKey(who)];
const cap = s => s[0].toUpperCase() + s.slice(1);
// A foul: { by, on, kind, offensive, shooting, at } with by/on 'you' | 'mate' | 'def'.
function rulesFoul(f) {
  const team = teamOf(f.by), vt = teamOf(f.on);
  if (team === vt) { rulesSay(cap(whoName(f.by)) + ' and ' + whoName(f.on) + ' are on the same team: no ' + f.kind + ' foul called'); return; }
  const key = foulKey(f.by), b = rules.box[team], n = rules.pf[key] = (rules.pf[key] || 0) + 1;
  b.pf++; if (f.offensive) b.pfOff++; statsCredit(f.man || f.by, 'pf');
  const bonus = !f.offensive && P.bonusFouls > 0 && b.pf >= P.bonusFouls;
  const label = f.kind === 'charge' ? 'Charge' : f.kind === 'offensive' ? 'Offensive foul' : cap(f.kind) + ' foul';
  rulesSay(label + ' on ' + whoName(f.by) + (f.offensive ? '' : ' (fouled: ' + whoName(f.on) + ')') + ': personal foul ' + n + ', team fouls ' + b.pf + (bonus ? ' (in the bonus)' : '') + '.', label);
  if (P.foulOut > 0 && n >= P.foulOut) {
    b.foulOuts++; rules.pf[key] = 0;
    rulesSay(cap(whoName(f.by)) + ' fouled out with ' + n + ' fouls. A substitute with the same build comes on.', cap(whoName(f.by)) + ' fouled out');
  }
  const spot = rules.mode === 'half' ? 'check' : f.at;
  if (f.offensive) { b.tov++; b.tovFoul++; return rulesRestart(vt, 'an offensive foul', spot); }
  if (f.loose) { const lb = P.bonusFouls > 0 && b.pf >= P.bonusFouls; return lb ? rulesFreeThrows(vt, f.on, 2, 'a loose ball foul in the bonus') : rulesRestart(vt, 'a loose ball foul', spot); }
  if (f.shooting) {   // the shot goes on: it counts if it goes in (an and-one), and the free throws come once it is decided
    const three = isThreeSpot(shotFeet(), attacks(vt));
    rules.foulShot = { by: f.by, on: f.on, three, t: simTime };
    rulesSay('Fouled in the act of shooting ' + (three ? 'a three' : 'a two') + ': the shot counts if it goes in');
    return;
  }
  if (bonus) return rulesFreeThrows(vt, f.on, 2, 'a ' + f.kind + ' foul in the bonus');
  return rulesRestart(vt, 'a ' + f.kind + ' foul', spot);
}
function rulesShootingFts(n, why) { const fs = rules.foulShot; rules.foulShot = null; return rulesFreeThrows(teamOf(fs.on), fs.on, n, why); }
// Free throws for `team`: the ball is dead, then the shooter goes to the line (src/fouls.js ftSetup).
function rulesFreeThrows(team, who, n, why) {
  // a team that can't carry the ball (the defender's, with the teammate on or the opponent bot off) can't shoot them
  // either: skip them like its possessions, and the ball goes back with the restart that possession would end in
  if (!teamCanPlay(team)) { rulesSay(TEAM_NAME[team] + ': ' + n + ' free throw' + (n > 1 ? 's' : '') + ' for ' + why + ', skipped (nobody to shoot them).'); return rulesDead(team, why, null); }
  rules.phase = 'ft'; rules.horn = false; rules.foulShot = null; rules.poss = team; rules.inbound = null;
  rules.ft = { team, who, total: n, left: n, made: 0, why, live: false };
  rules.restart = { at: simTime + P.deadBall, ft: true };
  ctl.cooldown = Math.max(ctl.cooldown, P.deadBall + 0.2); mate.cooldown = Math.max(mate.cooldown, P.deadBall + 0.2);
  rulesSay(TEAM_NAME[team] + ': ' + n + ' free throw' + (n > 1 ? 's' : '') + ' for ' + why + '.');
}
const rulesFtLock = () => rules.phase === 'ft';   // the shooter stays on the line, the others on the lane
function stepFreeThrows() {
  if (rules.restart && simTime >= rules.restart.at) { rules.restart = null; ftSetup(); }
  // the last free throw hits the rim: the ball is live for the rebound, everyone can go
  const F = rules.ft;
  if (F && F.left === 1 && track && track.rules && track.rules.ft && (track.rim || track.board) && !F.live) {
    F.live = true; rules.phase = 'live'; rules.reb = true; rules.rimSinceControl = true; rules.holder = null;
    rules.shot = P.shotClock; rules.shotRunning = true;
    rulesSay('Last free throw off the rim: the ball is live');
  }
}
// A free throw was decided (src/scoring.js through rulesShotEnd).
function rulesFtEnd(t, made) {
  const F = rules.ft; if (!F) return;
  const b = rules.box[F.team], n = F.total - F.left + 1; F.left--;
  if (made) { b.ftm++; b.pts++; F.made++; }
  rulesSay('Free throw ' + n + ' of ' + F.total + ' ' + (made ? 'good: +1. ' + scoreText() : 'missed' + (t.rim || t.board ? '' : ', it missed the rim')), made ? '+1  ' + rules.box.home.pts + ' : ' + rules.box.away.pts : 'Missed free throw');
  if (F.left > 0) { rules.phase = 'ft'; rules.restart = { at: simTime + P.deadBall, ft: true }; ctl.cooldown = Math.max(ctl.cooldown, P.deadBall + 0.2); return; }
  rules.ft = null;
  const H = attacks(F.team);
  if (made && P.liveAfterMake > 0 && rules.mode === 'full' && teamCanPlay(other(F.team))) { rules.phase = 'live'; return rulesLiveMake(other(F.team), 'the made free throw'); }   // M51
  if (made) { rules.phase = 'live'; return rulesDead(other(F.team), 'the made free throw', rules.mode === 'half' ? 'check' : { x: H.x - H.s * 0.9, z: 1.2 }, true); }
  if (!F.live) { rules.phase = 'live'; return rulesDead(other(F.team), 'a last free throw that missed the rim', rules.mode === 'half' ? 'check' : { x: H.x - H.s * 0.9, z: 1.2 }); }
  // missed off the rim: already live, a rebound like any missed shot
}

function rulesFinal() {
  rules.phase = 'over'; rules.restart = null;
  if (roles.pl !== 'home') rolesSwap('home');
  const h = rules.box.home, a = rules.box.away;
  rulesSay('Final: ' + scoreText() + '. You: ' + h.fgm + '/' + h.fga + ' shooting, ' + h.tpm + '/' + h.tpa + ' from three, ' + h.oreb + ' offensive rebounds, ' + h.tov + ' turnovers in ' + h.poss + ' possessions (' + (h.pts / Math.max(1, h.poss)).toFixed(2) + ' points each), ' + h.ftm + '/' + h.fta + ' free throws. Fouls: you ' + h.pf + ', defender ' + a.pf + '.', 'Final ' + h.pts + ' : ' + a.pts);
  rulesHud(true);
  statsGameOver();   // the browser keeps the game for the Stats screen (src/stats.js)
}

// The scoreboard at the top of the screen.
function rulesHud(force) {
  const el = $('board'); if (!el) return;
  if (!rules.on) { el.style.display = 'none'; return; }
  el.style.display = 'flex';
  const sc = P.shotClock > 0 ? Math.ceil(Math.max(0, rules.shot) - 1e-9) : '';
  el.innerHTML = '<b class="' + (rules.poss === 'home' ? 'p' : '') + '">' + TEAM_NAME.home + ' ' + rules.box.home.pts + '</b><span>-</span><b class="' + (rules.poss === 'away' ? 'p' : '') + '">' + rules.box.away.pts + ' ' + TEAM_NAME.away + '</b>' +
    '<i class="fl">fouls ' + rules.box.home.pf + '-' + rules.box.away.pf + (P.bonusFouls > 0 && rules.box[other(rules.poss)].pf >= P.bonusFouls ? ' · bonus' : '') + '</i>' +
    (rules.phase === 'live' && ctl.state === 'held' && (ctl.dead || rules.closeT > 0) ? '<i class="dd">' + (ctl.dead ? 'dead ball' : 'held') + (rules.closeT > 0 ? ' ' + Math.ceil(Math.max(0, P.closeGuard - rules.closeT)) : '') + '</i>' : '') +
    (rules.phase === 'ft' && rules.ft ? '<i class="ft">FT ' + Math.min(rules.ft.total, rules.ft.total - rules.ft.left + 1) + '/' + rules.ft.total + '</i>' : '') +
    (rules.phase === 'over' ? '<i>Final</i>' : '<i>' + clockText(rules.game) + '</i>' + (P.shotClock > 0 ? '<i class="sc' + (sc <= 5 ? ' low' : '') + '">' + (rules.shotRunning ? sc : '·') + '</i>' : ''));
}
