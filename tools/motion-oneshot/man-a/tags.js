// tags.js: '-.5 run casual.4 | .5- stand' as [from s, to s, { run: 1, casual: 0.4 }], ... (build-data.js, retag.js)
const tagsOf=(a,end,s)=>s.split('|').map(p=>{const[r,...w]=p.trim().split(/\s+/),[u,v]=r.split('-');return[+(+u||a).toFixed(2),+(+v||end).toFixed(2),Object.fromEntries(w.map(x=>{const m=/^([a-z]+)(\.\d+)?$/.exec(x);if(!m)throw x;return[m[1],+(m[2]||1)];}))];});
module.exports={tagsOf};
