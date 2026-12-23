// the brief's cases. W is ahead, D right. Seconds and the key held from then
const flip=(p,jog,n)=>{const a=[[0,'0'],[1.5,jog?'W':'0']],t=jog?3.3:1.5;for(let i=0;i<n;i++)a.push([t+i*p,i%2?'A':'D']);a.push([t+n*p+1.5]);return a;};
const P={stand:[[0,'0'],[8]],jog:[[0,'0'],[1.5,'W'],[8]],ws:[[0,'0'],[1.5,'W'],[3.3,'S'],[6]],wd:[[0,'0'],[1.5,'W'],[3.3,'D'],[6]],wa:[[0,'0'],[1.5,'W'],[3.3,'A'],[6]],stop:[[0,'0'],[1.5,'W'],[3.3,'0'],[6]]};
for(const k of['W','WD','D','SD','S','SA','A','WA'])P['go'+k]=[[0,'0'],[1.5,k],[4.5]];for(const p of[.45,.8])for(const j of[0,1])P[(j?'j':'s')+p*100]=flip(p,j,p<.6?10:6);
module.exports=P;
