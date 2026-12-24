// person.js: a person on the pad as Blue 1 guards Red's man with the ball in a 1v1 (and off the ball beside a team-mate). Every case is my own; the pad is all it uses once it is set up.
//   node person.js TREE OUTPREFIX   prints per case, and keeps poses for look.js (picture = case*1000 + i, man 0)
'use strict';
const path = require('path'), fs = require('fs'), [tree, out] = process.argv.slice(2), { createContext } = require(path.resolve(tree) + '/sim/context');
const N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, UP = { x: 0, y: 1, m: 1 };
const CASES = [   // name, off the ball?, pad(i), does Red shoot at picture i
  ['a shot goes up, he stands still', 0, i => N, i => i === 40],
  ['a shot goes up, he jumps', 0, i => ({ ...N, jump: i === 52 }), i => i === 40],
  ['he jumps with no shot', 0, i => ({ ...N, jump: i === 40 }), i => false],
  ['no shot, jumps twice', 0, i => ({ ...N, jump: i === 40 || i === 100 }), i => false],
  ['L2 held, shot, he jumps', 0, i => ({ ...N, protect: true, jump: i === 52 }), i => i === 40],
  ['jumps while running to his side', 0, i => ({ ...N, x: i > 20 ? 1 : 0, jump: i === 40 }), i => false],
  ['jumps late, as the ball has gone', 0, i => ({ ...N, jump: i === 85 }), i => i === 40],
  ['off the ball, right stick up and held', 1, i => i >= 40 && i < 110 ? { ...N, rs: UP } : N],
  ['off the ball, stick up for 3 pictures', 1, i => i >= 40 && i < 43 ? { ...N, rs: UP } : N],
  ['off the ball, stick up, let go, up again', 1, i => (i >= 40 && i < 60) || (i >= 64 && i < 90) ? { ...N, rs: UP } : N],
  ['off the ball, stick up a little to the side', 1, i => i >= 40 && i < 110 ? { ...N, rs: { x: .35, y: .85, m: .92 } } : N],
  ['off the ball, stick up, jumps, walks', 1, i => i >= 40 && i < 110 ? { ...N, y: 1, rs: UP, jump: i === 60 } : { ...N, y: i > 20 ? 1 : 0 }],
];
(async () => { const keep = [];
  for (const [c, [name, off, pad, shot]] of CASES.entries()) {
    const g = await createContext({ seed: 21, logMax: 1e4, settings: { mateOn: !!off, defOn: !off, rulesMode: off ? 'off' : 'half', foulsOn: false } });
    g.run(`var LASTF=null,REC=new Map();{const sp=skelPose,sd=skelDraw;skelPose=f=>{const r=sp(f);LASTF={f,r};return r;};skelDraw=(rig,p)=>{REC.set(rig,LASTF);sd(rig,p);};}`);
    const ok = g.run(`(off=>{const N={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},play=window.__demo.play; globalThis.SHOOT=false; const me=players[0];
      if(off){me.ctrl='pad';window.__demo.recallBall();for(let i=0;i<1500&&ctl.state!=='mate';i++)play(1,{...N,pass:ctl.state==='held'&&!ctl.pending});for(let i=0;i<60;i++)play(1,N);return ctl.state==='mate';}
      const red=players[1];me.ctrl='pad';red.ctrl='none';for(let i=0;i<9000&&!(CTX.dfn===me&&rules.phase==='live'&&ctl.state==='held');i++)play(1,N);
      red.ctrl='bot';red.bot=new Bot({name:'mine'});red.bot.offence=red.bot.offense=()=>SHOOT?{...BOT_NEUTRAL,shoot:true}:BOT_NEUTRAL;me.d&&0;
      const q=playerBody.translation(),R=goalFor(q.x),a=Math.atan2(R.x-q.x,R.z-q.z),y=defBody.translation().y;defBody.setTranslation({x:q.x+Math.sin(a)*1.4,y,z:q.z+Math.cos(a)*1.4},true);def.vx=def.vz=0;def.stance='square';def.yaw=def.pyaw=a+Math.PI;return CTX.dfn===me;})(${!!off})`);
    const one = g.run(`(pad,shoot)=>{SHOOT=shoot;window.__demo.play(1,pad);window.__demo.play(1,{...pad,jump:false,shoot:false});const {bp,pp}=renderState(1,1/60);let hp=playerHandPos(pp,player.rotation.y,bp);if(!ctl.pending)hp=reachHandMarker('you',hp);handMesh.position.set(hp.x,hp.y,hp.z);drawFinishArm(pp,player.rotation.y,hp);drawSkeletons(pp,player.rotation.y);
      const {f,r}=REC.get(players[0].skel),J=r.J,t=f.hands.R,b=ballBody.translation();return JSON.stringify({J,k:r.k,f:{x:f.x,y:f.feetY,z:f.z,yaw:f.yaw,air:f.air,H:f.H},T:t?[t.x,t.y,t.z]:null,ball:[b.x,b.y,b.z],st:ctl.state});}`);
    const R = []; for (let i = 0; i < 190; i++) { const p = JSON.parse(one(pad(i), !off && shot(i))); R.push(p); keep.push({ q: c * 1000 + i, ball: p.ball, state: p.st, men: [{ i: 0, role: '', red: 0, yaw: p.f.yaw, x: p.f.x, z: p.f.z, y: p.f.y, pose: { J: p.J, k: p.k } }] }); }
    const nk = p => (p.J.shR.y - p.J.neck.y) * 100, el = p => (p.J.palmR.y - p.J.shR.y) / Math.hypot(p.J.palmR.x - p.J.shR.x, p.J.palmR.y - p.J.shR.y, p.J.palmR.z - p.J.shR.z), pv = p => (p.J.pelvis.y - p.f.y) * 100, h0 = pv(R[35]);
    const up = R.map((p, i) => el(p) > .6 ? i : -1).filter(i => i >= 0), ask = R.map((p, i) => p.T && p.T[1] > p.J.shR.y ? i : -1).filter(i => i >= 0), first = ask[0], last = ask[ask.length - 1], full = R.findIndex((p, i) => i >= first && el(p) > .9);
    const step = (k, a, b) => Math.hypot((b.J[k].x - b.f.x) - (a.J[k].x - a.f.x), (b.J[k].y - b.f.y) - (a.J[k].y - a.f.y), (b.J[k].z - b.f.z) - (a.J[k].z - a.f.z)) * 100, mx = k => { let m = 0, w = 0; for (let i = 36; i < R.length; i++) { const s = step(k, R[i - 1], R[i]); if (s > m) { m = s; w = i; } } return m.toFixed(1) + '@' + w; };
    const back = up.length ? R.findIndex((p, i) => i > last && Math.abs(pv(p) - pv(R[189])) < 2 && Math.abs(el(p) - el(R[189])) < .1) : -1;
    console.log(`${ok ? '' : 'SETUP FAILED '}${name}: hand up in ${up.length} pictures; shoulder over the neck at most ${up.length ? Math.max(...up.map(i => nk(R[i]))).toFixed(1) : '-'}, over 1 cm in ${up.filter(i => nk(R[i]) > 1).length}; hips ${h0.toFixed(0)} in the stance, ${up.length ? Math.max(...up.map(i => pv(R[i]))).toFixed(0) : '-'} at most; up in ${((full - first + 1) / 60).toFixed(2)} s; hand asked down to back in his stance ${back > 0 ? ((back - last) / 60).toFixed(2) + ' s' : '-'}; most in a picture: hips ${mx('pelvis')}, shoulder ${mx('shR')}, hand ${mx('palmR')}; drawn hand under the asked one, once up: ${full > 0 && last > full + 6 ? Math.max(...R.slice(full + 6, last + 1).filter(p => p.T).map(p => (p.T[1] - p.J.palmR.y) * 100)).toFixed(1) : '-'}`);
  }
  fs.writeFileSync(out + '.poses.json', JSON.stringify(keep));
})().catch(e => { console.log(e.stack); process.exit(1); });
