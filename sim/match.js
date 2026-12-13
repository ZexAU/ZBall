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
const { ScriptedShooter } = require('./controllers');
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

// Records every shot from inside the game: wraps the shot tracker's start and end and the meter grade.
const HOOK_SRC = `(() => {
  const shots = [], start0 = startShotTrack, end0 = endShot, grade0 = gradeMeter;
  let meter = null, cur = null;
  gradeMeter = function (m, how) { grade0(m, how); meter = nextShot && nextShot.meter ? { result: nextShot.meter.result, bad: nextShot.meter.bad, m } : null; };
  startShotTrack = function (from, aim, kind) {
    start0(from, aim, kind);
    if (kind !== 'shot') { cur = null; return; }
    const feet = shotFeet(), H = hoopFor(feet.x), rr = shotRangeRating(pl, feet, H);
    const d = defBody.translation();
    cur = { t: simTime, d: rr.d, dz: Math.abs(feet.z - H.z), three: rr.three, range: rr.range, rating: rr.rating, release: from.y,
            contest: shotContest, defDist: def.on ? Math.hypot(d.x - feet.x, d.z - feet.z) : null,
            meter: meter ? meter.result : 'none', meterAt: meter ? meter.m : null, chance: aim && aim.chance, planned: aim && aim.planned };
    meter = null;
  };
  endShot = function (made, why) {
    const c = cur; cur = null;
    end0(made, why);
    if (c) { c.made = !!made; c.how = why || (made ? 'make' : 'miss'); c.blocked = why === 'blocked'; c.flight = simTime - c.t; shots.push(c); }
  };
  return shots;
})()`;

/**
 * seed        the match seed: the game's randomness, the shooter's timing and the spots all follow from it
 * minutes     game time to play (default 10)
 * defender    true (default) or false
 * defBuild    small, average (default), big or elite
 * timingSd    the shooter's hold-time spread in seconds (default 0.045)
 * zones       which zones to shoot from (default all five, picked evenly)
 * settings    any other tuning values, as in the panel
 * log         false switches the session log off; keepLog true returns it
 */
async function runMatch(opts = {}) {
  const seed = opts.seed ?? 1, minutes = opts.minutes ?? 10, zones = opts.zones || ZONES;
  const t0 = Date.now();
  const settings = { ...(opts.settings || {}) };
  if (opts.defender === false) settings.defOn = false;
  const sim = await Sim.create({ seed, settings, log: opts.log !== false, logMax: opts.logMax });
  if (opts.defBuild && opts.defBuild !== 'average') sim.run(`applyDefPreset(${JSON.stringify(opts.defBuild)}, 'SIM')`);
  const shots = sim.run(HOOK_SRC);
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
  return { seed, minutes, simTime: a.time(), wallMs: Date.now() - t0, steps: sim.steps, placed, shots: recs, zones: summarise(recs), log: opts.keepLog ? sim.logText() : undefined };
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

module.exports = { runMatch, summarise, readout, mergeSums, ZONES, ZONE_LABELS, pickSpot };
