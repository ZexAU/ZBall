// defslide.js: the on-ball defender's slide, backpedal and opening up, staged headless. node defslide.js
// The handler (you) stands still at the origin, no ball in hand; the defender starts 1.5 m from him, square to him, and is
// driven with a stick (def.input) for 2.5 s. Prints speed reached, time to 90% of it, stance changes and yaw.
const {createContext}=require('C:/Games/Claude/ZBallSwarm2/work/B1/game/sim/context');
(async()=>{const g=await createContext({seed:1,logMax:1e5});
console.log(g.run(`(()=>{P.fatigueOn=0; if(typeof mateSetOn==='function') mateSetOn(false);
const dt=1/P.hz, deg=r=>r*180/Math.PI, out=[];
function drill(name, dirW, protect){
  defSetOn(true,true);
  playerBody.setTranslation({x:0,y:1,z:0},true); pl.vx=pl.vz=0;
  defBody.setTranslation({x:0,y:0.97,z:1.5},true); def.vx=def.vz=0; def.yaw=Math.PI; def.stance='square'; def.rp=null;
  ctl.state='free'; setState('held','staged');
  for(let i=0;i<30;i++){ def.input={x:0,y:0,protect,sprint:false}; window.__demo.sim(1,0,0,null,{}); }
  const s=botStick(dirW.x,dirW.z,1); const R=[]; let st=[];
  for(let i=0;i<Math.round(2.5*P.hz);i++){ def.input={x:s.x,y:s.y,protect,sprint:false}; window.__demo.sim(1,0,0,null,{}); playerBody.setTranslation({x:0,y:1,z:0},true); pl.vx=pl.vz=0;
    const v=Math.hypot(def.vx,def.vz); const dp=defBody.translation(); R.push({dist:Math.hypot(dp.x,dp.z),son:!!def.stanceOn,t:(i+1)*dt,v,yaw:deg(def.yaw),st:def.stance,ph:def.mvPh||''}); if(!st.length||st[st.length-1].s!==def.stance) st.push({s:def.stance,t:+((i+1)*dt).toFixed(3)}); }
  const top=Math.max(...R.map(r=>r.v)), t90=R.find(r=>r.v>=0.9*top).t, t2=R.find(r=>r.v>=2);
  const d1=(()=>{let d=0;for(const r of R){d+=r.v*dt;if(d>=1)return r.t;}return null})(), d3=(()=>{let d=0;for(const r of R){d+=r.v*dt;if(d>=3)return r.t;}return null})();
  const SQ=R.filter(r=>r.st==='square'); out.push({topSquare:SQ.length?+Math.max(...SQ.map(r=>r.v)).toFixed(2):null,squareFor:+(SQ.length*dt).toFixed(3),distOpen:(()=>{const r=R.find((r,i)=>i>0&&r.st==='open'&&R[i-1].st==='square');return r?+r.dist.toFixed(2):null})(),stanceOnFor:+(R.filter(r=>r.son).length*dt).toFixed(3),name,ball:ctl.state,stanceOn:!!def.stanceOn,top:+top.toFixed(2),t90:+t90.toFixed(3),t_2ms:t2&&+t2.t.toFixed(3),t_1m:d1&&+d1.toFixed(3),t_3m:d3&&+d3.toFixed(3),stances:st,yawEnd:Math.round(R[R.length-1].yaw),cap:+(def.cap||0).toFixed(2)});
}
drill('L2 slide sideways (+x)',{x:1,z:0},true);
drill('plain stick sideways (+x)',{x:1,z:0},false);
drill('L2 backpedal (away, +z)',{x:0,z:1},true);
drill('plain stick away (+z)',{x:0,z:1},false);
drill('plain stick back-diagonal',{x:0.7,z:0.7},false);
return JSON.stringify({defSpeed:P.defSpeed,defSide:P.defSide,defBack:P.defBack,defAccel:P.defAccel,sprint:P.sprintSpeed,ownSpeed:P.ownSpeed,defOpenDist:P.defOpenDist,hipTurnRate:P.hipTurnRate,out},null,1)})()`));})();
