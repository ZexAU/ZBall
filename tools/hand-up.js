// hand-up.js (M204): does a man with a hand up look like one body? His raised arm's shoulder over his pelvis and against the base of his neck, in the stance, as the hand goes up, in a jump and as he lands.
//   node tools/hand-up.js [--set shoulderKeep=0] [--list]     three bodies, three men who raise a hand, and 2 minutes of 2v2 between bots; exit 1 if a shoulder leaves the body, a joint leaps or an arm bone changes length
// M206 (in the same run): his layup's arm after the ball has left it, a man whose role changes in the air, a hand up for 3 pictures only, and a hand asked for at his shoulder's height for 2 pictures and never there (a pass).
//   node tools/hand-up.js sheet OUTDIR [--kinds guard,L2,you]   strips from in front and from the side, shoulderKeep 0 and 1 (headless Chromium)
// guard: the man guarding the ball: a shot goes up, his hand with it, then he jumps. L2: the same with L2 held (he sits lower). you: your own man off the ball, right stick up, then a jump.
// The game steps and draws them; this only reads the drawn joints (skelPose). cm, on the body itself.
'use strict';
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = {};
for (const kv of (arg('--set', '') || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SET[k] = isNaN(+v) ? v : +v; }
const APPLY = `for (const [k, v] of Object.entries(${JSON.stringify(SET)})) (k in AP ? AP : P)[k] = v;`;
const BODIES = [['small', 1.75, 1.80], ['usual', 1.90, 1.98], ['long', 2.11, 2.26]];
// in the game: pic(pad) = one picture (two steps), drawn as frame() draws it; the man with the ball stands and shoots when told; REC: the last pose skelPose gave, by rig
const LIB = `const N={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},REC=new Map();{let last=null;const sp=skelPose,sd=skelDraw;skelPose=f=>{const r=sp(f);last=f;return r;};skelDraw=(rig,pose)=>{REC.set(rig,{f:last,J:pose.J,k:pose.k});sd(rig,pose);};}
const draw=()=>{const {bp,pp}=renderState(1,1/60);let hp=playerHandPos(pp,player.rotation.y,bp);if(!ctl.pending)hp=reachHandMarker('you',hp);handMesh.position.set(hp.x,hp.y,hp.z);drawFinishArm(pp,player.rotation.y,hp);drawSkeletons(pp,player.rotation.y);};
const pic=pad=>{window.__demo.play(1,pad);window.__demo.play(1,{...pad,jump:false,shoot:false});draw();};
const scene1=(kind,H,W)=>{let shoot=false;if(kind!=='you'&&!P.defOn)defSetOn(true,true);const A=CTX.att,D=CTX.dfn;
 if(kind==='you'){A.ctrl='pad';defSetOn(false,true);window.__demo.recallBall();for(let i=0;i<900&&ctl.state!=='mate';i++)window.__demo.play(1,{...N,pass:ctl.state==='held'&&!ctl.pending});for(let i=0;i<60;i++)window.__demo.play(1,N);P.plHeight=H;P.plWingspan=W;
  const t=()=>playerBody.translation();return{rig:A.skel,pads:i=>{return{...N,rs:i>=40&&i<110?{x:0,y:1,m:1}:N.rs,jump:i===62};},at:()=>{const q=t();return{up:pdef.armUp,air:!pl.grounded,arm:plArmAt(q.x,q.y-PLFEET,q.z,pl.yaw)};},yaw:()=>pl.yaw};}
 D.ctrl='pad';D.botDefends=false;A.ctrl='none';for(let i=0;i<1200&&!((rules.phase==='live'||P.rulesMode==='off')&&ctl.state==='held'&&CTX.dfn===D);i++)window.__demo.play(1,N);
 A.ctrl='bot';A.bot=A.bot||new Bot({name:'script'});A.bot.offence=()=>shoot?{...BOT_NEUTRAL,shoot:true}:BOT_NEUTRAL;A.bot.offense=A.bot.offence;
 P.defHeight=H;P.defWingspan=W;const q=playerBody.translation(),R=goalFor(q.x),a=Math.atan2(R.x-q.x,R.z-q.z),d0=defBody.translation();
 const put=()=>{defBody.setTranslation({x:q.x+Math.sin(a)*1.5,y:d0.y,z:q.z+Math.cos(a)*1.5},true);def.vx=def.vz=0;def.stance='square';def.yaw=def.pyaw=a+Math.PI;};put();
 return{rig:D.skel,pads:i=>{shoot=i>=40&&i<43;return{...N,protect:kind==='L2',jump:i===62};},at:()=>{const g=defGroup.position;return{up:defArmUp(),air:!def.grounded,arm:defArmAt(g.x,g.y,g.z,defGroup.rotation.y)};},yaw:()=>defGroup.rotation.y};};`;
const MEAS = `const cm=v=>Math.round(v*1000)/10,ROW=(S)=>{const r=REC.get(S.rig);if(!r)return null;const {f,J,k}=r,s=S.at(),neck=J.neck,d=vlen(vsub(s.arm.a,s.arm.b))||1,o={up:s.up,air:s.air};
 for(const n of ['L','R']){o['sh'+n]=cm(J['sh'+n].y-J.pelvis.y);o['nk'+n]=cm(J['sh'+n].y-neck.y);o['nd'+n]=cm(vlen(vsub(J['sh'+n],neck)));o['hi'+n]=J['tip'+n].y>J['sh'+n].y+0.3;o['len'+n]=Math.max(Math.abs(vlen(vsub(J['sh'+n],J['elbow'+n]))-k.upper),Math.abs(vlen(vsub(J['elbow'+n],J['wrist'+n]))-k.fore));}
 o.pel=cm(J.pelvis.y-f.feetY);o.tip=cm(J.tipR.y-f.feetY);o.gap=cm(vlen(vsub(J.tipR,s.arm.b)));o.x={};const O=_v(f.x,f.feetY,f.z);for(const n of ['pelvis','chest','head','shL','shR','elbowR','tipR','tipL','kneeL','kneeR'])o.x[n]=skelToBody(f,vsub(J[n],O));o.H=f.H;return o;};`;
// 2 minutes of a 2v2 between bots, every picture: the man, his hand (no ball in it) well over his shoulder, and how far that shoulder is over the base of his neck
const GAME = `(()=>{${LIB}P.rulesMode='full';teamSizeSet(2);defSetOn(true,true);watchSet(true,true);const out={},M6={lay:0,off:0,worst:-99,roles:0,drop:0},was=new Map();
 for(let i=0;i<7200;i++){pic(N);for(const p of players){const r=playerOn(p)&&p.skel&&REC.get(p.skel);if(!r)continue;const {f,J,k}=r;
  {const h=J.pelvis.y-f.feetY,w=was.get(p);if(w&&w.role!==p.role){M6.roles++;if(Math.abs(h-w.h)>0.25)M6.drop++;}was.set(p,{role:p.role,h});const n=f.hands.mark,lr=ctl.lastRelease;if(n&&p.role==='att'&&ctl.state==='free'&&!ctl.pending&&lr&&lr.finish==='layup'){M6.lay++;const v=(J['sh'+n].y-J.neck.y)*100;if(v>3)M6.off++;M6.worst=Math.max(M6.worst,v);}}
  for(const n of ['L','R']){const T=f.hands[n];if(!T||f.hands.mark===n||f.shAt||(f.anim&&f.anim.shoW>0)||(T.w!=null&&T.w<0.5))continue;const d=vsub(T,J['sh'+n]);if(d.y<0.6*vlen(d))continue;
  const o=out[p.role]=out[p.role]||{n:0,over:0,worst:-99,far:0,most:0,g:[]};o.n++;const v=(J['sh'+n].y-J.neck.y)*100,g=Math.max(0,vlen(vsub(T,J['palm'+n]))*100);if(v>1)o.over++;o.worst=Math.max(o.worst,v);if(g>5)o.far++;o.g.push(g);o.most=Math.max(o.most,g);}}}
 return JSON.stringify({out,M6});})()`;
// M206, one hand each, cm. tap: your man off the ball, the right stick up for 3 pictures. pass: a figure standing still, asked for a hand 15 cm over its shoulder for 2 pictures as it begins something with the ball (skelCarry takes it there, it never arrives), then for nothing.
const TAP = `(()=>{${LIB}const S=scene1('you',1.9,1.98);let z=null,most=0,at=0;for(let i=0;i<90;i++){pic({...N,rs:i>=40&&i<43?{x:0,y:1,m:1}:N.rs});const {f,J}=REC.get(S.rig),v=skelToBody(f,vsub(J.palmR,_v(f.x,f.feetY,f.z)));if(z&&i>=40){const d=vlen(vsub(v,z))*100;if(d>most){most=d;at=i;}}z=v;}return JSON.stringify({most,at});})()`;
const PASS = `(()=>{${LIB}const rig={},swv={},H=1.9,W=1.98,k=skelBuild(H,W);let low=0,top=-99,asked=0;for(let i=0;i<60;i++){window.__demo.play(2,N);const ask=i===30||i===31,hands={L:null,R:ask?_v(-0.2,k.shY+0.15,0.3):null},p=skelPose({x:0,feetY:0,z:0,yaw:0,H,W,vx:0,vz:0,air:false,crouch:0,gait:0,hands,anim:null,swv,carry:skelCarryOn(rig,'mate',ask?'ball':'',false)});
  const y=(p.J.palmR.y-p.J.shR.y)*100;if(i===31)asked=y;if(i>31)top=Math.max(top,y);}return JSON.stringify({asked,top});})()`;
async function numbers() {
  const { createContext } = require('../sim/context'); let bad = 0;
  for (const kind of ['guard', 'L2', 'you']) for (const [name, H, W] of BODIES) {
    const g = await createContext({ seed: 7, logMax: 1e4, settings: { mateOn: kind === 'you', defOn: kind !== 'you', rulesMode: kind === 'you' ? 'off' : 'half', foulsOn: false } }); g.run(APPLY);
    const R = JSON.parse(g.run(`(()=>{${LIB}${MEAS}const S=scene1('${kind}',${H},${W}),out=[];for(let i=0;i<150;i++){pic(S.pads(i));out.push(ROW(S));}return JSON.stringify(out);})()`));
    const part = { stance: r => !r.up && !r.air, 'hand up': r => r.up && !r.air, air: r => r.air }, sp = (a, k) => a.length ? Math.max(...a.map(r => r[k])).toFixed(1) : '-';
    let leap = 0, li = 0, who = ''; for (let i = 1; i < R.length; i++) for (const n in R[i].x) { const a = R[i - 1].x[n], b = R[i].x[n], d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) * 100; if (d > leap) { leap = d; li = i; who = n; } }
    let sl = 0, si = 0; for (let i = 1; i < R.length; i++) for (const n of ['pelvis', 'chest', 'head', 'shL', 'shR']) { const a = R[i - 1].x[n], b = R[i].x[n], d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) * 100; if (d > sl) { sl = d; si = i; } }
    console.log(kind.padEnd(6) + name.padEnd(6) + Object.entries(part).map(([k, f]) => { const a = R.filter(f); return `${k} (${a.length}) over pelvis R ${sp(a, 'shR')} L ${sp(a, 'shL')}, over neck R ${sp(a, 'nkR')} L ${sp(a, 'nkL')}, gap ${k === 'stance' ? '-' : sp(a.slice(12), 'gap')}`; }).join(' | ') + ` | trunk leaps ${sl.toFixed(1)} at ${si}, any ${leap.toFixed(1)} (${who} at ${li}); bone ${(Math.max(...R.flatMap(r => [r.lenL, r.lenR])) * 100).toFixed(2)}`);
    const hi = R.filter(r => (r.up || r.air) && r.hiR), over = Math.max(-99, ...hi.map(r => r.nkR), ...R.map(r => r.nkL)), bone = Math.max(...R.flatMap(r => [r.lenL, r.lenR])) * 100; if (!hi.length || over > 1 || sl > 13 || bone > 0.01) { bad++; console.log('   ^ NO: ' + (!hi.length ? 'no hand up' : over > 1 ? 'shoulder ' + over.toFixed(1) + ' cm over the neck' : bone > 0.01 ? 'a bone changes length' : 'the trunk leaps ' + sl.toFixed(1) + ' cm in a picture')); }
    if (args.includes('--list')) R.forEach((r, i) => i > 30 && i % 2 === 0 && console.log(String(i).padStart(4), r.up ? 'up' : '  ', r.air ? 'air' : '   ', 'pelvis', r.pel, 'shR', r.shR, 'shL', r.shL, 'neck', r.nkR, 'tip', r.tip, 'gap', r.gap));
  }
  const g = await createContext({ seed: 3, logMax: 1e4, settings: { foulsOn: false } }); g.run(APPLY); const { out: o, M6 } = JSON.parse(g.run(GAME));
  for (const [k, v] of Object.entries(o)) { if (v.over) bad++; console.log(`2v2 bots, ${k}: ${v.n} hands up, shoulder over the neck in ${v.over}, highest ${v.worst.toFixed(1)}; drawn hand over 5 cm from where the game asks for it in ${v.far}, half of them under ${v.g.sort((a, b) => a - b)[v.g.length >> 1].toFixed(1)}, nine in ten under ${v.g[Math.floor(v.g.length * 0.9)].toFixed(1)}`); }
  const say = (t, ok) => { console.log((ok ? 'ok ' : 'NO ') + t); if (!ok) bad++; };
  say(`2v2 bots, a layup's arm once the ball has left it: ${M6.lay} pictures, shoulder over 3 cm over the neck in ${M6.off}, highest ${M6.worst.toFixed(1)}`, M6.lay > 0 && !M6.off);
  say(`2v2 bots, a man's role changes: ${M6.roles} times, hips over 25 cm elsewhere in that picture ${M6.drop}`, M6.roles > 0 && !M6.drop);
  for (const [n, code] of [['tap', TAP], ['pass', PASS]]) { const c = await createContext({ seed: 7, logMax: 1e4, settings: n === 'tap' ? { mateOn: true, defOn: false, rulesMode: 'off', foulsOn: false } : {} }); c.run(APPLY); const q = JSON.parse(c.run(code));
    if (n === 'tap') say(`a hand up for 3 pictures: it moves ${q.most.toFixed(0)} cm at most in one (picture ${q.at})`, q.most < 75);
    else say(`a hand on its way to a pass and let go: ${(-q.asked).toFixed(0)} cm under his shoulder then, ${(-q.top).toFixed(0)} at its highest after`, q.asked < 0 && q.top <= q.asked + 1); }
  console.log(bad ? 'NOT ONE BODY: ' + bad : 'One body'); if (bad) process.exitCode = 1;
}
async function sheet() {
  const { open, launch, ROOT } = require('./page'), fs = require('fs'), path = require('path'), out = args[1] || '/tmp/hand-up', kinds = (arg('--kinds', 'guard,L2,you')).split(','); fs.mkdirSync(out, { recursive: true }); const b = await launch();
  for (const kind of kinds) for (const keep of [0, 1]) { const { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true });
    const png = await page.evaluate(`(() => { gameMenu.stopBackdrop(); gameMenu.close(); Object.assign(P, { rulesMode: ${kind === 'you' ? "'off'" : "'half'"}, foulsOn: false }); mateSetOn(${kind === 'you'}, true); defSetOn(true, true); rulesStart(); AP.shoulderKeep = ${keep}; ${LIB}
      const S = scene1('${kind}', 1.9, 1.98), W = 190, Ht = 300, AT = [36, 42, 45, 50, 60, 66, 72, 84, 96, 98, 100, 103, 106, 112], C = document.createElement('canvas'), x = C.getContext('2d'); C.width = W * AT.length; C.height = Ht * 2; renderer.setPixelRatio(1); renderer.setSize(W, Ht); x.font = '13px sans-serif'; const cam = new THREE.PerspectiveCamera(24, W / Ht, 0.1, 100);
      for (let i = 0, n = 0; i < 115; i++) { pic(S.pads(i)); if (AT[n] !== i) continue; const f = REC.get(S.rig).f, y = f.yaw; for (const [row, a] of [[0, y], [1, y - Math.PI / 2]]) { const o = 7.2; cam.position.set(f.x + Math.sin(a) * o, 1.7, f.z + Math.cos(a) * o); cam.lookAt(f.x, 1.55, f.z); const hid = []; for (const p of players) if (p.skel && p.skel !== S.rig && p.skel.g.visible) { hid.push(p.skel.g); p.skel.g.visible = false; } renderer.render(scene, cam); hid.forEach(g => g.visible = true); x.drawImage(renderer.domElement, W * n, Ht * row, W, Ht); }
        x.fillStyle = '#fff'; x.fillText('+' + ((i - 40) / 60).toFixed(2) + ' s' + (S.at().air ? ' air' : ''), W * n + 5, 16); if (!n) x.fillText('${kind}, shoulderKeep ${keep}', 5, 34); n++; }
      return C.toDataURL('image/png'); })()`);
    fs.writeFileSync(path.join(out, 'hand-up-' + kind + '-' + keep + '.png'), Buffer.from(png.split(',')[1], 'base64')); if (errors.length) console.log(kind, 'errors', errors.slice(0, 3)); await page.close(); }
  await b.close(); console.log('wrote ' + kinds.length * 2 + ' strips to ' + out);
}
(args[0] === 'sheet' ? sheet() : numbers()).catch(e => { console.log(e.stack.slice(0, 900)); process.exit(1); });
