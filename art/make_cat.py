# Tommy (Marie's own tabby, drawn from photos she sent) and Vesalius (Petunia's black cat).
# 8-frame walk both ways, asleep and awake by the fire. Same flat, outlined look as Petunia's ghosts.
import math, os, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'channel', 'images')
TOMMY = dict(name='cat', base='#9a8464', dark='#2c2118', white='#f7f2e7', line='#17100b', far='#74624a', eye='#a8bd62', ring='#d3c19a', nose='#b9624c', inner='#d9ab98', light='#b9ab90', tabby=True)
VES = dict(name='ves', base='#232028', dark='#151318', white='#2e2a34', line='#5b5364', far='#18161b', eye='#efbf3a', ring=None, nose='#4a3a42', inner='#5d434c', light='#232028', tabby=False)
P = TOMMY; LEFT = False

def limb(pts, w, far):
    (x0, y0), (kx, ky), (x1, y1) = pts; c = P['far'] if far else P['base']
    d = f'M{x0:.1f} {y0:.1f} Q{kx:.1f} {ky:.1f} {x1:.1f} {y1:.1f}'
    s = f'<path d="{d}" fill="none" stroke="{P["line"]}" stroke-width="{w+6}" stroke-linecap="round"/><ellipse cx="{x1+5:.1f}" cy="{y1+w*.12:.1f}" rx="{w*.84:.1f}" ry="{w*.54:.1f}" fill="{P["white"]}" stroke="{P["line"]}" stroke-width="3"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
    at = lambda t: ((1-t)**2*x0+2*t*(1-t)*kx+t*t*x1, (1-t)**2*y0+2*t*(1-t)*ky+t*t*y1)
    if P['tabby']:
        for t in (.42, .62, .80):                                  # bands down the leg
            (x, y), (x2, y2) = at(t), at(t+.02); n = math.hypot(x2-x, y2-y) or 1; nx, ny = -(y2-y)/n*w*.46, (x2-x)/n*w*.46
            s += f'<path d="M{x-nx:.1f} {y-ny:.1f} L{x+nx*.5:.1f} {y+ny*.5+1:.1f}" stroke="{P["dark"]}" stroke-width="4.4" stroke-linecap="round"/>'
        x, y = at(.97); s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{w*.5:.1f}" fill="{P["white"]}"/>'   # mitts
    return s + f'<ellipse cx="{x1+5:.1f}" cy="{y1+w*.12:.1f}" rx="{w*.84-1.5:.1f}" ry="{w*.54-1.5:.1f}" fill="{P["white"]}"/>'

def head(cx, cy, tilt=0, eyes='open', ear=0):
    p = P; b = -1 if LEFT else 1                                   # his blaze stays on his own left, whichever way he walks
    if eyes == 'shut': e = f'<path d="M-18 0q7 6 14 0M7 0q7 6 14 0" fill="none" stroke="{p["line"] if p["tabby"] else "#8a8094"}" stroke-width="3" stroke-linecap="round"/>'
    else: e = ''.join(f'<ellipse cx="{x}" cy="-1" rx="7.4" ry="7.8" fill="{p["eye"]}" stroke="#120c08" stroke-width="2.4"/><ellipse cx="{x}" cy="-1" rx="4" ry="6.4" fill="#120c08"/><circle cx="{x+1.6}" cy="-4" r="1.7" fill="#fff"/>' for x in (-12, 14))
    rings = ''.join(f'<ellipse cx="{x}" cy="0" rx="11.5" ry="11" fill="{p["ring"]}"/>' for x in (-12, 14)) if p['ring'] else ''
    marks = f'''<path d="M-15 -28 L-11 -15 L-5 -25 L1 -14 L7 -25 L13 -15 L17 -28" fill="none" stroke="{p['dark']}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M-33 -1 L-21 1 M-32 9 L-22 10 M35 -1 L23 1 M34 9 L24 10" stroke="{p['dark']}" stroke-width="3.6" stroke-linecap="round"/>''' if p['tabby'] else ''
    muzzle = f'''<path d="M-17 15 C-16 6 -6 7 -2 8 L4 8 C10 7 18 6 19 15 C19 23 10 26 1 26 C-8 26 -17 23 -17 15Z" fill="{p['white']}"/>''' + (f'<path d="M{1+b*1} 10 C{1+b*2} 3 {1+b*3} -5 {1+b*5} -10 C{1+b*8} -3 {1+b*10} 4 {1+b*15} 11 Z" fill="{p["white"]}"/>' if p['tabby'] else '')
    w = '#ffffff'
    return f'''<g transform="translate({cx:.1f} {cy:.1f}) rotate({tilt})">
 <g stroke="{p['line']}" stroke-width="3" stroke-linejoin="round"><path d="M-30 -9 L-29 -46 L-6 -27 Z" fill="{p['base']}"/><path d="M8 -28 L30 {-47+ear} L32 -9 Z" fill="{p['base']}"/>
 <path d="M-33 2 C-34 -20 -19 -30 1 -30 C21 -30 36 -20 35 2 C34 19 19 27 1 27 C-17 27 -32 19 -33 2 Z" fill="{p['base']}"/></g>
 <path d="M-25 -18 L-25 -36 L-13 -26 Z M15 -27 L26 {-37+ear} L27 -18 Z" fill="{p['inner']}"/>{marks}{rings}{muzzle}{e}
 <path d="M-4 8 h10 l-5 6 z" fill="{p['nose']}" stroke="{'#17100b' if p['tabby'] else p['line']}" stroke-width="1.5" stroke-linejoin="round"/><path d="M1 14 v3 M1 17 q-5 5 -9 1 M1 17 q5 5 9 1" fill="none" stroke="{'#17100b' if p['tabby'] else '#8a8094'}" stroke-width="2" stroke-linecap="round"/>
 <path d="M-14 13 L-43 6 M-14 16 L-43 17 M-13 19 L-39 27 M16 13 L45 6 M16 16 L45 17 M15 19 L41 27" stroke="{w}" stroke-width="1.5" opacity="{.95 if p['tabby'] else .6}"/></g>'''

def tail(pts, w=16):
    d = 'M%.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f' % tuple(v for p in pts for v in p)
    def at(t):
        a, b, c, e = pts; u = 1-t
        return tuple(u**3*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t**3*e[i] for i in (0, 1))
    s = f'<path d="{d}" fill="none" stroke="{P["line"]}" stroke-width="{w+6}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{P["base"]}" stroke-width="{w}" stroke-linecap="round"/>'
    if not P['tabby']: return s
    def seg(a, b, c):                                              # wide raccoon rings, black at the tip
        q = [at(a+(b-a)*i/6) for i in range(7)]; return f'<path d="M{" L".join("%.1f %.1f" % v for v in q)}" fill="none" stroke="{c}" stroke-width="{w}"/>'
    s += seg(.42, .94, P['light']) + ''.join(seg(a, a+.085, P['dark']) for a in (.22, .40, .57, .73))
    x, y = at(.94); return s + seg(.87, 1, P['dark']) + f'<circle cx="{at(1)[0]:.1f}" cy="{at(1)[1]:.1f}" r="{w*.5:.1f}" fill="{P["dark"]}"/>'

def coat(spine, bars, spots, bib, patch):
    if not P['tabby']: return ''
    s = f'<path d="{spine}" fill="none" stroke="{P["dark"]}" stroke-width="8" stroke-linecap="round" opacity=".92"/>'
    s += ''.join(f'<path d="M{x} {y:.1f} q-6 {h*.5:.0f} -1 {h}" fill="none" stroke="{P["dark"]}" stroke-width="6" stroke-linecap="round"/>' for x, y, h in bars)
    s += ''.join(f'<ellipse cx="{x}" cy="{y:.1f}" rx="{3.4+(i*7%3)*.5:.1f}" ry="{5.2+(i*5%4)*.9:.1f}" transform="rotate({14+(i*11%5)*5} {x+(i*3%4)-1.5} {y:.1f})" fill="{P["dark"]}" opacity=".9"/>' for i, (x, y) in enumerate(spots))
    return s + f'<path d="{bib}" fill="{P["white"]}"/>' + ('' if LEFT else f'<ellipse cx="{patch[0]}" cy="{patch[1]:.1f}" rx="9" ry="6.5" transform="rotate(38 {patch[0]} {patch[1]:.1f})" fill="#bd8442"/>')   # the ginger patch is behind his right ear only

G = 186
def walk(k, n=8, head_at=None):
    p = k/n
    def foot(ph, hx, hy, back, far):
        t = (p+ph) % 1; reach = 27
        if t < .6: fx, fy = hx+reach-(t/.6)*2*reach, G
        else: u = (t-.6)/.4; fx, fy = hx-reach+u*2*reach, G-math.sin(u*math.pi)*17
        return limb([(hx, hy), ((hx+fx)/2+(-13 if back else 9), (hy+fy)/2), (fx, fy-5)], 15 if far else 17, far)
    b = math.sin(4*math.pi*p)*2; sway = math.sin(2*math.pi*p)
    body = f'<path d="M62 {104+b:.1f} C60 {76+b:.1f} 84 {68+b:.1f} 110 {72+b:.1f} C150 {77+b:.1f} 176 {64+b:.1f} 206 {66+b:.1f} C234 {69+b:.1f} 236 {112+b:.1f} 216 {127+b:.1f} C186 {143+b:.1f} 108 {147+b:.1f} 82 {136+b:.1f} C66 {129+b:.1f} 62 {118+b:.1f} 62 {104+b:.1f} Z" fill="{P["base"]}" stroke="{P["line"]}" stroke-width="3"/>'
    body += coat(f'M76 {77+b:.1f} C92 {72+b:.1f} 150 {80+b:.1f} 206 {70+b:.1f}', [(150, 84+b, 36), (166, 83+b, 38), (182, 80+b, 38), (198, 77+b, 34)], [(84, 92+b), (98, 90+b), (112, 92+b), (127, 92+b), (90, 106+b), (105, 106+b), (121, 107+b), (136, 105+b), (99, 121+b), (116, 122+b), (133, 121+b)], f'M214 {92+b:.1f} C232 {96+b:.1f} 230 {116+b:.1f} 212 {127+b:.1f} C203 {121+b:.1f} 205 {101+b:.1f} 214 {92+b:.1f}Z', (209, 80+b))
    t = tail([(70, 90+b), (34, 84+b), (38-sway*7, 42), (16-sway*13, 24+abs(sway)*3)])
    return foot(.5, 92, 118, True, True) + foot(.25, 200, 116, False, True) + t + body + foot(0, 86, 116, True, False) + foot(.75, 192, 116, False, False) + (head(240, 62+b*.7, sway*2) if not head_at else f'<path d="M214 92 Q236 104 {head_at[0]-6} {head_at[1]}" stroke="{P["line"]}" stroke-width="50" fill="none" stroke-linecap="round"/><path d="M206 92 Q234 104 {head_at[0]-6} {head_at[1]}" stroke="{P["base"]}" stroke-width="44" fill="none" stroke-linecap="round"/>' + head(*head_at))

def lying(k, awake=False):
    br = (0, 1.6, 2.6, 1.4)[k]; lift = (0, 5, 13, 4)[k]
    body = f'<path d="M36 126 C26 {92-br:.1f} 52 {58-br*2:.1f} 104 {56-br*2:.1f} C150 {55-br*2:.1f} 196 {70-br:.1f} 212 104 C218 124 206 138 190 139 L64 139 C48 139 40 136 36 126 Z" fill="{P["base"]}" stroke="{P["line"]}" stroke-width="3"/>'
    y = -br*1.8
    body += coat(f'M58 {78+y:.1f} C80 {58+y:.1f} 150 {56+y:.1f} 190 {80+y:.1f}', [(142, 70+y, 42), (158, 74+y, 42), (174, 80+y, 38), (189, 89+y, 32)], [(76, 82+y), (92, 76+y), (108, 75+y), (124, 77+y), (114, 92+y), (128, 94+y), (118, 109+y), (131, 112+y), (116, 126)], 'M196 112 C210 104 224 112 222 126 L206 137 C196 132 192 120 196 112Z', (199, 99+y))
    hs = f'<path d="M58 110 q10 -6 20 -1 M54 121 q14 -6 28 0" fill="none" stroke="{P["dark"]}" stroke-width="5" stroke-linecap="round"/>' if P['tabby'] else ''
    haunch = f'<path d="M44 138 C36 110 58 92 82 98 C106 104 108 130 96 138 Z" fill="{P["base"]}" stroke="{P["line"]}" stroke-width="3"/>{hs}<ellipse cx="96" cy="137" rx="19" ry="8" fill="{P["white"]}" stroke="{P["line"]}" stroke-width="3"/>'
    paws = (f'<path d="M196 112 C214 112 236 118 252 136 L204 138 Z" fill="{P["white"]}" stroke="{P["line"]}" stroke-width="3" stroke-linejoin="round"/>' if awake else '') + ''.join(f'<ellipse cx="{x}" cy="{yy}" rx="{r}" ry="8.3" fill="{P["white"]}" stroke="{P["line"]}" stroke-width="3"/>' for x, yy, r in ((216, 137, 23), (250, 138, 21)))
    t = tail([(44, 126), (10, 120), (8, 96-lift), (22+lift, 82-lift)], 15) if awake else tail([(44, 126), (14, 128), (16, 146), (66, 145-lift*.2)], 15)
    hd = head(236, 84, 2, 'open', 3 if k == 2 else 0) if awake else head(238, 110+br*.4, 7, 'shut')
    return (t if awake else '') + body + haunch + (hd + paws if awake else paws + hd) + ('' if awake else t)

def eating(k):
    """0: nose in the dish, 1: chewing it over"""
    body = walk(2, head_at=(246, 150 if k == 0 else 120, 12 if k == 0 else 4, 'shut' if k == 0 else 'open'))
    return body
DISH = '''<svg xmlns="http://www.w3.org/2000/svg" width="150" height="66"><ellipse cx="75" cy="22" rx="52" ry="13" fill="#6b3a24" stroke="#17100b" stroke-width="3"/><g fill="#8a5233"><circle cx="52" cy="17" r="8"/><circle cx="70" cy="13" r="9"/><circle cx="90" cy="15" r="9"/><circle cx="104" cy="20" r="7"/></g>
<path d="M16 24 C30 38 120 38 134 24 L144 54 Q75 74 6 54 Z" fill="#8fa9c9" stroke="#17100b" stroke-width="3" stroke-linejoin="round"/><text x="75" y="54" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="19" fill="#22304a">TOMMY</text></svg>'''

def svg(body, w, h, flip): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="-14 0 {w} {h}"><g{f" transform={chr(34)}translate({w-28} 0) scale(-1 1){chr(34)}" if flip else ""}>{body}</g></svg>'
if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(); L = []
        def shot(fn, k, name, h, flip, *a):
            global LEFT
            LEFT = flip; pg.set_viewport_size({'width': 312, 'height': h}); pg.set_content(f'<body style="margin:0">{svg(fn(k, *a), 312, h, flip)}</body>')
            im = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); im.quantize(128).save(f'{OUT}/{name}.png', optimize=True); return im
        for c in (TOMMY, VES):
            P = c; n = c['name']
            for k in range(8):
                r = shot(walk, k, f'{n}_r{k}', 200, False); l = shot(walk, k, f'{n}_l{k}', 200, True)
                if k in (0, 2): L += [r, l]
            lie = c is VES                                         # Vesalius lies facing Tommy
            for k in range(4):
                s = shot(lying, k, f'{n}_sleep{k}', 156, lie); u = shot(lying, k, f'{n}_up{k}', 156, lie, True)
                if k in (0, 2): L += [s, u]
        P = TOMMY
        for k in (0, 1): L.append(shot(eating, k, f'cat_eat{k}', 200, True))
        pg.set_viewport_size({'width': 150, 'height': 66}); pg.set_content(f'<body style="margin:0">{DISH}</body>')
        d = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); d.quantize(64).save(f'{OUT}/dish.png', optimize=True); L.append(d)
        b.close()
    S = Image.new('RGB', (312*4, 1000), (58, 34, 24))
    for i, im in enumerate(L): S.paste(im, ((i % 4)*312, (i//4)*200), im)
    S.save('/tmp/cat.png')
