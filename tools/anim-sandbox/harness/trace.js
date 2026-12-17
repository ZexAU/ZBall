async ()=>{
  const SB=window.SB;SB.setPause(true);SB.startTest('Jog');
  const C=SB.C,feet=SB.feet,rows=[];let started=null,k=0;
  const ang=(a,b,c)=>{const u=a.clone().sub(b).normalize(),v=c.clone().sub(b).normalize();return 180-Math.acos(Math.max(-1,Math.min(1,u.dot(v))))*180/Math.PI};
  while(k<120*14){SB.step(1/120);k++;
    const cut=C.cut;
    if(started==null&&cut&&cut.deg>150&&cut.phase!=='brake')started=SB.perfT-(cut.T0!=null?SB.perfT-cut.T0:0)-0.3;
    if(started!=null&&SB.perfT>=started&&SB.perfT<started+2.3&&k%6===0){const J=SB.PH.J,s=Math.hypot(C.vel.x,C.vel.z);
      const vx=C.vel.x;
      rows.push({t:+(SB.perfT-started).toFixed(2),ph:cut?cut.phase+(cut.script&&cut.T0!=null?'*':''):'-',v:+s.toFixed(2),vx:+vx.toFixed(2),
        yaw:Math.round(C.yaw*180/Math.PI),feet:feet.map(f=>f.state[0]).join(''),
        kL:Math.round(ang(J.hip[1],J.knee[1],J.ank[1])),kR:Math.round(ang(J.hip[-1],J.knee[-1],J.ank[-1])),
        pel:+J.P0.y.toFixed(2),com:+SB.PH.com.y.toFixed(2),grip:+SB.PH.need.toFixed(2)})}
    if(started!=null&&SB.perfT>started+2.3)break}
  return rows}
