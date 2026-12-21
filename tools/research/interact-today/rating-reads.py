# rating-reads.py: every line of the game's src/ that reads a rating key (the build keys of src/ratings.js and the
# defending half of a kit, src/rules.js DEF_KEYS), grouped by file. Bookkeeping files (menus, panel, pricing, presets,
# stats record, kit copying) are listed apart from play.
# usage: python3 -I rating-reads.py <game folder>
import os, re, sys
root = sys.argv[1]
KEYS = ['rateThree', 'rateMid', 'rateFree', 'rateClose', 'rateDunk', 'rateHandle', 'rateBlock', 'ratePerim', 'rateRebound',
        'rateStrength', 'plHeight', 'plWingspan', 'plWeight', 'sprintSpeed', 'jogSpeed', 'accel', 'decel', 'jumpSpeed',
        'defHeight', 'defWingspan', 'defWeight', 'defStrength', 'defVertical', 'defBlock', 'defPerim', 'defRebound']
BOOK = {'menu.js', 'panel.js', 'tuning.js', 'ratings.js', 'gallery.js', 'menuplay.js', 'stats.js', 'statsdash.js', 'animview.js', 'buglog.js', 'bugstate.js', 'net.js', 'live.js', 'limits.js'}
src = os.path.join(root, 'src')
for k in KEYS:
    pat = re.compile(r'(?<![A-Za-z0-9_])' + k + r'(?![A-Za-z0-9_])')
    play, book = [], []
    for f in sorted(os.listdir(src)):
        if not f.endswith('.js'): continue
        for i, line in enumerate(open(os.path.join(src, f), encoding='utf-8'), 1):
            code = line.split('//')[0] if not line.lstrip().startswith('//') else ''
            if pat.search(code): (book if f in BOOK else play).append(f'{f}:{i}')
    print(f'{k}: play {len(play)}: ' + ' '.join(play))
    print(f'{" " * len(k)}  bookkeeping {len(book)}: ' + ' '.join(sorted(set(x.split(":")[0] for x in book))))
