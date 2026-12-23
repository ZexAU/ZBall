# sheet.py DIR OUT FROM TO STEP: pictures of the three men (Trial A2, new, today) under each other, one column a moment
import sys
from PIL import Image, ImageDraw
d,o,a,b,s=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); fs=list(range(a,b,s)); W,H=230,260
im=Image.new('RGB',(W*len(fs),H*3))
for r,n in enumerate(['a2','new','today']):
    for c,f in enumerate(fs):
        p=Image.open(f'{d}/{n}-{f:04d}.jpg'); x,y=320-W//2,240-H//2; im.paste(p.crop((x,y,x+W,y+H)),(c*W,r*H)); ImageDraw.Draw(im).text((c*W+6,r*H+5),f'{n} {f/60:.1f} s',fill='white')
im.save(o,quality=78)
