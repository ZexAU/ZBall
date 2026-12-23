# rows.py OUT.jpg CASE : one case, rows A B C, a picture each 0.1 s
import sys, glob
from PIL import Image
out, case, d = sys.argv[1], sys.argv[2], sys.argv[3]
w, h = 150, 200; R = [sorted(glob.glob(f'{d}/{x}_{case}-*.jpg')) for x in 'ABC']; n = max(map(len, R))
s = Image.new('RGB', (n*w, 3*h))
for j, r in enumerate(R):
    for i, f in enumerate(r): s.paste(Image.open(f).crop((215, 150, 425, 430)).resize((w, h)), (i*w, j*h))
s.save(out, quality=88)
