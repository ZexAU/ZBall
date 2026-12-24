import json,sys
from PIL import Image,ImageDraw
D=json.load(open(sys.argv[1]));S=95;W,H=210,215
im=Image.new('RGB',(W*8+90,H*len(D)),'#f4f0e6');d=ImageDraw.Draw(im)
B=[('pelvis','spine'),('spine','mid'),('mid','neck'),('neck','head')]
for r,row in enumerate(D):
    d.text((6,r*H+90),row['name'],fill='black')
    for c,f in enumerate(row['F']):
        J=f['J'];z0=J['pelvis']['z'];P=lambda n:(90+c*W+95+(J[n]['z']-z0)*S,r*H+H-12-J[n]['y']*S)
        d.line((90+c*W,r*H+H-12,90+c*W+W-8,r*H+H-12),fill='#999')
        for s,col in (('L','#e07b39'),('R','#1f4fb0')):
            for a,b in (('sh','elbow'),('elbow','wrist'),('wrist','tip'),('hip','knee'),('knee','ankle'),('ankle','heel'),('heel','toe'),('toe','tiptoe'),('ankle','toe')): d.line(P(a+s)+P(b+s),fill=col,width=4)
        for a,b in B: d.line(P(a)+P(b),fill='#222',width=5)
        x,y=P('head');d.ellipse((x-10,y-10,x+10,y+10),fill='#222')
        if f['b']: x,y=90+c*W+95+(f['b']['z']-z0)*S,r*H+H-12-f['b']['y']*S;d.ellipse((x-11,y-11,x+11,y+11),outline='#c40',width=3)
im.save(sys.argv[2])
