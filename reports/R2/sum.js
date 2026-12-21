// sum.js DIR... : one row per config, 5v5 from g1-table.md's All row, 2v2 from the results JSON (box and shots).
const fs=require('fs'),path=require('path');
const OPEN=6*0.3048;
const rows5=[],rows2=[];
for(const d of process.argv.slice(2)){
  const name=path.basename(d);
  try{
    const t=fs.readFileSync(d+'/g1-table.md','utf8').split('\n').find(l=>l.startsWith('| **All**'));
    const c=t.split('|').map(s=>s.trim());
    const scores=c[2].split(',').map(s=>s.trim().split('-').map(Number));
    const pts=scores.reduce((a,[x,y])=>a+x+y,0),trips=+c[3]*2*scores.length;
    const open=c[10].match(/(\d+), (\d+)%/), shots=c[6].match(/(\d+) \((\d+)%/);
    rows5.push(`| ${name} | ${(pts/trips).toFixed(2)} | ${c[4]} | ${c[5]} | ${shots[1]}, ${shots[2]}% | ${open?open[1]+' ('+Math.round(100*open[1]/shots[1])+'% of shots), '+open[2]+'%':c[10]} | ${c[11]} |`);
  }catch(e){rows5.push(`| ${name} | not run (${e.code||e.message}) |`)}
  try{
    const dir=d+'/g2/results',fsx=fs.readdirSync(dir).filter(f=>f.endsWith('.json'));
    let pts=0,poss=0,stl=0,tov=0,fga=0,fgm=0,op=0,opm=0,n=0;
    for(const f of fsx){const r=JSON.parse(fs.readFileSync(dir+'/'+f));n++;
      for(const s of ['home','away']){const b=r.box[s];pts+=b.pts;poss+=b.poss;stl+=b.stl;tov+=b.tov;fga+=b.fga;fgm+=b.fgm;}
      for(const s of r.shots){if(!s.fga)continue;if(s.defDist>=OPEN){op++;if(s.made)opm++;}}}
    rows2.push(`| ${name} | ${n} | ${(pts/poss).toFixed(2)} | ${(100*stl/poss).toFixed(1)} | ${(100*tov/poss).toFixed(1)} | ${fga}, ${Math.round(100*fgm/fga)}% | ${op} (${Math.round(100*op/fga)}% of shots), ${op?Math.round(100*opm/op):0}% |`);
  }catch(e){rows2.push(`| ${name} | not run (${e.code||e.message}) |`)}
}
console.log('### 5v5 (G1), seeds 11-14, all four games together\n\n| Run | Points per trip | Steals per 100 trips | Turnovers (per 100 trips) | Shots, made | Open shots (defender 6+ ft), made | Passes per trip |\n|---|---|---|---|---|---|---|\n'+rows5.join('\n'));
console.log('\n### 2v2 half court (G2), seeds 11-14, all four games together\n\n| Run | Games | Points per trip | Steals per 100 trips | Turnovers per 100 trips | Shots, made | Open shots (defender 6+ ft), made |\n|---|---|---|---|---|---|---|\n'+rows2.join('\n'));
