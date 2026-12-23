// film.js OUT.json name:from:to:step:yawdeg[:swap] ... : pictures for strips.py
const {run,Man}=require('./run.js'),K=Man.keys,P=require('./plans.js');const rows=[];
for(const a of process.argv.slice(3)){const[n,f,t,s,y,sw]=a.split(':'),r=run(P[n],{swap:sw?sw.split(',').map(Number):[]});for(const view of['side','front']){const fr=[];for(let i=Math.round(f*120);i<=Math.min(r.T.length-1,Math.round(t*120));i+=Math.round(s*120)){const g=J=>Object.fromEntries(K.filter(k=>J[k]).map(k=>[k,[J[k].x,J[k].y,J[k].z]])),b=r.B[i];fr.push({t:i/120,note:b.clip.slice(0,7),hand:r.I[i].state==='hand',ball:[b.x,b.y,b.z],J:g(r.T[i]),A:g(r.A[i])});}rows.push({label:n+' '+view,view,yaw:(+y||0)/57.3,frames:fr});}}
require('fs').writeFileSync(process.argv[2],JSON.stringify(rows));
