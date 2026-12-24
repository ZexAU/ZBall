// flight.js MAN : the ball in the air and the hand round the release, own sums. Random sticks, 9 x 20 s
const M=require('../33-researcher/men33.js')(process.argv[2]),q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(p*a.length))]:NaN;},r=(x,n=1)=>x.toFixed(n);
const prof={};for(let k=-3;k<=4;k++)prof[k]=[];const rest=[];let fl=[],nob=[],air=0,kick=[],grav=[],big=[],len=[],tot=0,db=0;
for(let k=0;k<9;k++){let s=7654321+k*1313;const R=()=>(s=s*48271%2147483647)/2147483647;for(let i=0;i<9;i++)R();let D=[0,0],n=.6,x=1.1,c=[0,0];const m=M.make({x:0,z:0,yaw:0}),F=[];
 for(let i=0;i<2400;i++){const t=i/120;let w=false;if(t>=n){const a=R()*6.2832;D=R()<.15?[0,0]:[Math.sin(a),Math.cos(a)];n=t+.4+R()*1.2;}if(t>=x){w=true;x=t+.5+R()*1.2;}for(const j of[0,1])c[j]+=Math.max(-.0834,Math.min(.0834,D[j]-c[j]));
  const J=M.step(m,{x:c[0],z:c[1],swap:w},1/120),b=m.ballOf,o={air:b.state==='air',hand:b.hand,to:b.to,b:[b.x,b.y,b.z],t};for(const S of'LR')o[S]=['x','y','z'].map(a=>J['tip'+S][a]-J['sh'+S][a]);F.push(o);}
 const ch=(i,S)=>Math.hypot(...[0,1,2].map(a=>F[i+1][S][a]-2*F[i][S][a]+F[i-1][S][a]))*100; // change of step at step i->i+1
 let st=null;for(let i=124;i<F.length-6;i++){const f=F[i],p=F[i-1],S=p.hand>0?'L':'R';tot++;
  if(!p.air&&f.air){for(let e=-3;e<=4;e++)prof[e].push(ch(i+e-1,S));st=i;} // e=0: the step in which the state turns to air
  if(p.air&&!f.air&&st!==null){const v=[];for(let j=st+1;j<i;j++)v.push([0,1,2].map(a=>(F[j].b[a]-F[j-1].b[a])*120));let bounced=0,devs=0,most=0,x0=0,z0=0;
   // the floor: vertical speed turns from down to up. Horizontal speed is taken again after it, so the floor itself is not counted as help
   let ref=v[0],dx=0,dz=0;for(let j=1;j<v.length;j++){if(v[j-1][1]<0&&v[j][1]>0){bounced++;ref=v[j];continue;}if(v[j-1][1]<0&&v[j][1]>v[j-1][1]+.5)ref=v[j];dx+=(v[j][0]-ref[0])/120;dz+=(v[j][2]-ref[2])/120;const g=(v[j][1]-v[j-1][1])*120;grav.push(g);}
   fl.push(Math.hypot(dx,dz)*100);nob.push(bounced);len.push((i-st)/120);st=null;}
 }}
console.log('=== '+process.argv[2]);console.log('hand: change of the step, cm, 50/90%, at steps round the release (0 = the step he lets go in):\n '+Object.keys(prof).map(Number).sort((a,b)=>a-b).map(k=>k+': '+r(q(prof[k],.5),2)+'/'+r(q(prof[k],.9),2)).join('  '));
console.log('largest of steps -1..+2: '+(()=>{const a=prof[0].map((_,i)=>Math.max(...[-1,0,1,2].map(e=>prof[e][i])));return r(q(a,.5),2)+' / '+r(q(a,.9),2)+' / most '+r(Math.max(...a),2);})());
console.log('flights '+fl.length+', seconds 50/max '+r(q(len,.5),2)+'/'+r(Math.max(...len),2)+'; no floor '+nob.filter(x=>!x).length+', two or more floors '+nob.filter(x=>x>1).length);
console.log('pulled sideways >2 / >10 / >30 cm: '+[2,10,30].map(c=>fl.filter(x=>x>c).length+' ('+r(100*fl.filter(x=>x>c).length/fl.length)+'%)').join(' / ')+', most '+r(Math.max(...fl))+' cm');
console.log('fall in the air, m/s2, 5/50/95%: '+[.05,.5,.95].map(p=>r(q(grav,p))).join(' / '));
