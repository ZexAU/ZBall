#!/usr/bin/env python3
# make-page.py GAME OUT: puts the patched copy of the game (GAME) together as the page "In the game 1" in OUT.
import sys, re, shutil, pathlib
game, out = map(pathlib.Path, sys.argv[1:3]); here = pathlib.Path(__file__).parent
shutil.rmtree(out, ignore_errors=True); (out / 'src').mkdir(parents=True); (out / 'css').mkdir()
files = re.findall(r"'(\w+)'", re.search(r'FILES = \[(.*?)\]', (game / 'src/boot.js').read_text(), re.S).group(1)) 
# the game's files one after the other as they are, in the game's own order: five files to publish instead of 79. The pool of motion stays a file of its own
all_ = [f for f in files if f != 'manpool']
(out / 'src/game.js').write_text('\n'.join(f'// ==== src/{f}.js ====\n' + (game / f'src/{f}.js').read_text() for f in all_))
shutil.copy(game / 'src/manpool.js', out / 'src')
b = (game / 'src/boot.js').read_text(); b = b[:b.index('// All files download in parallel')]
b = re.sub(r"export const FILES = \[.*?\];", '', b, flags=re.S)
(out / 'src/boot.js').write_text(b + '''// game.js holds the game's files one after the other; each is run as a script of its own, in order, because some of them ask at load whether a later one is there yet
const text = async u => (await fetch(new URL(u, import.meta.url))).text();
const parts = (await text('./game.js')).split(/^(?=\\/\\/ ==== src\\/\\w+\\.js ====$)/m), pool = await text('./manpool.js');
for (const p of parts) { if (p.startsWith('// ==== src/man.js')) run(pool); run(p); }
function run(t) { const s = document.createElement('script'); s.textContent = t; document.body.appendChild(s); }
''')
shutil.copy(game / 'css/style.css', out / 'css'); shutil.copy(here / 'page/start.js', out / 'start.js')
h = (game / 'index.html').read_text()
h = re.sub(r'<title>.*?</title>', '<title>In the game 1</title>\n<meta name="claude:search" content="A trial build of a 3D basketball game: one man alone on a court, no ball. Steer him with a gamepad or the keyboard and feel how he starts, turns and stops. Two buttons switch between the new recorded-motion man and the man of today.">', h, count=1, flags=re.S)
h = re.sub(r'\n<link rel="(?:canonical|manifest|icon)"[^>]*>', '', h)
bar = '''<div id="in1"><button data-m="1" aria-pressed="true">New man</button><button data-m="0" aria-pressed="false">Today's man</button>
<small>Left stick or WASD to move, Space or Triangle to jump. Motion: CMU Graphics Lab Motion Capture Database; ACCAD, Ohio State University (CC BY 3.0).</small></div>
<style>#in1{position:fixed;left:12px;bottom:12px;z-index:50;max-width:min(420px,calc(100vw - 24px));font:14px/1.4 system-ui,sans-serif;color:#fff}
#in1 button{min-height:44px;padding:0 16px;margin:0 8px 8px 0;font:600 16px system-ui,sans-serif;color:#fff;background:#1c2430;border:2px solid #5b6675;border-radius:8px;cursor:pointer}
#in1 button[aria-pressed=true]{background:#fff;color:#111;border-color:#fff}#in1 button:focus-visible{outline:3px solid #6cf}
#in1 small{display:block;font-size:13px;text-shadow:0 1px 3px #000}</style>
<script>window.__noTitle = true;
{ const go = () => { if (!window.__ready) return setTimeout(go, 50); const s = document.createElement('script'); s.src = 'start.js'; document.body.appendChild(s); }; go(); }</script>
'''
i = h.index('<script type="importmap">'); h = h[:i] + bar + h[i:]
(out / 'index.html').write_text(h)
print(len(list(out.rglob('*.*'))), 'files', sum(f.stat().st_size for f in out.rglob('*.*')) // 1024, 'KB')
