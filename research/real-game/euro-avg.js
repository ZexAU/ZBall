// euro-avg.js: EuroLeague 2025-26 regular season (20 teams, 38 games each), league average per team per game, and
// possessions estimated as FGA + 0.44 FTA - ORB + TOV (the usual box-score estimate).
'use strict';
const T = require('./euro/teams_traditional.json').teams, A = require('./euro/teams_advanced.json').teams, pc = s => parseFloat(s) / 100;
const avg = f => T.reduce((s, t) => s + f(t), 0) / T.length, avgA = f => A.reduce((s, t) => s + f(t), 0) / A.length;
const fga = avg(t => t.twoPointersAttempted + t.threePointersAttempted), fta = avg(t => t.freeThrowsAttempted), orb = avg(t => t.offensiveRebounds), tov = avg(t => t.turnovers);
const poss = fga + 0.44 * fta - orb + tov, pts = avg(t => t.pointsScored), min = avg(t => t.minutesPlayed);
const o = { teams: T.length, games: avg(t => t.gamesPlayed), min, pts, fga, fg2a: avg(t => t.twoPointersAttempted), fg2pct: avg(t => t.twoPointersMade) / avg(t => t.twoPointersAttempted), fg3a: avg(t => t.threePointersAttempted), fg3pct: avg(t => t.threePointersMade) / avg(t => t.threePointersAttempted),
  fta, ftPerFga: fta / fga, orb, drb: avg(t => t.defensiveRebounds), ast: avg(t => t.assists), stl: avg(t => t.steals), blk: avg(t => t.blocks), tov, pf: avg(t => t.foulsCommited),
  poss, pace40: poss * 40 / min, ortg: 100 * pts / poss, tovPerPoss: tov / poss, orbPct: avgA(t => pc(t.offensiveReboundsPercentage)), efg: avgA(t => pc(t.effectiveFieldGoalPercentage)), threeRate: avgA(t => pc(t.threePointRate)) };
for (const [k, v] of Object.entries(o)) console.log(k, typeof v === 'number' ? +v.toFixed(3) : v);
