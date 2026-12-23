# sheet.py OUT.jpg COLUMNS PICTURES... : pictures in rows, cut to the middle
import sys
from PIL import Image
out, cols, fs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
im = [Image.open(f) for f in fs]; w, h = 230, 270
s = Image.new('RGB', (cols*w, -(-len(im)//cols)*h))
for i, a in enumerate(im):
    a = a.crop((170, 90, 470, 442)).resize((w, h)); s.paste(a, (i % cols*w, i//cols*h))
s.save(out, quality=85)
