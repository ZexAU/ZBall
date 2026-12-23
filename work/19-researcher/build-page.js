// build-page.js: pool.js and man.js put into page.html, as one file: ball-trial-d.html (what is said in comments stays here)
const fs=require('fs'),R=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),bare=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[ \t;])\/\/ ?[^\n]*/gm,(m,a)=>a.trim()?a:'').replace(/\n\s*\n+/g,'\n');
fs.writeFileSync(__dirname+'/ball-trial-d.html',R('page.html').replace('/*POOL*/',()=>bare(R('pool.js'))).replace('/*MAN*/',()=>bare(R('man.js'))));console.log((fs.statSync(__dirname+'/ball-trial-d.html').size/1e6).toFixed(2)+' MB');
