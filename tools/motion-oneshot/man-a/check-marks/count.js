// measures from the drawn picture alone. frame: hips' line. back: how far the free palm is behind the hips' line; side: + its own side
const seg=(p1,q1,p2,q2)=>{const s=(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cl=v=>v<0?0:v>1?1:v;const d1=s(q1,p1),d2=s(q2,p2),r=s(p1,p2),a=d(d1,d1),e=d(d2,d2),f=d(d2,r),c=d(d1,r),b=d(d1,d2),n=a*e-b*b;let S=n>1e-9?cl((b*f-c*e)/n):0,t=(b*S+f)/e;if(t<0){t=0;S=cl(-c/a);}else if(t>1){t=1;S=cl((b-c)/a);}return Math.hypot(...[0,1,2].map(i=>r[i]+d1[i]*S-d2[i]*t));};
const facing=J=>{const hx=J.hipL.x-J.hipR.x,hz=J.hipL.z-J.hipR.z;return Math.atan2(-hz,hx);};
function one(f,p){const J=f.J,h=facing(J),s=Math.sin(h),c=Math.cos(h),b=f.b,hand=b?(b.state==='hand'?b.hand:b.to):0,r={v:p?Math.hypot(J.pelvis.x-p.J.pelvis.x,J.pelvis.z-p.J.pelvis.z)*120:0,sp:Math.hypot(f.vx,f.vz)};
 r.ball=b?Math.hypot(b.x-J.pelvis.x,b.z-J.pelvis.z):0;r.fore=seg(J.elbowL,J.wristL,J.elbowR,J.wristR);
 const at=n=>{const x=(J['wrist'+n].x+J['tip'+n].x)/2-J.pelvis.x,z=(J['wrist'+n].z+J['tip'+n].z)/2-J.pelvis.z,g=n==='L'?1:-1;return{fw:x*s+z*c,out:(x*c-z*s)*g,y:(J['wrist'+n].y+J['tip'+n].y)/2};};r.L=at('L');r.R=at('R');const q=hand?r[hand>0?'R':'L']:null;r.back=q?-q.fw:0;r.side=q?q.out:0;r.y=q?q.y:0;return r;}
const DT=1/120;
function count(F,o){o=o||{t:0,behind:0,behindE:0,mostBack:0,fast:0,fastT:0,cross:0,crossE:0,runT:0,far:0,farE:0,farMost:0,vMost:0,footMost:0,long12:0};let on=0,oc=0,of=0,ov=0;
 F.forEach((f,i)=>{if(!i)return;const c=one(f,F[i-1]);o.t+=DT;if(c.sp>1.5)o.runT+=DT;
  if(f.b){const bad=c.side<0.05&&c.back>.25;if(c.side<.05)o.mostBack=Math.max(o.mostBack,c.back);if(bad){o.behind+=DT;if(!on)o.behindE++;}on=bad;
   const x=c.fore<.12;if(x){o.cross+=DT;oc+=DT;if(oc>.1&&oc<=.1+DT)o.crossE++;}else oc=0;o.crossMost=Math.max(o.crossMost||0,oc);
   const w=c.ball>1.1;if(w){o.far+=DT;if(!of)o.farE++;}of=w;o.farMost=Math.max(o.farMost,c.ball);if(c.ball>1.2)o.long12+=DT;}
  const v=c.v>5.2;if(v){o.fastT+=DT;if(!ov)o.fast++;}ov=v;o.vMost=Math.max(o.vMost,c.v);});return o;}
const sum=o=>{const m=o.t/60,f=x=>+(x||0).toFixed(2);return{min:f(m),behindPerMin:f(o.behindE/m),behindS:f(o.behind),mostBack:f(o.mostBack),fastPerMin:f(o.fast/m),vMost:f(o.vMost),crossPerMin:f(o.crossE/m),crossS:f(o.cross),crossPct:f(100*o.cross/o.t),crossMost:f(o.crossMost),farPerMin:f(o.farE/m),farS:f(o.far),farMost:f(o.farMost)};};
module.exports={one,count,sum,facing,seg};
