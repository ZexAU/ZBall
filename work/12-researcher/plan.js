// plan.js: node plan.js : the plan. Every thirtieth of a second of every picked move is a place he can be in. From each place: which places of the other moves lie close (same foot on the floor, pose and speed near), and then,
// for each way the stick can point against the way he faces, how good it is to be in that place (value iteration over the whole graph). In the page he only compares "go on" with the listed joins. -> plan.json
'use strict';
const fs=require('fs'),path=require('path'),TR=JSON.parse(fs.readFileSync(path.join(__dirname,'tracks.json'))),K=TR.keys,ix=k=>K.indexOf(k),DT=1/30;
const P0=require('./params.js'),o=P0;
const nodes=[],start=[];TR.tracks.forEach((t,ti)=>{start.push(nodes.length);for(let q=0;q+2<t.n;q+=2)nodes.push({t:ti,q});});const N=nodes.length;
const JO=[['pelvis',2,.10],['neck',1.2,.05],['head',.8,.03],['shL',.6,.04],['shR',.6,.04],['wristL',.35,.03],['wristR',.35,.03],['elbowL',.3,.02],['elbowR',.3,.02],['kneeL',1,.04],['kneeR',1,.04],['toeL',1.6,.05],['toeR',1.6,.05],['heelL',.5,.03],['heelR',.5,.03]],W=JO.reduce((a,j)=>a+j[1],0);
const pos=(t,q,k)=>{const i=(q*K.length+k)*3;return[t.P[i]/1000,t.P[i+1]/1000,t.P[i+2]/1000];};
// what a place looks like: joints and their speeds, both in his own frame, the speed over the floor
function feat(nd,mir){const t=TR.tracks[nd.t],q=nd.q,a=Math.max(0,q-1),b=Math.min(t.n-1,q+1),h=60/(b-a),s=mir?-1:1,x=[],v=[],rx=t.R[q*3]*60,rz=t.R[q*3+1]*60,w=t.R[q*3+2]*60;
 for(const[k]of JO){const kk=ix(mir?k.replace(/[LR]$/,c=>c==='L'?'R':'L'):k),p=pos(t,q,kk),A=pos(t,a,kk),B=pos(t,b,kk);x.push(p[0]*s,p[1],p[2]);v.push(((B[0]-A[0])*h+rx+w*p[2])*s,(B[1]-A[1])*h,(B[2]-A[2])*h+rz-w*p[0]);}
 const c=t.C[q];return{x:Float32Array.from(x),v:Float32Array.from(v),c:mir?((c&1)<<1)|(c>>1):c,rv:[rx*s,rz]};}
const F=[nodes.map(n=>feat(n,0)),nodes.map(n=>feat(n,1))],TL=JO.findIndex(j=>j[0]==='toeL'),TRR=JO.findIndex(j=>j[0]==='toeR');
function dist(a,b,lim){let dx=0,dz=0,n=0;const both=a.c&b.c;if(!both&&(a.c||b.c))return 99;if(Math.hypot(a.rv[0]-b.rv[0],a.rv[1]-b.rv[1])>o.jolt)return 99;for(const[bit,j]of[[1,TL],[2,TRR]])if(both&bit){dx+=b.x[j*3]-a.x[j*3];dz+=b.x[j*3+2]-a.x[j*3+2];n++;}if(n){dx/=n;dz/=n;}
 let s=0;const L=lim*lim*W/1e4;for(let j=0;j<JO.length;j++){const w=JO[j][1],vt=JO[j][2],i=j*3,x=b.x[i]-a.x[i]-dx,y=b.x[i+1]-a.x[i+1],z=b.x[i+2]-a.x[i+2],u=(b.v[i]-a.v[i])*vt,p=(b.v[i+1]-a.v[i+1])*vt,r=(b.v[i+2]-a.v[i+2])*vt;s+=w*(x*x+y*y+z*z+(u*u+p*p+r*r)*1.6);if(s>L)return 99;}
 return Math.sqrt(s/W)*100;}
const ED=[],EM=[];let cnt=0;
for(let i=0;i<N;i++){const a=F[0][i],c=[];for(const m of[0,1])for(let ti=0;ti<TR.tracks.length;ti++){const lo=start[ti],hi=ti+1<start.length?start[ti+1]:N;let run=null;const d=[];for(let j=lo;j<hi;j++)d.push(j>hi-6||(m===0&&Math.abs(j-i)<7&&nodes[i].t===ti)?99:dist(a,F[m][j],o.most));
  for(let j=lo;j<hi;j++){const v=d[j-lo];if(v<99&&(j===lo||v<=d[j-lo-1])&&(j===hi-1||v<d[j-lo+1]))c.push([v,j,m]);}}
 c.sort((x,y)=>x[0]-y[0]);ED.push(c.slice(0,o.keep));cnt+=ED[i].length;}
// value iteration
const TH=72,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),G=['run','stop','ready'],last=i=>i+1>=N||nodes[i+1].t!==nodes[i].t;
const info=nodes.map((n,i)=>{const f=F[0][i],t=TR.tracks[n.t];const w=t.R[n.q*3+2]+(t.R[n.q*3+5]||0);return{vx:f.rv[0],vz:f.rv[1],v:Math.hypot(...f.rv),w,hip:f.x[1],c:f.c,kind:t.kind,apart:Math.hypot(f.x[TL*3]-f.x[TRR*3],f.x[TL*3+2]-f.x[TRR*3+2])};});
const stage=o.stage,joinCost=o.joinCost;
function solve(g){const pen=nodes.map(n=>o.pen(g,TR.tracks[n.t].id,TR.tracks[n.t].kind));let V=new Float32Array(N*TH).fill(1);const at=(V,i,th)=>{let k=th/(2*Math.PI)*TH;k=((k%TH)+TH)%TH;const a=Math.floor(k),r=k-a;return V[i*TH+a%TH]*(1-r)+V[i*TH+(a+1)%TH]*r;};
 for(let it=0;it<260;it++){let ch=0;for(let i=N-1;i>=0;i--){const f=info[i],e=last(i);for(let k=0;k<TH;k++){const th=k*2*Math.PI/TH;let b=1e9;
    if(!e){let t2=wrap(th-f.w),bc=0;if(g==='run'){const s=o.steer(f.v)*DT,u=Math.max(-s,Math.min(s,t2));t2-=u;bc=o.bendCost*Math.abs(u);}b=bc+(stage(g,f,wrap(th))+pen[i])*DT+o.gamma*at(V,i+1,t2);}
    for(const[d,j,m]of ED[i]){const c=joinCost(d)+V[j*TH+(m?(TH-k)%TH:k)];if(c<b)b=c;}
    if(b>50)b=50;const u=i*TH+k;ch=Math.max(ch,Math.abs(V[u]-b));V[u]=b;}}
  if(ch<.005){console.log(g,'settled after',it);break;}}
 return V;}
if(require.main===module){console.log(N,'places,',(cnt/N).toFixed(1),'joins each; without any:',ED.filter(e=>!e.length).length);
 const b=ED.flatMap(e=>e.slice(0,1).map(x=>x[0])).sort((a,b)=>a-b);console.log('nearest join, cm: 10% 50% 90%',[.1,.5,.9].map(q=>b[Math.floor(q*b.length)].toFixed(1)).join(' '));
 const V={};for(const g of G)V[g]=solve(g);const top=Math.max(...G.map(g=>V[g].reduce((a,b)=>b<49?Math.max(a,b):a,0)));console.log('worst value',top);
 const enc=a=>Buffer.from(Uint16Array.from(a,x=>Math.min(65535,Math.round(x*5000))).buffer).toString('base64');
 fs.writeFileSync(process.env.PLAN||path.join(__dirname,'plan.json'),JSON.stringify({N,TH,start,ED:ED.map(e=>e.flatMap(([d,j,m])=>[Math.round(d*10),j*2+m])),V:Object.fromEntries(G.map(g=>[g,enc(V[g])]))}));}
module.exports={nodes,start,ED,F,info,TR};
