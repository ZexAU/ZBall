# sheet.py DIR NAME COLS OUT: puts pictures NAME-*.jpg side by side
import sys, glob
from PIL import Image
d, n, c, o = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
f = sorted(glob.glob(f'{d}/{n}-*.jpg')); I = [Image.open(x) for x in f]; w, h = I[0].size
S = Image.new('RGB', (w * c, h * -(-len(I) // c)))
for k, i in enumerate(I): S.paste(i, (k % c * w, k // c * h))
S.save(o, quality=85)
