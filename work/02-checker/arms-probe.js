// own probe for M160/M168: after each change of who has the ball, the DRAWN arm itself (joints as drawn, not where it is sent): is it stiff (elbow over 160), held up (above 35 degrees under level)
// and pointing away from the ball (over 60 degrees)? node arms-probe.js <game folder> size seed secs [key=val,...]
const [root, size, seed, secs, sets] = process.argv.slice(2), { open, launch } = require(root + '/tools/page');
(async () => { const S = {}; for (const kv of (sets || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); S[k] = +v; }
  const b = await launch(), { page, errors } = await open(b, root, { freeze: true, noTitle: true });
  const r = await page.evaluate(`(() => { let s=${seed}>>>0; const game=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}, own=Math.random; Math.random=game;
    Object.assign(P, ${JSON.stringify(S)}); gameMenu.stopBackdrop(); gameMenu.close(); ${size === '5' ? 'fiveWatch();' : "P.rulesMode='full'; teamSizeSet(2); if(!P.defOn) defSetOn(true,true); watchSet(true,true);"}
    const pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}}, J=new Map(), sd=skelDraw; skelDraw=(rig,pose)=>{J.set(rig,pose.J); sd(rig,pose);};
    const has=()=>ctl.state==='held'||ctl.state==='dribble'?CTX.att:ctl.state==='mate'?CTX.off:null, A=(u,v)=>Math.acos(Math.max(-1,Math.min(1,vdot(u,v)/(vlen(u)*vlen(v)||1))))*180/Math.PI;
    const ev=[]; let was=has(), e=null, sum=0, base=[0,0], got=0;
    for(let k=0;k<${secs}*60;k++){ window.__demo.play(1,pad); window.__demo.play(1,pad); const q0=ballBody.translation(); sum=(sum*0.99999+q0.x*3+q0.y*5+q0.z*7)%1e6;
      const {bp,pp}=renderState(1,1/60); Math.random=own; let hp=playerHandPos(pp,player.rotation.y,bp); if(!ctl.pending) hp=reachHandMarker('you',hp); handMesh.position.set(hp.x,hp.y,hp.z); drawFinishArm(pp,player.rotation.y,hp); drawSkeletons(pp,player.rotation.y); Math.random=game;
      const now=has(); if(now&&now!==was){ e=rules.phase==='live'&&!rules.inbound?{t:+simTime.toFixed(2),id:now.id,p:now,n:0,bad:0,stiff:0}:null; if(e) ev.push(e); got=simTime; } was=now;
      const test=p=>{const j=J.get(p.skel); if(!j) return null; let bad=0,st=0; for(const n of ['L','R']){ const u=vsub(j['palm'+n],j['sh'+n]), el=A(vsub(j['sh'+n],j['elbow'+n]),vsub(j['wrist'+n],j['elbow'+n])), away=A(u,vsub(ballMesh.position,j['sh'+n])), lev=Math.asin(u.y/(vlen(u)||1))*180/Math.PI; if(el>160){st++; if(away>60&&lev>-35) bad++;} } return [bad,st]; };
      if(e&&e.n<20&&playerOn(e.p)){ const m=test(e.p); if(m){ if(m[0]) e.bad++; if(m[1]) e.stiff++; } if(ctl.pending&&ctl.pending.kind==='shot') e.shot=1; e.n++; }
      else if(now&&simTime-got>1&&!ctl.pending){ const m=test(now); if(m){ base[1]++; if(m[0]) base[0]++; } } }
    for(const x of ev) delete x.p; return { n:ev.length, bad:ev.filter(x=>x.bad).length, badPics:ev.reduce((a,x)=>a+x.bad,0), stiffPics:ev.reduce((a,x)=>a+x.stiff,0), pics:ev.reduce((a,x)=>a+x.n,0), later:base, sum, list:ev.filter(x=>x.bad>1).slice(0,12) }; })()`);
  console.log(root.split('/').pop(), size, seed, JSON.stringify(S), errors.length, JSON.stringify(r)); await b.close(); })();
