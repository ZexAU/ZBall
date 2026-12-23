// five.js WAY SEED MIN: a 5v5 game with him on whoever has the ball (the other nine move as today)
const GAME = process.env.GAME || '/home/user/game', M = require(GAME + '/sim/match.js'); const [w, s, m] = process.argv.slice(2);
M.runMatch({ seed: +s, minutes: +m, rules: 'full', teamSize: 5, settings: { manIn: +w }, log: false }).then(r => console.log('5v5 way', w, 'finished', r.finished, 'points', r.box.home.pts, r.box.away.pts, 'shots', r.shots.length, (r.simTime / r.wallMs * 1000).toFixed(1) + 'x real time'));
