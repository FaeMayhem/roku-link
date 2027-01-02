# The old television set the scanner plays its finds on: a cabinet with a hole where the picture goes, plus three frames of snow.
import os, io, math
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'channel', 'images')
SCR = 'M334 156 Q840 104 1346 156 Q1392 168 1398 214 Q1420 525 1398 836 Q1392 882 1346 894 Q840 946 334 894 Q288 882 282 836 Q260 525 282 214 Q288 168 334 156Z'
K = 'stroke="#1a0d06" stroke-width="5" stroke-linejoin="round"'
def knob(cx, cy, r, a, n):
    t = ''.join(f'<path d="M{cx+(r+9)*math.cos(q):.1f} {cy+(r+9)*math.sin(q):.1f} L{cx+(r+19)*math.cos(q):.1f} {cy+(r+19)*math.sin(q):.1f}" stroke="#d8c08a" stroke-width="3"/>' for i in range(n) for q in [2*math.pi*i/n-math.pi/2])
    return f'{t}<circle cx="{cx}" cy="{cy}" r="{r}" fill="#2a1a12" {K}/><circle cx="{cx}" cy="{cy}" r="{r*.72:.0f}" fill="#c29a4c" stroke="#5a3d12" stroke-width="3"/><g transform="rotate({a} {cx} {cy})"><rect x="{cx-9}" y="{cy-r*.95:.0f}" width="18" height="{r*1.9:.0f}" rx="7" fill="#3a2418" stroke="#1a0d06" stroke-width="3"/><rect x="{cx-2}" y="{cy-r*.85:.0f}" width="4" height="22" fill="#f3e3b4"/></g>'
SVG = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs>
<linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f4b25"/><stop offset=".5" stop-color="#5c3419"/><stop offset="1" stop-color="#3d2211"/></linearGradient><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6c59b"/><stop offset="1" stop-color="#a8935f"/></linearGradient>
<radialGradient id="v" gradientUnits="userSpaceOnUse" cx="840" cy="525" r="700" gradientTransform="translate(0 130) scale(1 .752)"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient>
<linearGradient id="g" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#dff2ff" stop-opacity=".2"/><stop offset="1" stop-color="#dff2ff" stop-opacity="0"/></linearGradient>
<pattern id="s" width="8" height="4" patternUnits="userSpaceOnUse"><rect y="2" width="8" height="2" fill="#000" opacity=".2"/></pattern><pattern id="c" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#5a4326"/><path d="M0 7h14M7 0v14" stroke="#8c6c3c" stroke-width="2.4"/></pattern>
<clipPath id="k"><path d="{SCR}"/></clipPath></defs>
<path fill-rule="evenodd" fill="#0e0a11" d="M0 0H1920V1080H0Z {SCR}"/>
<path fill-rule="evenodd" fill="url(#w)" {K} d="M150 74 Q960 30 1770 74 Q1800 78 1804 110 V980 Q1802 1010 1772 1012 H148 Q118 1010 116 980 V110 Q120 78 150 74Z {SCR}"/>
<g fill="none" stroke="#99632f" stroke-width="3" opacity=".7"><path d="M140 116 Q960 62 1780 116 V978 H140Z"/></g>
<path fill-rule="evenodd" fill="url(#p)" {K} d="M300 122 Q840 70 1380 122 Q1426 134 1432 190 Q1456 525 1432 860 Q1426 916 1380 928 Q840 980 300 928 Q254 916 248 860 Q224 525 248 190 Q254 134 300 122Z {SCR}"/>
<path d="{SCR}" fill="none" stroke="#0a0705" stroke-width="12"/>
<g clip-path="url(#k)"><path d="{SCR}" fill="#9fd8c8" opacity=".05"/><path d="{SCR}" fill="url(#s)"/><path d="{SCR}" fill="url(#v)"/><path d="M320 180 Q600 128 860 138 Q560 260 420 620 Q330 700 300 640 Q282 380 320 180Z" fill="url(#g)"/></g>
<rect x="1496" y="160" width="248" height="730" rx="16" fill="#3a2112" {K}/>{knob(1620, 282, 64, 48, 12)}{knob(1620, 478, 46, -30, 10)}
<rect x="1524" y="576" width="192" height="224" rx="10" fill="url(#c)" {K}/>{''.join(f'<path d="M1530 {y} H1710" stroke="#3a2112" stroke-width="9"/>' for y in (612, 650, 688, 726, 764))}
<circle cx="1560" cy="846" r="13" fill="#c29a4c" {K}/><circle cx="1620" cy="846" r="13" fill="#c29a4c" {K}/><circle cx="1680" cy="846" r="13" fill="#ff9a35" {K}/>
<text x="840" y="992" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-weight="bold" font-size="30" letter-spacing="6" fill="#d8b766">Peculiarium</text></svg>'''
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1920, 'height': 1080}); pg.set_content(f'<body style="margin:0;background:transparent">{SVG}</body>')
    im = Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); im.quantize(256, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG).save(f'{OUT}/tube_tv.png', optimize=True); b.close()
r = np.random.default_rng(7)
for i in range(3):
    n = r.integers(20, 200, (207, 275)).astype(float)*(.75+.25*np.sin(np.arange(207)/207*6.3+i*2.1))[:, None]
    Image.fromarray(n.clip(0, 255).astype('uint8')).convert('RGB').save(f'{OUT}/snow{i}.jpg', quality=70)
bg = Image.open(f'{OUT}/fire_bg.jpg').resize((1116, 837)).convert('RGB'); S = Image.new('RGB', (1920, 1080)); S.paste(bg, (282, 106)); S.paste(im, (0, 0), im)
T = Image.new('RGB', (1920, 1080)); T.paste(Image.open(f'{OUT}/snow0.jpg').resize((1116, 837)), (282, 106)); T.paste(im, (0, 0), im)
O = Image.new('RGB', (1920, 540)); O.paste(S.resize((960, 540)), (0, 0)); O.paste(T.resize((960, 540)), (960, 0)); O.save('/tmp/tube.png')

# ---- looks that sit on the glass, over any film ----
def save(a, n): Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').save(f'{OUT}/{n}.png', optimize=True)
H, W = 270, 480; y, x = np.mgrid[0:H, 0:W]
d = np.hypot((x-W/2)/(W/2), (y-H/2)/(H/2)); v = np.zeros((H, W, 4)); v[..., 3] = np.clip((d-.72)/.68, 0, 1)**1.4*215; save(v, 'fx_vig')
for i in range(3):                                                 # gray grain, mostly clear
    h2, w2 = H*2//3, W*2//3; a = np.zeros((h2, w2, 4)); g = r.integers(0, 8, (h2, w2))*36; a[..., :3] = np.where(g > 127, 235, 12)[..., None]; a[..., 3] = np.abs(g-127.5)*1.5; Image.fromarray(a.astype('uint8'), 'RGBA').save(f'{OUT}/fx_snow{i}.png', optimize=True)
ln = np.zeros((1080, 8, 4)); ln[2::4, :, 3] = 62; ln[3::4, :, 3] = 62; save(ln, 'fx_lines')
bar = np.zeros((190, 8, 4)); bar[..., :3] = 255; bar[..., 3] = (np.sin(np.linspace(0, math.pi, 190))**2*26)[:, None]; save(bar, 'fx_bar')
bd = np.zeros((35, 480, 4))                                        # torn tape: short bright dashes
for _ in range(210):
    yy, xx, L = r.integers(0, 35), r.integers(0, 480), r.integers(6, 60); c = (255, 255, 255) if r.random() < .8 else ((120, 230, 255), (255, 120, 200))[r.integers(0, 2)]; bd[yy, xx:xx+L] = (*c, r.integers(90, 235))
bd[:, :, 3] = np.maximum(bd[:, :, 3], 46); save(bd, 'fx_band')
for i in range(3):                                                 # blocks a broken file leaves behind
    bk = np.zeros((50, 480, 4))
    for _ in range(26):
        yy, xx, h, L = r.integers(0, 12)*4, r.integers(0, 60)*8, r.integers(1, 4)*4, r.integers(1, 14)*8; c = ((0, 235, 220), (240, 30, 160), (250, 240, 90), (20, 20, 30), (90, 90, 230), (240, 240, 240))[r.integers(0, 6)]; bk[yy:yy+h, xx:xx+L] = (*c, r.integers(120, 230))
    Image.fromarray(bk.astype('uint8'), 'RGBA').save(f'{OUT}/fx_blocks{i}.png', optimize=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 960, 'height': 540})
    for i in range(3):
        R = lambda a, z: r.uniform(a, z); s = ''
        for _ in range(3): X = R(20, 940); s += f'<path d="M{X:.0f} 0 q{R(-6,6):.0f} 270 {R(-5,5):.0f} 540" stroke="{"#fff" if R(0,1)<.6 else "#1a0f08"}" stroke-width="{R(1,2.2):.1f}" opacity="{R(.35,.8):.2f}" fill="none"/>'
        for _ in range(26): s += f'<circle cx="{R(0,960):.0f}" cy="{R(0,540):.0f}" r="{R(.8,3.4):.1f}" fill="{"#120a06" if R(0,1)<.7 else "#fff"}" opacity="{R(.4,.9):.2f}"/>'
        for _ in range(3): X, Y = R(60, 900), R(40, 500); s += f'<path d="M{X:.0f} {Y:.0f} q{R(-40,40):.0f} {R(-40,40):.0f} {R(-26,26):.0f} {R(10,50):.0f} t{R(-20,20):.0f} {R(-20,20):.0f}" stroke="#140b06" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>'
        pg.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="960" height="540">{s}</svg></body>'); Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA').quantize(64).save(f'{OUT}/fx_film{i}.png', optimize=True)
    b.close()
