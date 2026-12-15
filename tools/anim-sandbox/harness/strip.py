"""python3 strip.py <html> <outprefix> <title> t0 t1 step cols"""
import sys, json, subprocess, base64, io
from PIL import Image, ImageDraw, ImageFont
html, pre, title = sys.argv[1:4]; t0, t1, st = map(float, sys.argv[4:7]); cols = int(sys.argv[7])
times = [round(t0 + i * st, 3) for i in range(int(round((t1 - t0) / st)) + 1)]
W, H = 400, 380
js = open('./capture.js').read()
arg = json.dumps({'w': W, 'h': H, 'times': times})
r = subprocess.run(['python3', './run.py', html, 'eval', f'()=>({js})({arg})'], capture_output=True, text=True)
d = json.loads(r.stdout); assert not d['errors'], d['errors']
frames = d['res']
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
PH = {'brake': 'braking', 'pre': 'braking step', 'pen': 'penultimate step', 'plant': 'plant', 'drive': 'drive', 'exit': 'step out', 'run': 'running'}
for view in ['side', 'top']:
    rows = (len(frames) + cols - 1) // cols
    img = Image.new('RGB', (cols * W, 40 + rows * (H + 46)), 'white'); dr = ImageDraw.Draw(img)
    dr.text((10, 10), f'{title} — {view} view, camera following him. Facing +90° = the way he was running, −90° = back the way he goes out.', fill='black', font=FB)
    for i, fr in enumerate(frames):
        x, y = (i % cols) * W, 40 + (i // cols) * (H + 46)
        im = Image.open(io.BytesIO(base64.b64decode(fr['img'][view].split(',')[1])))
        img.paste(im, (x, y + 46))
        dr.text((x + 6, y + 4), f"t = {fr['t']:.{2 if st<.1 else 1}f} s   {PH.get(fr['ph'], fr['ph'])}", fill='black', font=FB)
        dr.text((x + 6, y + 25), f"{fr['v']} m/s {fr['dir']}   L {fr['feet'][0]}, R {fr['feet'][1]}   facing {fr['face']}°", fill='#333', font=F)
    img.save(f'{pre}_{view}.jpg', quality=85)
print('frames', len(frames))
