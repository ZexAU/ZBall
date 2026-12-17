// match.js: runMatch(), the match runner. Until the rules layer exists (issue #3: possessions, inbounds,
// clocks), a "match" is a shooting drill against the current defender, which is what the first league
// calibration needs: the ball is passed in to the shooter at a spot in one of five zones, the defender
// guards from wherever it was, and the shooter takes the shot with the right stick (ScriptedShooter).
// Every shot is recorded with its zone, distance, contest, meter result, rolled chance and outcome.
//
//   const r = await runMatch({ seed: 1, minutes: 10 });
//   r.shots, r.zones, r.log
'use strict';
const { Sim } = require('./sim');
const { ScriptedShooter, ScriptedPlayer, BotController } = require('./controllers');
const { seeded } = require('./context');

// Five shot zones, all at the east hoop (the drill never crosses half court).
//   close: under 3 m (the game's close range) · mid: 3 to 5 m · long2: 5 m to inside the arc
//   corner3: the corner three, outside the 6.6 m straight lines · three: above the break
const ZONES = ['close', 'mid', 'long2', 'corner3', 'three'];
const ZONE_LABELS = { close: 'Close (under 3 m)', mid: 'Mid-range (3 to 5 m)', long2: 'Long two (5 m to the arc)', corner3: 'Corner three', three: 'Three above the break' };

function pickSpot(zone, H, rng) {
  const between = (a, b) => a + rng() * (b - a), deg = Math.PI / 180;
  let d, a;
  switch (zone) {
    case 'close': d = between(1.2, 2.9); a = between(-80, 80); break;
    case 'mid': d = between(3.1, 4.9); a = between(-80, 80); break;
    case 'long2': d = between(5.1, 6.4); a = between(-70, 70); break;
    case 'three': d = between(6.95, 7.9); a = between(-58, 58); break;
    case 'corner3': { const side = rng() < 0.5 ? -1 : 1; return { x: H.x - between(-0.6, 2.4), z: H.z + side * between(6.72, 7.1) }; }
  }
  return { x: H.x - d * Math.cos(a * deg), z: H.z + d * Math.sin(a * deg) };
}

// The zone a shot really was taken from, by the shooter's feet (take-off spot for a jump shot).
function zoneOf(rec) {
  if (rec.three) return rec.dz >= 6.0 ? 'corner3' : 'three';
  return rec.d < 3 ? 'close' : rec.d < 5 ? 'mid' : 'long2';
}

// Every shot is recorded inside the game by src/stats.js (the same record the browser keeps): STATS.all is every shot
// since the game loaded, as { t, team, ft, d, dz, three, range, rating, release, contest, defDist, meter, meterAt,
// chance, planned, made, how, blocked, flight, ... }.
const SHOTS_SRC = '(STATS.persist = false, STATS.keepAll = true, STATS.all)';

// Who played each team, for the game record (src/stats.js statsRecord): the sim's controllers, not the browser's.
function teamMeta(sim, c, ctrl) {
  const b = c && c.bot;
  if (!b) return { ctrl, iq: null, iqLevel: null, style: null, profile: null, decisions: null };
  const spec = b.iqSpec === 'opp' ? sim.P.oppIQ : b.iqSpec, iq = b._iq ? b._iq.overall : sim.run('iqTraits')(spec).overall;
  return { ctrl, iq, iqLevel: sim.run('iqLevelOf')(iq), style: b.style, profile: b.profile || 'hand', decisions: { ...(b.tally || {}) } };
}
// The game record (src/stats.js), with what the sim knows: seed, source, run, tags and who played.
function gameRecord(sim, opts, home, away) {
  const meta = { seed: opts.seed ?? 1, source: opts.source || (opts.rules ? 'sim' : 'drill'), run: opts.run || null, at: new Date().toISOString(), id: (opts.run || 'sim') + ':' + (opts.seed ?? 1) + (opts.idSuffix || ''),
    tags: opts.tags || {}, teams: { home, away } };
  const rec = JSON.parse(JSON.stringify(sim.run('statsRecord')(meta)));
  // the team's first player is driven by the sim's controller, not the pad the browser would use
  for (const [side, m] of [['home', home], ['away', away]]) { const p = rec.teams[side].players && rec.teams[side].players[0]; if (p) Object.assign(p, { ctrl: m.ctrl, iq: m.iq, style: m.style, profile: m.profile, decisions: m.decisions }); }
  return rec;
}

/**
 * seed        the match seed: the game's randomness, the shooter's timing and the spots all follow from it
 * minutes     game time to play (default 10)
 * defender    true (default) or false
 * defBuild    small, average (default), big or elite
 * timingSd    the shooter's hold-time spread in seconds (default 0.045)
 * zones       which zones to shoot from (default all five, picked evenly)
 * rules       'half' or 'full': play a real game with the rules on (src/rules.js) instead of the shooting drill.
 *             minutes is then the game clock, and a scripted scorer (ScriptedPlayer) has the ball
 * teammate    rules games only: true puts the teammate on the floor (default false: 1v1)
 * teamSize    5: a 5v5 game (M33, first cut, src/five.js; full court only): every seat a bot through the game's own watch-bots
 *             loop, the same code the browser's Tools > Watch 5v5 runs. home, away and the bot options do not apply.
 * home        rules games: who plays for you: 'bot' (default, src/bot.js) or 'script' (the scripted scorer)
 * away        rules games: 'bot' (default in 1v1) plays the defender's team's possessions; 'off' skips them
 * homeBot, awayBot  options for each bot: { style, timingSd, react, iq } (src/bot.js, src/botiq.js)
 * settings    any other tuning values, as in the panel
 * log         false switches the session log off; keepLog true returns it
 */
async function runMatch(opts = {}) {
  const seed = opts.seed ?? 1, minutes = opts.minutes ?? 10, zones = opts.zones || ZONES;
  const t0 = Date.now();
  const settings = { ...(opts.settings || {}) };
  if (opts.defender === false) settings.defOn = false;
  if (opts.rules) Object.assign(settings, { rulesMode: opts.rules, gameMinutes: minutes, mateOn: !!opts.teammate });
  if (opts.teamSize === 5) { if (opts.rules !== 'full') throw new Error('5v5 is full court only (--rules full)'); Object.assign(settings, { fiveOn: 1, mateOn: true, defOn: true }); }
  const sim = await Sim.create({ seed, settings, log: opts.log !== false, logMax: opts.logMax });
  if (opts.defBuild && opts.defBuild !== 'average') sim.run(`applyDefPreset(${JSON.stringify(opts.defBuild)}, 'SIM')`);
  const shots = sim.run(SHOTS_SRC);
  if (opts.teamSize === 5) return playFive(sim, shots, opts, { seed, minutes, t0 });
  if (opts.rules) return playGame(sim, shots, opts, { seed, minutes, zones, t0 });
  const shooter = new ScriptedShooter({ seed, timingSd: opts.timingSd });
  sim.setController('you', shooter);
  const rng = seeded(seed * 104729 + 3);
  const a = sim.api, H = a.HOOPS.find(h => h.s > 0), end = minutes * 60;
  sim.log('SIM', 'Shooting drill: seed ' + seed + ', ' + minutes + ' min, defender ' + (a.def.on ? a.P.defPreset : 'off') + ', timing spread ' + (shooter.timingSd * 1000).toFixed(0) + ' ms');
  let placed = 0;
  while (a.time() < end) {
    // pass the ball in to a new spot
    const zone = zones[Math.floor(rng() * zones.length)], s = pickSpot(zone, H, rng);
    sim.run(`(() => { const t = playerBody.translation(); playerBody.setTranslation({ x: ${s.x}, y: t.y, z: ${s.z} }, true); playerBody.setNextKinematicTranslation({ x: ${s.x}, y: t.y, z: ${s.z} });
      pl.vx = pl.vz = 0; pl.yaw = Math.atan2(${H.x} - ${s.x}, ${H.z} - ${s.z}); recallBall(); })()`);
    sim.log('SIM', 'Spot ' + (++placed) + ': ' + zone + ' at ' + s.x.toFixed(2) + ',' + s.z.toFixed(2));
    const n0 = shots.length, give = a.time() + 8;
    while (shots.length === n0 && a.time() < give && a.time() < end) sim.step(12);
    sim.step(24);   // a beat before the next pass
  }
  const recs = shots.map(r => ({ ...r, zone: zoneOf(r) }));
  const record = opts.record === false ? undefined : gameRecord(sim, opts, { ...teamMeta(sim, null, 'script'), name: 'Shooter' }, { ...teamMeta(sim, null, a.def.on ? 'ai' : 'off'), name: 'Defender' });
  return { seed, minutes, simTime: a.time(), wallMs: Date.now() - t0, steps: sim.steps, placed, shots: recs, zones: summarise(recs), record, log: opts.keepLog ? sim.logText() : undefined };
}

// A real game with the rules on: the scripted scorer plays every possession until the final horn.
async function playGame(sim, shots, opts, { seed, minutes, zones, t0 }) {
  const a = sim.api;
  const home = opts.home || 'bot', away = opts.away || (opts.teammate ? 'off' : 'bot');
  const hc = home === 'script' ? new ScriptedPlayer({ seed, timingSd: opts.timingSd, zones }) : new BotController({ name: 'Home bot', timingSd: opts.botTimingSd, ...(opts.homeBot || {}) });
  const ac = away === 'bot' ? new BotController({ name: 'Away bot', timingSd: opts.botTimingSd, ...(opts.awayBot || {}) }) : null;
  sim.setController('home', hc);
  if (ac) sim.setController('away', ac);
  sim.log('SIM', 'Game: ' + opts.rules + ' court, seed ' + seed + ', ' + minutes + ' min, defender ' + (a.def.on ? a.P.defPreset : 'off') + ', teammate ' + (a.P.mateOn ? 'on' : 'off') + ', home ' + home + ', away ' + away);
  const cap = minutes * 60 * 4 + 120;               // the game clock stops on dead balls; this only guards against a stuck game
  while (a.rules.phase !== 'over' && a.time() < cap) sim.step(12);
  if (a.rules.phase !== 'over') sim.log('WARN', 'Game did not finish within ' + cap + ' s of sim time');
  const recs = shots.map(r => ({ ...r, zone: zoneOf(r) }));
  const box = JSON.parse(JSON.stringify(a.rules.box));
  const record = opts.record === false ? undefined : gameRecord(sim, opts, { ...teamMeta(sim, hc, home === 'script' ? 'script' : 'bot'), name: 'Home' }, { ...teamMeta(sim, ac, ac ? 'bot' : 'off'), name: 'Away' });
  const looseOf = c => { const b = c && c.bot; return b ? { go: b.ic.go, skip: b.ic.skip, sprintT: b.ic.sprintT } : null; };   // the bot's look-ahead tally (src/intercept.js), for tools/loose-study.js
  return { seed, minutes, rules: opts.rules, simTime: a.time(), wallMs: Date.now() - t0, steps: sim.steps, placed: 0, shots: recs, zones: summarise(recs), box, loose: { home: looseOf(hc), away: looseOf(ac) }, record, log: opts.keepLog ? sim.logText() : undefined };
}

// 5v5 (M33): the game's own Watch 5v5 (src/five.js fiveWatch), stepped by the frame loop's control and physics (window.__demo.play),
// so a seed plays the same game here and in the browser page. Every seat is a bot; there are no sim controllers.
const FIVE_PAD = '{ x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }';
async function playFive(sim, shots, opts, { seed, minutes, t0 }) {
  const a = sim.api;
  sim.run('fiveWatch(); __reseed();');
  const step = sim.run(`n => { const D = window.__demo, pad = ${FIVE_PAD}; D.play(n, pad); }`);
  sim.log('SIM', 'Game: 5v5 full court, seed ' + seed + ', ' + minutes + ' min, every seat a bot');
  const cap = minutes * 60 * 4 + 120;
  let steps = 0;
  while (a.rules.phase !== 'over' && a.time() < cap) { step(12); steps += 12; }
  if (a.rules.phase !== 'over') sim.log('WARN', 'Game did not finish within ' + cap + ' s of sim time');
  const recs = shots.map(r => ({ ...r, zone: zoneOf(r) }));
  const box = JSON.parse(JSON.stringify(a.rules.box));
  const meta = { ...teamMeta(sim, null, 'bot') };
  const record = gameRecord(sim, opts, { ...meta, name: 'Blue' }, { ...meta, name: 'Red' });
  const players = ['home', 'away'].flatMap(t => record.teams[t].players.map(p => ({ team: t, id: p.id, name: p.name, box: p.box })));
  return { seed, minutes, rules: 'full', teamSize: 5, finished: a.rules.phase === 'over', simTime: a.time(), wallMs: Date.now() - t0, steps, placed: 0, shots: recs, zones: summarise(recs), box, players,
    record: opts.record === false ? undefined : record, log: opts.keepLog ? sim.logText() : undefined };
}

// Box score totals summed over many games, and the readout lines.
function mergeBox(sum, box) {
  for (const t of ['home', 'away']) { const s = sum[t] || (sum[t] = {}); for (const k in box[t]) s[k] = (s[k] || 0) + box[t][k]; }
  sum.games = (sum.games || 0) + 1;
  const k = box.home.pts > box.away.pts ? 'homeWins' : box.home.pts < box.away.pts ? 'awayWins' : 'ties'; sum[k] = (sum[k] || 0) + 1;
  return sum;
}
function boxText(sum) {
  const h = sum.home, g = sum.games || 1, pct = (m, a) => a ? (100 * m / a).toFixed(1) + '%' : '-';
  const playable = h.poss;
  const aw = sum.away, played = aw.poss - aw.skipped;
  const awayLines = played > 0 ? [
    'Away: ' + (aw.pts / g).toFixed(1) + ' points a game in ' + (played / g).toFixed(1) + ' possessions, ' + (aw.pts / Math.max(1, played)).toFixed(3) + ' points per possession. Shooting ' + aw.fgm + '/' + aw.fga + ' (' + pct(aw.fgm, aw.fga) + '), threes ' + aw.tpm + '/' + aw.tpa + ' (' + pct(aw.tpm, aw.tpa) + '). Turnovers ' + aw.tov + ' (' + aw.tovSteal + ' steals, ' + aw.tovOut + ' out, ' + aw.tovClock + ' shot clock, ' + aw.tovViol + ' violations). Forced pick-ups: ' + aw.forced + '.',
    'Wins: home ' + (sum.homeWins || 0) + ', away ' + (sum.awayWins || 0) + ', tied ' + (sum.ties || 0) + '. Average margin (home minus away) ' + ((h.pts - aw.pts) / g).toFixed(1) + '.',
  ] : [];
  return [
    'Games ' + g + '. You: ' + (h.pts / g).toFixed(1) + ' points a game in ' + (playable / g).toFixed(1) + ' possessions, ' + (h.pts / Math.max(1, playable)).toFixed(3) + ' points per possession.',
    'Shooting ' + h.fgm + '/' + h.fga + ' (' + pct(h.fgm, h.fga) + '), threes ' + h.tpm + '/' + h.tpa + ' (' + pct(h.tpm, h.tpa) + ').',
    'Offensive rebounds ' + h.oreb + ' (' + pct(h.oreb, h.oreb + sum.away.dreb) + ' of your misses that someone grabbed). Defender: ' + sum.away.dreb + ' defensive rebounds, ' + sum.away.stl + ' steals.',
    'Turnovers ' + h.tov + ' (' + pct(h.tov, playable) + ' of possessions): ' + h.tovSteal + ' steals, ' + h.tovOut + ' out of bounds, ' + h.tovClock + ' shot clock, ' + h.tovViol + ' violations (travelling, 5 seconds). Forced pick-ups: ' + h.forced + '.' + (h.noBasket ? ' Baskets not counted (not cleared): ' + h.noBasket + '.' : ''),
    'Free throws: home ' + (h.ftm || 0) + '/' + (h.fta || 0) + ' (' + pct(h.ftm, h.fta) + '), away ' + (aw.ftm || 0) + '/' + (aw.fta || 0) + ' (' + pct(aw.ftm, aw.fta) + '). And-ones: home ' + (h.andOne || 0) + ', away ' + (aw.andOne || 0) + '. Fouls a game: home ' + ((h.pf || 0) / g).toFixed(1) + ' (' + (h.pfOff || 0) + ' offensive in all), away ' + ((aw.pf || 0) / g).toFixed(1) + ' (' + (aw.pfOff || 0) + ' offensive in all). Foul-outs: home ' + (h.foulOuts || 0) + ', away ' + (aw.foulOuts || 0) + '.',
    ...awayLines,
    ...(sum.away.skipped ? ['Defender possessions skipped (no away bot): ' + sum.away.skipped + '.'] : []),
  ].join('\n');
}

// Attempts, makes and percentages by zone, plus all twos, all threes and the total.
function summarise(shots) {
  const out = {};
  const add = (k, r) => {
    const z = out[k] || (out[k] = { att: 0, made: 0, blocked: 0, green: 0, chance: 0, contest: 0 });
    z.att++; z.made += r.made ? 1 : 0; z.blocked += r.blocked ? 1 : 0; z.green += r.meter === 'green' ? 1 : 0;
    z.chance += r.chance || 0; z.contest += r.contest || 0;
  };
  for (const r of shots) { add(r.zone, r); add(r.three ? 'all3' : 'all2', r); add('total', r); }
  return out;
}
// Turns summed counts (from one match or many) into the readout.
function readout(sum) {
  const rows = {};
  for (const k of [...ZONES, 'all2', 'all3', 'total']) {
    const z = sum[k]; if (!z || !z.att) continue;
    rows[k] = { label: ZONE_LABELS[k] || (k === 'all2' ? 'All twos' : k === 'all3' ? 'All threes' : 'All shots'), att: z.att, made: z.made, pct: +(100 * z.made / z.att).toFixed(1),
      ci95: +(196 * Math.sqrt((z.made / z.att) * (1 - z.made / z.att) / z.att)).toFixed(1),
      avgChance: +(100 * z.chance / z.att).toFixed(1), green: +(100 * z.green / z.att).toFixed(1), blocked: +(100 * z.blocked / z.att).toFixed(1), avgContest: +(z.contest / z.att).toFixed(3) };
  }
  return rows;
}
function mergeSums(a, b) {
  for (const k in b) { const z = a[k] || (a[k] = { att: 0, made: 0, blocked: 0, green: 0, chance: 0, contest: 0 }); for (const f in b[k]) z[f] += b[k][f]; }
  return a;
}

module.exports = { runMatch, summarise, readout, mergeSums, mergeBox, boxText, ZONES, ZONE_LABELS, pickSpot };
