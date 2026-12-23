import json,sys
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1]));R=d['rows'];S=88;cw=112;ch=196;n=len(R[0]['fr']);im=Image.new('RGB',(cw*n,ch*len(R)),'white');D=ImageDraw.Draw(im)
B=[('hip','knee'),('knee','ankle'),('ankle','heel'),('heel','toe'),('toe','tiptoe'),('sh','elbow'),('elbow','wrist'),('wrist','tip')]
for j,r in enumerate(R):
    fl=ch*(j+1)-14
    D.text((4,ch*j+1),r['label'],fill='black')
    for i,f in enumerate(r['fr']):
        J=f['J'];cx=cw*i+cw/2;ax=2 if d['view']=='side' else 0;sg=1 if d['view']=='side' else -1
        X=lambda k:(cx+J[k][ax]*S*sg,fl-J[k][1]*S)
        D.line((cw*i+2,fl,cw*(i+1)-2,fl),fill=(255,150,60) if f['w'] else (170,170,170),width=3 if f['w'] else 1)
        for s,col in (('R',(30,80,200)),('L',(210,40,40))):
            for p,q in B: D.line([X(p+s),X(q+s)],fill=col,width=3)
            if f['d'][0 if s=='L' else 1]: x,y=X('toe'+s);D.ellipse((x-3,fl+4,x+3,fl+10),fill=col)
        D.line([X('pelvis'),X('spine'),X('mid'),X('neck')],fill='black',width=3);D.line([X('hipL'),X('hipR')],fill='black',width=3);D.line([X('shL'),X('shR')],fill='black',width=3)
        x,y=X('head');h=.115*S;D.ellipse((x-h,y-h,x+h,y+h),outline='black',width=2);D.line([(x,y),X('nose')],fill='black',width=2)
        D.text((cw*i+4,ch*j+13),'%.2f'%f['t'],fill='gray');D.text((cw*i+cw-34,ch*j+13),'%.1fm'%f['z'],fill='gray')
im.save(sys.argv[2],quality=85)
