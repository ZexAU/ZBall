async ()=>{const SB=window.SB;SB.setPause(true);SB.startTest('Jog');const C=SB.C,PH=SB.PH,rows=[];
 for(let k=0;k<120*5.5;k++){SB.step(1/120);const c=C.cut;
  if(c&&c.script&&c.T0!=null&&c.phase!=='brake'){const tau=SB.perfT-c.T0;
   if(tau>c.tP1-.05&&tau<c.tP2+.15)rows.push([+tau.toFixed(3),c.phase,+(Math.hypot(PH.aF.x,PH.aF.z)).toFixed(1),+PH.aF.y.toFixed(1),+PH.need.toFixed(2),
    +C.vel.x.toFixed(2),+PH.vF.x.toFixed(2),+Math.hypot(C.comOff.x,C.comOff.z).toFixed(3),+C.yawRate.toFixed(1),+C.ppos.y.toFixed(3)])}}
 return rows}
