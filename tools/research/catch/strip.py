#!/usr/bin/env python3
# strip.py (brief H1): the same catch in A, B and C as floor drawings.   python3 strip.py OUT.png TITLE t_catch catcher half_width NAME=film.json ...
import sys, json, math
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
out, title, tc, who, R = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], float(sys.argv[5]); rows = [a.split('=') for a in sys.argv[6:]]
AT = [-.15, 0, .1, .2, .3, .4, .55, .75, 1.0]
fig, ax = plt.subplots(len(rows), len(AT), figsize=(2.05 * len(AT), 2.35 * len(rows) + .5), squeeze=False)
for r, (name, f) in enumerate(rows):
    g = json.loads(open(f).readline()); F = g['frames']; near = lambda t: min(F, key=lambda q: abs(q['t'] - t)); c0 = next(m for m in near(tc)['men'] if m[0] == who)
    for c, dt in enumerate(AT):
        a = ax[r][c]; q = near(tc + dt); me = next(m for m in q['men'] if m[0] == who); cx, cz = c0[1], c0[2]
        if r == 0: a.set_title(f'{dt:+.2f} s' if dt else 'the catch', fontsize=10)
        a.set_facecolor('#f4efe6'); a.add_patch(plt.Rectangle((-14, -7.5), 28, 15, fill=False, ec='#8a7f70', lw=1.4))
        for s in (-1, 1): a.add_patch(plt.Circle((s * 12.425, 0), .23, fill=False, ec='#c2410c', lw=1.6)); a.add_patch(plt.Circle((s * 12.425, 0), 6.75, fill=False, ec='#cfc6b8', lw=.8))
        for m in q['men']:
            tr = [next(n for n in z['men'] if n[0] == m[0]) for z in F if q['t'] - .3 <= z['t'] <= q['t']]
            col = '#2563eb' if m[0].startswith('home') else '#dc2626'
            a.plot([t[1] for t in tr], [t[2] for t in tr], color=col, lw=1.4, alpha=.45)
            a.add_patch(plt.Circle((m[1], m[2]), .3, fc=col, ec='black' if m[0] == q['on'] else 'white', lw=2.6 if m[0] == q['on'] else .6, zorder=3)); a.plot([m[1], m[1] + .55 * math.sin(m[3])], [m[2], m[2] + .55 * math.cos(m[3])], color='black', lw=1, zorder=4)
            if abs(m[1] - cx) < R and abs(m[2] - cz) < R: a.text(m[1], m[2], m[0][-1], color='white', ha='center', va='center', fontsize=7, zorder=5, clip_on=True)
        br = [z['b'] for z in F if q['t'] - .3 <= z['t'] <= q['t']]; a.plot([b[0] for b in br], [b[2] for b in br], color='#ea580c', lw=1, ls=':', zorder=5)
        a.add_patch(plt.Circle((q['b'][0], q['b'][2]), .17, fc='#f97316', ec='black', lw=.8, zorder=6))
        say = 'loose or in the air' if not q['on'] else ('%s %s has it' % ('Blue' if q['on'][:4] == 'home' else 'Red', q['on'][-1])) + (', waits' if q['wait'] else '') + (', dribble' if q['st'] == 'dribble' else '') + (', lets go' if q['pend'] else '')
        a.set_xlabel(say, fontsize=7); a.set_xlim(cx - R, cx + R); a.set_ylim(cz + R, cz - R); a.set_aspect('equal'); a.set_xticks([]); a.set_yticks([])
    ax[r][0].set_ylabel(name, fontsize=11, fontweight='bold')
fig.suptitle(title, fontsize=11); fig.tight_layout(); fig.savefig(out, dpi=85)
