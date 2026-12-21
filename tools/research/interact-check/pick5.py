# Pick five sources at random from the reports' links (seeded, so it can be re-run).
import re, random, sys
files = sys.argv[1:]
urls = []
for f in files:
    for u in re.findall(r'https?://[^\s\)\]>"`|]+', open(f, encoding='utf-8').read()):
        u = u.rstrip('.,;')
        if 'github.com' in u or 'claude.ai' in u: continue
        urls.append((f.split('/')[-1], u))
seen = {}
for f, u in urls: seen.setdefault(u, f)
items = sorted(seen.items())
print(len(items), 'distinct source links')
random.seed(20261221)
for u, f in random.sample(items, 5): print(f, u)
# Replacement draw, used only when a picked source can't be opened.
random.seed(20261222)
rest = [x for x in items]
print('replacement:', random.choice(rest))
