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
EARS = 'up'; HISS = False                                       # set while drawing a frightened cat
inked = lambda: P['name'] != 'ves'
def ears(ear, c, ic, L):
    if EARS == 'back': return f'<g stroke="{L}" stroke-width="3" stroke-linejoin="round" fill="{c}"><path d="M-31 2 L-53 -13 L-15 -27 Z"/><path d="M17 -27 L55 -13 L33 2 Z"/></g><path d="M-31 -5 L-44 -12 L-23 -19 Z M25 -19 L46 -12 L33 -5 Z" fill="{ic}"/>'
    return None
BIG = ''.join(f'<ellipse cx="{x}" cy="-2" rx="10.5" ry="11" fill="EYE" stroke="#120c08" stroke-width="2.4"/><circle cx="{x}" cy="-2" r="8.4" fill="#120c08"/><circle cx="{x+3}" cy="-6" r="3" fill="#fff"/><circle cx="{x-3}" cy="1" r="1.3" fill="#fff"/>' for x in (-13, 15))
MAW = '<path d="M-9 15 Q1 11 11 15 Q12 27 1 28 Q-10 27 -9 15Z" fill="#7a2430" stroke="#17100b" stroke-width="2.4" stroke-linejoin="round"/><path d="M-6 15.5 l2 5 l2 -5.6 M4 14.9 l2 5.6 l2 -5" fill="#fff"/>'
def beans(x, y, rot, r=13, spread=0):
    """the underside of a paw, toes up"""
    pink = '#c98b8b' if P['name'] != 'ves' else '#75596a'; t = ((-9-spread, -5), (-3.4-spread*.4, -11-spread*.5), (3.4+spread*.4, -11-spread*.5), (9+spread, -5))
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({r/13:.2f})">' + ''.join(f'<ellipse cx="{a}" cy="{b}" rx="5.4" ry="6.4" fill="{P["white"]}" stroke="{P["line"]}" stroke-width="2.6"/>' for a, b in t) + f'<ellipse cx="0" cy="2" rx="12" ry="10.5" fill="{P["white"]}" stroke="{P["line"]}" stroke-width="2.6"/><ellipse cx="0" cy="0" rx="9" ry="7.5" fill="{P["white"]}"/>' + ''.join(f'<ellipse cx="{a*.98}" cy="{b-.6}" rx="2.7" ry="3.3" fill="{pink}"/>' for a, b in t) + f'<path d="M-6.5 5.5 Q-7 -2.5 0 -2.5 Q7 -2.5 6.5 5.5 Q3 8 0 6 Q-3 8 -6.5 5.5Z" fill="{pink}"/></g>'
def leg(x0, y0, kx, ky, x1, y1, rot, spread=0, w=19, r=14):
    """a leg with the beans showing"""
    d = f'M{x0} {y0} Q{kx} {ky} {x1} {y1}'; at = lambda t: ((1-t)**2*x0+2*t*(1-t)*kx+t*t*x1, (1-t)**2*y0+2*t*(1-t)*ky+t*t*y1); seg = lambda a, b, c: f'<path d="M{" L".join("%.1f %.1f" % at(a+(b-a)*i/6) for i in range(7))}" fill="none" stroke="{c}" stroke-width="{w}"/>'
    s = f'<path d="{d}" fill="none" stroke="{P["line"]}" stroke-width="{w+6}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{P["base"]}" stroke-width="{w}" stroke-linecap="round"/>'
    if P['name'] == 'yin': s += seg(.3, .58, P['light']) + seg(.56, 1, P['white'])
    if P['tabby']:
        for t in (.3, .5, .68):
            (x, y), (x2, y2) = at(t), at(t+.03); n = math.hypot(x2-x, y2-y) or 1; nx, ny = -(y2-y)/n*w*.45, (x2-x)/n*w*.45; s += f'<path d="M{x-nx:.1f} {y-ny:.1f} L{x+nx*.6:.1f} {y+ny*.6:.1f}" stroke="{P["dark"]}" stroke-width="4.6" stroke-linecap="round"/>'
        s += seg(.82, 1, P['white'])
    return s + beans(x1, y1, rot, r, spread)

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
    e = BIG.replace('EYE', p['eye']) if eyes == 'big' else f'<path d="M-20 1q8 6 15 0M7 1q7 6 15 0" fill="none" stroke="#d9c4a6" stroke-width="2.6" stroke-linecap="round"/>' if eyes == 'shut' else ''.join(f'<ellipse cx="{x}" cy="-1" rx="8" ry="8" fill="{p["eye"]}" stroke="#120c08" stroke-width="2.4"/><ellipse cx="{x}" cy="-1" rx="4.2" ry="6.2" fill="#120c08"/><circle cx="{x+1.8}" cy="-4" r="1.9" fill="#fff"/>' for x in (-13, 15))
    face = 'M-34 2 C-35 -20 -19 -30 1 -30 C21 -30 37 -20 36 2 C37 12 32 19 24 23 C16 28 8 29 1 29 C-6 29 -14 28 -22 23 C-30 19 -35 12 -34 2 Z'
    return f'''<g transform="translate({cx:.1f} {cy:.1f}) rotate({tilt})"><defs><clipPath id="f"><path d="{face}"/></clipPath></defs>
 {ears(ear, p['dark'], p['inner'], L) or f'''<g stroke="{L}" stroke-width="3" stroke-linejoin="round"><path d="M-31 -8 L-33 -47 L-6 -27 Z" fill="{p['dark']}"/><path d="M8 -28 L35 {-48+ear} L33 -8 Z" fill="{p['dark']}"/></g>
 <path d="M-26 -17 L-28 -37 L-13 -26 Z M15 -27 L30 {-38+ear} L28 -17 Z" fill="{p['inner']}"/><path d="M-26 -16 q0 -8 -2 -13 M-22 -19 q1 -7 -1 -11 M28 -16 q0 -8 2 -13 M24 -19 q-1 -7 1 -11" stroke="#e9dcc4" stroke-width="2" fill="none" stroke-linecap="round"/>'''}
 <path d="{face}" fill="{p['mask']}"/><g clip-path="url(#f)">
 <path d="M-15 -34 Q1 -12 19 -34 Z" fill="{p['base']}"/><ellipse cx="-29" cy="4" rx="13" ry="12" fill="{p['dark']}"/><ellipse cx="31" cy="4" rx="13" ry="12" fill="{p['dark']}"/>
 <path d="M-40 32 L-34 17 C-24 20 -22 9 -12 8 L14 8 C24 9 26 20 36 17 L42 32 Z" fill="{p['white']}"/>
 <path d="M-9 -27 L-6 -17 L-2 -26 L2 -18 L5 -27 L10 -17 L12 -27 C9 -14 8 -8 7 -3 C9 4 17 6 14 12 C10 17 5 12 1 18 C-3 12 -8 17 -13 12 C-15 6 -6 4 -5 -3 C-6 -10 -7 -16 -9 -27Z" fill="#1a1210"/></g>
 <path d="{face}" fill="none" stroke="{L}" stroke-width="3"/>{e}
 <path d="M-4 9 h10 l-5 6 z" fill="{p['nose']}"/>{MAW if HISS else f'<path d="M1 17 v3 M1 20 q-5 5 -9 1 M1 20 q5 5 9 1" fill="none" stroke="{L}" stroke-width="2" stroke-linecap="round"/>'}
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
    elif eyes == 'big': e = BIG.replace('EYE', p['eye'])
    else: e = ''.join(f'<ellipse cx="{x}" cy="-1" rx="7.4" ry="7.8" fill="{p["eye"]}" stroke="#120c08" stroke-width="2.4"/><ellipse cx="{x}" cy="-1" rx="4" ry="6.4" fill="#120c08"/><circle cx="{x+1.6}" cy="-4" r="1.7" fill="#fff"/>' for x in (-12, 14))
    rings = ''.join(f'<ellipse cx="{x}" cy="0" rx="11.5" ry="11" fill="{p["ring"]}"/>' for x in (-12, 14)) if p['ring'] else ''
    marks = f'''<path d="M-15 -28 L-11 -15 L-5 -25 L1 -14 L7 -25 L13 -15 L17 -28" fill="none" stroke="{p['dark']}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M-33 -1 L-21 1 M-32 9 L-22 10 M35 -1 L23 1 M34 9 L24 10" stroke="{p['dark']}" stroke-width="3.6" stroke-linecap="round"/>''' if p['tabby'] else ''
    muzzle = f'''<path d="M-17 15 C-16 6 -6 7 -2 8 L4 8 C10 7 18 6 19 15 C19 23 10 26 1 26 C-8 26 -17 23 -17 15Z" fill="{p['white']}"/>''' + (f'<path d="M{1+b*1} 10 C{1+b*2} 3 {1+b*3} -5 {1+b*5} -10 C{1+b*8} -3 {1+b*10} 4 {1+b*15} 11 Z" fill="{p["white"]}"/>' if p['tabby'] else '')
    w = '#ffffff'
    return f'''<g transform="translate({cx:.1f} {cy:.1f}) rotate({tilt})">
 {ears(ear, p['base'], p['inner'], p['line']) or ''}<g stroke="{p['line']}" stroke-width="3" stroke-linejoin="round">{'' if EARS == 'back' else f'''<path d="M-30 -9 L-29 -46 L-6 -27 Z" fill="{p['base']}"/><path d="M8 -28 L30 {-47+ear} L32 -9 Z" fill="{p['base']}"/>'''}
 <path d="M-33 2 C-34 -20 -19 -30 1 -30 C21 -30 36 -20 35 2 C34 19 19 27 1 27 C-17 27 -32 19 -33 2 Z" fill="{p['base']}"/></g>
 {'' if EARS == 'back' else f'''<path d="M-25 -18 L-25 -36 L-13 -26 Z M15 -27 L26 {-37+ear} L27 -18 Z" fill="{p['inner']}"/>'''}{marks}{rings}{muzzle}{e}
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

def torso(b=0):
    body = f'<path d="M62 {104+b:.1f} C60 {76+b:.1f} 84 {68+b:.1f} 110 {72+b:.1f} C150 {77+b:.1f} 176 {64+b:.1f} 206 {66+b:.1f} C234 {69+b:.1f} 236 {112+b:.1f} 216 {127+b:.1f} C186 {143+b:.1f} 108 {147+b:.1f} 82 {136+b:.1f} C66 {129+b:.1f} 62 {118+b:.1f} 62 {104+b:.1f} Z" fill="{P["base"]}" stroke="{P["line"]}" stroke-width="3"/>'
    body += coat(f'M76 {77+b:.1f} C92 {72+b:.1f} 150 {80+b:.1f} 206 {70+b:.1f}', [(150, 84+b, 36), (166, 83+b, 38), (182, 80+b, 38), (198, 77+b, 34)], [(84, 92+b), (98, 90+b), (112, 92+b), (127, 92+b), (90, 106+b), (105, 106+b), (121, 107+b), (136, 105+b), (99, 121+b), (116, 122+b), (133, 121+b)], f'M214 {92+b:.1f} C232 {96+b:.1f} 230 {116+b:.1f} 212 {127+b:.1f} C203 {121+b:.1f} 205 {101+b:.1f} 214 {92+b:.1f}Z', (209, 80+b))
    if P['name'] == 'yin':
        body += f'<path d="M64 {100+b:.1f} C66 {78+b:.1f} 86 {71+b:.1f} 110 {74+b:.1f} C140 {78+b:.1f} 158 {73+b:.1f} 178 {70+b:.1f} C176 {96+b:.1f} 150 {112+b:.1f} 118 {113+b:.1f} C96 {114+b:.1f} 74 {112+b:.1f} 64 {100+b:.1f}Z" fill="{P["saddle"]}"/>' + ''.join(f'<path d="M{x} {y+b:.1f} q-9 3 -15 1" fill="none" stroke="{c}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>' for x, y, c in ((160, 84, '#8b6c52'), (140, 90, '#8b6c52'), (118, 88, '#8b6c52'), (98, 92, '#8b6c52'), (150, 104, '#c9b08c'), (126, 106, '#c9b08c'), (102, 108, '#c9b08c')))
        body += fluff((202, 130+b), (150, 143+b), (92, 136+b), 11, P['base'], 9, 3)
    return body
def ruff(b=0):
    if P['name'] != 'yin': return ''
    return f'<ellipse cx="214" cy="{98+b:.1f}" rx="21" ry="29" fill="{P["white"]}"/>' + fluff((236, 84+b), (244, 122+b), (200, 130+b), 11, P['white'], 6, 3) + f'<path d="M210 {100+b:.1f} q4 10 2 17 M222 {102+b:.1f} q2 9 -1 15" stroke="#d9c8aa" stroke-width="2.4" fill="none" stroke-linecap="round"/>'

G = 186
def walk(k, n=8, head_at=None):
    p = k/n
    def foot(ph, hx, hy, back, far):
        t = (p+ph) % 1; reach = 27
        if t < .6: fx, fy = hx+reach-(t/.6)*2*reach, G
        else: u = (t-.6)/.4; fx, fy = hx-reach+u*2*reach, G-math.sin(u*math.pi)*17
        return limb([(hx, hy), ((hx+fx)/2+(-13 if back else 9), (hy+fy)/2), (fx, fy-5)], 15 if far else 17, far)
    b = math.sin(4*math.pi*p)*2; sway = math.sin(2*math.pi*p)
    body = torso(b)
    t = tail([(70, 90+b), (34, 84+b), (38-sway*7, 42), (16-sway*13, 24+abs(sway)*3)])
    if P['name'] == 'yin':
        t = tail([(74, 92+b), (38, 92+b), (44-sway*5, 56), (30-sway*8, 30+abs(sway)*3)])
        return foot(.5, 92, 118, True, True) + foot(.25, 200, 116, False, True) + t + body + foot(0, 86, 116, True, False) + foot(.75, 192, 116, False, False) + (ruff(b) + head(240, 62+b*.7, sway*2) if not head_at else f'<path d="M210 92 Q234 104 {head_at[0]-6} {head_at[1]}" stroke="{P["line"]}" stroke-width="52" fill="none" stroke-linecap="round"/><path d="M200 92 Q232 104 {head_at[0]-6} {head_at[1]}" stroke="{P["white"]}" stroke-width="46" fill="none" stroke-linecap="round"/>' + head(*head_at))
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

def gallop(k, n=6):
    a = 2*math.pi*k/n; e = math.cos(a); lift = max(0, math.sin(a))*9+4
    def foot(hx, hy, reach, back, far, ph):
        q = math.cos(a+ph); fx = hx+reach*q+(-8 if back else 12); fy = G-4-max(0, math.sin(a+ph+(math.pi if back else 0)))*24
        return limb([(hx, hy), ((hx+fx)/2+(-12 if back else 10), (hy+fy)/2-6), (fx, fy)], 15 if far else 17, far)
    g = lambda s: f'<g transform="translate(0 {-lift:.1f}) rotate({math.sin(a)*5:.1f} 140 110)">{s}</g>'
    t = tail([(72, 92), (44, 96), (22, 84+e*6), (8, 66+e*12)]) if P['name'] == 'yin' else tail([(70, 90), (40, 88), (18, 76+e*6), (-2, 62+e*12)])
    return foot(90, 108, -46, True, True, .5) + foot(198, 106, 48, False, True, .5) + g(t + torso()) + foot(84, 108, -46, True, False, 0) + foot(194, 106, 48, False, False, 0) + g(ruff() + head(246, 72, 4+e*3, 'big'))

def slink(k, n=4):
    """very low, ears flat, going somewhere else"""
    global EARS
    EARS = 'back'; a = 2*math.pi*k/n
    def foot(hx, ph, back, far): q = math.cos(a+ph); return limb([(hx, 146), (hx+(-16 if back else 14), 160), (hx+20*q, G-4-max(0, math.sin(a+ph))*7)], 14 if far else 16, far)
    s = foot(94, math.pi, True, True) + foot(200, 0, False, True) + f'<g transform="translate(0 {42+math.sin(a)*1.5:.1f}) scale(1 .88)">' + tail([(72, 96), (44, 110), (22, 126), (2, 130)], *(() if P['name'] == 'yin' else (16,))) + torso() + '</g>' + foot(84, 0, True, False) + foot(190, math.pi, False, False) + f'<g transform="translate(4 44) scale(1 .86)">{ruff()}</g>' + head(246, 128+math.sin(a)*1.5, 6, 'big')
    EARS = 'up'; return s

def sitting(k):
    """0 sitting up, 1 paw cocked, 2 bap"""
    W, L, B = P['white'], P['line'], P['base']; tb = P['tabby']; yn = P['name'] == 'yin'; lean = (0, -3, 7)[k]
    t = tail([(92, 172), (54, 186), (26, 180), (16, 148)])
    body = f'<path d="M84 186 C62 176 62 132 88 104 C106 84 132 62 {164+lean} 66 C{198+lean} 74 {206+lean*.6} 124 196 186 Z" fill="{B}" stroke="{L}" stroke-width="3"/>'
    if tb: body += f'<path d="M80 138 C84 108 112 84 146 72" fill="none" stroke="{P["dark"]}" stroke-width="8" stroke-linecap="round"/>' + ''.join(f'<path d="M{x} {y} q12 8 14 {h}" fill="none" stroke="{P["dark"]}" stroke-width="6" stroke-linecap="round"/>' for x, y, h in ((112, 102, 26), (128, 92, 28), (144, 86, 26))) + f'<path d="M{186+lean} 84 C{206+lean} 104 204 140 196 168 C180 160 172 116 {186+lean} 84Z" fill="{W}"/>'
    if yn: body += f'<path d="M78 140 C80 112 108 86 148 72 C158 100 140 134 112 142 C98 146 84 148 78 140Z" fill="{P["saddle"]}"/>'
    hn = f'<path d="M80 186 C64 156 88 130 116 136 C144 142 144 172 134 186 Z" fill="{B}" stroke="{L}" stroke-width="3"/>' + (f'<path d="M92 152 q14 -8 26 0 M88 165 q18 -8 34 0" fill="none" stroke="{P["dark"]}" stroke-width="5" stroke-linecap="round"/>' if tb else '') + f'<ellipse cx="134" cy="184" rx="22" ry="8" fill="{W}" stroke="{L}" stroke-width="3"/>'
    down = lambda x, far: limb([(x-2, 122), (x+6, 150), (x+2, G-5)], 15 if far else 17, far)
    rf = f'<g transform="translate({-44+lean} 4)">{ruff()}</g>' if yn else ''
    hd = head(174+lean, 52, (0, -6, 8)[k], 'big')
    if k == 0: return t + down(190, True) + body + hn + down(178, False) + rf + hd
    arm = leg(182, 118, 214, 122, 222, 84, 12) if k == 1 else leg(188, 112, 232, 112, 262, 66, 34, 4)
    return t + down(182, True) + body + hn + (rf + hd + arm)

def cower(k):
    """0 flat as a rug, 1 hissing, 2 a bap, eyes shut"""
    global EARS, HISS
    EARS = 'back'; HISS = k == 1; W, L = P['white'], P['line']; real = globals()['head']
    globals()['head'] = lambda *a, **q: ''
    body = f'<g transform="translate(0 {139-139*.74:.1f}) scale(1 .74)">{lying(0)}</g>'; globals()['head'] = real
    hd = head((234, 234, 220)[k], (112, 104, 110)[k], (4, -6, 8)[k], 'shut' if k == 2 else 'big')
    arm = leg(236, 134, 276, 138, 282, 88, 26, 1, 16, 12) if k == 2 else ''
    EARS = 'up'; HISS = False; return body + arm + hd

def belly(k):
    """flat on the back, feet in the air"""
    W, L, B = P['white'], P['line'], P['base']; d = (0, 5)[k]; sp = (0, 4)[k]; soft = {'cat': '#d9cbb0', 'yin': W, 'ves': '#2b2731'}[P['name']]
    t = tail([(54, 128), (34, 138), (14, 134), (4, 112-d)], *(() if P['name'] == 'yin' else (15,)))
    body = f'<path d="M44 138 C26 120 48 94 96 90 C150 84 196 90 216 112 C228 130 214 140 196 140 L60 140 Q48 140 44 138Z" fill="{B}" stroke="{L}" stroke-width="3"/><path d="M62 112 C84 96 180 92 204 112 C190 128 90 130 62 112Z" fill="{soft}"/>'
    if P['tabby']: body += ''.join(f'<path d="M{x} 138 q-5 -8 0 -15" fill="none" stroke="{P["dark"]}" stroke-width="6" stroke-linecap="round"/>' for x in (84, 102, 120, 138, 156, 174))
    far = leg(98, 106, 110, 78, 116+d, 50, 8, 0, 17, 13) + leg(172, 104, 160, 80, 158-d, 56, -10, 0, 17, 13)
    near = leg(76, 114, 50, 88, 58-d, 52-d, -14, sp) + leg(196, 112, 214, 84, 200+d, 50-d, 10, sp)
    return t + far + body + near + head(244, 108, 158, 'shut' if k == 0 else 'open')

def side(k):
    """the long stretch, beans out"""
    L, B = P['line'], P['base']; d = (0, 7)[k]; sp = (0, 5)[k]; soft = {'cat': '#d9cbb0', 'yin': P['white'], 'ves': '#2b2731'}[P['name']]
    t = tail([(70, 112), (42, 104), (34, 84), (50-d, 62)], *(() if P['name'] == 'yin' else (15,)))
    body = f'<path d="M58 124 C56 98 96 84 140 84 C186 82 222 98 220 122 C216 142 196 140 170 140 L84 140 C66 140 58 134 58 124Z" fill="{B}" stroke="{L}" stroke-width="3"/>'
    if P['name'] == 'yin': body += f'<path d="M62 116 C68 98 102 88 140 87 C166 86 184 92 192 98 C170 112 100 120 62 116Z" fill="{P["saddle"]}"/>'
    body += f'<path d="M84 137 C100 122 180 118 208 128 C200 139 170 137 84 137Z" fill="{soft}"/>' + (coat('M70 104 C96 86 150 84 192 96', [(x, 90, 26) for x in (104, 122, 140, 158, 176)], [], 'M204 112 C216 108 220 118 216 128 C206 130 200 122 204 112Z', (0, -99)).split('<ellipse')[0] if P['tabby'] else '')
    back = leg(82, 126, 50, 118, 20-d, 116, -74, sp, 17, 12) + leg(88, 132, 54, 138, 26-d, 140, -88, sp, 18, 12)
    front = leg(200, 120, 236, 116, 264+d, 112, 74, sp, 17, 12) + leg(196, 130, 236, 138, 270+d, 138, 88, sp, 18, 12)
    return t + body + back + front + head(216, 92, 12 if k == 0 else 20, 'shut')

def loaf(k):
    L, B = P['line'], P['base']
    b = f'<path d="M58 139 C44 98 74 72 128 72 C182 72 214 96 212 139 Q212 141 206 141 L64 141 Q58 141 58 139Z" fill="{B}" stroke="{L}" stroke-width="3"/>'
    if P['tabby']: b += coat('M70 96 C90 76 150 74 184 88', [(x, y, 40) for x, y in ((146, 84), (162, 87), (178, 92))], [(84, 100), (99, 94), (114, 92), (129, 92), (92, 114), (108, 110), (124, 111), (100, 127), (118, 128)], 'M196 112 C210 108 214 124 210 138 L190 139 C186 128 188 116 196 112Z', (190, 100))
    if P['name'] == 'yin': b += f'<path d="M58 124 C56 92 86 75 128 75 C156 75 172 80 180 86 C176 112 130 126 58 124Z" fill="{P["saddle"]}"/>' + fluff((206, 140), (130, 143), (64, 140), 6, B, 9, 2) + f'<g transform="translate(-16 14)">{ruff()}</g>'
    t = plume([(58, 132), (76, 146), (110, 142), (138, 138)], 24) if P['name'] == 'yin' else tail([(60, 134), (84, 148), (118, 144), (150, 140)], 13)
    return b + t + head(216, 92, 3, 'shut' if k == 0 else 'open')

def big(k):
    """0/1 following a ghost to the left and right, 2/3 the wiggle before the pounce"""
    global LOOK
    real = globals()['head']; globals()['head'] = lambda cx, cy, tilt=0, eyes='open', ear=0: real(cx+(-7, 5, 0, 0)[k], cy-(4, 4, -12, -12)[k], (-15, 14, 3, 3)[k], 'big')
    s = lying(1, True); globals()['head'] = real
    return s if k < 2 else f'<g transform="translate({(6, -6)[k-2]} 0) skewX({(2.6, -2.6)[k-2]})">{s}</g>'

def glass(k):
    """flung against the inside of the screen, claws out, seen from the front (300 x 400)"""
    L, B = P['line'], P['base']; soft = {'cat': '#e9dfc9', 'yin': P['white'], 'ves': '#2e2a36'}[P['name']]; d = (0, 4, -4)[k]
    def paw(x, y, rot, r=19):
        c = ''.join(f'<path d="M{a} {b} q{a*.06:.1f} -9 {-a*.12:.1f} -12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>' for a, b in ((-12, -10), (-4.4, -17), (4.4, -17), (12, -10)))
        return f'<g transform="translate({x} {y}) rotate({rot}) scale({r/13:.2f})">{c}</g>' + beans(x, y, rot, r, 3)
    def arm(x0, y0, kx, ky, x1, y1, rot):
        a = leg(x0, y0, kx, ky, x1, y1, rot, 3, 28, 19); return a + paw(x1, y1, rot)
    t = tail([(150, 318), (150, 352), (188+d*3, 362), (196+d*5, 388)], *(() if P['name'] == 'yin' else (20,)))
    body = f'<path d="M104 150 C78 196 74 268 98 308 C118 334 182 334 202 308 C226 268 222 196 196 150 Z" fill="{B}" stroke="{L}" stroke-width="4"/><path d="M120 160 C104 206 102 262 118 296 C134 314 166 314 182 296 C198 262 196 206 180 160 Z" fill="{soft}"/>'
    if P['tabby']: body += ''.join(f'<path d="M{x} {y} q{q} 4 {q*1.7:.0f} 1" fill="none" stroke="{P["dark"]}" stroke-width="7" stroke-linecap="round"/>' for y in (196, 220, 244, 268) for x, q in ((88, 10), (212, -10)))
    return t + arm(112, 292, 66, 290, 54+d, 336, -28) + arm(188, 292, 234, 290, 246+d, 336, 28) + body + arm(112, 170, 62, 158, 48, 66+d, -14) + arm(188, 170, 238, 158, 252, 66-d, 14) + f'<g transform="translate(150 {118+abs(d)}) scale(1.6) translate(-1 0)">{head(0, 0, (0, -9, 9)[k], ("big", "big", "shut")[k])}</g>'

def grab(k):
    """claws in, teeth in, not letting go: hangs from whatever he's caught (200 x 312)"""
    global HISS
    L, B = P['line'], P['base']; d = (0, 10)[k]; w = lambda s: f'<g stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none">{s}</g>'
    t = tail([(100, 232), (100, 262), (132+d, 268), (140+d, 298)], 15)
    body = f'<path d="M74 112 C58 150 58 206 76 236 C88 252 112 252 124 236 C142 206 142 150 126 112 Z" fill="{B}" stroke="{L}" stroke-width="3.4"/><path d="M84 120 C74 156 74 200 86 226 C94 238 106 238 114 226 C126 200 126 156 116 120Z" fill="#e9dfc9"/>' + ''.join(f'<path d="M{x} {y} q{q} 3 {q*1.7:.0f} 1" stroke="{P["dark"]}" stroke-width="5.4" fill="none" stroke-linecap="round"/>' for y in (150, 170, 190, 210) for x, q in ((65, 8), (135, -8)))
    hind = leg(82, 226, 56, 228-d, 52+d, 262-d*2.4, -30, 2, 18, 13) + leg(118, 226, 144, 220+d, 148-d, 240+d*2.4, 34, 2, 18, 13)
    arms = leg(80, 128, 50, 96, 64, 34, -8, 3, 18, 14) + leg(120, 128, 150, 96, 136, 34, 8, 3, 18, 14) + w('M50 22 q-5 -8 1 -14 M58 14 q-3 -9 3 -14 M70 14 q0 -9 5 -13 M78 22 q3 -8 8 -11 M122 22 q-3 -8 -8 -11 M130 14 q0 -9 -5 -13 M142 14 q3 -9 -3 -14 M150 22 q5 -8 -1 -14')
    HISS = True; h = head(100, 84, (-7, 7)[k], 'big').replace('<path d="M1 14 v3 M1 17 q-5 5 -9 1 M1 17 q5 5 9 1" fill="none" stroke="#17100b" stroke-width="2" stroke-linecap="round"/>', MAW); HISS = False
    return t + hind + body + arms + h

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
            for k in range(6): r = shot(gallop, k, f'{n}_run_r{k}', 200, False); l = shot(gallop, k, f'{n}_run_l{k}', 200, True); L += [r, l] if k in (0, 2, 4) else []
            for k in range(3): r = shot(sitting, k, f'{n}_sit_r{k}', 200, False); l = shot(sitting, k, f'{n}_sit_l{k}', 200, True); L += [r, l]
            for k in range(4): L.append(shot(big, k, f'{n}_big{k}', 156, lie))
            for fn in (belly, side, loaf):
                for k in range(2): L.append(shot(fn, k, f'{n}_{fn.__name__}{k}', 156, lie))
            if c is YIN:
                for k in range(4): r = shot(slink, k, f'{n}_slink_r{k}', 200, False); l = shot(slink, k, f'{n}_slink_l{k}', 200, True); L += [r] if k < 2 else []
                for k in range(3): L.append(shot(cower, k, f'{n}_cower_r{k}', 156, False)); shot(cower, k, f'{n}_cower_l{k}', 156, True)
            if c is not YIN:
                for k in range(3):
                    pg.set_viewport_size({'width': 450, 'height': 600}); pg.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="450" height="600" viewBox="0 0 300 400">{glass(k)}</svg></body>')
                    im = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); im.quantize(128).save(f'{OUT}/{n}_glass{k}.png', optimize=True); im.save(f'/tmp/g_{n}{k}.png')
        for c in (VES, YIN, TOMMY):
            P = c
            if c is TOMMY:
                for k in (0, 1):
                    pg.set_viewport_size({'width': 200, 'height': 312}); pg.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="200" height="312">{grab(k)}</svg></body>')
                    im = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); im.quantize(128).save(f'{OUT}/cat_grab{k}.png', optimize=True); im.save(f'/tmp/grab{k}.png')
            for k in (0, 1): L.append(shot(eating, k, f'{c["name"]}_eat{k}', 200, True))
        pg.set_viewport_size({'width': 150, 'height': 66}); pg.set_content(f'<body style="margin:0">{DISH}</body>')
        d = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); d.quantize(64).save(f'{OUT}/dish.png', optimize=True); L.append(d)
        b.close()
    S = Image.new('RGB', (312*6, 200*(len(L)//6+1)), (58, 34, 24))
    for i, im in enumerate(L): S.paste(im, ((i % 6)*312, (i//6)*200), im)
    S.save('/tmp/cat.png')
