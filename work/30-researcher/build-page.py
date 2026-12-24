# python3 build-page.py GAME(patched copy) OUT : the page "One against one 2" as files. Which letter is which guard was drawn by lot once (ways.json, made by draw.py)
import sys, os, re, shutil, json
g, out = sys.argv[1], sys.argv[2]; here = os.path.dirname(os.path.abspath(__file__)); w = json.load(open(here + '/ways.json'))
idx = open(g + '/index.html').read(); body = idx[idx.index('<body'):]; body = body[body.index('>') + 1:]
rest = body[:body.index('<script type="importmap"')]
rest = re.sub(r'<canvas id="c"[^>]*>\s*</canvas>', '', rest); rest = re.sub(r'<div id="loading">.*?</div>\s*</div>', '', rest, count=1, flags=re.S)
page = open(here + '/page.html').read().replace('@@REST@@', rest).replace('@@WAYS@@', json.dumps(w['ways'])).replace('@@BASE@@', json.dumps(w['base'])).replace('@@LETTERS@@', ''.join(f'<button id="w{k}" type="button">{k}</button>' for k in w['ways']))
shutil.rmtree(out, ignore_errors=True); os.makedirs(out); shutil.copytree(g + '/src', out + '/src'); shutil.copytree(g + '/css', out + '/css'); open(out + '/index.html', 'w').write(page)
print(sum(len(f) for _, _, f in os.walk(out)), 'files')
