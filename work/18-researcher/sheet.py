# sheet.py DIR OUT.jpg cols first last [every] : pictures of film-page.js on one sheet
import sys,glob
from PIL import Image
d,o,c,a,b=sys.argv[1:6];c=int(c);e=int(sys.argv[6]) if len(sys.argv)>6 else 1;f=sorted(glob.glob(d+'/*.jpg'))[int(a):int(b):e];im=Image.new('RGB',(c*320,-(-len(f)//c)*240))
for i,x in enumerate(f): im.paste(Image.open(x).resize((320,240)),(i%c*320,i//c*240))
im.save(o)
