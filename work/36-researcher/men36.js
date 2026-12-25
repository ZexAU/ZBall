// men36.js : the three of this job, driven as men33.js drives its men. men36('F' | 'head' | 'both')
const men33=require('../33-researcher/men33.js'),Up=require('./up36.js'),O={F:null,head:{head:true},both:{head:true,arm:true},arm:{arm:true}};
module.exports=n=>{if(!(n in O))return men33(n);const M=men33('F'),U=Up(M.Man),o=O[n];return o?{...M,U,make:a=>M.make(a),step:(m,s,dt)=>U.go(m,M.step(m,s,dt),s,dt,o)}:M;};
