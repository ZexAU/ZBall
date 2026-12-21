// J1 (injuries research): what "load" a ZBall body takes in a 5v5 full-rules bot game, as the game already measures it.
// Reads only: the fatigue counters (src/fatigue.js p.fat) and the CONTACT "meet" lines of the session log (src/contact.js).
// node loads.js SEED [MINUTES]   (game files are required by path; nothing in the game folder is written)
const path = require('path');
const { createContext } = require(path.resolve(__dirname, '../../game/sim/context'));
(async () => {
  const seed = +(process.argv[2] || 1), mins = +(process.argv[3] || 10);
  const g = await createContext({ seed, logMax: 1e7, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: mins } });
  const r = JSON.parse(g.run(`(()=>{P.fiveOn=1;fiveWatch();__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
    const seen={};let liveT=0,last=simTime;
    while(rules.phase!=='over'&&simTime<${mins}*60*3){D.play(12,pad);const now=simTime;if(rules.phase==='live')liveT+=now-last;last=now;
      for(const p of players){if(!playerOn(p)||!p.fat)continue;const q=seen[p.id]||(seen[p.id]={name:p.name,minC:1,deepT:0});q.minC=Math.min(q.minC,p.fat.c);}}
    const out=players.filter(p=>p.fat&&seen[p.id]).map(p=>({id:p.id,name:p.name,kg:p.kit&&p.kit.body?p.kit.body.mass:null,sprintT:+p.fat.sprintT.toFixed(1),launches:p.fat.launches,moves:p.fat.moves,jumps:p.fat.jumps,deeps:p.fat.deeps,stacked:p.fat.stacked,minS:+p.fat.minS.toFixed(2),minC:+seen[p.id].minC.toFixed(2),endC:+p.fat.c.toFixed(2)}));
    const meets=__log.lines().filter(l=>/CONTACT .* meet: /.test(l)).map(l=>{const m=[...l.matchAll(/\\(([0-9.]+) kg[^)]*\\) at (-?[0-9.]+) m\\/s in/g)].map(x=>[+x[1],+x[2]]);return m.length===2?{ma:m[0][0],va:m[0][1],mb:m[1][0],vb:m[1][1]}:null}).filter(Boolean);
    return JSON.stringify({simTime,liveT,phase:rules.phase,out,meets});})()`));
  const close = r.meets.map(m => m.va + m.vb).sort((a, b) => a - b), q = f => close.length ? close[Math.min(close.length - 1, Math.floor(f * close.length))].toFixed(2) : '-';
  const hard = close.filter(v => v > 3).length;
  console.log(JSON.stringify({ seed, mins, simTime: +r.simTime.toFixed(0), liveMin: +(r.liveT / 60).toFixed(1), phase: r.phase }));
  console.table(r.out);
  console.log('contact meetings ' + close.length + ' (' + (close.length / Math.max(1e-6, r.liveT / 60)).toFixed(1) + ' a live minute, all players); closing speed m/s: median ' + q(0.5) + ', 90th ' + q(0.9) + ', max ' + q(0.999) + '; over 3 m/s: ' + hard);
  require('fs').writeFileSync(path.join(__dirname, 'loads-seed' + seed + '.json'), JSON.stringify(r, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
