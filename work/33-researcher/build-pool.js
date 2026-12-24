// build-pool.js: pool-players.js, only players with a ball, out of topic 19's pool: each piece from at most 0.6 s before its first push to a little after its last touch.
// ev in pictures of the piece: [leaves, hand (1 left, -1 right), met or -1, hand that meets, seconds in the air]. off: where the ball lay on the palm (cm: ahead, up, out), where it was recorded
const {clips,keys,W,ix}=require('./pool19.js'),clean=require('./clean.js'),fs=require('fs');const skip=/^bp(009|031)/,out=[],parts=[];let n=0;
for(const c of clips){if(!c.ev||skip.test(c.id))continue;const mend=clean(c,ix);if(Object.keys(mend).length)console.log(c.id,c.n,JSON.stringify(mend));const a=Math.max(0,Math.round((c.ev[0][0]-0.6)*60)),l=c.ev[c.ev.length-1],b=Math.min(c.n-1,Math.round((l[3]!==null?l[3]+0.6:l[0]+0.3)*60));
 const ev=c.ev.map(e=>[Math.round(e[0]*60)-a,e[1]?-1:1,e[3]===null?-1:Math.min(b,Math.round(e[3]*60))-a,e[4]?-1:1,+((e[3]===null?0.24:e[3]-e[0])).toFixed(3)]).filter(e=>e[0]>=0&&e[0]<b-a);
 const o={id:c.id,from:+((c.from||0)+a/60).toFixed(2),n:b-a+1,c:c.c.slice(a,b+1),ev};if(c.off)o.off=c.off.slice(a*3,(b+1)*3);
 const raw=Int16Array.from(c.raw.subarray(a*W,(b+1)*W)),px=raw[0],pz=raw[2];for(let i=0;i<raw.length;i+=3){raw[i]-=px;raw[i+2]-=pz;}
 out.push(o);parts.push(raw);n+=o.n;}
const all=new Int16Array(n*W);let q=0;for(const p of parts){all.set(p,q);q+=p.length;}
fs.writeFileSync(__dirname+'/pool-players.js','/* built by build-pool.js: players dribbling, CMU 06 and 102 (mocap.cs.cmu.edu) and BallPlay-M (SkillMimic, Apache 2.0) */\nconst POOL_PLAYERS='+JSON.stringify({keys,clips:out,d:Buffer.from(all.buffer).toString('base64')})+';\nif(typeof module!=="undefined")module.exports=POOL_PLAYERS;\n');
console.log(out.length,'pieces',(n/60).toFixed(1),'s',keys[0]);
