// params.js: every number of the plan that is a choice. Used by plan.js and by the man himself (man.js).
'use strict';
(function(r){const cl=(v,a,b)=>v<a?a:v>b?b:v;
const P={ most:27, keep:80, gamma:.99, jog:4.5, hurry:1.15, bend:1, jc:[.06,.04,.015], jolt:1.4, face:.12, off:.5, stray:1, bendCost:0,
 steer:v=>P.bend*cl((v-1.2)/1.5,0,1),            // rad/s his way may be bent by hand while he runs
 joinCost:d=>P.jc[0]+P.jc[1]*(d/10)**2+P.jc[2]*(d/10)**4,
 // what a second in another man's clip costs on top: the calm man's turn round is the last thing to use, and the low look is the player's alone
 pen(g,id,kind){const pl=id.startsWith('102');return kind==='spare'?.5:g==='ready'?(pl?0:.5):g==='stop'?(pl?0:.35):pl?0:kind==='jog'?.0:.08;},
 stage(g,f,th){const s=Math.sin(th),c=Math.cos(th);
  if(g==='run'){const dx=f.vx-P.jog*s,dz=f.vz-P.jog*c;return Math.hypot(dx,dz)/P.jog+P.face*(1-c)+P.off*Math.abs(f.vx*c-f.vz*s)/P.jog;}
  if(g==='stop'){const rest=f.v<.3&&f.c===3;return Math.min(1,f.v/2.5)+(rest?0:.25);}
  const w=1.5,al=f.vx*s+f.vz*c,ac=Math.abs(f.vx*c-f.vz*s);return .6*Math.abs(w-al)+P.stray*ac+.8*cl((f.hip-.78)/.15,0,1)+.25*cl((.55-f.apart)/.4,0,1)+.35*c*c;}
};
if(typeof process!=='undefined'&&process.env&&process.env.SET)Object.assign(P,JSON.parse(process.env.SET));   // for tune.js
if(typeof module!=='undefined')module.exports=P;else r.PARAMS=P;})(typeof window!=='undefined'?window:globalThis);
