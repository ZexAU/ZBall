const {createContext}=require('C:/Games/Claude/ZBallSwarm2/work/B1/game/sim/context');
(async()=>{const g=await createContext({seed:1,logMax:1e5});
console.log(g.run(`JSON.stringify({ctl:ctl.state,def:def.on,guard:def.guarding,camYaw,yaw:pl.yaw,pos:playerBody.translation(),dpos:defBody.translation(),mode:P.moveModel,stance:stance.mode,hz:P.hz,ownSpeed:P.ownSpeed,ods:P.ownDribbleShare,accel:P.accel,defAccel:P.defAccel,defSpeed:P.defSpeed,fiveOn:P.fiveOn,rulesMode:P.rulesMode})`));
})();
