"""write_data.py : puts results/05-data.md together from per-clip.txt, measure.txt, stop-feet.txt and the notes typed in here (seen on the strips)."""
import re, os
H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: open(f'{H}/{f}').read().split('\n')
N = {
'127_05': 'Whole body pitches forward, then he creeps on. Arms flail. Sound to 1.45 s for the slowing; the rest shuffles. The file ends as he comes to rest',
'127_19': 'Arms fly up one after the other. The last right foot skids. Stands, then runs on',
'127_20': 'Trunk leans a little back and to the side while braking. One foot ends in front of the other. Runs on afterwards',
'127_18': 'First braking foot skids 10 cm. Ends feet side by side. Runs on afterwards',
'127_17': 'A slower run in. Ends feet side by side. Runs on afterwards (in the usable part)',
'128_07': 'Starts already slowing, under 4 m/s, then runs off. Floor correction added by me',
'102_25': 'Sideways defender, low; ends in a low stance, not upright', '102_24': 'The same to the other side; pushes back after', '102_23': 'The same; right foot skids 22 cm; never still',
'104_56': 'The top speed lies in the first tenth of a second, where the smoothing is weak. Easy stop, stands to the end', '104_57': 'Easy stop, stands to the end', '16_08': 'In use now. Easy stop, file ends soon after',
'143_02': 'Under 4 m/s. Looks to the side at the end', '143_42': 'About one second below 1 m/s in the middle of the turn', '142_14': 'A hurried walk, one foot always down, three turns in a row',
'141_34': 'Turns and then stands; both feet skid 12 to 18 cm', '139_10': 'Stops and wanders about 4 s before going back; hunched, looks at the floor', '38_03': 'Goes round in an arc', '143_04': 'A figure of eight', '139_12': 'Hunched, arc', '139_13': 'Hunched, arc',
'102_28': 'Defender: goes back without turning his body', '16_37': 'Small turn', '16_38': 'Small turn', '16_48': 'Small turn', '16_49': 'Small turn',
'16_51': 'Short braking steps first', '16_52': 'Short braking steps first', '16_42': 'Sharpest path of the running turns; slows to 1.6 m/s', '127_16': 'Turns, then slows; not yet still at the end',
'127_13': 'Side-step, ends in the first direction', '127_14': 'Side-step, ends in the first direction', '102_16': 'Fake first', '102_17': 'Fake first', '102_26': 'Defender zigzag, body does not turn with the path', '102_31': 'Basketball drive', '102_32': 'Basketball drive',
'102_03': 'In use now. One arm swings more than the other, as with a ball', '102_04': 'In use now. The same', '102_33': 'In use now. The same; from standing', '102_02': 'Small turn; the same arms'}
pc = []
for l in rd('per-clip.txt'):
    if not l.strip(): continue
    c = [x.strip() for x in l.strip('| ').split('|')]; b, a = c[11].split(','); f = lambda t, w, e: (e if 'nan' in t else 'he does %s m/s half a second %s' % (t.split()[0], w))
    pc.append('| ' + ' | '.join([c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7], c[8], c[9].replace('; ', ' cm; ') + ' cm', c[10], f(b, 'before', 'the file starts here'), f(a, 'after', 'the file ends here or within 0.25 s'), N.get(c[0], 'Nothing seen')]) + ' |')
m = rd('measure.txt'); i = [k for k, l in enumerate(m) if l.startswith('TURNS')][0]
st = []
for l in m[1:i]:
    if not l.strip(): continue
    c = [x.strip() for x in l.split('|')]; st.append('| ' + ' | '.join([c[0], c[2], c[3], c[4], c[5], c[6], c[9], c[10] + ' cm', c[11], c[13], c[14], c[15] + ' cm']) + ' |')
tu = {}
for l in m[i + 1:]:
    if not l.strip(): continue
    c = [x.strip() for x in l.split('|')]; tu[c[0]] = c
def tr(ids):
    o = []
    for d in ids.split():
        c = tu[d]; o.append('| ' + ' | '.join([c[0], c[1], c[2], c[3], c[4], '; '.join(re.sub(r'^([LR]) (IN|out) ([\d.]+) ([+-]\d+) (\S+) \((.*?)\) (\d+) ([\d.]+)$', lambda g: '%s %s %s: %s°, %s s (%s), %s cm' % (g[1], 'inside' if g[2] == 'IN' else 'outside', g[3], g[4], g[5].replace('>', '+'), g[6], g[7]), s.strip()) for s in c[5].split(';'))]) + ' |')
    return '\n'.join(o)
TH = '| Clip | Seconds | Path turns | Hips turn | m/s in, least, out (real man in) | Each footfall: foot, side of the turn, landing time: share of the turn until the next landing, time down (strict to loose rule), ball of the foot moves |\n|---|---|---|---|---|---|'
sf = []
for l in rd('stop-feet.txt'):
    if l.strip():
        c = l.strip('| ').split('|'); sf.append('| %s | %s |' % (c[0].strip(), c[1].strip()))
T = open(f'{H}/data.tpl').read()
for k, v in dict(PERCLIP='\n'.join(pc), STOPS='\n'.join(st), FEET='\n'.join(sf), TH=TH, BACK=tr('143_42 142_14 142_14b 142_14c 102_28 102_28b 141_34 139_10 38_03 139_12 139_13 143_04 104_33 54_08'),
    C45=tr('127_15 127_11 127_16 127_09 127_10 127_12 16_39 16_40 16_50 16_49 16_48 16_37 16_38 128_02 128_03 127_13 127_14'), C90=tr('16_51 16_52 16_53 16_54 16_41 16_42 16_43 16_44 102_26 102_26b 102_31 102_32'), TIGHT=tr('102_03 102_04 102_33 102_02 102_16 102_17')).items(): T = T.replace('{{%s}}' % k, v)
open(f'{H}/../../results/05-data.md', 'w').write(T)
