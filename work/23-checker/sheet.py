# sheet.py DIR OUT.jpg case...: pictures of each case side by side, 8 in a row, cropped to the man
import sys, glob
from PIL import Image, ImageDraw
d, out, cases = sys.argv[1], sys.argv[2], sys.argv[3:]
S = 230; rows = []
for c in cases:
    f = sorted(glob.glob(f'{d}/{c}-[0-9][0-9].jpg'))
    rows += [(c, i, f[i:i + 8]) for i in range(0, len(f), 8)]
im = Image.new('RGB', (S * 8, S * len(rows)))
for r, (c, i, fs) in enumerate(rows):
    for k, f in enumerate(fs):
        a = Image.open(f); w, h = a.size; q = int(w * .33); a = a.crop((w // 2 - q, h // 2 - q, w // 2 + q, h // 2 + q)).resize((S, S)); im.paste(a, (k * S, r * S))
        ImageDraw.Draw(im).text((k * S + 4, r * S + 4), f'{c} {i + k}', fill='white')
im.save(out, quality=80)
