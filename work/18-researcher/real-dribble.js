// real-dribble.js JDIR: the dribbles in the recordings that have the ball (07's load.js output, 1.90 m man, 120 pictures a second).
// For each bounce: the time in the hand before it, the flight, where the ball is let go, bounces and is met (against his hips: left +, ahead +, up from the floor), and the feet landing round it.
const fs=require('fs'),D=process.argv[2],f2=v=>v==null?'  -  ':(v<0?'':' ')+v.toFixed(2),out=[];
for(const f of fs.readdirSync(D)){const c=JSON.parse(fs.readFileSync(D+'/'+f)),n=c.frames.length,B=c.ball,F=c.frames,raw=c.raw,m=c.src60?2:1,k=c.scale;
 const yaw=F.map(J=>Math.atan2(-(J.hipL[2]-J.hipR[2]),J.hipL[0]-J.hipR[0])),loc=(i,p)=>{const J=F[i].pelvis,x=p[0]-J[0],z=p[2]-J[2],s=Math.sin(yaw[i]),q=Math.cos(yaw[i]);return[x*q-z*s,x*s+z*q,p[1]];};
 const b=[];for(let i=4;i<n-4;i++)if(B[i][1]<.25&&B[i][1]<=B[i-1][1]&&B[i][1]<B[i+1][1]&&(!b.length||i-b[b.length-1]>20))b.push(i);
 // in the hand: ball's own fall is not 9.8 (the file's own flag comes late), palm = middle of wrist and knuckle, recorded man's own size
 const near=i=>{const r=raw[Math.min(raw.length-1,Math.floor(i/m))];return['L','R'].map(s=>{const p=[0,1,2].map(a=>(r[s][0][a]+r[s][1][a])/2*k);const w=c.ball[i];const o=raw[Math.min(raw.length-1,Math.floor(i/m))].pel;return Math.hypot(p[0]-w[0],p[2]-w[2],0);});};
 const acc=i=>(B[Math.min(n-1,i+6)][1]-2*B[i][1]+B[i-6]?.[1])/(.05*.05);const free=i=>i>=6&&i<n-6&&Math.abs(acc(i)+9.8)<5;
 const land=c.steps.filter(s=>!s.cut).map(s=>[s.i0/120,s.s]);
 console.log('\n'+c.id,(n/120).toFixed(2)+'s','landings',land.map(l=>l[1]+l[0].toFixed(2)).join(' '));
 b.forEach((i,j)=>{let r=i-5;while(r>6&&(free(r)||i-r<9))r--;let g=i+5;while(g<n-6&&(free(g)||g-i<9))g++;const nx=b[j+1];g=Math.min(g,n-3);const rl=loc(r,B[r]),bl=loc(i,B[i]),cl=loc(g,B[g]);let top=g;for(let q=g;q<Math.min(n,g+50);q++)if(B[q][1]>B[top][1])top=q;const v=(B[r+2][1]-B[r-2][1])*30,vc=(B[Math.min(n-1,g+2)][1]-B[g-2][1])*30,sp=Math.hypot(F[Math.min(n-1,i+24)].pelvis[0]-F[Math.max(0,i-24)].pelvis[0],F[Math.min(n-1,i+24)].pelvis[2]-F[Math.max(0,i-24)].pelvis[2])/((Math.min(n-1,i+24)-Math.max(0,i-24))/120);
  const nr=near(r),h=nr[0]<nr[1]?'L':'R',t=i/120,after=s=>{const l=land.filter(l=>l[1]===s).map(l=>l[0]-t).sort((x,y)=>Math.abs(x)-Math.abs(y))[0];return l;};
  console.log(' bounce',t.toFixed(2),'hand',h,'speed',sp.toFixed(1),'| let go',f2((r-i)/120),'v',f2(v),'at',rl.map(f2).join(''),'| bounce at',bl.slice(0,2).map(f2).join(''),'| met',f2((g-i)/120),'v',f2(vc),'at',cl.map(f2).join(''),'top',f2(B[top][1]),'| next bounce',f2(nx?(nx-i)/120:null),'| same foot',f2(after(h)),'other',f2(after(h==='L'?'R':'L')),'shoulder y',f2(F[r]['sh'+h][1]));});}
