# strip.py IN.json OUT.png : rows: the recording from the side (seen from +x) and from the front (seen from +z), then ours the same way
import json,sys
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1]));A=d['A'];W,H,S=150,190,88
B=[('pelvis','spine'),('spine','mid'),('mid','neck'),('neck','head'),('shL','shR'),('hipL','hipR')]+[(a+s,b+s) for s in 'LR' for a,b in [('sh','elbow'),('elbow','wrist'),('wrist','tip'),('hip','knee'),('knee','ankle'),('ankle','heel'),('heel','toe'),('toe','tiptoe')]]
im=Image.new('RGB',(W*len(A),H*4+34),'#f4f1ea');g=ImageDraw.Draw(im)
def man(P,ox,oy,view,down):
    f=lambda k:(ox+(-P[k][2] if view=='side' else -P[k][0])*S*-1,oy-P[k][1]*S) if view=='side' else (ox-P[k][0]*S,oy-P[k][1]*S)
    g.line([ox-W/2,oy,ox+W/2,oy],fill='#999')
    for a,b in B:
        c='#1769b5' if a[-1]=='L' and a!='hipL' or a=='hipL' and b!='hipR' and a!='shL' else '#d9822b' if a[-1]=='R' else '#222'
        if (a,b) in (('shL','shR'),('hipL','hipR')): c='#222'
        g.line([f(a),f(b)],fill=c,width=4)
    x,y=f('head');g.ellipse([x-9,y-9,x+9,y+9],fill='#444');x,y=f('nose');g.ellipse([x-3,y-3,x+3,y+3],fill='#d00')
    if down:
        for s,k in zip(down,'LR'):
            if s:x,_=f('toe'+k);g.ellipse([x-4,oy+2,x+4,oy+8],fill='#1769b5' if k=='L' else '#d9822b')
for i,a in enumerate(A):
    ox=i*W+W/2
    for r,(w,v) in enumerate([('real','side'),('real','front'),('ours','side'),('ours','front')]): man(a[w],ox,(r+1)*H-10+(34 if r>1 else 0),v,a['down'] if w=='ours' else None)
    g.text((i*W+4,H*2+2),f"{a['t']:.2f}s {a['goal']}\n{a['src']}\n{a['p'][0]:.2f},{a['p'][1]:.2f}  left {a['left']*100:.0f}cm",fill='#000',spacing=0)
im.save(sys.argv[2])
