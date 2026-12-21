// gaps/play.js: play one headless game of the unpacked ZBall and save its whole log, possessions and shots.
// node gaps/play.js <game folder> <seed> <team size 2|5> <out folder> [minutes]
const path = require('path'), fs = require('fs');
const [dir, seedS, sizeS, out, minS] = process.argv.slice(2);
const {createContext} = require(path.resolve(dir, 'sim/context'));
(async () => {
  const seed = +seedS, five = +sizeS === 5, mins = +(minS || 10);
  const g = await createContext({seed, logMax: 2e6, settings: {fiveOn: five ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: mins}});
  const r = g.run(`(()=>{${five ? 'P.fiveOn=1;fiveWatch();' : `P.rulesMode='full';teamSizeSet(${sizeS});if(!P.defOn)defSetOn(true,true);watchSet(true,true);`}__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
    while(rules.phase!=='over'&&simTime<${mins * 60 * 2.2})D.play(12,pad);
    return JSON.stringify({log:__log.lines(),poss:STATS.poss,shots:STATS.shots,box:rules.box,simTime})})()`);
  fs.mkdirSync(out, {recursive: true});
  const o = JSON.parse(r);
  fs.writeFileSync(path.join(out, `log-${sizeS}v${sizeS}-s${seed}.txt`), o.log.join('\n'));
  fs.writeFileSync(path.join(out, `game-${sizeS}v${sizeS}-s${seed}.json`), JSON.stringify({poss: o.poss, shots: o.shots, box: o.box, simTime: o.simTime}));
  console.log('seed', seed, 'size', sizeS, 'lines', o.log.length, 'poss', o.poss.length, 'shots', o.shots.length, 'simTime', o.simTime.toFixed(0));
})();
