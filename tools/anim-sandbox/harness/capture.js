async (opt)=>{
  // films one jog 180° turn: t=0 when the turn leaves its braking phase; side and top views, camera following
  const SB=window.SB,C=SB.C,PH=SB.PH,R=SB.renderer,cam=SB.camera;
  R.setPixelRatio(1);R.setSize(opt.w,opt.h,false);cam.aspect=opt.w/opt.h;cam.updateProjectionMatrix();
  for(const m of SB.markers)m.m.material.opacity=0;
  SB.startTest('Jog');let t0=null,k=0;
  const out=[];const times=opt.times;let ti=0;
  while(k<120*12){SB.step(1/120);k++;const c=C.cut;
    if(t0==null&&c&&c.deg>150&&c.phase!=='brake')t0=SB.perfT;
    if(t0==null)continue;
    const t=SB.perfT-t0;
    if(ti<times.length&&t>=times[ti]-1e-6){
      SB.drawJ(PH.J);SB.drawOverlay();const p=C.ppos,s=Math.hypot(C.vel.x,C.vel.z);
      const fr={t:times[ti],ph:c?(c.script&&c.T0!=null&&c.phase==='plant'&&SB.perfT-c.T0>c.tP2-.25?'drive':c.phase):'run',v:s.toFixed(1),dir:C.vel.x>=0?'→':'←',feet:SB.feet.map(f=>f.state==='plant'?'down':'air'),
        face:Math.round(C.yaw*180/Math.PI),img:{}};
      const cx=opt.fixX??p.x;
      for(const view of ['side','top']){
        if(view==='side'){cam.position.set(cx,1.05,p.z+5.2);cam.lookAt(cx,.85,p.z)}
        else{cam.position.set(cx,6.5,p.z+.01);cam.lookAt(cx,0,p.z)}
        SB.sun.position.set(p.x+3.5,8,p.z+2.5);SB.sun.target.position.set(p.x,0,p.z);SB.sun.target.updateMatrixWorld();
        R.render(SB.scene,cam);fr.img[view]=R.domElement.toDataURL('image/jpeg',.85)}
      out.push(fr);ti++}
    if(ti>=times.length)break}
  return out}
