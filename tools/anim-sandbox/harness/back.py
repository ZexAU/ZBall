import sys, json, subprocess, base64, io
from PIL import Image, ImageDraw, ImageFont
html, out, title = sys.argv[1:4]
js = r"""async ()=>{const SB=window.SB,C=SB.C,R=SB.renderer,cam=SB.camera;R.setPixelRatio(1);R.setSize(320,420,false);cam.aspect=320/420;cam.updateProjectionMatrix();
 for(const m of SB.markers)m.m.material.opacity=0;SB.startTest('Jog');const res=[];
 for(let k=0;k<120*12;k++){SB.step(1/120);if(SB.perfT<6.1||C.cut)continue;if(res.length>=12)break;if(k%5)continue;
  SB.drawJ(SB.PH.J);const p=C.ppos,f=[Math.sin(C.yaw),Math.cos(C.yaw)];cam.position.set(p.x-f[0]*3.2,1.25,p.z-f[1]*3.2);cam.lookAt(p.x,.75,p.z);
  R.render(SB.scene,cam);res.push(R.domElement.toDataURL('image/jpeg',.85))}return res}"""
r = subprocess.run(['python3','./run.py',html,'eval',js],capture_output=True,text=True)
fr = json.loads(r.stdout)['res']
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
img = Image.new('RGB',(6*320,34+2*420),'white');d=ImageDraw.Draw(img);d.text((8,8),title,fill='black',font=F)
for i,u in enumerate(fr):img.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))),((i%6)*320,34+(i//6)*420))
img.save(out,quality=85);print(len(fr))
