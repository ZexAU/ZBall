const {clips}=require('./pool19.js');let tot=0;
for(const c of clips){if(!c.ev)continue;const v=[];for(let f=6;f<c.n-6;f+=3){const a=c.J(f-6,'pelvis'),b=c.J(f+6,'pelvis');v.push(Math.hypot(b[0]-a[0],b[2]-a[2])/.2);}v.sort((x,y)=>x-y);tot+=c.n/60;const g=k=>v[Math.floor(k*(v.length-1))].toFixed(1);
// facing vs going
let fw=0,n=0,yaw0,yaw1;for(let f=6;f<c.n-6;f+=3){const a=c.J(f-6,'pelvis'),b=c.J(f+6,'pelvis'),L=c.J(f,'shL'),R=c.J(f,'shR');const lx=L[0]-R[0],lz=L[2]-R[2],l=Math.hypot(lx,lz);const F=[-lz/l,lx/l],y=Math.atan2(F[0],F[1]);if(yaw0===undefined)yaw0=y,yaw1=y;yaw1+=Math.atan2(Math.sin(y-yaw1),Math.cos(y-yaw1));const d=[b[0]-a[0],b[2]-a[2]],s=Math.hypot(...d);if(s>.1){fw+=(d[0]*F[0]+d[1]*F[1])/s;n++;}}
console.log(c.id.padEnd(22),(c.n/60).toFixed(1).padStart(5),'s from',c.from,'v 10/50/90',g(.1),g(.5),g(.9),'forward',(fw/n).toFixed(2),'turns',((yaw1-yaw0)*57.3).toFixed(0),'ev',c.ev.length,'cross',c.ev.filter(e=>e[1]!==e[4]).length,c.off?'ball':'');}
console.log(tot.toFixed(0),'s');console.log(clips.filter(c=>!c.ev).map(c=>c.id+' '+(c.n/60).toFixed(1)).join(', '));
