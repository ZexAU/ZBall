// strip.js: node strip.js NAME t0 t1 n OUT.json : pictures of one scripted stick for strip.py: ours, and above it the recording he is in at that moment, as it was recorded
'use strict';
const {play,S,TRK}=require('./run.js'),fs=require('fs'),[,,name,t0,t1,n,out]=process.argv,T=play(S[name]),K=TRK.keys,A=[];
for(let i=0;i<+n;i++){const f=T[Math.min(T.length-1,Math.round((+t0+(t1-t0)*i/(n-1))*120))],id=f.src.replace('m',''),mir=f.src.endsWith('m'),t=TRK.tracks.find(t=>t.id===id),q=Math.max(0,Math.min(t.n-1,Math.round((f.at-t.t0)*60))),c=Math.cos(f.yaw),s=Math.sin(f.yaw),real={},ours={};
 K.forEach((k,j)=>{const kk=mir?k.replace(/[LR]$/,c=>c==='L'?'R':'L'):k,x=t.P[(q*K.length+j)*3]/1000*(mir?-1:1),y=t.P[(q*K.length+j)*3+1]/1000,z=t.P[(q*K.length+j)*3+2]/1000;real[kk]=[x*c+z*s,y,z*c-x*s];ours[k]=[f[k].x-f.pelvis.x,f[k].y,f[k].z-f.pelvis.z];});
 A.push({t:+t0+(t1-t0)*i/(n-1),src:f.src+' '+f.at.toFixed(2),goal:f.goal,left:f.left,v:0,real,ours,down:[f.feet[1].st==='plant',f.feet[-1].st==='plant'],p:[f.pelvis.x,f.pelvis.z]});}
fs.writeFileSync(out,JSON.stringify({name,A}));
