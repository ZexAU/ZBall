// steals.js <cfg> : what came before each steal in results/<cfg>-s1..4.log (same reading as the game's mediator/checks/turnovers.js)
const fs=require('fs');const cfg=process.argv[2];const W={};
for(const s of [1,2,3,4]){const L=fs.readFileSync(__dirname+'/results/'+cfg+'-s'+s+'.log','utf8').split('\n');
L.forEach((l,i)=>{if(!/RULES +Steal by/.test(l))return;const t=parseFloat(l);let k='other';for(let j=i;j>Math.max(0,i-200);j--){const m=L[j],u=t-parseFloat(m);if(u>4)break;if(/knocked loose: .*poke/.test(m)){k='poked off the dribble';break}if(/HANDLE .*\((chest pass|lob|bounce pass)/.test(m)&&/-> free/.test(m)){k='pass picked off';break}if(/knocked loose: off .*body/.test(m)){k='dribble off a body';break}if(/HANDLE .*-> free/.test(m)){k='ball loose: '+m.replace(/.*\(/,'').slice(0,28).replace(/[0-9.]+/g,'#');break}}W[k]=(W[k]||0)+1})}
console.log(cfg,Object.entries(W).sort((a,b)=>b[1]-a[1]));
