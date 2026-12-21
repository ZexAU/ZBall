// startdir.js (CB1 check): direction of the velocity during a straight sprint start from standing (stick held straight +x),
// to see why the quickness-99 body logs a 41-degree cut on a straight start. usage: node startdir.js [gameDir]
const G = process.argv[2] || 'C:/Games/Claude/ZBallSwarm2/work/CB1/game';
const { Sim, NEUTRAL } = require(G + '/sim/sim.js');
(async () => { for (const q of [75, 99]) {
  const s = await Sim.create({ seed: 1, settings: { defOn: false } });
  s.run(`ratingWrite('quick', ${q}); ballBody.setTranslation({x:-10,y:0.2,z:-6},true);`);
  let pad = NEUTRAL; s.setController('you', { input: () => pad }); s.step(60);
  const f = s.stick(1, 0); pad = { ...NEUTRAL, x: f.x, y: f.y, sprint: true };
  const rows = [];
  for (let i = 0; i < 90; i++) { s.step(1); if (i % 6 === 5) { const y = s.state().you; rows.push(`${(i + 1) / 120}s v=${Math.hypot(y.vx, y.vz).toFixed(2)} dir=${(Math.atan2(y.vz, y.vx) * 180 / Math.PI).toFixed(0)}° yaw=${(y.yaw * 180 / Math.PI).toFixed(0)}° ph=${s.run('pl.mvPh||""')}`); } }
  console.log('quick', q, 'accel', s.run('P.accel'), '\n ' + rows.join('\n '));
} })();
