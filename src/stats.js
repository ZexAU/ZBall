// stats.js: game stats (issue #126). Every game, in the browser and in the headless sim, is recorded in one shape (a
// "game record", schema below) so the dashboard (src/statsdash.js: the game menu's Stats screen and `npm run stats`)
// can chart, filter and compare them all. It only watches: it reads the game's state at a few moments (a shot leaves
// the hand, a shot ends, a possession starts, the final horn), never draws a random number and never logs, so it
// changes nothing about how a game plays (npm run check proves it).
//
// THE RECORD (STATS_VERSION 1). Plain JSON:
//   v, id, source ('browser' | 'watch' | 'online' | 'sim' | 'drill' | 'tune' | 'iq-study' | ...), at (ISO time),
//   run (the batch it belongs to, set by the tool that played it), seed, mode ('half' | 'full' | 'drill'),
//   minutes (game clock), secs (game time played), final { home, away }, winner ('home' | 'away' | 'tie'),
//   teams.home / teams.away: { name, ctrl ('pad' | 'bot' | 'remote' | 'script' | 'ai'),
//     players [{ id, name, ctrl, iq, style, profile, decisions, box { pts, fga, fgm, tpa, tpm, fta, ftm, oreb, dreb,
//     stl, blk (blocks), poke (dribbles poked loose, whoever got the ball), tov, pf } }] (everyone on the floor: two a team in 2v2),
//     build (a PLAYER_PRESETS key or 'custom'), overall, ratings { height, wingspan, weight, strength, close, mid,
//     three, free, dunk, speed, jump, accel }, defBuild, block, perim, iq (0-100 or null), iqLevel, style, profile,
//     decisions (a bot's choices this game: { shoot, drive, attack, pass, reset, 'plan three', ... }, else null),
//     box (the rules' box score, src/rules.js blankBox: pts, poss, fga, fgm, tpa, tpm, fta, ftm, oreb, dreb, stl,
//     tov (tovSteal, tovOut, tovClock, tovViol), pf, pfOff, andOne, foulOuts, ...) },
//   shots: one array per shot, columns in STATS_SHOT_COLS (x, y: metres from the hoop, x to the shooter's right
//     looking at the basket, y out from the basket; zone; contest 0-1; meter 'green' | 'early' | 'late' | 'none';
//     chance: the shot model's make chance; clock / game: shot and game clock at the release; fga: the box counted an attempt,
//     contestBy, blockBy (M126): the id of the defender whose contest the shot took (null: nobody's) and of the one who blocked it,
//     fouled: a shooting foul on the miss, noBasket: a make the box did not count (M42, docs/stats.md "Counting field goals")),
//   poss: one array per possession, columns in STATS_POSS_COLS (who had it, when it started, how, the score then),
//   tags: anything the tool that played it adds (tuner generation, profile, candidate, ...).
// The team fields (build, ratings, iq, ...) describe the team's first player; shots carry the shooter's player id.
'use strict';

const STATS_VERSION = 1;
const STATS_SHOT_COLS = ['t', 'team', 'player', 'kind', 'x', 'y', 'd', 'zone', 'three', 'contest', 'defDist', 'meter', 'meterAt', 'chance', 'made', 'how', 'clock', 'game', 'fga', 'fouled', 'noBasket', 'contestBy', 'blockBy'];   // fga, fouled, noBasket: M42 (older files lack them: docs/stats.md)
const STATS_POSS_COLS = ['team', 't', 'game', 'how', 'home', 'away', 'skipped'];
const STATS_KEY = 'zball.stats.v1';       // localStorage: the browser's saved games
const STATS_KEEP = 300;                   // games kept in the browser (export to keep more)
const STATS = { persist: true, cur: null, all: [], shots: [], poss: [], pbox: {}, meter: null, gameT0: 0, saved: 0, seq: 0, lastRecord: null };

// The zone a shot was taken from, by the shooter's feet (the same split as the sim's readout, sim/match.js).
function statsZone(d, dz, three) { return three ? (dz >= 6.0 ? 'corner3' : 'three') : d < 3 ? 'close' : d < 5 ? 'mid' : 'long2'; }

// From src/shooting.js gradeMeter: the meter grade the next shot leaves with.
function statsMeter(m) { STATS.meter = typeof nextShot !== 'undefined' && nextShot && nextShot.meter ? { result: nextShot.meter.result, m } : null; }

// From src/scoring.js startShotTrack: a shot left the hand. Every field is read, nothing changed.
function statsShotStart(from, aim, kind) {
  if (kind !== 'shot') { STATS.cur = null; return; }
  const feet = shotFeet(), H = goalFor(feet.x), rr = shotRangeRating(pl, feet, H), d = defBody.translation(), s = H.s > 0 ? 1 : -1;
  const lr = ctl.lastRelease, fin = lr && lr.finish && Math.abs(lr.t - simTime) < 1e-9 ? lr.finish : null;
  const ft = !!(rules.on && rules.phase === 'ft');
  const team = CTX.att ? CTX.att.team : 'home';
  const dz = Math.abs(feet.z - H.z), three = rr.three;
  STATS.cur = {
    t: simTime, team, player: CTX.att ? CTX.att.id : 'home1',
    kind: ft ? 'ft' : fin ? fin : pl.grounded ? 'set' : 'jumper',
    x: -(feet.z - H.z) * s, y: (H.x - feet.x) * s,                    // the shooter's right is +x, out from the basket is +y
    ft, d: rr.d, dz, three, range: rr.range, rating: rr.rating, release: from.y,
    zone: ft ? 'ft' : statsZone(rr.d, dz, three),
    contest: shotContest, contestBy: shotContest > 0 ? HANDS.cBy : null, blockBy: null, defDist: def.on ? Math.hypot(d.x - feet.x, d.z - feet.z) : null,
    meter: STATS.meter ? STATS.meter.result : 'none', meterAt: STATS.meter ? STATS.meter.m : null,
    chance: aim && aim.chance, planned: aim && aim.planned,
    p: aim && aim.chance != null ? aim.chance : fin && typeof shotCall !== 'undefined' && shotCall ? shotCall.p : null,   // the make chance, finishes too (the sim's chance stays as it was); none for a dunk the physics decides (M116)
    clock: rules.on ? rules.shot : null, game: rules.on ? rules.game : null,
    fga: !!(typeof track !== 'undefined' && track && track.rules && !track.rules.ft),   // the box counted a field-goal attempt (rulesShotStart runs first); a foul on the miss takes it back (statsShotEnd)
    fouled: false, noBasket: false,
    fgm0: rules.on && rules.box ? rules.box.home.fgm + rules.box.away.fgm : 0,   // to see whether the box counts the make (statsShotEnd)
  };
  STATS.meter = null;
}
// From src/scoring.js endShot: how it ended.
function statsShotEnd(made, why) {
  const c = STATS.cur; STATS.cur = null; if (!c) return;
  c.made = !!made; c.how = why || (made ? 'make' : 'miss'); c.blocked = why === 'blocked'; c.flight = simTime - c.t;
  if (c.fouled) c.fga = false;                    // fouled on a miss: the box took the attempt back (src/rules.js rulesShotEnd)
  // a make the box did not count as a field goal made: not cleared (half court), the wrong hoop, or the ball already dead when it went in
  // (rulesShotEnd runs first and adds to fgm only for a counted make)
  if (c.made && c.fga && rules.on && rules.box && rules.box.home.fgm + rules.box.away.fgm === c.fgm0) c.noBasket = true;
  STATS.shots.push(c); STATS.all.push(c);
  if (STATS.shots.length > 2000) STATS.shots.shift();
  if (STATS.all.length > 20000 && !STATS.keepAll) STATS.all.splice(0, 10000);
}
// From src/rules.js: a possession started (rulesGive, or a live change of possession in rulesGained).
function statsPoss(team, how, skipped) {
  if (!rules.on) return;
  STATS.poss.push({ team, t: +simTime.toFixed(2), game: +rules.game.toFixed(1), how: String(how || ''), home: rules.box.home.pts, away: rules.box.away.pts, skipped: !!skipped });
  if (STATS.poss.length > 2000) STATS.poss.shift();
}
// From src/rules.js: a rebound, steal, turnover or foul by `who` ('you' the ball handler, 'mate' their teammate off
// the ball, 'def' the on-ball defender, 'help' the help defender), counted on the player in that role right now.
function statsCredit(who, key) {
  const p = who === 'you' ? CTX.att : who === 'mate' ? CTX.off : who === 'def' ? CTX.dfn : who === 'help' ? CTX.help : who && who.id ? who : null;
  if (!p) return;
  const b = STATS.pbox[p.id] || (STATS.pbox[p.id] = {});
  b[key] = (b[key] || 0) + 1;
}
// From src/defender.js (M126): p's hand blocked the shot in the air.
function statsBlock(p) { if (!p || !(track && track.kind === 'shot')) return; if (STATS.cur) STATS.cur.blockBy = p.id; statsCredit(p, 'blk'); }
// From src/rules.js: the shot in the air was fouled on a miss (no attempt counted) or its basket won't count.
function statsShotFlag(k) { if (STATS.cur) STATS.cur[k] = true; }
// From src/rules.js rulesPlaceYou: a restart took away a shot still in the air (the box keeps it as a missed attempt; endShot never
// runs for it). End it here so the record keeps it too, the way the box counts it. Nothing in the game reads this.
function statsShotDrop(why) { if (STATS.cur && typeof track !== 'undefined' && track && track.kind === 'shot') statsShotEnd(false, why); }
// A player's box score: shooting from their shots, the rest from statsCredit.
function statsPlayerBox(id) {
  const b = { pts: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, fta: 0, ftm: 0, oreb: 0, dreb: 0, stl: 0, blk: 0, poke: 0, tov: 0, pf: 0, ...(STATS.pbox[id] || {}) };
  for (const s of STATS.shots) {
    if (s.player !== id) continue;
    if (s.ft) { b.fta++; if (s.made) { b.ftm++; b.pts++; } continue; }
    if (s.fga === false || s.fouled) continue;
    b.fga++; if (s.three) b.tpa++;
    if (s.made && !s.noBasket) { b.fgm++; b.pts += s.three ? 3 : 2; if (s.three) b.tpm++; }
  }
  return b;
}
// From src/rules.js rulesStart: a new game.
function statsNewGame() {
  STATS.shots = []; STATS.poss = []; STATS.cur = null; STATS.gameT0 = simTime; STATS.pbox = {};
  if (typeof players !== 'undefined') for (const p of players) if (p.bot) p.bot.tally = {};   // each game's bot choices from zero
}

// The build a kit was made from: a PLAYER_PRESETS key whose shooting, finishing and athleticism match, else custom.
const STATS_BUILD_KEYS = ['rateClose', 'rateMid', 'rateThree', 'rateFree', 'rateDunk', 'jogSpeed', 'sprintSpeed', 'jumpSpeed', 'accel'];
const statsOverall = {};
function statsBuildOf(off) {
  if (typeof PLAYER_PRESETS === 'undefined' || !off) return 'custom';
  return Object.keys(PLAYER_PRESETS).find(k => STATS_BUILD_KEYS.every(n => off[n] === undefined || Math.abs(off[n] - PLAYER_PRESETS[k][n]) < 1e-6)) || 'custom';
}
function statsBuildOverall(k) {
  if (k in statsOverall) return statsOverall[k];
  try { return (statsOverall[k] = typeof presetOverall === 'function' && PLAYER_PRESETS[k] ? Math.round(presetOverall(k)) : null); } catch (e) { return (statsOverall[k] = null); }
}
// Everyone on the floor for `team`, each with who drives them, their bot (if one) and their own box score.
function statsPlayers(team) {
  if (typeof players === 'undefined') return [];
  return players.filter(p => p.team === team && (typeof playerOn !== 'function' || playerOn(p))).map(p => {
    const bot = p.ctrl === 'bot' ? p.bot : null, iq = bot && bot._iq ? bot._iq.overall : null;
    return { id: p.id, name: p.name, ctrl: p.ctrl, iq, style: bot ? bot.style : null, profile: bot ? bot.profile || 'hand' : null, decisions: bot ? { ...bot.tally } : null, box: rules.on ? statsPlayerBox(p.id) : null };
  });
}
const r2 = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v ?? null;
function statsTeam(p, team) {
  const kit = p && p.kit || { off: {}, def: {} }, has = o => o && Object.keys(o).length > 0;
  // no rules (free play, the sim's drill): nobody has a kit yet, so P holds your build and the defender's
  const off = has(kit.off) ? kit.off : team === 'home' ? pickKeys(OFF_KEYS) : {}, dk = has(kit.def) ? kit.def : team === 'away' ? pickKeys(DEF_KEYS) : {};
  const build = statsBuildOf(off), bot = p && p.bot, iq = bot && bot.iq ? bot.iq.overall : null;
  return {
    name: typeof TEAM_NAME !== 'undefined' ? TEAM_NAME[team] : team, ctrl: p ? p.ctrl : 'ai', players: statsPlayers(team),
    build, overall: build !== 'custom' ? statsBuildOverall(build) : null,
    ratings: { height: r2(off.plHeight), wingspan: r2(off.plWingspan), weight: r2(off.plWeight), strength: r2(off.rateStrength), close: r2(off.rateClose), mid: r2(off.rateMid), three: r2(off.rateThree),
      free: r2(off.rateFree), dunk: r2(off.rateDunk), speed: r2(off.sprintSpeed), jump: r2(off.jumpSpeed), accel: r2(off.accel) },
    defBuild: dk.defPreset || null, block: r2(dk.defBlock), perim: r2(dk.defPerim),
    iq, iqLevel: iq === null ? null : typeof iqLevelOf === 'function' ? iqLevelOf(iq) : null,
    style: bot ? bot.style : null, profile: bot ? bot.profile || 'hand' : null, decisions: bot && p.ctrl === 'bot' ? { ...bot.tally } : null,
    box: JSON.parse(JSON.stringify(rules.box[team] || {})),
  };
}
const statsRow = (o, cols) => cols.map(c => { const v = c === 'chance' && 'p' in o ? o.p : o[c]; return typeof v === 'number' ? Math.round(v * 1000) / 1000 : v === undefined ? null : v; });

// The record of the game so far (or a drill: mode 'drill', no box). meta overrides any field; meta.teams.home and
// meta.teams.away override fields of each team (the sim names its controllers this way).
function statsRecord(meta = {}) {
  const home = statsTeam(typeof H1 !== 'undefined' ? H1 : null, 'home'), away = statsTeam(typeof A1 !== 'undefined' ? A1 : null, 'away');
  const mt = meta.teams || {};
  Object.assign(home, mt.home || {}); Object.assign(away, mt.away || {});
  const h = rules.box.home.pts, a = rules.box.away.pts;
  const shots = rules.on ? STATS.shots : STATS.all;
  const rec = {
    v: STATS_VERSION, id: null, source: 'browser', at: null, run: null, seed: null,
    mode: rules.on ? rules.mode : 'drill', minutes: rules.on ? P.gameMinutes : null, secs: +(simTime - STATS.gameT0).toFixed(1),
    final: { home: h, away: a }, winner: h > a ? 'home' : a > h ? 'away' : 'tie',
    teams: { home, away },
    shotCols: STATS_SHOT_COLS, shots: shots.map(s => statsRow(s, STATS_SHOT_COLS)),
    possCols: STATS_POSS_COLS, poss: STATS.poss.map(p => statsRow(p, STATS_POSS_COLS)),
    tags: {},
  };
  for (const k in meta) if (k !== 'teams') rec[k] = meta[k];
  return rec;
}

/* ---------------- the browser's saved games (localStorage), export ---------------- */
function statsLoad() {
  try { const s = localStorage.getItem(STATS_KEY); const g = s ? JSON.parse(s) : []; return Array.isArray(g) ? g : []; } catch (e) { return STATS.mem || []; }
}
function statsSave(games) {
  STATS.mem = games;
  for (let keep = games.length; keep > 0; keep = Math.floor(keep * 0.7)) {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(games.slice(-keep))); return keep; } catch (e) { /* full: keep fewer */ }
  }
  return 0;
}
function statsClear() { STATS.mem = []; try { localStorage.removeItem(STATS_KEY); } catch (e) { /* no storage */ } }
// From src/rules.js rulesFinal: the final horn. The browser keeps the game (the sim reads statsRecord() itself).
function statsGameOver() {
  if (!STATS.persist || (typeof gameMenu !== 'undefined' && gameMenu.backdrop)) return;   // the menu's background game is not a real game
  const online = typeof net !== 'undefined' && net.role && net.role !== 'off', watching = typeof watch !== 'undefined' && watch.on;
  const rec = statsRecord({ source: watching ? 'watch' : online ? 'online' : 'browser', at: new Date().toISOString(), id: 'b' + Date.now().toString(36) + (STATS.seq++).toString(36) });
  if (!watching && rec.teams.away.iq !== null) rec.tags.difficulty = rec.teams.away.iqLevel;
  STATS.lastRecord = rec;
  const games = statsLoad(); games.push(rec);
  statsSave(games.slice(-STATS_KEEP));
}
// The file a person downloads to keep their games or put them in the repo's stats/ folder (npm run stats reads it).
function statsExportObject(games) { return { type: 'zball-stats-export', v: STATS_VERSION, exported: new Date().toISOString(), games: games || statsLoad() }; }
