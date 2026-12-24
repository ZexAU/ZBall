// drawn.js (check c): the drawn defender, 60 pictures a second, headless (the same renderState, updateAnim and drawSkeletons the page runs). Hips over the floor, the largest move of the hips in one picture, the lower ankle, how fast the lower foot slides.
const { game } = require('./lib');
const DRAW = `const draw=()=>{const RS=renderState(1,1/60);let hp=playerHandPos(RS.pp,player.rotation.y,RS.bp);if(!ctl.pending)hp=reachHandMarker('you',hp);handMesh.position.set(hp.x,hp.y,hp.z);drawSkeletons(RS.pp,player.rotation.y);const J=n=>skel.def.joints[SKEL_JOINTS.indexOf(n)].position;const p=J('pelvis');return{h:p.y,x:p.x,z:p.z,l:{x:J('ankleL').x,y:J('ankleL').y,z:J('ankleL').z},r:{x:J('ankleR').x,y:J('ankleR').y,z:J('ankleR').z}}};`;
module.exports = { DRAW };
const run = (v, c) => game(v, DRAW + `const c=${JSON.stringify(c)};if(c.h)Object.assign(P,{defHeight:c.h,defWingspan:c.h+0.08});
 const S=stage({far:c.far===undefined?1.3:c.far,out:c.out||7});const t0=simTime+1,F=[],pad=${c.pad},man=${c.man || '()=>null'};drive(S.A,()=>{const t=simTime-t0;return t<0?null:man(t,S)});let st='';
 for(let i=0;i<120*(1+c.secs);i++){const t=simTime-t0;__demo.play(1,{...N,...(t<0?(c.pre?{protect:true}:{}):pad(t))});if(i%2===1){const d=draw();if(t>-0.6)F.push([+t.toFixed(3),d,def.grounded,ctl.state+(ctl.pending?'*'+ctl.pending.kind:''),Math.hypot(def.vx,def.vz)])}}
 let lo=9,hi=0,jump=0,at=0,fmin=9,fmax=-9,sl=0,slN=0;const W=[];let last='';const evs=[];
 F.forEach((f,i)=>{const d=f[1],m=Math.min(d.l.y,d.r.y);if(f[2]){lo=Math.min(lo,d.h);hi=Math.max(hi,d.h);fmin=Math.min(fmin,m);fmax=Math.max(fmax,m)}if(i){const p=F[i-1][1],j=Math.abs(d.h-p.h);if(f[2]&&F[i-1][2]&&j>jump){jump=j;at=f[0]}const w=d.l.y<d.r.y?'l':'r';if(f[2]){sl+=Math.hypot(d[w].x-p[w].x,d[w].z-p[w].z);slN++}}if(f[3]!==last){evs.push(f[0]+' '+f[3]);last=f[3]}if(i%6===0)W.push(Math.round(d.h*100))});
 return{lo:Math.round(lo*100),hi:Math.round(hi*100),jump:+(jump*100).toFixed(1),at,fmin:+(fmin*100).toFixed(1),fmax:+(fmax*100).toFixed(1),slide:+(sl/slN*60).toFixed(2),ev:evs.slice(0,7).join(', '),W:W.join(' ')}`, { set: c.set || {} });
const C = {
  'stands, no L2': { secs: 1, pad: '()=>({})' },
  'L2 down 1.5 s, up': { secs: 3, pad: 't=>({protect:t<1.5})' },
  'L2 tapped 0.1 s': { secs: 1, pad: 't=>({protect:t<0.1})' },
  'L2 tapped 0.25 s': { secs: 1, pad: 't=>({protect:t<0.25})' },
  'L2 on and off, 4 a second': { secs: 3, pad: 't=>({protect:(t*4)%1<0.5})' },
  'L2 on and off, 8 a second': { secs: 3, pad: 't=>({protect:(t*8)%1<0.5})' },
  'L2 held, R2 tapped': { secs: 3, pad: 't=>({protect:true,sprint:(t*2)%1<0.4})' },
  'L2 and R2 at once, stick off him': { secs: 3, pad: 't=>({protect:t%1<0.5,sprint:t%1>0.3,...botStick(Math.cos(S.a),-Math.sin(S.a),t<1?1:0)})' },
  'run in, L2 at once, let go': { far: 5, secs: 3, pad: 't=>see().r>3.2&&t<1.4?dirTo(see().m):{protect:t<2}' },
  'he shoots, L2 held': { secs: 3, pad: 't=>({protect:true})', man: 't=>t>0.6&&t<1.1?{rs:{x:0,y:1,m:1}}:null' },
  'he shoots, L2 tapped': { secs: 3, pad: 't=>({protect:(t*3)%1<0.5})', man: 't=>t>0.6&&t<1.1?{rs:{x:0,y:1,m:1}}:null' },
  'he shoots, I jump, L2 held': { secs: 3, pad: 't=>({protect:true,jump:t>0.85&&t<0.87})', man: 't=>t>0.6&&t<1.1?{rs:{x:0,y:1,m:1}}:null' },
  'he drives and stops, L2 tapped': { secs: 3, pad: 't=>({protect:(t*3)%1<0.5})', man: '(t,S)=>t<0.8?{x:Math.cos(S.a),z:-Math.sin(S.a),k:1}:t>1.2&&t<1.6?{x:-Math.cos(S.a),z:Math.sin(S.a),k:1}:null' },
  'he loses it, picks it up; L2 held': { secs: 4, pad: 't=>({protect:true})', man: "(t,S)=>{if(t>0.5&&!S.k){S.k=1;knockLoose({x:-Math.sin(S.a)*1.5,y:1,z:-Math.cos(S.a)*1.5},'test',{by:null})}if(ctl.state==='free'){const b=ballBody.translation(),p=playerBody.translation();return{x:b.x-p.x,z:b.z-p.z,k:1}}return null}" },
};
if (require.main === module) (async () => { for (const h of (process.argv[3] || '0').split(',').map(Number)) for (const k in C) { if (process.argv[4] && !k.includes(process.argv[4])) continue; console.log('\n' + k + (h ? ' (' + h + ' m)' : '')); for (const v of (process.argv[2] || 'old3,new').split(',')) { const r = await run(v, { ...C[k], h: h || undefined }); console.log('  ' + v.padEnd(5) + `hips ${r.lo} to ${r.hi} cm, most in one picture ${r.jump} cm (at ${r.at}); lower ankle ${r.fmin} to ${r.fmax} cm, slides ${r.slide} m/s   [${r.ev}]\n       ${r.W}`); } } })();
