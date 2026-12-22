# Prints what an agent needs for one task: the rules and the task itself. Run: python3 mediator/task.py M50
import pathlib,re,sys
if len(sys.argv)<2: sys.exit('Which task? For example: python3 mediator/task.py M50')
m=sys.argv[1].upper().lstrip('M');here=pathlib.Path(__file__).parent;t=(here/'TASKS.md').read_text(encoding='utf-8')
part=lambda text,head:(re.search(r'(?ms)^## '+re.escape(head)+r'.*?(?=^## |\Z)',text) or [''])[0].rstrip()
task=part(t,f'M{m}: ')
if not task:
    old=part((here/'TASKS-archive.md').read_text(encoding='utf-8'),f'M{m}: ')
    sys.exit(f'M{m} is finished and in the archive.' if old else f'There is no task M{m}.')
print(part(t,"The Agent's rules"),part(t,'Rules for both'),task,sep='\n\n')
