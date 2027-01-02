# Draws the channel's audio screens: the fireplace (still + 8 flame frames) and the radio with only its dial lit.
# Run: python3 art/make_screens.py   (needs playwright + pillow + numpy)
import math, os, io
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'channel', 'images')
FW, FH, FX, FY, N = 560, 470, 450, 360, 8       # flame box on the 1920x1080 screen

def dots():
    s = ''
    for r in range(0, 10):
        for c in range(0, 23):
            s += f'<circle cx="{c*90+(45 if r%2 else 0)}" cy="{r*90}" r="14" fill="#fff" opacity=".035"/>'
    return s

def bricks():
    s = ''; h = 46
    for r in range(13):
        y = 232 + r*h
        for c in range(-1, 9):
            x = 560 + c*104 + (52 if r % 2 else 0)
            tone = ['#4a2519', '#532b1c', '#43211a', '#4e281b'][(r*3 + c*5) % 4]
            s += f'<rect x="{x}" y="{y}" width="98" height="{h-6}" rx="5" fill="{tone}"/>'
    return s

# ---- the console radio: dial on top, doors open on the tubes, tapestry grille below ----
TX = [1400, 1455, 1510, 1565, 1620]
def tube(x, i, lit=False):
    h = (62, 74, 82, 74, 62)[i]; y = 634-h; w = (15, 18, 20, 18, 15)[i]
    env = f'M{x-w*.7} 634 V{y+h*.62} C{x-w*1.25} {y+h*.5} {x-w*1.1} {y+4} {x} {y} C{x+w*1.1} {y+4} {x+w*1.25} {y+h*.5} {x+w*.7} {y+h*.62} V634Z'
    if lit: return f'<path d="{env}" fill="#ff9a35" opacity=".5"/><path d="M{x-5} 622 V{y+22} M{x} 622 V{y+15} M{x+5} 622 V{y+22}" stroke="#ffe3a0" stroke-width="3.4" stroke-linecap="round"/>'
    return f'<rect x="{x-w*.8}" y="630" width="{w*1.6}" height="13" rx="3" fill="#1a1210" stroke="#0c0806" stroke-width="2"/><path d="{env}" fill="#8a5a34" fill-opacity=".38" stroke="#c99a68" stroke-opacity=".6" stroke-width="2.4"/><rect x="{x-7}" y="{y+18}" width="14" height="{h-34}" rx="2" fill="#3a2a22"/><path d="M{x-5} 622 V{y+22} M{x+5} 622 V{y+22}" stroke="#d8762c" stroke-width="2.4"/><path d="M{x-w*.6} {y+h*.42} q0 {-h*.24:.0f} {w*.4} {-h*.32:.0f}" stroke="#fff" stroke-width="2.6" fill="none" opacity=".4" stroke-linecap="round"/>'
def ticks(cx, cy, r0, r1, n=21):
    return ''.join(f'<path d="M{cx+r0*math.cos(a):.1f} {cy+r0*math.sin(a):.1f} L{cx+r1*math.cos(a):.1f} {cy+r1*math.sin(a):.1f}" stroke="#4a2c10" stroke-width="{2.6 if i%5==0 else 1.4}"/>' for i in range(n) for a in [math.pi*(1.1+.8*i/(n-1))])
door = lambda x, f: f'<path d="M{x} 548 L{x+f*30} 538 V656 L{x} 648Z" fill="#6d4020" stroke="#2a150a" stroke-width="3" stroke-linejoin="round"/><path d="M{x+f*7} 560 L{x+f*23} 555 V640 L{x+f*7} 637Z" fill="none" stroke="#8d5a2e" stroke-width="2.4"/><circle cx="{x+f*25}" cy="598" r="3" fill="#c29a4c"/>'
CONSOLE = f'''<defs><linearGradient id="wal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4722"/><stop offset=".25" stop-color="#5e3418"/><stop offset=".75" stop-color="#4f2a13"/><stop offset="1" stop-color="#38200f"/></linearGradient><radialGradient id="dl"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".7" stop-color="#f0c066"/><stop offset="1" stop-color="#b87a2c"/></radialGradient>
<pattern id="tap" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#6b4a2a"/><path d="M0 11 L11 0 L22 11 L11 22Z" fill="none" stroke="#a8844e" stroke-width="2"/><circle cx="11" cy="11" r="2.4" fill="#8d2434"/></pattern></defs>
<ellipse cx="1510" cy="862" rx="215" ry="14" fill="#000" opacity=".35"/>
<g stroke="#2a150a" stroke-width="3" stroke-linejoin="round"><path d="M1338 812 h44 l-8 48 h-24Z M1638 812 h44 l-12 48 h-24Z" fill="#4a2713"/>
<path d="M1334 380 C1334 352 1380 334 1430 330 C1450 306 1570 306 1590 330 C1640 334 1686 352 1686 380 V806 H1334Z" fill="url(#wal)"/><rect x="1322" y="798" width="376" height="26" rx="5" fill="#5e3418"/><rect x="1322" y="500" width="376" height="12" rx="4" fill="#6d4020"/></g>
<path d="M1350 392 C1352 366 1390 352 1436 348 C1456 326 1564 326 1584 348 C1630 352 1668 366 1670 392 V490 H1350Z" fill="none" stroke="#8d5a2e" stroke-width="3"/>
<circle cx="1510" cy="412" r="62" fill="#c29a4c" stroke="#2a150a" stroke-width="4"/><circle cx="1510" cy="412" r="53" fill="url(#dl)" stroke="#6a4514" stroke-width="2"/>{ticks(1510, 418, 36, 47)}<path d="M1510 420 L1532 382" stroke="#a3202a" stroke-width="4" stroke-linecap="round"/><circle cx="1510" cy="420" r="6" fill="#4a2c10"/>
<g fill="#2b1810" stroke="#140a05" stroke-width="3"><circle cx="1394" cy="452" r="17"/><circle cx="1626" cy="452" r="17"/><circle cx="1452" cy="478" r="8"/><circle cx="1568" cy="478" r="8"/></g><path d="M1394 452 v-12 M1626 452 l8 -9" stroke="#c9a56a" stroke-width="3.4" stroke-linecap="round"/>
<rect x="1368" y="532" width="284" height="122" rx="6" fill="#140b09" stroke="#2a150a" stroke-width="5"/><rect x="1374" y="640" width="272" height="11" fill="#57534e"/>{''.join(tube(x, i) for i, x in enumerate(TX))}{door(1368, -1)}{door(1652, 1)}
<path d="M1376 790 V722 C1376 680 1440 672 1510 672 C1580 672 1644 680 1644 722 V790Z" fill="url(#tap)" stroke="#2a150a" stroke-width="5"/>{''.join(f'<path d="M{x} {y} V790" stroke="#4f2a13" stroke-width="11"/><path d="M{x-3} {y} V790" stroke="#7a4722" stroke-width="2.4"/>' for x, y in ((1420, 684), (1465, 676), (1510, 674), (1555, 676), (1600, 684)))}'''
# the part that glows, laid over the top and breathed up and down: 460 x 400 at (1280, 320)
GLOW = f'''<svg xmlns="http://www.w3.org/2000/svg" width="460" height="400" viewBox="1280 320 460 400"><defs><radialGradient id="a"><stop offset="0" stop-color="#ffb450" stop-opacity=".62"/><stop offset=".5" stop-color="#ff9a30" stop-opacity=".2"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient></defs>
<circle cx="1510" cy="412" r="92" fill="url(#a)"/><ellipse cx="1510" cy="604" rx="225" ry="112" fill="url(#a)"/>{''.join(tube(x, i, True) for i, x in enumerate(TX))}</svg>'''

ARCH = 'M 670 820 V 560 A 290 250 0 0 1 1250 560 V 820 Z'
SCENE = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">
<defs>
 <linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17111c"/><stop offset="1" stop-color="#0b080d"/></linearGradient>
 <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3f1e"/><stop offset="1" stop-color="#4a2814"/></linearGradient>
 <radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="730" cy="720" r="620"><stop offset="0" stop-color="#ff9a30" stop-opacity=".42"/><stop offset=".45" stop-color="#c8641c" stop-opacity=".16"/><stop offset="1" stop-color="#c8641c" stop-opacity="0"/></radialGradient>
 <radialGradient id="in" gradientUnits="userSpaceOnUse" cx="960" cy="800" r="430"><stop offset="0" stop-color="#6a2c10"/><stop offset=".6" stop-color="#2a120b"/><stop offset="1" stop-color="#120909"/></radialGradient>
 <clipPath id="br"><path d="M 566 232 H 1354 V 820 H 566 Z"/></clipPath>
</defs>
<rect width="1920" height="820" fill="url(#w)"/>{dots()}
<rect y="820" width="1920" height="260" fill="#28170f"/><rect y="820" width="1920" height="18" fill="#3a2216"/>
{CONSOLE}<g transform="translate(-230 0)"> <!-- the fireplace stands left of center, to leave a place for the radio -->
<rect x="560" y="226" width="800" height="594" fill="#26120d"/><g clip-path="url(#br)">{bricks()}</g>
<path d="M 634 820 V 560 A 326 286 0 0 1 1286 560 V 820 Z" fill="#2a170d"/>
<path d="M 646 820 V 560 A 314 274 0 0 1 1274 560 V 820 Z" fill="#6b3f1e"/>
<path d="{ARCH}" fill="#1c0d09"/><path d="M 680 820 V 562 A 280 240 0 0 1 1240 562 V 820 Z" fill="url(#in)"/>
<rect x="500" y="186" width="920" height="44" rx="8" fill="url(#wood)"/><rect x="500" y="222" width="920" height="8" fill="#2f180c"/><rect x="530" y="230" width="860" height="14" fill="#3a1f10"/>
<g> <!-- on the mantel: candle, little clock, books -->
 <rect x="600" y="118" width="30" height="68" rx="4" fill="#b9a27a"/><path d="M615 84 q13 18 0 30 q-13 -12 0 -30" fill="#f7c65a"/><rect x="588" y="180" width="54" height="8" rx="4" fill="#7a5a2c"/>
 <path d="M 916 186 V 130 A 44 44 0 0 1 1004 130 V 186 Z" fill="#5a3118" stroke="#2f180c" stroke-width="5"/><circle cx="960" cy="132" r="28" fill="#d8bd7c" stroke="#24140b" stroke-width="5"/><path d="M960 132 V 114 M960 132 L 972 140" stroke="#24140b" stroke-width="4" stroke-linecap="round"/>
 <rect x="1230" y="112" width="26" height="74" fill="#4b2b5c"/><rect x="1258" y="122" width="22" height="64" fill="#7c3a24"/><rect x="1282" y="106" width="30" height="80" fill="#35513f"/><rect x="1230" y="126" width="26" height="5" fill="#b9a27a"/><rect x="1282" y="120" width="30" height="5" fill="#b9a27a"/>
</g>
<rect x="520" y="820" width="880" height="34" rx="6" fill="#3b2a25"/><rect x="520" y="846" width="880" height="8" fill="#1d1210"/>
</g><rect width="1920" height="1080" fill="url(#glow)"/>
</svg>'''

def tongue(cx, base, w, h, k, ph, seed):
    """one flame: a leaning teardrop whose tip and waist sway on a loop"""
    a = 2*math.pi*k/N
    sway = math.sin(a + ph)*w*.24 + math.sin(2*a + seed)*w*.10
    hh = h*(1 + .09*math.sin(a + ph*1.7) + .05*math.sin(2*a + seed*2))
    tip = (cx + sway, base - hh); waist = math.sin(a + ph + 1.1)*w*.12
    return (f'M {cx-w/2:.1f} {base:.1f} C {cx-w*.72+waist:.1f} {base-hh*.42:.1f} {cx-w*.10+waist:.1f} {base-hh*.56:.1f} {tip[0]:.1f} {tip[1]:.1f} '
            f'C {cx+w*.16+waist:.1f} {base-hh*.62:.1f} {cx+w*.74+waist:.1f} {base-hh*.40:.1f} {cx+w/2:.1f} {base:.1f} Z')

def log(x, y, w, h, rot, c1, c2):
    return (f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" fill="{c1}"/>'
            f'<path d="M {x+50} {y+h*.34} H {x+w*.45} M {x+w*.55} {y+h*.62} H {x+w-60}" stroke="{c2}" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="{x+h*.42}" cy="{y+h/2}" rx="{h*.36}" ry="{h*.5}" fill="#8a5a30"/><ellipse cx="{x+h*.42}" cy="{y+h/2}" rx="{h*.18}" ry="{h*.27}" fill="none" stroke="#4a2814" stroke-width="4"/></g>')

def flames(k):
    b = 400; s = ''
    for cx, w, h, ph, sd in [(150,120,190,.4,1.0),(410,120,205,2.6,2.2),(225,150,300,1.5,.3),(345,150,285,3.9,1.7),(283,170,360,5.1,2.9)]:
        s += f'<path d="{tongue(cx,b,w,h,k,ph,sd)}" fill="#b8431a"/>'
    for cx, w, h, ph, sd in [(180,90,140,1.0,.6),(385,90,150,3.1,1.9),(240,110,215,2.2,2.4),(330,108,205,4.4,.9),(284,120,262,5.6,1.3)]:
        s += f'<path d="{tongue(cx,b,w,h,k,ph,sd)}" fill="#ee8a2a"/>'
    for cx, w, h, ph, sd in [(245,66,120,2.9,1.1),(325,64,112,4.9,2.1),(284,78,160,.2,.5)]:
        s += f'<path d="{tongue(cx,b,w,h,k,ph,sd)}" fill="#fbd87c"/>'
    for i in range(5):                                     # sparks rise once per loop
        t = ((k/N) + i*.21) % 1
        s += f'<circle cx="{200+i*42+14*math.sin(6.3*t+i):.1f}" cy="{b-170-t*210:.1f}" r="{4.5*(1-t)+1:.1f}" fill="#fbd87c" opacity="{(1-t)*.9:.2f}"/>'
    logs = log(70,372,420,58,0,'#4f2a14','#341a0c') + log(110,330,330,52,-9,'#5f3519','#3b1f0f')
    emb = ''.join(f'<ellipse cx="{95+i*47}" cy="{437+(i%2)*5}" rx="{24-(i%3)*4}" ry="8" fill="{["#d8602a","#f0a040","#a83c18"][(i+k//2)%3]}"/>' for i in range(9))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{FW}" height="{FH}">{s}{logs}{emb}</svg>'

if __name__ == '__main__':
  with sync_playwright() as p:
      b = p.chromium.launch()
      def shot(svg, w, h, clear=False):
          pg = b.new_page(viewport={'width': w, 'height': h})
          pg.set_content(f'<body style="margin:0;background:transparent">{svg}</body>')
          d = pg.screenshot(omit_background=clear); pg.close(); return Image.open(io.BytesIO(d))
      shot(SCENE, 1920, 1080).convert('RGB').save(f'{OUT}/fire_bg.jpg', quality=88)
      shot(GLOW, 460, 400, True).convert('RGBA').save(f'{OUT}/tubes.png', optimize=True)
      for k in range(N):
          shot(flames(k), FW, FH, True).convert('RGBA').quantize(128).save(f'{OUT}/flame_{k}.png', optimize=True)
      b.close()

  # the radio, lights off: keep the dial, let the cabinet fall away from it
  im = np.asarray(Image.open(f'{OUT}/radio_hd.png').convert('RGB')).astype(float)
  yy, xx = np.mgrid[0:1080, 0:1920]; d = np.hypot(xx-960, yy-670)
  fall = np.clip(1-(d-66)/430, 0, 1)**2.2
  k = np.where(d <= 66, .92, .035+.50*fall)
  rng = np.random.default_rng(1); out = im*k[..., None] + rng.uniform(-.5, .5, im.shape)   # a touch of dither, no banding
  Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(f'{OUT}/dial_bg.jpg', quality=92)
  S = 420; y, x = np.mgrid[0:S, 0:S]; r = np.hypot(x-S/2, y-S/2)/(S/2)
  al = np.clip(1-r, 0, 1)**2*110
  g = np.zeros((S, S, 4), 'uint8'); g[..., :3] = (255, 176, 74); g[..., 3] = al.astype('uint8')
  Image.fromarray(g).save(f'{OUT}/dial_halo.png', optimize=True)
  # contact sheet to look at
  bg = Image.open(f'{OUT}/fire_bg.jpg').convert('RGB'); sheet = Image.new('RGB', (1920, 1080))
  for i, kk in enumerate((0, 3, 6)):
      f = bg.copy(); fl = Image.open(f'{OUT}/flame_{kk}.png').convert('RGBA'); f.paste(fl, (FX, FY), fl); gl = Image.open(f'{OUT}/tubes.png'); f.paste(gl, (1280, 320), gl); sheet.paste(f.resize((960, 540)), ((i % 2)*960, (i//2)*540))
  sheet.paste(Image.open(f'{OUT}/dial_bg.jpg').resize((960, 540)), (960, 540)); sheet.save('/tmp/sheet.png')
