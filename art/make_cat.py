# The tabby: 8-frame walk (both directions), asleep and awake by the fire. Drawn from scratch to sit with Petunia's ghosts.
import math, os, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'channel', 'images')
BASE, DARK, CREAM, LINE, FAR = '#cf9450', '#80491f', '#f4e2bf', '#2a1a10', '#a8713a'

def limb(pts, w, fill, paw=True):
    (x0, y0), (kx, ky), (x1, y1) = pts
    d = f'M{x0:.1f} {y0:.1f} Q{kx:.1f} {ky:.1f} {x1:.1f} {y1:.1f}'
    s = f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="{w+6}" stroke-linecap="round"/>'
    if paw: s += f'<ellipse cx="{x1+5:.1f}" cy="{y1+w*.12:.1f}" rx="{w*.82:.1f}" ry="{w*.52:.1f}" fill="{CREAM}" stroke="{LINE}" stroke-width="3"/>'
    return s + f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{w}" stroke-linecap="round"/>' + (f'<ellipse cx="{x1+5:.1f}" cy="{y1+w*.12:.1f}" rx="{w*.82-1.5:.1f}" ry="{w*.52-1.5:.1f}" fill="{CREAM}"/>' if paw else '')

def head(cx, cy, tilt=0, eyes='open', ear=0):
    e = {'open': '<ellipse cx="-11" cy="-1" rx="4.6" ry="6.6" fill="#1b1512"/><ellipse cx="13" cy="-1" rx="4.6" ry="6.6" fill="#1b1512"/><circle cx="-9.6" cy="-3.6" r="1.5" fill="#fff"/><circle cx="14.4" cy="-3.6" r="1.5" fill="#fff"/>',
         'shut': '<path d="M-17 0q6 5 12 0M7 0q6 5 12 0" fill="none" stroke="#1b1512" stroke-width="2.6" stroke-linecap="round"/>'}[eyes]
    return f'''<g transform="translate({cx:.1f} {cy:.1f}) rotate({tilt})">
 <g stroke="{LINE}" stroke-width="3" stroke-linejoin="round"><path d="M-29 -10 L-27 -43 L-6 -27 Z" fill="{BASE}"/><path d="M8 -28 L27 {-44+ear} L31 -10 Z" fill="{BASE}"/>
 <path d="M-33 2 C-34 -20 -19 -30 1 -30 C21 -30 36 -20 35 2 C34 19 19 27 1 27 C-17 27 -32 19 -33 2 Z" fill="{BASE}"/></g>
 <path d="M-23 -19 L-23 -33 L-13 -26 Z M14 -27 L24 {-34+ear} L26 -19 Z" fill="#e7a98f"/>
 <path d="M-8 -28 L-5 -15 M1 -29 L1 -13 M10 -28 L7 -15" stroke="{DARK}" stroke-width="4" stroke-linecap="round"/>
 <path d="M-31 2 L-20 4 M-29 11 L-19 10 M33 2 L22 4 M31 11 L21 10" stroke="{DARK}" stroke-width="3.4" stroke-linecap="round"/>
 <ellipse cx="1" cy="13" rx="14" ry="10" fill="{CREAM}"/>{e}
 <path d="M-3 7 h8 l-4 5 z" fill="#c9605a" stroke="{LINE}" stroke-width="1.5" stroke-linejoin="round"/><path d="M1 12 v3 M1 15 q-5 5 -9 1 M1 15 q5 5 9 1" fill="none" stroke="{LINE}" stroke-width="2" stroke-linecap="round"/>
 <path d="M-14 11 L-40 6 M-14 14 L-40 16 M16 11 L42 6 M16 14 L42 16" stroke="#f6eddc" stroke-width="1.5" opacity=".85"/></g>'''

def tail(pts, w=15):
    d = 'M%.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f' % tuple(v for p in pts for v in p)
    def at(t):
        a, b, c, e = pts; u = 1-t
        return tuple(u**3*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t**3*e[i] for i in (0, 1))
    s = f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="{w+6}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{BASE}" stroke-width="{w}" stroke-linecap="round"/>'
    for t in (.3, .48, .66, .82):
        x, y = at(t); x2, y2 = at(t+.02); n = math.hypot(x2-x, y2-y) or 1; nx, ny = -(y2-y)/n*w*.42, (x2-x)/n*w*.42
        s += f'<path d="M{x-nx:.1f} {y-ny:.1f} L{x+nx:.1f} {y+ny:.1f}" stroke="{DARK}" stroke-width="5" stroke-linecap="round"/>'
    x, y = at(1); return s + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{w*.46:.1f}" fill="{DARK}"/>'

G = 186                                                     # ground line
def walk(k, n=8):
    p = k/n
    def foot(ph, hx, hy, back, far):
        t = (p+ph) % 1; reach = 27
        if t < .6: fx, fy = hx+reach-(t/.6)*2*reach, G
        else: u = (t-.6)/.4; fx, fy = hx-reach+u*2*reach, G-math.sin(u*math.pi)*17
        kx, ky = (hx+fx)/2+(-13 if back else 9), (hy+fy)/2
        return limb([(hx, hy), (kx, ky), (fx, fy-5)], 17 if not far else 15, FAR if far else BASE)
    bob = math.sin(4*math.pi*p)*2; sway = math.sin(2*math.pi*p)
    body = f'''<path d="M62 {104+bob:.1f} C60 {78+bob:.1f} 84 {70+bob:.1f} 110 {74+bob:.1f} C150 {79+bob:.1f} 176 {66+bob:.1f} 206 {68+bob:.1f} C232 {71+bob:.1f} 234 {112+bob:.1f} 214 {126+bob:.1f} C186 {141+bob:.1f} 108 {145+bob:.1f} 82 {135+bob:.1f} C66 {128+bob:.1f} 62 {118+bob:.1f} 62 {104+bob:.1f} Z" fill="{BASE}" stroke="{LINE}" stroke-width="3"/>
<path d="M96 {138+bob:.1f} C130 {143+bob:.1f} 180 {140+bob:.1f} 208 {126+bob:.1f} C186 {131+bob:.1f} 130 {133+bob:.1f} 96 {138+bob:.1f}Z" fill="{CREAM}"/>''' + ''.join(f'<path d="M{x} {y+bob:.1f} q{-5} 17 {-1} {h}" fill="none" stroke="{DARK}" stroke-width="7" stroke-linecap="round"/>' for x, y, h in ((92, 80, 34), (116, 82, 38), (140, 83, 36), (164, 80, 36), (188, 77, 32)))
    t = tail([(70, 92+bob), (34, 86+bob), (38-sway*7, 42), (16-sway*13, 24+abs(sway)*3)])
    return (foot(.5, 92, 118, True, True) + foot(.25, 200, 116, False, True) + t + body + foot(0, 86, 116, True, False) + foot(.75, 192, 116, False, False) + head(240, 64+bob*.7, sway*2))

def lying(k, awake=False):
    """k 0..3: breathing out and in, the tail tip lifting now and then"""
    br = (0, 1.6, 2.6, 1.4)[k]; lift = (0, 5, 13, 4)[k]
    body = f'''<path d="M36 126 C26 {92-br:.1f} 52 {58-br*2:.1f} 104 {56-br*2:.1f} C150 {55-br*2:.1f} 196 {70-br:.1f} 212 104 C218 124 206 138 190 139 L64 139 C48 139 40 136 36 126 Z" fill="{BASE}" stroke="{LINE}" stroke-width="3"/>''' + ''.join(f'<path d="M{x} {y-br*1.6:.1f} q-7 18 -2 {h}" fill="none" stroke="{DARK}" stroke-width="7" stroke-linecap="round"/>' for x, y, h in ((82, 66, 36), (106, 63, 40), (130, 63, 40), (154, 66, 38), (176, 73, 34)))
    haunch = f'<path d="M44 138 C36 110 58 92 82 98 C106 104 108 130 96 138 Z" fill="{BASE}" stroke="{LINE}" stroke-width="3"/><path d="M58 108 q10 -6 20 -1 M54 119 q14 -6 28 0" fill="none" stroke="{DARK}" stroke-width="5" stroke-linecap="round"/><ellipse cx="96" cy="137" rx="19" ry="8" fill="{CREAM}" stroke="{LINE}" stroke-width="3"/>'
    paws = (f'<path d="M196 112 C214 112 236 118 252 136 L204 138 Z" fill="{BASE}" stroke="{LINE}" stroke-width="3" stroke-linejoin="round"/>' if awake else '') + f'<ellipse cx="216" cy="137" rx="23" ry="8.5" fill="{CREAM}" stroke="{LINE}" stroke-width="3"/><ellipse cx="250" cy="138" rx="21" ry="8" fill="{CREAM}" stroke="{LINE}" stroke-width="3"/>'
    t = tail([(44, 126), (14, 128), (16, 146), (62, 145-lift*.2)], 14) if not awake else tail([(44, 126), (10, 120), (8, 96-lift), (22+lift, 82-lift)], 14)
    hd = head(236, 84, 2, 'open', 0 if k != 2 else 3) if awake else head(238, 110+br*.4, 7, 'shut', 0)
    return (t if awake else '') + body + haunch + (hd + paws if awake else paws + hd) + ('' if awake else t)

def svg(body, w, h, flip=False): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="-14 0 {w} {h}"><g{" transform=%stranslate(%d 0) scale(-1 1)%s" % (chr(34), w-28, chr(34)) if flip else ""}>{body}</g></svg>'
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 312, 'height': 200})
        def shot(s, name, w, h):
            pg.set_viewport_size({'width': w, 'height': h}); pg.set_content(f'<body style="margin:0">{s}</body>')
            im = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); im.quantize(96).save(f'{OUT}/{name}.png', optimize=True); return im
        L = []
        for k in range(8):
            L.append(shot(svg(walk(k), 312, 200), f'cat_r{k}', 312, 200)); shot(svg(walk(k), 312, 200, True), f'cat_l{k}', 312, 200)
        for k in range(4): L.append(shot(svg(lying(k), 312, 156), f'cat_sleep{k}', 312, 156))
        for k in range(4): L.append(shot(svg(lying(k, True), 312, 156), f'cat_up{k}', 312, 156))
        b.close()
    S = Image.new('RGB', (312*4, 800), (58, 34, 24))
    for i, im in enumerate(L): S.paste(im, ((i % 4)*312, (i//4)*200), im)
    S.save('/tmp/cat.png')
