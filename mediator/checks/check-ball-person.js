// the Mediator as a person guarding a check ball: what he does while the bot looks. And every catch: how long the ball holder is dead still.
// node mediator/checks/check-ball-person.js stand|press|side|back <seed> <lookStill 0|1>
const {createContext}=require('../../sim/context');
const WAY=process.argv[2],SEED=+process.argv[3],SW=+process.argv[4];
(async()=>{const g=await createContext({seed:SEED,logMax:1e5,settings:{lookStill:SW,mateOn:true,defOn:true,rulesMode:'half',gameMinutes:4,explore:0,oppIQ:100,foulsOn:false}});
const o=JSON.parse(g.run(`(()=>{teamSizeSet(2);if(!P.defOn)defSetOn(true,true);watchSet(true,true);const me=players.find(p=>p.id==='home1');me.ctrl='pad';__reseed();
const N={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},out=[];let R=null;const place=rulesPlaceYou;rulesPlaceYou=function(a,H,k){place.apply(this,arguments);if(R)out.push(R);R=null;if(!/^Check ball/.test(k)||CTX.att.ctrl!=='bot')return;const p=playerBody.translation();R={t:simTime,who:CTX.att.id,g:CTX.dfn.id,p:{x:p.x,z:p.z},H:{x:H.x,z:H.z},went:0,near:9,first:null,still:0,run:0,act:null,yaw:null,spd:0};};
const dec=Bot.prototype.decide;Bot.prototype.decide=function(V){const r=dec.apply(this,arguments);if(R&&!R.first&&CTX.att.id===R.who){R.first=simTime-R.t;R.k=this.choice&&this.choice.k;R.yaw=angDeg(Math.atan2(V.ux,V.uz)-pl.yaw);}return r;};
let mt=null;while(rules.phase!=='over'&&simTime<400){let pad=N;const mine=CTX.att===me&&rules.phase==='live'&&(ctl.state==='held'||ctl.state==='dribble');
if(mine){if(mt===null)mt=simTime;const t=simTime-mt,H=HOOPS[0],p=playerBody.translation();pad=!rules.cleared?{...N,...botStick(p.x-H.x,p.z-H.z)}:t<1.2?{...N,...botStick(H.x-p.x,H.z-p.z)}:(t-1.2)%1.5<0.45?{...N,rs:{x:0,y:1,m:1}}:N;if(!rules.cleared)mt=simTime;}else mt=null;
if(R&&!mine&&CTX.dfn===me){const b=playerBody.translation(),d=defBody.translation(),ux=b.x-d.x,uz=b.z-d.z,t=simTime-R.t,W='${WAY}';if(W==='press')pad={...N,...botStick(ux,uz)};else if(W==='side')pad={...N,...botStick(uz,-ux),x:botStick(uz,-ux).x*(t%0.6<0.3?1:-1),y:botStick(uz,-ux).y*(t%0.6<0.3?1:-1)};else if(W==='back')pad={...N,...botStick(-ux,-uz)};}
window.__demo.play(1,pad);if(R&&CTX.att.id===R.who){const p=playerBody.translation(),d=defBody.translation();if(!R.first){R.went=Math.max(R.went,Math.hypot(p.x-R.p.x,p.z-R.p.z));R.near=Math.min(R.near,Math.hypot(p.x-d.x,p.z-d.z));R.spd=Math.max(R.spd,Math.hypot(pl.vx,pl.vz));}
 const v=Math.hypot(pl.vx,pl.vz);if(R.act===null&&(v>0.3||ctl.state!=='held'||ctl.pending)&&R.first)R.act=simTime-R.t;}}
return JSON.stringify({o:out,sc:rules.pts||null});})()`));
const c=o.o.filter(r=>r.g==='home1'&&r.first),q=(k,p)=>{const v=c.map(r=>r[k]).filter(x=>x!=null).sort((a,b)=>a-b);return v.length?v[Math.min(v.length-1,Math.floor(p*v.length))].toFixed(2):'-'};
console.log(WAY.padEnd(6),'seed',SEED,'lookStill',SW,'|',c.length,'checks | moved before he chooses',q('went',.5),'most',q('went',1),'| nearest to me',q('near',0),q('near',.5),'| looks',q('first',.5),'s, acts at',q('act',.5),'most',q('act',1),'| off the rim',q('yaw',.5),q('yaw',1),'|',[...new Set(c.map(r=>r.k))].map(k=>k+' '+c.filter(r=>r.k===k).length).join(', '));})();
