// turns.js: staged facing turns, cuts and reversals for the player on offence, headless (sim/context.js).
// node turns.js [quick] : prints one line per drill. No ball, defender off. 120 Hz steps.
const {createContext}=require('C:/Games/Claude/ZBallSwarm2/work/B1/game/sim/context');
const Q=+(process.argv[2]||75); const FAT=+(process.env.FAT||0);
(async()=>{const g=await createContext({seed:1,logMax:1e5});
const out=g.run(`(()=>{
defSetOn(false,true); P.fatigueOn=${FAT}; if(typeof mateSetOn==='function') mateSetOn(false);
ratingWrite('quick',${Q});
const D=window.__demo, dt=1/P.hz, deg=r=>r*180/Math.PI, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const place=(x,z,yaw)=>{playerBody.setTranslation({x,y:1,z},true);playerBody.setNextKinematicTranslation&&playerBody.setNextKinematicTranslation({x,y:1,z});pl.vx=pl.vz=0;pl.yaw=yaw;pl.rp=null;pl.plantT=0;};
const stick=(ang,k)=>botStick(Math.sin(ang),Math.cos(ang),k);  // world heading ang (yaw convention atan2(x,z))
const step=(s,sprint,n)=>{for(let i=0;i<n;i++)D.sim(1,s.x,s.y,null,{sprint});};
const res=[];
// run-up: heading 90deg (+x). speed: 0 stand, 'jog', 'sprint'
function drill(name,pre,turnDeg,tilt,sprint){
  place(-11,0,Math.PI/2); step({x:0,y:0},false,30);
  const h0=Math.PI/2;
  if(pre) step(stick(h0,1),pre==='sprint',Math.round(1.6*P.hz)); else { step({x:0,y:0},false,10); }
  const v0=Math.hypot(pl.vx,pl.vz), tgt=h0+turnDeg*Math.PI/180, s=stick(tgt,tilt);
  const R=[]; let p0=playerBody.translation(); p0={x:p0.x,z:p0.z}; let maxRate=0, py=pl.yaw;
  for(let i=0;i<Math.round(2.5*P.hz);i++){ step(s,sprint,1); const p=playerBody.translation(); const r=Math.abs(deg(wrap(pl.yaw-py)))/dt; py=pl.yaw; maxRate=Math.max(maxRate,r);
    R.push({t:(i+1)*dt,yawErr:Math.abs(deg(wrap(pl.yaw-tgt))),vh:Math.hypot(pl.vx,pl.vz)>0.2?Math.abs(deg(wrap(Math.atan2(pl.vx,pl.vz)-tgt))):999,sp:Math.hypot(pl.vx,pl.vz),along:(pl.vx*Math.sin(tgt)+pl.vz*Math.cos(tgt)),x:p.x,z:p.z,ph:pl.mvPh||'',st:stance.mode}); }
  const first=f=>{const i=R.findIndex(f);return i<0?null:+R[i].t.toFixed(3)};
  const plantT=R.filter(r=>r.ph==='plant').length*dt, brakeT=R.filter(r=>r.ph==='brake').length*dt;
  const top=Math.max(...R.map(r=>r.along));
  res.push({name,v0:+v0.toFixed(2),face10:first(r=>r.yawErr<10),face2:first(r=>r.yawErr<2),move10:first(r=>r.vh<10&&r.sp>0.5),half:first(r=>r.along>=0.5*top),to3:first(r=>r.along>=3),peakYawRate:Math.round(maxRate),brake:+brakeT.toFixed(3),plant:+plantT.toFixed(3),
    drift:+Math.hypot(R[Math.min(R.length-1,Math.round(0.3*P.hz))].x-p0.x,R[Math.min(R.length-1,Math.round(0.3*P.hz))].z-p0.z).toFixed(2)});
}
for(const a of [45,90,135,180]){ drill('stand full-stick '+a,null,a,1,false); }
for(const a of [90,180]){ drill('stand light-stick(0.15) '+a,null,a,0.15,false); }
for(const a of [45,90,135,180]){ drill('jog '+a,'jog',a,1,false); }
for(const a of [45,90,135,180]){ drill('sprint '+a,'sprint',a,1,true); }
// sprint start from standing: 0 -> 10 m
place(-11,0,Math.PI/2); step({x:0,y:0},false,30); {let t=0,x0=playerBody.translation().x,t5=null,t10=null,tj=null; const s=stick(Math.PI/2,1); for(let i=0;i<4*P.hz;i++){step(s,true,1);t+=dt;const d=playerBody.translation().x-x0; if(tj==null&&Math.hypot(pl.vx,pl.vz)>=4.4)tj=t; if(t5==null&&d>=5)t5=t; if(t10==null&&d>=10){t10=t;break;}} res.push({name:'sprint start 10 m',t_jog44:tj&&+tj.toFixed(3),t5:t5&&+t5.toFixed(3),t10:t10&&+t10.toFixed(3)});}
return JSON.stringify({Q:${Q},accel:P.accel,turnRate:P.turnRate,sprintTurn:P.sprintTurn,res});})()`);
const o=JSON.parse(out); console.log('quickness',o.Q,'accel',o.accel,'turnRate',o.turnRate,'sprintTurn',o.sprintTurn);
for(const r of o.res) console.log(JSON.stringify(r));
})();
