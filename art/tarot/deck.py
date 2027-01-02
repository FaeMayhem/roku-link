"""draws the cards: python3 deck.py [scale] [only names containing...]. 300x500 units = 3 x 5 in with bleed; trim 2.75 x 4.75"""
import sys,io,base64,os,json
from kit import *
import majors,minors
from PIL import Image
from playwright.sync_api import sync_playwright
FONT=base64.b64encode(open(H+'/../../channel/fonts/fell.ttf','rb').read()).decode()
CREAM='#f3e9d0'; GOLD='#a3742e'
SC={'Jars':'#2f6f78','Lanterns':'#b0502c','Lancets':'#4a4f86','Dimes':'#5a7030','':'#5a2a5e'}
def pip(su,x,y):
    return {'Jars':lambda:jar(x,y+7,15,'#9cc7c0'),'Lanterns':lambda:lantern(x,y+7,15,lit=False).replace('#6b6f7c','#ffe9a6'),'Lancets':lambda:lancet(x,y,17),'Dimes':lambda:dime(x,y,7.5),'':lambda:star(x,y,7,GOLD)}[su]()
def front(num,title,sky,pic,su=''):
    c=SC[su]; fs=21 if len(title)<15 else 19
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="300" height="500" viewBox="0 0 300 500"><defs>{DEFS}<clipPath id="pic"><rect x="27" y="52" width="246" height="384"/></clipPath></defs>
<rect width="300" height="500" fill="{CREAM}"/><rect x="20" y="20" width="260" height="460" rx="9" fill="none" stroke="{c}" stroke-width="2.6"/><rect x="23.6" y="23.6" width="252.8" height="452.8" rx="7" fill="none" stroke="{GOLD}" stroke-width="1"/>
<g clip-path="url(#pic)"><g transform="translate(27 52)"><rect width="246" height="384" fill="{sky}"/>{pic}</g></g><rect x="27" y="52" width="246" height="384" fill="none" stroke="{INK}" stroke-width="3"/>
<text x="150" y="44.5" text-anchor="middle" font-family="IMFell" font-size="18" fill="{INK}">{num}</text>{pip(su,42,38)}{pip(su,258,38)}
<text x="150" y="463" text-anchor="middle" font-family="IMFell" font-size="{fs}" fill="{INK}">{title}</text></svg>'''
def back():
    half=rays(150,250,150,'#5a3a70',12,.0)+star8(150,250,0) if 0 else ''
    h=moth(150,172,46)+tentacle([(40,250),(44,180),(86,150),(112,92),(84,64),(58,84),(70,104)],24,5)+tentacle([(260,250),(256,180),(214,150),(188,92),(216,64),(242,84),(230,104)],24,5,side=-1)+lantern(150,112,52)+lancet(112,212,52,-40)+lancet(188,212,52,40)+''.join(star(x,y,5,'#e0b04a') for x,y in((150,52),(122,60),(178,60),(60,140),(240,140),(150,196),(96,232),(204,232)))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="300" height="500" viewBox="0 0 300 500"><defs>{DEFS}</defs><rect width="300" height="500" fill="#2c1a3a"/>{''.join(L(f'M{x} 0 L{x+500} 500 M{x+500} 0 L{x} 500','#3c2650',1.6) for x in range(-500,300,25))}
<rect x="20" y="20" width="260" height="460" rx="9" fill="none" stroke="#e0b04a" stroke-width="3"/><rect x="26" y="26" width="248" height="448" rx="6" fill="none" stroke="#a3742e" stroke-width="1.4"/>
<g>{h}</g><g transform="rotate(180 150 250)">{h}</g>{RC(20,242,42,16,'#e0b04a',5)}{RC(238,242,42,16,'#e0b04a',5)}<circle cx="150" cy="250" r="34" fill="#1a1026" stroke="#e0b04a" stroke-width="3"/>{at(O['eyeball'].replace(LL('M14 8 q12 4 18 14','#e79aa4',5),''),150,250,.86,0) if 0 else C(150,250,24,'#fbf7ec')+C(150,250,13,'#4f8f8a')+C(150,250,6.5,INK,0)+C(146,246,2.6,'#fff',0)+C(154,254,2.6,'#fff',0)}</svg>'''
from majors import key
def keycard():
    rows=[('Jars','Cups','feelings'),('Lanterns','Wands','fire and nerve'),('Lancets','Swords','thought, trouble'),('Dimes','Pentacles','work, home')]
    big={'Jars':lambda y:jar(66,y+24,52,'#f0b8b0','heart'),'Lanterns':lambda y:lantern(66,y+24,52),'Lancets':lambda y:lancet(66,y,54),'Dimes':lambda y:dime(66,y,21)}
    t=lambda x,y,s,z,a='start',c=INK:f'<text x="{x}" y="{y}" text-anchor="{a}" font-family="IMFell" font-size="{z}" fill="{c}">{s}</text>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="300" height="500" viewBox="0 0 300 500"><defs>{DEFS}</defs><rect width="300" height="500" fill="{CREAM}"/><rect x="20" y="20" width="260" height="460" rx="9" fill="none" stroke="#5a2a5e" stroke-width="2.6"/><rect x="23.6" y="23.6" width="252.8" height="452.8" rx="7" fill="none" stroke="{GOLD}" stroke-width="1"/>
{t(150,62,'The suits','26','middle')}{star(64,54,7,GOLD)}{star(236,54,7,GOLD)}{''.join(big[a](112+i*68)+t(102,108+i*68,a,22)+t(102,129+i*68,f'for {b}: {m}',13,c='#5a4634') for i,(a,b,m) in enumerate(rows))}
{L('M50 358 H250',GOLD,1.4)}{t(150,384,'All four Aces come from',13.5,'middle')}{t(150,401,'the Lodger Below.',13.5,'middle')}{who('tommy-sleep',150,458,40)}</svg>'''
def titlecard():
    t=lambda x,y,s,z,c='#f3e9d0':f'<text x="{x}" y="{y}" text-anchor="middle" font-family="IMFell" font-size="{z}" fill="{c}">{s}</text>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="300" height="500" viewBox="0 0 300 500"><defs>{DEFS}<clipPath id="tc"><rect x="27" y="118" width="246" height="268"/></clipPath></defs><rect width="300" height="500" fill="#2c1a3a"/><rect x="20" y="20" width="260" height="460" rx="9" fill="none" stroke="#e0b04a" stroke-width="3"/>
{t(150,66,'Petunia&#8217;s Peculiarium','24')}{t(150,98,'Tarot','30','#e0b04a')}<g clip-path="url(#tc)"><rect x="27" y="118" width="246" height="268" fill="#40265a"/>{at(curtain('#7a1f33','#541424',38,280),27,118)}{glow(150,250,150)}{at(verdigris(0,0,262),150,390)}</g><rect x="27" y="118" width="246" height="268" fill="none" stroke="#e0b04a" stroke-width="3"/>{t(150,418,'Seventy-eight cards from the house,',14)}{t(150,437,'drawn for Marie Alessandro',14)}{star(60,458,6,'#e0b04a')}{star(150,458,8,'#e0b04a')}{star(240,458,6,'#e0b04a')}</svg>'''
RN=['Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King']; RO=['I','II','III','IV','V','VI','VII','VIII','IX','X','','','','']
def cards():
    o=[(f'{i:02d} {t}',front(nu,t,sky,p)) for i,(nu,t,sky,p) in enumerate(majors.D)]; k=22
    for su,_,l in minors.SUITS:
        assert [a[0] for a in l]==RN,(su,[a[0] for a in l])
        for i,(t,sky,p) in enumerate(l): o.append((f'{k:02d} {t} of {su}',front(RO[i],f'{t} of {su}',sky,p,su))); k+=1
    return o
def render(L_,k,out,png=True):
    os.makedirs(out,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport={'width':300,'height':500},device_scale_factor=k)
        g.set_content('<body></body>')
        for n,s in L_:
            g.set_content(f'<style>@font-face{{font-family:IMFell;src:url(data:font/ttf;base64,{FONT})}}</style><body style="margin:0">{s}</body>'); g.evaluate('document.fonts.load("20px IMFell")'); g.wait_for_timeout(20)
            g.screenshot(path=f'{out}/{n}.png')
if __name__=='__main__':
    k=float(sys.argv[1]) if len(sys.argv)>1 else 1.3; A=cards()+[('78 The suits',keycard()),('79 Title',titlecard()),('80 Back',back())]
    if len(sys.argv)>2: A=[a for a in A if any(q.lower() in a[0].lower() for q in sys.argv[2:])]
    render(A,k,'view'); 
    for a in range(0,len(A),10):
        g=A[a:a+10]; W=Image.new('RGB',(5*395,2*655 if len(g)>5 else 655),(70,66,80))
        for i,(nn,_) in enumerate(g): W.paste(Image.open(f'view/{nn}.png').convert('RGB').resize((390,650)),((i%5)*395,(i//5)*655))
        W.save(f'/tmp/sheet{a//10}.png')
    print(len(A))
