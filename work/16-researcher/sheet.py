"""sheet.py CLIP OUT.jpg GROUP [front] : strips of parts.py's changes, a row each. Side view from his right as he comes in (front: seen from the front). Red = his left, blue = his right. Moments in % of the move."""
import sys, numpy as np; from PIL import Image, ImageDraw; from man import *; import parts
BONES = [('hip', 'knee'), ('knee', 'ankle'), ('ankle', 'heel'), ('heel', 'toe'), ('toe', 'tiptoe'), ('sh', 'elbow'), ('elbow', 'wrist'), ('wrist', 'tip')]; AT = [0, 20, 40, 53, 67, 78, 90, 100, 115]
def draw(D, s, J, i, x0, y0, S=80, front=False, balls=None, ghost=None):
    o = s.J['pelvis'][s.m['halt']] ; ax = -s.l3 if front else s.w3; P = lambda K, k: (x0 + float((K[k][i] - (s.J['pelvis'][i] if front else o)) @ ax) * S, y0 - K[k][i][1] * S)
    for K, cols, wd in ([(ghost, ((190,) * 3,) * 3, 2)] if ghost else []) + [(J, ((30, 80, 200), (210, 40, 40), (0, 0, 0)), 3)]:
        D.line([P(K, k) for k in ('pelvis', 'spine', 'mid', 'neck')], fill=cols[2], width=wd); D.line([P(K, 'hipL'), P(K, 'hipR')], fill=cols[2], width=wd); D.line([P(K, 'shL'), P(K, 'shR')], fill=cols[2], width=wd)
        for q, c in (('R', cols[0]), ('L', cols[1])):
            for a, b in BONES: D.line([P(K, a + q), P(K, b + q)], fill=c, width=wd)
        x, y = P(K, 'head'); r = .115 * S; D.ellipse((x - r, y - r, x + r, y + r), outline=cols[2], width=2); D.line([(x, y), P(K, 'nose')], fill=cols[2], width=2)
    if balls is not None: b = balls[i]; x = x0 + float((b - (s.J['pelvis'][i] if front else o)) @ ax) * S; y = y0 - b[1] * S; r = .12 * S; D.ellipse((x - r, y - r, x + r, y + r), outline=(230, 120, 20), width=3)
def sheet(s, rows, out, front=False, at=AT, ghost=True, balls=None):
    cw, ch = 142, 172; im = Image.new('RGB', (cw * len(at), ch * len(rows)), 'white'); D = ImageDraw.Draw(im); z, l = s.m['zero'], s.m['lift']
    for r, (n, J) in enumerate(rows):
        fl = ch * (r + 1) - 8; D.line((0, fl, im.width, fl), fill=(170,) * 3); 
        for c, p in enumerate(at):
            i = int(round(z + p / 100 * (l - z))); draw(D, s, J, i, cw * c + cw / 2, fl, front=front, ghost=s.J if ghost and r else None, balls=balls[r] if balls else None); D.text((cw * c + 3, ch * r + 14), '%d%%' % p, fill='gray')
        D.text((3, ch * r + 2), n, fill='black')
    im.save(out, quality=84)
if __name__ == '__main__':
    s = Man(sys.argv[1]); g = sys.argv[3]; pick = [('%s: %s' % (a, n), parts.run(s, f)[0]) for a, n, f in parts.T(s) if a.startswith(g) and (len(sys.argv) < 6 or any(k in n for k in sys.argv[5].split('|')))]; sheet(s, [('as recorded', s.J)] + pick, sys.argv[2], front=len(sys.argv) > 4 and sys.argv[4] == 'front')
