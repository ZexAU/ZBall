const S=require('./set-man.js');const w=process.argv[2]||'C',k=process.argv[3]||'back';
const m=S.make(w,{v:4.5});let ph;const D={back:180,ahead:0,right:-90,left:90};
for(let i=0;i<120*4;i++){const t=i/120;let a=t<1?0:180;const p=m.share();if(ph||(p!==null&&p>=.6)){ph=1;a=D[k]}const st=k==='stop'&&ph?{x:0,z:0}:{x:Math.sin(a*Math.PI/180),z:Math.cos(a*Math.PI/180)};const J=m.step(st,1/120);for(const q in J)if(J[q]&&J[q].x!==undefined&&!isFinite(J[q].x)){console.log('NaN',q,t,m.mode);process.exit()}
if(i%12==0)console.log(t.toFixed(2),m.mode,m.pct===null?'':m.pct.toFixed(2),'v',m.v.x.toFixed(1),m.v.z.toFixed(1),'pel',J.pelvis.x.toFixed(2),J.pelvis.y.toFixed(2),J.pelvis.z.toFixed(2),(J.on.L?'L':'-')+(J.on.R?'R':'-'),m.L.hops)}
console.log(m.log.map(l=>JSON.stringify(l)).join('\n'))
