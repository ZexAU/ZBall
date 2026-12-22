// dumplog.js: play one 5v5 10-minute game (main defaults: IQ 100, explore 0) and save its whole session log and records.
// node dumplog.js SEED OUTDIR
'use strict';
const fs = require('fs'), path = require('path');
const GAME_DIR = 'C:/Games/Claude/ZBallSwarm2/work/G1/game';
const { createContext } = require(GAME_DIR + '/sim/context');
const seed = +process.argv[2] || 1, OUT = process.argv[3] || '.';
(async () => {
  const t0 = Date.now();
  const g = await createContext({ seed, logMax: 5e6, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, explore: 0, oppIQ: 100 } });
  const r = g.run(`(()=>{P.fiveOn=1;P.explore=0;fiveWatch();__reseed();STATS.keepAll=true;const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
    while(rules.phase!=='over'&&simTime<2400)D.play(12,pad);
    return JSON.stringify({over:rules.phase==='over',sim:simTime,t0:STATS.gameT0,P:{explore:P.explore,oppIQ:P.oppIQ,foulsOn:P.foulsOn,teamSize:P.teamSize,fiveFree:P.fiveFree,gameMinutes:P.gameMinutes,shotClock:P.shotClock},box:rules.box,poss:STATS.poss,shots:STATS.shots,
      players:players.map(p=>({id:p.id,team:p.team,name:p.name})),log:__log.lines()})})()`);
  const o = JSON.parse(r);
  fs.writeFileSync(path.join(OUT, 'seed' + seed + '.log'), o.log.join('\n'));
  delete o.log;
  fs.writeFileSync(path.join(OUT, 'seed' + seed + '.json'), JSON.stringify(o));
  console.log('seed', seed, o.over ? 'over' : 'NOT OVER', o.box.home.pts + '-' + o.box.away.pts, ((o.sim - o.t0)).toFixed(0) + ' s sim', ((Date.now() - t0) / 1000).toFixed(0) + ' s wall', JSON.stringify(o.P));
})().catch(e => { console.error(e); process.exit(1); });
