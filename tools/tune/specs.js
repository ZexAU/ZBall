// specs.js: what the bot tuner (tools/tune-bots.js) learns, and what it aims for.
//
// PARAMS: the values it may change, with the range it searches. `w.*` are the style weights (BOT_STYLES in src/bot.js),
// `k.*` the decision values (BOT_PARAMS), `r.*` ratings that are decisions rather than skill (how often it crashes the
// glass, how far it sags off a drive). Skill (shot timing spread, reaction time) is not tuned: that is the level.
//
// TARGETS: real league numbers the tuned bot's own offence should look like, so it doesn't win by doing something no
// basketball player does. NBA 2024-25 league averages: the shot mix and shooting from docs/shooting-stats.md
// (NBA.com shot dashboard), the rest from Basketball-Reference's league averages page (ORB% 24.5, TOV% 13.0,
// free throw rate FTA/FGA 0.25, 114.5 points per 100 possessions). Forced pick-ups (a defender
// crowding the dribble into a dead ball, src/handling.js) are this game's own: a good ball handler rarely gives one up.
// Each target: the value, a band around it that costs nothing (tol) and how much a miss of `scale` past the band
// costs (`weight` points of net rating at one scale past the band, squared up to there and growing straight after).
//
// PROFILES: one tuning run each. A profile starts from a style, keeps the league targets except where it overrides
// them (a gunner takes more threes), and maximises its net rating against the reference bots.
'use strict';

const PARAMS = [
  ['w.shoot', 0.6, 1.6], ['w.drive', 0.6, 1.6], ['w.three', 0.6, 1.6], ['w.attack', 0.6, 1.4], ['w.patience', 0.5, 1.5], ['w.pass', 0.5, 1.5],
  ['k.hysteresis', 0, 0.2],
  ['k.urgentBonus', 0.5, 2.5], ['k.lateClock', 3, 8], ['k.lateBonus', 0, 1],
  ['k.moveShot', 0.3, 1],
  ['k.planFit', 1, 1.6], ['k.planMiss', 0.5, 1],
  ['k.smotherDist', 0.5, 1.1], ['k.smother', 0.1, 0.8],
  ['k.longTwoDist', 4.5, 6.2], ['k.longTwo', 0.4, 1],
  ['k.deepDist', 7.2, 8.5], ['k.deepCost', 0, 0.8],
  ['k.driveBase', 0.2, 0.8], ['k.driveLane', 0.2, 0.9], ['k.driveFar', 0, 0.12], ['k.driveTight', 0, 0.6],
  ['k.driveCommit', 0, 0.9], ['k.drivePlanned', 0, 0.8],
  ['k.attackBase', 0.3, 0.9], ['k.attackEarly', 0.1, 0.8], ['k.attackStuck', 0, 0.7], ['k.attackClose', 0, 0.3],
  ['k.passBase', 0.4, 1.1],
  ['k.resetBase', 0.4, 1.1],
  ['k.mixThree', 0.15, 0.7], ['k.mixMid', 0.05, 0.45], ['k.mixRim', 0.15, 0.7],
  ['k.protectDist', 0.8, 2.4],
  ['k.contestLead', 0.3, 1.1],
  ['k.blockReach', 0.6, 1.2],
  ['r.crash', 1.0, 3.0], ['r.crashRate', 0.1, 0.8], ['r.sag', 0.2, 1.6],
];

// League targets (the bot's own offence, summed over its games).
const LEAGUE = {
  rimShare:   { t: 0.44, tol: 0.04, scale: 0.05, weight: 6, label: 'shots under 3 m' },
  threeRate:  { t: 0.421, tol: 0.04, scale: 0.05, weight: 6, label: 'share of shots that are threes' },
  midShare:   { t: 0.139, tol: 0.04, scale: 0.05, weight: 4, label: 'twos from 3 m to the arc' },
  threePct:   { t: 0.36, tol: 0.03, scale: 0.03, weight: 3, label: 'three-point percentage' },
  orebPct:    { t: 0.245, tol: 0.04, scale: 0.04, weight: 3, label: 'offensive rebound rate' },
  tovPct:     { t: 0.13, tol: 0.06, scale: 0.04, weight: 1, label: 'turnovers per possession' },
  ftRate:     { t: 0.25, tol: 0.08, scale: 0.08, weight: 1, label: 'free throws per shot (FTA/FGA)' },
  forcedPct:  { t: 0, tol: 0.04, scale: 0.05, weight: 3, label: 'dribbles picked up by the defender (forced pick-ups) per possession' },
  ppp:        { t: 1.145, tol: 0.10, scale: 0.08, weight: 3, label: 'points per possession' },
};

const PROFILES = {
  balanced: { label: 'Balanced', desc: 'Tuned against the league: takes what the defence gives, a league shot mix.', style: 'balanced', targets: {} },
  gunner: { label: 'Gunner', desc: 'Tuned to win while living behind the arc: over half its shots are threes.', style: 'gunner',
    targets: { threeRate: { t: 0.55, tol: 0.04 }, rimShare: { t: 0.33, tol: 0.05 }, midShare: { t: 0.12, tol: 0.05 } } },
  slasher: { label: 'Slasher', desc: 'Tuned to win at the rim: attacks the basket, few threes.', style: 'slasher',
    targets: { threeRate: { t: 0.25, tol: 0.04 }, rimShare: { t: 0.58, tol: 0.05 }, midShare: { t: 0.17, tol: 0.05 } } },
};

function targetsFor(name) {
  const p = PROFILES[name], out = {};
  for (const [k, v] of Object.entries(LEAGUE)) out[k] = { ...v, ...(p.targets[k] || {}) };
  return out;
}

// Difficulty levels: skill only (the decisions are the profile's). 'pro' is the game's default bot (the botTiming
// slider, 0.18 s reactions), so it has no overrides.
const LEVELS = {
  rookie: { label: 'Rookie', desc: 'Slow to read the play and a shaky release (45 ms timing spread, 0.26 s reactions).', ratings: { timingSd: 0.045, react: 0.26 } },
  pro: { label: 'Pro', desc: 'The default bot: 30 ms timing spread (the bot timing setting), 0.18 s reactions.', ratings: {} },
  allstar: { label: 'All-star', desc: 'Reads the play early and rarely misses the green (20 ms timing spread, 0.12 s reactions).', ratings: { timingSd: 0.02, react: 0.12 } },
};

module.exports = { PARAMS, LEAGUE, PROFILES, LEVELS, targetsFor };
