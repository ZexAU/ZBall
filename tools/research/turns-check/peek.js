// peek.js: where the player starts, court size, and whether the ball is in hand (no defender).
const G = process.argv[2] || 'C:/Games/Claude/ZBallSwarm2/work/CB1/game';
const { Sim } = require(G + '/sim/sim.js');
(async () => {
  const s = await Sim.create({ seed: 1, settings: { defOn: false } });
  s.step(60);
  console.log(JSON.stringify(s.state()), s.run('JSON.stringify({HOOPS:HOOPS.map(h=>({x:h.x,z:h.z,s:h.s})),cw:typeof COURT!=="undefined"?COURT:null,moveModel:P.moveModel,accel:P.accel,sprint:P.sprintSpeed,defOn:P.defOn,hz:P.hz,ownDribbleShare:P.ownDribbleShare})'));
})();
