'use strict';
const { createContext } = require('C:/Games/Claude/ZBallSwarm2/work/F1/game/sim/context');
(async () => {
  const g = await createContext({ seed: 1, logMax: 4000, settings: { defOn: false } });
  const st = (n, o) => g.run(`window.__demo.control(${n}, ${JSON.stringify({ x: 0, y: 0, rs: { x: 0, y: 0, m: 0 }, ...o })})`);
  st(60); g.run('window.__demo.recallBall()'); st(240);
  g.run("window.__log.clear()");
  st(1, { dribble: true }); st(30);
  console.log('after circle', g.run('ctl.state'));
  st(20, { x: 1 }); st(100);
  console.log('after push', g.run('ctl.state'), g.run('stance.hand'));
  st(90, { x: 1 });
  console.log('moving', g.run('ctl.state'), g.run('stance.hand'), g.run('JSON.stringify([pl.vx,pl.vz])'));
  st(120, { x: -1 });
  console.log('after flip', g.run('ctl.state'), g.run('stance.hand'), g.run('JSON.stringify([pl.vx,pl.vz])'));
  console.log(g.run('window.__log.text()').split('\n').filter(l => !l.includes('SNAP')).slice(-40).join('\n'));
})();
