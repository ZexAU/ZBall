// body.js: the same ruler for recorded players and for our men. frames: [{ J: {name:{x,y,z}}, vx, vz, on: hand on the ball 1 left -1 right 0 none, side: hand the ball belongs to }], 120 or 60 a second
const sub=(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z],len=v=>Math.hypot(...v),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],D=57.29578;
const q=(a,p)=>{a=a.filter(Number.isFinite);if(!a.length)return NaN;const b=a.sort((x,y)=>x-y);return b[Math.round(p*(b.length-1))];};
function look(f){const J=f.J,lx=J.shL.x-J.shR.x+J.hipL.x-J.hipR.x,lz=J.shL.z-J.shR.z+J.hipL.z-J.hipR.z,l=Math.hypot(lx,lz),L=[lx/l,0,lz/l],F=[-L[2],0,L[0]],s=f.side>0?'L':'R',o=f.side>0?'R':'L',g=f.side;
 const palm=n=>({x:(J['wrist'+n].x+J['tip'+n].x)/2,y:(J['wrist'+n].y+J['tip'+n].y)/2,z:(J['wrist'+n].z+J['tip'+n].z)/2}),bend=n=>{const a=sub(J['sh'+n],J['elbow'+n]),b=sub(J['wrist'+n],J['elbow'+n]);return 180-Math.acos(Math.max(-1,Math.min(1,dot(a,b)/len(a)/len(b))))*D;};
 const p=sub(palm(s),J.pelvis),e=sub(J['elbow'+s],J['sh'+s]),t=sub(J.neck,J.pelvis),p2=sub(palm(o),J.pelvis);
 return {ahead:dot(p,F)*100,out:dot(p,L)*g*100,h:palm(s).y*100,elbBack:-dot(e,F)*100,bend:bend(s),lean:Math.atan2(dot(t,F),t[1])*D,side:Math.atan2(dot(t,L)*g,t[1])*D,drop:(J['sh'+o].y-J['sh'+s].y)*100,hip:J.pelvis.y*100,oAhead:dot(p2,F)*100,oOut:-dot(p2,L)*g*100,oh:palm(o).y*100,oBend:bend(o),v:Math.hypot(f.vx,f.vz)};}
module.exports={look,q,sub,len,dot};
