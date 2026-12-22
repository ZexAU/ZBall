# Runs the script of this name in mediator/SHARED.md, the same in every project. Don't change it here.
import pathlib,re
p=pathlib.Path(__file__).resolve();t=(p.parent/'SHARED.md').read_text(encoding='utf-8')
exec(compile(re.search(r'(?ms)^```python '+re.escape(p.name)+r'\n(.*?)^```$',t)[1],str(p),'exec'))
