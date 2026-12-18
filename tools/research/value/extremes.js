// extremes.js: what the rows are like on which the learned value and our own score disagree most (research L2). node extremes.js <the --out folder of run.js --turns 7>
'use strict';
const fs=require('fs'),T=require('./track');const IN=process.argv[2].replace(/\/?$/,'/');const J=JSON.parse(fs.readFileSync(IN+'rows.json')),b=fs.readFileSync(IN+'rows.f32'),A={};J.cols.forEach((k,i)=>A[k]=new Float32Array(b.buffer.slice(b.byteOffset+i*J.n*4,b.byteOffset+(i+1)*J.n*4)));
const R=[];for(let r=0;r<J.n;r++)if(A.ourAge[r]<=0.5)R.push(r);
const rk=v=>{const o=[...R].sort((a,b)=>v[a]-v[b]||a-b),q=new Map();let i=0;while(i<o.length){let j=i;while(j<o.length&&v[o[j]]===v[o[i]])j++;for(let k=i;k<j;k++)q.set(o[k],100*(i+j-1)/2/(o.length-1));i=j}return q};const L=rk(A.learned),O=rk(A.ourBest);
const S=[...R].sort((a,b)=>(L.get(b)-O.get(b))-(L.get(a)-O.get(a))||a-b),n=Math.floor(R.length/20),cache={};
const info=r=>{const g=J.games[A.game[r]];if(!cache[g.seed]){const t=T.readText(g.file).split('\n'),h=t.find(l=>l.startsWith('H\tR')).split('\t').slice(2),m=new Map();for(const l of t)if(l.startsWith('R\t')){const c=l.split('\t');m.set(+c[3],c.slice(1))}const by=T.readOurs(T.logOf(g.file));cache[g.seed]={h,m,by}}
const C=cache[g.seed],c=Object.fromEntries(C.h.map((k,i)=>[k,C.m.get(A.step[r])[i]])),Q=(C.by[c.has]||[]).filter(q=>q.t<=+c.t+.005),o=Q[Q.length-1]||{};const d=c.team==='home'?1:-1;return{feet:+c[c.has+'_feet'],by:+c.by,st:c.bstate,rim:Math.hypot(+c[c.has+'_x']-d*12.42,+c[c.has+'_z']),o,seed:g.seed,t:c.t}};
const mean=a=>(a.reduce((s,r)=>s+A.y[r],0)/a.length).toFixed(3),pc=(a,f)=>(100*a.filter(f).length/a.length).toFixed(0)+'%';
for(const [nm,E] of [['learned prizes',S.slice(0,n)],['we prize',S.slice(-n)],['all rows (every 20th)',R.filter((_,i)=>i%20===0)]]){const I=new Map(E.map(r=>[r,info(r)]));const g=r=>I.get(r);
const up=r=>g(r).feet>0.02||g(r).by>1.9,held=r=>g(r).st==='held',pass=r=>g(r).o.pass!=null&&g(r).o.pass===g(r).o.best,far=r=>g(r).rim>14;const med=[...E].map(r=>g(r).rim).sort((a,b)=>a-b)[E.length>>1];
console.log(nm,E.length,'came',mean(E),'| feet up or ball over 1.9 m',pc(E,up),'came',mean(E.filter(up)),'others',mean(E.filter(r=>!up(r))),'| held, not dribbled',pc(E,held),'| best is a pass',pc(E,pass),'| over 14 m out',pc(E,far),'median rim',med.toFixed(1))}
// passes we score at 2.5 or more, from beyond 14 m, against all rows from beyond 14 m
const far=[],big=[];for(const r of R){const i=info(r);if(i.rim>14){far.push(r);if(i.o.pass>=2.5)big.push(r)}}
const boot=a=>{const m=new Map();for(const r of a){const q=m.get(A.game[r])||[0,0];q[0]+=A.y[r];q[1]++;m.set(A.game[r],q)}const v=[...m.values()],D=[];let h=5;for(let d=0;d<200;d++){let s=0,w=0;for(let i=0;i<v.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;const q=v[Math.floor(h/4294967296*v.length)];s+=q[0];w+=q[1]}D.push(s/w)}D.sort((a,b)=>a-b);return D[5].toFixed(3)+' to '+D[194].toFixed(3)};
console.log('beyond 14 m: all',far.length,mean(far),boot(far),'; a pass scored 2.5 or more',big.length,mean(big),boot(big));
