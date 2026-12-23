# sheet.py DIR: one sheet a case, X above, Y under it, cut round the man
import sys, glob, os, re
from PIL import Image, ImageDraw
d = sys.argv[1]; names = sorted({re.match(r'(.+)-[XY]-\d+', os.path.basename(f)).group(1) for f in glob.glob(d + '/raw/*.jpg')})
for n in names:
    rows = [sorted(glob.glob(f'{d}/raw/{n}-{L}-*.jpg')) for L in 'XY']; w, h, m = 200, 330, max(map(len, rows))
    S = Image.new('RGB', (m * w, 2 * h + 4))
    for r, fs in enumerate(rows):
        for i, f in enumerate(fs):
            im = Image.open(f); cx, cy = im.width // 2, im.height // 2; S.paste(im.crop((cx - 120, cy - 198, cx + 120, cy + 198)).resize((w, h)), (i * w, r * (h + 4)))
        ImageDraw.Draw(S).text((6, r * (h + 4) + 4), 'XY'[r], fill='yellow')
    S.save(f'{d}/{n}.jpg', quality=85); print(n, S.size)
