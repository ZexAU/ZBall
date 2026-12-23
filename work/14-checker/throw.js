// my own throws and my own measuring, from joint places only.  node throw.js SET SPEED WAYS [detail]
// moments: 20 of a stride at (i+0.37)/20, five jogs (lot 11..15): none of them the researcher's. Uses the researcher's player.js only to get joints.
'use strict';
const P=require('../14-researcher/player.js');const [,,SET='p9',V='4.5',WAYS='abcde',DET]=process.argv,F=120,sp=V/4.5,N=20,LOTS=[11,12,13,14,15];
const J1=['pelvis','neck','head','elbowL','elbowR','wristL','wristR','palmL','palmR','hipL','hipR','kneeL','kneeR','ankleL','ankleR','toeL','toeR'],O={L:'R',R:'L'};
const med=a=>{a=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},rg=(a,d=2)=>{const b=a.filter(x=>x!=null&&isFinite(x));return `${med(a).toFixed(d)} [${Math.min(...b).toFixed(d)}-${Math.max(...b).toFixed(d)}]${b.length<a.length?' miss '+(a.length-b.length):''}`};
const touch=(J,s)=>J['toe'+s].y<0.03?'toe':J['heel'+s].y<0.062?'heel':null;
function run(way,ph,lot){const m=P.make(way,SET,{lot,v:+V});let J,pu,i=0;const go={x:sp,z:0};for(;i<200;i++)J=m.step(1/F,go);
  for(;;i++){pu=m.g.B.rm.u;J=m.step(1/F,go);const u=m.g.B.rm.u,d=((ph-pu)%1+1)%1,e=((u-pu)%1+1)%1;if(d<=e||i>2000)break;}
  const fr=[J];const back={x:-1,z:0};let ph1=[];for(let k=0;k<168;k++){J=m.step(1/F,back);fr.push(J);ph1.push(m.phase);}
  const r={u:ph},x=k=>fr[k].pelvis.x,v=k=>(x(k)-x(k-1))*F;r.set=ph1.indexOf('set');r.out=ph1.indexOf('out');
  let h=null;for(let k=1;k<fr.length;k++)if(v(k)<0.15){h=k;break;}r.halt=h/F;const H=h??fr.length-1;r.runon=x(H)-x(0);
  const kf=fr[H].ankleL.x>fr[H].ankleR.x?'L':'R',sf=O[kf];r.kf=kf;
  // kicking foot: comes down for good before the halt; the leg sets out when it last passes the standing foot
  let l=H;while(l>1&&touch(fr[l],kf))l--;r.land=(l+1)/F;let g=l;while(g>0&&fr[g]['ankle'+kf].x>fr[g]['ankle'+sf].x)g--;r.go=g?(g+1)/F:0;
  r.spread=fr[H]['ankle'+kf].x-fr[H]['ankle'+sf].x;r.ahead=fr[Math.min(l+1,H)]['ankle'+kf].x-fr[Math.min(l+1,H)].pelvis.x;
  let sl={L:0,R:0};for(let k=1;k<=H;k++)for(const s of ['L','R']){const c=touch(fr[k],s);if(c&&touch(fr[k-1],s)===c)sl[s]+=Math.hypot(fr[k][c+s].x-fr[k-1][c+s].x,fr[k][c+s].z-fr[k-1][c+s].z);}
  r.slide=(sl.L+sl.R)*100;r.slK=sl[kf]*100;r.slS=sl[sf]*100;
  let jm=0,jw='',jt=0,ja=0,br=0;for(let k=2;k<=H;k++)for(const j of J1){const a=fr[k][j],b=fr[k-1][j],c=fr[k-2][j],q=Math.hypot(a.x-2*b.x+c.x,a.y-2*b.y+c.y,a.z-2*b.z+c.z)*F;if(q>jm){jm=q;jw=j;jt=k/F;}}
  r.jump=jm;r.jw=jw;r.jt=jt;for(let k=7;k<=H;k++){const a=(v(k-6+0)-v(k))/(6/F);br=Math.max(br,a);}r.brake=br/9.81;
  r.minhip=Math.min(...fr.slice(0,H+1).map(f=>f.pelvis.y));let st=0;for(let k=0;k<=H;k++)for(const s of ['L','R']){const a=fr[k]['hip'+s],b=fr[k]['ankle'+s];st=Math.max(st,Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z));}r.leg=st*100;r.under=Math.max(0,-Math.min(...fr.slice(0,H+1).flatMap(f=>['toeL','toeR','heelL','heelR'].map(j=>f[j].y))))*100;
  // both feet off the floor
  let air=0;for(let k=0;k<=H;k++)if(!touch(fr[k],'L')&&!touch(fr[k],'R'))air++;r.air=air/F;return r;}
const S={};for(const w of WAYS){const R=[];for(const lot of LOTS)for(let i=0;i<N;i++)R.push(run(w,(i+0.37)/N,lot));S[w]=R;const g=k=>R.map(r=>r[k]);
  console.log(`${w} ${SET} ${V} n=${R.length} go ${rg(g('go'))} land ${rg(g('land'))} halt ${rg(g('halt'))} runon ${rg(g('runon'))}\n   slide ${rg(g('slide'),1)} kick ${rg(g('slK'),1)} stand ${rg(g('slS'),1)} | jump ${rg(g('jump'),1)} | brake g ${rg(g('brake'))} | leg cm ${rg(g('leg'),1)} | under floor cm ${rg(g('under'),1)} | airborne ${rg(g('air'))} spread ${rg(g('spread'))}`);
  if(DET)for(let i=0;i<N;i++){const q=R.filter(r=>Math.abs(r.u-(i+0.37)/N)<1e-9),f=(k,d=2)=>med(q.map(r=>r[k])).toFixed(d);const wj=q.reduce((a,b)=>b.jump>a.jump?b:a);console.log(`   u ${((i+0.37)/N).toFixed(3)} go ${f('go')} land ${f('land')} halt ${f('halt')} on ${f('runon')} slide ${f('slide',1)} jump ${f('jump',1)} worst ${wj.jump.toFixed(1)} ${wj.jw}@${wj.jt.toFixed(2)} foot ${q.map(r=>r.kf).join('')} spread ${f('spread')}`);}}
