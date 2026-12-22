// own probe for M159: bot games, how often a dribbled ball comes off a man (ctl.hit starting), a push; and does he still play: his speed, how long he stands, hand changes back and forth, box score.
// node m159-probe.js <game folder> size seed dribbleAway minutes
const [root, size, seed, on, min] = process.argv.slice(2), { createContext } = require(root + '/sim/context');
(async () => { const five = size === '5', g = await createContext({ seed: +seed, logMax: 1e4, settings: { fiveOn: five ? 1 : 0, mateOn: size !== '1', defOn: true, rulesMode: 'full', gameMinutes: +min } });
  const R = g.run(`(() => { P.dribbleAway=${on}; ${five ? 'P.fiveOn=1; fiveWatch();' : `P.rulesMode='full'; teamSizeSet(${size}); if(!P.defOn) defSetOn(true,true); watchSet(true,true);`} __reseed();
    const pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}}, r={pushes:0,hits:0,lost:0,poked:0,t:0,still:0,dist:0,near:0,nearStill:0,swaps:0,back:0}; let ph='',hit=null,hand=0,who=null,lastSwap=-9;
    const kl=knockLoose; knockLoose=(v,w,o)=>{ if(ctl.state==='dribble'&&o){ if(/poke/.test(w)) r.poked++; else r.lost++; } return kl(v,w,o); };
    while(rules.phase!=='over'&&simTime<2400){ window.__demo.play(1,pad); if(ctl.state!=='dribble'){ph='';hit=null;who=null;continue;}
      const s=Math.hypot(pl.vx,pl.vz), p=playerBody.translation(); r.t++; r.dist+=s; if(s<0.3) r.still++; const n=players.some(q=>q.team!==CTX.att.team&&playerOn(q)&&(t=>Math.hypot(t.x-p.x,t.z-p.z)<1.5)(fivePos(q))); if(n){r.near++; if(s<0.3) r.nearStill++;}
      if(ph==='hand'&&ctl.phase==='flight') r.pushes++; ph=ctl.phase; if(ctl.hit&&!hit) r.hits++; hit=ctl.hit;
      if(who!==CTX.att){who=CTX.att;hand=stance.hand;lastSwap=-9;} else if(stance.hand!==hand&&!ctl.hit){ r.swaps++; if(simTime-lastSwap<1) r.back++; lastSwap=simTime; hand=stance.hand; } else hand=stance.hand; }
    const b=[rules.box.home,rules.box.away], S=k=>b[0][k]+b[1][k]; return {pushes:r.pushes, hits:r.hits, per100:+(100*r.hits/r.pushes).toFixed(1), lost:r.lost, poked:r.poked, speed:+(r.dist/r.t).toFixed(2), still:+(100*r.still/r.t).toFixed(1), nearShare:+(100*r.near/r.t).toFixed(0), nearStill:+(100*r.nearStill/r.near).toFixed(1), swaps:r.swaps, back:r.back, poss:S('poss'), tov:S('tov'), pts:S('pts')}; })()`);
  console.log([size, seed, 'away=' + on].join(' '), JSON.stringify(R)); })();
