import json,sys
from PIL import Image,ImageDraw
o=json.load(open('/tmp/w/see.json'));C=int(sys.argv[1])
for n in sorted({x[0] for x in o}):
    r=[x for x in o if x[0]==n];im=Image.new('RGB',(C*200,((len(r)+C-1)//C)*222))
    for k,(_,i,t) in enumerate(r):
        a=Image.open(f'/tmp/run/see-{n}-{i:03d}.jpg').resize((200,222));ImageDraw.Draw(a).text((5,4),f'{t:.1f}' if len(sys.argv)<3 else f'{t:.2f}',fill=0);im.paste(a,((k%C)*200,(k//C)*222))
    im.save(f'/tmp/run/see-{n}.png');print(n,im.size)
