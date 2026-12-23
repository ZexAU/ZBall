// build-data.js GAME RAW OUT.js : the pool. Every recording (or the part of it that is a man on his feet without a shot), on our skeleton, 60 pictures a second, millimetres, with which foot is down.
const [,,GAME,RAW,OUT]=process.argv,{retarget}=require(GAME+'/tools/mocap/real.js'),M=require(GAME+'/tools/motion-oneshot/real-measure.js');
// [clip, from, to] in seconds. ready: a stand he may rest in
const POOL=[['102_01'],['102_02'],['102_03'],['102_04'],['102_05'],['102_06'],['102_07'],['102_08'],['102_10'],['102_11'],['102_12'],['102_13'],['102_14'],['102_15'],['102_16'],['102_17'],['102_18',.45],['102_19',.45],
 ['102_20',0,1.6,'ready'],['102_20',2.9],['102_21',2.3],['102_22'],['102_23'],['102_24'],['102_25'],['102_26'],['102_27'],['102_28'],['102_30'],['102_31'],['102_32'],['102_33'],
 ['16_08'],['16_15'],['16_17'],['16_19'],['16_21'],['16_27'],['16_29'],['16_31'],['16_33'],...['35','36','37','38','39','40','41','42','43','44','45','46','48','49','50','51','52','53','54','55','56','57'].map(n=>['16_'+n]),
 ['09_01'],['09_04'],['09_07'],['104_06'],['104_08'],...['03','04','05','06','07','08','09','10','11','12','13','14','15','16','17','18','19','20'].map(n=>['127_'+n]),['143_01'],['143_02'],['143_03',1.2],['143_42',1.6,8]];
const K=['pelvis','spine','mid','neck','head','nose','chest'];for(const s of 'LR')for(const k of['hip','knee','ankle','heel','toe','tiptoe','sh','elbow','wrist','tip'])K.push(k+s);
const clips=[],parts=[];let n=0;
for(const [id,a,b,tag] of POOL){const T=retarget(`${RAW}/${id}.bvh`,{H:1.9}).frames,down={L:new Uint8Array(T.length),R:new Uint8Array(T.length)};for(const s of M.steps(T))for(let i=s.i0;i<s.i1;i++)down[s.s][i]=1;
 const i0=Math.round((a||0)*120),i1=Math.min(T.length-1,b?Math.round(b*120):T.length-1),x0=T[i0].pelvis.x,z0=T[i0].pelvis.z,c=[];const f=[];for(let i=i0;i<=i1;i+=2){for(const k of K){const p=T[i][k];f.push(Math.round((p.x-x0)*1e3),Math.round(p.y*1e3),Math.round((p.z-z0)*1e3));}c.push(down.L[i]+2*down.R[i]);}
 clips.push({id,from:+(i0/120).toFixed(2),n:c.length,tag,c:c.join('')});parts.push(Int16Array.from(f));n+=c.length;}
const all=new Int16Array(n*K.length*3);let o=0;for(const p of parts){all.set(p,o);o+=p.length;}
const src='/* built by build-data.js from CMU recordings (mocap.cs.cmu.edu) */\nconst POOL_DATA='+JSON.stringify({keys:K,clips,d:Buffer.from(all.buffer).toString('base64')})+';\nif(typeof module!=="undefined")module.exports=POOL_DATA;\n';
require('fs').writeFileSync(OUT,src);const by={};for(const c of clips){const p=c.id.split('_')[0];by[p]=(by[p]||0)+c.n/60;}console.log(clips.length,'pieces',(n/60).toFixed(1),'s, mirrored',(n/30).toFixed(1),'s',(src.length/1e6).toFixed(2),'MB',by);
