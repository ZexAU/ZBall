// one-person.js (Mediator, M207): one against one of ?man=new played by a person with a plan, headless. node mediator/checks/one-person.js ATTACK GUARD [GAMES] [SEED]
// ATTACK: drive (round his shoulder, a layup from 4 m), bot (the page's own bot plays your side), fake (run at him, L2 and the stick back, shoot), fakewait (the same, shoots when he sees 1.5 m), back (L2 held straight at the rim), three (stands and shoots over him), stand (holds the ball still)
// GUARD: stand (no hand on the pad), shadow (between man and rim), l2 (the same with L2), block (l2 and a jump at the shot). Prints possessions, points, how open each shot was, how the ball was lost
'use strict';
const fs=require('fs'),path=require('path'),{createContext,bootFiles,ROOT}=require('../../sim/context');
const MF=fs.readFileSync(path.join(ROOT,'src/boot.js'),'utf8').match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s=>s.slice(1,-1));
const [,,ATK='fake',GRD='shadow',N='3',S0='1']=process.argv;
(async()=>{const sum={you:{poss:0,pts:0,fga:0,fgm:0,tov:0,steal:0},bot:{poss:0,pts:0,fga:0,fgm:0,tov:0,steal:0}},shots=[],reach=[],why={};let T=0,err=0;
for(let i=0;i<+N;i++){const g=await createContext({seed:+S0+i,log:true,files:[...bootFiles().slice(0,-1),...MF,'main']});g.run('var __manVisit=true;nmStart();camYaw=isoYawTarget=0;omStart();');
g.run(`var __S={t0:null,ph:0,at:0,up:false,ask:0,shots:[],reach:[],ps:null,near:99,g:0,jump:0,pd:null};const process_ASK='${process.env.ASK||''}',__A='${ATK}',__G='${GRD}';
var __person=()=>{const S=__S,o={...BOT_NEUTRAL},b=ballBody.translation(),H=HOOPS[0],me=CTX.att===H1,p=me?playerBody.translation():defBody.translation();
 if(rules.phase!=='live'){S.t0=null;S.ask=0;S.ph=0;return o;}
 if(me&&(ctl.state!=='free'||ctl.pending)){const t=defBody.translation(),d=Math.hypot(H.x-p.x,H.z-p.z),ux=(H.x-p.x)/d,uz=(H.z-p.z)/d,gap=Math.hypot(t.x-p.x,t.z-p.z),al=(t.x-p.x)*ux+(t.z-p.z)*uz,la=(t.x-p.x)*uz-(t.z-p.z)*ux,pd=ctl.pending;if(S.t0===null){S.t0=simTime;S.ph=0;S.ask=0;S.near=99;S.side=Math.random()<.5?1:-1;}S.near=Math.min(S.near,d);
  const shoot=()=>{if(!S.ask){S.ask=simTime;S.up=false;S.ag=gap;}if(!S.up&&(!pd||!pd.held||shotMeterValue(pd)<shooterRelease(pl).at-.01)&&simTime-S.ask<1.6)o.rs={x:0,y:1,m:1};else S.up=true;if(__A==='drive'&&d>1)Object.assign(o,botStick(ux,uz,1),{rs:o.rs});if(S.up&&!pd&&simTime-S.ask>2)S.ask=0;return o;};
  if(S.ask)return shoot();if(!rules.cleared)return Object.assign(o,botStick(-ux,-uz,1));const late=rules.shot<3;
  if(__A==='stand')return o;if(late)return shoot();
  if(__A==='three')return simTime-S.t0>1?shoot():o;
  if(__A==='back'){if(d<1.6)return shoot();return Object.assign(o,{protect:true},botStick(ux,uz,1));}
  if(__A==='bot'){const q=omBot();return q||o;}if(__A==='drive'){if(d<(+process_ASK||4.8))return shoot();let ax=ux,az=uz;if(al>.1&&al<2.5&&Math.abs(la)<.9){ax=t.x-p.x+uz*S.side*1.1;az=t.z-p.z-ux*S.side*1.1;}return Object.assign(o,botStick(ax,az,1));}
  if(S.ph===0){if(simTime-S.t0>.6&&gap<1.6||simTime-S.t0>2.2){S.ph=1;S.at=simTime;}return Object.assign(o,botStick(ux,uz,1));}
  o.protect=true;Object.assign(o,botStick(-ux,-uz,1));const go=simTime-S.at;if(__A==='fake'?go>.4:gap>1.5&&go>.25)return shoot();if(go>1.2){S.ph=0;S.t0=simTime;}return o;}
 if(ctl.state==='free'&&!(track&&track.kind==='shot'&&!track.rim))return Object.assign(o,botStick(b.x-p.x,b.z-p.z,1));if(me)return o;
 if(__G==='stand')return o;const a=playerBody.translation(),d=Math.hypot(H.x-a.x,H.z-a.z)||1,r=Math.min(1.3,d*.6),x=a.x+(H.x-a.x)/d*r-p.x,z=a.z+(H.z-a.z)/d*r-p.z,l=Math.hypot(x,z),pd=ctl.pending;
 if(l>.2)Object.assign(o,botStick(x,z,Math.min(1,l)));if(__G!=='shadow')o.protect=true;if(pd&&pd!==S.pd){S.pd=pd;S.jump=simTime+.22;}if(__G==='block'&&S.jump&&simTime>S.jump){S.jump=0;o.jump=true;}return o;};
var __lr=null,__go=n=>{for(let i=0;i<n&&rules.phase!=='over';i++){const w=CTX.att===H1,p=playerBody.translation(),t=defBody.translation();controlFrame(__person(),simTime*1000);stepOnce(1/P.hz);const L=ctl.lastRelease;if(L&&L!==__lr&&L.kind==='shot'){__lr=L;__S.shots.push({w,gap:Math.hypot(p.x-t.x,p.z-t.z),d:Math.hypot(HOOPS[0].x-p.x,HOOPS[0].z-p.z),fin:L.finish||'jump'});}if(__S.t0===null&&__S.near<90){__S.reach.push(__S.near);__S.near=99;}}};`);
try{for(let k=0;k<60&&g.run('rules.phase')!=='over';k++)g.run('__go(1200)');}catch(e){err++;console.log(String(e.stack).split('\n').slice(0,3).join(' '));}
const o=JSON.parse(g.run('JSON.stringify({t:simTime,h:rules.box.home,a:rules.box.away,s:__S.shots,r:__S.reach,ph:rules.phase})'));T+=o.t;shots.push(...o.s);reach.push(...o.r);for(const [k,b] of [['you',o.h],['bot',o.a]]){const q=sum[k];q.poss+=b.poss;q.pts+=b.pts;q.fga+=b.fga;q.fgm+=b.fgm;q.tov+=b.tov;q.steal+=b.tovSteal;}for(const l of g.run('window.__log.lines()').filter(l=>/stepped out|Steal by|Shot clock|knocked loose:|blocked/i.test(l))){const m=l.replace(/^\s*[\d.]+s\s+\w+\s+/,'').replace(/[\d.,-]+/g,'#').slice(0,70);why[m]=(why[m]||0)+1;}process.stdout.write(o.h.pts+':'+o.a.pts+(o.ph==='over'?' ':'(not over) '));}
const m=(a,p=.5)=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(p*(a.length-1))].toFixed(2):'-';},say=(k,q)=>`${k}: ${q.poss} balls, ${(q.pts/q.poss).toFixed(2)} points each, ${q.fgm} of ${q.fga}, lost ${q.tov} (stolen ${q.steal})`,f=w=>{const s=shots.filter(x=>x.w===w);return `guard at the let-go, m: middle ${m(s.map(x=>x.gap))}, over 1.8 in ${s.filter(x=>x.gap>1.8).length} of ${s.length}; from ${m(s.map(x=>x.d))} m`;};
console.log(`\n${ATK} / ${GRD}, ${N} games, ${(T/N).toFixed(0)} s each, errors ${err}\n  ${say('you',sum.you)}; ${f(true)}; nearest the rim, middle ${m(reach)}\n  the log: ${JSON.stringify(why)}\n  ${say('bot',sum.bot)}; ${f(false)}`);})();
