// collect.js: plays ZBall 5v5 bot games headless and writes every shot (field goals and free throws) as one JSON line.
// Usage: node collect.js <ZBall folder> <out.jsonl> <seed> [seed ...]
// Built on the pattern of mediator/checks/shot-mix.js. Reads the game's STATS.all; changes nothing in the game.
'use strict';
const path = require('path'), fs = require('fs');
const [root, out, ...seeds] = process.argv.slice(2);
const { createContext } = require(path.resolve(root, 'sim/context'));
(async () => {
  for (const seed of seeds.map(Number)) {
    const t0 = Date.now();
    const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const r = JSON.parse(g.run(`(()=>{STATS.keepAll=true;P.fiveOn=1;fiveWatch();__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
      while(rules.phase!=='over'&&simTime<1200)D.play(12,pad);
      return JSON.stringify({shots:STATS.all.filter(c=>c.made!==undefined&&c.kind!==undefined&&('ft' in c)).map(c=>({t:c.t,team:c.team,player:c.player,ft:c.ft,kind:c.kind,three:c.three,d:c.d,made:c.made,p:c.p,meter:c.meter,contest:c.contest,clock:c.clock,game:c.game,noBasket:c.noBasket,fga:c.fga,how:c.how})),
        pts:[rules.box.home.pts,rules.box.away.pts]})})()`));
    for (const s of r.shots) fs.appendFileSync(out, JSON.stringify({ seed, ...s }) + '\n');
    console.log('seed', seed, 'shots', r.shots.length, 'score', r.pts.join('-'), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
})();
