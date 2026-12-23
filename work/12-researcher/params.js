// params.js: every number of the plan that is a choice. Used by plan.js and by the man himself (man.js).
'use strict';
(function(r){const cl=(v,a,b)=>v<a?a:v>b?b:v;
const P={ most:15, keep:26, gamma:.975, jog:4.5,
 steer:v=>1.7*cl((v-1.2)/1.5,0,1),            // rad/s his way may be bent by hand while he runs
 joinCost:d=>.025+.09*(d/10)*(d/10),
 stage(g,f,th){const s=Math.sin(th),c=Math.cos(th);
  if(g==='run'){const dx=f.vx-P.jog*s,dz=f.vz-P.jog*c;return Math.hypot(dx,dz)/P.jog+.25*(1-c);}
  if(g==='stop'){const rest=f.v<.3&&f.c===3;return Math.min(1,f.v/2.5)+(rest?0:.25)+(rest&&f.hip<.86?.06:0);}
  const w=1.4,dx=f.vx-w*s,dz=f.vz-w*c;return .8*Math.hypot(dx,dz)/2+.5*cl((f.hip-.78)/.15,0,1)+.25*cl((.55-f.apart)/.4,0,1)+.3*c*c;}
};
if(typeof module!=='undefined')module.exports=P;else r.PARAMS=P;})(typeof window!=='undefined'?window:globalThis);
