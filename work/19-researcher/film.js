// film.js OUT.json name:from:to:step:yawdeg ... : strips of the man and his ball out of a scripted stick, seen from the side and from behind
const {run}=require('./run.js'),K=require('./man.js').keys;
const flip=(p,jog,n=6)=>{const a=[[0,'0'],[1.5,jog?'W':'0']],t=jog?3.5:1.5;for(let i=0;i<n;i++)a.push([t+i*p,i%2?'A':'D']);a.push([t+n*p+1.5]);return a;};
const P={ws:[[0,'0'],[1.5,'W'],[3.5,'S'],[6]],wd:[[0,'0'],[1.5,'W'],[3.5,'D'],[6]],wa:[[0,'0'],[1.5,'W'],[3.5,'A'],[6]],stop:[[0,'0'],[1.5,'W'],[3.5,'0'],[6]],s45:flip(.45,0),s8:flip(.8,0),j45:flip(.45,1),w:[[0,'0'],[1.5,'W'],[6]],d:[[0,'0'],[1.5,'D'],[4]],jog:[[0,'0'],[1.5,[0,.55]],[6]],st:[[0,'0'],[8]],
 hs:[[0,'0'],[6]],hw:[[0,'0'],[1,'W'],[6]]};
const SW={hs:[2,3.5],hw:[3,4.2]};
const rows=[];for(const a of process.argv.slice(3)){const [n,f,t,s,y]=a.split(':'),r=run(P[n],{hands:SW[n]});for(const view of['side','front']){const fr=[];for(let i=Math.round(f*120);i<=Math.min(r.T.length-1,Math.round(t*120));i+=Math.round(s*120)){const J=r.T[i],inf=r.inf[i];fr.push({t:i/120,note:inf.clip.slice(0,8)+(inf.fit>.5?'*':''),J:Object.fromEntries([...K,'ball'].filter(k=>J[k]).map(k=>[k,[J[k].x,J[k].y,J[k].z]])),hand:J.hand});}rows.push({label:n+' '+view,view,yaw:(+y||0)/57.3,frames:fr});}}
require('fs').writeFileSync(process.argv[2],JSON.stringify(rows));
