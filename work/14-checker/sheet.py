# contact sheet of film-page.mjs frames: sheet.py DIR k OUT first last step ; rows A,B,C
import sys
from PIL import Image,ImageDraw
d,k,out,a,b,s=sys.argv[1:7];idx=range(int(a),int(b),int(s));W=1080//3
rows=[]
cw,ch=190,270
S=Image.new('RGB',(cw*len(idx),ch*3))
for c,i in enumerate(idx):
    im=Image.open(f'{d}/{k}-{i:03d}.jpg')
    H=im.height-90 if im.height>450 else im.height
    for r in range(3):
        p=im.crop((r*W,0,(r+1)*W,H)); 
        w=int(p.height*cw/ch); x=(W-w)//2
        p=p.crop((max(0,x),0,min(W,x+w),p.height)).resize((cw,ch))
        S.paste(p,(c*cw,r*ch))
        ImageDraw.Draw(S).text((c*cw+4,r*ch+4),f"{'ABC'[r]} {i/30:.2f}s",fill=(0,0,0))
S.save(out,quality=85)
