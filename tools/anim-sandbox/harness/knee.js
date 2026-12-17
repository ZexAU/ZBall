async (cfg)=>{const SB=window.SB,C=SB.C;SB.startTest(cfg.test);const out={stance:[],swing:[]};
 for(let k=0;k<120*8;k++){SB.step(1/120);if(SB.perfT<3||C.cut)continue;const J=SB.PH.J;
  for(const f of SB.feet){const s=f.s,h=J.hip[s],a=J.ank[s],kn=J.knee[s];
   const d=a.clone().sub(h),len=d.length();if(len<.05)continue;d.divideScalar(len);
   const off=kn.clone().sub(h);off.addScaledVector(d,-off.dot(d));   // knee offset from the hip-ankle line
   const lat=off.dot(J.PL)*s,fw=off.dot(V3(J.PL,J.PU));   // outward (+) and forward
   const ang=Math.atan2(lat,fw)*180/Math.PI;   // 0 = knee points straight ahead, + = out
   const bend=off.length();if(bend<.03)continue;
   (f.state==='plant'?out.stance:out.swing).push(ang)}}
 const st=a=>{a.sort((x,y)=>x-y);return a.length?{n:a.length,median:+a[a.length>>1].toFixed(1),p90:+a[Math.floor(a.length*.9)].toFixed(1),max:+a[a.length-1].toFixed(1)}:null};
 return {stance:st(out.stance),swing:st(out.swing)};
 function V3(l,u){return l.clone().cross(u)}}
