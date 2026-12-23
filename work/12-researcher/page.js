// page.js: node page.js : puts the picked moves, the plan and the man into one page, trial-b.html
'use strict';
const fs=require('fs'),R=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),T=JSON.parse(R('tracks.json')),b=a=>Buffer.from(a.buffer).toString('base64');
for(const t of T.tracks){t.P=b(Int16Array.from(t.P));t.R=b(Float32Array.from(t.R));t.C=b(Uint8Array.from(t.C));}
const put=(s,k,v)=>s.replace(k,()=>v);let h=R('page.template.html');h=put(h,'/*PARAMS*/',R('params.js'));h=put(h,'/*MAN*/',R('man.js'));h=put(h,'/*DATA*/',JSON.stringify({tracks:T,plan:JSON.parse(R('plan.json'))}));fs.writeFileSync(__dirname+'/trial-b.html',h);console.log((h.length/1e6).toFixed(2)+' MB');
