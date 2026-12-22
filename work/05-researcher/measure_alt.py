"""how long one footfall is down by a stricter and by a looser rule"""
def alt(c, st):
    o = []
    for k in ('strict', 'loose'):
        b = [(min(e, st['i1']) - max(a, st['i0']), e - a) for s, a, e in c.m[k] if s == st['s'] and min(e, st['i1']) > max(a, st['i0'])]; o.append('%.2f' % (max(b)[1] / 120) if b else '-')
    return ' to '.join(o)
