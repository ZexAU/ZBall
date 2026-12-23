// run.js: the stick through a script, 120 a second, the stick takes 0.1 s to go over. run(stick) -> { T: [J], m, inf, B }
const Man=require('./man.js');const DT=1/120;
const D={W:[0,1],S:[0,-1],D:[-1,0],A:[1,0],0:[0,0]};   // seen from behind (he looks along +z): his left is +x
for(const [n,a,b] of [['WD','W','D'],['WA','W','A'],['SD','S','D'],['SA','S','A']])D[n]=[(D[a][0]+D[b][0])*Math.SQRT1_2,(D[a][1]+D[b][1])*Math.SQRT1_2];
// plan: [[seconds, key], ...]; the stick goes from one to the next in 0.1 s
function run(plan,o={}){const m=Man.make(o),T=[],inf=[],B=[];let cur=[0,0],from=[0,0],k=-1,t0=0,t=0;const end=plan[plan.length-1][0]+(o.tail||0);for(let n=0;t<end-1e-9;n++){t=n*DT;while(k+1<plan.length&&t>=plan[k+1][0]-1e-9){k++;if(plan[k][1]!==undefined){from=cur.slice();t0=plan[k][0];}}
 const to=k>=0&&plan[k][1]!==undefined?(Array.isArray(plan[k][1])?plan[k][1]:D[plan[k][1]]):cur,u=Math.min(1,(t-t0)/0.1);cur=[from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u];const J=Man.step(m,{x:cur[0],z:cur[1]},DT);T.push(J);if(o.pure)(run.P=n?run.P:[]).push(Man.pure(m));inf.push(Object.assign({t,clip:m.c.id+(m.c.mir?'m':''),at:m.c.from+m.i/60},m.info,{changed:m.changed}));B.push({x:m.x,z:m.z,vx:m.vx,vz:m.vz,yaw:m.yaw,sx:cur[0],sz:cur[1]});}
 return{T,inf,B,log:m.log,m};}
module.exports={run,D,DT,Man};
if(require.main===module){const plan=JSON.parse(process.argv[2]),r=run(plan);for(let i=0;i<r.T.length;i+=12){const b=r.B[i],f=r.inf[i];console.log((i/120).toFixed(1),'x',b.x.toFixed(2),'z',b.z.toFixed(2),'v',Math.hypot(b.vx,b.vz).toFixed(1),'yaw',(b.yaw*57.3).toFixed(0),f.clip,f.at.toFixed(2),'bl',f.blend.toFixed(3),'drop',f.drop.toFixed(2),'far',f.farL.toFixed(2),f.farR.toFixed(2),r.T[i].feet[1].st[0]+r.T[i].feet[-1].st[0]);}console.log(r.log.map(l=>`${l.t.toFixed(2)} ${l.from.id}${l.from.mir?'m':''}@${l.from.t.toFixed(2)}>${l.to.id}${l.to.mir?'m':''}@${l.to.t.toFixed(2)} pose ${l.pose.toFixed(2)} look ${l.look.toFixed(2)}`).join('\n'));}
