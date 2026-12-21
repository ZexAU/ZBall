# Closes a task: python3 mediator/checks/verdict.py <n> "Done" <file with the verdict text>. Run from the repo; the task must be Ready for review. Moves it to the archive.
import re,sys
p='mediator/TASKS.md'; q='mediator/TASKS-archive.md'
n,status,v=sys.argv[1],sys.argv[2],open(sys.argv[3],encoding='utf-8').read().rstrip('\n')
s=open(p,encoding='utf-8').read(); a=open(q,encoding='utf-8').read()
m=re.search(rf'^## M{n}: .*?(?=^## )',s,re.M|re.S); b=m[0]
assert b.count('Status: Ready for review')==1 and b.count('Verdict (Mediator): -')==1
b=b.replace('Status: Ready for review','Status: '+status).replace('Verdict (Mediator): -',v)
open(q,'w',encoding='utf-8').write(a.rstrip('\n')+'\n\n'+b.rstrip('\n')+'\n'); open(p,'w',encoding='utf-8').write(s[:m.start()]+s[m.end():])
