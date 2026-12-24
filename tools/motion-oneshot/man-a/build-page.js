// build-page.js [OUT.html [trial-a5.json]] : the trial page as one file: page.html (the court), the man and his ball as trial-a6.json (or the one named) says, and the buttons of trial/trial.js (what is said in comments stays here)
// What CJ pressed is read with: node ../trial/read.js trial-a6.json DATA OUT-FOLDER (see trial/trial.js)
const fs=require('fs'),path=require('path'),T=path.join(__dirname,'../trial/'),{text,page,bare}=require(T+'men.js'),OUT=process.argv[2]||__dirname+'/trial-a6.html',c=page(__dirname+'/'+(process.argv[3]||'trial-a6.json')),R=f=>fs.readFileSync(f,'utf8');
const men='['+c.men.map((m,i)=>`Object.assign(${text(m)}, { name: 'man ${i}' })`).join(',\n')+']';
fs.writeFileSync(OUT,R(__dirname+'/page.html').replaceAll('/*TITLE*/',()=>c.title).replace('/*TRIAL*/',()=>bare(R(T+'trial.js'))).replace('/*MEN*/',()=>men).replace('/*ID*/',()=>JSON.stringify(c.id)));console.log((fs.statSync(OUT).size/1e6).toFixed(2)+' MB');
