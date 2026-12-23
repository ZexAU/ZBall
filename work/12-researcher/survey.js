// survey.js: node survey.js MO_DIR BVH_DIR : every capture as one line a quarter second: what his body does (speed, way against facing, turn, hips, feet apart, which foot is down)
'use strict';
const path=require('path'),fs=require('fs'),[,,MO,DIR,...only]=process.argv,{retarget}=require(path.resolve(MO,'tools/mocap/real.js')),M=require(path.resolve(MO,'tools/motion-oneshot/real-measure.js'));
const D=180/Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
for(const f of fs.readdirSync(DIR).sort()){const id=f.replace('.bvh','');if(only.length&&!only.some(o=>id.startsWith(o)))continue;let r;try{r=retarget(path.join(DIR,f));}catch(e){console.log(id,'failed',e.message);continue;}
 const T=r.frames,n=T.length,X=M.line(T.map(J=>J.pelvis.x),.12),Z=M.line(T.map(J=>J.pelvis.z),.12),yaw=(l,r)=>Math.atan2(-(l.z-r.z),l.x-r.x),hy=M.unwrap(T.map(J=>yaw(J.hipL,J.hipR))),face=M.smooth(hy.map((v,i)=>v+wrap(yaw(T[i].shL,T[i].shR)-v)/2),.2),st=M.steps(T);
 console.log('\n'+id,(n/120).toFixed(2)+'s'); const row=[];
 for(let i=0;i<n;i+=24){const a=Math.max(0,i-3),b=Math.min(n-1,i+3),vx=(X[b]-X[a])/(b-a)*120,vz=(Z[b]-Z[a])/(b-a)*120,v=Math.hypot(vx,vz),J=T[i],dn=['L','R'].filter(s=>st.some(c=>c.s===s&&i>=c.i0&&i<c.i1)).join('')||'-';
  row.push(`${(i/120).toFixed(1)}: v${v.toFixed(1)} way${v>.4?(wrap(Math.atan2(vx,vz)-face[0])*D).toFixed(0):'.'} face${((face[i]-face[0])*D).toFixed(0)} hip${(J.pelvis.y*100).toFixed(0)} apart${(Math.hypot(J.ankleL.x-J.ankleR.x,J.ankleL.z-J.ankleR.z)*100).toFixed(0)} ${dn}`);}
 for(let i=0;i<row.length;i+=3)console.log('  '+row.slice(i,i+3).map(x=>x.padEnd(48)).join('| '));}
