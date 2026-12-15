async (cfg)=>{const SB=window.SB,C=SB.C,PH=SB.PH;SB.P.agi=cfg.agi;PH.mu=cfg.mu;SB.startTest(cfg.test);
 let k=0,vout=null,tLow=null,tStart=null,c0=null;
 while(SB.TEST.on&&k<120*30){SB.step(1/120);k++;const c=C.cut;
  if(c&&c.script&&c.T0!=null&&!c0){c0=c}
  if(c0&&c0.tD!=null&&vout==null&&c0.phase==='exit'){vout=Math.hypot(C.vel.x,C.vel.z);tStart=c0.tD;tLow=c0.tP1}}
 const r=SB.TEST.result;return {agi:cfg.agi,mu:cfg.mu,test:cfg.test,exit:vout&&+vout.toFixed(2),stopT:tStart&&+(tStart-tLow).toFixed(2),
  fails:Object.fromEntries(Object.entries(r.byType).map(([k,b])=>[k,[b.n,+b.worst.toFixed(2)]]))}}
