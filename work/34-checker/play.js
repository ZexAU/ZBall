// play.js: a whole bot game, every picture drawn (two physics steps a picture), every joint kept.  node play.js TREE MODE SEED OUT [AP.key=v,...] [minutes]
// MODE 1v1 | 2v2 | 5v5. Writes OUT.f32 (joints) and OUT.json (what each hand was for, a hash of the play). My own code: only sim/context.js of the tree is used to start the game.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [tree, mode, seed, out, sets, mins] = process.argv.slice(2);
const { createContext } = require(path.resolve(tree) + '/sim/context');
const CAP = (process.env.CAP || '').split(',').filter(Boolean).map(Number), LAST = CAP.length ? Math.max(...CAP) : Infinity;   // CAP=pictures: also keep the whole pose of every man in them (OUT.poses.json, for look.js), and stop after the last
const JN = ['pelvis', 'chest', 'neck', 'head', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'palmL', 'palmR', 'tipL', 'tipR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'toeR'];
(async () => {
  const g = await createContext({ seed: +seed, logMax: 200000, settings: { rulesMode: 'full', gameMinutes: +(mins || 5) } });
  for (const kv of (sets || '').split(',').filter(x => x && x !== '-')) { const [k, v] = kv.split('='); g.run(`(('${k}' in AP) ? AP : P)['${k}']=${v}`); }
  g.run(`var PICN=0,KEPT=[],CAPS=new Set(${JSON.stringify(CAP)}),REC=new Map(),LASTF=null;{const sp=skelPose,sd=skelDraw;skelPose=f=>{const h={...f.hands};const r=sp(f);LASTF={f,h,r};return r;};skelDraw=(rig,pose)=>{REC.set(rig,LASTF);sd(rig,pose);};}
  P.rulesMode='full'; ${mode === '5v5' ? 'fiveWatch();' : `teamSizeSet(${mode === '1v1' ? 1 : 2});defSetOn(true,true);mateSetOn(${mode !== '1v1'},true);watchSet(true,true);`} __reseed();`);
  const step = g.run(`(JN,N)=>{ const N0={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},rows=[],nums=[],st=[];
   for(let q=0;q<N&&rules.phase!=='over';q++){ window.__demo.play(2,N0); REC.clear();
    const {bp,pp}=renderState(1,1/60);let hp=playerHandPos(pp,player.rotation.y,bp);if(!ctl.pending)hp=reachHandMarker('you',hp);handMesh.position.set(hp.x,hp.y,hp.z);drawFinishArm(pp,player.rotation.y,hp);drawSkeletons(pp,player.rotation.y);
    if(CAPS.has(PICN)){const bb=ballBody.translation();KEPT.push({q:PICN,ball:[bb.x,bb.y,bb.z],state:ctl.state+' '+(ctl.pending&&(ctl.pending.finish||ctl.pending.kind)||''),men:players.map((p,i)=>{const r=p.skel&&REC.get(p.skel);return r&&playerOn(p)?{i,role:p.role,red:i%2,yaw:r.f.yaw,x:r.f.x,z:r.f.z,y:r.f.feetY,pose:JSON.parse(JSON.stringify(r.r))}:null;}).filter(Boolean)});}PICN++;
    const b=ballBody.translation(),v=ballBody.linvel();st.push(simTime,b.x,b.y,b.z,v.x,v.y,v.z,ctl.state.length);
    const fin=ctl.pending&&(ctl.pending.finish||ctl.pending.kind)||'',row=[simTime,ctl.state,fin,!!(track&&track.kind==='shot')];
    players.forEach((p,i)=>{const r=p.skel&&REC.get(p.skel);if(!r||!playerOn(p))return;const {f,h,r:{J,k}}=r,A=f.anim||{};st.push(f.x,f.feetY,f.z,f.yaw);
     const S={};for(const n of ['L','R']){const t=h[n];S[n]=t?[t.x,t.y,t.z,t.w==null?1:t.w]:null;}
     row.push([i,p.role||'',f.H,f.yaw,f.air?1:0,h.mark||'',f.shAt?f.shAt.side:'',+(A.shoW||0),h.up?1:0,S.L,S.R,nums.length,f.feetY,k.upper+k.fore+k.hand*.5,A.footL?1:0]);
     for(const n of JN)nums.push(J[n].x,J[n].y,J[n].z);});
    rows.push(row);}
   return {rows,nums,st,over:rules.phase==='over',log:null}; }`);
  const H = crypto.createHash('sha256'), rows = [], bufs = []; let off = 0, over = false;
  while (!over && rows.length < 60 * 60 * 40) { const r = step(JN, 600); for (const row of r.rows) { for (let j = 4; j < row.length; j++) row[j][11] += off; rows.push(row); } off += r.nums.length; bufs.push(Buffer.from(new Float32Array(r.nums).buffer)); H.update(Buffer.from(new Float64Array(r.st).buffer)); over = r.over || rows.length > LAST; }
  if (CAP.length) { fs.writeFileSync(out + '.poses.json', g.run('JSON.stringify(KEPT)')); return; }
  H.update(g.run(`JSON.stringify([rules.score||null,rules.box||null,simTime])`)); const box = g.run('JSON.stringify(rules.box||null)');
  const log = g.run('window.__log.text()').split('\n').filter(l => !/Tuning/.test(l)).join('\n');
  fs.writeFileSync(out + '.f32', Buffer.concat(bufs)); fs.writeFileSync(out + '.json', JSON.stringify({ JN, rows })); 
  console.log(tree.split('/').pop(), mode, 'seed', seed, 'pictures', rows.length, 'over', over, 'play', H.digest('hex').slice(0, 16), 'log', crypto.createHash('sha256').update(log).digest('hex').slice(0, 16), log.split('\n').length, 'lines');
})().catch(e => { console.log(e.stack); process.exit(1); });
