async ()=>{const SB=window.SB;SB.setPause(true);SB.startTest('Cuts');const C=SB.C,PH=SB.PH,rows=[];
 for(let k=0;k<120*40&&SB.TEST.on;k++){SB.step(1/120);const t=SB.perfT,c=C.cut;
  if(t>8.1&&t<8.8)rows.push([+t.toFixed(3),c?c.phase+(c.script?'*':'')+Math.round(c.deg):'-',+(Math.hypot(PH.aF.x,PH.aF.z)).toFixed(1),+PH.aF.y.toFixed(1),+PH.need.toFixed(2),
    +Math.hypot(C.vel.x,C.vel.z).toFixed(2),SB.feet.map(f=>f.state[0]+(f.script||'')).join(','),+C.yawRate.toFixed(1),+C.ppos.y.toFixed(3),+C.comOff.y.toFixed(3)])}
 return rows}
