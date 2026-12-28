// null.js: nothing is planted. F against himself on other seeds of the wild stick: how many "new or much worse" faults does plant.js's own rule ("alone") give?
// node null.js seedA seedB
const G=require('../43-researcher/guard.js'),man=require('../43-researcher/men.js').men('F'),[,,a,b]=process.argv;
const run=s=>G.faults(G.guard(man,{minutes:10,seed0:+s,only:null})),A=run(a),B=run(b),M=Object.fromEntries(A.map(f=>[f.g+'|'+f.k,f]));
const n=B.filter(f=>{const o=M[f.g+'|'+f.k];return!o||f.rate>2*o.rate||f.worst.x>1.5*o.worst.x;});
console.log(`F seeds ${a}+ against ${b}+: faults ${A.length} and ${B.length}; called new or much worse though nothing was planted: ${n.length}: `+n.map(f=>`${f.k} ${(f.rate*100).toFixed(1)}% (${M[f.g+'|'+f.k]?'was '+(M[f.g+'|'+f.k].rate*100).toFixed(1)+'%':'was no fault'})`).join('; '));
