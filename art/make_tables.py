# Playing cards, mahjong tiles, bone dice, the maze, a gravestone and the picture puzzles. Run after make_oracle.py.
import os, io, math, random, base64, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_oracle as O
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = O.HERE; OUT = O.OUT; K = O.K; doc = O.doc; R = random.Random(4)
S = {}
H = 'M32 56 C4 36 6 12 20 10 C28 9 32 18 32 22 C32 18 36 9 44 10 C58 12 60 36 32 56Z'
S['su_0'] = (64, 64, doc(64, 64, '<path d="M32 4 C40 22 58 28 58 42 C58 54 44 58 36 48 C36 54 40 58 42 60 H22 C24 58 28 54 28 48 C20 58 6 54 6 42 C6 28 24 22 32 4Z" fill="#15100d"/>'))
S['su_1'] = (64, 64, doc(64, 64, f'<path d="{H}" fill="#b3202c"/>'))
S['su_2'] = (64, 64, doc(64, 64, '<path d="M32 4 L54 32 L32 60 L10 32Z" fill="#b3202c"/>'))
S['su_3'] = (64, 64, doc(64, 64, '<circle cx="32" cy="18" r="13" fill="#15100d"/><circle cx="17" cy="38" r="13" fill="#15100d"/><circle cx="47" cy="38" r="13" fill="#15100d"/><path d="M28 30 h8 q0 22 8 30 H20 q8 -8 8 -30Z" fill="#15100d"/>'))
S['pc'] = (150, 210, doc(150, 210, '<rect x="3" y="3" width="144" height="204" rx="14" fill="#f7efdc" stroke="#15100d" stroke-width="5"/>'))
S['pc_back'] = (150, 210, doc(150, 210, '<rect x="3" y="3" width="144" height="204" rx="14" fill="#5a1f2c" stroke="#15100d" stroke-width="5"/><rect x="14" y="14" width="122" height="182" rx="8" fill="none" stroke="#c29a4c" stroke-width="4"/><path d="M75 44 C48 44 42 66 46 84 C48 94 56 98 58 106 L58 122 H92 L92 106 C94 98 102 94 104 84 C108 66 102 44 75 44Z" fill="#efe3c4" '+K+'/><ellipse cx="63" cy="82" rx="8" ry="9" fill="#15100d"/><ellipse cx="87" cy="82" rx="8" ry="9" fill="#15100d"/><path d="M75 92 l-4 9 h8Z" fill="#15100d"/><path d="M67 110 v11 M75 110 v11 M83 110 v11" stroke="#15100d" stroke-width="3"/><path d="M50 140 L100 172 M100 140 L50 172" stroke="#efe3c4" stroke-width="9" stroke-linecap="round"/>'))
S['tile'] = (112, 144, doc(112, 144, '<rect x="4" y="12" width="104" height="128" rx="12" fill="#3f6a58" stroke="#15100d" stroke-width="5"/><rect x="4" y="4" width="104" height="122" rx="12" fill="#f7efdc" stroke="#15100d" stroke-width="5"/>'))
for n in range(1, 7):
    P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)], 5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}[n]
    S[f'die_{n}'] = (130, 130, doc(130, 130, '<rect x="5" y="5" width="120" height="120" rx="24" fill="#f3e6c6" stroke="#15100d" stroke-width="6"/><path d="M18 100 q40 16 94 4" stroke="#d8c492" stroke-width="7" fill="none" stroke-linecap="round"/>'+''.join(f'<circle cx="{65+x*32}" cy="{65+y*32}" r="12" fill="#15100d"/>' for x, y in P)))
S['crumb'] = (24, 24, doc(24, 24, '<circle cx="12" cy="12" r="8" fill="#f2c35a" stroke="#15100d" stroke-width="3"/>'))
S['nip'] = (60, 60, doc(60, 60, '<path d="M30 56 V24" stroke="#35533f" stroke-width="6"/><path d="M30 40 C10 40 6 24 8 14 C22 16 30 26 30 40Z M30 34 C50 34 54 18 52 8 C38 10 30 20 30 34Z" fill="#7cc06a" '+K+'/>'))
S['stone'] = (1180, 760, doc(1180, 760, '<path d="M30 750 V250 C30 90 230 20 590 20 C950 20 1150 90 1150 250 V750Z" fill="#8b8794" stroke="#15100d" stroke-width="10"/><path d="M70 750 V262 C70 120 260 62 590 62 C920 62 1110 120 1110 262 V750" fill="none" stroke="#6b6775" stroke-width="8"/>'+''.join(f'<path d="M{R.randint(90,1060)} {R.randint(120,720)} q14 -8 30 0" stroke="#7a7684" stroke-width="5" fill="none"/>' for _ in range(26))+'<g transform="translate(590 124)"><path d="M-34 0 C-96 -34 -150 -16 -176 20 C-116 30 -70 34 -34 16Z M34 0 C96 -34 150 -16 176 20 C116 30 70 34 34 16Z" fill="#a5a1ae" stroke="#4c4856" stroke-width="5"/><ellipse rx="36" ry="38" fill="#b9b5c2" stroke="#4c4856" stroke-width="5"/><circle cx="-13" cy="-4" r="9" fill="#4c4856"/><circle cx="13" cy="-4" r="9" fill="#4c4856"/><path d="M0 8 l-4 8 h8Z" fill="#4c4856"/></g>'))
S['paper'] = (1300, 860, doc(1300, 860, '<rect x="6" y="6" width="1288" height="848" rx="24" fill="#efe3c4" stroke="#15100d" stroke-width="7"/><rect x="26" y="26" width="1248" height="808" rx="14" fill="none" stroke="#a3742e" stroke-width="4"/>'))
S['queen'] = (480, 600, doc(480, 600, '<path d="M230 250 C150 120 20 110 14 220 C10 330 90 400 210 380 C110 420 60 520 120 580 C180 600 226 520 234 430Z" fill="#8d8797" '+K+'/><path d="M250 250 C330 120 460 110 466 220 C470 330 390 400 270 380 C370 420 420 520 360 580 C300 600 254 520 246 430Z" fill="#8d8797" '+K+'/>'+''.join(f'<g transform="translate({x} {y})"><circle r="{r}" fill="#e0b040" {K}/><circle r="{r*.55:.0f}" fill="#3a2348" {K}/><circle cx="-4" cy="-4" r="{r*.16:.0f}" fill="#fff"/></g>' for x, y, r in ((96, 236, 34), (384, 236, 34), (140, 506, 24), (340, 506, 24)))+'<path d="M40 300 q50 50 130 50 M440 300 q-50 50 -130 50" stroke="#5f5a6b" stroke-width="6" fill="none"/><path d="M240 250 C286 250 300 320 292 420 C286 500 264 560 240 572 C216 560 194 500 188 420 C180 320 194 250 240 250Z" fill="#c9bfae" '+K+'/><path d="M196 350 q44 22 88 0 M192 400 q48 24 96 0 M196 450 q44 22 88 0 M206 500 q34 18 68 0" stroke="#8a8070" stroke-width="6" fill="none"/><path d="M170 262 q20 -26 36 -8 q18 -22 34 -2 q16 -20 34 2 q16 -18 36 8 q-18 34 -70 34 q-52 0 -70 -34Z" fill="#efe6d2" '+K+'/><circle cx="240" cy="190" r="74" fill="#d8cfbe" '+K+'/><path d="M206 128 C190 84 150 60 120 62 M274 128 C290 84 330 60 360 62" '+K+' fill="none" stroke-width="7"/>'+''.join(f'<path d="M{x} {y} l{d} -14 M{x} {y} l{d} 12" {K} stroke-width="4"/>' for x, y, d in ((136, 64, -10), (156, 74, -10), (176, 90, -10), (344, 64, 10), (324, 74, 10), (304, 90, 10)))+'<ellipse cx="208" cy="188" rx="25" ry="29" fill="#1a1018"/><ellipse cx="272" cy="188" rx="25" ry="29" fill="#1a1018"/><circle cx="200" cy="178" r="7" fill="#f2c35a"/><circle cx="264" cy="178" r="7" fill="#f2c35a"/><path d="M222 236 q18 12 36 0" '+K+' fill="none"/><g transform="translate(240 112) rotate(-5)"><path d="M-46 0 V-62 Q0 -76 46 -62 V0Z" fill="#1c1a20" '+K+'/><path d="M-46 -4 V-22 Q0 -12 46 -22 V-4 Q0 8 -46 -4Z" fill="#b3202c" '+K+'/><ellipse cy="2" rx="74" ry="14" fill="#1c1a20" '+K+'/></g>'))
S['pick'] = (100, 100, doc(100, 100, '<circle cx="50" cy="50" r="44" fill="#f2c35a" stroke="#15100d" stroke-width="6"/>'))
CLOTH = doc(1920, 1080, '<rect width="1920" height="1080" fill="#4a2c18"/><rect x="26" y="26" width="1868" height="1028" rx="40" fill="#234238" stroke="#15100d" stroke-width="10"/><rect x="48" y="48" width="1824" height="984" rx="28" fill="none" stroke="#c29a4c" stroke-width="4" opacity=".5"/>'+''.join(f'<path d="M{x} 52 V1028" stroke="#fff" stroke-width="2" opacity=".025"/>' for x in range(60, 1880, 14)))
CELLAR = doc(1920, 1080, '<rect width="1920" height="1080" fill="#16121c"/>')
if __name__ == '__main__':
    os.makedirs(f'{HERE}/../docs/puzzles', exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        def shot(s, w, h, clear=True): pg.set_viewport_size({'width': w, 'height': h}); pg.set_content(f'<body style="margin:0;background:transparent">{s}</body>'); pg.wait_for_timeout(30); return Image.open(io.BytesIO(pg.screenshot(omit_background=clear)))
        for n, (w, h, s) in S.items(): shot(s, w, h).convert('RGBA').quantize(64).save(f'{OUT}/k_{n}.png', optimize=True)
        shot(CLOTH, 1920, 1080, False).convert('RGB').save(f'{OUT}/bg_cloth.jpg', quality=70, optimize=True)
        shot(CELLAR, 1920, 1080, False).convert('RGB').save(f'{OUT}/bg_dark.jpg', quality=70, optimize=True)
        tag = lambda f: 'data:image/png;base64,'+base64.b64encode(open(f'{OUT}/{f}.png', 'rb').read()).decode()
        # the pictures for the puzzle live on the web page, not in the channel, to keep the channel small
        for j, i in enumerate((0, 3, 7, 8, 9, 10, 14, 16, 18, 19, 20, 21)):
            n, (sky, svg, pics, over) = O.MAJ[i]
            im = ''.join(f'<image xlink:href="{tag(f)}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="none" transform="rotate({a} {x+w/2} {y+h/2})"/>' for f, x, y, w, h, a in pics)
            s = f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="600" height="888" viewBox="17 41 206 304.9" style="display:block"><rect x="17" y="40" width="206" height="308" fill="{sky}"/>{svg}{im}{over}</svg>'
            shot(s, 600, 888, False).convert('RGB').save(f'{HERE}/../docs/puzzles/p{j}.jpg', quality=82, optimize=True)
        b.close()
