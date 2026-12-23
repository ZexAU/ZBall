// My own count of the 180s, written before reading any of the researcher's scripts. Runs the man exactly as the page does (page/man.js, page/pool.js).
// node own.js back|out|random <N>      stick over in a straight line in 0.1 s (pad) or at once (key)   MEN=found,A2 SEED=7 pick the men and other moments
const fs=require('fs'),path=require('path'),vm=require('vm');const PG=path.join(__dirname,'../22-researcher/page');
const ctx=vm.createContext({console,atob,Math,Date,Uint8Array,Int16Array,Float32Array,Uint16Array,Uint32Array,Int32Array,Float64Array});
vm.runInContext(fs.readFileSync(PG+'/pool.js','utf8')+';'+fs.readFileSync(PG+'/man.js','utf8')+';globalThis.M=ManOf(POOL_DATA,{own:/^(102_|[MF]\\d_)/});',ctx);
const M=ctx.M,DT=1/120,KINDS=(process.env.MEN||'A2,found,ordered').split(',');exports.M=M;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const PARTS=['heel','toe','tiptoe'],NM=M.keys.filter(k=>!/nose|head/.test(k));
// sticks: list of [time, angle or null]; returns every tick
function play(kind,list,end,over,yaw=0){const m=M.make({kind,yaw}),out=[];let j=-1;const v=a=>a===null?[0,0]:[Math.sin(a),Math.cos(a)];
 for(let i=0;i<end/DT;i++){const t=i*DT;while(j+1<list.length&&list[j+1][0]<=t+1e-9)j++;const to=j<0?[0,0]:v(list[j][1]),fr=j<1?[0,0]:v(list[j-1][1]),q=j<0||!over?1:Math.min(1,(t-list[j][0])/over);
  const J=M.step(m,{x:fr[0]+(to[0]-fr[0])*q,z:fr[1]+(to[1]-fr[1])*q},DT),f={t,clip:m.c&&m.c.id};for(const k of M.keys)f[k]=[J[k].x,J[k].y,J[k].z];out.push(f);}
 // hips' speed, smoothed over 0.1 s
 out.forEach((f,i)=>{const a=out[Math.max(0,i-6)],b=out[Math.min(out.length-1,i+6)],d=b.t-a.t;f.v=[(b.pelvis[0]-a.pelvis[0])/d,(b.pelvis[2]-a.pelvis[2])/d];
  f.down=['L','R'].map(s=>Math.min(...PARTS.map(p=>f[p+s][1]))<0.035);
  // slip of the stillest spot of the sole in this tick
  const e=out[Math.max(0,i-1)];f.slip=['L','R'].map(s=>Math.min(...PARTS.filter(p=>f[p+s][1]<0.05).map(p=>Math.hypot(f[p+s][0]-e[p+s][0],f[p+s][2]-e[p+s][2])).concat(9)));
  f.jump=i?Math.max(...NM.map(k=>Math.hypot(...[0,1,2].map(q=>f[k][q]-e[k][q])))):0;});
 return out;}
const med=a=>{a=a.filter(x=>x!==null&&!isNaN(x)).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN;},hi=a=>Math.max(...a.filter(x=>x!==null&&!isNaN(x))),f2=x=>x.toFixed(2);
const reach=(F,i0,u,lim)=>{for(let i=i0;i<F.length-18;i++){let ok=true;for(let k=0;k<18&&ok;k++)ok=F[i+k].v[0]*u[0]+F[i+k].v[1]*u[1]>=lim;if(ok)return F[i].t-F[i0].t;}return null;};
exports.play=play;exports.reach=reach;
// a plant: a foot lands 25 cm or more ahead of the hips (along the old way) while he still goes 0.5 m/s, and stays down till he goes 0.1 or less
function plant(F,i0,u){let halt=null;for(let i=i0;i<F.length;i++)if(F[i].v[0]*u[0]+F[i].v[1]*u[1]<=0.1){halt=i;break;}if(halt===null)return{halt:null};let best=null;
 for(const s of[0,1])for(let i=i0;i<=halt;i++)if(F[i].down[s]&&!F[i-1].down[s]){const a=PARTS.map(p=>F[i][p+'LR'[s]]),x=a.reduce((q,b)=>q+b[0],0)/3,z=a.reduce((q,b)=>q+b[2],0)/3,ah=(x-F[i].pelvis[0])*u[0]+(z-F[i].pelvis[2])*u[1],sp=F[i].v[0]*u[0]+F[i].v[1]*u[1];
   let stay=true,sl=0;for(let k=i;k<=halt;k++){if(!F[k].down[s])stay=false;if(k>i+3)sl+=F[k].slip[s]===9?0:F[k].slip[s];}if(stay&&ah>=0.25&&sp>=0.5)best={ah,sp,at:F[i].t-F[i0].t,sl};}
 return{halt:F[halt].t-F[i0].t,best,on:(F[halt].pelvis[0]-F[i0].pelvis[0])*u[0]+(F[halt].pelvis[2]-F[i0].pelvis[2])*u[1]};}
if(require.main===module){const[mode,Ns]=process.argv.slice(2),N=+Ns||60;
 for(const[nm,over]of[['pad',0.1],['key',0]])for(const kind of KINDS){const r=rng(+process.env.SEED||2212);
  if(mode==='back'){const R=[];for(let n=0;n<N;n++){const h=r()*6.283,yaw=r()*6.283,b=r()<.5?null:h+(r()-.5)*1.6,t=1.6+r()*1.6,list=b===null?[[0.2,h]]:[[0.2,b],[0.9,h]];if(b!==null)list[1][0]=0.9;const T=b===null?t:t+.7;list.push([T,h+Math.PI]);
     const F=play(kind,list,T+2.6,over,yaw),i0=Math.round(T/DT),u=[Math.sin(h),Math.cos(h)],p=plant(F,i0,u),w=[-u[0],-u[1]];R.push({...p,a:reach(F,i0,w,1.5),b:reach(F,i0,w,3.5),jump:hi(F.slice(i0,i0+240).map(f=>f.jump))});}
   console.log(nm,kind.padEnd(8),'plants',R.filter(x=>x.best).length+'/'+N,'halt',f2(med(R.map(x=>x.halt))),'most',f2(hi(R.map(x=>x.halt))),' 1.5:',f2(med(R.map(x=>x.a))),' 3.5:',f2(med(R.map(x=>x.b))),'most',f2(hi(R.map(x=>x.b))),'never',R.filter(x=>x.b===null).length,' runs on',f2(med(R.map(x=>x.on))),' plant ahead m',f2(med(R.map(x=>x.best&&x.best.ah))),'plant slides cm',f2(100*med(R.map(x=>x.best&&x.best.sl))),'most',f2(100*hi(R.map(x=>x.best&&x.best.sl))),' runs with jump >15cm',R.filter(x=>x.jump>.15).length);}
  if(mode==='out'){for(const[dn,da]of[['ahead',0],['half',Math.PI/4],['side',Math.PI/2],['let go',null]]){const R=[];for(let n=0;n<N;n++){const h=r()*6.283,T=1.8+r()*1.2,sg=n%2?1:-1,g=da===null?null:h+sg*da,F=play(kind,[[0.2,h],[T,h+Math.PI],[T+.45,g]],T+3,over,h),i0=Math.round((T+.45)/DT);
     let x;if(g===null){let i=i0;while(i<F.length&&F.slice(i,i+24).some(f=>Math.hypot(...f.v)>.1))i++;const e=F[Math.min(F.length-1,i0+180)];x={a:(i-i0)*DT,b:e.pelvis[1],s:Math.hypot(e.toeL[0]-e.toeR[0],e.toeL[2]-e.toeR[2])};}
     else{const u=[Math.sin(g),Math.cos(g)];x={a:reach(F,i0,u,1.5),b:reach(F,i0,u,3.5)};// slip of the standing foot from the second throw until the other foot lands, 0.5 s at most
       let s=F[i0].down[0]&&F[i0].down[1]?(F[i0].slip[0]<F[i0].slip[1]?0:1):F[i0].down[0]?0:1,q=0;for(let i=i0+1;i<i0+60&&F[i].down[s]&&!(F[i].down[1-s]&&!F[i-1].down[1-s]);i++)q+=F[i].slip[s]===9?0:F[i].slip[s];x.s=q*100;}
     R.push(x);}console.log(nm,kind.padEnd(8),dn.padEnd(7),da===null?'stands after '+f2(med(R.map(x=>x.a)))+' hips '+f2(med(R.map(x=>x.b)))+' m, feet apart '+f2(med(R.map(x=>x.s))):'to 1.5: '+f2(med(R.map(x=>x.a)))+'  3.5: '+f2(med(R.map(x=>x.b)))+'  standing foot slides cm '+f2(med(R.map(x=>x.s)))+' most '+f2(hi(R.map(x=>x.s))));}}
  if(mode==='random'){const A=[],B=[];let jp=0,stay=0,nv=0;for(let n=0;n<N;n++){const l=[];let t=.2;for(let k=0;k<10;k++){l.push([t,Math.floor(r()*8)*Math.PI/4]);t+=.4+r()*.6;}const F=play(kind,l,l[9][0]+2.6,over,0),i0=Math.round(l[9][0]/DT),u=[Math.sin(l[9][1]),Math.cos(l[9][1])];A.push(reach(F,i0,u,1.5));const b=reach(F,i0,u,3.5);B.push(b);if(b===null)nv++;if(F.some((f,i)=>i>24&&f.jump>.15))jp++;
     let c=0;for(const f of F){c=/^102_2[3-8]/.test(f.clip)?c+DT:0;stay=Math.max(stay,c);}}
   const q9=a=>{a=a.filter(x=>x!==null).sort((x,y)=>x-y);return a[Math.floor(a.length*.9)];};console.log(nm,kind.padEnd(8),'1.5:',f2(med(A)),f2(q9(A)),' 3.5:',f2(med(B)),f2(q9(B)),'never',nv,' plays with a jump',jp,' longest stay in a slide clip',f2(stay));}
 }}
