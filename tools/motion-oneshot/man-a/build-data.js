// build-data.js GAME RAW ACCAD OUT.js : ACCAD is Trial A2's pool (lab, work/20-researcher/pool-turns.js), whose ACCAD pieces are taken over as they are.
// the pool. Every recording (or the part of it that is a man on his feet without a shot), on our skeleton, 60 pictures a second, millimetres, with which foot is down.
const [,,GAME,RAW,ACCAD,OUT]=process.argv,{retarget}=require(GAME+'/tools/mocap/real.js'),M=require(GAME+'/tools/motion-oneshot/real-measure.js');
const POOL=require('./clips.js');   // which recordings, which part of each, and what every part is (the tags)
const tagsOf=(a,end,s)=>s.split('|').map(p=>{const[r,...w]=p.trim().split(/\s+/),[u,v]=r.split('-');return[+(+u||a).toFixed(2),+(+v||end).toFixed(2),Object.fromEntries(w.map(x=>{const m=/^([a-z]+)(\.\d+)?$/.exec(x);if(!m)throw x;return[m[1],+(m[2]||1)];}))];});
const K=['pelvis','spine','mid','neck','head','nose','chest'];for(const s of 'LR')for(const k of['hip','knee','ankle','heel','toe','tiptoe','sh','elbow','wrist','tip'])K.push(k+s);
const clips=[],parts=[];let n=0;
const AC=require(require('path').resolve(ACCAD)),acc=(()=>{const b=Buffer.from(AC.d,'base64'),src=new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),w=AC.keys.length*3;let o=0;return AC.clips.map(c=>{const r={c,d:src.slice(o*w,(o+c.n)*w)};o+=c.n;return r;});})();
for(const [id,a,b,tags] of POOL){if(/^[MF]\d/.test(id)){const g=acc.find(x=>x.c.id===id&&x.c.from===(a||0));if(!g)throw id+' '+a;clips.push({id,from:g.c.from,n:g.c.n,tags:tagsOf(g.c.from,g.c.from+(g.c.n-1)/60,tags),c:g.c.c});parts.push(g.d);n+=g.c.n;continue;}
 const T=retarget(`${RAW}/${id}.bvh`,{H:1.9}).frames,down={L:new Uint8Array(T.length),R:new Uint8Array(T.length)};for(const s of M.steps(T))for(let i=s.i0;i<s.i1;i++)down[s.s][i]=1;
 const i0=Math.round((a||0)*120),i1=Math.min(T.length-1,b?Math.round(b*120):T.length-1),x0=T[i0].pelvis.x,z0=T[i0].pelvis.z,c=[];const f=[];for(let i=i0;i<=i1;i+=2){for(const k of K){const p=T[i][k];f.push(Math.round((p.x-x0)*1e3),Math.round(p.y*1e3),Math.round((p.z-z0)*1e3));}c.push(down.L[i]+2*down.R[i]);}
 clips.push({id,from:+(i0/120).toFixed(2),n:c.length,tags:tagsOf(i0/120,i1/120,tags),c:c.join('')});parts.push(Int16Array.from(f));n+=c.length;}
const all=new Int16Array(n*K.length*3);let o=0;for(const p of parts){all.set(p,o);o+=p.length;}
const src='/* built by build-data.js from recordings by CMU (mocap.cs.cmu.edu) and by the Open Motion Project, ACCAD, The Ohio State University (CC BY 3.0) */\nconst POOL_DATA='+JSON.stringify({keys:K,clips,d:Buffer.from(all.buffer).toString('base64')})+';\nif(typeof module!=="undefined")module.exports=POOL_DATA;\n';
require('fs').writeFileSync(OUT,src);const by={};for(const c of clips){const p=c.id.split('_')[0];by[p]=(by[p]||0)+c.n/60;}console.log(clips.length,'pieces',(n/60).toFixed(1),'s, mirrored',(n/30).toFixed(1),'s',(src.length/1e6).toFixed(2),'MB',by);
