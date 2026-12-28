// stand.js: my own numbers for F standing: turn in 10 s, shoulders, elbow, knees. Before the researcher's scripts were opened.
const {F,DT}=require('./drive.js'),m=F.make({x:0,z:0,yaw:0});const R=[];
const w=t=>t<1?0:t<2.6?.8:0;for(let i=0;i<120*64;i++){const J=F.step(m,{x:0,z:w(i*DT)},DT);if(i*DT>4&&i%2==0)R.push(JSON.parse(JSON.stringify(J,['shL','shR','hipL','hipR','elbowL','elbowR','wristL','wristR','tipL','tipR','kneeL','kneeR','ankleL','ankleR','pelvis','x','y','z'])));}
const yaw=J=>Math.atan2(J.hipL.x-J.hipR.x,J.hipL.z-J.hipR.z)*57.29578;let u=0,p=yaw(R[0]);const Y=R.map(J=>{let y=yaw(J),q=y-p;q=((q+540)%360)-180;p=y;return u+=q;});
let t10=0;for(let i=600;i<Y.length;i++)t10=Math.max(t10,Math.abs(Y[i]-Y[i-600]));console.log('turn in 10 s, most',t10.toFixed(1),'; in all 60 s',(Y.at(-1)-Y[0]).toFixed(0));
const q=(a,x)=>{a=[...a].sort((a,b)=>a-b);return a[Math.floor(x*(a.length-1))].toFixed(2);};
for(const k of['shL','shR','elbowL','elbowR','wristL','wristR']){const rel=R.map(J=>[J[k].x-J.pelvis.x,J[k].y-J.pelvis.y,J[k].z-J.pelvis.z]),v=[];for(let i=1;i<rel.length;i++)v.push(Math.hypot(...[0,1,2].map(c=>rel[i][c]-rel[i-1][c]))*60);const ud=[];for(let i=60;i<rel.length;i+=30){const s=rel.slice(i-60,i).map(a=>a[1]);ud.push(100*(Math.max(...s)-Math.min(...s)));}console.log(k,'m/s: mid',q(v,.5),'99%',q(v,.99),'most',q(v,1),'| up and down in 1 s, cm: mid',q(ud,.5),'most',q(ud,1));}
console.log('one shoulder under the other, cm: mid',q(R.map(J=>100*Math.abs(J.shL.y-J.shR.y)),.5),'most',q(R.map(J=>100*Math.abs(J.shL.y-J.shR.y)),1));
