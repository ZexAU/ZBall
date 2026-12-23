// mine.js [trial-d|trial-a]: my own stick script and my own measuring, from the drawn joints and the ball's place only.
// The only thing taken from the man's inside is whether the ball is in a hand or in the air, and which hand.
// 10 moments 0.083 s apart. Stick goes over in 0.1 s. He looks along +z; his left is +x.
const which=process.argv[2]||'trial-d',D=which==='trial-d',Man=require(D?'../19-researcher/man.js':'../11-researcher/man.js');
const DT=1/120,G=9.81,E=0.8,R=0.12,q=Math.SQRT1_2,W=[0,1],S=[0,-1],Dd=[-1,0],A=[1,0],O=[0,0],pct=(a,p)=>{if(!a.length)return NaN;a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(p*a.length))];};
function play(plan,end,press){const m=Man.make({}),F=[];let cur=O,from=O,k=-1,t0=0;for(let n=0;n*DT<end;n++){const t=n*DT;while(k+1<plan.length&&t>=plan[k+1][0]-1e-9){k++;from=cur;t0=t;}const u=Math.min(1,(t-t0)/.1),to=plan[k][1];cur=[from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u];
 if(press&&Math.abs(t-press)<DT/2)Man.change(m);const J=Man.step(m,{x:cur[0],z:cur[1]},DT),v=o=>[o.x,o.y,o.z];
 F.push({t,x:m.x,z:m.z,ball:J.ball&&v(J.ball),air:D&&!!m.ball.air,h:D?m.ball.h:0,want:D?m.ball.want:0,w:[v(J.wristL),v(J.wristR)],tip:[v(J.tipL),v(J.tipR)],foot:[[v(J.heelL),v(J.toeL)],[v(J.heelR),v(J.toeR)]],clip:m.c.id+(m.c.mir?'m':''),at:m.i});}return F;}
const sub=(a,b)=>a.map((x,i)=>x-b[i]),len=a=>Math.hypot(...a);
function gap(b,w,t){const d=sub(t,w),l=d.reduce((s,x)=>s+x*x,0),u=Math.max(0,Math.min(1,sub(b,w).reduce((s,x,i)=>s+x*d[i],0)/l));return len(sub(b,w.map((x,i)=>x+d[i]*u)))-R;}
function ballStats(F,t0,s){let i=F.findIndex(f=>f.t>=t0);for(let k=i;k<F.length;k++){s.n++;const f=F[k];if(!f.air){s.hand++;const p=f.w[f.h].map((x,i)=>(x+f.tip[f.h][i])/2);if(p[1]<f.ball[1])s.under++;}}
 for(let k=Math.max(i,2);k<F.length;k++)if(F[k].air&&!F[k-1].air){let e=k;while(e<F.length&&F[e].air)e++;if(e>=F.length||e-k<6)continue;
  // free flight started from the first two pictures in the air
  let p=F[k].ball.slice(),v=sub(F[k+1].ball,F[k].ball).map(x=>x/DT);v[1]+=G*DT/2;let worst=0,floor=-1;const N=20,h=DT/N;
  for(let j=k+1;j<e;j++){for(let r=0;r<N;r++){v[1]-=G*h;p=p.map((x,i)=>x+v[i]*h);if(p[1]<R&&v[1]<0){p[1]=2*R-p[1];v[1]*=-E;}}worst=Math.max(worst,len(sub(p,F[j].ball)));}
  for(let j=k+1;j<e;j++)if(floor<0&&F[j].ball[1]<=F[j-1].ball[1]&&(j+1>=e||F[j].ball[1]<F[j+1].ball[1]))floor=j;
  s.stray.push(worst*100);s.src.push(F[k].clip+'@'+Math.round(F[k].at/6));const c=F[e],b=F[e-1];s.gap.push(100*gap(c.ball,c.w[c.h],c.tip[c.h]));
  // jump of the ball at the catch, beyond what its own speed explains
  const vb=sub(F[e-1].ball,F[e-2].ball);s.jump.push(100*len(sub(sub(c.ball,b.ball),vb)));
  // fastest the catching wrist goes, against the hips, within 0.1 s of the catch
  let sp=0;for(let j=Math.max(1,e-12);j<Math.min(F.length,e+12);j++)sp=Math.max(sp,len(sub(sub(F[j].w[c.h],F[j-1].w[c.h]),[F[j].x-F[j-1].x,0,F[j].z-F[j-1].z]))/DT);s.wrist.push(sp);
  s.flights.push({k,e,floor,rel:F[k].h,to:c.h});}}
const zero=()=>({n:0,hand:0,under:0,stray:[],gap:[],jump:[],wrist:[],src:[],flights:[]}),ph=[...Array(10).keys()].map(i=>i*.083);
const cases={standing:p=>[[[0,O]],6+p,1],jog:p=>[[[0,[0,.5]]],6+p,1.5],run:p=>[[[0,W]],6+p,1.5],'run>D':p=>[[[0,W],[2+p,Dd]],4+p,2+p],'run>A':p=>[[[0,W],[2+p,A]],4+p,2+p],'run>S':p=>[[[0,W],[2+p,S]],4+p,2+p],
 'sides .45':p=>[[[0,O],...Array.from({length:10},(_,i)=>[1+p+i*.45,i%2?A:Dd])],5.5+p,1+p],'sides .8':p=>[[[0,O],...Array.from({length:7},(_,i)=>[1+p+i*.8,i%2?A:Dd])],6.6+p,1+p],'let go':p=>[[[0,W],[2+p,O]],4+p,2+p]};
if(D){const all=zero();console.log('case | bounces | gap at catch cm 50/90/max | stray cm 50/90/max | stray>3cm % (up to 2 cm is only the step of my own sum at the floor) | jump at catch cm 90/max | catching wrist m/s 50/90 | in hand % | of that palm under ball %');
 for(const [n,f] of Object.entries(cases)){const s=zero();for(const p of ph){const [pl,e,t0]=f(p);ballStats(play(pl,e),t0,s);}const r=x=>x.toFixed(1),g=a=>r(pct(a,.5))+'/'+r(pct(a,.9));
  const line=(n,s)=>console.log(n,'|',s.stray.length,'|',g(s.gap)+'/'+r(Math.max(...s.gap)),'|',g(s.stray)+'/'+r(Math.max(...s.stray)),'|',Math.round(100*s.stray.filter(x=>x>3).length/s.stray.length),'|',r(pct(s.jump,.9))+'/'+r(Math.max(...s.jump)),'|',g(s.wrist),'|',Math.round(100*s.hand/s.n),'|',Math.round(100*s.under/s.hand),'| different pushes',new Set(s.src).size);
  line(n,s);for(const k of ['n','hand','under'])all[k]+=s[k];for(const k of ['stray','gap','jump','wrist','src'])all[k].push(...s[k]);if(n==='let go')line('all',all);}}
// under way
const dirs={W,'W+D':[-q,q],D:Dd,'S+D':[-q,-q],S,'S+A':[q,-q],A,'W+A':[q,q]};console.log('\nunder way: s to 1.5 / to 4 m/s along the stick, middle of 10 (speed over 0.1 s of his place)');
const reach=(F,t0,d,v)=>{for(let k=F.findIndex(f=>f.t>=t0)+6;k<F.length-6;k++)if(((F[k+6].x-F[k-6].x)*d[0]+(F[k+6].z-F[k-6].z)*d[1])/.1>=v)return F[k].t-t0;return NaN;};
const way=(n,mk,d)=>{const a=[],b=[];for(const p of ph){const [pl,e,t0]=mk(p),F=play(pl,e);a.push(reach(F,t0,d,1.5));b.push(reach(F,t0,d,4));}console.log(n,pct(a,.5).toFixed(2),pct(b.map(x=>isNaN(x)?9:x),.5).toFixed(2),'range',Math.min(...b).toFixed(2),Math.max(...b).toFixed(2));};
for(const [n,d] of Object.entries(dirs))way('start '+n,p=>[[[0,O],[1+p,d]],4+p,1+p],d);for(const n of ['run>D','run>A','run>S'])way(n,cases[n],{D:Dd,A,S}[n[4]]);
for(const n of ['run','jog']){const v=[];for(const p of ph){const F=play([[0,n==='run'?W:[0,.5]]],6+p),a=F.find(f=>f.t>=3),b=F.at(-1);v.push(Math.hypot(b.x-a.x,b.z-a.z)/(b.t-a.t));}console.log('steady',n,pct(v,.5).toFixed(2));}
// rhythm: landings by my own rule: heel or toe comes under 6 cm and slower than 1.2 m/s, after 0.15 s without
if(D){console.log('\nrhythm: floor strike and release in the stride of the foot on the pushing hand\'s side');for(const n of ['jog','run']){const fl=[],re=[],per=[],where=new Set();let N=0;for(const p of ph){const [pl,e,t0]=cases[n](p),F=play(pl,10+p),s=zero();ballStats(F,t0,s);const land=[[],[]];
 for(const h of [0,1]){let last=-1,on=false;for(let k=1;k<F.length;k++){const c=[0,1].some(j=>{const a=F[k].foot[h][j],b=F[k-1].foot[h][j];return a[1]<.06&&len(sub(a,b))/DT<1.2;});if(c&&!on&&F[k].t-last>.15)land[h].push(F[k].t);if(c)last=F[k].t;on=c;}}
 for(const f of s.flights){const L=land[f.rel];for(const [t,o] of [[F[f.floor]?.t,fl],[F[f.k].t,re]]){const i=L.findIndex((x,i)=>x<=t&&L[i+1]>t);if(i<0||L[i+1]-L[i]>1.4)continue;o.push((t-L[i])/(L[i+1]-L[i]));if(o===re){per.push(L[i+1]-L[i]);where.add(F[f.k].clip+'@'+Math.round(F[f.k].at/3));}}}}
 const R1=a=>{const c=a.reduce((s,x)=>s+Math.cos(2*Math.PI*x),0)/a.length,s=a.reduce((q,x)=>q+Math.sin(2*Math.PI*x),0)/a.length;return ((Math.atan2(s,c)/2/Math.PI+1)%1).toFixed(2)+', '+Math.hypot(c,s).toFixed(2);};
 console.log(n,'bounces',re.length,'release at, together',R1(re),'floor',R1(fl),'stride s',pct(per,.5).toFixed(2),'different places in the recordings they come from',where.size,[...where].slice(0,12).join(' '));}}
