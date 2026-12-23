// build.js: node build.js MO_DIR BVH_DIR : the picked moves (moves.js) put on the skeleton, seen from a point that runs with his hips and looks where he faces, 60 pictures a second -> tracks.json
'use strict';
const path=require('path'),fs=require('fs'),[,,MO,DIR]=process.argv,{retarget}=require(path.resolve(MO,'tools/mocap/real.js')),M=require(path.resolve(MO,'tools/motion-oneshot/real-measure.js')),MOVES=require('./moves.js');
const KEEP=['pelvis','spine','mid','neck','chest','head','nose'].concat(...['L','R'].map(s=>['sh','elbow','wrist','tip','hip','knee','ankle','heel','toe','tiptoe'].map(k=>k+s)));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),yaw=(l,r)=>Math.atan2(-(l.z-r.z),l.x-r.x),out=[],cache={};
for(const [id,t0,t1,kind] of MOVES){const T=(cache[id]=cache[id]||retarget(path.join(DIR,id+'.bvh')).frames),i0=Math.round(t0*120),i1=Math.min(T.length-1,Math.round(t1*120)),n=Math.floor((i1-i0)/2)+1;
 const hy=M.unwrap(T.map(J=>yaw(J.hipL,J.hipR))),face=M.smooth(M.smooth(hy.map((v,i)=>v+wrap(yaw(T[i].shL,T[i].shR)-v)/2),.16),.16),X=M.line(T.map(J=>J.pelvis.x),.1),Z=M.line(T.map(J=>J.pelvis.z),.1),st=M.steps(T,{slow:1.3});
 // a sole under the floor is lifted onto it, one number a footfall, evened out over the swing
 const lift={};for(const s of['L','R']){const c=st.filter(c=>c.s===s).map(c=>({a:c.i0,b:c.i1,d:Math.max(0,.0-Math.min(...T.slice(c.i0,c.i1).map(J=>Math.min(J['toe'+s].y,J['heel'+s].y)))+.02)}));lift[s]=T.map((_,i)=>{const p=c.filter(c=>c.a<=i).pop(),nx=c.find(c=>c.a>i);return p&&i<p.b?p.d:p&&nx?p.d+(nx.d-p.d)*(i-p.b)/(nx.a-p.b):(p||nx||{d:0}).d;});}
 const P=[],R=[],C=[];
 for(let q=0;q<n;q++){const i=i0+2*q,J=T[i],c=Math.cos(face[i]),s=Math.sin(face[i]);for(const k of KEEP){const x=J[k].x-X[i],z=J[k].z-Z[i],S=k.slice(-1),f=/^(ankle|heel|toe|tiptoe)/.test(k)?lift[S][i]:0;P.push(Math.round((x*c-z*s)*1000),Math.round((J[k].y+f)*1000),Math.round((x*s+z*c)*1000));}
  const j=Math.min(T.length-1,i+2),dx=X[j]-X[i],dz=Z[j]-Z[i];R.push(+((dx*c-dz*s)).toFixed(5),+((dx*s+dz*c)).toFixed(5),+(face[j]-face[i]).toFixed(5));
  C.push(['L','R'].reduce((a,s,b)=>a+(st.some(c=>c.s===s&&i>=c.i0&&i<c.i1)?1<<b:0),0));}
 out.push({id,t0,kind,n,P,R,C});}
fs.writeFileSync(path.join(__dirname,'tracks.json'),JSON.stringify({keys:KEEP,tracks:out}));
console.log(out.length,'moves',(out.reduce((a,t)=>a+t.n,0)/60).toFixed(1),'s');
