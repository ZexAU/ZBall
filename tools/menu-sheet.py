# menu-sheet.py: `python3 tools/menu-sheet.py SHOTDIR OUTDIR`: lays the PNGs and screens.json that tools/menu-sheet.js wrote onto contact sheets.
import json, sys, os
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
idx = json.load(open(os.path.join(src, 'screens.json')))
def sheet(name, items, th=470, cols=None, width=2400):
    tiles = []
    for it in items:
        im = Image.open(os.path.join(src, it['file'])).convert('RGB')
        s = th / im.height; im = im.resize((max(1, int(im.width * s)), th))
        label = it['group'] + '  >  ' + '  >  '.join(it['trail']) if it['trail'] else it['group']
        tiles.append((im, label))
    x = y = 8; rowh = th + 26; placed = []
    for im, label in tiles:
        if x + im.width + 8 > width: x = 8; y += rowh
        placed.append((im, label, x, y)); x += im.width + 12
    H = y + rowh + 8
    sh = Image.new('RGB', (width, H), (24, 26, 30)); d = ImageDraw.Draw(sh)
    for im, label, px, py in placed:
        d.text((px, py + 2), label[:70], fill=(200, 205, 215)); sh.paste(im, (px, py + 20))
    sh.save(os.path.join(out, name + '.png')); print(name, sh.size)
by = lambda pred: [i for i in idx if pred(i)]
sheet('sheet-1-main-play-multiplayer', by(lambda i: i['group'] in ('Main menu', 'Play', 'Multiplayer')))
sheet('sheet-2-pause-quick-practice', by(lambda i: i['group'] in ('Pause: quick', 'Pause: practice')), th=400)
sheet('sheet-3-pause-watch-host-guest', by(lambda i: i['group'] in ('Pause: watch', 'Pause: host', 'Pause: guest')), th=400)
sheet('sheet-4-full-screens', by(lambda i: i['group'] == 'Screens'), th=520, width=2600)
