// probe: timing of a 5v5 game, capture/restore, and determinism of a continuation from a snapshot
const GAME = process.env.ZB_GAME || '/tmp/zb/game';
const { createContext } = require(GAME + '/sim/context');
(async () => {
  const g = await createContext({ seed: 1, log: false, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
  g.run(`P.fiveOn=1;fiveWatch();__reseed();var Zpad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};var ZD=window.__demo;
  var isPass=p=>p&&p.kind!=='shot'&&!p.finish;
  function outcome(team,maxT){const t0=simTime;while(simTime-t0<maxT){ZD.play(1,Zpad);const hand=ctl.state==='held'||ctl.state==='dribble';const live=rules.phase==='live'&&!rules.inbound;
   if(!live)return 'dead';if(hand)return CTX.att.team===team?'own':'lost';}return 'air';}`);
  let w0 = Date.now();
  // find first pass decision
  const r = g.run(`(()=>{while(simTime<600){ZD.play(1,Zpad);const pd=ctl.pending;if(isPass(pd)&&rules.phase==='live'&&!rules.inbound&&CTX.att.ctrl==='bot'&&pd.t===0)return simTime;}return -1})()`);
  console.log('first pass decision at', r, 'wall', Date.now() - w0, 'ms');
  w0 = Date.now(); const snap = g.run('JSON.stringify(bugCapture())'); console.log('capture ms', Date.now() - w0, 'bytes', snap.length);
  g.ctx.__snap = snap;
  const res = [];
  for (const seed of [7, 7, 8, 9]) {
    w0 = Date.now(); g.run('bugRestore(JSON.parse(__snap))'); const tr = Date.now() - w0; g.rng.reseed(seed);
    const team = g.run('CTX.att.team');
    w0 = Date.now(); const o = g.run(`outcome('${team}',4)`); res.push([seed, o, g.run('simTime.toFixed(3)'), 'restore ms ' + tr, 'run ms ' + (Date.now() - w0)]);
  }
  console.log(res);
  w0 = Date.now(); g.run('for(let i=0;i<120*60;i++)ZD.play(1,Zpad)'); console.log('60 s of game wall ms', Date.now() - w0);
})();
