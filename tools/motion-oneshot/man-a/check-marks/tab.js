// tab.js FOLDER [n] : pass line 2, the four counted a minute
const q=require('./count.js'),{plan,play,manOf}=require('./sticks.js');const man=manOf(process.argv[2]),n=+process.argv[3]||24;for(const kv of(process.env.SET||'').split(',').filter(Boolean)){const[a,b]=kv.split('='),o=[man.Ball.S,man.Man.T,man.Man.S].find(o=>a in o);o[a]=+b;}
for(const kind of['slow','quick']){let o;for(let i=0;i<n;i++)o=q.count(play(man,plan(kind,i)),o);console.log(process.argv[2],kind,JSON.stringify(q.sum(o)));}
