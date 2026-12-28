// parts.js : the new man (man-f) starting out of the stand and turning at a run: strips for the eye and a few counts
const fs=require('fs'),D='/home/claude/mf/tools/motion-oneshot/man-f/',man=require(D+'man.js'),DT=1/120,len=Math.hypot;
const JN=['shL','shR','elbowL','elbowR','wristL','wristR','tipL','tipR','hipL','hipR','kneeL','kneeR','ankleL','ankleR','pelvis','spine','mid','neck','heelL','toeL','tiptoeL','heelR','toeR','tiptoeR','head','nose'];
const pic=(m,J)=>{const b=m.ballOf;return{p:JN.map(k=>[J[k].x,J[k].y,J[k].z]),b:[b.x,b.y,b.z],yaw:m.yaw,hr:J.headR}};
const dir=(a,l=1)=>[Math.sin(a*Math.PI/180)*l,Math.cos(a*Math.PI/180)*l];
function play(plan,T,at){const M=man('new'),m=M.make({x:0,z:0,yaw:0}),F=[];let c=[0,0],N=null,st={clips:{},hand:0,foot:0,hipmin:9,hipmax:0,far:0,under:0,yawrate:0,leg:0};let pJ=null;
for(let i=0;i<T*120;i++){const t=i/120,W=plan(t);for(const j of[0,1])c[j]+=Math.max(-.084,Math.min(.084,W[j]-c[j]));const J=M.step(m,{x:c[0],z:c[1]},DT),b=m.ballOf;if(i%2===0)F.push(pic(m,J));
if(t>=at&&t<at+1.2){const id=m.c.id+(m.c.mir?'m':'');st.clips[id]=(st.clips[id]||0)+1/120;if(pJ){for(const k of['tipL','tipR'])st.hand=Math.max(st.hand,len(J[k].x-pJ[k][0],J[k].y-pJ[k][1],J[k].z-pJ[k][2])*120);}
st.hipmin=Math.min(st.hipmin,J.pelvis.y);st.hipmax=Math.max(st.hipmax,J.pelvis.y);st.far=Math.max(st.far,len(b.x-J.pelvis.x,b.z-J.pelvis.z));
for(const s of'LR'){const a=J['ankle'+s],k=J['knee'+s],h=J['hip'+s];const o=J['toe'+s];const v=[m.vx,m.vz],l=len(...v);if(l>2){const f=[o.x-J['heel'+s].x,o.z-J['heel'+s].z];if((f[0]*v[0]+f[1]*v[1])/(l*(len(...f)||1))<-.2)st.foot+=1/240;}}
if(b.state==='hand'){const h=b.hand>0?'L':'R';if(J['tip'+h].y<b.y-.03)st.under+=1/120;}
if(N===null){const D2=plan(at+.5),l=len(...D2)||1;if((m.vx*D2[0]+m.vz*D2[1])/l>3)N=t-at;}}
pJ={tipL:[J.tipL.x,J.tipL.y,J.tipL.z],tipR:[J.tipR.x,J.tipR.y,J.tipR.z]};}return{F,st,N};}
const cases={};for(const a of[0,45,90,135,180,-45,-90,-135])cases['start'+a]=[t=>t>=2.6?dir(a):[0,0],4.4,2.6];for(const a of[45,90,135,180,-90,-135])cases['turn'+a]=[t=>t<1?[0,0]:t<2.8?dir(0):dir(a),4.6,2.8];
for(const n in cases){const r=play(...cases[n]);fs.writeFileSync('/tmp/m9/p-'+n+'.json',JSON.stringify({JN,out:{x:{F:r.F}}}));const s=r.st;console.log(n.padEnd(9),'3 m/s his new way after',r.N===null?'never':r.N.toFixed(2),'s | fastest hand',s.hand.toFixed(1),'m/s | hips',(s.hipmin*100).toFixed(0)+'-'+(s.hipmax*100).toFixed(0),'cm | ball from hips',(s.far*100).toFixed(0),'cm | fingers under',s.under.toFixed(2),'s | a toe pointing back',s.foot.toFixed(2),'s |',Object.entries(s.clips).map(([k,v])=>k+' '+v.toFixed(1)).join(' '));}
