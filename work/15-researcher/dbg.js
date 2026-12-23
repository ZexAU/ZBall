const S=require('./set-man.js');const {run}=require('./cases.js');
const o=S.R.pose;let on=0;const r=run('C',{to:'side',late:.6});const i=Math.round(1.7417*120);
for(let k=i-3;k<i+8;k++)console.log(k,r.T[k].mode,r.T[k].J.pelvis.x.toFixed(4),((r.T[k].J.pelvis.x-r.T[k-1].J.pelvis.x)*120).toFixed(2))
