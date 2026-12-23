// survey.js GAME RAW: every recording on our skeleton, what it holds: length, speed, how hard he pushes, how low, how far he turns
const [,,GAME,RAW]=process.argv,fs=require('fs'),{retarget}=require(GAME+'/tools/mocap/real.js'),M=require(GAME+'/tools/motion-oneshot/real-measure.js');
console.log('clip secs v0 vmax v1 lowest% kneeLow aMax turnDeg sideShare low%');
for(const f of fs.readdirSync(RAW).filter(f=>f.endsWith('.bvh')).sort()){try{const r=retarget(RAW+'/'+f,{H:1.9}),T=r.frames,n=T.length;if(n<40)continue;
 const x=M.line(T.map(J=>J.pelvis.x),.12),z=M.line(T.map(J=>J.pelvis.z),.12),v=[],hy=M.unwrap(T.map(J=>Math.atan2(-(J.hipL.z-J.hipR.z),J.hipL.x-J.hipR.x)));let am=0,side=0,mv=0;
 for(let i=6;i<n-6;i++)v.push([(x[i+6]-x[i-6])*10,(z[i+6]-z[i-6])*10]);const s=v.map(a=>Math.hypot(...a));for(let i=6;i<v.length-6;i++){am=Math.max(am,Math.hypot(v[i+6][0]-v[i-6][0],v[i+6][1]-v[i-6][1])*10);if(s[i]>.8){mv++;const d=Math.atan2(v[i][0],v[i][1])-hy[i+6];if(Math.cos(d)<.6)side++;}}
 const h=T.map(J=>J.pelvis.y);
 console.log(r.file,(n/120).toFixed(2),s[0].toFixed(1),Math.max(...s).toFixed(1),s[s.length-1].toFixed(1),Math.min(...h).toFixed(2),am.toFixed(1),((hy[n-1]-hy[0])*57.3).toFixed(0),(side/(mv||1)).toFixed(2),(h.filter(y=>y<.86).length/n).toFixed(2),'under',(r.fix.under||0).toFixed(2),r.fix.lowest.toFixed(2));}catch(e){console.log(f,'ERR',e.message)}}
