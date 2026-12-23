// look.js GAME RAW OUT.json clip:from:to:step ... : pictures of recordings, for strips.py
const [,,GAME,RAW,OUT,...cs]=process.argv,{retarget}=require(GAME+'/tools/mocap/real.js'),rows=[];
const K=['pelvis','spine','mid','neck','head','nose','chest'];for(const s of 'LR')for(const k of['hip','knee','ankle','heel','toe','tiptoe','sh','elbow','wrist','tip'])K.push(k+s);
for(const c of cs){const [id,a,b,st]=c.split(':'),T=retarget(`${RAW}/${id}.bvh`,{H:1.9}).frames,i0=Math.round((+a||0)*120),i1=Math.min(T.length-1,Math.round((+b||99)*120)),dx=T[i1].pelvis.x-T[i0].pelvis.x,dz=T[i1].pelvis.z-T[i0].pelvis.z,yaw=Math.hypot(dx,dz)>1?Math.atan2(dx,dz):T[i0].hipYaw;
 for(const view of['side','front']){const fr=[];for(let i=i0;i<=i1;i+=Math.round((+st||.1)*120))fr.push({t:i/120,J:Object.fromEntries(K.map(k=>[k,[T[i][k].x,T[i][k].y,T[i][k].z]]))});rows.push({label:id+' '+view,view,yaw,frames:fr});}}
require('fs').writeFileSync(OUT,JSON.stringify(rows));
