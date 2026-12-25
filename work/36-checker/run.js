// run.js MAN OUT : plays my own cases with one man and writes joints and ball of every step (float64). Own code, own sticks, own seed.
const fs=require('fs'),[,,NM,OUT]=process.argv,M=require('../36-researcher/men36.js')(NM);
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const cases=[];
for(const [n,z] of [['stand',0],['walk',.45],['run',1]])cases.push([n,24,()=>{const c=[0,0];return()=>{c[1]+=Math.max(-.084,Math.min(.084,z-c[1]));return{x:0,z:c[1]};};}]);
for(let k=0;k<6;k++)cases.push(['wild'+k,30,()=>{const r=rng(9100+k);let x=0,z=0,cx=0,cz=0,t=0,sw=1,low=0,i=0;return()=>{if(i>=t){const u=r();const a=r()*6.2832,g=u<.25?0:u<.5?.45:1;x=Math.cos(a)*g;z=Math.sin(a)*g;t=i+Math.round(120*(.15+1.4*r()));low=r()<.2;}let swap=false;if(i/120>=sw){swap=true;sw=i/120+.35+2*r();}i++;cx+=Math.max(-.084,Math.min(.084,x-cx));cz+=Math.max(-.084,Math.min(.084,z-cz));return{x:cx,z:cz,swap,low};};}]);
const res={};
for(const [n,T,mk] of cases){const m=M.make({x:0,z:0,yaw:0}),st=mk(),N=T*120;let names=null,buf=null;const meta=[];
 for(let i=0;i<N;i++){const s=st(),J=M.step(m,s,1/120),b=m.ballOf;if(!names){names=Object.keys(J).filter(k=>J[k]&&typeof J[k].x==='number'&&typeof J[k].y==='number');buf=new Float64Array(N*(names.length+1)*3);}
  let o=i*(names.length+1)*3;for(const k of names){buf[o++]=J[k].x;buf[o++]=J[k].y;buf[o++]=J[k].z;}buf[o++]=b.x;buf[o++]=b.y;buf[o++]=b.z;
  meta.push([b.state,(b.state==='air'?b.to:b.hand)??b.side,s.swap?1:0]);}
 fs.writeFileSync(`${OUT}/${NM}-${n}.bin`,Buffer.from(buf.buffer));res[n]={names,meta};}
fs.writeFileSync(`${OUT}/${NM}.json`,JSON.stringify(res));
