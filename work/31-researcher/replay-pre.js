// node -r ./replay-pre.js GAME/tools/buglog.js LOG --replay : the replay tool with the new man's files loaded too (GAME is the current folder)
const path=require('path'),fs=require('fs'),C=require(path.resolve('sim/context.js')),o=C.createContext,MAN=fs.readFileSync('src/boot.js','utf8').match(/MAN_FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s=>s.slice(1,-1));
C.createContext=async a=>{const g=await o({...a,files:[...C.bootFiles().slice(0,-1),...MAN,'main']});g.run('var __manVisit = true; nmStart();');return g;};
