// K1 chemistry: how much does the receiver's read time (P.meetReact, src/teammate.js meetPlan) move 5v5 passing?
// Usage: node react-sweep.js <meetReact> <seed> [seed...]   Counts passes thrown, caught by own team, lost to the other team, dead; pts and possessions.
// Built on mediator/checks/pass-fate.js (same counting), with P.meetReact set before play. Read-only use of the game.
const GAME = 'C:/Games/Claude/ZBallSwarm2/work/K1/game';
const { createContext } = require(GAME + '/sim/context');
(async () => {
  const a = process.argv.slice(2), react = +a[0], S = a.slice(1).map(Number), T = {};
  const add = (k, n) => T[k] = (T[k] || 0) + n;
  for (const seed of S) {
    const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const r = JSON.parse(g.run(`(()=>{P.fiveOn=1;fiveWatch();P.meetReact=${react};__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},C={passes:0,own:0,lost:0,dead:0,kept:0};
let pd=null,fl=null;const pass=p=>p&&p.kind!=='shot'&&!p.finish;
while(rules.phase!=='over'&&simTime<1200){D.play(1,pad);const hand=ctl.state==='held'||ctl.state==='dribble',live=rules.phase==='live'&&!rules.inbound;
if(fl){if(!live){C.dead++;fl=null}else if(hand){if(CTX.att.team===fl.team)C.own++;else C.lost++;fl=null}}
if(pd&&live&&!ctl.pending&&CTX.att===pd.p){if(ctl.state==='free'){C.passes++;fl={team:pd.p.team};}else if(hand)C.kept++}
pd=live&&hand&&pass(ctl.pending)?{p:CTX.att}:null;}
return JSON.stringify({...C,poss:rules.box.home.poss+rules.box.away.poss,pts:rules.box.home.pts+rules.box.away.pts,tov:rules.box.home.tov+rules.box.away.tov,meetReact:P.meetReact})})()`));
    console.log('react ' + react + ' seed ' + seed, JSON.stringify(r));
    for (const k in r) if (k !== 'meetReact') add(k, r[k]);
  }
  console.log('TOTAL react ' + react, JSON.stringify(T), 'lost ' + (100 * T.lost / T.passes).toFixed(1) + '% of passes', 'pts/poss ' + (T.pts / T.poss).toFixed(3), 'tov/poss ' + (T.tov / T.poss).toFixed(3));
})();
