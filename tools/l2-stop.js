// l2-stop.js (M193): a person's defender runs out at the man with the ball, presses L2 and stops, at each setting of defHelp (0 as before, 1 lock on, 2 a harder stop, 3 both).
//   node tools/l2-stop.js [settle|stand|move|beside|by|again|sheet OUTDIR] [--many] [--set key=value,...]        all of them without a word (under a minute)
// stand:  the man stands; L2 pressed 4 to 1.5 m from him, the stick let go or kept at him. move: he comes at a jog, goes across, or goes away. beside: a run aimed past him, against the same run at 0.
// sheet OUTDIR: one run-out with defSettle 0 and 1 (M195) as strips from the side, a picture every 0.15 s from L2 pressed at 3.5 m, the stick let go; the height of his drawn hips on each (headless Chromium).
// settle (M195): L2 pressed 4 to 2 m from a man who stands, the stick let go, defSettle 0 and 1: from the brake to a stand, and the longest time on the move under 0.5 m/s (a creep).
// by: he goes as soon as the guard stands, 24 starts (--many 128: 24 are too few to tell 2 from 5). again: after the stop the stick let go and pushed again, and L2 let go. The guard's stick is a script (no pad), read as a pad's is.
'use strict';
const { createContext } = require('../sim/context');
const args = process.argv.slice(2), si = args.indexOf('--set'), SET = {}; if (si >= 0) for (const kv of args[si + 1].split(',')) { const [k, v] = kv.split('='); SET[k] = isNaN(+v) ? v : +v; }
const MANY = args.includes('--many'), ONE = args.find((a, i) => !a.startsWith('--') && (si < 0 || i !== si + 1)), want = k => !ONE || ONE === k, NAME = ['as before', 'lock on', 'harder stop', 'both'];
// in the game: the man at his spot with the ball, the guard `far` m from him on the line to the rim (turned `turn` degrees round him); man(i, t) his stick in the world, me(S) the guard's pad
const LIB = `const N={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
const STAGE=(far,turn)=>{if(!P.defOn)defSetOn(true,true);const A=CTX.att,D=CTX.dfn;D.ctrl='pad';D.botDefends=false;A.ctrl='none';for(let i=0;i<1200&&!(rules.phase==='live'&&ctl.state==='held'&&CTX.dfn===D);i++)__demo.play(1,N);
 const q=playerBody.translation(),H=goalFor(q.x),a=Math.atan2(H.x-q.x,H.z-q.z)+(turn||0)*Math.PI/180,d0=defBody.translation();defBody.setTranslation({x:q.x+Math.sin(a)*far,y:d0.y,z:q.z+Math.cos(a)*far},true);def.vx=def.vz=0;def.stance='square';def.yaw=def.pyaw=a+Math.PI;def.hist=def.hist.map(r=>({...r,x:q.x,z:q.z}));
 return{A,D,H,a};};
const DRIVE=(A,f)=>{A.ctrl='bot';A.bot=A.bot||new Bot({name:'script'});A.bot.offence=()=>{const s=f();if(!s)return BOT_NEUTRAL;const w=botStick(s.x,s.z),k=s.k||1;return{...BOT_NEUTRAL,x:w.x*k,y:w.y*k,sprint:!!s.sprint};};};
const SEE=()=>{const m=playerBody.translation(),d=defBody.translation();return{m,d,r:Math.hypot(m.x-d.x,m.z-d.z),v:Math.hypot(def.vx,def.vz)};};
const AT=(o,k)=>{const s=SEE(),w=botStick(s.m.x-s.d.x,s.m.z-s.d.z);return{...N,x:w.x*(k||1),y:w.y*(k||1),...o};};`;
const game = async (set, body, seed = 7) => { const g = await createContext({ seed, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half', foulsOn: false, defHelp: set, ...SET } }); return g.run(`(()=>{${LIB}${body}})()`); };
const sheet = async out => {
  const { open, launch, ROOT } = require('./page'), fs = require('fs'), path = require('path'); fs.mkdirSync(out, { recursive: true }); const b = await launch(), rows = [];
  for (const settle of [0, 1]) { const { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true });
    rows.push(await page.evaluate(`(() => { gameMenu.stopBackdrop(); gameMenu.close(); Object.assign(P, { mateOn: false, rulesMode: 'half', foulsOn: false, defHelp: 3, defSettle: ${settle} }, ${JSON.stringify(SET)}); mateSetOn(false, true); defSetOn(true, true); rulesStart(); const __demo = window.__demo; ${LIB}
      const S = STAGE(6.8), TW = 230, TH = 230, NT = 10; renderer.setPixelRatio(1); renderer.setSize(TW, TH); const cam = new THREE.PerspectiveCamera(30, TW / TH, 0.1, 100), C = document.createElement('canvas'), x = C.getContext('2d'); C.width = TW * NT; C.height = TH; x.font = '12px sans-serif';
      const q = SEE().m, mid = { x: q.x + Math.sin(S.a) * 2, z: q.z + Math.cos(S.a) * 2 }, e = { x: Math.cos(S.a) * 8, z: -Math.sin(S.a) * 8 }; let on = 0, t0 = 0, n = 0, k = 0;
      for (let i = 0; i < 900 && n < NT; i++) { const s = SEE(); if (!on && s.r < 3.5) { on = 1; t0 = simTime; k = 0; } __demo.play(1, on ? { ...N, protect: true } : AT());
        if (i % 2 === 0) { const RS = renderState(1, 1 / 60); let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); updateAnim(1 / 60); drawSkeletons(RS.pp, player.rotation.y); }
        if (on && k++ % 18 === 0) { cam.position.set(mid.x + e.x, 1.6, mid.z + e.z); cam.lookAt(mid.x, 0.95, mid.z); renderer.render(scene, cam); x.drawImage(renderer.domElement, TW * n, 0, TW, TH); x.fillStyle = '#fff'; x.fillText('+' + (simTime - t0).toFixed(2) + ' s  ' + s.r.toFixed(2) + ' m  ' + s.v.toFixed(1) + ' m/s', TW * n + 4, 14);
          x.fillText('hips ' + Math.round(ANIM.def.pose.pelvis.y * 100) + ' cm', TW * n + 4, 28); if (!n) { x.fillStyle = '#ffd23f'; x.fillText('defSettle ${settle}', 4, 44); } n++; } }
      return C.toDataURL('image/png'); })()`)); if (errors.length) console.log('errors', errors.slice(0, 3)); await page.close(); }
  await b.close(); rows.forEach((r, i) => fs.writeFileSync(path.join(out, 'l2-stop-' + (i ? 'on' : 'off') + '.png'), Buffer.from(r.split(',')[1], 'base64'))); console.log('wrote 2 strips to ' + out);
};
(async () => {
  if (ONE === 'sheet') return sheet(args[args.indexOf('sheet') + 1] || '/tmp/l2-stop');
  if (want('settle')) { console.log('\nTHE MAN STANDS, L2 pressed, the stick let go: stands at (m), after (s), longest on the move under 0.5 m/s (s)');
    for (const at of [4, 3.5, 3, 2.5, 2]) { let row = (at + ' m').padEnd(8); for (const settle of [0, 1]) row += (settle ? 'defSettle 1: ' : 'defSettle 0: ') + (await game(3, `P.defSettle=${settle};STAGE(6.8);let t0=null,moved=0,run=0,most=0;for(let i=0;i<1500;i++){const s=SEE();if(t0===null&&s.r<${at})t0=simTime;if(t0!==null){if(s.v>0.03)moved=simTime-t0;run=s.v>0.03&&s.v<0.5?run+1/P.hz:0;most=Math.max(most,run);if(simTime-t0>4)break;}__demo.play(1,t0===null?AT():{...N,protect:true});}return SEE().r.toFixed(2)+', '+moved.toFixed(2)+', '+most.toFixed(2);`)).padEnd(22); console.log(row); } }
  if (want('stand')) for (const keep of [false, true]) {
    console.log('\nTHE MAN STANDS, L2 pressed, the stick ' + (keep ? 'kept at him' : 'let go') + ': nearest / stands at (m), after (s), hardest braking (m/s²)'); console.log('pressed at'.padEnd(14) + NAME.map(n => n.padEnd(26)).join(''));
    for (const at of [5, 4, 3.5, 3, 2.5, 2, 1.5]) { let row = (at + ' m').padEnd(14); for (const set of [0, 1, 2, 3]) row += (await game(set, `STAGE(6.8);let on=0,t0=0,near=9,st=null,brk=0;const V=[];for(let i=0;i<900;i++){const s=SEE();if(!on&&s.r<${at}){on=1;t0=simTime;}if(on){near=Math.min(near,s.r);if(st===null&&s.v<0.15&&simTime-t0>0.1)st=[s.r,simTime-t0];if(simTime-t0>3)break;}
      __demo.play(1,!on?AT():${keep ? 'AT({protect:true})' : '{...N,protect:true}'});V.push(SEE().v);const n=V.length-1;if(on&&st===null&&V[n]>0.3&&near>0.7&&n>5)brk=Math.max(brk,(V[n-6]-V[n])/6*P.hz);}
      return near.toFixed(2)+' / '+(st?st[0].toFixed(2)+', '+st[1].toFixed(2)+' s':'never stands')+(brk?', '+brk.toFixed(1):'');`)).padEnd(26); console.log(row); }
  }
  if (want('move')) for (const [what, f] of [['comes at him at a jog', '({x:d.x-m.x,z:d.z-m.z,k:0.6})'], ['goes across', '({x:Math.cos(S.a),z:-Math.sin(S.a),k:0.6})'], ['goes away', '({x:-Math.sin(S.a),z:-Math.cos(S.a),k:0.6})']]) {
    console.log('\nTHE MAN ' + what.toUpperCase() + ', L2 pressed at 4 m, the stick kept at him: his speed when met; nearest while he goes on, then 1 s; brakes hardest; how often he sped up again by over 0.5 m/s');
    for (const set of [0, 1, 2, 3]) console.log(NAME[set].padEnd(14) + await game(set, `const S=STAGE(6.8);let go=false;if(${what==='goes away'}){const q=playerBody.translation();playerBody.setTranslation({x:q.x+Math.sin(S.a)*2.5,y:q.y,z:q.z+Math.cos(S.a)*2.5},true);}DRIVE(S.A,()=>{const {m,d,r}=SEE();return go?${f}:null;});let on=0,t0=0,near=9,brk=0,ups=0,lo=9,mv=0,tr=[],V=[];for(let i=0;i<900;i++){const s=SEE();if(s.r<6)go=true;if(!on&&s.r<4){on=1;t0=simTime;}
      if(on){near=Math.min(near,s.r);mv=Math.max(mv,Math.hypot(pl.vx,pl.vz));if((i%12)===0)tr.push(s.r.toFixed(1)+'@'+s.v.toFixed(1));lo=Math.min(lo,s.v);if(s.v>lo+0.5){ups++;lo=s.v;}if(simTime-t0>1.6)break;}
      __demo.play(1,AT(on?{protect:true}:{}));V.push(SEE().v);const n=V.length-1;if(on&&V[n]>0.3&&near>0.75&&n>5)brk=Math.max(brk,(V[n-6]-V[n])/6*P.hz);}return 'man '+mv.toFixed(1)+' m/s ('+ctl.state+'); nearest '+near.toFixed(2)+'; '+brk.toFixed(1)+' m/s²; '+ups+'   gap@speed '+tr.join(' ');`));
  }
  if (want('beside')) for (const off of [0.6, 0.9, 1, 1.5]) for (const set of [1, 2, 3]) { const run = s => game(s, `const S=STAGE(6.8),q=SEE().m,to={x:q.x+Math.cos(S.a)*${off},z:q.z-Math.sin(S.a)*${off}},out=[];for(let i=0;i<400;i++){const s=SEE();out.push([s.d.x,s.d.z,s.v]);const u=Math.hypot(to.x-s.d.x,to.z-s.d.z);if(u<0.2)break;const w=botStick(to.x-s.d.x,to.z-s.d.z);__demo.play(1,{...N,...w,protect:s.r<5});}return out;`);
    if (set === 1) console.log('\nA RUN AIMED ' + off + ' m BESIDE HIM, L2 held from 5 m, against the same run at 0'); const a = await run(0), b = await run(set); let dp = 0, dv = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) { dp = Math.max(dp, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1])); dv = Math.max(dv, Math.abs(a[i][2] - b[i][2])); } console.log(NAME[set].padEnd(14) + 'way at most ' + dp.toFixed(3) + ' m off, speed ' + dv.toFixed(2) + ' m/s; there after ' + a.length + ' and ' + b.length + ' steps'); }
  if (want('by')) for (const run of [false, true]) {
    console.log('\nHE GOES AT ONCE, ' + (MANY ? '128 starts (either side, 8 angles, 8 moments), ' : '24 starts (either side, 3 angles, 4 moments), ') + (run ? 'straight out of the run-out (L2 at 3.4 m, stick kept at him; at 0 and 2 let go)' : 'the guard standing 1.3 m in front, L2 held') + '; the guard slides back in front 0.25 s after');
    for (const set of [0, 1, 2, 3]) { let by = 0, gone = 0, near = 0; for (const side of [-1, 1]) for (const ang of MANY ? [30, 36, 42, 48, 54, 60, 66, 72] : [30, 50, 70]) for (const wait of MANY ? [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35] : [0, 0.1, 0.2, 0.35]) {
      const r = await game(set, `const S=STAGE(${run ? 6.8 : 1.3});let g0=null,st=null;const q0=SEE().m;DRIVE(S.A,()=>{if(g0===null||simTime<g0)return null;const m=SEE().m,t=simTime-g0,b=Math.atan2(S.H.x-m.x,S.H.z-m.z)+(t<0.45?${side * ang}*Math.PI/180:0);return{x:Math.sin(b),z:Math.cos(b),sprint:true};});let on=${run ? 0 : 1},res='no',near=9;
        for(let i=0;i<1200;i++){const s=SEE();if(s.r<3.4)on=1;if(st===null&&on&&s.v<0.15){st=simTime;g0=simTime+${wait};}
          let pad=!on?AT():${run && (set & 1) ? "AT({protect:true})" : '{...N,protect:true}'};
          if(g0!==null&&simTime>g0+0.25){const G=defGuardPoint({x:s.m.x,z:s.m.z}),dx=G.x-s.d.x,dz=G.z-s.d.z,l=Math.hypot(dx,dz);if(l>0.1){const u=defStanceInput(dx/l,dz/l);pad={...N,...botStick(u.x,u.z),protect:true};}else pad={...N,protect:true};}
          if(g0!==null&&simTime>g0){near=Math.min(near,s.r);const hm=Math.hypot(S.H.x-s.m.x,S.H.z-s.m.z),hd=Math.hypot(S.H.x-s.d.x,S.H.z-s.d.z);if(hm<hd-0.3){res='by';break;}if(ctl.state==='free'||simTime>g0+2.5||hm<1.2){break;}}
          __demo.play(1,pad);}return [res,g0!==null,near];`, 7); if (r[0] === 'by') by++; if (r[1]) gone++; near += r[2] / (MANY ? 128 : 24); }
      console.log(NAME[set].padEnd(14) + 'by him ' + by + ' of ' + gone + ', nearest on average ' + near.toFixed(2) + ' m'); }
  }
  if (want('again')) for (const set of [1, 3]) { if (set === 1) console.log('\nAFTER THE STOP (L2 at 3.5 m, the stick kept at him), m from him');
    const after = (what, steps) => game(set, `STAGE(6.8);const out=[],step=(f,n)=>{for(let i=0;i<n;i++)__demo.play(1,f());out.push(SEE().r.toFixed(2));};for(let i=0;i<900&&SEE().r>3.5;i++)__demo.play(1,AT());const L2=()=>AT({protect:true}),OFF=()=>({...N,protect:true}),RUN=()=>AT(),BACK=()=>{const a=AT();return{...a,x:-a.x,y:-a.y};};step(L2,180);${steps}return '${what}: '+out.join(', ');`);
    console.log(NAME[set].padEnd(14) + [await after('held on 1.5 s, 3 s', 'step(L2,180);'), await after('let go 0.1 s, pushed again 0.6 s, let go 1.5 s', 'step(OFF,12);step(L2,72);step(OFF,180);'), await after('L2 let go, the stick kept at him 0.6 s', 'step(RUN,72);'), await after('pulled away with L2 0.5 s, then L2 let go and pulled away 0.5 s', 'step(()=>({...BACK(),protect:true}),60);step(BACK,60);')].join('\n' + ' '.repeat(14))); }
})().catch(e => { console.log(e.stack.slice(0, 900)); process.exit(1); });
