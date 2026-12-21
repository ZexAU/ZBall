// probe: play a short small game and dump the log's categories and some lines
const G='C:/Games/Claude/ZBallSwarm2/work/G2/game/';
const {createContext}=require(G+'sim/context');
(async()=>{const size=+process.argv[2]||1,mode=process.argv[3]||'half',secs=+process.argv[4]||120;
const g=await createContext({seed:1,logMax:1e6,settings:{mateOn:size===2,defOn:true,rulesMode:mode,gameMinutes:2}});
const r=JSON.parse(g.run(`(()=>{P.rulesMode='${mode}';teamSizeSet(${size});if(!P.defOn)defSetOn(true,true);watchSet(true,true);__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};while(rules.phase!=='over'&&simTime<${secs})D.play(12,pad);return JSON.stringify({L:__log.lines(),box:rules.box,poss:STATS.poss,shots:STATS.shots.slice(0,3),players:players.filter(playerOn).map(p=>p.id)})})()`));
const cat={};for(const l of r.L){const c=l.split(/\s+/)[1];cat[c]=(cat[c]||0)+1}
console.log(cat);console.log(JSON.stringify(r.box));console.log(r.players, r.poss.slice(0,8));console.log(JSON.stringify(r.shots[0]));
require('fs').writeFileSync(__dirname+'/probe-'+size+mode+'.log',r.L.join('\n'));})();
