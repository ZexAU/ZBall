// make-two.js GAME : man-two.js = the man of the branch motion-oneshot (man-a/man.js, 3d6ba2c, Trial A6) with one mend: he does not go off backward. Every picture knows how much of the next half second goes backward (BW); that costs, unless he defends. From a stand, or slow, with the stick behind him, looking there counts at once and not only after a quarter of a second
const fs=require('fs'),[,,GAME]=process.argv;let s=fs.readFileSync(GAME+'/tools/motion-oneshot/man-a/man.js','utf8');
const put=(a,b)=>{if(s.split(a).length!==2)throw Error(s.split(a).length-1+' times: '+a.slice(0,70));s=s.replace(a,()=>b);};
put("clamp((m.stick.t - 0.25) / 0.5, 0, 1) : 0, wy =","Math.max(clamp((m.stick.t - 0.25) / 0.5, 0, 1), S.wTurnNow * clamp((2.2 - Math.hypot(m.vx, m.vz)) / 1, 0, 1)) : 0, wy =");
put("      if (fw) { const j = NL - 1, fw2","      if (!stand && !low) c += S.wBack * BW[g];\n      if (fw) { const j = NL - 1, fw2");
put("wFace: 1.5,","wFace: 1.5, wBack: 10, wTurnNow: 2.5,");
put("  const faces = m =>","  const BW = new Float32Array(N); clips.forEach(c => { for (let i = 0; i < c.n; i++) { let w = 0, n = 0; for (let j = i; j < i + 30 && j < c.n; j++) { w += clamp((-F[(c.f0 + j) * NF + 13] - 0.4) / 0.6, 0, 1); n++; } BW[c.f0 + i] = w / n; } });\n  const faces = m =>");
s=s.replace(/require\('\.\//g,"require(process.env.MANA+'/");
fs.writeFileSync(__dirname+'/man-two.js','// made by make-two.js: change it there\n'+s);
