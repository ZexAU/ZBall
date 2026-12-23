// try.js: quick run of one join, prints
const W=require('./way-in.js');
exports.run=function(way,set,v,phase,secs=1.3,o={}){const dt=1/120,g=W.jogger({x:0,z:0,th:0,v,lot:o.lot});let a,b;for(let i=0;i<150;i++){a=g.J;g.step(dt);}
 // go on until the phase
 let pu=g.B.rm.u,n=0;while(n++<400){a=g.J;const u0=g.B.rm.u;g.step(dt);const u1=g.B.rm.u;let w=(phase-u0);w-=Math.floor(w);let s=(u1-u0);s-=Math.floor(s);if(w<=s+1e-9)break;}
 const T=[a,g.J],i0=1;const dl=o.delay===undefined?W.OPT.DELAY:o.delay;for(let i=0;i<Math.round(dl*120);i++){g.step(dt);T.push(g.J);}
 const j=W.join(way,set,g,T[T.length-1],T[T.length-2]),ia=T.length-1,ghost=W.copyJog(g),GH=T.slice();for(let i=0;i<secs*120;i++){T.push(j.step(dt));if(i<60){ghost.step(dt);GH.push(ghost.J);}}return{T,j,i0,ia,GH};};
if(require.main===module){const [,,way,set,v,p]=process.argv;const r=exports.run(way,set,+v,+p);console.log(r.j.S.kick,'early',r.j.early,'Te',r.j.Te.toFixed(3),'landed',r.j.landed,'lifted',r.j.lifted,'gave',r.j.gave);r.T.forEach((J,i)=>{if(i%6===0)console.log(((i-1)/120).toFixed(2),['pelvis','toeL','toeR','neck'].map(k=>k+' '+[J[k].x,J[k].y,J[k].z].map(x=>x.toFixed(2)).join(' ')).join(' | '),J.feet[1].st[0]+J.feet[-1].st[0]);});}
