// blind.js : twelve films without names. Who is in which is drawn by lot and written to blind/key.json, not printed.
// Each film: side view above, front view below. blind/NN.mp4 (30 a second) and blind/NN.jpg (24 pictures, 1/12 s apart).
const fs=require('fs'),cp=require('child_process'),cr=require('crypto'),W=__dirname+'/../33-researcher/',O=__dirname+'/blind/';
const {open,plain}=require(W+'draw33.js'),men=require(W+'men33.js'),P19=require(W+'pool19.js'),clean=require(W+'clean.js'),PM=require(W+'player-man.js');
const rnd=()=>cr.randomInt(1e9)/1e9,pick=a=>a[cr.randomInt(a.length)];
const REC={stand:[['06_11',()=>rnd()*4],['06_10',()=>rnd()*4],['06_12',()=>rnd()*4.8],['06_13',()=>3+rnd()*30]],walk:[['06_02',()=>.6]],run:[['102_32',()=>.05]]},LEN={stand:5,walk:5,run:2.4};
let slots;for(;;){slots=['stand','stand','stand','stand','stand','walk','walk','walk','run','run','run','run'].map(sc=>({sc,who:rnd()<.38?'rec':pick(['one','two','F'])}));
 const n=k=>slots.filter(s=>s.who===k).length;if(n('rec')>=3&&['one','two','F'].every(k=>n(k)>=1)&&slots.filter(s=>s.who==='rec'&&s.sc!=='stand').length<=2&&!['walk','run'].some(sc=>slots.filter(s=>s.who==='rec'&&s.sc===sc).length>1))break;}
const used=new Set();for(const s of slots){if(s.who==='rec'){let c;do c=pick(REC[s.sc]);while(used.has(c[0]));used.add(c[0]);s.clip=c[0];s.t0=c[1]();}else s.t0=4+rnd()*4;s.turn=rnd()*6.283;s.speed=s.sc==='walk'?.32+rnd()*.1:1;}
for(let i=11;i>0;i--){const j=cr.randomInt(i+1);[slots[i],slots[j]]=[slots[j],slots[i]];}
const G=(c,f,k)=>[0,1,2].map(i=>c.raw[f*P19.W+P19.ix[k]+i]/1e3);
function rec(s,T){const c=P19.clips.find(c=>c.id===s.clip);clean(c,P19.ix);const pc=PM.clips.find(p=>p.id===c.id&&!p.mir),src=require(W+'pool-players.js').clips.find(p=>p.id===c.id),off=pc?Math.round((src.from-(c.from||0))*60):0;
 const inHand=(f,h)=>{f=Math.max(0,Math.min(c.n-1,f));const n=h?'R':'L',w=G(c,f,'wrist'+n),t=G(c,f,'tip'+n),a=G(c,f,'hipL'),b=G(c,f,'hipR'),y=Math.atan2(-(a[2]-b[2]),a[0]-b[0]),i=pc?Math.max(0,Math.min(pc.n-1,f-off)):0,l=pc?[0,1,2].map(k=>PM.balls.LAY[(pc.f0+i)*3+k]):[0,-1,0],C=Math.cos(y),S=Math.sin(y);
  return[(w[0]+t[0])/2+.135*(l[0]*C+l[2]*S),(w[1]+t[1])/2+.135*l[1],(w[2]+t[2])/2+.135*(-l[0]*S+l[2]*C)];};
 const F=[];for(let i=0;i<T*30;i++){const f=Math.min(c.n-1,Math.round(s.t0*60)+i*2),t=f/60,J={headR:.107};for(const k of P19.keys)J[k]=G(c,f,k);let b;
  for(let k=0;k<c.ev.length&&!b;k++){const e=c.ev[k],m=e[3]===null?e[0]+.3:e[3];if(t<e[0])b=inHand(f,k?c.ev[k-1][4]??e[1]:e[1]);else if(t<=m){const A=inHand(Math.round(e[0]*60),e[1]),B=e[3]===null?A:inHand(Math.round(m*60),e[4]),D=m-e[0],td=e[2]-e[0]>.05?e[2]-e[0]:D*.42,q=t-e[0],u=q/D,fall=(h0,h1,d,x)=>h0+((h1-h0+4.905*d*d)/d)*x-4.905*x*x;b=[A[0]+(B[0]-A[0])*u,q<td?fall(A[1],.12,td,q):fall(.12,B[1],D-td,q-td),A[2]+(B[2]-A[2])*u];}}
  if(!b)b=inHand(f,c.ev[c.ev.length-1][4]??1);F.push({J,b});}return F;}
function our(s,T){const M=men(s.who),m=M.make({x:0,z:0,yaw:0}),F=[];let z=0;for(let i=0;i<Math.round((s.t0+T)*120);i++){const w=s.sc==='stand'?0:i>240?s.speed:0;z+=Math.max(-.084,Math.min(.084,w-z));const J=M.step(m,{x:0,z},1/120),k=i-Math.round(s.t0*120);if(k>=0&&k%4===0)F.push({J:plain(J),b:[m.ballOf.x,m.ballOf.y,m.ballOf.z]});}return F;}
(async()=>{fs.mkdirSync(O,{recursive:true});fs.writeFileSync(O+'key.json',JSON.stringify(slots.map((s,i)=>({film:i+1,...s})),null,1));const w=300,h=330,D=await open(w,h);
 await D.page.evaluate(([w,h])=>{const mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c.getContext('2d');};window.V=mk(w*2,h);window.K=mk(12*150,4*225);window.ONE=(m,v1,v2,k)=>{SHOT([m],v1);const c=document.getElementById('c');V.drawImage(c,0,0);if(k>=0)K.drawImage(c,37,0,225,330,(k%12)*150,(k<12?0:2)*225,150,225);SHOT([m],v2);V.drawImage(c,w,0);if(k>=0)K.drawImage(c,37,0,225,330,(k%12)*150,(k<12?1:3)*225,150,225);return V.canvas.toDataURL('image/jpeg',.88);};},[w,h]);
 for(let n=0;n<12;n++){const s=slots[n],T=LEN[s.sc],F=s.who==='rec'?rec(s,T):our(s,T),C=Math.cos(s.turn),S=Math.sin(s.turn),o=F[0].J.pelvis,rot=p=>[(p[0]-o[0])*C+(p[2]-o[2])*S,p[1],-(p[0]-o[0])*S+(p[2]-o[2])*C];
  for(const f of F){for(const k in f.J)if(Array.isArray(f.J[k]))f.J[k]=rot(f.J[k]);f.b=rot(f.b);}
  const nm=String(n+1).padStart(2,'0'),ff=cp.spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-pix_fmt','yuv420p','-crf','25',O+nm+'.mp4']);let yaw=null,at=null;const pics=[];
  for(let i=0;i<F.length;i++){const J=F[i].J,y=Math.atan2(-(J.hipL[2]-J.hipR[2]),J.hipL[0]-J.hipR[0]);yaw=yaw===null?y:yaw+.08*Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw));at=at?[at[0]+(J.pelvis[0]-at[0])*.4,.95,at[2]+(J.pelvis[2]-at[2])*.4]:[J.pelvis[0],.95,J.pelvis[2]];
   const k=s.sc==='run'?(i%3===0&&i/3<24?i/3:-1):(i%4===0&&i/4<24?i/4:-1);const m={J,ball:F[i].b},u=await D.page.evaluate(([m,a,b,k])=>ONE(m,a,b,k),[m,{yaw:yaw-Math.PI/2,tilt:8,hh:1.15,at},{yaw,tilt:10,hh:1.15,at},k]);pics.push(Buffer.from(u.split(',')[1],'base64'));}
  for(let r=0;r<(s.sc==='run'?2:1);r++)for(const p of pics)if(!ff.stdin.write(p))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();await new Promise(r=>ff.on('close',r));
  fs.writeFileSync(O+nm+'.jpg',Buffer.from((await D.page.evaluate(()=>K.canvas.toDataURL('image/jpeg',.85))).split(',')[1],'base64'));}
 await D.close();console.log('done');})();
