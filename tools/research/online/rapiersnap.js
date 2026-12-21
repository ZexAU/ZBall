// rapiersnap.js (N1): time and size of Rapier's own world save (takeSnapshot) and load (restoreSnapshot) alone, no game objects. 2v2 of bots after 5 s, Node, 200 of each, timed from outside.
'use strict';
const G='C:/Games/Claude/ZBallSwarm2/work/N1/game';const {createContext}=require(G+'/sim/context');
const ms=f=>{const t=process.hrtime.bigint();const r=f();return [Number(process.hrtime.bigint()-t)/1e6,r];};
(async()=>{const g=await createContext({seed:1,log:false,settings:{gameMinutes:10}});
g.run(`P.rulesMode='full';teamSizeSet(2);if(!P.defOn)defSetOn(true,true);watchSet(true,true);rulesStart();window.__demo.play(600,{x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}})`);
const [tt,bytes]=ms(()=>g.run(`(()=>{let s;for(let i=0;i<200;i++)s=world.takeSnapshot();globalThis.__s=s;return s.length})()`));
const [tl]=ms(()=>g.run(`(()=>{for(let i=0;i<200;i++){const w=RAPIER.World.restoreSnapshot(__s);w.free&&w.free();}return 0})()`));
const [ts]=ms(()=>g.run(`window.__demo.play(200,{x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}})`));
console.log(JSON.stringify({worldBytes:bytes,takeMsEach:+(tt/200).toFixed(3),restoreMsEach:+(tl/200).toFixed(3),gameStepMsEach:+(ts/200).toFixed(3)}));})();
