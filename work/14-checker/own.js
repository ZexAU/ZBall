// the recordings by themselves (raw joints from moves-data.js), and how far the jog is from their 0% picture.   node own.js
'use strict';const M=require('../14-researcher/moves-data.js'),P=require('../14-researcher/player.js'),F=120,KE=M.keys;
const dec=id=>{const m=M.moves[id],b=new Uint8Array(Buffer.from(m.d,'base64')),a=new Int16Array(b.buffer,b.byteOffset,b.byteLength/2),T=[];let k=0;for(let i=0;i<m.n;i++){const J={};for(const j of KE){J[j]={x:a[k]/1000,y:a[k+1]/1000,z:a[k+2]/1000};k+=3;}T.push(J);}return{m,T};};
const h=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),d3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],touch=(J,s)=>J['toe'+s].y<0.03?'toe':J['heel'+s].y<0.062?'heel':null;
for(const id of ['p9','p8','m1','m2','f1','c135a','c135b','c135c']){const {m,T}=dec(id),v=i=>[(T[i+3].pelvis.x-T[i-3].pelvis.x)*20,(T[i+3].pelvis.z-T[i-3].pelvis.z)*20];
  let sl={L:0,R:0},jm=0,jw='',whole=0;for(let k=1;k<m.n;k++)for(const s of ['L','R']){const c=touch(T[k],s);if(c&&touch(T[k-1],s)===c){const q=h(T[k][c+s],T[k-1][c+s])*100;whole+=q;if(k>m.q0&&k<=m.qh)sl[s]+=q;}}
  for(let k=m.q0+1;k<=m.qh;k++)for(const j of KE){const a=T[k-1][j],b=T[k][j],c=T[k+1][j],q=Math.hypot(a.x-2*b.x+c.x,a.y-2*b.y+c.y,a.z-2*b.z+c.z)*F;if(q>jm){jm=q;jw=j;}}
  let br=0;for(let k=m.q0;k<=m.qh;k++)br=Math.max(br,(v(k-3)[1]-v(k+3)[1])*20/9.81);
  console.log(id,'speed at 0%',Math.hypot(...v(m.q0)).toFixed(2),'at halt x,z',v(m.qh).map(x=>x.toFixed(2)).join(','),'hips cm at 0%',(T[m.q0].pelvis.y*100).toFixed(0),'lowest',(100*Math.min(...T.slice(m.q0,m.q1).map(J=>J.pelvis.y))).toFixed(0),'| slide 0%-halt cm L',sl.L.toFixed(1),'R',sl.R.toFixed(1),'whole clip',whole.toFixed(0),'| jump',jm.toFixed(1),jw,'| brake g (50 ms)',br.toFixed(2));}
const O=s=>s==='L'?'R':'L';
for(const [sp,id] of [[1,'p9'],[1,'m1'],[2/3,'p8'],[2/3,'m1']]){const {m,T}=dec(id),A=T[m.q0],R=[];
  for(const lot of [11,12,13,14,15]){const g=P.make('e',id,{lot,v:4.5*sp});let J;for(let i=0;i<400;i++){J=g.step(1/F,{x:sp,z:0});if(i<240||i%4)continue;
    for(const mir of [0,1]){const f=k=>{const kk=mir?k.replace(/[LR]$/,O):k,a=A[kk],p=A.pelvis;return{x:(mir?-1:1)*(a.x-p.x),y:a.y,z:a.z-p.z};},q=k=>{const a=J[k],p=J.pelvis;return{x:-(a.z-p.z),y:a.y,z:a.x-p.x};}; // jog runs +x; put in +z frame
      const K=mir?O(m.kick):m.kick,S=O(K),yaw=f=>{const a=f('hipL'),b=f('hipR');return Math.atan2(a.x-b.x,-(a.z-b.z))};let dy=Math.atan2(Math.sin(yaw(f)-yaw(q)),Math.cos(yaw(f)-yaw(q)));
      R.push([d3(f('ankle'+K),q('ankle'+K)),d3(f('ankle'+S),q('ankle'+S)),J.pelvis.y-A.pelvis.y,Math.abs(dy)*57.3/100,(d3(f('wristL'),q('wristL'))+d3(f('wristR'),q('wristR')))/2,d3(f('head'),q('head'))]);}}}
  console.log('jog',4.5*sp,id,'kick foot, stand foot, hips high, hips turned deg, hands, head:',[0,1,2,3,4,5].map(i=>(100*med(R.map(r=>r[i]))).toFixed(0)).join(' '));}
