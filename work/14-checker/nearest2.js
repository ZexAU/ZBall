// the same question with the researcher's own yardstick (13 joints; place + 0.1 s x speed difference, added as arrows), over EVERY picture of the five 180s before the kicking foot lands, not only the last 0.33 s before the standing foot lands
'use strict';const M=require('../14-researcher/moves-data.js'),P=require('../14-researcher/player.js'),F=120,KE=M.keys,O=s=>s==='L'?'R':'L',med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
const JN=['pelvis','neck','head','elbowL','wristL','elbowR','wristR','kneeL','ankleL','toeL','kneeR','ankleR','toeR'];
const S=[];const st=(R,i,j,c)=>R[i][j][c];
for(const id of ['p9','p8','m1','m2','f1']){const m=M.moves[id],b=new Uint8Array(Buffer.from(m.d,'base64')),a=new Int16Array(b.buffer,b.byteOffset,b.byteLength/2),T=[];let k=0;for(let i=0;i<m.n;i++){const J={};for(const j of KE){J[j]=[a[k]/1000,a[k+1]/1000,a[k+2]/1000];k+=3;}T.push(J);}
 for(const mir of [0,1]){const R=T.map(J=>JN.map(j=>{const q=J[mir?j.replace(/[LR]$/,O):j];return mir?[-q[0],q[1],q[2]]:q;}));for(let i=1;i<m.ql;i++)S.push({id,mir,t:(m.ql-i)/F,late:i>=m.qs-40&&i<=m.q0,x:vec(R[i-1],R[i],R[i+1])});}}
function vec(A,B,C){return B.map((q,j)=>q.map((x,c)=>{const rel=j===0?(c===1?x:0):(c===1?x:x-B[0][c]);return rel+0.1*(C[j][c]-A[j][c])*60;}));}
const D=(a,b)=>100*a.reduce((s,q,j)=>s+Math.hypot(q[0]-b[j][0],q[1]-b[j][1],q[2]-b[j][2]),0)/JN.length;
for(const sp of [2/3,1]){const all=[],late=[],who={};for(const lot of [11,12,13]){const g=P.make('e','p9',{lot,v:4.5*sp}),fr=[];for(let i=0;i<330;i++){const J=g.step(1/F,{x:sp,z:0});fr.push(JN.map(j=>[-J[j].z,J[j].y,J[j].x]));}
 for(let i=240;i<325;i+=5){const v=vec(fr[i-1],fr[i],fr[i+1]);let b=[1e9],l=1e9;for(const z of S){const d=D(v,z.x);if(d<b[0])b=[d,z];if(z.late)l=Math.min(l,d);}all.push(b[0]);late.push(l);const n=b[1].id+' '+b[1].t.toFixed(1)+'s before';who[n]=(who[n]||0)+1;}}
 console.log('jog',4.5*sp,'nearest among the last 0.33 s:',med(late).toFixed(0),'least',Math.min(...late).toFixed(0),'| among every earlier picture too:',med(all).toFixed(0),'least',Math.min(...all).toFixed(0),'|',JSON.stringify(who));}
