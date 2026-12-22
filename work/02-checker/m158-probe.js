// own probe for M158: every ball knocked off a dribble in bot games; who has it next, by which road, and is it within his arm by plain geometry?
// node m158-probe.js <game folder> size seed [key=val,...]
const [root, size, seed, sets] = process.argv.slice(2), { createContext } = require(root + '/sim/context');
(async () => {
  const S = {}; for (const kv of (sets || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); S[k] = +v; }
  const five = size === '5', g = await createContext({ seed: +seed, logMax: 1e4, settings: { fiveOn: five ? 1 : 0, mateOn: size !== '1', defOn: true, rulesMode: 'full', gameMinutes: 5 } });
  const R = g.run(`(() => { Object.assign(P, ${JSON.stringify(S)}); ${five ? 'P.fiveOn=1; fiveWatch();' : `P.rulesMode='full'; teamSizeSet(${size}); if(!P.defOn) defSetOn(true,true); watchSet(true,true);`} __reseed();
    const pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}}, E=[]; let c=null, viaHand=false;
    const kl=knockLoose; knockLoose=(v,w,o)=>{const me=CTX.att, st=ctl.state, k=kl(v,w,o); if(k&&st==='dribble') c={me, w:String(w).replace(/^off .*?'s/,'off X'), t:simTime, tagged:!!o}; return k;};
    const lt=looseTake; looseTake=(p,s)=>{viaHand=true; return lt(p,s);};
    while(rules.phase!=='over'&&simTime<1500){ const b0=ballBody.translation(), bb={x:b0.x,y:b0.y,z:b0.z}; window.__demo.play(1,pad); if(!c) {viaHand=false; continue;}
      if(ctl.state!=='free'){ const q=ctl.state==='mate'?CTX.off:CTX.att, t=fivePos(q), h=q.kit.off.plHeight||1.98, ws=q.kit.off.plWingspan||2.08, sh=0.82*h, arm=(ws-0.26*h)/2, d=Math.hypot(bb.x-t.x,bb.z-t.z);
        E.push({w:c.w,tagged:c.tagged,who:q===c.me?'self':q.team===c.me.team?'mate':'other',viaHand,dt:+(simTime-c.t).toFixed(3),d:+d.toFixed(2),y:+bb.y.toFixed(2),lim:+(0.12*h+arm+0.14).toFixed(2)}); c=null; }
      else if(looseDead()){E.push({w:c.w,tagged:c.tagged,who:'dead',dt:simTime-c.t}); c=null;} viaHand=false; }
    return {E, box:[rules.box.home,rules.box.away].map(b=>({poss:b.poss,tov:b.tov,stl:b.stl,pts:b.pts}))}; })()`);
  console.log(JSON.stringify({ size, seed, S, ...R }));
})();
