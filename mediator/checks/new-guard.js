// The Mediator's use of M179: a person catches a pass from his team-mate in the check-ball give-and-go; how does the new guard come? The same catch twice: SWITCH 0, then 1 from 1.5 s before it.
// BD=1 node mediator/checks/new-guard.js stand|drive <seeds>    BD=1: the guard is a bot's stick (Red 2, your team-mate, every watched bot); BD=0: Red 1's built-in guarding. SWITCH=name (freshEyes). SET=a=1,b=0: the rest. drive: WAIT=0.25 seconds he holds the ball first; CAUTION (topic 09, 23 Dec): "open" misses a guard who stands wide, and few starts differ: use the staging of lab, work/09-checker/stage.js, for counts. WAY=far (away from the guard, as before) | near (to the guard's side) | straight.
'use strict';const {createContext}=require('../../sim/context');
const SW=process.env.SWITCH||'freshEyes',SET=Object.fromEntries((process.env.SET||'').split(',').filter(Boolean).map(x=>{const [k,v]=x.split('=');return [k,+v];}));
const [mode,...sd]=process.argv.slice(2);
async function play(seed,sw,to,until){const g=await createContext({seed,logMax:1e5,settings:{[SW]:0,...SET,mateOn:true,defOn:true,rulesMode:'half',gameMinutes:12,explore:0,oppIQ:100,foulsOn:false}});
return JSON.parse(g.run(`(()=>{teamSizeSet(2);if(!P.defOn)defSetOn(true,true);watchSet(true,true);const me=players.find(p=>p.id==='home1');me.ctrl='pad';const A1=players.find(p=>p.id==='away1');A1.botDefends=${process.env.BD==='1'};__reseed();
const N={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},out=[];let c=null,had=false,ph='',chk=true,n=0,side=1;const WAS={};let rel=null,gp=null,pa=null;
while(rules.phase!=='over'&&simTime<${until}){if(simTime>=${sw})P.${SW}=${to};n++;const live=rules.phase==='live',hold=ctl.state==='held'||ctl.state==='dribble';let pad=N;if(!live)chk=true;
 const mine=CTX.att===me&&live&&hold;const p=fivePos(me),H=goalFor(p.x);
 if(mine&&!had){c={rel:rel,gp:gp,t:simTime,g:CTX.dfn.id,wasr:WAS[CTX.dfn.id],chk,row:[],end:null};out.push(c);const d=defBody.translation();side=((d.x-p.x)*(H.z-p.z)-(d.z-p.z)*(H.x-p.x))>0?-1:1;}
 had=mine;
 if(mine){const t=simTime-c.t,hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz);
  if(c.chk){if(t>0.3&&n%50===0)pad={...N,pass:true};}
  else if('${mode}'==='stand'){if(t>1.2&&n%50===0)pad={...N,pass:true};}
  else{if(t>${+(process.env.WAIT||0.25)}){const d=defBody.translation(),near=Math.hypot(d.x-p.x,d.z-p.z)<2.2&&((d.x-p.x)*hx+(d.z-p.z)*hz)>0;const a='${process.env.WAY||'far'}'==='straight'?0:near?0.9*side*('${process.env.WAY||'far'}'==='near'?-1:1):0;const ux=(hx*Math.cos(a)-hz*Math.sin(a)),uz=(hx*Math.sin(a)+hz*Math.cos(a));pad={...N,...botStick(ux,uz),sprint:true};if(h<2.6)pad={...pad,rs:{x:0,y:(t%0.8)<0.4?1:0,m:(t%0.8)<0.4?1:0}};}}
 } else if(live&&CTX.off===me){chk=false;const b=fivePos(CTX.att);const s=b.z>H.z?-1:1;const tx=H.x+(b.x>H.x?5.2:-5.2),tz=H.z+s*4.6;const dx=tx-p.x,dz=tz-p.z;pad=Math.hypot(dx,dz)>0.6?{...N,...botStick(dx,dz)}:N;if(n%90===0&&hold&&Math.hypot(b.x-p.x,b.z-p.z)>3.5)requestPass('chest');} else if(live)chk=false;
 window.__demo.play(1,pad);
 if(c&&!c.end){const q=playerBody.translation(),d=defBody.translation();if(CTX.att!==me||CTX.dfn.id!==c.g||!(ctl.state==='held'||ctl.state==='dribble')||simTime-c.t>${2.5+ +(process.env.WAIT||0.25)}){c.end=+(simTime-c.t).toFixed(2);}
  else{const G=defGuardPoint({x:q.x,z:q.z}),hx=H.x-q.x,hz=H.z-q.z,h=Math.hypot(hx,hz);c.row.push([simTime-c.t,Math.hypot(d.x-G.x,d.z-G.z),Math.hypot(d.x-q.x,d.z-q.z),((d.x-q.x)*hx+(d.z-q.z)*hz)/h,h,Math.hypot(def.vx,def.vz)]);}}
 for(const q of players)WAS[q.id]=q.role; if(CTX.att===me&&pa!==me){rel=simTime;const d=defBody.translation(),m=playerBody.translation();gp=[CTX.dfn.id,+Math.hypot(d.x-m.x,d.z-m.z).toFixed(2),ctl.state];} pa=CTX.att;
}
return JSON.stringify({o:out,sc:rules.pts||rules.points||null});})()`)).o.filter(c=>!c.chk);}
const PR=[];(async()=>{const at=(c,t)=>{const q=c.row.find(q=>q[0]>=t-1e-6);return q?q:null};const f=q=>q?q[1].toFixed(2)+'/'+q[5].toFixed(1)+(q[3]<0.15?'*':''):'-';
for(const seed of sd.map(Number)){const A=(await play(seed,1e9,0,200)).filter(c=>c.row.length>10);for(const c of A){const B=(await play(seed,c.t-1.5,1,c.t+3.5)).filter(b=>Math.abs(b.t-c.t)<0.6);const b=B[0];PR.push([c,b]);
const l=(n,c)=>c?n+' catch '+c.t.toFixed(2)+' guard '+c.g+' role since '+(c.rel-c.t).toFixed(2)+' s ('+c.gp+') | from place 0 .2 .4 .6 .8 1: '+[0,.2,.4,.6,.8,1].map(t=>f(at(c,t))).join(' ')+' | lane open '+(c.row.some(q=>q[4]<3.5&&q[3]<0.15)?'YES':'no')+' nearest rim '+Math.min(...c.row.map(q=>q[4])).toFixed(1):n+' none';
console.log(seed,l('off',c));console.log('    ',l('on ',b));}}
const mean=v=>v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(2):'-',P2=PR.filter(p=>p[1]),open=c=>c.row.some(q=>q[4]<3.5&&q[3]<0.15);
console.log(`${mode}: ${P2.length} pairs, ${SW} 0 / 1; the lane to the rim open ${P2.filter(p=>open(p[0])).length} / ${P2.filter(p=>open(p[1])).length}`);
for(const t of [0,.2,.4,.6,.8,1]){const v=P2.map(p=>p.map(c=>at(c,t))).filter(p=>p[0]&&p[1]),k=(j,i)=>mean(v.map(p=>p[j][i]));console.log(`  ${t.toFixed(1)} s, ${v.length}: from his place ${k(0,1)} / ${k(1,1)} m, his speed ${k(0,5)} / ${k(1,5)} m/s, run past the man ${v.filter(p=>p[0][3]<0.15).length} / ${v.filter(p=>p[1][3]<0.15).length}`);}
})();
