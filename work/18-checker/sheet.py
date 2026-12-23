# sheet.py PICTURES OUT.jpg name...: one row of 15 pictures per case, cropped round the man
import sys
from PIL import Image, ImageDraw
src, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]
W, H = 230, 300
s = Image.new('RGB', (W * 8, (H + 4) * 2 * len(names)))
for r, n in enumerate(names):
    for i in range(15):
        im = Image.open(f'{src}/{n}-{i:02d}.jpg'); w, h = im.size
        c = im.crop((w // 2 - 175, h // 2 - 240, w // 2 + 175, h // 2 + 217)).resize((W, H))
        s.paste(c, ((i % 8) * W, (H + 4) * (2 * r + i // 8)))
    ImageDraw.Draw(s).text((6, (H + 4) * 2 * r + 4), n, fill='white')
s.save(out, quality=82)
