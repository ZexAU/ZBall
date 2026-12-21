# How many possessions a second the fast court plays on this machine (M119). tools\court-bench.cmd runs it on CJ's card.
#   python bench.py [--device cuda] [--games 16384] [--seconds 60] [--runs 3] [--out folder]
# Players by the dice (court.py Random). A possession is counted as the real game counts it: when the ball changes sides.
import argparse, datetime, os, platform, sys, time, torch
from court import Court, Random, DT
NIGHT = 5295 * 84.2 / (7.2 * 3600)          # last night's run: 5,295 games of about 84 possessions in 7.2 hours, 17 a second
a = argparse.ArgumentParser(); a.add_argument('--device'); a.add_argument('--games', type=int); a.add_argument('--seconds', type=float, default=60); a.add_argument('--runs', type=int, default=3); a.add_argument('--out'); a = a.parse_args()
dev = a.device or ('cuda' if torch.cuda.is_available() else 'cpu'); cuda = dev.startswith('cuda'); done = torch.cuda.synchronize if cuda else (lambda: None)
name = torch.cuda.get_device_name() if cuda else f'{platform.processor() or "CPU"}, {torch.get_num_threads()} threads'
if not cuda and not a.device: print('No graphics card that PyTorch can use was found: this is the plain processor.')

def play(games, seconds, seed):
    c = Court(games, dev, seed); pl = Random(c); eyes = c.see
    for _ in range(50): c.step(*pl.act(eyes()))             # under way first
    done(); n0 = c.possN.sum().item(); t0 = time.perf_counter(); k = 0
    while time.perf_counter() - t0 < seconds:
        for _ in range(20): c.step(*pl.act(eyes())); k += 1
        done()
    t = time.perf_counter() - t0; n = c.possN.sum().item() - n0
    return n / t, k * games * DT / t, k * games * DT / max(n, 1), k / t

games = a.games
if not games:                                                # the number of games at once that suits the machine: a few seconds each
    best = 0
    for g in ((4096, 16384, 65536) if cuda else (256, 1024)):
        try: r = play(g, 3, 1)[0]
        except torch.cuda.OutOfMemoryError: break
        print(f'  trying {g:,} games at once: {r:,.0f} possessions a second', flush=True)
        if r > best: best, games = r, g
        if cuda: torch.cuda.empty_cache()
print(f'{name}, {games:,} games at once. {a.runs} runs of {a.seconds:.0f} s.', flush=True); R = []
for i in range(a.runs):
    r = play(games, a.seconds, i + 2); R.append(r); print(f'  run {i + 1}: {r[0]:,.0f} possessions a second ({r[2]:.1f} s each on the court; {r[1]:,.0f} court seconds a second; {r[3]:.0f} steps a second)', flush=True)
low = min(R); line = f'{low[0]:,.0f} possessions a second, the lowest of {a.runs}: {low[0] / NIGHT:,.0f} times last night ({NIGHT:.0f} a second). {name}, {games:,} games at once, PyTorch {torch.__version__}'
print('\n' + line)
if a.out:
    os.makedirs(a.out, exist_ok=True); f = os.path.join(a.out, 'bench.txt'); open(f, 'a', encoding='utf8').write(f'{datetime.datetime.now():%Y-%m-%d %H:%M}  {line}; runs {", ".join(f"{r[0]:,.0f}" for r in R)}; court seconds a second {low[1]:,.0f}\n'); print('Written to', os.path.abspath(f))
