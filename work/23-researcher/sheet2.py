# sheet.py DIR OUT.jpg cols first last [every] : pictures of film-page.js on one sheet
import sys,glob
from PIL import Image
d,o,c,a,b=sys.argv[1:6];c=int(c);e=int(sys.argv[6]) if len(sys.argv)>6 else 1;f=sorted(glob.glob(d+'/*.jpg'))[int(a):int(b):e];im=Image.new('RGB',(c*360,-(-len(f)//c)*360))
for i,x in enumerate(f): im.paste(Image.open(x).crop((140,60,500,420)).resize((360,360)),(i%c*360,i//c*360))
im.save(o)
