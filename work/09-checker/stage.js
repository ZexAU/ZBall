// Job 09-checker. My own staging, written before I read the researcher's scripts.
// One catch a game, so every seed is a different start: Blue 1 (scripted pad) checks the ball to Blue 2, runs at a random share of
// full tilt to a random spot 5 to 7.5 m from the rim, calls for the ball at a random moment, catches, holds it WAIT s, goes.
// The drive does not look at the guard: he runs 40 degrees off the straight line until he is 1.6 m from the catch, then at the rim. He never shoots.
// Each variant is the same game again, step for step, until 0.5 s before the catch.
// GAME=<main at 9e3b863> node stage.js <from> <to> <out.jsonl> [variant,variant]   WAIT=0.25  ANG=40  DRIVE=check: he goes by the check's rule instead (bends 0.9 rad round a guard who is in front and nearer than 2.2 m)
'use strict';const fs=require('fs'),path=require('path');const {createContext}=require(path.join(process.env.GAME||'/home/user/game','sim/context'));
const WAIT=+(process.env.WAIT||0.25),ANG=+(process.env.ANG||40);
const ARR=f=>`const o=guardArrives;guardArrives=function(dx,dz,way,u){return o(dx,dz,way*${f},u);};`;           // way*f in sqrt(2*b*way) is the same as brakes*f
const SUB=(m,a,b)=>`{let s=Bot.prototype.${m}.toString();if(!s.includes(${JSON.stringify(a)}))throw Error('no such text');s=s.replace(${JSON.stringify(a)},()=>${JSON.stringify(b)});Bot.prototype.${m}=eval('({'+s+'})').${m};}`;
const KICK=(T,js)=>`HOOK=t=>{if(t>=${T}&&!done){done=1;const d=defBody.translation(),p=fivePos(me),H=goalFor(p.x);${js}}};`;
const V={
 base:'', own:'A1.botDefends=false;',
 brakes3:ARR(0.5), brakes15:ARR(0.25), noreach:'P.botSteal=0;', brakes3_noreach:ARR(0.5)+'P.botSteal=0;',
 noreaction:'A1.bot.react=0;', nolead:SUB('defenceMove','lead = { x: seen.x + seen.vx * this.react, z: seen.z + seen.vz * this.react }','lead = { x: seen.x, z: seen.z }'),
 noplant:'const o=realStep;realStep=function(B,...a){return B===def?false:o(B,...a);};',
 freebody:'const o=realStep;realStep=function(B,...a){return B===def?false:o(B,...a);};const l=realLimit;realLimit=function(B,...a){if(B!==def)l(B,...a);};',
 man10:'HOOK=t=>{const s=Math.hypot(pl.vx,pl.vz);if(t>0.2&&s>lastS+10/P.hz){const k=(lastS+10/P.hz)/s;pl.vx*=k;pl.vz*=k;}lastS=Math.hypot(pl.vx,pl.vz);};',
 fresh0:'P.freshEyes=0;', arrive0:'P.guardArrive=0;', both0:'P.freshEyes=0;P.guardArrive=0;',
 // tries at the cause: at the moment he first sees the man go (0.45 s) or as the man goes (0.25 s), change ONE thing of the guard's state
 stop45:KICK(0.455,'def.vx=def.vz=0;def.rp=null;'),
 stop45_noreach:'P.botSteal=0;'+KICK(0.455,'def.vx=def.vz=0;def.rp=null;'),
 half45_noreach:'P.botSteal=0;'+KICK(0.455,'def.vx*=.5;def.vz*=.5;def.rp=null;'),
 clear45_noreach:'P.botSteal=0;'+KICK(0.455,'def.rp=null;'),
 // only the part of his speed toward the man / only the part across
 noout45_noreach:'P.botSteal=0;'+KICK(0.455,'const hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz),o=-(def.vx*hx+def.vz*hz)/h;if(o>0){def.vx+=o*hx/h;def.vz+=o*hz/h;}def.rp=null;'),
 noside45_noreach:'P.botSteal=0;'+KICK(0.455,'const hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz),o=(def.vx*hx+def.vz*hz)/h;def.vx=o*hx/h;def.vz=o*hz/h;def.rp=null;'),
 // rival: he is where the good guard would be, but his speed is his own
 place45_noreach:'P.botSteal=0;'+KICK(0.455,'const hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz),g=Math.hypot(d.x-p.x,d.z-p.z),q={x:p.x+hx/h*g,y:d.y,z:p.z+hz/h*g};defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);'),
 // rival: he gets the news sooner, only from the moment the man goes
 seesgo:'HOOK=t=>{A1.bot.react=t>=0.25?0:R0;};', 
 // rival: same speed, more room (moved 0.6 m straight back toward the rim)
 back45_noreach:'P.botSteal=0;'+KICK(0.455,'const hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz),q={x:d.x+hx/h*.6,y:d.y,z:d.z+hz/h*.6};defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);'),
 // put on his place (the game's own defGuardPoint) at 0.24 s, before the man goes: standing, or with the speed he had; and only stopped there
 put24still_noreach:'P.botSteal=0;'+KICK(0.24,'const g=defGuardPoint({x:p.x,z:p.z}),q={x:g.x,y:d.y,z:g.z};defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);def.vx=def.vz=0;def.rp=null;'),
 put24moving_noreach:'P.botSteal=0;'+KICK(0.24,'const g=defGuardPoint({x:p.x,z:p.z}),q={x:g.x,y:d.y,z:g.z};defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);'),
 put45still_noreach:'P.botSteal=0;'+KICK(0.455,'const g=defGuardPoint({x:p.x,z:p.z}),q={x:g.x,y:d.y,z:g.z};defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);def.vx=def.vz=0;def.rp=null;'),
 put45moving_noreach:'P.botSteal=0;'+KICK(0.455,'const g=defGuardPoint({x:p.x,z:p.z}),q={x:g.x,y:d.y,z:g.z};defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);'),
 own_brakes3:'A1.botDefends=false;', // the built-in guarding again (a repeat, must equal own)
 // the researcher's own way of putting him there: he is also turned to face the man and squared up. And that turn alone, where he is
 face24_noreach:'P.botSteal=0;'+KICK(0.24,"def.yaw=Math.atan2(p.x-d.x,p.z-d.z);def.stance='square';"),
 put24stillface_noreach:'P.botSteal=0;'+KICK(0.24,"const g=defGuardPoint({x:p.x,z:p.z}),q={x:g.x,y:d.y,z:g.z};defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);def.vx=def.vz=0;def.rp=null;def.yaw=Math.atan2(p.x-g.x,p.z-g.z);def.stance='square';"),
 stop45face_noreach:'P.botSteal=0;'+KICK(0.455,"def.vx=def.vz=0;def.rp=null;def.yaw=Math.atan2(p.x-d.x,p.z-d.z);def.stance='square';"),
};
const rnd=s=>{let x=s*7919+13;return()=>{x=(x*1103515245+12345)&0x7fffffff;return ((x>>>8)&0xffff)/65536;};};
async function play(seed,way,variant,tc){const r=rnd(seed);for(let i=0;i<5;i++)r();const S={ang:-10+80*r(),rad:5+2.5*r(),m:0.55+0.45*r(),call:0.5+1.2*r()};
 const g=await createContext({seed,logMax:1e4,settings:{mateOn:true,defOn:true,rulesMode:'half',gameMinutes:12,explore:0,oppIQ:100,foulsOn:false}});
 return JSON.parse(g.run(`(()=>{teamSizeSet(2);if(!P.defOn)defSetOn(true,true);watchSet(true,true);const me=players.find(p=>p.id==='home1'),A1=players.find(p=>p.id==='away1');me.ctrl='pad';A1.botDefends=true;__reseed();
 const M2=players.find(p=>p.id==='home2'),mo=M2.bot.offence.bind(M2.bot);M2.bot.offence=()=>{const o=mo();return tl!==null&&CTX.att===M2&&(ctl.state==='held'||ctl.state==='dribble')?{x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}}:o;};   // the passer stands and waits for the call
 const R0=A1.bot.react,N={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};let sgn=0,HOOK=null,done=0,lastS=99,on=false,c=null,chk=true,had=false,tl=null,asked=-9,skip=0;
 while(simTime<40){
  const live=rules.phase==='live',hold=ctl.state==='held'||ctl.state==='dribble',p=fivePos(me),H=goalFor(p.x);let pad=N;
  if(${tc!=null}&&!on&&simTime>=${tc}-0.5){on=true;(()=>{})();${tc!=null?V[variant]:''}}
  if(!live){chk=true;had=false;tl=null;}
  const mine=live&&CTX.att===me&&hold;
  if(mine&&!had&&!c){if(!chk&&tl!==null&&simTime-asked<1.5){const d=defBody.translation(),hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz);const lat=((d.x-p.x)*hz-(d.z-p.z)*hx)/h;
    c={t:simTime,dfn:CTX.dfn.id,x:p.x,z:p.z,h,mv:Math.hypot(pl.vx,pl.vz),gd:Math.hypot(d.x-p.x,d.z-p.z),lat,gv:Math.hypot(def.vx,def.vz),side:lat>=0?1:-1,row:[],end:null,fx:hx/h,fz:hz/h};if(c.dfn!=='away1'||h<4)return JSON.stringify({bad:c.dfn+' '+h.toFixed(1)});}}
  had=mine;
  if(mine&&!c){pad=++skip%60===50?{...N,pass:true}:N;}
  else if(mine&&c){const t=simTime-c.t;if(t>=${WAIT}-1e-9){const gone=Math.hypot(p.x-c.x,p.z-c.z);let a='${way}'==='straight'?0:${ANG}*Math.PI/180*c.side*('${way}'==='far'?-1:1);if(gone>1.6)c.turned=true;
     let hx=H.x-p.x,hz=H.z-p.z;if(${process.env.DRIVE==='check'}){const d=defBody.translation();if(a&&Math.hypot(d.x-p.x,d.z-p.z)<2.2&&(d.x-p.x)*hx+(d.z-p.z)*hz>0){const b=Math.sign(a)*.9,x=hx;hx=x*Math.cos(b)+hz*Math.sin(b);hz=hz*Math.cos(b)-x*Math.sin(b);}}else if(!c.turned&&a){hx=c.fx*Math.cos(a)+c.fz*Math.sin(a);hz=c.fz*Math.cos(a)-c.fx*Math.sin(a);}pad={...N,...botStick(hx,hz),sprint:true};}}
  else if(live&&(CTX.off===me||tl!==null)&&!c){chk=false;if(tl===null)tl=simTime;if(!sgn&&hold&&CTX.off===me)sgn=fivePos(CTX.att).z>H.z?-1:1;const s=sgn*${S.ang}*Math.PI/180,sg=H.x>0?-1:1,tx=H.x+sg*Math.cos(s)*${S.rad},tz=H.z+Math.sin(s)*${S.rad},dx=tx-p.x,dz=tz-p.z,q=Math.hypot(dx,dz);if(q>0.4)pad={...N,...botStick(dx,dz,${S.m})};
     if(simTime-tl>${S.call}&&simTime-asked>0.7&&hold&&CTX.off===me&&Math.hypot(fivePos(CTX.att).x-p.x,fivePos(CTX.att).z-p.z)>2.5){asked=simTime;requestPass('chest');}}
  else if(live&&!c)chk=false;
  window.__demo.play(1,pad);
  if(c){const q=playerBody.translation(),d=defBody.translation(),t=simTime-c.t,hx=H.x-q.x,hz=H.z-q.z,h=Math.hypot(hx,hz);
   if(HOOK)HOOK(t);
   const st=ctl.state;if(CTX.att!==me)c.end='other man';else if(CTX.dfn.id!==c.dfn)c.end='guard changed';else if(!(st==='held'||st==='dribble'))c.end='lost';else if(h<1.2)c.end='rim';else if(t>3)c.end='time';
   if(c.end){c.te=t;break;}
   c.row.push([+t.toFixed(3),+h.toFixed(3),+(((d.x-q.x)*hx+(d.z-q.z)*hz)/h).toFixed(3),+Math.hypot(d.x-H.x,d.z-H.z).toFixed(3),+Math.hypot(d.x-q.x,d.z-q.z).toFixed(3),+(-(def.vx*hx+def.vz*hz)/h).toFixed(2),+Math.hypot(def.vx,def.vz).toFixed(2),+Math.hypot(pl.vx,pl.vz).toFixed(2),def.rp?1:0,A1.bot.rec&&A1.bot.rec.on?1:0]);}
 }
 if(!c)return JSON.stringify({bad:'no catch'});c.log=window.__log.lines().slice(-6).filter(l=>/loose|poke|steal|knock|STEAL/i.test(l));return JSON.stringify(c);})()`));}
module.exports={play,V};
if(require.main===module)(async()=>{const [a,b,out,vs]=process.argv.slice(2);const list=vs?vs.split(','):Object.keys(V),ways=(process.env.WAYS||'far,near').split(',');
 for(let s=+a;s<=+b;s++){const B=await play(s,'far','base',null);if(B.bad){fs.appendFileSync(out,JSON.stringify({s,bad:B.bad})+'\n');continue;}
  for(const v of list)for(const w of ways){const c=await play(s,w,v,B.t);if(!c.bad&&Math.abs(c.t-B.t)>1e-6)c.bad='moved';
   fs.appendFileSync(out,JSON.stringify(c.bad?{s,v,w,bad:c.bad}:{s,v,w,...c})+'\n');}}
})();
