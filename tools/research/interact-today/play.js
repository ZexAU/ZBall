// play.js: play one headless game of the unpacked ZBall and save its whole log and stats.
// usage: node play.js <game folder> <teamSize 2|5> <seed> <minutes> <outfile.json>
'use strict';
const path = require('path');
const [root, size, seed, minutes, out] = process.argv.slice(2);
const { createContext } = require(path.resolve(root, 'sim/context'));
(async () => {
  const five = +size === 5;
  const settings = five ? { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: +minutes }
                        : { fiveOn: 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: +minutes };
  const g = await createContext({ seed: +seed, logMax: 5e6, settings });
  const t0 = Date.now();
  const code = five
    ? `(()=>{P.fiveOn=1;fiveWatch();__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};while(rules.phase!=='over'&&simTime<${+minutes * 60 * 4})D.play(12,pad);return JSON.stringify({simTime,box:rules.box,poss:STATS.poss.map(p=>p.how),lines:__log.lines()})})()`
    : `(()=>{if(watch.on)watchSet(false,true);P.rulesMode='full';if(!P.defOn)defSetOn(true,true);if(!P.mateOn)mateSetOn(true,true);teamSizeSet(2);watchSet(true);__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};while(rules.phase!=='over'&&simTime<${+minutes * 60 * 4})D.play(12,pad);return JSON.stringify({simTime,box:rules.box,poss:STATS.poss.map(p=>p.how),lines:__log.lines()})})()`;
  const r = JSON.parse(g.run(code));
  r.wall = (Date.now() - t0) / 1000; r.size = +size; r.seed = +seed; r.minutes = +minutes;
  require('fs').writeFileSync(out, JSON.stringify(r));
  console.log('size', size, 'seed', seed, 'simTime', r.simTime.toFixed(0), 'lines', r.lines.length, 'wall', r.wall, 'box', JSON.stringify(r.box));
})().catch(e => { console.error(e); process.exit(1); });
