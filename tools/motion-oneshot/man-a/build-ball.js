// build-ball.js POOL3.js : pool-ball.js, the seven dribbling pieces out of ball trial F's pool (lab, work/23-researcher/pool3.js; the same skeleton, the same way of storing), with the tags of clips-ball.js. Without an argument: only the tags anew
const fs=require('fs'),path=require('path'),{tagsOf}=require('./tags.js'),{CLIPS}=require('./clips-ball.js'),A=require('./pool.js'),OUT=__dirname+'/pool-ball.js',D=process.argv[2]?require(path.resolve(process.argv[2])):require(OUT);
if(A.keys.join()!==D.keys.join())throw Error('keys');const w=D.keys.length*6,d=Buffer.from(D.d,'base64'),clips=[],parts=[];let o=0;
for(const c of D.clips){const e=CLIPS.find(x=>x[0]===c.id);if(e){clips.push({id:c.id,from:c.from,n:c.n,tags:tagsOf(c.from,c.from+(c.n-1)/60,e[3]),c:c.c});parts.push(d.subarray(o,o+c.n*w));}o+=c.n*w;}
if(clips.length!==CLIPS.length)throw Error('pieces '+clips.length);
fs.writeFileSync(OUT,'/* built by build-ball.js: dribbles of CMU 06_13 (mocap.cs.cmu.edu) and BallPlay-M (SkillMimic, Apache 2.0) */\nconst POOL_BALL='+JSON.stringify({keys:D.keys,clips,d:Buffer.concat(parts).toString('base64')})+';\nif(typeof module!=="undefined")module.exports=POOL_BALL;\n');
console.log(clips.length,'pieces',(clips.reduce((n,c)=>n+c.n,0)/60).toFixed(1),'s');
