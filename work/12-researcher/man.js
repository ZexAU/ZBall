// man.js: the man of Trial B. const m = Man.make(TRACKS, PLAN, PARAMS); m.step({x,z}) once every 1/120 s -> joints in the world. The recordings carry the body: where he goes is where the picked moves go.
//   go on or join: thirty times a second the plan is asked, for the place he is in, whether going on or one of the listed joins is better for what the stick wants
//   a join: the new move is laid so that the planted foot stays where it is; what is left between the two pictures dies away (BLEND)
//   a planted foot is nailed down; the leg is worked out to it
'use strict';
(function(root){
const DT=1/120,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),cl=(v,a,b)=>v<a?a:v>b?b:v,SD=['L','R'],len=(x,y,z)=>Math.hypot(x,y,z);
const b64=s=>typeof Buffer!=='undefined'?new Uint8Array(Buffer.from(s,'base64')):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const FEEL={half:.075,gap:.12,hedge:.1,from:.15,over:.35,flip:1.15};
function make(TRACKS,PLAN,P,opt={}){
 const K=TRACKS.keys,nk=K.length,TR=TRACKS.tracks,N=PLAN.N,TH=PLAN.TH,V={},I=Object.fromEntries(K.map((k,i)=>[k,i])),FL=K.map(k=>I[k.replace(/[LR]$/,c=>c==='L'?'R':'L')]),nodeT=new Int16Array(N),nodeQ=new Int16Array(N);
 for(const g in PLAN.V)V[g]=PLAN.V[g].buffer?PLAN.V[g]:new Uint16Array(b64(PLAN.V[g]).slice().buffer);
 PLAN.start.forEach((s,t)=>{const e=t+1<PLAN.start.length?PLAN.start[t+1]:N;for(let j=s;j<e;j++){nodeT[j]=t;nodeQ[j]=2*(j-s);}});
 const LEN={};{const t=TR[0],p=(q,k)=>[0,1,2].map(c=>t.P[(q*nk+I[k])*3+c]/1000),d=(a,b)=>{let s=0;for(let q=0;q<20;q++){const A=p(q,a),B=p(q,b);s+=len(A[0]-B[0],A[1]-B[1],A[2]-B[2])/20;}return s;};
  for(const[a,b]of[['pelvis','spine'],['spine','mid'],['mid','neck'],['neck','head'],['head','nose'],['mid','chest']])LEN[b]=d(a,b);LEN.shw=d('shL','shR')/2;LEN.hipw=d('hipL','hipR')/2;for(const s of SD)for(const[a,b]of[['sh','elbow'],['elbow','wrist'],['wrist','tip'],['hip','knee'],['knee','ankle'],['toe','ankle'],['toe','heel'],['toe','tiptoe']])LEN[b+s]=d(a+s,b+s);}
 // the stored values: joints seen from the running point; the feet's ankle, heel and tip seen from the ball of the foot
 const REL={};for(const s of SD)for(const k of['ankle','heel','tiptoe'])REL[I[k+s]]=I['toe'+s];
 const raw=(t,q,k,c)=>t.P[(q*nk+k)*3+c]/1000;
 function sample(ti,q,mir,O){const t=TR[ti],a=Math.min(t.n-1,Math.floor(q)),b=Math.min(t.n-1,a+1),r=q-a;for(let k=0;k<nk;k++){const s=mir?FL[k]:k,rel=REL[k]===undefined?-1:(mir?FL[REL[k]]:REL[k]);for(let c=0;c<3;c++){let A=raw(t,a,s,c),B=raw(t,b,s,c);if(rel>=0){A-=raw(t,a,rel,c);B-=raw(t,b,rel,c);}O[k*3+c]=(A+(B-A)*r)*(mir&&c===0?-1:1);}}return O;}
 const con=(ti,q,mir)=>{const t=TR[ti],c=t.C[Math.min(t.n-1,Math.round(q))];return mir?((c&1)<<1)|(c>>1):c;};
 const rootOf=(ti,q,mir)=>{const t=TR[ti],i=Math.min(t.n-2,Math.floor(q))*3,s=mir?-1:1;return[t.R[i]*s,t.R[i+1],t.R[i+2]*s];};   // a sixtieth of a second's way
 const at=(g,i,mir,th)=>{if(mir)th=-th;let k=th/(2*Math.PI)*TH;k=((k%TH)+TH)%TH;const a=Math.floor(k),r=k-a,A=V[g];return(A[i*TH+a%TH]*(1-r)+A[i*TH+(a+1)%TH]*r)/5000;};
 const info=new Array(N);for(let i=0;i<N;i++){const t=TR[nodeT[i]],q=nodeQ[i],g=k=>[0,1,2].map(c=>raw(t,q,I[k],c)),L=g('toeL'),R=g('toeR');info[i]={vx:t.R[q*3]*60,vz:t.R[q*3+1]*60,w:t.R[q*3+2]+(t.R[q*3+5]||0),hip:raw(t,q,0,1),c:t.C[q],apart:Math.hypot(L[0]-R[0],L[2]-R[2])};info[i].v=Math.hypot(info[i].vx,info[i].vz);}
 const mirInfo=(f,m)=>m?{vx:-f.vx,vz:f.vz,v:f.v,w:-f.w,hip:f.hip,c:f.c,apart:f.apart}:f;
 const m={x:0,z:0,yaw:0,t:0,ti:0,q:0,mir:0,rate:1,since:9,goal:'stop',joins:0,log:[],feet:{L:{},R:{}},stick:{x:0,z:0},FEEL,TR,info,nodeT,PLAN};
 const B=new Float32Array(nk*3),Bp=new Float32Array(nk*3),D=new Float32Array(nk*3),Dw=new Float32Array(nk*3),Dv=new Float32Array(nk*3),ox=new Float64Array(nk*3),ov=new Float64Array(nk*3),tmp=new Float32Array(nk*3),tmp2=new Float32Array(nk*3);
 m.reset=(clip=opt.from||'102_32',x=0,z=0,yaw=0)=>{m.ti=TR.findIndex(t=>t.id===clip);m.q=0;m.mir=0;m.x=x;m.z=z;m.yaw=yaw;m.t=0;m.since=9;m.goal='stop';m.th=0;m.flips=[];m.push=-9;m.mix=0;m.still=9;m.lastDir=null;m.joins=0;m.log=[];ox.fill(0);ov.fill(0);sample(m.ti,0,0,B);D.set(B);m.first=true;m.feet={L:{},R:{}};m.stuck=0;return m;};
 // WHAT THE STICK WANTS. A stick thrown over (more than 100 degrees) shortly after it was last thrown over, or shortly after it was first pushed, is a man making up his mind: the low, ready look, from which, as the stick stays, the run takes over little by little (FEEL.from, FEEL.over); a push out of a stand to the side or back begins the same way (FEEL.hedge)
 const d_=m=>m.th;
 function want(s){const mag=Math.hypot(s.x,s.z);if(mag>.35){const d=Math.atan2(s.x,s.z);if(m.still>.12){m.push=m.t;m.fromStand=Math.hypot(Dv[0],Dv[2])<.8;m.lastDir=d;}else if(Math.abs(wrap(d-m.lastDir))>1.75){m.flips.push(m.t);m.lastDir=d;m.changed=true;}
   if(Math.abs(wrap(d-m.th))>.35)m.changed=true;if(Math.abs(wrap(d-m.lastDir))<=1.75&&Math.abs(wrap(d-m.th))<.05)m.lastDir=d;m.th=d;m.still=0;}else m.still+=DT;
  let g='run';if(m.still>.06&&(mag<=.35))g=m.still>.08?'stop':m.goal;const f=m.flips,l=f[f.length-1],p=f.length>1?f[f.length-2]:-9;if(g==='run'&&l!==undefined&&(l-p<FEEL.flip||l-m.push<.7)&&m.t-l<FEEL.from+FEEL.over)g='ready';m.mix=g==='ready'?cl((m.t-l-FEEL.from)/FEEL.over,0,1):0;if(g==='run'&&FEEL.hedge&&m.t-m.push<FEEL.hedge&&m.fromStand&&Math.abs(wrap(d_(m)-m.yaw))>.8){g='ready';m.mix=.5;}if(g!==m.goal){m.goal=g;m.changed=true;}}
 function val(g,i,mir,th){return m.mix>0?(1-m.mix)*at(g,i,mir,th)+m.mix*at('run',i,mir,th):at(g,i,mir,th);}
 function decide(){const node=PLAN.start[m.ti]+Math.floor(m.q/2),e=PLAN.ED[node]||[],g=m.goal,th=wrap(m.th-m.yaw),f=mirInfo(info[node],m.mir),end=node+1>=N||nodeT[node+1]!==m.ti;
  let best=1e9,pick=null;if(!end){let t2=wrap(th-f.w),bc=0;if(g==='run'){const s=P.steer(f.v)/30,u=cl(t2,-s,s);t2-=u;bc=P.bendCost*Math.abs(u);}best=bc+((1-m.mix)*P.stage(g,f,th)+(m.mix>0?m.mix*P.stage('run',f,th):0)+P.pen(g,TR[m.ti].id,TR[m.ti].kind))/30+P.gamma*val(g,node+1,m.mir,t2)-.012;}
  if(!end&&best<9&&m.since<(m.changed?.05:FEEL.gap))return;
  for(let k=0;k<e.length;k+=2){const j=e[k+1]>>1,mi=(e[k+1]&1)^m.mir,c=P.joinCost(e[k]/10)+val(g,j,mi,th);if(c<best){best=c;pick=[j,mi,e[k]/10];}}
  if(!pick&&end){m.stuck++;let b=1e9;for(let j=0;j<N;j++)for(const mi of[0,1]){if(j%3)continue;const c=info[j],w=at(g,j,mi,th)+.4*Math.abs(c.v-f.v)+(c.c&&f.c?0:.5);if(w<b){b=w;pick=[j,mi,30];}}}
  if(pick)join(...pick);m.changed=false;}
 function join(j,mi,d){const ti=nodeT[j],q=nodeQ[j],co=con(ti,q,mi),s=Math.sin(m.yaw),c=Math.cos(m.yaw);sample(ti,q,mi,tmp);sample(ti,Math.min(TR[ti].n-1,q+1),mi,tmp2);let dx=0,dz=0,n=0;
  for(const S of SD)if(m.feet[S].down&&co&(S==='L'?1:2)){const k=I['toe'+S]*3;dx+=D[k]-tmp[k];dz+=D[k+2]-tmp[k+2];n++;}if(n){dx/=n;dz/=n;}else{dx=D[0]-tmp[0];dz=D[2]-tmp[2];}
  m.x+=dx*c+dz*s;m.z+=dz*c-dx*s;const r=rootOf(ti,q,mi);
  for(let k=0;k<nk;k++){const rel=REL[k]!==undefined,i=k*3,vx=Dv[i]*c-Dv[i+2]*s,vz=Dv[i]*s+Dv[i+2]*c;ox[i]=D[i]-(rel?0:dx)-tmp[i];ox[i+1]=D[i+1]-tmp[i+1];ox[i+2]=D[i+2]-(rel?0:dz)-tmp[i+2];
   ov[i]=vx-((tmp2[i]-tmp[i])*60+(rel?0:r[0]*60+r[2]*60*tmp[i+2]));ov[i+1]=Dv[i+1]-(tmp2[i+1]-tmp[i+1])*60;ov[i+2]=vz-((tmp2[i+2]-tmp[i+2])*60+(rel?0:r[1]*60-r[2]*60*tmp[i]));{const l=len(ov[i],ov[i+1],ov[i+2]),lim=1.2+9*len(ox[i],ox[i+1],ox[i+2]);if(l>lim)for(let a=0;a<3;a++)ov[i+a]*=lim/l;}
   if(!rel){D[i]-=dx;D[i+2]-=dz;}}
  m.log.push({t:+m.t.toFixed(3),from:TR[m.ti].id+(m.mir?'m':''),at:+(TR[m.ti].t0+m.q/60).toFixed(2),to:TR[ti].id+(mi?'m':''),in:+(TR[ti].t0+q/60).toFixed(2),d,goal:m.goal});m.ti=ti;m.q=q;m.mir=mi;m.since=0;m.joins++;}
 m.step=s=>{want(s);const cell=Math.floor(m.q/2);if(cell!==m.cell||m.changed){decide();m.cell=Math.floor(m.q/2);}
  // on by a hundred-and-twentieth of a second. The rate: a jog slower than the stick asks for is hurried a little
  const nd=PLAN.start[m.ti]+Math.min(Math.floor(m.q/2),(TR[m.ti].n>>1)-2),f=info[nd]||info[0];let want_=1;if(m.goal==='run'&&f.v>3&&Math.abs(wrap(m.th-m.yaw))<.6)want_=cl(P.jog/f.v,.92,1.15);else if(m.goal!=='stop'&&f.v<3)want_=P.hurry||1;m.rate+=(want_-m.rate)*.06;
  const r=rootOf(m.ti,m.q,m.mir),k=m.rate/2,c0=Math.cos(m.yaw),s0=Math.sin(m.yaw);m.x+=(r[0]*c0+r[1]*s0)*k;m.z+=(r[1]*c0-r[0]*s0)*k;m.yaw+=r[2]*k;let st=0;if(m.goal==='run'){const a=P.steer(f.v)*DT,d=wrap(m.th-m.yaw);st=cl(d,-a,a);m.yaw+=st;}m.steered=st/DT;m.q=Math.min(TR[m.ti].n-1.001,m.q+k);m.since+=DT;m.t+=DT;
  sample(m.ti,m.q,m.mir,B);const co=con(m.ti,m.q,m.mir),y=1.386/FEEL.half,e=Math.exp(-y*DT);let left=0;
  for(let i=0;i<nk*3;i++){const j=ov[i]+ox[i]*y;ox[i]=e*(ox[i]+j*DT);ov[i]=e*(ov[i]-j*y*DT);D[i]=B[i]+ox[i];}for(let kk=0;kk<nk;kk++)left+=len(ox[kk*3],ox[kk*3+1],ox[kk*3+2])/nk;m.left=left;
  return fix(co);};
 const J={feet:{}};
 function fix(co){const c=Math.cos(m.yaw),s=Math.sin(m.yaw),g=k=>{const i=I[k]*3;return{x:D[i],y:D[i+1],z:D[i+2]};},add=(a,b,k=1)=>({x:a.x+b.x*k,y:a.y+b.y*k,z:a.z+b.z*k}),sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z}),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,un=(a,l=1)=>{const n=l/(len(a.x,a.y,a.z)||1e-9);return{x:a.x*n,y:a.y*n,z:a.z*n};},o={};
  let pel=g('pelvis');m.slid=0;const FT={};
  for(const S of SD){const F=m.feet[S],bit=S==='L'?1:2,i=I['toe'+S]*3;let t=g('toe'+S);const rec=!!(co&bit);if(rec&&!F.down&&t.y<.075){F.down=true;const X=t.x,Z=t.z;F.x=m.x+X*c+Z*s;F.z=m.z+Z*c-X*s;F.fall=true;}else if(!rec&&F.down){F.down=false;}
   if(F.down){const X=F.x-m.x,Z=F.z-m.z;t={x:X*c-Z*s,y:t.y,z:X*s+Z*c};ox[i]=t.x-B[i];ox[i+2]=t.z-B[i+2];ov[i]=ov[i+2]=0;}
   if(t.y<.0285)t.y=.0285;const a=un(g('ankle'+S),LEN['ankle'+S]),h=un(g('heel'+S),LEN['heel'+S]),p=un(g('tiptoe'+S),LEN['tiptoe'+S]);if(t.y+h.y<.0285)h.y=.0285-t.y;if(t.y+p.y<.0285)p.y=.0285-t.y;FT[S]={t,a,h,p};}
  const hl=un(sub(g('hipL'),g('hipR'))),leg=LEN.kneeL+LEN.ankleL_||0;
  // a leg that would have to be longer than it is: the heel comes up, then the hips come down, then the foot gives way
  for(const S of SD){const sg=S==='L'?1:-1,L=(LEN['knee'+S]+shin[S])*.9985,f=FT[S];for(let n=0;n<14;n++){const hip=add(pel,hl,sg*LEN.hipw),an=add(f.t,f.a),d=sub(an,hip),l=len(d.x,d.y,d.z);if(l<=L)break;const over=l-L;if(m.feet[S].down&&n<9){const up=un({x:f.a.x-d.x/l*over*2.2,y:f.a.y-d.y/l*over*2.2,z:f.a.z-d.z/l*over*2.2},LEN['ankle'+S]);const lift=up.y-f.a.y;f.a=up;f.h={x:f.h.x*.97,y:f.h.y+lift*1.5,z:f.h.z*.97};f.h=un(f.h,LEN['heel'+S]);pel=add(pel,{x:0,y:-Math.min(over,.004),z:0});}
     else{f.t=add(f.t,d,-over/l);if(m.feet[S].down){m.slid=Math.max(m.slid,over);const X=f.t.x,Z=f.t.z;m.feet[S].x=m.x+X*c+Z*s;m.feet[S].z=m.z+Z*c-X*s;}}}}
  o.pelvis=pel;const mv=sub(pel,g('pelvis')),q=k=>add(g(k),mv);o.spine=add(pel,un(sub(q('spine'),pel),LEN.spine));o.mid=add(o.spine,un(sub(g('mid'),g('spine')),LEN.mid));o.neck=add(o.mid,un(sub(g('neck'),g('mid')),LEN.neck));o.chest=add(o.mid,un(sub(g('chest'),g('mid')),LEN.chest));o.head=add(o.neck,un(sub(g('head'),g('neck')),LEN.head));o.nose=add(o.head,un(sub(g('nose'),g('head')),LEN.nose));
  const cl_=un(sub(g('shL'),g('shR')));for(const S of SD){const sg=S==='L'?1:-1;o['sh'+S]=add(o.chest,cl_,sg*LEN.shw);o['elbow'+S]=add(o['sh'+S],un(sub(g('elbow'+S),g('sh'+S)),LEN['elbow'+S]));o['wrist'+S]=add(o['elbow'+S],un(sub(g('wrist'+S),g('elbow'+S)),LEN['wrist'+S]));o['tip'+S]=add(o['wrist'+S],un(sub(g('tip'+S),g('wrist'+S)),LEN['tip'+S]));
   const hip=o['hip'+S]=add(pel,hl,sg*LEN.hipw),f=FT[S],an=add(f.t,f.a),d=sub(an,hip),l=Math.min(len(d.x,d.y,d.z),LEN['knee'+S]+shin[S]-1e-4),u=un(d),A=LEN['knee'+S],C=shin[S],cs=cl((A*A+l*l-C*C)/(2*A*l),-1,1),sn=Math.sqrt(1-cs*cs);let kp=sub(q('knee'+S),hip);kp=add(kp,u,-dot(kp,u));const kl=len(kp.x,kp.y,kp.z),pp=m.pole[S]||un(kp),w=cl(kl/.06,0,1)*.2;kp=un(add({x:pp.x*(1-w),y:pp.y*(1-w),z:pp.z*(1-w)},un(kp),w));kp=un(add(kp,u,-dot(kp,u)));m.pole[S]=kp;
   o['knee'+S]=add(add(hip,u,A*cs),kp,A*sn);o['ankle'+S]=an;o['toe'+S]=f.t;o['heel'+S]=add(f.t,f.h);o['tiptoe'+S]=add(f.t,f.p);}
  // into the world, and its speed there, for the next join
  for(let k=0;k<nk;k++){const p=o[K[k]],i=k*3,X=m.x+p.x*c+p.z*s,Z=m.z+p.z*c-p.x*s,rel=REL[k];J[K[k]]={x:X,y:p.y,z:Z};tmp[i]=X;tmp[i+1]=p.y;tmp[i+2]=Z;}
  for(let k=0;k<nk;k++){const i=k*3,r=REL[k];for(let a=0;a<3;a++){const v=(tmp[i+a]-Dw[i+a])*120-(r===undefined?0:(tmp[r*3+a]-Dw[r*3+a])*120);tmp2[i+a]=m.first?0:v;}}Dv.set(tmp2);Dw.set(tmp);
  for(let k=0;k<nk;k++){const p=o[K[k]],r=REL[k]===undefined?null:o[K[REL[k]]],i=k*3;D[i]=p.x-(r?r.x:0);D[i+1]=p.y-(r?r.y:0);D[i+2]=p.z-(r?r.z:0);}
  m.first=false;for(const S of SD)J['palm'+S]={x:(J['wrist'+S].x+J['tip'+S].x)/2,y:(J['wrist'+S].y+J['tip'+S].y)/2,z:(J['wrist'+S].z+J['tip'+S].z)/2};J.falls=[];for(const S of SD){const F=m.feet[S],sg=S==='L'?1:-1;const h=J['heel'+S],t=J['toe'+S];J.feet[sg]={st:F.down?'plant':'swing',yaw:Math.atan2(t.x-h.x,t.z-h.z)};if(F.fall){F.fall=false;J.falls.push({s:sg,x:t.x,z:t.z,yaw:J.feet[sg].yaw});}}
  return J;}
 m.pole={};const shin={};for(const s of SD){let a=0;for(let q=0;q<20;q++){const t=TR[0],p=k=>[0,1,2].map(c=>raw(t,q,I[k],c)),A=p('knee'+s),B_=p('ankle'+s);a+=len(A[0]-B_[0],A[1]-B_[1],A[2]-B_[2])/20;}shin[s]=a;}
 m.headR=.0;return m.reset();}
if(typeof process!=='undefined'&&process.env&&process.env.FEEL)Object.assign(FEEL,JSON.parse(process.env.FEEL));
const Man={make,FEEL};if(typeof module!=='undefined')module.exports=Man;else root.Man=Man;
})(typeof window!=='undefined'?window:globalThis);
