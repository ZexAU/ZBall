# python3 build-page.py GAME(patched copy) OUT : the page "One against one 1" as files. Drawn by lot once: see WAYS.
import sys, os, re, shutil
g, out = sys.argv[1], sys.argv[2]
WAYS = '{ G: "b", H: "a" }'
idx = open(g + '/index.html').read()
body = idx[idx.index('<body'):]; body = body[body.index('>') + 1:]
rest = body[:body.index('<script type="importmap"')] if '<script type="importmap"' in body else body[:body.index('<script type="module"')]
rest = re.sub(r'<canvas id="c"[^>]*>\s*</canvas>', '', rest); rest = re.sub(r'<div id="loading">.*?</div>\s*</div>', '', rest, count=1, flags=re.S)
page = open(os.path.dirname(os.path.abspath(__file__)) + '/page.html').read().replace('@@REST@@', rest).replace('@@WAYS@@', WAYS)
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
shutil.copytree(g + '/src', out + '/src'); shutil.copytree(g + '/css', out + '/css'); open(out + '/index.html', 'w').write(page)
n = 0
for d, _, f in os.walk(out):
    for x in f: n += 1
print(n, 'files'); 
