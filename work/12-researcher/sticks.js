// sticks.js: the scripted sticks. A stick is a list of [from s, way in degrees or null]; going over takes 0.1 s in a straight line. Way 0 is away along +z (W), 90 is +x.
'use strict';
const V=d=>d===null?{x:0,z:0}:{x:Math.sin(d*Math.PI/180),z:Math.cos(d*Math.PI/180)};
const at=(L,t)=>{let i=0;while(i+1<L.length&&t>=L[i+1][0])i++;const b=V(L[i][1]),a=i?V(L[i-1][1]):V(null),u=Math.min(1,(t-L[i][0])/.1);return{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};};
const S={};for(const d of[0,45,90,135,180,-135,-90,-45])S['start'+d]={L:[[0,null],[1,d]],mark:1,end:3.2};
S.stop={L:[[0,null],[.5,0],[3,null]],mark:3,end:5.5};S.WS={L:[[0,null],[.5,0],[3,180]],mark:3,end:5.5};S.WD={L:[[0,null],[.5,0],[3,90]],mark:3,end:5};S.WA={L:[[0,null],[.5,0],[3,-90]],mark:3,end:5};
for(const[from,n]of[[null,'stand'],[0,'jog']])for(const p of[.3,.45,.6,.8,1]){const L=[[0,null]];if(from!==null)L.push([.5,0]);let t=from===null?1:3;for(let i=0;i<Math.max(6,Math.round(3.6/p));i++)L.push([t+i*p,i%2?-90:90]);const te=L[L.length-1][0];S['zig-'+n+'-'+p]={L,mark:t,last:te,end:te+2.5,period:p};}
for(const g of[.1,.2,.3,.4,.5])for(const[n,d]of[['side',90],['back',180]])S['gap-'+g+'-'+n]={L:[[0,null],[.5,0],[3,null],[3+g,d]],mark:3+g,end:5.5};
module.exports={S,at};
