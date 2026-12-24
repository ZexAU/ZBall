// make-ball.js GAME : ball-sprint.js = A5's ball (tools/motion-oneshot/man-a/ball.js), told of R2, and with the ball pushed farther ahead of him in a sprint. AHEAD and OUT: how much (m) at 7 m/s and more; 0 below 5
'use strict';
const fs=require('fs'),path=require('path');let s=fs.readFileSync(path.resolve(process.argv[2])+'/tools/motion-oneshot/man-a/ball.js','utf8');
const put=(a,b,n=1)=>{const k=s.split(a).length-1;if(k!==n)throw Error(k+' times: '+a.slice(0,70));s=s.split(a).join(b);};
put('{ x: s.x, z: s.z, low: st.low }','{ x: s.x, z: s.z, low: st.low, fast: st.fast }');
put('ahead: [0.22, 0.32],','ahead: [0.22, 0.32], fastAhead: 0.22, fastOut: 0.04, fastHold: 0.22,');
put('const armLen =','const quick = m => !m.gen ? 0 : clamp((Math.hypot(m.vx, m.vz) - 5) / 2, 0, 1), aheadOf = (m, k) => mixN(S.ahead[0], S.ahead[1], k) + S.fastAhead * quick(m), outOf = (m, k) => mixN(S.out[0], S.out[1], k) + S.fastOut * quick(m); const armLen =');
put('mixN(S.ahead[0], S.ahead[1], k)','aheadOf(m, k)',3);put('mixN(S.out[0], S.out[1], k)','outOf(m, k)',3);
// the helper itself was hit by the two lines above: put back
s=s.replace('aheadOf = (m, k) => aheadOf(m, k) +','aheadOf = (m, k) => mixN(S.ahead[0], S.ahead[1], k) +').replace('outOf = (m, k) => outOf(m, k) +','outOf = (m, k) => mixN(S.out[0], S.out[1], k) +');
put('mixN(S.hold[0], S.hold[1], k)','(mixN(S.hold[0], S.hold[1], k) - S.fastHold * quick(m))');
fs.writeFileSync(__dirname+'/ball-sprint.js','// made by make-ball.js from tools/motion-oneshot/man-a/ball.js: change it there\n'+s);console.log('ball-sprint.js',(s.length/1e3).toFixed(0)+' kB');
