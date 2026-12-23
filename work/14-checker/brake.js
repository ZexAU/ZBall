// hardest braking of the hips, same sum for the men and the recording: speed over 50 ms, change over 50 ms, and the same over 100 ms.  node brake.js
'use strict';const M=require('../14-researcher/moves-data.js'),P=require('../14-researcher/player.js'),F=120,med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
const br=(x,n,a,b)=>{const v=i=>(x[i+3]-x[i-3])*20;let q=0;for(let i=a;i<=b;i++)q=Math.max(q,(v(i-n/2)-v(i+n/2))*F/n/9.81);return q;};
for(const [set,V] of [['p9',4.5],['p8',3]]){const m=M.moves[set],b=new Uint8Array(Buffer.from(m.d,'base64')),a=new Int16Array(b.buffer,b.byteOffset,b.byteLength/2),z=[];for(let i=0;i<m.n;i++)z.push(a[i*M.keys.length*3+2]/1000);
 console.log(set,'recording',br(z,6,m.q0,m.qh).toFixed(2),br(z,12,m.q0,m.qh).toFixed(2));
 for(const w of 'abcde'){const A=[],B=[];for(let i=0;i<40;i++){const p=P.make(w,set,{lot:11+i%3,v:V}),sp=V/4.5,x=[];let k=0;for(;k<200+i*2;k++)p.step(1/F,{x:sp,z:0});for(let k=0;k<120;k++)x.push(p.step(1/F,{x:-1,z:0}).pelvis.x);A.push(br(x,6,10,95));B.push(br(x,12,10,95));}
  console.log('  ',w,'50 ms',med(A).toFixed(2),'most',Math.max(...A).toFixed(2),'| 100 ms',med(B).toFixed(2),'most',Math.max(...B).toFixed(2));}}
