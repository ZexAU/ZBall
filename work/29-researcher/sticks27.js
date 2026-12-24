// sticks27.js: sticks for the sprint. at(name, t) -> { x, z, low, fast }. W is +z; seen from behind his left is +x
const d=(g,f=1,m=1)=>({x:Math.sin(g/57.2958)*m,z:Math.cos(g/57.2958)*m,fast:!!f}),O={x:0,z:0,fast:false};
const P={ // [second, stick]
 line:[[0,O],[.6,d(0)],[6,O],[9,O]], let:[[0,O],[.6,d(0)],[4,O],[8,O]], ease:[[0,O],[.6,d(0)],[4,d(0,0)],[7,O],[9,O]], jogup:[[0,O],[.6,d(0,0)],[2.5,d(0)],[6,O]],
 ...Object.fromEntries([30,45,60,90,135,180].flatMap(g=>[['turn'+g,[[0,O],[.6,d(0)],[4,d(g)],[8,O]]],['turn-'+g,[[0,O],[.6,d(0)],[4,d(-g)],[8,O]]]])), 
};
const at=(n,t)=>{if(n==='circle'){return t<.6?O:t<3?d(0):d((t-3)*50);}let r=P[n][0][1];for(const[s,x]of P[n])if(t>=s-1e-9)r=x;return r;};
module.exports={P,at,d,O};
