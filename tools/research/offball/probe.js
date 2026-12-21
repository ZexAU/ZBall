// probe.js: play one short headless 5v5 game and print the log's tags and some sample lines, to learn what is logged.
// usage: node probe.js <game folder> [seed] [minutes]
const path=require('path');const ROOT=path.resolve(process.argv[2]);const {createContext}=require(path.join(ROOT,'sim/context'));
(async()=>{const seed=+(process.argv[3]||1),min=+(process.argv[4]||2);
const g=await createContext({seed,logMax:1e6,settings:{fiveOn:1,mateOn:true,defOn:true,rulesMode:'full',gameMinutes:min}});
const r=JSON.parse(g.run(`(()=>{P.fiveOn=1;fiveWatch();__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};while(rules.phase!=='over'&&simTime<min*60*2)D.play(12,pad);return JSON.stringify({L:__log.lines(),t:simTime})})()`.replace('min*60*2',String(min*120))));
const tags={};for(const l of r.L){const m=l.match(/^\s*[\d.]+s\s+(\S+)/);const k=m?m[1]:'?';tags[k]=(tags[k]||0)+1}
console.log('simTime',r.t,'lines',r.L.length);console.log(tags);
const want=(process.argv[5]||'CALL|switch|help|box|closeout|cut|FATIGUE|FOUL|Free throw').split('|');
for(const w of want){const s=r.L.filter(l=>l.includes(w));console.log('\n==',w,s.length);s.slice(0,4).forEach(l=>console.log(l.slice(0,260)))}})();
