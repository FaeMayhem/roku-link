# Art and sounds for the ghost game, the cartoon theatre, and the visitors. Ghosts and specimens are Marie's own,
# from the Peculiarium site repo: python3 art/make_game.py /path/to/petunias-peculiarium
import os, io, sys, math, wave
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
from make_screens import dots
SITE = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = f'{HERE}/../channel/images'; SND = f'{HERE}/../channel/sounds'; os.makedirs(SND, exist_ok=True)
NS = 'xmlns="http://www.w3.org/2000/svg"'
WALL = '<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1626"/><stop offset="1" stop-color="#120d17"/></linearGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c2417"/><stop offset="1" stop-color="#22140c"/></linearGradient>'
def jar(x, c, h=74, w=50):
    y = 176-h
    return f'<g stroke="#15100d" stroke-width="3"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="9" fill="{c}" fill-opacity=".55"/><rect x="{x+4}" y="{y-12}" width="{w-8}" height="14" rx="4" fill="#7a5a2c"/></g><path d="M{x+9} {y+14} v{h-34}" stroke="#fff" stroke-width="4" opacity=".22" stroke-linecap="round"/>'
def shelf(x, w, jars): return f'<rect x="{x}" y="176" width="{w}" height="16" rx="4" fill="#6b3f1e"/><rect x="{x}" y="190" width="{w}" height="7" fill="#2f180c"/><path d="M{x+34} 197 v22 q0 12 -14 12 M{x+w-34} 197 v22 q0 12 14 12" stroke="#6b3f1e" stroke-width="9" fill="none"/>' + ''.join(jar(*j) for j in jars)
def lamp(x): return f'<circle cx="{x}" cy="330" r="230" fill="url(#lg)"/><path d="M{x} 404 v-26" stroke="#8a6a34" stroke-width="10"/><ellipse cx="{x}" cy="408" rx="20" ry="9" fill="#8a6a34"/><path d="M{x-26} 378 h52 l-9 -50 h-34 z" fill="#fbd98a" stroke="#4a2c10" stroke-width="4"/>'
def frame(x, y, w, h, inner): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#5a3a18" stroke="#1a0f08" stroke-width="4"/><rect x="{x+14}" y="{y+14}" width="{w-28}" height="{h-28}" fill="#241b2b" stroke="#a37a3a" stroke-width="3"/>{inner}'
ROOM = f'''<svg {NS} width="1920" height="1080"><defs>{WALL}<radialGradient id="lg"><stop offset="0" stop-color="#ffb450" stop-opacity=".34"/><stop offset="1" stop-color="#ffb450" stop-opacity="0"/></radialGradient></defs>
<rect width="1920" height="860" fill="url(#w)"/>{dots()}<rect y="700" width="1920" height="160" fill="#2a1a12"/><rect y="692" width="1920" height="12" fill="#4a2c18"/>
{''.join(f'<rect x="{x}" y="724" width="150" height="112" rx="4" fill="none" stroke="#3a2416" stroke-width="5"/>' for x in range(22, 1920, 176))}
{lamp(250)}{lamp(1670)}
{shelf(420, 400, [(450,"#7fa08a"),(520,"#a07f8e",58),(590,"#8a9a5a",84,44),(655,"#7f8fa8",66),(730,"#a8895a",76,54)])}{shelf(1100, 400, [(1130,"#a8895a",80,54),(1205,"#7fa08a",60),(1275,"#8c7fa8",86,46),(1340,"#a07f8e",70),(1415,"#7f9ea0",62,54)])}
{frame(880, 96, 160, 200, '<path d="M960 150 c-30 0 -40 24 -40 44 v52 c8 -8 12 8 20 0 s12 8 20 0 12 8 20 0 12 8 20 0 v-52 c0 -20 -10 -44 -40 -44z" fill="#8b8294" opacity=".55"/>')}
<rect y="860" width="1920" height="220" fill="url(#fl)"/><rect y="852" width="1920" height="14" fill="#4a2c18"/>{''.join(f'<path d="M0 {y} H1920" stroke="#1b0f08" stroke-width="3"/>' for y in (918, 972, 1030))}
<ellipse cx="960" cy="962" rx="700" ry="74" fill="#5a1f2a"/><ellipse cx="960" cy="962" rx="660" ry="62" fill="none" stroke="#a8763a" stroke-width="5"/><ellipse cx="960" cy="962" rx="600" ry="50" fill="#6b2632"/></svg>'''
def curtain(x, flip):
    f = ''.join(f'<path d="M{i*78} 0 C{i*78+30} 300 {i*78-10} 700 {i*78+18} 1000 h46 C{i*78+40} 700 {i*78+78} 300 {i*78+48} 0 Z" fill="{("#7a1c2b","#8d2434")[i%2]}"/>' for i in range(-1, 9))
    return f'<g transform="translate({x} 0){" scale(-1 1)" if flip else ""}"><rect x="-10" width="650" height="1000" fill="#5c1420"/>{f}<path d="M-10 560 q330 120 640 20 v26 q-330 100 -640 -18z" fill="#c9963f" stroke="#5a3a12" stroke-width="4"/></g>'
STAGE = f'''<svg {NS} width="1920" height="1080"><rect width="1920" height="1080" fill="#0d0a10"/>{curtain(0, False)}{curtain(1920, True)}
<path d="M0 0 H1920 V96 {''.join(f'q-80 84 -160 0 ' for _ in range(12))} Z" fill="#8d2434" stroke="#c9963f" stroke-width="8"/>
<rect y="990" width="1920" height="90" fill="#3a2216"/><rect y="986" width="1920" height="12" fill="#6b3f1e"/>{''.join(f'<ellipse cx="{x}" cy="990" rx="30" ry="20" fill="#c9963f" stroke="#3a2408" stroke-width="4"/><circle cx="{x}" cy="972" r="11" fill="#ffe2a0"/>' for x in list(range(90, 640, 130))+list(range(1310, 1900, 130)))}
<rect x="640" y="0" width="640" height="1080" fill="#000"/><rect x="640" y="-20" width="640" height="1120" fill="none" stroke="#c9963f" stroke-width="10"/></svg>'''
def gerald(k, mood):
    led = '#7be08a' if mood != 'mad' else '#ff6a4a'
    eye = {'ok': '<circle cx="76" cy="40" r="8"/><circle cx="104" cy="40" r="8"/>', 'mad': '<path d="M64 30 l22 10 M116 30 l-22 10" stroke="#ff6a4a" stroke-width="7" stroke-linecap="round"/>', 'nap': '<path d="M66 40 q9 8 18 0 M96 40 q9 8 18 0" stroke="#7be08a" stroke-width="5" fill="none" stroke-linecap="round"/>'}[mood]
    return f'''<svg {NS} width="180" height="84" viewBox="0 0 180 84"><g stroke="#15100d" stroke-width="4"><ellipse cx="44" cy="72" rx="12" ry="8" fill="#2a2a2e"/><ellipse cx="136" cy="72" rx="12" ry="8" fill="#2a2a2e"/>
<path d="M10 58 C10 26 44 14 90 14 C136 14 170 26 170 58 Q170 72 154 72 H26 Q10 72 10 58Z" fill="#4b4d57"/><path d="M34 34 C46 22 68 18 90 18 C112 18 134 22 146 34 L140 52 H40 Z" fill="#1d1e24"/></g>
<g fill="{led}">{eye}</g><rect x="66" y="6" width="48" height="12" rx="6" fill="#6a6d79" stroke="#15100d" stroke-width="4"/><path d="M{150-k*3} 76 l{18+k*4} 4 M{30+k*3} 76 l-{18+k*4} 4" stroke="#b9a27a" stroke-width="5" stroke-linecap="round"/></svg>'''
DUST = f'<svg {NS} width="60" height="60"><g fill="#d9cdb4" opacity=".85"><circle cx="18" cy="36" r="13"/><circle cx="36" cy="28" r="15"/><circle cx="42" cy="42" r="11"/></g></svg>'
LIFE = f'<svg {NS} width="48" height="48" viewBox="20 30 80 104"><path d="M60 36C38 36 26 54 26 76v52c6-6 10-6 14 0s10 6 14 0 10-6 14 0 10 6 14 0 8-6 12 0V76C94 54 82 36 60 36z" fill="#f4f0e4" stroke="#2a211b" stroke-width="5"/><ellipse cx="47" cy="78" rx="7" ry="10" fill="#1b1512"/><ellipse cx="73" cy="78" rx="7" ry="10" fill="#1b1512"/></svg>'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    def shot(s, w, h, clear=True):
        pg.set_viewport_size({'width': w, 'height': h}); pg.set_content(f'<body style="margin:0;background:transparent">{s}</body>'); pg.wait_for_timeout(30)
        return Image.open(io.BytesIO(pg.screenshot(omit_background=clear)))
    def put(im, n): im.convert('RGBA').quantize(128).save(f'{OUT}/{n}.png', optimize=True)
    shot(ROOM, 1920, 1080, False).convert('RGB').save(f'{OUT}/game_room.jpg', quality=88)
    shot(STAGE, 1920, 1080, False).convert('RGB').save(f'{OUT}/stage.jpg', quality=88)
    for k in (0, 1):
        for m in ('ok', 'mad', 'nap'): put(shot(gerald(k, m), 180, 84), f'gerald_{m}{k}')
    put(shot(DUST, 60, 60), 'dust'); put(shot(LIFE, 48, 48), 'life')
    def ghost(path, name, h=200, w=190):
        s = open(path).read(); s = s[s.index('<svg'):].replace('<svg', f'<svg width="{w}" height="{h}" style="display:block"', 1)
        put(shot(s, w, h), name)
    for who in ('petunia', 'atticus', 'celandine'):
        for m in ('normal', 'happy', 'surprised'): ghost(f'{SITE}/assets/stickers/ghost-{who}-{m}.svg', f'{who}_{m}')
    for v in ('ghost-cat', 'sailor', 'medium', 'strongman', 'lamplighter', 'cancan', 'tightrope', 'undertaker', 'newsboy', 'spider-keeper'): ghost(f'{SITE}/assets/ghosts/parade/{v}.svg', f'v_{v}', 240, 230)
    b.close()
for n in ('heart', 'brain', 'eyeball', 'liver', 'kidneys', 'skull', 'lungs', 'stomach'):
    im = Image.open(f'{SITE}/assets/stickers/{n}.png').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((92, 92), Image.LANCZOS)
    o = Image.new('RGBA', (96, 96)); o.paste(im, ((96-im.width)//2, (96-im.height)//2)); o.quantize(128).save(f'{OUT}/s_{n}.png', optimize=True)
# quiet little music-box sounds
R = 44100
def tone(f, d, a=.16): t = np.arange(int(R*d))/R; return a*(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*14)+.15*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*30))*np.exp(-t*7)*np.minimum(1, t*400)
def seq(notes): L = int(R*(max(s+d for _, s, d in notes))); o = np.zeros(L); [o.__setitem__(slice(int(R*s), int(R*s)+len(tone(f, d))), o[int(R*s):int(R*s)+len(tone(f, d))]+tone(f, d)) for f, s, d in notes if int(R*s)+len(tone(f, d)) <= L]; return o
def hum(d): t = np.arange(int(R*d))/R; n = np.random.default_rng(3).normal(0, 1, len(t)); n = np.convolve(n, np.ones(24)/24, 'same'); return (n*.5+.1*np.sin(2*np.pi*(150-60*t/d)*t))*.35*np.sin(np.pi*t/d)
for n, o in {'catch': seq([(1046.5, 0, .35), (1568, .07, .45)]), 'hit': seq([(311.1, 0, .4), (233.1, .11, .5)]), 'night': seq([(587.3, 0, .5), (698.5, .14, .5), (880, .28, .5), (1174.7, .42, .9)]), 'over': seq([(587.3, 0, .6), (554.4, .22, .6), (440, .44, .6), (293.7, .7, 1.2)]), 'slurp': hum(.6)}.items():
    with wave.open(f'{SND}/{n}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(o, -1, 1)*32767).astype('<i2').tobytes())
