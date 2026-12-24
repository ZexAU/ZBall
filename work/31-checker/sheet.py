# python3 sheet.py films : one sheet for each film
import sys, glob, re; from PIL import Image
d = sys.argv[1]
for n in sorted({re.sub(r'-\d\d\.jpg$', '', f) for f in glob.glob(d + '/*-[0-9][0-9].jpg')}):
    F = sorted(glob.glob(n + '-[0-9][0-9].jpg'))[:16]; s = Image.new('RGB', (4 * 375, -(-len(F) // 4) * 240))
    for i, f in enumerate(F): s.paste(Image.open(f).resize((375, 240)), (i % 4 * 375, i // 4 * 240))
    s.save(n + '.jpg', quality=78)
