async (w)=>{const SB=window.SB,C=SB.C,PH=SB.PH,rows=[];SB.startTest('Cuts');let pf=null;
 for(let k=0;k<120*30&&SB.TEST.on;k++){SB.step(1/120);const t=SB.perfT,c=C.cut;
  if(t>w[0]&&t<w[1]){const f=SB.feet.map(f=>[f.state[0],+f.ankle.x.toFixed(2),+f.ankle.z.toFixed(2)]);
   rows.push([+t.toFixed(3),c?c.phase+Math.round(c.deg)+(c.t!=null?'@'+c.t.toFixed(2):''):'-',+(Math.hypot(PH.aF.x,PH.aF.z)).toFixed(1),+PH.aF.y.toFixed(1),+PH.need.toFixed(2),+Math.hypot(C.vel.x,C.vel.z).toFixed(2),+C.yawRate.toFixed(1),+C.ppos.y.toFixed(3),JSON.stringify(f)])}}
 return rows}
