# Tommy and Yin (Marie's own cats, drawn from photos she sent) and Vesalius (Petunia's black cat).
# 8-frame walk both ways, asleep and awake by the fire. Same flat, outlined look as Petunia's ghosts.
import math, os, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'channel', 'images')
TOMMY = dict(name='cat', base='#9a8464', dark='#2c2118', white='#f7f2e7', line='#17100b', far='#74624a', eye='#a8bd62', ring='#d3c19a', nose='#b9624c', inner='#d9ab98', light='#b9ab90', tabby=True)
VES = dict(name='ves', base='#232028', dark='#151318', white='#2e2a34', line='#5b5364', far='#18161b', eye='#efbf3a', ring=None, nose='#4a3a42', inner='#5d434c', light='#232028', tabby=False)
# Yin, also Kitten, also Princess Pretty Paws: a ragdoll
YIN = dict(name='yin', base='#dcc8a8', dark='#35261e', white='#fbf6ea', line='#17100b', far='#b39a78', eye='#8dbbdc', ring=None, nose='#57443f', inner='#b58373', light='#8b6c52', tabby=False, mask='#7b604c', saddle='#a98b69')
P = TOMMY; LEFT = False
inked = lambda: P['name'] != 'ves'

def fluff(a, c, b, h, fill, n=7, lean=0):
    """long fur along the curve a-c-b, pointing outward"""
    at = lambda t: ((1-t)**2*a[0]+2*t*(1-t)*c[0]+t*t*b[0], (1-t)**2*a[1]+2*t*(1-t)*c[1]+t*t*b[1])
    d = 'M%.1f %.1f' % a
    for i in range(n):
        (x0, y0), (x1, y1) = at(i/n), at((i+1)/n); L = math.hypot(x1-x0, y1-y0) or 1; nx, ny = (y1-y0)/L, -(x1-x0)/L
        hh = h*(.75+.25*((i*5) % 3)); mx, my = (x0+x1)/2+nx*hh+(x1-x0)/L*lean, (y0+y1)/2+ny*hh+(y1-y0)/L*lean
        d += f' Q{x0+nx*hh*.6:.1f} {y0+ny*hh*.6:.1f} {mx:.1f} {my:.1f} Q{x1+nx*hh*.35:.1f} {y1+ny*hh*.35:.1f} {x1:.1f} {y1:.1f}'
    return f'<path d="{d}" fill="{fill}" stroke="{P["line"]}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'

def toes(x, y, w): return f'<path d="M{x-w*.1:.1f} {y-w*.08:.1f} q-3 4 -1 {w*.42:.1f} M{x+w*.34:.1f} {y-w*.08:.1f} q-3 4 -1 {w*.38:.1f}" fill="none" stroke="#8a7a68" stroke-width="2" stroke-linecap="round"/>'

def yin_head(cx, cy, tilt, eyes, ear):
    p = P; L = p['line']
    e = f'<path d="M-20 1q8 6 15 0M7 1q7 6 15 0" fill="none" stroke="#d9c4a6" stroke-width="2.6" stroke-linecap="round"/>' if eyes == 'shut' else ''.join(f'<ellipse cx="{x}" cy="-1" rx="8" ry="8" fill="{p["eye"]}" stroke="#120c08" stroke-width="2.4"/><ellipse cx="{x}" cy="-1" rx="4.2" ry="6.2" fill="#120c08"/><circle cx="{x+1.8}" cy="-4" r="1.9" fill="#fff"/>' for x in (-13, 15))
    face = 'M-34 2 C-35 -20 -19 -30 1 -30 C21 -30 37 -20 36 2 C37 12 32 19 24 23 C16 28 8 29 1 29 C-6 29 -14 28 -22 23 C-30 19 -35 12 -34 2 Z'
    return f'''<g transform="translate({cx:.1f} {cy:.1f}) rotate({tilt})"><defs><clipPath id="f"><path d="{face}"/></clipPath></defs>
 <g stroke="{L}" stroke-width="3" stroke-linejoin="round"><path d="M-31 -8 L-33 -47 L-6 -27 Z" fill="{p['dark']}"/><path d="M8 -28 L35 {-48+ear} L33 -8 Z" fill="{p['dark']}"/></g>
 <path d="M-26 -17 L-28 -37 L-13 -26 Z M15 -27 L30 {-38+ear} L28 -17 Z" fill="{p['inner']}"/><path d="M-26 -16 q0 -8 -2 -13 M-22 -19 q1 -7 -1 -11 M28 -16 q0 -8 2 -13 M24 -19 q-1 -7 1 -11" stroke="#e9dcc4" stroke-width="2" fill="none" stroke-linecap="round"/>
 <path d="{face}" fill="{p['mask']}"/><g clip-path="url(#f)">
 <path d="M-15 -34 Q1 -12 19 -34 Z" fill="{p['base']}"/><ellipse cx="-29" cy="4" rx="13" ry="12" fill="{p['dark']}"/><ellipse cx="31" cy="4" rx="13" ry="12" fill="{p['dark']}"/>
 <path d="M-40 32 L-34 17 C-24 20 -22 9 -12 8 L14 8 C24 9 26 20 36 17 L42 32 Z" fill="{p['white']}"/>
 <path d="M-9 -27 L-6 -17 L-2 -26 L2 -18 L5 -27 L10 -17 L12 -27 C9 -14 8 -8 7 -3 C9 4 17 6 14 12 C10 17 5 12 1 18 C-3 12 -8 17 -13 12 C-15 6 -6 4 -5 -3 C-6 -10 -7 -16 -9 -27Z" fill="#1a1210"/></g>
 <path d="{face}" fill="none" stroke="{L}" stroke-width="3"/>{e}
 <path d="M-4 9 h10 l-5 6 z" fill="{p['nose']}"/><path d="M1 17 v3 M1 20 q-5 5 -9 1 M1 20 q5 5 9 1" fill="none" stroke="{L}" stroke-width="2" stroke-linecap="round"/>
 <path d="M-15 15 L-46 8 M-15 18 L-46 20 M-14 21 L-42 31 M17 15 L48 8 M17 18 L48 20 M16 21 L44 31" stroke="#fff" stroke-width="1.5"/></g>'''

def plume(pts, w=44):
    a, b, c, e = pts; at = lambda t: tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*e[i] for i in (0, 1))
    N = 9; Lf, Rt = [], []
    def side(sg):                                                  # locks sweeping toward the tip
        q = []
        for i in range(N+1):
            t = i/N*.93; (x0, y0), (x1, y1) = at(max(0, t-.02)), at(t+.02); L = math.hypot(x1-x0, y1-y0) or 1; tx, ty = (x1-x0)/L, (y1-y0)/L
            x, y = at(t); h = w/2*min(1, .36+t*1.9)*(1 if t < .75 else 1-(t-.75)*1.5)
            base = (x-ty*sg*h*.82, y+tx*sg*h*.82); lock = (x-ty*sg*h*1.3+tx*w*.3, y+tx*sg*h*1.3+ty*w*.3)
            q.append((base, lock))
        return q
    A, B = side(1), side(-1); (x0, y0), (x1, y1) = at(.94), at(1); L = math.hypot(x1-x0, y1-y0) or 1; tip = (x1+(x1-x0)/L*w*.34, y1+(y1-y0)/L*w*.34)
    d = 'M%.1f %.1f' % A[0][0]
    for i in range(N): (b0, l0), (b1, _) = A[i], A[i+1]; d += f' Q{b0[0]:.1f} {b0[1]:.1f} {l0[0]:.1f} {l0[1]:.1f} L{b1[0]:.1f} {b1[1]:.1f}'
    d += ' L%.1f %.1f L%.1f %.1f' % (*tip, *B[N][0])
    for i in range(N, 0, -1): (b1, _), (b0, l0) = B[i], B[i-1]; d += f' L{l0[0]:.1f} {l0[1]:.1f} Q{b0[0]:.1f} {b0[1]:.1f} {b0[0]:.1f} {b0[1]:.1f}'
    d += 'Z'; g = f'pl{abs(hash(d))}'
    hair = ''.join(f'<path d="M{at(t)[0]+o:.1f} {at(t)[1]:.1f} L{at(t+.13)[0]+o*1.5:.1f} {at(t+.13)[1]:.1f}" stroke="{c}" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>' for t, o, c in ((.25, -4, '#c3a785'), (.38, 4, '#c3a785'), (.5, -5, '#9c7d60'), (.62, 4, '#9c7d60'), (.74, -3, '#7d6350')))
    return f'<defs><linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{e[0]:.0f}" y2="{e[1]:.0f}"><stop offset="0" stop-color="{P["saddle"]}"/><stop offset=".5" stop-color="{P["light"]}"/><stop offset="1" stop-color="#3c2b22"/></linearGradient></defs><path d="{d}" fill="url(#{g})" stroke="{P["line"]}" stroke-width="2.8" stroke-linejoin="round"/>{hair}'

def limb(pts, w, far):
    (x0, y0), (kx, ky), (x1, y1) = pts; c = P['far'] if far else P['base']
    d = f'M{x0:.1f} {y0:.1f} Q{kx:.1f} {ky:.1f} {x1:.1f} {y1:.1f}'
    s = f'<path d="{d}" fill="none" stroke="{P["line"]}" stroke-width="{w+6}" stroke-linecap="round"/><ellipse cx="{x1+5:.1f}" cy="{y1+w*.12:.1f}" rx="{w*.84:.1f}" ry="{w*.54:.1f}" fill="{P["white"]}" stroke="{P["line"]}" stroke-width="3"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
    at = lambda t: ((1-t)**2*x0+2*t*(1-t)*kx+t*t*x1, (1-t)**2*y0+2*t*(1-t)*ky+t*t*y1)
    if P['name'] == 'yin':                                        # brown sleeves, long white gloves
        seg = lambda a, b, c, ww: f'<path d="M{" L".join("%.1f %.1f" % at(a+(b-a)*i/6) for i in range(7))}" fill="none" stroke="{c}" stroke-width="{ww}"/>'
        s += seg(.34, .6, P['mask'] if far else P['light'], w) + seg(.58, 1, '#d8cdb9' if far else P['white'], w)
        return s + f'<ellipse cx="{x1+5:.1f}" cy="{y1+w*.12:.1f}" rx="{w*.84-1.5:.1f}" ry="{w*.54-1.5:.1f}" fill="{"#d8cdb9" if far else P["white"]}"/>' + toes(x1+7, y1, w)
    if P['tabby']:
        for t in (.42, .62, .80):                                  # bands down the leg
            (x, y), (x2, y2) = at(t), at(t+.02); n = math.hypot(x2-x, y2-y) or 1; nx, ny = -(y2-y)/n*w*.46, (x2-x)/n*w*.46
            s += f'<path d="M{x-nx:.1f} {y-ny:.1f} L{x+nx*.5:.1f} {y+ny*.5+1:.1f}" stroke="{P["dark"]}" stroke-width="4.4" stroke-linecap="round"/>'
        x, y = at(.97); s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{w*.5:.1f}" fill="{P["white"]}"/>'   # mitts
    return s + f'<ellipse cx="{x1+5:.1f}" cy="{y1+w*.12:.1f}" rx="{w*.84-1.5:.1f}" ry="{w*.54-1.5:.1f}" fill="{P["white"]}"/>'

def head(cx, cy, tilt=0, eyes='open', ear=0):
    if P['name'] == 'yin': return yin_head(cx, cy, tilt, eyes, ear)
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
    if P['name'] == 'yin': return plume(pts)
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
    if P['name'] == 'yin':
        body += f'<path d="M64 {100+b:.1f} C66 {78+b:.1f} 86 {71+b:.1f} 110 {74+b:.1f} C140 {78+b:.1f} 158 {73+b:.1f} 178 {70+b:.1f} C176 {96+b:.1f} 150 {112+b:.1f} 118 {113+b:.1f} C96 {114+b:.1f} 74 {112+b:.1f} 64 {100+b:.1f}Z" fill="{P["saddle"]}"/>' + ''.join(f'<path d="M{x} {y+b:.1f} q-9 3 -15 1" fill="none" stroke="{c}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>' for x, y, c in ((160, 84, '#8b6c52'), (140, 90, '#8b6c52'), (118, 88, '#8b6c52'), (98, 92, '#8b6c52'), (150, 104, '#c9b08c'), (126, 106, '#c9b08c'), (102, 108, '#c9b08c')))
        body += fluff((202, 130+b), (150, 143+b), (92, 136+b), 11, P['base'], 9, 3)
        t = tail([(74, 92+b), (38, 92+b), (44-sway*5, 56), (30-sway*8, 30+abs(sway)*3)])
        ruff = f'<ellipse cx="214" cy="{98+b:.1f}" rx="21" ry="29" fill="{P["white"]}"/>' + fluff((236, 84+b), (244, 122+b), (200, 130+b), 11, P['white'], 6, 3) + f'<path d="M210 {100+b:.1f} q4 10 2 17 M222 {102+b:.1f} q2 9 -1 15" stroke="#d9c8aa" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
        return foot(.5, 92, 118, True, True) + foot(.25, 200, 116, False, True) + t + body + foot(0, 86, 116, True, False) + foot(.75, 192, 116, False, False) + ruff + head(240, 62+b*.7, sway*2)
    return foot(.5, 92, 118, True, True) + foot(.25, 200, 116, False, True) + t + body + foot(0, 86, 116, True, False) + foot(.75, 192, 116, False, False) + (head(240, 62+b*.7, sway*2) if not head_at else f'<path d="M214 92 Q236 104 {head_at[0]-6} {head_at[1]}" stroke="{P["line"]}" stroke-width="50" fill="none" stroke-linecap="round"/><path d="M206 92 Q234 104 {head_at[0]-6} {head_at[1]}" stroke="{P["base"]}" stroke-width="44" fill="none" stroke-linecap="round"/>' + head(*head_at))

def lying(k, awake=False):
    br = (0, 1.6, 2.6, 1.4)[k]; lift = (0, 5, 13, 4)[k]
    body = f'<path d="M36 126 C26 {92-br:.1f} 52 {58-br*2:.1f} 104 {56-br*2:.1f} C150 {55-br*2:.1f} 196 {70-br:.1f} 212 104 C218 124 206 138 190 139 L64 139 C48 139 40 136 36 126 Z" fill="{P["base"]}" stroke="{P["line"]}" stroke-width="3"/>'
    y = -br*1.8
    body += coat(f'M58 {78+y:.1f} C80 {58+y:.1f} 150 {56+y:.1f} 190 {80+y:.1f}', [(142, 70+y, 42), (158, 74+y, 42), (174, 80+y, 38), (189, 89+y, 32)], [(76, 82+y), (92, 76+y), (108, 75+y), (124, 77+y), (114, 92+y), (128, 94+y), (118, 109+y), (131, 112+y), (116, 126)], 'M196 112 C210 104 224 112 222 126 L206 137 C196 132 192 120 196 112Z', (199, 99+y))
    if P['name'] == 'yin':
        body += f'<path d="M37 120 C30 {94-br:.1f} 54 {61-br*2:.1f} 104 {59-br*2:.1f} C130 {58-br*2:.1f} 152 {62-br*2:.1f} 172 {69-br:.1f} C176 96 150 114 110 114 C80 116 50 122 37 120Z" fill="{P["saddle"]}"/>' + ''.join(f'<path d="M{x} {yy-br:.1f} q-9 3 -15 1" fill="none" stroke="#8b6c52" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>' for x, yy in ((152, 76), (130, 72), (108, 74), (86, 80), (142, 92), (120, 90)))
        W = P['white']; L = P['line']
        haunch = f'<path d="M44 138 C36 110 58 92 82 98 C106 104 108 130 96 138 Z" fill="{P["base"]}" stroke="{L}" stroke-width="3"/>' + fluff((180, 137), (140, 140), (104, 137), 6, P['base'], 7, 2) + f'<ellipse cx="98" cy="137" rx="21" ry="9" fill="{W}" stroke="{L}" stroke-width="3"/>' + toes(108, 136, 15)
        ruff = f'<ellipse cx="206" cy="112" rx="22" ry="26" fill="{W}"/>' + fluff((222, 100), (232, 128), (192, 131), 9, W, 6, 2)
        if not awake:                                              # chin on one big white paw
            t = plume([(30, 130), (40, 139), (62, 141), (92, 138-lift*.2)], 27)
            paws = f'<ellipse cx="208" cy="139" rx="25" ry="10" fill="{W}" stroke="{L}" stroke-width="3"/><ellipse cx="246" cy="139" rx="27" ry="11" fill="{W}" stroke="{L}" stroke-width="3"/>' + toes(260, 137, 20)
            return body + haunch + ruff + paws + head(236, 108+br*.4, 6, 'shut') + t
        # admiring the paw
        up = (0, 2, 7, 3)[k]; x1, y1 = 272, 137-up; sp = (0, 1, 3, 1)[k]
        arm = f'<path d="M206 126 Q236 128 {x1} {y1}" fill="none" stroke="{L}" stroke-width="25" stroke-linecap="round"/><path d="M206 126 Q236 128 {x1} {y1}" fill="none" stroke="{W}" stroke-width="19" stroke-linecap="round"/><path d="M236 129 Q244 130.5 254 133" fill="none" stroke="{P["light"]}" stroke-width="19"/>'
        arm += ''.join(f'<ellipse cx="{x1+a}" cy="{y1+c}" rx="8" ry="6" transform="rotate({rt} {x1+a} {y1+c})" fill="{W}" stroke="{L}" stroke-width="2.4"/>' for a, c, rt in ((7, -6-sp, -28-sp*4), (11, 0, 0), (7, 6+sp, 24+sp*4))) + f'<circle cx="{x1}" cy="{y1}" r="8.5" fill="{W}"/>'
        t = plume([(44, 126), (14, 120), (16, 98-lift), (30+lift, 78-lift)], 36)
        return t + body + haunch + f'<ellipse cx="212" cy="140" rx="24" ry="8.5" fill="{W}" stroke="{L}" stroke-width="3"/>' + arm + ruff + head(232, 78, 7, 'open', 3 if k == 2 else 0)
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
        for c in (TOMMY, VES, YIN):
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
    S = Image.new('RGB', (312*4, 1400), (58, 34, 24))
    for i, im in enumerate(L): S.paste(im, ((i % 4)*312, (i//4)*200), im)
    S.save('/tmp/cat.png')
