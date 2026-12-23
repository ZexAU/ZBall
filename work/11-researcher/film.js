// film.js OUT.json name:PLAN:from:to:step:yawdeg ... : strips of our man out of a scripted stick (PLAN as JSON without spaces, or a name below)
const {run}=require('./run.js'),K=require('./man.js').keys.filter(k=>true);
const flip=(p,jog,n=6)=>{const a=[[0,'0'],[.8,jog?'W':'0']],t=jog?2.6:1.2;for(let i=0;i<n;i++)a.push([t+i*p,i%2?'A':'D']);a.push([t+n*p+1.5]);return a;};
const P={ws:[[0,'0'],[.8,'W'],[2.6,'S'],[5]],wd:[[0,'0'],[.8,'W'],[2.6,'D'],[5]],stop:[[0,'0'],[.8,'W'],[2.6,'0'],[5]],s3:flip(.3,0),s6:flip(.6,0),s8:flip(.8,0),j6:flip(.6,1),j45:flip(.45,1),j1:flip(1,1),sd:[[0,'0'],[.8,'D'],[3]],ss:[[0,'0'],[.8,'S'],[3]],sw:[[0,'0'],[.8,'W'],[3]]};
const rows=[];for(const a of process.argv.slice(3)){const [n,f,t,s,y]=a.split(':'),r=run(P[n]);for(const view of['side','front']){const fr=[];for(let i=Math.round(f*120);i<=Math.min(r.T.length-1,Math.round(t*120));i+=Math.round(s*120)){const J=r.T[i],inf=r.inf[i];fr.push({t:i/120,note:inf.clip.slice(0,7),J:Object.fromEntries(K.filter(k=>J[k]).map(k=>[k,[J[k].x,J[k].y,J[k].z]]))});}rows.push({label:n+' '+view+' (camera fixed)',view,yaw:(+y||0)/57.3,frames:fr});}}
require('fs').writeFileSync(process.argv[2],JSON.stringify(rows));
