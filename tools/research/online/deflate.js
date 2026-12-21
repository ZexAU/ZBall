// deflate.js (N1): how much of a 2v2 snapshot is repetition? Each snapshot deflated alone, and as a delta-friendly stream (deflate with the previous snapshot as dictionary).
'use strict';
const G='C:/Games/Claude/ZBallSwarm2/work/N1/game', zlib=require('zlib');
const { Sim } = require(G + '/sim/sim'); const { BotController } = require(G + '/sim/controllers');
const SNAP = '(() => { let o; net.role = "host"; net.link = { send: s => { o = JSON.stringify(s); } }; net.snapT = 1; netHostTick(1); net.link = null; net.role = "off"; return o; })()';
(async()=>{const sim=await Sim.create({seed:1,settings:{rulesMode:'full',gameMinutes:10,mateOn:true,teamSize:2},log:false});sim.g.run('teamSizeSet(2)');sim.g.run('rulesStart()');
sim.setController('home',new BotController({}));sim.setController('away',new BotController({}));sim.step(360);
let raw=0,alone=0,dict=0,n=0,prev=null;for(let i=0;i<120*60;i++){sim.step(1);if(i%4)continue;const s=sim.g.run(SNAP);if(!s)continue;const b=Buffer.from(s);raw+=b.length;alone+=zlib.deflateRawSync(b).length;dict+=prev?zlib.deflateRawSync(b,{dictionary:prev}).length:zlib.deflateRawSync(b).length;prev=b;n++;}
console.log(JSON.stringify({snapshots:n,rawMean:Math.round(raw/n),deflatedAloneMean:Math.round(alone/n),deflatedAgainstPreviousMean:Math.round(dict/n)}));})();
