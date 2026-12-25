import subprocess,sys,numpy as np
from PIL import Image
f,out,a,n,step,top=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7])
r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
v=np.frombuffer(r,np.uint8).reshape(-1,800,1440,3)
y0,y1=(0,400) if top else (400,800)
rows=[]
for m in range(3):
  rows.append(np.concatenate([v[min(a+i*step,len(v)-1)][y0:y1,m*480+80:m*480+400] for i in range(n)],1))
im=Image.fromarray(np.concatenate(rows,0)); im=im.resize((im.width*5//8,im.height*5//8)); im.save(out)
