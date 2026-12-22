import glob
from PIL import Image
for g in ('1.0','2.0'):
    f=sorted(glob.glob(f'strips/size2-gap{g}-*.jpg'),key=lambda n:(n.split('-check')[1][0],'-on' in n)); I=[Image.open(x) for x in f]
    if I:
        o=Image.new('RGB',(I[0].width,sum(i.height+4 for i in I))); y=0
        for i in I: o.paste(i,(0,y)); y+=i.height+4
        o.save(f'strips/gap{g}.jpg',quality=80); print(f)
