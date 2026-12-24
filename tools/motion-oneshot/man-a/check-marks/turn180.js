// turn180.js FOLDER N ball(1/0): random stick up to a throw right back at any speed/facing; one row per entered set
const q=require('./count.js'),{manOf}=require('./marks.js');const [,,D,N=200,BALL=1]=process.argv,man=manOf(D),DT=1/120;
const rows=[];let k=0,asked=0,seed=0;
while(rows.length<+N&&seed<4000){seed++;let s=(seed*7919+13)%2147483647;const R=()=>(s=s*48271%2147483647)/2147483647;for(let i=0;i<5;i++)R();
 const m=man.make({});if(!+BALL){m.ballOf=null;m.ball=0;}let cur=[0,0],from=[0,0],to=[0,0],t0=0,next=.5,prev=null,row=null,thrown=false,tEnd=99;const over=.06+.08*R(),quick=R()<.5,W=1.5+R()*3;
 for(let i=0;i*DT<Math.min(12,tEnd);i++){const t=i*DT;if(t>=next&&!thrown){from=cur;t0=t;if(t>W){const h=Math.atan2(m.vx,m.vz)+ (R()-.5)*.8,v=Math.hypot(m.vx,m.vz);if(v>2.2){to=[-Math.sin(h),-Math.cos(h)];thrown=true;tEnd=t+1.6;}else{const a=R()*6.283;to=[Math.sin(a),Math.cos(a)];}}else{const a=R()*6.283;to=[Math.sin(a),Math.cos(a)];}next=t+(quick?.3+.6*R():.8+1.2*R());}
  const u=Math.min(1,(t-t0)/over);cur=[from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u];const was=m.mode;const J=man.step(m,{x:cur[0],z:cur[1],low:false},DT),f={J,vx:m.vx,vz:m.vz};const c=q.one(f,prev);prev=f;
  if(m.mode==='set'&&was!=='set'){row={seed,t,yl:Math.abs(m.yawLeft)*57.3,v:c.sp,fv:0,n:0,face:Math.abs(Math.atan2(Math.sin(Math.atan2(m.vx,m.vz)-m.yaw),Math.cos(Math.atan2(m.vx,m.vz)-m.yaw)))*57.3,vm:0};rows.push(row);}
  if(row&&t<row.t+.9)row.vm=Math.max(row.vm,c.v);}}
const b=[0,20,40,60,80,100,130,181];for(let i=0;i<7;i++){const r=rows.filter(x=>x.yl>=b[i]&&x.yl<b[i+1]);const v=r.map(x=>x.vm).sort((a,c)=>a-c);console.log(D,'turn needed',b[i]+'-'+b[i+1],'n',r.length,'hips most: middle',v.length?v[v.length>>1].toFixed(1):'-','most',v.length?v[v.length-1].toFixed(1):'-','over 5.2:',v.filter(x=>x>5.2).length);}
console.log('sets',rows.length,'of plays',seed,'over 5.2',rows.filter(x=>x.vm>5.2).length);if(process.env.V)rows.filter(x=>x.vm>5.2).forEach(x=>console.log(JSON.stringify(x)));
