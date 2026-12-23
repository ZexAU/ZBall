// build-data.js GAME RAW JDIR events.json OUT.js : Trial A's pool (work/11-researcher/build-data.js, the same pieces), and with it CMU 06 and BallPlay-M's dribbles, each with when its ball leaves and meets which hand.
// RAW: CMU .bvh files. JDIR: work/07-researcher/load.js's output for BallPlay-M.
const fs=require('fs'),[,,GAME,RAW,JD,EV,OUT]=process.argv,{retarget}=require(GAME+'/tools/mocap/real.js'),M=require(GAME+'/tools/motion-oneshot/real-measure.js'),ev=JSON.parse(fs.readFileSync(EV));
const srcA=fs.readFileSync(__dirname+'/../11-researcher/build-data.js','utf8'),POOL=eval(srcA.match(/const POOL=(\[[\s\S]*?\]);\nconst K/)[1]).map(p=>[p[0],p[1],p[2],p[3],1]);
for(const id in ev)if(!id.startsWith('102_'))POOL.push([id,0,ev[id].end||undefined,undefined,0]);
const K=['pelvis','spine','mid','neck','head','nose','chest'];for(const s of 'LR')for(const k of['hip','knee','ankle','heel','toe','tiptoe','sh','elbow','wrist','tip'])K.push(k+s);
const clips=[],parts=[];let n=0;
for(const [id,a,b,tag,inA] of POOL){const bp=/pickle/.test(id),T=bp?JSON.parse(fs.readFileSync(`${JD}/${id}.json`)).frames.map(f=>Object.fromEntries(K.map(k=>[k,{x:f[k][0],y:f[k][1],z:f[k][2]}]))):retarget(`${RAW}/${id}.bvh`,{H:1.9}).frames,down={L:new Uint8Array(T.length),R:new Uint8Array(T.length)};for(const s of M.steps(T))for(let i=s.i0;i<s.i1;i++)down[s.s][i]=1;
 const i0=Math.round((a||0)*120),i1=Math.min(T.length-1,b?Math.round(b*120):T.length-1),x0=T[i0].pelvis.x,z0=T[i0].pelvis.z,c=[],f=[];for(let i=i0;i<=i1;i+=2){for(const k of K){const p=T[i][k];f.push(Math.round((p.x-x0)*1e3),Math.round(p.y*1e3),Math.round((p.z-z0)*1e3));}c.push(down.L[i]+2*down.R[i]);}
 const o={id:id.replace('pickle_','-').replace(/^(\d+)_\d+-/,'bp$1-'),from:+(i0/120).toFixed(2),n:c.length,tag,c:c.join(''),a:inA};if(ev[id]){const t0=i0/120,t1=i1/120;o.ev=ev[id].ev.filter(e=>e[0]>t0+.05&&e[0]<t1).map(e=>[+(e[0]-t0).toFixed(3),e[1]==='L'?0:1,+(e[2]-t0).toFixed(3),e[3]&&e[3]<t1?+(e[3]-t0).toFixed(3):null,e[4]==='R'||(!e[4]&&e[1]==='R')?1:0]);if(!o.ev.length)delete o.ev;if(ev[id].off)o.off=ev[id].off.slice(0,c.length*3);}
 clips.push(o);parts.push(Int16Array.from(f));n+=c.length;}
const all=new Int16Array(n*K.length*3);let o=0;for(const p of parts){all.set(p,o);o+=p.length;}
fs.writeFileSync(OUT,'/* built by build-data.js from CMU recordings (mocap.cs.cmu.edu) and BallPlay-M (SkillMimic, Apache 2.0) */\nconst POOL_DATA='+JSON.stringify({keys:K,clips,d:Buffer.from(all.buffer).toString('base64')})+';\nif(typeof module!=="undefined")module.exports=POOL_DATA;\n');
console.log(clips.length,'pieces',(n/60).toFixed(1),'s; with a ball',clips.filter(c=>c.ev).length,'pieces',(clips.filter(c=>c.ev).reduce((a,c)=>a+c.n,0)/60).toFixed(1),'s');
